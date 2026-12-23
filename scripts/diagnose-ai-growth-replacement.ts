/** Actual held-card replacement sales, visible formation heuristic not causal growth. */
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {S15_V64_ROSTER_VERSION} from "../lib/game/content.ts";
import {advanceHeadlessGameWithGrowthReplacementDiagnostics} from "../lib/game/engine.ts";
const startSeed=98_810_001,seeds=24;
let completed=0,truncated=0;
type Bucket={sales:number;recurringSources:number;growthLoss8:number;safeGrowthLoss8:number;alternativeNonEngine:number;candidateWindow:number};
const make=():Bucket=>({sales:0,recurringSources:0,growthLoss8:0,safeGrowthLoss8:0,alternativeNonEngine:0,candidateWindow:0});
const total=make(),byProfile:Record<string,Bucket>={};
for(let seed=startSeed;seed<startSeed+seeds;seed++){
 let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V64_ROSTER_VERSION);
 while(state.phase!=="gameOver"&&state.round<=40){
  state=advanceHeadlessGameWithGrowthReplacementDiagnostics(state,obs=>{
    if(obs.round<8||obs.tier<4)return;
    const growth=obs.sourceHasRecurringEngine&&obs.growthLoss>=8;
    const safe=growth&&obs.healthWithArmor>=16;
    for(const b of [total,byProfile[obs.profile]??=make()]){
      b.sales++;b.recurringSources+=Number(obs.sourceHasRecurringEngine);b.growthLoss8+=Number(growth);
      b.safeGrowthLoss8+=Number(safe);b.alternativeNonEngine+=Number(safe&&obs.alternativeGain!==null);
      b.candidateWindow+=Number(safe&&obs.alternativeGain!==null&&obs.gain-obs.alternativeGain<=4);
    }
  });
 }
 if(state.phase==="gameOver")completed++;else truncated++;
}
console.log(JSON.stringify({rules:aiLateGamePoolIdentity("frostlamp",S15_V64_ROSTER_VERSION),startSeed,seeds,completed,truncated,total,byProfile,
scope:"actual successful held-card full-board replacement sale round>=8 tier>=4; recurring source with visible composition score loss>=8, health+armor>=16 and nonnegative alternate nongrowth swap gain within4; score not realized outcome",
engineSha256:createHash("sha256").update(readFileSync(new URL("../lib/game/engine.ts",import.meta.url))).digest("hex")},null,2));
if(truncated)process.exitCode=1;
