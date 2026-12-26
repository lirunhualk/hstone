/** Actual paid native minion Activate and physical receipt smoke, no ranking evidence. */
import {createHash} from "node:crypto";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics,advanceHeadlessGameWithEndTurnSourceDiagnostics} from "../lib/game/engine.ts";
import {rosterRotationEligibility,tierSevenDefinitionsForRosterVersion} from "../lib/game/content.ts";
import {tavernSpellRotationEligibility} from "../lib/game/tavern-spells.ts";
import {S15_V133_ROSTER_VERSION} from "../lib/game/s15-rotation-v133.ts";
import {S15_V134_ROSTER_VERSION,S15_SCALED_SOVEREIGN_ID,S15_ACTIVATION_USED_ROUND_COUNTER} from "../lib/game/s15-rotation-v134.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
const version=S15_V134_ROSTER_VERSION,id=S15_SCALED_SOVEREIGN_ID,seedRanges=[{startSeed:102380001,seeds:6},{startSeed:102390001,seeds:6}];
const {poolExcluded,excluded}=rosterRotationEligibility(version),spell=tavernSpellRotationEligibility(version);
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const check=(ok:unknown,msg:string)=>{if(!ok)throw Error(msg);};
type Count={shop:number;hand:number;board:number;purchases:number;latePurchases:number;paidActivations:number;lateActivations:number;activationGold:number;activatedRecruitTurns:number;multiplePaidRecruitTurns:number;growthEvents:number};
const blank=():Count=>({shop:0,hand:0,board:0,purchases:0,latePurchases:0,paidActivations:0,lateActivations:0,activationGold:0,activatedRecruitTurns:0,multiplePaidRecruitTurns:0,growthEvents:0});
const total=blank(),perProfile:Record<string,Count>={};
const add=(seat:string,k:keyof Count,n=1)=>{const row=perProfile[getAiStrategyProfile(seat).id]??=blank();row[k]+=n;total[k]+=n;};
let completed=0,truncated=0,phases=0,parity=0,dragonLobbies=0;
const observedSources=new Set<string>(),activatedGames=new Set<number>();
check(hash(tierSevenDefinitionsForRosterVersion(version))===hash(tierSevenDefinitionsForRosterVersion(S15_V133_ROSTER_VERSION)),"changed tier seven");
check(hash(spell)===hash(tavernSpellRotationEligibility(S15_V133_ROSTER_VERSION)),"changed spell eligibility");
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
   const marker=c.effectCounters?.[S15_ACTIVATION_USED_ROUND_COUNTER];
   if(marker!==undefined)check(c.definitionId===id&&Number.isSafeInteger(marker)&&marker>0&&marker<=state.round,"invalid activation charge "+seed);
   if(c.definitionId===id){
    add(p.id,zone);if(zone==="board"&&p.alive)observedSources.add([seed,p.id,c.instanceId].join("/"));
   }
  }
  const next=advanceHeadlessGameWithRecruitFlowDiagnostics(state,row=>{
   const purchased=row.purchases.filter(x=>x.definitionId===id).length;
   if(purchased){add(row.seat,"purchases",purchased);if(row.round>=9)add(row.seat,"latePurchases",purchased);}
   const gold=row.goldSpend.activation??0;
   check(Number.isSafeInteger(gold)&&gold>=0&&gold%2===0,"illegal activation spend "+seed);
   if(gold){
    activatedGames.add(seed);add(row.seat,"activationGold",gold);add(row.seat,"paidActivations",gold/2);
    if(row.round>=9)add(row.seat,"lateActivations",gold/2);
    add(row.seat,"activatedRecruitTurns");if(gold>=4)add(row.seat,"multiplePaidRecruitTurns");
   }
  });
  const end=advanceHeadlessGameWithEndTurnSourceDiagnostics(state,row=>{
   for(const event of row.events.filter(e=>e.mechanic==="recurringGrowthEnchantment")){
    check(event.retained.some(c=>c.id===event.hostId&&c.delta>=2*event.triggerCount),"missing actual retained growth");
    add(row.seat,"growthEvents");
   }
  });
  check(hash(next)===hash(advanceHeadlessGame(state))&&hash(next)===hash(end),"observer changed state "+seed+"/"+steps);
  state=next;steps++;parity++;
 }
 if(state.phase==="gameOver")completed++;else truncated++;
 phases+=steps;console.error(seed,steps,completed,truncated,total.paidActivations,total.growthEvents);
}
console.log(JSON.stringify({version,poolHash:aiLateGamePoolIdentity("frostlamp",version).poolHash,seedRanges,completed,truncated,phases,parity,dragonLobbies,activatedGames:activatedGames.size,observedSources:observedSources.size,total,perProfile,scope:"Actual activation Gold receipts at exactly 2 Gold; multiple per recruit turn can come from multiple physical sources, not evidence of refresh alone. Growth receipt includes all recurring enchantments. Not rank evidence."},null,2));
if(truncated)process.exitCode=1;
