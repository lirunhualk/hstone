/** Paid activation receipts and exact observer parity, not a policy strength experiment. */
import {createHash} from "node:crypto";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics} from "../lib/game/engine.ts";
import {rosterRotationEligibility,tierSevenDefinitionsForRosterVersion} from "../lib/game/content.ts";
import {tavernSpellRotationEligibility} from "../lib/game/tavern-spells.ts";
import {S15_V134_ROSTER_VERSION,S15_SCALED_SOVEREIGN_ID,S15_ACTIVATION_USED_ROUND_COUNTER} from "../lib/game/s15-rotation-v134.ts";
import {S15_V135_ROSTER_VERSION,S15_EFFICIENT_ENGINEER_ID} from "../lib/game/s15-rotation-v135.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
const version=S15_V135_ROSTER_VERSION,id=S15_EFFICIENT_ENGINEER_ID;
const seedRanges=[{startSeed:102430001,seeds:6},{startSeed:102440001,seeds:6}];
const {poolExcluded,excluded}=rosterRotationEligibility(version),spell=tavernSpellRotationEligibility(version);
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const check=(ok:unknown,msg:string)=>{if(!ok)throw Error(msg);};
type Count={shop:number;hand:number;board:number;purchase:number;latePurchase:number;engineerActivation:number;lateEngineerActivation:number;sovereignActivation:number;paidGold:number;addedHandCards:number;addedChromadrakes:number};
const blank=():Count=>({shop:0,hand:0,board:0,purchase:0,latePurchase:0,engineerActivation:0,lateEngineerActivation:0,sovereignActivation:0,paidGold:0,addedHandCards:0,addedChromadrakes:0});
const total=blank(),perProfile:Record<string,Count>={};
const add=(seat:string,k:keyof Count,n=1)=>{const row=perProfile[getAiStrategyProfile(seat).id]??=blank();row[k]+=n;total[k]+=n;};
let completed=0,truncated=0,phases=0,parity=0,dragonLobbies=0;
const receipts:unknown[]=[],activatedGames=new Set<number>(),observedSources=new Set<string>();
check(hash(tierSevenDefinitionsForRosterVersion(version))===hash(tierSevenDefinitionsForRosterVersion(S15_V134_ROSTER_VERSION)),"changed tier seven");
check(hash(spell)===hash(tavernSpellRotationEligibility(S15_V134_ROSTER_VERSION)),"changed spell eligibility");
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
   if(marker!==undefined)check([id,S15_SCALED_SOVEREIGN_ID].includes(c.definitionId)&&Number.isSafeInteger(marker)&&marker>0&&marker<=state.round,"invalid activation charge "+seed);
   if(c.definitionId===id){add(p.id,zone);if(zone==="board"&&p.alive)observedSources.add([seed,p.id,c.instanceId].join("/"));}
  }
  const next=advanceHeadlessGameWithRecruitFlowDiagnostics(state,row=>{
   const purchased=row.purchases.filter(x=>x.definitionId===id).length;
   if(purchased){add(row.seat,"purchase",purchased);if(row.round>=9)add(row.seat,"latePurchase",purchased);}
   const acts=row.activations??[],gold=row.goldSpend.activation??0;
   check(acts.reduce((n,a)=>n+a.goldCost,0)===gold,"activation receipt budget mismatch "+seed);
   for(const a of acts){
    receipts.push({seed,round:row.round,seat:row.seat,...a});
    add(row.seat,"paidGold",a.goldCost);
    if(a.sourceDefinitionId===id){
     check(a.targetId&&a.targetId!==a.sourceId&&a.targetDefinitionId&&a.goldCost===1,"invalid targeted activation "+seed);
     activatedGames.add(seed);add(row.seat,"engineerActivation");if(row.round>=9)add(row.seat,"lateEngineerActivation");
     add(row.seat,"addedHandCards",a.handAddedDefinitionIds.length);
     add(row.seat,"addedChromadrakes",a.handAddedDefinitionIds.filter(x=>/^BG34_63[4-8]t$/.test(x)).length);
    }else{
     check(a.sourceDefinitionId===S15_SCALED_SOVEREIGN_ID&&a.goldCost===2&&a.targetId===null,"invalid Sovereign activation "+seed);
     add(row.seat,"sovereignActivation");
    }
   }
  });
  check(hash(next)===hash(advanceHeadlessGame(state)),"observer changed state "+seed+"/"+steps);
  state=next;steps++;parity++;
 }
 if(state.phase==="gameOver")completed++;else truncated++;
 phases+=steps;console.error(seed,steps,completed,truncated,total.engineerActivation,total.sovereignActivation);
}
console.log(JSON.stringify({version,poolHash:aiLateGamePoolIdentity("frostlamp",version).poolHash,seedRanges,completed,truncated,phases,parity,dragonLobbies,activatedGames:activatedGames.size,observedSources:observedSources.size,total,perProfile,receipts,scope:"Native actual paid activation receipts; new hand IDs may include other Gold-spend or triple effects. Rule reachability, not strength."},null,2));
if(truncated)process.exitCode=1;
