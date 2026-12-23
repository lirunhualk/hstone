/** Actual own-seat Spellcraft targeting, offline diagnostic only. */
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {S15_V61_ROSTER_VERSION} from "../lib/game/content.ts";
import {advanceHeadlessGameWithSpellcraftTargetDiagnostics} from "../lib/game/engine.ts";
const naga=process.argv.includes("--naga-stratified");
const ranges=naga?[{startSeed:98_630_001,seeds:12},{startSeed:98_640_001,seeds:12},{startSeed:98_650_001,seeds:12}]:[{startSeed:98_600_001,seeds:24}];
const initialSeeds=ranges.flatMap(r=>Array.from({length:r.seeds},(_,i)=>r.startSeed+i));
const selectedSeeds=naga?initialSeeds.filter(seed=>createAiLateGameBenchmarkGame("frostlamp",seed,S15_V61_ROSTER_VERSION).activeTribes.includes("naga")):initialSeeds;
const startSeed=ranges[0].startSeed,seeds=selectedSeeds.length;
let complete=0,truncated=0,casts=0;
type Bucket={casts:number;permanentAvailable:number;permanentChosen:number;copyAvailable:number;copyChosen:number;bothAvailable:number};
const makes=():Bucket=>({casts:0,permanentAvailable:0,permanentChosen:0,copyAvailable:0,copyChosen:0,bothAvailable:0});
const total=makes(),effects:Record<string,Bucket>={},profiles:Record<string,Bucket>={};
for(const seed of selectedSeeds){
 let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V61_ROSTER_VERSION);
 while(state.phase!=="gameOver"&&state.round<=40){
  state=advanceHeadlessGameWithSpellcraftTargetDiagnostics(state,obs=>{
    if(obs.round<6||obs.tier<3)return;
    casts++;
    for(const b of [total,effects[obs.effect]??=makes(),profiles[obs.profile]??=makes()]){
      b.casts++;b.permanentAvailable+=Number(obs.readyPermanent>0);b.permanentChosen+=Number(obs.chosenPermanent);
      b.copyAvailable+=Number(obs.readyCopies>0);b.copyChosen+=Number(obs.chosenCopy);
      b.bothAvailable+=Number(obs.readyPermanent>0&&obs.readyCopies>0);
    }
  });
 }
 if(state.phase==="gameOver")complete++;else truncated++;
}
console.log(JSON.stringify({rules:aiLateGamePoolIdentity("frostlamp",S15_V61_ROSTER_VERSION),startSeed,seeds,...(naga?{initializationRanges:ranges,selectedSeeds}:{}),complete,truncated,casts,total,effects,profiles,
 scope:"actual friendly ordinary Spellcraft casts during round>=6 tier>=3 with legal ready permanent or copy targets; not causal data",
 engineSha256:createHash("sha256").update(readFileSync(new URL("../lib/game/engine.ts",import.meta.url))).digest("hex")},null,2));
if(truncated)process.exitCode=1;
