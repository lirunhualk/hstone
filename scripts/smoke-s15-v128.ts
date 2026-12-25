/** Real same-version rule smoke and private actual Golden Touch conversion. */
import {createHash} from "node:crypto";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics,type AiGoldenTouchObservation,type AiRecruitFlowRow} from "../lib/game/engine.ts";
import {rosterRotationEligibility} from "../lib/game/content.ts";
import {tavernSpellRotationEligibility} from "../lib/game/tavern-spells.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
import {S15_V128_ROSTER_VERSION,S15_TREASURE_PARROT_ID,PARROT_DAMAGE_COUNTER} from "../lib/game/s15-rotation-v128.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
const version=S15_V128_ROSTER_VERSION;
const seedRanges=[{startSeed:102040001,seeds:6},{startSeed:102050001,seeds:6}];
const {poolExcluded,excluded}=rosterRotationEligibility(version),spell=tavernSpellRotationEligibility(version);
const perProfile:Record<string,{shop:number;hand:number;board:number}>={};
const totals={shop:0,hand:0,board:0};
const grants: Array<Extract<AiGoldenTouchObservation,{kind:"grant"}>&{seed:number}>= [];
const casts: Array<Extract<AiGoldenTouchObservation,{kind:"cast"}>&{seed:number;chosenPurchasedSameRecruit:boolean;chosenGoldenOnBoard:boolean}>= [];
const missionEntities=new Set<string>(),completedEntities=new Set<string>();
let completed=0,truncated=0,phases=0,parity=0,purchases=0;
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
for(const {startSeed,seeds} of seedRanges)assertAiBenchmarkSeedAccess({startSeed,seeds});
for(const {startSeed,seeds} of seedRanges)for(let seed=startSeed;seed<startSeed+seeds;seed++){
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,version),steps=0;
  while(state.phase!=="gameOver"&&steps<60){
    if(poolExcluded.some(id=>Object.hasOwn(state.pool,id)))throw Error("forbidden pool "+seed);
    if(spell.excluded.some(id=>Object.hasOwn(state.spellPool,id))||spell.required.some(id=>!Object.hasOwn(state.spellPool,id)))throw Error("wrong spell pool "+seed);
    for(const player of state.players){
      const counts=perProfile[getAiStrategyProfile(player.id).id]??={shop:0,hand:0,board:0};
      for(const zone of ["shop","hand","board"] as const)for(const card of player[zone]){
        if(excluded.includes(card.definitionId))throw Error("forbidden card "+seed);
        if(card.definitionId!==S15_TREASURE_PARROT_ID)continue;
        if(card.kind!=="minion")throw Error("wrong kind");
        counts[zone]++;totals[zone]++;
        if(zone!=="shop"){
          const key=seed+"/"+player.id+"/"+card.instanceId;missionEntities.add(key);
          const damage=card.effectCounters?.[PARROT_DAMAGE_COUNTER]??0;
          if(damage<0||damage>30||(damage===30)!==(card.effectCounters?.missionCompleted===1))throw Error("invalid damage mission");
          if(damage===30)completedEntities.add(key);
        }
      }
    }
    const seen:AiGoldenTouchObservation[]=[],flow:AiRecruitFlowRow[]=[];
    const next=advanceHeadlessGameWithRecruitFlowDiagnostics(state,r=>{flow.push(r);purchases+=r.purchases.filter(c=>c.definitionId===S15_TREASURE_PARROT_ID).length;},false,false,r=>seen.push(r));
    if(hash(next)!==hash(advanceHeadlessGame(state)))throw Error("observer changed state "+seed+"/"+steps);
    for(const r of seen){
      if(r.kind==="grant"){
        if((r.result==="added")!==!!r.spellId)throw Error("bad grant identity");
        grants.push({...r,seed});continue;
      }
      const f=flow.find(x=>x.seat===r.seat&&x.round===r.round);
      casts.push({...r,seed,chosenPurchasedSameRecruit:!!r.chosenId&&!!f?.purchases.some(p=>p.instanceId===r.chosenId),
        chosenGoldenOnBoard:!!r.chosenId&&!!f?.afterEndTurn.board.some(c=>c.instanceId===r.chosenId&&c.golden)});
    }
    state=next;steps++;parity++;
  }
  if(state.phase==="gameOver")completed++;else truncated++;
  phases+=steps;console.error(seed,steps,completed,truncated);
}
const key=(x:{seed:number;seat:string;spellId:string|null})=>x.seed+"/"+x.seat+"/"+x.spellId;
const grantedIds=new Set(grants.filter(x=>x.result==="added").map(key));
const matched=casts.filter(x=>grantedIds.has(key(x)));
console.log(JSON.stringify({version,poolHash:aiLateGamePoolIdentity("frostlamp",version).poolHash,seedRanges,completed,truncated,phases,parity,totals,perProfile,purchases,
  ownedPhysicalMissionEntities:missionEntities.size,completedPhysicalMissionEntities:completedEntities.size,
  grants:{attempts:grants.length,added:grantedIds.size,handFull:grants.filter(r=>r.result==="handFull").length,sourceCount:new Set(grants.map(r=>r.seed+"/"+r.seat+"/"+r.sourceId)).size},
  casts:{all:casts.length,matchedParrot:matched.length,matchedDistinctSpells:new Set(matched.map(key)).size,matchedNoTarget:matched.filter(x=>!x.chosenId).length,
    matchedChosenPurchasedSameRecruit:matched.filter(x=>x.chosenPurchasedSameRecruit).length,matchedChosenGoldenOnBoard:matched.filter(x=>x.chosenGoldenOnBoard).length},
  observations:{grants,casts},scope:"Exact spell instance ID matches only; same-recruit chosen physical purchase/board presence, not causal effect or rank. Other sources of Golden Touch remain separate."},null,2));
if(truncated)process.exitCode=1;
