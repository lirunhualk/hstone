/** v132 native Golden-only invariants and actual receipt smoke, not rank comparison. */
import {createHash} from "node:crypto";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics} from "../lib/game/engine.ts";
import {rosterRotationEligibility,tierSevenDefinitionsForRosterVersion} from "../lib/game/content.ts";
import {tavernSpellRotationEligibility} from "../lib/game/tavern-spells.ts";
import {S15_V131_ROSTER_VERSION} from "../lib/game/s15-rotation-v131.ts";
import {S15_V132_ROSTER_VERSION,S15_AUREATE_LAUREATE_ID} from "../lib/game/s15-rotation-v132.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
const version=S15_V132_ROSTER_VERSION,id=S15_AUREATE_LAUREATE_ID,seedRanges=[{startSeed:102190001,seeds:6},{startSeed:102200001,seeds:6}];
const {poolExcluded,excluded}=rosterRotationEligibility(version),spell=tavernSpellRotationEligibility(version);
const totals={shop:0,hand:0,board:0,ghost:0},perProfile:Record<string,{shop:number;hand:number;board:number;ghost:number;purchases:number;sales:number}>={};
const owned=new Set<string>(),purchased=new Set<string>(),boardOwned=new Set<string>(),generated=new Set<string>();
let completed=0,truncated=0,phases=0,parity=0,pirateLobbies=0,purchases=0,sales=0,purchasesLate=0;
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const check=(ok:unknown,msg:string)=>{if(!ok)throw Error(msg);};
check(hash(tierSevenDefinitionsForRosterVersion(version))===hash(tierSevenDefinitionsForRosterVersion(S15_V131_ROSTER_VERSION)),"wrong tier7 registry");
check(hash(spell)===hash(tavernSpellRotationEligibility(S15_V131_ROSTER_VERSION)),"wrong spell eligibility");
for(const r of seedRanges)assertAiBenchmarkSeedAccess(r);
for(const {startSeed,seeds} of seedRanges)for(let seed=startSeed;seed<startSeed+seeds;seed++){
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,version),steps=0;
  const pirates=state.activeTribes.includes("pirate");if(pirates)pirateLobbies++;
  check(pirates?state.pool[id]>0:state.pool[id]===0,"wrong initial eligibility "+seed);
  while(state.phase!=="gameOver"&&steps<60){
    check(!poolExcluded.some(old=>Object.hasOwn(state.pool,old)),"forbidden pool "+seed);
    check(!spell.excluded.some(old=>Object.hasOwn(state.spellPool,old))&&spell.required.every(k=>Object.hasOwn(state.spellPool,k)),"wrong spell pool "+seed);
    for(const player of state.players){
      const c=perProfile[getAiStrategyProfile(player.id).id]??={shop:0,hand:0,board:0,ghost:0,purchases:0,sales:0};
      for(const [zone,cards] of [["shop",player.shop],["hand",player.hand],["board",player.board],["ghost",player.ghostHand??[]]] as const)for(const card of cards){
        check(!excluded.includes(card.definitionId),"forbidden card "+seed);
        if(card.definitionId!==id)continue;
        if(card.kind!=="minion")throw Error("incorrect kind");
        check(card.tier===1&&card.golden&&card.cardId==="BG32_236_G"&&!card.grantsTripleReward&&Number.isInteger(card.poolCopies)&&card.poolCopies>=0&&card.poolCopies<=1,"wrong Golden-only identity "+seed+"/"+state.round+"/"+zone);
        totals[zone]++;c[zone]++;
        const key=[seed,player.id,card.instanceId].join("/");
        if(zone!=="shop"&&zone!=="ghost"&&player.alive)owned.add(key);
        if(zone==="board"&&player.alive)boardOwned.add(key);
        if(card.poolCopies===0&&zone!=="ghost")generated.add(key);
      }
    }
    const next=advanceHeadlessGameWithRecruitFlowDiagnostics(state,r=>{
      const c=perProfile[getAiStrategyProfile(r.seat).id];
      for(const p of r.purchases.filter(p=>p.definitionId===id)){
        purchases++;c.purchases++;purchased.add([seed,r.seat,p.instanceId].join("/"));if(r.round>=9)purchasesLate++;
      }
      for(const sale of r.sales.filter(x=>x.definitionId===id)){sales++;c.sales++;check(sale.refund===1,"incorrect sale price");}
      for(const card of r.afterEndTurn.board.filter(card=>card.definitionId===id)){check(card.golden,"not Golden in actual recruit");boardOwned.add([seed,r.seat,card.instanceId].join("/"));}
    });
    check(hash(next)===hash(advanceHeadlessGame(state)),"observer changed state "+seed+"/"+steps);
    state=next;steps++;parity++;
  }
  if(state.phase==="gameOver")completed++;else truncated++;
  phases+=steps;console.error(seed,steps,completed,truncated,purchases);
}
console.log(JSON.stringify({version,poolHash:aiLateGamePoolIdentity("frostlamp",version).poolHash,seedRanges,completed,truncated,phases,parity,pirateLobbies,
  totals,perProfile,purchases,purchasesLate,purchasedPhysical:purchased.size,ownedPhysical:owned.size,boardPhysical:boardOwned.size,generatedPhysical:generated.size,sales,
  scope:"Physical identity, rule eligibility, actual purchases/sales and observer parity; no causal rank or cross-pool strength comparison."},null,2));
if(truncated)process.exitCode=1;
