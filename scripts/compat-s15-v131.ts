import { createHash } from "node:crypto";
import { createAiLateGameBenchmarkGame } from "./benchmark-ai-late-game.ts";
import { advanceHeadlessGame } from "../lib/game/engine.ts";
import { S15_V130_ROSTER_VERSION } from "../lib/game/s15-rotation-v130.ts";
const games=[];
for(let seed=102140001;seed<=102140006;seed++){
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V130_ROSTER_VERSION),phases=0;
  const hash=createHash("sha256");
  hash.update(JSON.stringify(state)+"\n");
  while(state.phase!=="gameOver"&&phases<60){state=advanceHeadlessGame(state);phases++;hash.update(JSON.stringify(state)+"\n");}
  if(state.phase!=="gameOver")throw Error("truncated "+seed);
  games.push({seed,phases,sha256:hash.digest("hex")});
}
console.log(JSON.stringify({sha256:createHash("sha256").update(JSON.stringify(games)).digest("hex"),games},null,2));
