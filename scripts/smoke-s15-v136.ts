/** Actual native fixed-target Battlecry spell receipts, not strength evidence. */
import {createHash} from "node:crypto";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics} from "../lib/game/engine.ts";
import {rosterRotationEligibility,tierSevenDefinitionsForRosterVersion} from "../lib/game/content.ts";
import {tavernSpellRotationEligibility} from "../lib/game/tavern-spells.ts";
import {S15_V135_ROSTER_VERSION} from "../lib/game/s15-rotation-v135.ts";
import {S15_V136_ROSTER_VERSION,S15_REVERBER_DRAKE_ID} from "../lib/game/s15-rotation-v136.ts";
import {S15_ECHOING_ROAR_ID} from "../lib/game/s15-rotation-v133.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
const version=S15_V136_ROSTER_VERSION,id=S15_REVERBER_DRAKE_ID;
const seedRanges=[{startSeed:102460001,seeds:12},{startSeed:102470001,seeds:12}];
const {poolExcluded,excluded}=rosterRotationEligibility(version),spell=tavernSpellRotationEligibility(version);
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const check=(ok:unknown,msg:string)=>{if(!ok)throw Error(msg);};
type Count={shop:number;hand:number;board:number;purchases:number;latePurchases:number;printedPulses:number;latePrintedPulses:number;actualCasts:number;attackGrowth:number;healthGrowth:number;combatCasts:number};
const blank=():Count=>({shop:0,hand:0,board:0,purchases:0,latePurchases:0,printedPulses:0,latePrintedPulses:0,actualCasts:0,attackGrowth:0,healthGrowth:0,combatCasts:0});
const total=blank(),perProfile:Record<string,Count>={};
for(const i of Array.from({length:8},(_,i)=>i)){
 const profile=getAiStrategyProfile("player-"+i).id;perProfile[profile]??=blank();
}
const add=(seat:string,k:keyof Count,n=1)=>{const row=perProfile[getAiStrategyProfile(seat).id]??=blank();row[k]+=n;total[k]+=n;};
let completed=0,truncated=0,phases=0,parity=0,dragonLobbies=0;
const receipts:unknown[]=[],castGames=new Set<number>(),observedSources=new Set<string>();
check(hash(tierSevenDefinitionsForRosterVersion(version))===hash(tierSevenDefinitionsForRosterVersion(S15_V135_ROSTER_VERSION)),"changed tier seven");
check(hash(spell)===hash(tavernSpellRotationEligibility(S15_V135_ROSTER_VERSION)),"changed spell eligibility");
for(const range of seedRanges)assertAiBenchmarkSeedAccess(range);
for(const {startSeed,seeds} of seedRanges)for(let seed=startSeed;seed<startSeed+seeds;seed++){
 let state=createAiLateGameBenchmarkGame("frostlamp",seed,version),steps=0;
 const dragons=state.activeTribes.includes("dragon");if(dragons)dragonLobbies++;
 check(dragons?state.pool[id]>0:state.pool[id]===0,"wrong Dragon pool "+seed);
 while(state.phase!=="gameOver"&&steps<60){
  check(!poolExcluded.some(x=>Object.hasOwn(state.pool,x)),"retired minion in pool");
  check(!spell.excluded.some(x=>Object.hasOwn(state.spellPool,x))&&spell.required.every(x=>Object.hasOwn(state.spellPool,x)),"wrong spell pool");
  for(const p of state.players)for(const [zone,cards] of [["shop",p.shop],["hand",p.hand],["board",p.board]] as const)for(const c of cards){
   check(!excluded.includes(c.definitionId),"retired card in normal state");
   if(c.kind!=="minion")continue;
   if(c.definitionId===id){add(p.id,zone);if(zone==="board"&&p.alive)observedSources.add([seed,p.id,c.instanceId].join("/"));}
  }
  const next=advanceHeadlessGameWithRecruitFlowDiagnostics(state,row=>{
   const purchases=row.purchases.filter(x=>x.definitionId===id).length;
   if(purchases){add(row.seat,"purchases",purchases);if(row.round>=9)add(row.seat,"latePurchases",purchases);}
   for(const r of row.fixedBattlecrySpells??[]){
    check(r.sourceDefinitionId===id&&r.definitionId===S15_ECHOING_ROAR_ID&&r.targetId&&r.actualCasts>=1&&r.attackGrowth>=3&&r.healthGrowth>=3,"invalid fixed battlecry receipt "+seed);
    castGames.add(seed);receipts.push({seed,round:row.round,seat:row.seat,...r});
    add(row.seat,"printedPulses");if(row.round>=9)add(row.seat,"latePrintedPulses");
    add(row.seat,"actualCasts",r.actualCasts);add(row.seat,"attackGrowth",r.attackGrowth);add(row.seat,"healthGrowth",r.healthGrowth);
   }
  });
  check(hash(next)===hash(advanceHeadlessGame(state)),"observer changed state "+seed+"/"+steps);
  // Combat event receipt on the visible anchor only, not all eight combat boards.
  if(state.phase==="recruit"){
   for(const e of next.lastBattle?.events??[]){
    if(e.type==="tavernSpellCast"&&e.cardName==="回响咆哮"&&e.message.includes("战斗附魔")&&e.actorPlayerId)
      add(e.actorPlayerId,"combatCasts");
   }
  }
  state=next;steps++;parity++;
 }
 if(state.phase==="gameOver")completed++;else truncated++;
 phases+=steps;console.error(seed,steps,completed,truncated,total.printedPulses,total.actualCasts);
}
console.log(JSON.stringify({version,poolHash:aiLateGamePoolIdentity("frostlamp",version).poolHash,seedRanges,completed,truncated,phases,parity,dragonLobbies,castGames:castGames.size,observedSources:observedSources.size,total,perProfile,receipts,scope:"Native actual fixed Battlecry spell receipts; combat count visible anchor only. Growth counter gains at cast are not actual subsequent retained stats or rank evidence."},null,2));
if(truncated)process.exitCode=1;
