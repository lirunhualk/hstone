/** Actual own-seat successful Natural Blessing targeting; not causal evidence. */
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {S15_V62_ROSTER_VERSION} from "../lib/game/content.ts";
import {advanceHeadlessGameWithBlessingTargetDiagnostics} from "../lib/game/engine.ts";
const startSeed=98_670_001,seeds=24;
let completed=0,truncated=0;
type Bucket={casts:number;chosenBoard:number;bestBoard:number;missedBoard:number;zeroInsteadOfPositive:number;chosenHand:number;missedHandAtSameBoard:number;neutral:number;chosenShop:number};
const make=():Bucket=>({casts:0,chosenBoard:0,bestBoard:0,missedBoard:0,zeroInsteadOfPositive:0,chosenHand:0,missedHandAtSameBoard:0,neutral:0,chosenShop:0});
const total=make(),byProfile:Record<string,Bucket>={};
for(let seed=startSeed;seed<startSeed+seeds;seed++){
 let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V62_ROSTER_VERSION);
 while(state.phase!=="gameOver"&&state.round<=40){
  state=advanceHeadlessGameWithBlessingTargetDiagnostics(state,obs=>{
    if(obs.round<6||obs.tier<3)return;
    for(const bucket of [total,byProfile[obs.profile]??=make()]){
      bucket.casts++;bucket.chosenBoard+=obs.chosenBoard;bucket.bestBoard+=obs.bestBoard;
      bucket.missedBoard+=Number(obs.bestBoard>obs.chosenBoard);
      bucket.zeroInsteadOfPositive+=Number(obs.chosenBoard===0&&obs.bestBoard>0);
      bucket.chosenHand+=obs.chosenHand;
      bucket.missedHandAtSameBoard+=Number(obs.bestBoard===obs.chosenBoard&&obs.bestHandAtBestBoard>obs.chosenHand);
      bucket.neutral+=Number(obs.chosenNeutral);bucket.chosenShop+=obs.chosenShop;
    }
  });
 }
 if(state.phase==="gameOver")completed++;else truncated++;
}
console.log(JSON.stringify({rules:aiLateGamePoolIdentity("frostlamp",S15_V62_ROSTER_VERSION),startSeed,seeds,completed,truncated,total,byProfile,
scope:"actual successful new Natural Blessing casts at round>=6 and tier>=3; count current persistent friendly board bodies, portrait hand and transient shop separately; not causal data",
engineSha256:createHash("sha256").update(readFileSync(new URL("../lib/game/engine.ts",import.meta.url))).digest("hex")},null,2));
if(truncated)process.exitCode=1;
