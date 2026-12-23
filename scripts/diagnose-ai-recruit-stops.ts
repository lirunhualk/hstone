/** Actual live Frostlamp recruit stop diagnostic, never a policy promotion run.
 * Each seed is consumed in the permanent ledger after this run.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createAiLateGameBenchmarkGame, aiLateGamePoolIdentity } from "./benchmark-ai-late-game.ts";
import { advanceHeadlessGameWithRecruitStopDiagnostics, type AiRecruitStopDiagnostic } from "../lib/game/engine.ts";
import { S15_V54_ROSTER_VERSION } from "../lib/game/content.ts";

const startSeed = 98_320_001;
const seeds = 16;
const makeBucket = () => ({
  turns: 0, gold: 0, gold2: 0, gold3Plus: 0, heldMinions: 0, heldSpells: 0,
  fullHand: 0, boardGap: 0, totalStats: 0, freeRefresh: 0, lowGoldSpell: 0,
  lowGoldUnfrozen: 0, freeUnfrozen: 0,
  stops: {} as Record<string, number>,
});
type Bucket = ReturnType<typeof makeBucket>;
const total = makeBucket();
const profiles: Record<string, Bucket> = {};
const lateByRound: Record<string, Bucket> = {};
const profileByReasonGold: Record<string, number> = {};
const add = (bucket: Bucket, obs: AiRecruitStopDiagnostic) => {
  bucket.turns++; bucket.gold += obs.gold;
  bucket.gold2 += Number(obs.gold === 2);
  bucket.gold3Plus += Number(obs.gold >= 3);
  bucket.heldMinions += obs.heldMinions; bucket.heldSpells += obs.heldSpells;
  bucket.fullHand += Number(obs.handSize === 10);
  bucket.boardGap += Number(obs.boardSize < 7);
  bucket.totalStats += obs.boardStats;
  bucket.freeRefresh += Number(obs.freeRefreshAvailable);
  bucket.lowGoldSpell += Number(obs.lowGoldSpellWindow);
  bucket.lowGoldUnfrozen += Number(obs.lowGoldSpellWindow && !obs.frozen);
  bucket.freeUnfrozen += Number(obs.freeRefreshAvailable && !obs.frozen);
  bucket.stops[obs.stopReason] = (bucket.stops[obs.stopReason] ?? 0) + 1;
};
let completed = 0, truncated = 0;
for (let seed = startSeed; seed < startSeed + seeds; seed++) {
  let state = createAiLateGameBenchmarkGame("frostlamp", seed, S15_V54_ROSTER_VERSION);
  while (state.phase !== "gameOver" && state.round <= 40) {
    state = advanceHeadlessGameWithRecruitStopDiagnostics(state, obs => {
      if (obs.round < 8 || obs.tier < 4) return;
      add(total, obs);
      add(profiles[obs.profile] ??= makeBucket(), obs);
      add(lateByRound[String(obs.round)] ??= makeBucket(), obs);
      const key = obs.profile + ":" + obs.stopReason;
      profileByReasonGold[key] = (profileByReasonGold[key] ?? 0) + obs.gold;
    });
  }
  if (state.phase === "gameOver") completed++;
  else truncated++;
}
console.log(JSON.stringify({
  rules: aiLateGamePoolIdentity("frostlamp", S15_V54_ROSTER_VERSION), startSeed, seeds, completed, truncated,
  scope: "round>=8, tier>=4, actual recruit before end-of-turn and combat",
  evaluatorEngineSha256: createHash("sha256").update(readFileSync(new URL("../lib/game/engine.ts", import.meta.url))).digest("hex"),
  total, profiles, lateByRound, profileByReasonGold,
}, null, 2));
if (truncated) process.exitCode = 1;
