import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {S15_V72_ROSTER_VERSION} from "../lib/game/content.ts";
import {advanceHeadlessGameWithVisibleTripleBundleDiagnostics,type AiVisibleTripleBundleDiagnostic} from "../lib/game/engine.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
const startSeed=99_220_001,seeds=24;assertAiBenchmarkSeedAccess({startSeed,seeds});
const make=()=>({plans:0,bought:[0,0,0],quotedGold:0});
type Bucket=ReturnType<typeof make>;
const total=make(),byProfile:Record<string,Bucket>={},byDefinition:Record<string,Bucket>={};
let completed=0,truncated=0,steps=0;
function observe(row:AiVisibleTripleBundleDiagnostic){
 for(const b of [total,byProfile[row.profile]??=make(),byDefinition[row.definitionId]??=make()]){
   b.plans++;b.bought[row.bought]++;b.quotedGold+=row.cost;
 }
}
for(let seed=startSeed;seed<startSeed+seeds;seed++){
 let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V72_ROSTER_VERSION);
 for(let n=0;n<80&&state.phase!=="gameOver";n++){state=advanceHeadlessGameWithVisibleTripleBundleDiagnostics(state,observe);steps++;}
 if(state.phase==="gameOver")completed++;else truncated++;
}
console.log(JSON.stringify({rules:aiLateGamePoolIdentity("frostlamp",S15_V72_ROSTER_VERSION),startSeed,seeds,completed,truncated,steps,total,byProfile,byDefinition,scope:"one highest-scoring currently quoted two-buy triple bundle per decision; deduplicated physical pair per recruit; actual baseline buyMinion successes by original offer ID during that recruit, not inferred triple completion, independent opportunity count, or causal strength",engineSha256:createHash("sha256").update(readFileSync(new URL("../lib/game/engine.ts",import.meta.url))).digest("hex")},null,2));if(truncated)process.exitCode=1;
