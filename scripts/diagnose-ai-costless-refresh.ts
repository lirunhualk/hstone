/** Actual own-seat recruit-stop costless-refresh opportunity diagnostic. */
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {S15_V60_ROSTER_VERSION} from "../lib/game/content.ts";
import {advanceHeadlessGameWithRecruitStopDiagnostics} from "../lib/game/engine.ts";
const startSeed=98_550_001,seeds=24;
let complete=0,truncated=0,stops=0;
type Bucket={all:number;unfrozen:number;oneGold:number;twoGold:number;profiles:Record<string,number>};
const make=():Bucket=>({all:0,unfrozen:0,oneGold:0,twoGold:0,profiles:{}});
const buckets={free:make(),rewind:make()};
for(let seed=startSeed;seed<startSeed+seeds;seed++){
 let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V60_ROSTER_VERSION);
 while(state.phase!=="gameOver"&&state.round<=40){
  state=advanceHeadlessGameWithRecruitStopDiagnostics(state,obs=>{
    if(obs.round<8||obs.tier<4)return;
    stops++;
    if(!obs.costlessSpellWindow)return;
    const b=buckets[obs.costlessSpellWindow];
    b.all++;b.unfrozen+=Number(!obs.frozen);b.oneGold+=Number(obs.gold===1);b.twoGold+=Number(obs.gold===2);
    b.profiles[obs.profile]=(b.profiles[obs.profile]??0)+1;
  });
 }
 if(state.phase==="gameOver")complete++;else truncated++;
}
console.log(JSON.stringify({rules:aiLateGamePoolIdentity("frostlamp",S15_V60_ROSTER_VERSION),startSeed,seeds,complete,truncated,stops,buckets,
 scope:"actual stops round>=8,tier>=4; full board and open hand, gold remains to buy a spell, legal refresh with zero net cost; not causal data",
 engineSha256:createHash("sha256").update(readFileSync(new URL("../lib/game/engine.ts",import.meta.url))).digest("hex")},null,2));
if(truncated)process.exitCode=1;
