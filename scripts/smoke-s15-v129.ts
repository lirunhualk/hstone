/** Natural same-version card/rule smoke. No candidate rank or hidden policy input. */
import {createHash} from "node:crypto";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics} from "../lib/game/engine.ts";
import {rosterRotationEligibility} from "../lib/game/content.ts";
import {tavernSpellRotationEligibility} from "../lib/game/tavern-spells.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
import {S15_V129_ROSTER_VERSION,S15_GREYMIST_ID,GREYMIST_DAMAGE_COUNTER,S15_BIG_BRANN_PLAY_ID} from "../lib/game/s15-rotation-v129.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
const version=S15_V129_ROSTER_VERSION,seedRanges=[{startSeed:102080001,seeds:6},{startSeed:102090001,seeds:6}];
const {poolExcluded,excluded}=rosterRotationEligibility(version),spell=tavernSpellRotationEligibility(version);
const totals={shop:0,hand:0,board:0},perProfile:Record<string,{shop:number;hand:number;board:number}>={};
const missionEntities=new Set<string>(),completedEntities=new Set<string>();
const grants:Array<{seed:number;seat:string;round:number;spellId:string}>=[],uses:Array<{seed:number;seat:string;round:number;spellIds:string[];extraTriggers:number;allBattlecriesDelta:number;alive:boolean}>=[];
let completed=0,truncated=0,phases=0,parity=0,purchases=0;
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
for(const range of seedRanges)assertAiBenchmarkSeedAccess(range);
for(const {startSeed,seeds} of seedRanges)for(let seed=startSeed;seed<startSeed+seeds;seed++){
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,version),steps=0;
  while(state.phase!=="gameOver"&&steps<60){
    if(poolExcluded.some(id=>Object.hasOwn(state.pool,id)))throw Error("forbidden pool "+seed);
    if(spell.excluded.some(id=>Object.hasOwn(state.spellPool,id))||spell.required.some(id=>!Object.hasOwn(state.spellPool,id))||Object.hasOwn(state.spellPool,S15_BIG_BRANN_PLAY_ID))throw Error("wrong spell pool "+seed);
    if(state.phase==="recruit"&&state.players.some(p=>p.extraBattlecriesThisTurn!==undefined))throw Error("turn bonus not reset");
    for(const player of state.players){
      const counts=perProfile[getAiStrategyProfile(player.id).id]??={shop:0,hand:0,board:0};
      for(const zone of ["shop","hand","board"] as const)for(const card of player[zone]){
        if(excluded.includes(card.definitionId))throw Error("forbidden card "+seed);
        if(card.definitionId!==S15_GREYMIST_ID)continue;
        if(card.kind!=="minion")throw Error("wrong kind");
        counts[zone]++;totals[zone]++;
        if(zone!=="shop"){
          const key=seed+"/"+player.id+"/"+card.instanceId;missionEntities.add(key);
          const damage=card.effectCounters?.[GREYMIST_DAMAGE_COUNTER]??0;
          if(damage<0||damage>15||(damage===15)!==(card.effectCounters?.missionCompleted===1))throw Error("invalid damage mission");
          if(damage===15)completedEntities.add(key);
        }
      }
    }
    const next=advanceHeadlessGameWithRecruitFlowDiagnostics(state,r=>{purchases+=r.purchases.filter(c=>c.definitionId===S15_GREYMIST_ID).length;});
    if(hash(next)!==hash(advanceHeadlessGame(state)))throw Error("observer changed state "+seed+"/"+steps);
    for(const after of next.players){
      const before=state.players.find(p=>p.id===after.id)!;
      const old=before.hand.filter(c=>c.definitionId===S15_BIG_BRANN_PLAY_ID);
      const current=after.hand.filter(c=>c.definitionId===S15_BIG_BRANN_PLAY_ID);
      if(current.some(c=>c.kind!=="spellcraft"||c.spellFamily!=="generated"||c.cardId!=="BGS_Treasures_030"||c.effectMultiplier!==1))throw Error("bad reward kind");
      for(const item of current.filter(c=>!old.some(o=>o.instanceId===c.instanceId)))grants.push({seed,seat:after.id,round:state.round,spellId:item.instanceId});
      if(state.phase==="recruit"&&after.extraBattlecriesThisTurn!==undefined){
        const removed=old.filter(c=>!current.some(n=>n.instanceId===c.instanceId)).map(c=>c.instanceId);
        if(!removed.length)throw Error("unexpected active buff without held reward");
        if(after.extraBattlecriesThisTurn<removed.length)throw Error("more removed than recorded extra spells");
        uses.push({seed,seat:after.id,round:state.round,spellIds:removed,extraTriggers:after.extraBattlecriesThisTurn,
          allBattlecriesDelta:(after.battlecriesTriggered??0)-(before.battlecriesTriggered??0),alive:after.alive});
      }
    }
    state=next;steps++;parity++;
  }
  if(state.phase==="gameOver")completed++;else truncated++;
  phases+=steps;console.error(seed,steps,completed,truncated);
}
const key=(x:{seed:number;seat:string;spellId:string})=>[x.seed,x.seat,x.spellId].join("/");
const grantedIds=new Set(grants.map(key)),usedIds=uses.flatMap(u=>u.spellIds.map(spellId=>key({...u,spellId})));
if(usedIds.some(id=>!grantedIds.has(id)))throw Error("unmatched reward cast receipt");
console.log(JSON.stringify({version,poolHash:aiLateGamePoolIdentity("frostlamp",version).poolHash,seedRanges,completed,truncated,phases,parity,totals,perProfile,purchases,
  ownedPhysicalMissionEntities:missionEntities.size,completedPhysicalMissionEntities:completedEntities.size,
  grants:grantedIds.size,used:usedIds.length,useTurns:uses.length,usesWithAnyBattlecry:uses.filter(u=>u.allBattlecriesDelta>0).length,
  observations:{grants,uses},scope:"Exact hand IDs newly observed after phases and disappearance with active turn bonus; all Battlecry count delta includes combat, not causal additional triggers. No policy/rank comparison."},null,2));
if(truncated)process.exitCode=1;
