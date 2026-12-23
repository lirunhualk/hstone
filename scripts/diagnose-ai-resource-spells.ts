/** Current live v69; observational only, independent of candidate promotion. */
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {S15_V69_ROSTER_VERSION} from "../lib/game/content.ts";
import {advanceHeadlessGameWithResourceSpellDiagnostics, type AiResourceSpellDiagnostic} from "../lib/game/engine.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
const startSeed=99_060_001,seeds=24;
assertAiBenchmarkSeedAccess({startSeed,seeds});
type Bucket={bought:number;cast:number;stillInHand:number;goldCost:number;healthCost:number;primaryGold:number;primaryRefreshes:number;netGold:number;netRefreshes:number;noLaterSpend:number;noLaterFreeRefresh:number;goldEndAtLeastPrimary:number;refreshEndAtLeastPrimary:number;sumLaterGoldSpent:number;sumLaterFreeRefreshUsed:number;positiveGuaranteedGoldNet:number;nonPositiveGuaranteedGoldNet:number};
function make():Bucket{return {bought:0,cast:0,stillInHand:0,goldCost:0,healthCost:0,primaryGold:0,primaryRefreshes:0,netGold:0,netRefreshes:0,noLaterSpend:0,noLaterFreeRefresh:0,goldEndAtLeastPrimary:0,refreshEndAtLeastPrimary:0,sumLaterGoldSpent:0,sumLaterFreeRefreshUsed:0,positiveGuaranteedGoldNet:0,nonPositiveGuaranteedGoldNet:0}}
function add(b:Bucket,row:AiResourceSpellDiagnostic){
 b.bought++;b.cast+=Number(row.cast);b.stillInHand+=Number(row.stillInHand);
 if(row.currency==="gold")b.goldCost+=row.cost;else b.healthCost+=row.cost;
 if(!row.cast)return;
 b.primaryGold+=row.primaryGoldGranted;b.primaryRefreshes+=row.primaryRefreshesGranted;b.netGold+=row.netGoldAtCast;b.netRefreshes+=row.netRefreshesAtCast;
 if(row.primaryGoldGranted>0){
  b.noLaterSpend+=Number(row.subsequentGoldSpent===0);
  b.goldEndAtLeastPrimary+=Number(row.endGold>=row.primaryGoldGranted);
  b.sumLaterGoldSpent+=row.subsequentGoldSpent;
  if(row.currency==="gold"){
   b.positiveGuaranteedGoldNet+=Number(row.primaryGoldGranted>row.cost);
   b.nonPositiveGuaranteedGoldNet+=Number(row.primaryGoldGranted<=row.cost);
  }
 }
 if(row.primaryRefreshesGranted>0){
  b.noLaterFreeRefresh+=Number(row.subsequentFreeRefreshesUsed===0);
  b.refreshEndAtLeastPrimary+=Number(row.endFreeRefreshes>=row.primaryRefreshesGranted);
  b.sumLaterFreeRefreshUsed+=row.subsequentFreeRefreshesUsed;
 }
}
let completed=0,truncated=0,steps=0;const total=make(),byEffect:Record<string,Bucket>={},byProfile:Record<string,Bucket>={},byEffectProfile:Record<string,Bucket>={};
for(let seed=startSeed;seed<startSeed+seeds;seed++){
 let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V69_ROSTER_VERSION);
 for(let n=0;n<80&&state.phase!=="gameOver";n++){
  state=advanceHeadlessGameWithResourceSpellDiagnostics(state,row=>{
   if(row.round<6||row.tier<3)return;
   for(const bucket of [total,byEffect[row.effect]??=make(),byProfile[row.profile]??=make(),byEffectProfile[row.effect+"/"+row.profile]??=make()])add(bucket,row);
  });
  steps++;
 }
 if(state.phase==="gameOver")completed++;else truncated++;
}
console.log(JSON.stringify({rules:aiLateGamePoolIdentity("frostlamp",S15_V69_ROSTER_VERSION),startSeed,seeds,completed,truncated,steps,total,byEffect,byProfile,byEffectProfile,
 scope:"actual same-turn purchased immediate-resource Tavern spells in AI recruit round>=6 tier>=3; physical instance matched to actual cast, primary printed gain and net gain including synchronous triggers, later paid gold and freeRefreshes-counter usage; fungible balances and multiple purchased spells can overlap so later use counts are not causal or additive; end balance sampled before end-of-turn triggers; no missed-offer, opportunity-cost, profitability, or combat gain inference",
 engineSha256:createHash("sha256").update(readFileSync(new URL("../lib/game/engine.ts",import.meta.url))).digest("hex")},null,2));if(truncated)process.exitCode=1;
