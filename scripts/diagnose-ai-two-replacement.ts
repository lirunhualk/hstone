import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {S15_V73_ROSTER_VERSION} from "../lib/game/content.ts";
import {advanceHeadlessGameWithTwoReplacementDiagnostics,type AiTwoReplacementDiagnostic} from "../lib/game/engine.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
const startSeed=99_271_001,seeds=24;assertAiBenchmarkSeedAccess({startSeed,seeds});
const make=()=>({plans:0,baselineFirstPurchased:0,alternativePurchased:[0,0,0],estimatedGainDiff:0});
type Bucket=ReturnType<typeof make>;
const total=make(),byProfile:Record<string,Bucket>={};
let completed=0,truncated=0,steps=0;
function observe(row:AiTwoReplacementDiagnostic){
 for(const b of [total,byProfile[row.profile]??=make()]){
   b.plans++;b.baselineFirstPurchased+=Number(row.baselineFirstPurchased);b.alternativePurchased[row.alternativePurchased]++;b.estimatedGainDiff+=row.alternativeGain-row.baselineGain;
 }
}
for(let seed=startSeed;seed<startSeed+seeds;seed++){
 let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V73_ROSTER_VERSION);
 for(let n=0;n<80&&state.phase!=="gameOver";n++){state=advanceHeadlessGameWithTwoReplacementDiagnostics(state,observe);steps++;}
 if(state.phase==="gameOver")completed++;else truncated++;
}
console.log(JSON.stringify({rules:aiLateGamePoolIdentity("frostlamp",S15_V73_ROSTER_VERSION),startSeed,seeds,completed,truncated,steps,total,byProfile,scope:"static two replacement alternative over baseline best first (with its own best static second), initial visible gold quotes, distinct positions, no hidden state; dedup original physical order per recruit and count actual baseline purchases, not independent or simulated gains",engineSha256:createHash("sha256").update(readFileSync(new URL("../lib/game/engine.ts",import.meta.url))).digest("hex")},null,2));if(truncated)process.exitCode=1;
