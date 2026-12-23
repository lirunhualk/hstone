import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {S15_V77_ROSTER_VERSION} from "../lib/game/content.ts";
import {advanceHeadlessGameWithHandSaleSettlementDiagnostics,type AiHandSaleSettlementDiagnostic} from "../lib/game/engine.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
const startSeed=99_490_001,seeds=24;assertAiBenchmarkSeedAccess({startSeed,seeds});
const make=()=>({sales:0,planned:0,differentOriginal:0,differentNew:0,magnetized:0,nextSale:0,unfilled:0,originalGainDelta:0,worseOriginal:0});
type Bucket=ReturnType<typeof make>;
const total=make(),byProfile:Record<string,Bucket>={};
let completed=0,truncated=0,steps=0;
function observe(row:AiHandSaleSettlementDiagnostic){
  for(const b of [total,byProfile[row.profile]??=make()]){
    b.sales++;b[row.result]++;
    if(row.result==="differentOriginal"&&row.actualOriginalGain!==null){
      b.originalGainDelta+=row.actualOriginalGain-row.plannedGain;
      if(row.actualOriginalGain<row.plannedGain)b.worseOriginal++;
    }
  }
}
for(let seed=startSeed;seed<startSeed+seeds;seed++){
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V77_ROSTER_VERSION);
  for(let n=0;n<80&&state.phase!=="gameOver";n++){state=advanceHeadlessGameWithHandSaleSettlementDiagnostics(state,observe);steps++;}
  if(state.phase==="gameOver")completed++;else truncated++;
}
console.log(JSON.stringify({rules:aiLateGamePoolIdentity("frostlamp",S15_V77_ROSTER_VERSION),startSeed,seeds,completed,truncated,steps,total,byProfile,scope:"physical successful sale; next actual successful play in same hand-processing invocation; compare static gains on original sold slot for original safe hand candidates; no assumed counterfactual results",engineSha256:createHash("sha256").update(readFileSync(new URL("../lib/game/engine.ts",import.meta.url))).digest("hex")},null,2));if(truncated)process.exitCode=1;
