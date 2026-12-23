/** Fixed v56 actual recruit-end quote diagnostic; not policy evaluation. */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createAiLateGameBenchmarkGame, aiLateGamePoolIdentity } from "./benchmark-ai-late-game.ts";
import { S15_V56_ROSTER_VERSION } from "../lib/game/content.ts";
import { advanceHeadlessGameWithHeroPowerStopDiagnostics } from "../lib/game/engine.ts";
const startSeed=98_360_001,seeds=24;
const stats:Record<string,{affordable:number;usable:number;free:number;gold:number;profiles:Record<string,number>}>={};
let complete=0,truncated=0;
for(let seed=startSeed;seed<startSeed+seeds;seed++){
 let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V56_ROSTER_VERSION);
 while(state.phase!=="gameOver"&&state.round<=40){
  state=advanceHeadlessGameWithHeroPowerStopDiagnostics(state,o=>{
   const s=stats[o.effect]??={affordable:0,usable:0,free:0,gold:0,profiles:{}};
   s.affordable++;
   if(o.usable){s.usable++;s.free+=Number(o.cost===0);s.gold+=o.gold;
     s.profiles[o.profile]=(s.profiles[o.profile]??0)+1;}
  });
 }
 if(state.phase==="gameOver")complete++;else truncated++;
}
console.log(JSON.stringify({rules:aiLateGamePoolIdentity("frostlamp",S15_V56_ROSTER_VERSION),startSeed,seeds,complete,truncated,scope:"round>=6,tier>=3,actual end,unused affordable manual hero power; counts not independent",engineSha256:createHash("sha256").update(readFileSync(new URL("../lib/game/engine.ts",import.meta.url))).digest("hex"),stats},null,2));
if(truncated)process.exitCode=1;
