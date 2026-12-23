/** Reproducible compatibility smoke, not an independent AI promotion test.
 * These 12 diagnostic seeds are permanently excluded from benchmark selection.
 */
import { createAiLateGameBenchmarkGame, aiLateGamePoolIdentity } from "./benchmark-ai-late-game.ts";
import { advanceHeadlessGame } from "../lib/game/engine.ts";
import { getAiStrategyProfile } from "../lib/game/ai.ts";

const rules = aiLateGamePoolIdentity("frostlamp");
if (rules.rosterVersion !== "battlegrounds-36.0.3-247416-s15-mix-v53") {
  throw new Error("This regression smoke belongs to the pinned v53 rotation");
}
const ids = ["s15-BG37_005", "s15-BG25_016"] as const;
type Counts = Record<(typeof ids)[number], Record<"shop" | "board" | "hand", number>>;
const perProfile: Record<string, Counts> = {};
let completed = 0;
let truncated = 0;
let steps = 0;
const startSeed = 98_300_001;
const seeds = 12;
for (let seed = startSeed; seed < startSeed + seeds; seed += 1) {
  let state = createAiLateGameBenchmarkGame("frostlamp", seed);
  let rounds = 0;
  while (state.phase !== "gameOver" && rounds < 60) {
    if (Object.hasOwn(state.pool, "BG25_016")) throw new Error(`Retired print in pool ${seed}`);
    for (const player of state.players) {
      const key = getAiStrategyProfile(player.id).id;
      const counts = perProfile[key] ??= {
        "s15-BG37_005": { shop: 0, board: 0, hand: 0 },
        "s15-BG25_016": { shop: 0, board: 0, hand: 0 },
      };
      for (const zone of ["shop", "board", "hand"] as const) {
        for (const card of player[zone]) {
          if (card.definitionId === "BG25_016") throw new Error(`Retired print recruited ${seed}`);
          for (const id of ids) if (card.definitionId === id) counts[id][zone] += 1;
        }
      }
    }
    state = advanceHeadlessGame(state);
    rounds += 1;
  }
  if (state.phase === "gameOver") completed += 1;
  else truncated += 1;
  steps += rounds;
}
console.log(JSON.stringify({ rules, startSeed, seeds, completed, truncated, steps, perProfile }, null, 2));
if (truncated) process.exitCode = 1;
