import assert from "node:assert/strict";
import test from "node:test";

import {
  AI_LATE_GAME_BENCHMARK_METHOD,
  runAiLateGameBenchmark,
  runAiLateGameSeed,
  summarizeAiLateGameBenchmark,
  type AiLateGameBenchmarkOptions,
  type AiLateGameSeedResult,
} from "../scripts/benchmark-ai-late-game.ts";

const OPTIONS: AiLateGameBenchmarkOptions = {
  seeds: 1,
  startSeed: 98_000_001,
  maxRounds: 40,
  candidate: "late-game-v6",
  baseline: "composition-v5",
  workers: 1,
};

function emptyDiagnostics() {
  return {
    lateTurns: 0,
    unchangedLateTurns: 0,
    lowTierMinions: 0,
    tierFiveTurns: 0,
    heldHandMinions: 0,
    leftoverGold: 0,
    boardStats: 0,
  };
}

test("each seed plays both mirrored generation assignments to completion", () => {
  const result = runAiLateGameSeed(OPTIONS, OPTIONS.startSeed);
  assert.equal(result.completedGames, 2);
  assert.equal(result.truncatedGames, 0);
  assert.equal(result.placements.length, 2);
  for (const placements of result.placements) {
    const values = Object.values(placements);
    assert.equal(values.length, 8);
    // Players eliminated in the same combat share their best placement.
    assert.ok(values.every((place) => Number.isInteger(place) && place >= 1 && place <= 8));
    assert.equal(values.filter((place) => place === 1).length, 1);
  }
  assert.ok(result.diagnostics.candidate.lateTurns > 0);
  assert.ok(result.diagnostics.baseline.lateTurns > 0);
});

test("identical generations produce exactly zero paired differences", () => {
  const options = { ...OPTIONS, candidate: "composition-v5" as const };
  const report = summarizeAiLateGameBenchmark(options, [
    runAiLateGameSeed(options, options.startSeed),
  ]);
  assert.equal(report.method, AI_LATE_GAME_BENCHMARK_METHOD);
  assert.equal(report.placementDelta.mean, 0);
  assert.equal(report.topFourRateDelta.mean, 0);
  assert.equal(report.winRateDelta.mean, 0);
  for (const summary of Object.values(report.byProfile)) {
    assert.equal(summary.mean, 0);
  }
});

test("a candidate that always takes the top four reports negative placement", () => {
  const placements = [0, 1].map((arrangement) =>
    Object.fromEntries(
      Array.from({ length: 8 }, (_, index) => {
        const candidate = index % 2 === arrangement;
        const rank = Math.floor(index / 2) + 1;
        return [`player-${index}`, candidate ? rank : rank + 4];
      }),
    ),
  );
  const result: AiLateGameSeedResult = {
    seed: 1,
    completedGames: 2,
    truncatedGames: 0,
    placements,
    diagnostics: { candidate: emptyDiagnostics(), baseline: emptyDiagnostics() },
  };
  const report = summarizeAiLateGameBenchmark(OPTIONS, [result]);
  assert.equal(report.placementDelta.mean, -4);
  assert.equal(report.topFourRateDelta.mean, 1);
  assert.equal(report.winRateDelta.mean, 0.25);
  assert.equal(report.byProfile.magnetic.mean, -4);
  assert.equal(report.byProfile.balanced.samples, 2);
});

test("protected seed intervals are refused before any game runs", async () => {
  await assert.rejects(
    runAiLateGameBenchmark({ ...OPTIONS, startSeed: 93_200_001 }),
    /sealed ledger entry/,
  );
  await assert.rejects(
    runAiLateGameBenchmark({ ...OPTIONS, startSeed: 95_000_001 }),
    /consumed ledger entry late-game-v6-validation-95000001-consumed-v1/,
  );
  await assert.rejects(
    runAiLateGameBenchmark({ ...OPTIONS, seeds: 0 }),
    /seeds must be a positive integer/,
  );
});
