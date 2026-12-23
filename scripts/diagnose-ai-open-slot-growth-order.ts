/** Actual safe recruit card play when at least two open board slots, not a prediction. */
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {S15_V63_ROSTER_VERSION} from "../lib/game/content.ts";
import {advanceHeadlessGameWithOpenSlotGrowthDiagnostics} from "../lib/game/engine.ts";
const startSeed=98_780_001,seeds=24;
let completed=0,truncated=0;
type Bucket={plays:number;missedBattlecryMultiplier:number;missedRecruitWatcher:number;both:number};
const make=():Bucket=>({plays:0,missedBattlecryMultiplier:0,missedRecruitWatcher:0,both:0});
const total=make(),byProfile:Record<string,Bucket>={};
for(let seed=startSeed;seed<startSeed+seeds;seed++){
 let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V63_ROSTER_VERSION);
 while(state.phase!=="gameOver"&&state.round<=40){
  state=advanceHeadlessGameWithOpenSlotGrowthDiagnostics(state,obs=>{
    if(obs.round<6||obs.tier<3)return;
    for(const b of [total,byProfile[obs.profile]??=make()]){
      b.plays++;b.missedBattlecryMultiplier+=Number(obs.missedBattlecryMultiplier);b.missedRecruitWatcher+=Number(obs.missedRecruitWatcher);
      b.both+=Number(obs.missedBattlecryMultiplier&&obs.missedRecruitWatcher);
    }
  });
 }
 if(state.phase==="gameOver")completed++;else truncated++;
}
console.log(JSON.stringify({rules:aiLateGamePoolIdentity("frostlamp",S15_V63_ROSTER_VERSION),startSeed,seeds,completed,truncated,total,byProfile,
scope:"actual successful minion plays round>=6 tier>=3, >=2 natural open slots and >=2 presently safe playable minions, currently held potential trigger engine; not causal data",
engineSha256:createHash("sha256").update(readFileSync(new URL("../lib/game/engine.ts",import.meta.url))).digest("hex")},null,2));
if(truncated)process.exitCode=1;
