/** Frozen compatibility smoke. These seeds are consumed, not for AI promotion. */
import { createAiLateGameBenchmarkGame, aiLateGamePoolIdentity } from "./benchmark-ai-late-game.ts";
import { advanceHeadlessGame } from "../lib/game/engine.ts";
import { rosterRotationEligibility } from "../lib/game/content.ts";
import { tavernSpellRotationEligibility } from "../lib/game/tavern-spells.ts";
import { getAiStrategyProfile } from "../lib/game/ai.ts";
import { S15_V117_ROSTER_VERSION, S15_BRUTAL_BRISTLETHORN_ID } from "../lib/game/s15-rotation-v117.ts";
const version=S15_V117_ROSTER_VERSION;
const seedRanges=[{startSeed:101500001,seeds:6},{startSeed:101510001,seeds:6}];
const {poolExcluded,excluded}=rosterRotationEligibility(version);
const spell=tavernSpellRotationEligibility(version);
const perProfile:Record<string,{shop:number;hand:number;board:number}>= {};
const totals={shop:0,hand:0,board:0};
let completed=0,truncated=0,phases=0;
for(const {startSeed,seeds} of seedRanges)for(let seed=startSeed;seed<startSeed+seeds;seed++){
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,version),steps=0;
  while(state.phase!=="gameOver"&&steps<60){
    if(poolExcluded.some(id=>Object.hasOwn(state.pool,id)))throw Error("forbidden pool "+seed);
    if(spell.excluded.some(id=>Object.hasOwn(state.spellPool,id))||spell.required.some(id=>!Object.hasOwn(state.spellPool,id)))throw Error("wrong spell pool "+seed);
    for(const player of state.players){
      const counts=perProfile[getAiStrategyProfile(player.id).id]??={shop:0,hand:0,board:0};
      for(const zone of ["shop","hand","board"] as const)for(const card of player[zone]){
        if(excluded.includes(card.definitionId))throw Error("forbidden card "+seed);
        if(card.definitionId===S15_BRUTAL_BRISTLETHORN_ID){counts[zone]++;totals[zone]++;}
      }
    }
    state=advanceHeadlessGame(state);steps++;
  }
  if(state.phase==="gameOver")completed++;else truncated++;
  phases+=steps;
}
console.log(JSON.stringify({version, poolHash:aiLateGamePoolIdentity("frostlamp",version).poolHash,seedRanges,completed,truncated,phases,totals,perProfile},null,2));
if(truncated)process.exitCode=1;
