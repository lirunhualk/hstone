/** Actual Auto Assembler attachment targeting, not hypothetical combat. */
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {S15_V63_ROSTER_VERSION} from "../lib/game/content.ts";
import {advanceHeadlessGameWithAssemblerDiagnostics} from "../lib/game/engine.ts";
const initializationRanges=[{startSeed:98_730_001,seeds:12},{startSeed:98_740_001,seeds:12},{startSeed:98_750_001,seeds:12}];
const initialSeeds=initializationRanges.flatMap(r=>Array.from({length:r.seeds},(_,i)=>r.startSeed+i));
const selectedSeeds=initialSeeds.filter(seed=>createAiLateGameBenchmarkGame("frostlamp",seed,S15_V63_ROSTER_VERSION).activeTribes.includes("mech"));
let completed=0,truncated=0;
type Bucket={attachments:number;automatonOnBoard:number;ontoAutomaton:number;ontoShield:number;withAlternative:number;candidateWindow:number};
const make=():Bucket=>({attachments:0,automatonOnBoard:0,ontoAutomaton:0,ontoShield:0,withAlternative:0,candidateWindow:0});
const total=make(),byProfile:Record<string,Bucket>={};
for(const seed of selectedSeeds){
 let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V63_ROSTER_VERSION);
 while(state.phase!=="gameOver"&&state.round<=40){
  state=advanceHeadlessGameWithAssemblerDiagnostics(state,obs=>{
    if(obs.round<6||obs.tier<3)return;
    for(const b of [total,byProfile[obs.profile]??=make()]){
      b.attachments++;b.automatonOnBoard+=Number(obs.automatonCount>0);
      b.ontoAutomaton+=Number(obs.chosenAutomaton);b.ontoShield+=Number(obs.chosenShield);
      b.withAlternative+=Number(obs.alternativeSafeTaunt);
      b.candidateWindow+=Number(obs.automatonCount>0&&(obs.chosenAutomaton||obs.chosenShield)&&obs.alternativeHealth!==null&&obs.alternativeHealth<=obs.chosenHealth);
    }
  });
 }
 if(state.phase==="gameOver")completed++;else truncated++;
}
console.log(JSON.stringify({rules:aiLateGamePoolIdentity("frostlamp",S15_V63_ROSTER_VERSION),initializationRanges,selectedSeeds,completed,truncated,total,byProfile,
scope:"actual new Auto Assembler attachments round>=6 tier>=3, selected lobbies by initial Mech presence only; visible taunt alternatives not inferred combat outcomes",
engineSha256:createHash("sha256").update(readFileSync(new URL("../lib/game/engine.ts",import.meta.url))).digest("hex")},null,2));
if(truncated)process.exitCode=1;
