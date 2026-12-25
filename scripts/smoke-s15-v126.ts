/** Frozen compatibility smoke. These seeds are consumed, not for AI promotion. */
import { createAiLateGameBenchmarkGame, aiLateGamePoolIdentity } from "./benchmark-ai-late-game.ts";
import { advanceHeadlessGameWithRecruitFlowDiagnostics } from "../lib/game/engine.ts";
import { rosterRotationEligibility } from "../lib/game/content.ts";
import { tavernSpellRotationEligibility } from "../lib/game/tavern-spells.ts";
import { getAiStrategyProfile } from "../lib/game/ai.ts";
import { S15_V126_ROSTER_VERSION, S15_RUTHLESS_PURSUER_ID } from "../lib/game/s15-rotation-v126.ts";
import { assertAiBenchmarkSeedAccess } from "./ai-seed-ledger.ts";
const version=S15_V126_ROSTER_VERSION;
const seedRanges=[{startSeed:101970001,seeds:6},{startSeed:101980001,seeds:6}];
const {poolExcluded,excluded}=rosterRotationEligibility(version);
const spell=tavernSpellRotationEligibility(version);
const perProfile:Record<string,{shop:number;hand:number;board:number}>= {};
const totals={shop:0,hand:0,board:0};
let aiSales=0,aiPurchases=0,discountedBountyPhaseOffers=0,discountedBountySameTurnPurchases=0,saleTurns=0;
let completed=0,truncated=0,phases=0;
for(const {startSeed,seeds} of seedRanges)assertAiBenchmarkSeedAccess({startSeed,seeds});
for(const {startSeed,seeds} of seedRanges)for(let seed=startSeed;seed<startSeed+seeds;seed++){
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,version),steps=0;
  while(state.phase!=="gameOver"&&steps<60){
    if(poolExcluded.some(id=>Object.hasOwn(state.pool,id)))throw Error("forbidden pool "+seed);
    if(spell.excluded.some(id=>Object.hasOwn(state.spellPool,id))||spell.required.some(id=>!Object.hasOwn(state.spellPool,id)))throw Error("wrong spell pool "+seed);
    for(const player of state.players){
      discountedBountyPhaseOffers += [...(player.spellShop?[player.spellShop]:[]),...player.additionalSpellShop].filter(c=>c.definitionId.includes("-bounty")&&c.shopPriceReduction===1).length;
      const counts=perProfile[getAiStrategyProfile(player.id).id]??={shop:0,hand:0,board:0};
      for(const zone of ["shop","hand","board"] as const)for(const card of player[zone]){
        if(excluded.includes(card.definitionId))throw Error("forbidden card "+seed);
        if(card.definitionId===S15_RUTHLESS_PURSUER_ID){counts[zone]++;totals[zone]++;}
      }
    }
    state=advanceHeadlessGameWithRecruitFlowDiagnostics(state,row=>{
      const sales=row.sales.filter(c=>c.definitionId===S15_RUTHLESS_PURSUER_ID).length;
      aiSales+=sales;aiPurchases+=row.purchases.filter(c=>c.definitionId===S15_RUTHLESS_PURSUER_ID).length;
      if(sales){
        saleTurns++;
        // A same-recruit co-occurrence, not attribution to the sale alone.
        discountedBountySameTurnPurchases+=row.purchases.filter(c=>c.definitionId.includes("-bounty")&&c.currency==="gold"&&c.cost===1).length;
      }
    });steps++;
  }
  if(state.phase==="gameOver")completed++;else truncated++;
  phases+=steps;
}
console.log(JSON.stringify({version, poolHash:aiLateGamePoolIdentity("frostlamp",version).poolHash,seedRanges,completed,truncated,phases,totals,perProfile,aiSales,aiPurchases,saleTurns,discountedBountyPhaseOffers,discountedBountySameTurnPurchases},null,2));
if(truncated)process.exitCode=1;
