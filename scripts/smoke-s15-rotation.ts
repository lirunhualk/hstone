/** Reproducible compatibility smokes, not independent AI promotion tests.
 * These diagnostic seeds are permanently excluded from benchmark selection.
 * Default reproduces the v53 smoke; --v54 and --v55 select later fixed batches.
 */
import { createAiLateGameBenchmarkGame, aiLateGamePoolIdentity } from "./benchmark-ai-late-game.ts";
import { advanceHeadlessGame } from "../lib/game/engine.ts";
import { getAiStrategyProfile } from "../lib/game/ai.ts";
import { S15_V53_ROSTER_VERSION, S15_V54_ROSTER_VERSION, S15_V55_ROSTER_VERSION, S15_V56_ROSTER_VERSION, S15_V57_ROSTER_VERSION, rosterRotationEligibility } from "../lib/game/content.ts";

const v54 = process.argv.includes("--v54");
const v55 = process.argv.includes("--v55");
const v56 = process.argv.includes("--v56");
const v57 = process.argv.includes("--v57");
const version = v57 ? S15_V57_ROSTER_VERSION : v56 ? S15_V56_ROSTER_VERSION : v55 ? S15_V55_ROSTER_VERSION : v54 ? S15_V54_ROSTER_VERSION : S15_V53_ROSTER_VERSION;
const rules = aiLateGamePoolIdentity("frostlamp", version);
const eligibility = rosterRotationEligibility(version);
const ids = eligibility.required;
const excluded = new Set(eligibility.excluded);
const poolExcluded = new Set(eligibility.poolExcluded);
type Counts = Record<string, Record<"shop" | "board" | "hand", number>>;
const perProfile: Record<string, Counts> = {};
let completed = 0;
let truncated = 0;
let steps = 0;
const startSeed = v57 ? 98_370_001 : v56 ? 98_350_001 : v55 ? 98_330_001 : v54 ? 98_310_001 : 98_300_001;
const seeds = 12;
for (let seed = startSeed; seed < startSeed + seeds; seed += 1) {
  let state = createAiLateGameBenchmarkGame("frostlamp", seed, version);
  let rounds = 0;
  while (state.phase !== "gameOver" && rounds < 60) {
    if (Object.keys(state.pool).some((id) => poolExcluded.has(id))) throw new Error(`Retired or future print in pool ${seed}`);
    for (const player of state.players) {
      const key = getAiStrategyProfile(player.id).id;
      const counts = perProfile[key] ??= Object.fromEntries(ids.map((id) => [id, { shop: 0, board: 0, hand: 0 }]));
      for (const zone of ["shop", "board", "hand"] as const) {
        for (const card of player[zone]) {
          if (excluded.has(card.definitionId)) throw new Error(`Retired or future print recruited ${seed}`);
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
