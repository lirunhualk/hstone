import {addedReceipts as addedStage4CombatReceipts} from "../scripts/diagnose-ai-bonus-keyword-gain-v4.ts";
import {addedReceipts as addedCombatReceipts} from "../scripts/diagnose-ai-bonus-keyword-gain-v3.ts";
import {auditBonusKeywordSites} from "../scripts/audit-s15-bonus-keyword-sites.ts";
import {auditBonusKeywordSitesStage2} from "../scripts/audit-s15-bonus-keyword-sites-v2.ts";
import {addedReceipts} from "../scripts/diagnose-ai-bonus-keyword-gain-v2.ts";
import {summarizeBonusKeywordGains} from "../scripts/diagnose-ai-bonus-keyword-gain-v1.ts";
import {verifyResilientRoleArchive} from "../scripts/verify-ai-resilient-role-archive.ts";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, sep } from "node:path";
import test from "node:test";
import {gunzipSync} from "node:zlib";
import {createHash} from "node:crypto";
import { pathToFileURL,fileURLToPath } from "node:url";
import {verifyHeldBattlecryCycleArchive} from "../scripts/verify-ai-held-battlecry-cycle-archive.ts";
import {verifySevenSeatArchive} from "../scripts/verify-ai-seven-seat-archive.ts";
import {verifyTavernConversionArchive} from "../scripts/verify-ai-tavern-conversion-archive.ts";
import {verifyConsumedBaselineReplay} from "../scripts/verify-ai-consumed-baseline-replay.ts";

import {
  AI_STRATEGY_PROFILES,
  advanceHeadlessGame,
  aiTargetBoardSize,
  createGame,
  createHeadlessGame,
  gameReducer,
  gameTransition,
  getAiStrategyProfile,
  getHeroPowerAiScore,
  getHeroPowerDefinition,
  getTavernSpellDefinition,
  getTrinketAiScore,
  getTrinketDefinition,
  getUpgradeCost,
  planAiBoardOrder,
  scoreMinionForAi,
  shouldAiUpgrade,
  type BoardMinionInstance,
  type GameState,
  type PlayerState,
  type TavernSpellInstance,
} from "../lib/game/engine.ts";
import { getMinionDefinition } from "../lib/game/content.ts";
import {
  AI_BASE_TIER_UP_ROUND,
  AI_POLICY_VERSION,
  aiRefreshLimit,
  withAiStrategyProfileOverrides,
} from "../lib/game/ai.ts";
import {
  hasAnyAiResidualPolicyOverrides,
  withAiResidualPolicyOverrides,
} from "../lib/game/ai-residual-policy.ts";
import {
  AI_REGISTERED_TRAINING_BATCH_ARM_ORDER,
  computeAiBenchmarkContentSnapshotSha256,
  computeAiBenchmarkEvaluatorHash,
  runAiBenchmark,
  runRegisteredAiPolicyTrainingScreen,
  type AiRegisteredPolicyTrainingScreenResult,
  type AiRegisteredTrainingVariantSummary,
} from "../scripts/benchmark-ai.ts";
import {
  AI_BENCHMARK_SEED_LEDGER,
  AI_TRAINING_SCREEN_SEED_RESERVATION_ID,
  evaluateAiBenchmarkSeedAccess,
} from "../scripts/ai-seed-ledger.ts";
import {
  AI_COOPERATIVE_CEM_PROTOCOL_SHA256,
  AI_COOPERATIVE_CEM_QUARANTINED_TRAINING_SEEDS,
  AI_COOPERATIVE_CEM_REGISTERED_RUN_CONFIRMATION,
  AI_COOPERATIVE_CEM_REGISTRATION,
  AI_COOPERATIVE_CEM_REGISTRATION_ID,
  AI_COOPERATIVE_CEM_ROSTER_FINAL_SEEDS,
  AI_COOPERATIVE_CEM_SELECTION_SEEDS,
  AI_COOPERATIVE_CEM_TRAINING_RESERVATION_ID,
  AI_COOPERATIVE_CEM_TRAINING_RESERVATION_MODE,
  AI_COOPERATIVE_CEM_TRAINING_SEEDS,
  computeAiCooperativeCemProtocolSha256,
} from "../scripts/ai-cooperative-cem-registration.ts";
import { AI_COOPERATIVE_CEM_IMPLEMENTATION_SHA256 } from "../scripts/ai-cooperative-cem-implementation-integrity.ts";
import {
  AI_POLICY_CONFIRMATION_MINIMUM_SEED_CLUSTERS,
  AI_POLICY_CONFIRMATION_REGISTRATION,
  AI_POLICY_CONFIRMATION_REGISTRATION_ID,
  AI_POLICY_TRAINING_SCREEN_BASELINE_PROFILE,
  AI_POLICY_TRAINING_SCREEN_CANDIDATES,
  AI_POLICY_TRAINING_SCREEN_REGISTRATION,
  AI_POLICY_TRAINING_SCREEN_REGISTRATION_ID,
  compareConservativePlacementBounds,
  compareConservativeRateBounds,
  comparePairedPlacements,
  computeAiPolicyTrainingScreenProtocolHash,
  evaluateAiPolicyConfirmationGate,
  evaluateAiPolicyTrainingCandidateQualification,
  parseAiPolicyTrainingScreenCliArguments,
  runAiPolicyConfirmation,
  runAiPolicySearch,
  runAiPolicyTrainingScreen,
  selectAiPolicyTrainingCandidate,
  studentTCritical95,
  type AiPolicyConfirmationOptions,
  type AiPolicySearchOptions,
  type AiPolicyTrainingScreenEvidence,
  type AiPolicyTrainingScreenOptions,
} from "../scripts/search-ai-policy.ts";

function playerById(state: GameState, playerId: string): PlayerState {
  const player = state.players.find((candidate) => candidate.id === playerId);
  assert.ok(player, `expected ${playerId} to exist`);
  return player;
}

function definitionMinion(
  template: BoardMinionInstance,
  definitionId: string,
  instanceId: string,
  overrides: Partial<BoardMinionInstance> = {},
): BoardMinionInstance {
  const definition = getMinionDefinition(definitionId);
  return {
    ...template,
    instanceId,
    definitionId,
    cardId: definition.cardId,
    name: definition.name,
    tier: definition.tier,
    tribe: definition.tribe,
    tribes: [
      ...(definition.tribes ??
        (definition.tribe === "neutral" ? [] : [definition.tribe])),
    ],
    associatedTribes: [...(definition.associatedTribes ?? [])],
    effectSupport: definition.effectSupport ?? "complete",
    sellValue: definition.sellValue ?? 1,
    attack: definition.attack,
    health: definition.health,
    golden: false,
    taunt: definition.taunt === true,
    divineShield: definition.divineShield === true,
    reborn: definition.reborn === true,
    poisonous: definition.poisonous === true,
    venomous: definition.venomous === true,
    windfury: definition.windfury === true,
    cleave: definition.cleave === true,
    alwaysAttacksLowestAttack:
      definition.alwaysAttacksLowestAttack === true,
    description: definition.description,
    poolCopies: 0,
    ...overrides,
  };
}

function tavernSpell(
  definitionId: string,
  instanceId: string,
): TavernSpellInstance {
  const definition = getTavernSpellDefinition(definitionId);
  return {
    kind: "tavernSpell",
    instanceId,
    definitionId,
    cardId: definition.cardId,
    name: definition.name,
    tier: definition.tier,
    cost: definition.cost,
    description: definition.description,
    spellFamily: "tavern",
    target: definition.target,
  };
}

function isolateAiLobby(state: GameState, activeAiId: string): void {
  for (const player of state.players) {
    if (!player.isHuman && player.id !== activeAiId) {
      player.alive = false;
      player.health = 0;
      player.board = [];
      player.hand = [];
      player.shop = [];
      player.spellShop = null;
      player.additionalSpellShop = [];
    }
  }
  const human = playerById(state, state.humanPlayerId);
  human.alive = true;
  human.health = 40;
  human.armor = 0;
  human.gold = 0;
  human.board = [];
  human.hand = [];
  human.shop = [];
  human.spellShop = null;
  human.additionalSpellShop = [];
}

test("seven AI players receive stable, distinct strategy profiles", () => {
  const strategyIds = Array.from({ length: 7 }, (_, index) =>
    getAiStrategyProfile(`player-${index + 1}`).id,
  );

  assert.equal(AI_STRATEGY_PROFILES.length, 7);
  assert.equal(new Set(strategyIds).size, 7);
  assert.deepEqual(
    createGame(11).players
      .filter((player) => !player.isHuman)
      .map((player) => getAiStrategyProfile(player.id).id),
    createGame(98_765).players
      .filter((player) => !player.isHuman)
      .map((player) => getAiStrategyProfile(player.id).id),
  );
  assert.deepEqual(
    Array.from({ length: 7 }, (_, index) => aiTargetBoardSize(index + 1)),
    [1, 1, 3, 4, 5, 6, 7],
  );
  assert.equal(
    getAiStrategyProfile("player-7").upgradeRoundOffset,
    1,
    "deathrattle keeps its published slow curve until a holdout gate accepts a replacement",
  );
  assert.equal(
    AI_STRATEGY_PROFILES.every(
      (profile) =>
        profile.safeTierSixUpgradeAcceleration === 0 &&
        profile.tierSixRefreshBonus === 0,
    ),
    true,
    "new experimental switches remain inert in every live profile",
  );
});

test("AI upgrade-related Hero Power and Trinket scores honor the Norgannon Tier 7 cap", () => {
  const state = createGame(0xa170);
  const player = playerById(state, "player-1");
  player.tavernTier = 6;
  state.lobbySystemsEnabled = false;
  state.systemEventId = null;

  const upgradeHeroPowers = [
    "hero-power-experienced-bartender",
    "hero-power-ever-blooming",
    "hero-power-manastorm",
    "hero-power-avalanche",
  ].map(getHeroPowerDefinition);
  const oilcan = getTrinketDefinition("lesser-trinket-oilcan");
  const heroScores = () =>
    upgradeHeroPowers.map((definition) =>
      getHeroPowerAiScore(state, player, definition),
    );

  assert.deepEqual(heroScores(), [1, 1, 6, 1]);
  assert.equal(getTrinketAiScore(state, player, oilcan), 2);

  state.lobbySystemsEnabled = true;
  state.systemEventId = "system-event-norgannon";
  assert.deepEqual(heroScores(), [9, 8, 8, 8]);
  assert.equal(getTrinketAiScore(state, player, oilcan), 12);

  player.tavernTier = 7;
  assert.deepEqual(heroScores(), [1, 1, 6, 1]);
  assert.equal(getTrinketAiScore(state, player, oilcan), 2);
});

test("benchmark profile overrides are scoped, validated, and restored", () => {
  const original = getAiStrategyProfile("player-7");
  const override = { ...original, upgradeRoundOffset: 2 };
  const overrides = new Map([["player-7", override]]);
  assert.equal(Object.isFrozen(AI_STRATEGY_PROFILES), true);
  assert.equal(AI_STRATEGY_PROFILES.every(Object.isFrozen), true);
  assert.equal(Object.isFrozen(original), true);
  assert.equal(Object.isFrozen(AI_BASE_TIER_UP_ROUND), true);
  assert.throws(
    () =>
      Object.defineProperty(AI_BASE_TIER_UP_ROUND, "2", { value: 99 }),
    TypeError,
  );
  assert.equal(AI_BASE_TIER_UP_ROUND[2], 2);

  const observedOffset = withAiStrategyProfileOverrides(overrides, () => {
    override.upgradeRoundOffset = 3;
    const activeOverride = getAiStrategyProfile("player-7");
    assert.equal(activeOverride.upgradeRoundOffset, 2);
    assert.equal(Object.isFrozen(activeOverride), true);
    assert.throws(() => {
      activeOverride.upgradeRoundOffset = 3;
    }, TypeError);
    assert.throws(
      () => withAiStrategyProfileOverrides(new Map(), () => undefined),
      /cannot be nested/,
    );
    return getAiStrategyProfile("player-7").upgradeRoundOffset;
  });

  assert.equal(observedOffset, 2);
  assert.equal(
    getAiStrategyProfile("player-7").upgradeRoundOffset,
    original.upgradeRoundOffset,
  );
  assert.throws(
    () =>
      withAiStrategyProfileOverrides(
        new Map([["player-7", getAiStrategyProfile("player-1")]]),
        () => undefined,
      ),
    /requires strategy deathrattle/,
  );
  assert.throws(
    () =>
      withAiStrategyProfileOverrides(
        new Map([["unknown-seat", original]]),
        () => undefined,
      ),
    /unknown seat/,
  );
  assert.throws(
    () => withAiStrategyProfileOverrides(overrides, async () => undefined),
    /must be synchronous/,
  );
  assert.throws(
    () =>
      withAiStrategyProfileOverrides(overrides, () => {
        throw new Error("candidate failed");
      }),
    /candidate failed/,
  );
  assert.equal(
    getAiStrategyProfile("player-7").upgradeRoundOffset,
    original.upgradeRoundOffset,
  );
});

test("headless self-play recruits all eight bots without mutating its input", () => {
  const initial = createHeadlessGame(31_415);
  const snapshot = JSON.stringify(initial);

  const afterRecruit = advanceHeadlessGame(initial);

  assert.equal(JSON.stringify(initial), snapshot);
  assert.equal(afterRecruit.phase, "combat");
  assert.equal(afterRecruit.pendingInteraction, null);
  assert.equal(afterRecruit.lastBattle, null);
  assert.deepEqual(afterRecruit.humanScoutingReports, {});
  assert.equal(
    afterRecruit.players.every((player) => !player.isHuman),
    true,
  );
  assert.equal(
    afterRecruit.players.every((player) => player.board.length > 0),
    true,
    "player-0 must recruit through the same AI path as the seven profiles",
  );
});

test("game transitions report legality without mutating state for rejected actions", () => {
  const state = createGame(9_001);
  const snapshot = JSON.stringify(state);

  const rejectedBuy = gameTransition(state, {
    type: "BUY_MINION",
    shopIndex: -1,
  });
  assert.equal(rejectedBuy.accepted, false);
  assert.equal(rejectedBuy.state, state);
  assert.deepEqual(rejectedBuy.trace.recruitBloodGemPulses, []);
  assert.equal(JSON.stringify(state), snapshot);

  const rejectedContinue = gameTransition(state, { type: "CONTINUE" });
  assert.equal(rejectedContinue.accepted, false);
  assert.equal(rejectedContinue.state, state);
  assert.equal(JSON.stringify(state), snapshot);

  const acceptedFreeze = gameTransition(state, { type: "TOGGLE_FREEZE" });
  assert.equal(acceptedFreeze.accepted, true);
  assert.notEqual(acceptedFreeze.state, state);
  assert.equal(
    playerById(acceptedFreeze.state, state.humanPlayerId).frozen,
    true,
  );
  assert.equal(JSON.stringify(state), snapshot);
});

test("headless self-play continues after its replay anchor is eliminated", () => {
  const state = createHeadlessGame(27_182);
  state.phase = "combat";
  const anchor = playerById(state, state.humanPlayerId);
  anchor.alive = false;
  anchor.health = 0;
  anchor.eliminatedRound = state.round;
  anchor.placement = 8;

  const next = advanceHeadlessGame(state);

  assert.equal(next.phase, "recruit");
  assert.equal(next.round, state.round + 1);
  assert.equal(playerById(next, state.humanPlayerId).alive, false);

  const liveState = createGame(27_182);
  liveState.phase = "combat";
  const human = playerById(liveState, liveState.humanPlayerId);
  human.alive = false;
  human.health = 0;
  const liveNext = gameReducer(liveState, { type: "CONTINUE" });
  assert.equal(liveNext.phase, "gameOver");
});

test("a headless game completes deterministically with valid elimination order", () => {
  const finish = (seed: number): GameState => {
    let state = createHeadlessGame(seed);
    while (state.phase !== "gameOver") {
      assert.ok(state.round <= 40, "headless game exceeded 40 rounds");
      state = advanceHeadlessGame(state);
    }
    return state;
  };

  const first = finish(12_345);
  const second = finish(12_345);
  assert.equal(JSON.stringify(first), JSON.stringify(second));

  const survivors = first.players.filter((player) => player.alive);
  assert.equal(survivors.length, 1);
  assert.equal(first.winnerId, survivors[0].id);
  assert.equal(survivors[0].placement, 1);

  const eliminated = first.players.filter((player) => !player.alive);
  for (const player of eliminated) {
    assert.ok(Number.isInteger(player.eliminatedRound));
    assert.ok(
      player.placement !== undefined &&
        player.placement >= 2 &&
        player.placement <= 8,
    );
  }
  for (const earlier of eliminated) {
    for (const later of eliminated) {
      if ((earlier.eliminatedRound ?? 0) < (later.eliminatedRound ?? 0)) {
        assert.ok((earlier.placement ?? 0) >= (later.placement ?? 0));
      }
    }
  }
});

test("benchmark provenance recursively hashes TypeScript and pinned JSON", (t) => {
  const directory = mkdtempSync(join(tmpdir(), "hstone-ai-provenance-"));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const generatedDirectory = join(directory, "generated");
  const nestedDirectory = join(directory, "nested");
  mkdirSync(generatedDirectory, { recursive: true });
  mkdirSync(nestedDirectory, { recursive: true });
  const contentPath = join(generatedDirectory, "battlegrounds-test.json");
  const auxiliaryContentPath = join(
    generatedDirectory,
    "battlegrounds-trinkets-test.json",
  );
  const nestedSourcePath = join(nestedDirectory, "policy.ts");
  const ignoredPath = join(nestedDirectory, "README.md");
  writeFileSync(contentPath, '{"version":1}\n');
  writeFileSync(auxiliaryContentPath, '{"version":1}\n');
  writeFileSync(nestedSourcePath, "export const value = 1;\n");
  writeFileSync(ignoredPath, "first\n");
  const gameDirectory = pathToFileURL(`${directory}${sep}`);

  const firstEvaluator = computeAiBenchmarkEvaluatorHash(gameDirectory);
  const firstContent =
    computeAiBenchmarkContentSnapshotSha256(gameDirectory);
  writeFileSync(nestedSourcePath, "export const value = 2;\n");
  const sourceChanged = computeAiBenchmarkEvaluatorHash(gameDirectory);
  assert.notEqual(sourceChanged, firstEvaluator);
  assert.equal(
    computeAiBenchmarkContentSnapshotSha256(gameDirectory),
    firstContent,
  );

  writeFileSync(contentPath, '{"version":2}\n');
  const contentChanged = computeAiBenchmarkContentSnapshotSha256(gameDirectory);
  const contentEvaluator = computeAiBenchmarkEvaluatorHash(gameDirectory);
  assert.notEqual(contentChanged, firstContent);
  assert.notEqual(contentEvaluator, sourceChanged);

  writeFileSync(auxiliaryContentPath, '{"version":2}\n');
  assert.equal(
    computeAiBenchmarkContentSnapshotSha256(gameDirectory),
    contentChanged,
  );
  assert.notEqual(
    computeAiBenchmarkEvaluatorHash(gameDirectory),
    contentEvaluator,
  );

  writeFileSync(ignoredPath, "second\n");
  const auxiliaryEvaluator = computeAiBenchmarkEvaluatorHash(gameDirectory);
  writeFileSync(ignoredPath, "third\n");
  assert.equal(computeAiBenchmarkEvaluatorHash(gameDirectory), auxiliaryEvaluator);
});

test("cooperative CEM registration canonically freezes the full protocol", () => {
  const pending: unknown[] = [AI_COOPERATIVE_CEM_REGISTRATION];
  while (pending.length > 0) {
    const value = pending.pop();
    if (value === null || typeof value !== "object") continue;
    assert.equal(Object.isFrozen(value), true);
    pending.push(...Object.values(value));
  }

  assert.equal(
    AI_COOPERATIVE_CEM_REGISTRATION.id,
    AI_COOPERATIVE_CEM_REGISTRATION_ID,
  );
  assert.deepEqual(AI_COOPERATIVE_CEM_REGISTRATION.focus, {
    playerId: "player-5",
    strategyId: "powerLevel",
  });
  assert.deepEqual(AI_COOPERATIVE_CEM_REGISTRATION.optimizer, {
    seed: 93_000_000,
    populationSize: 8,
    eliteCount: 2,
    generations: 4,
    smoothing: 0.5,
    probabilityFloor: 0.02,
    candidateIdPrefix: "cooperative-cem-power-level-v1",
  });
  assert.deepEqual(AI_COOPERATIVE_CEM_REGISTRATION.optimizerSemantics, {
    artifactFormatVersion: 1,
    prng: "mulberry32-v1",
    initialDistribution: "uniform-per-gene",
    sampling: "categorical-weighted-without-replacement",
    retainIncumbentAtCandidateIndexZero: true,
    eliteSelection: "higher-score-is-better",
    exactTie: "retain-incumbent-then-ascii-candidate-id",
    probabilityDecimals: 12,
    validation: "seed-replayed-sampling-and-derived-candidate-ids",
  });
  assert.deepEqual(AI_COOPERATIVE_CEM_REGISTRATION.genes, [
    { name: "upgradeRoundOffset", values: [-1, 0, 1] },
    { name: "minimumUpgradeHealth", values: [10, 12, 14, 16, 18] },
    { name: "replacementMargin", values: [2, 2.5, 3, 3.5, 4] },
    { name: "maxRefreshes", values: [1, 2, 3, 4, 5] },
  ]);
  assert.deepEqual(AI_COOPERATIVE_CEM_REGISTRATION.benchmark, {
    maxRounds: 150,
    initialHealth: 40,
    scenarioIds: ["neutral-v1", "live-lobby-v1"],
    rotations: [0, 1, 2, 3, 4, 5, 6, 7],
    scoredPlayerIds: [
      "player-1",
      "player-2",
      "player-3",
      "player-4",
      "player-5",
      "player-6",
      "player-7",
    ],
  });
  assert.deepEqual(AI_COOPERATIVE_CEM_REGISTRATION.candidateScope, {
    completePlayerProfilesRequired: true,
    mutablePlayerIds: ["player-5"],
    mutableStrategyIds: ["powerLevel"],
    mutableGenes: [
      "upgradeRoundOffset",
      "minimumUpgradeHealth",
      "replacementMargin",
      "maxRefreshes",
    ],
    nonFocusProfiles: "byte-equivalent-production-snapshots",
    residualPolicyOverrides: "forbidden",
  });
  assert.deepEqual(AI_COOPERATIVE_CEM_REGISTRATION.objective, {
    scoreDirection: "higher-is-better",
    feasibility: {
      evidenceUsable: true,
      overallPlacementMeanDeltaMaximum: 0,
      focusTopFourMeanDeltaMinimum: -0.02,
      focusWinMeanDeltaMinimum: -0.03,
      nonFocusPlacementMeanDeltaMaximum: 0.25,
      nonFocusTopFourMeanDeltaMinimum: -0.05,
      nonFocusWinMeanDeltaMinimum: -0.05,
    },
    violationNormalization: {
      aggregation: "sum-positive-margin-excess",
      evidenceUnusableNormalizedPenalty: 1,
      missingMeanDeltaFallback: 0,
      missingMeanDeltaNormalizedPenalty: 0,
      placementScale: 7,
      rateScale: 1,
      violationCount: "one-per-reason",
    },
    scoreEncoding: {
      feasibleBase: 1_000_000,
      infeasibleBase: -1_000_000,
      violationCountPenalty: 100_000,
      normalizedViolationPenalty: 1_000,
      utilityWeights: {
        focusPlacement: -100,
        focusTopFour: 10,
        focusWin: 5,
        overallPlacement: -1,
      },
      exactTie: "retain-incumbent-then-candidate-id",
    },
  });
  assert.deepEqual(AI_COOPERATIVE_CEM_REGISTRATION.phases.training, {
    ...AI_COOPERATIVE_CEM_TRAINING_SEEDS,
    reservationId: AI_COOPERATIVE_CEM_TRAINING_RESERVATION_ID,
    reservationMode: AI_COOPERATIVE_CEM_TRAINING_RESERVATION_MODE,
  });
  assert.deepEqual(AI_COOPERATIVE_CEM_REGISTRATION.phases.selection, {
    ...AI_COOPERATIVE_CEM_SELECTION_SEEDS,
    disposition: "sealed",
  });
  assert.deepEqual(AI_COOPERATIVE_CEM_REGISTRATION.phases.rosterFinal, {
    ...AI_COOPERATIVE_CEM_ROSTER_FINAL_SEEDS,
    disposition: "sealed",
  });
  assert.match(AI_COOPERATIVE_CEM_PROTOCOL_SHA256, /^[0-9a-f]{64}$/);
  assert.equal(
    AI_COOPERATIVE_CEM_PROTOCOL_SHA256,
    "875b635dab585be70c75f576294806069b048ea39709f6d849debf29ad4f512d",
  );
  assert.equal(
    AI_COOPERATIVE_CEM_REGISTRATION.protocolSha256,
    AI_COOPERATIVE_CEM_PROTOCOL_SHA256,
  );
  assert.equal(
    computeAiCooperativeCemProtocolSha256(),
    AI_COOPERATIVE_CEM_PROTOCOL_SHA256,
  );
});

test("immutable seed ledger protects consumed and sealed intervals", () => {
  assert.equal(Object.isFrozen(AI_BENCHMARK_SEED_LEDGER), true);
  assert.equal(AI_BENCHMARK_SEED_LEDGER.every(Object.isFrozen), true);
  assert.equal(
    new Set(AI_BENCHMARK_SEED_LEDGER.map((entry) => entry.id)).size,
    AI_BENCHMARK_SEED_LEDGER.length,
  );
  for (const entry of AI_BENCHMARK_SEED_LEDGER) {
    assert.equal(Number.isSafeInteger(entry.startSeed), true);
    assert.equal(Number.isSafeInteger(entry.endSeed), true);
    assert.ok(entry.startSeed <= entry.endSeed);
  }
  const entriesByStart = [...AI_BENCHMARK_SEED_LEDGER].sort(
    (left, right) => left.startSeed - right.startSeed,
  );
  for (let index = 1; index < entriesByStart.length; index += 1) {
    assert.ok(
      entriesByStart[index - 1]!.endSeed < entriesByStart[index]!.startSeed,
      `${entriesByStart[index - 1]!.id} must not overlap ${entriesByStart[index]!.id}`,
    );
  }
  assert.deepEqual(
    AI_BENCHMARK_SEED_LEDGER.map((entry) => [
      entry.disposition,
      entry.startSeed,
      entry.endSeed,
    ]),
    [
      ["consumed", 51_001, 51_096],
      ["consumed", 30_100_001, 30_100_064],
      ["sealed", 30_200_001, 30_200_096],
      ["consumed", 30_300_001, 30_300_064],
      ["sealed", 30_400_001, 30_400_064],
      ["sealed", 30_500_001, 30_500_096],
      ["consumed", 92_300_001, 92_300_008],
      ["sealed", 92_310_001, 92_310_024],
      ["consumed", 93_000_001, 93_000_008],
      ["consumed", 93_010_001, 93_010_008],
      ["consumed", 93_100_001, 93_100_024],
      ["sealed", 93_200_001, 93_200_096],
      ["consumed", 94_000_001, 94_600_040],
      ["consumed", 95_000_001, 95_000_200],
      ["consumed", 96_010_001, 96_010_024],
      ["consumed", 96_020_001, 96_020_032],
      ["consumed", 96_030_001, 96_030_032],
      ["consumed", 96_040_001, 96_040_048],
      ["consumed", 96_050_001, 96_050_048],
      ["consumed", 96_060_001, 96_060_048],
      ["consumed", 96_070_001, 96_070_048],
      ["consumed", 96_100_001, 96_100_200],
      ["consumed", 98_120_001, 98_120_024],
      ["consumed", 98_130_001, 98_130_048],
      ["consumed", 98_150_001, 98_150_048],
      ["consumed", 98_300_001, 98_300_012],
      ["consumed", 98_310_001, 98_310_012],
      ["consumed", 98_320_001, 98_320_016],
      ["consumed", 98_170_001, 98_170_048],
      ["consumed", 98_180_001, 98_180_200],
      ["consumed", 98_330_001, 98_330_012],
      ["consumed", 98_340_001, 98_340_024],
      ["consumed", 98_190_001, 98_190_048],
      ["consumed", 98_210_001, 98_210_048],
      ["consumed", 98_350_001, 98_350_012],
      ["consumed", 98_360_001, 98_360_024],
      ["consumed", 98_230_001, 98_230_048],
      ["consumed", 98_250_001, 98_250_048],
      ["consumed", 98_260_001, 98_260_200],
      ["consumed", 98_370_001, 98_370_012],
      ["consumed", 98_270_001, 98_270_048],
      ["consumed", 98_390_001, 98_390_006],
      ["consumed", 98_410_001, 98_410_006],
      ["consumed", 98_430_001, 98_430_006],
      ["consumed", 98_450_001, 98_450_006],
      ["consumed", 98_470_001, 98_470_006],
      ["consumed", 98_520_001, 98_520_024],
      ["consumed", 98_500_001, 98_500_048],
      ["consumed", 98_490_001, 98_490_006],
      ["consumed", 98_560_001, 98_560_006],
      ["consumed", 98_570_001, 98_570_006],
      ["consumed", 98_550_001, 98_550_024],
      ["consumed", 98_530_001, 98_530_048],
      ["consumed", 98_540_001, 98_540_200],
      ["consumed", 98_610_001, 98_610_006],
      ["consumed", 98_620_001, 98_620_006],
      ["consumed", 98_600_001, 98_600_024],
      ["consumed", 98_630_001, 98_630_012],
      ["consumed", 98_640_001, 98_640_012],
      ["consumed", 98_650_001, 98_650_012],
      ["consumed", 98_580_001, 98_580_048],
      ["consumed", 98_660_001, 98_660_012],
      ["consumed", 98_670_001, 98_670_024],
      ["consumed", 98_680_001, 98_680_048],
      ["consumed", 98_710_001, 98_710_006],
      ["consumed", 98_720_001, 98_720_006],
      ["consumed", 98_730_001, 98_730_012],
      ["consumed", 98_740_001, 98_740_012],
      ["consumed", 98_750_001, 98_750_012],
      ["consumed", 98_780_001, 98_780_024],
      ["consumed", 98_790_001, 98_790_006],
      ["consumed", 98_800_001, 98_800_006],
      ["consumed", 98_810_001, 98_810_024],
      ["consumed", 98_840_001, 98_840_006],
      ["consumed", 98_850_001, 98_850_006],
      ["consumed", 98_860_001, 98_860_024],
      ["consumed", 98_870_001, 98_870_048],
      ["consumed", 98_890_001, 98_890_006],
      ["consumed", 98_900_001, 98_900_006],
      ["consumed", 98_920_001, 98_920_048],
      ["consumed", 98_940_001, 98_940_006],
      ["consumed", 98_950_001, 98_950_006],
      ["consumed", 98_960_001, 98_960_024],
      ["consumed", 98_965_001, 98_965_024],
      ["consumed", 98_970_001, 98_970_048],
      ["consumed", 98_990_001, 98_990_006],
      ["consumed", 99_000_001, 99_000_006],
      ["consumed", 99_020_001, 99_020_048],
      ["consumed", 99_040_001, 99_040_006],
      ["consumed", 99_050_001, 99_050_006],
      ["consumed", 99_060_001, 99_060_024],
      ["consumed", 99_070_001, 99_070_048],
      ["consumed", 99_090_001, 99_090_048],
      ["consumed", 99_100_001, 99_100_006],
      ["consumed", 99_110_001, 99_110_006],
      ["consumed", 99_120_001, 99_120_024],
      ["consumed", 99_125_001, 99_125_024],
      ["consumed", 99_130_001, 99_130_048],
      ["consumed", 99_150_001, 99_150_006],
      ["consumed", 99_160_001, 99_160_006],
      ["consumed", 99_170_001, 99_170_024],
      ["consumed", 99_180_001, 99_180_048],
      ["consumed", 99_200_001, 99_200_006],
      ["consumed", 99_210_001, 99_210_006],
      ["consumed", 99_220_001, 99_220_024],
      ["consumed", 99_230_001, 99_230_048],
      ["consumed", 99_250_001, 99_250_006],
      ["consumed", 99_260_001, 99_260_006],
      ["consumed", 99_270_001, 99_270_024],
      ["consumed", 99_271_001, 99_271_024],
      ["consumed", 99_300_001, 99_300_006],
      ["consumed", 99_310_001, 99_310_006],
      ["consumed", 99_350_001, 99_350_024],
      ["consumed", 99_360_001, 99_360_024],
      ["consumed", 99_370_001, 99_370_024],
      ["consumed", 99_380_001, 99_380_006],
      ["consumed", 99_390_001, 99_390_006],
      ["consumed", 99_400_001, 99_400_048],
      ["consumed", 99_420_001, 99_420_006],
      ["consumed", 99_430_001, 99_430_006],
      ["consumed", 99_450_001, 99_450_048],
      ["consumed", 99_470_001, 99_470_006],
      ["consumed", 99_480_001, 99_480_006],
      ["consumed", 99_490_001, 99_490_024],
      ["consumed", 99_520_001, 99_520_006],
      ["consumed", 99_530_001, 99_530_006],
      ["consumed", 99_540_001, 99_540_024],
      ["consumed", 99_570_001, 99_570_006],
      ["consumed", 99_580_001, 99_580_006],
      ["consumed", 99_600_001, 99_600_048],
      ["consumed", 99_620_001, 99_620_006],
      ["consumed", 99_630_001, 99_630_006],
      ["consumed", 99_640_001, 99_640_024],
      ["consumed", 99_670_001, 99_670_006],
      ["consumed", 99_680_001, 99_680_006],
      ["consumed", 99_700_001, 99_700_096],
      ["consumed", 99_720_001, 99_720_006],
      ["consumed", 99_730_001, 99_730_006],
      ["consumed", 99_750_001, 99_750_096],
      ["consumed", 99_770_001, 99_770_006],
      ["consumed", 99_780_001, 99_780_006],
      ["consumed", 99_790_001, 99_790_024],
      ["consumed", 99_820_001, 99_820_006],
      ["consumed", 99_830_001, 99_830_006],
      ["consumed", 99_840_001, 99_840_024],
      ["consumed", 99_840_025, 99_840_048],
      ["consumed", 99_870_001, 99_870_006],
      ["consumed", 99_880_001, 99_880_006],
      ["consumed", 99_890_001, 99_890_012],
      ["consumed", 99_890_013, 99_890_024],
      ["consumed", 99_920_001, 99_920_006],
      ["consumed", 99_930_001, 99_930_006],
      ["consumed", 99_940_001, 99_940_002],
      ["consumed", 99_970_001, 99_970_006],
      ["consumed", 99_980_001, 99_980_006],
      ["consumed", 100_020_001, 100_020_006],
      ["consumed", 100_030_001, 100_030_006],
      ["consumed", 100_060_001, 100_060_012],
      ["consumed", 100_080_001, 100_080_008],
      ["consumed", 100_120_001, 100_120_006],
      ["consumed", 100_130_001, 100_130_006],
      ["consumed", 100_140_001, 100_140_036],
      ["consumed", 100_170_001, 100_170_006],
      ["consumed", 100_180_001, 100_180_006],
      ["consumed", 100_190_001, 100_190_006],
      ["consumed", 100_200_001, 100_200_006],
      ["consumed", 100_210_001, 100_210_012],
      ["consumed", 100_210_013, 100_210_024],
      ["consumed", 100_210_025, 100_210_036],
      ["consumed", 100_230_001, 100_230_006],
      ["consumed", 100_240_001, 100_240_006],
      ["consumed", 100_250_001, 100_250_024],
      ["consumed", 100_260_001, 100_260_024],
      ["consumed", 100_270_001, 100_270_006],
      ["consumed", 100_280_001, 100_280_006],
      ["consumed", 100_290_001, 100_290_012],
      ["consumed", 100_310_001, 100_310_006],
      ["consumed", 100_320_001, 100_320_006],
      ["consumed", 100_330_001, 100_330_024],
      ["consumed", 100_350_001, 100_350_006],
      ["consumed", 100_360_001, 100_360_006],
      ["consumed", 100_370_001, 100_370_006],
      ["consumed", 100_380_001, 100_380_006],
      ["consumed", 100_390_001, 100_390_024],
      ["consumed", 100_400_001, 100_400_006],
      ["consumed", 100_410_001, 100_410_006],
      ["consumed", 100_420_001, 100_430_000],
      ["consumed", 100_440_001, 100_450_000],
      ["consumed", 100_460_001, 100_460_006],
      ["consumed", 100_470_001, 100_470_006],
      ["consumed", 100_480_001, 100_490_000],
      ["consumed", 100_510_001, 100_510_006],
      ["consumed", 100_520_001, 100_520_006],
      ["consumed", 100_530_001, 100_540_000],
      ["consumed", 100_560_001, 100_560_006],
      ["consumed", 100_570_001, 100_570_006],
      ["consumed", 100_580_001, 100_590_000],
      ["consumed", 100_600_001, 100_600_006],
      ["consumed", 100_610_001, 100_610_006],
      ["consumed", 100_620_001, 100_630_000],
      ["consumed", 100_650_001, 100_650_006],
      ["consumed", 100_660_001, 100_660_006],
      ["consumed", 100_670_001, 100_680_000],
      ["consumed", 100_690_001, 100_700_000],
      ["consumed", 100_730_001, 100_740_000],
      ["consumed", 100_750_001, 100_760_000],
      ["consumed", 100_810_001, 100_820_000],
      ["consumed", 100_850_001, 100_850_006],
      ["consumed", 100_860_001, 100_860_006],
      ["consumed", 100_870_001, 100_872_000],
      ["consumed", 100_890_001, 100_892_000],
      ["consumed", 100_910_001, 100_910_006],
      ["consumed", 100_920_001, 100_920_006],
      ["consumed", 100_930_001, 100_932_000],
      ["consumed", 100_940_001, 100_942_000],
      ["consumed", 100_950_001, 100_952_000],
      ["consumed", 100_970_001, 100_970_006],
      ["consumed", 100_980_001, 100_980_006],
      ["consumed", 100_990_001, 100_990_006],
      ["consumed", 101_000_001, 101_000_006],
      ["consumed", 101010001, 101012000],
      ["consumed", 101030001, 101030006],
      ["consumed", 101040001, 101040006],
      ["consumed", 101050001, 101050006],
      ["consumed", 101060001, 101060006],
      ["consumed", 101070001, 101070006],
      ["consumed", 101080001, 101080006],
      ["consumed", 101090001, 101090006],
      ["consumed", 101100001, 101100006],
      ["consumed", 101110001, 101110006],
      ["consumed", 101120001, 101120006],
      ["consumed", 101130001, 101130006],
      ["consumed", 101140001, 101140006],
      ["consumed", 101150001, 101152000],
      ["consumed", 101190001, 101192000],
      ["consumed", 101160001, 101160006],
      ["consumed", 101170001, 101170006],
      ["consumed", 101180001, 101180006],
      ["consumed", 101220001, 101220006],
      ["consumed", 101230001, 101230006],
      ["consumed", 101240001, 101240006],
      ["consumed", 101280001, 101282000],
      ["consumed", 101250001, 101250006],
      ["consumed", 101260001, 101260006],
      ["consumed", 101270001, 101270006],
      ["consumed", 101290001, 101292000],
      ["consumed", 101310001, 101310006],
      ["consumed", 101320001, 101320006],
      ["consumed", 101330001, 101330006],
      ["consumed", 101300001, 101302000],
      ["consumed", 101340001, 101340006],
      ["consumed", 101350001, 101350006],
      ["consumed", 101360001, 101360006],
      ["consumed", 101370001, 101370006],
      ["consumed", 101380001, 101380006],
      ["consumed", 101390001, 101390006],
      ["consumed", 101430001, 101432000],
      ["consumed", 101400001, 101400006],
      ["consumed", 101410001, 101410006],
      ["consumed", 101420001, 101420006],
      ["consumed", 101440001, 101440006],
      ["consumed", 101450001, 101450006],
      ["consumed", 101460001, 101460006],
      ["consumed", 101470001, 101472000],
      ["consumed", 101490001, 101490006],
      ["consumed", 101500001, 101500006],
      ["consumed", 101510001, 101510006],
      ["consumed", 101530001, 101530012],
      ["consumed", 101550001, 101550006],
      ["consumed", 101560001, 101560006],
      ["consumed", 101570001, 101570006],
      ["consumed", 101590001, 101592000],
      ["consumed", 101610001, 101610006],
      ["consumed", 101620001, 101620006],
      ["consumed", 101630001, 101630006],
      ["consumed", 101650001, 101650024],
      ["consumed", 101670001, 101670006],
      ["consumed", 101680001, 101680006],
      ["consumed", 101690001, 101690006],
      ["consumed", 101710001, 101710024],
      ["consumed", 101740001, 101740006],
      ["consumed", 101750001, 101750006],
      ["consumed", 101760001, 101760006],
      ["consumed", 101770001, 101770024],
      ["consumed", 101800001, 101800006],
      ["consumed", 101810001, 101810006],
      ["consumed", 101820001, 101820006],
      ["consumed", 101830001, 101830024],
      ["consumed", 101840001, 101840006],
      ["consumed", 101850001, 101850006],
      ["consumed", 101860001, 101860006],
      ["consumed", 101870001, 101870012],
      ["consumed", 101880001, 101880006],
      ["consumed", 101890001, 101890006],
      ["consumed", 101900001, 101900006],
      ["consumed", 101910001, 101910012],
      ["consumed", 101920001, 101920006],
      ["consumed", 101930001, 101930006],
      ["consumed", 101940001, 101940006],
      ["consumed", 101950001, 101950024],
      ["consumed", 101960001, 101960006],
      ["consumed", 101970001, 101970006],
      ["consumed", 101980001, 101980006],
      ["consumed", 101990001, 101990024],
      ["consumed", 102000001, 102000006],
      ["consumed", 102010001, 102010006],
      ["consumed", 102020001, 102020006],
      ["consumed", 102030001, 102030006],
      ["consumed", 102040001, 102040006],
      ["consumed", 102050001, 102050006],
      ["consumed", 102060001, 102060024],
      ["consumed", 102070001, 102070006],
      ["consumed", 102080001, 102080006],
      ["consumed", 102090001, 102090006],
      ["consumed", 102100001, 102100024],
      ["consumed", 102110001, 102110006],
      ["consumed", 102120001, 102120006],
      ["consumed", 102130001, 102130006],
      ["consumed", 102140001, 102140006],
      ["consumed", 102150001, 102150006],
      ["consumed", 102160001, 102160006],
      ["consumed", 102170001, 102170048],
      ["consumed", 102180001, 102180006],
      ["consumed", 102190001, 102190006],
      ["consumed", 102200001, 102200006],
      ["consumed", 102210001, 102210028],
      ["consumed", 102220001, 102220006],
      ["consumed", 102230001, 102230006],
      ["consumed", 102240001, 102240006],
      ["consumed", 102250001, 102250006],
      ["consumed", 102260001, 102260006],
      ["consumed", 102270001, 102270003],
      ["consumed", 102280001, 102280006],
      ["consumed", 102290001, 102290006],
      ["consumed", 102300001, 102300003],
      ["consumed", 102310001, 102310003],
      ["consumed", 102320001, 102320006],
      ["consumed", 102330001, 102330006],
      ["consumed", 102340001, 102340003],
      ["consumed", 102350001, 102350006],
      ["consumed", 102360001, 102360006],
      ["consumed", 102370001, 102370003],
      ["consumed", 102380001, 102380006],
      ["consumed", 102390001, 102390006],
      ["consumed", 102400001, 102400003],
      ["consumed", 102410001, 102410012],
      ["consumed", 102420001, 102420012],
      ["consumed", 102430001, 102430006],
      ["consumed", 102440001, 102440006],
      ["consumed", 102450001, 102450003],
      ["consumed", 102460001, 102460012],
      ["consumed", 102470001, 102470012],
      ["consumed", 102480001, 102480032],
      ["sealed", 102490001, 102490200],
      ["consumed", 102500001, 102500003],
      ["consumed", 102510001, 102510024],
      ["consumed", 102520001, 102520008],
      ["consumed", 102530001, 102530048],
      ["consumed", 102540001, 102540003],
      ["consumed", 102550001, 102550024],
      ["consumed", 102560001, 102560048],
      ["consumed", 102570001, 102570003],
      ["consumed", 102580001, 102580032],
      ["consumed", 102590001, 102590003],
      ["consumed", 102600001, 102600032],
      ["consumed", 102610001, 102610003],
      ["consumed", 102620001, 102620032],
      ["consumed", 102630001, 102630048],
      ["consumed", 102640001, 102640003],
      ["consumed", 102650001, 102650032],
      ["consumed", 102660001, 102660003],
      ["consumed", 102670001, 102670048],
      ["consumed", 102680001, 102680048],
      ["consumed", 102690001, 102690032],
      ["consumed", 102710001, 102710048],
      ["consumed", 102720001, 102720032],
      ["consumed", 102730001, 102730016],
      ["consumed", 102740001, 102740032],
      ["consumed", 102750001, 102750048],
      ["consumed", 102751001, 102751008],
      ["consumed", 102760001, 102760048],
      ["consumed", 102761001, 102761008],
      ["consumed", 102770001, 102770032],
      ["consumed", 102771001, 102771008],
      ["consumed", 102780001, 102780032],
      ["consumed", 102790001, 102790032],
      ["consumed", 102791001, 102791008],
      ["consumed", 102800001, 102800049],
      ["consumed", 102810001, 102810032],
      ["consumed", 102811001, 102811008],
      ["consumed", 102820001, 102820032],
      ["consumed", 102821001, 102821008],
      ["consumed", 102830001, 102830032],
      ["consumed", 102831001, 102831008],
      ["consumed", 102840001, 102840032],
      ["consumed", 102841001, 102841008],
      ["consumed", 102850001, 102850048],
      ["consumed", 102860001, 102860032],
      ["consumed", 102861001, 102861008],
      ["consumed", 102870001, 102870048],
      ["consumed", 102871001, 102871008],
      ["consumed", 102880001, 102880048],
      ["consumed", 102881001, 102881008],
      ["consumed", 102890001, 102890064],
      ["consumed", 102891001, 102891032],
      ["consumed", 102892001, 102892008],
      ["consumed", 102900001, 102900048],
      ["consumed", 102901001, 102901008],
      ["consumed", 102902001, 102902032],
      ["consumed", 102903001, 102903008],
      ["consumed", 102910001, 102910048],
      ["consumed", 102920001, 102920032],
      ["consumed", 102921001, 102921008],
      ["consumed", 102930001, 102930048],
      ["consumed", 102940001, 102940064],
      ["consumed", 102950001, 102960000],
      ["consumed", 102960001, 102960032],
      ["consumed", 102961001, 102961008],
      ["consumed", 102970001, 102970032],
      ["consumed", 102971001, 102971008],
      ["consumed", 102980001, 102980128],
      ["consumed", 102990001, 103000000],
      ["consumed", 103010001, 103010032],
      ["consumed", 103011001, 103011008],
      ["consumed", 103020001, 103020048],
      ["consumed", 103030001, 103030032],
      ["consumed", 103040001, 103040032],
      ["consumed", 103050001, 103050032],
      ["consumed", 103051001, 103051008],
      ["consumed", 103060001, 103060032],
      ["consumed", 103070001, 103070032],
      ["consumed", 103080001, 103080032],
      ["consumed", 103081001, 103081008],
      ["consumed", 103090001, 103090032],
      ["consumed", 103091001, 103091008],
      ["consumed", 103100001, 103100016],
      ["consumed", 103110001, 103110032],
      ["consumed", 103111001, 103111008],
      ["consumed", 103120001, 103120032],
      ["consumed", 103121001, 103121008],
      ["consumed", 103130001, 103132000],
      ["consumed", 103140001, 103142000],
      ["consumed", 103150001, 103152000],
      ["consumed", 103153001, 103153008],
      ["consumed", 103160001, 103162000],
      ["consumed", 103170001, 103172000],
      ["consumed", 103180001, 103182000],
      ["consumed", 103183001, 103183008],
      ["consumed", 103190001, 103192000],
      ["consumed", 103200001, 103202000],
      ["consumed", 103203001, 103203008],
      ["consumed", 103210001, 103212000],
      ["consumed", 103213001, 103213008],
      ["consumed", 103220001, 103222000],
      ["consumed", 103223001, 103223008],
      ["consumed", 103230001, 103232000],
      ["consumed", 103240001, 103242000],
      ["consumed", 103250001, 103252000],
      ["consumed", 103253001, 103253008],
      ["consumed", 103260001, 103262000],
      ["consumed", 103263001, 103263008],
      ["consumed", 103270001, 103272000],
      ["consumed", 103273001, 103273008],
      ["consumed", 103280001, 103282000],
      ["consumed", 103290001, 103292000],
      ["consumed", 103293001, 103293008],
      ["consumed", 103300001, 103302000],
      ["consumed", 103303001, 103303008],
      ["consumed", 103310001, 103312000],
      ["consumed", 103320001, 103320008],
      ["consumed", 103330001, 103330012],
      ["consumed", 103331001, 103331004],
      ["consumed", 103332001, 103332004],
      ["consumed", 103340001, 103342000],
      ["consumed", 103350001, 103352000],
      ["consumed", 103360001, 103362000],
      ["consumed", 103370001, 103372000],
      ["consumed", 103380001, 103382000],
      ["consumed", 103390001, 103392000],
      ["consumed", 103400001, 103402000],
      ["consumed", 103410001, 103412000],
      ["consumed", 103420001, 103422000],
      ["consumed", 103430001, 103432000],
      ["consumed", 103433001, 103433004],
      ["consumed", 103440001, 103442000],
      ["consumed", 103450001, 103452000],
      ["consumed", 103460001, 103462000],
      ["consumed", 103470001, 103472000],
      ["consumed", 103473001, 103475000],
      ["consumed", 103480001, 103482000],
      ["consumed", 103490001, 103492000],
      ["consumed", 103493001, 103495000],
      ["consumed", 103500001, 103502000],
      ["consumed", 103510001, 103512000],
      ["consumed", 103520001, 103522000],
      ["sealed", 103530001, 103532000],
      ["consumed", 103540001, 103542000],
      ["consumed", 103550001, 103552000],
      ["consumed", 103560001, 103562000],
      ["consumed", 103570001, 103572000],
      ["consumed", 103580001, 103582000],
      ["consumed", 103590001, 103592000],
      ["consumed", 103600001, 103602000],
      ["consumed", 103610001, 103612000],
      ["consumed", 103620001, 103622000],
      ["consumed", 103630001, 103632000],
      ["consumed", 103640001, 103642000],
      ["consumed", 103650001, 103652000],
      ["consumed", 103660001, 103662000],
      ["consumed", 103670001, 103672000],
      ["consumed", 103680001, 103682000],
      ["consumed", 103690001, 103692000],
      ["consumed", 103700001, 103702000],
      ["consumed", 103710001, 103712000],
      ["consumed", 103720001, 103722000],
      ["consumed", 103730001, 103732000],
      ["consumed", 103740001, 103742000],
      ["consumed", 103750001, 103752000],
      ["consumed", 103760001, 103762000],
      ["consumed", 103770001, 103772000],
      ["consumed", 103780001, 103782000],
      ["consumed", 103790001, 103792000],
      ["consumed", 103800001, 103802000],
      ["consumed", 103810001, 103812000],
      ["consumed", 103820001, 103822000],
      ["consumed", 103830001, 103832000],
      ["consumed", 103840001, 103842000],
      ["consumed", 103850001, 103852000],
      ["consumed", 103860001, 103862000],
      ["consumed", 103870001, 103872000],
      ["consumed", 103880001, 103882000],
      ["consumed", 103890001, 103892000],
      ["consumed", 103900001, 103902000],
      ["consumed", 103910001, 103912000],
      ["consumed", 103920001, 103922000],
      ["consumed", 103930001, 103932000],
      ["consumed", 103940001, 103942000],
      ["consumed", 103950001, 103952000],
      ["consumed", 103960001, 103962000],
      ["consumed", 103970001, 103972000],
      ["consumed", 103980001, 103982000],
      ["consumed", 103990001, 103992000],
      ["consumed", 104000001, 104002000],
      ["consumed", 104010001, 104012000],
      ["consumed", 104020001, 104022000],
      ["consumed", 104030001, 104032000],
      ["sealed", 104040001, 104042000],
      ["consumed", 104050001, 104052000],
      ["sealed", 104060001, 104062000],
      ["consumed", 104070001, 104072000],
      ["sealed", 104080001, 104082000],
      ["consumed", 104090001, 104092000],
      ["consumed", 104100001, 104102000],
      ["consumed", 104110001, 104112000],
      ["consumed", 104120001, 104122000],
      ["consumed", 104130001, 104132000],
      ["consumed", 104140001, 104142000],
      ["consumed", 104150001, 104152000],
      ["consumed", 104160001, 104162000],
      ["consumed", 104170001, 104172000],
      ["consumed", 104180001, 104182000],
      ["consumed", 104190001, 104192000],
      ["consumed", 104200001, 104202000],
      ["consumed", 104210001, 104212000],
      ["consumed", 104220001, 104222000],
      ["consumed", 104230001, 104232000],
      ["consumed", 104240001, 104242000],
      ["consumed", 104250001, 104252000],
      ["consumed", 104260001, 104262000],
      ["consumed", 104270001, 104272000],
      ["consumed", 104280001, 104282000],
      ["consumed", 104290001, 104292000],
      ["consumed", 104300001, 104302000],
      ["consumed", 104310001, 104312000],
      ["consumed", 104320001, 104322000],
      ["consumed", 104330001, 104332000],
      ["consumed", 104340001, 104342000],
      ["sealed", 104350001, 104352000],
      ["consumed", 104360001, 104362000],
      ["consumed", 104370001, 104372000],
      ["sealed", 104380001, 104382000],
      ["consumed", 104390001, 104392000],
      ["consumed", 104400001, 104402000],
      ["consumed", 104410001, 104412000],
      ["consumed", 104420001, 104422000],
      ["consumed", 104430001, 104432000],
      ["consumed", 104440001, 104442000],
      ["consumed", 104450001, 104452000],
      ["consumed", 104460001, 104462000],
      ["consumed", 104470001, 104472000],
      ["consumed", 104480001, 104482000],
      ["consumed", 104490001, 104492000],
      ["consumed", 104500001, 104502000],
      ["consumed", 104510001, 104512000],
      ["consumed", 104520001, 104522000],
      ["consumed", 104530001, 104532000],
      ["consumed", 104540001, 104542000],
      ["consumed", 104550001, 104552000],
      ["consumed", 104560001, 104562000],
      ["consumed", 104570001, 104572000],
      ["consumed", 104580001, 104582000],
      ["consumed", 104590001, 104592000],
      ["consumed", 104600001, 104602000],
    ],
  );
  assert.deepEqual(
    AI_BENCHMARK_SEED_LEDGER.find(
      (entry) => entry.startSeed === 30_100_001,
    ),
    {
      id: "power-level-offset0-final-conversion-screen-30100001-aborted-unobserved-v1",
      disposition: "consumed",
      startSeed: 30_100_001,
      endSeed: 30_100_064,
      retirementReason:
        "external-interruption-no-output-unobserved-not-evidence",
    },
  );
  assert.deepEqual(
    AI_BENCHMARK_SEED_LEDGER.find(
      (entry) => entry.startSeed === 30_300_001,
    ),
    {
      id: "power-level-offset0-final-conversion-screen-30300001-claimed-consumed-v1",
      disposition: "consumed",
      startSeed: 30_300_001,
      endSeed: 30_300_064,
      retirementReason: "task-scheduler-one-shot-claim-created-formal-screen",
    },
  );
  assert.deepEqual(
    AI_BENCHMARK_SEED_LEDGER.find(
      (entry) => entry.startSeed === 92_300_001,
    ),
    {
      id: "capital-sale-settled-warband-v6-development-screen-92300001-consumed-v1",
      disposition: "consumed",
      startSeed: 92_300_001,
      endSeed: 92_300_008,
      retirementReason: "completed-development-screen-rejected",
    },
  );
  assert.deepEqual(
    evaluateAiBenchmarkSeedAccess({
      startSeed: 30_300_001,
      seeds: 64,
      reservationId: AI_TRAINING_SCREEN_SEED_RESERVATION_ID,
      reservationMode: "training-screen",
    }),
    {
      allowed: false,
      ledgerEntryId:
        "power-level-offset0-final-conversion-screen-30300001-claimed-consumed-v1",
      reason:
        "seed range overlaps consumed ledger entry power-level-offset0-final-conversion-screen-30300001-claimed-consumed-v1",
    },
  );
  assert.throws(
    () =>
      runRegisteredAiPolicyTrainingScreen(
        computeAiPolicyTrainingScreenProtocolHash(),
      ),
    /seed ledger rejected access.*30300001-claimed-consumed/,
    "the exact authoritative capability must fail before games after its one-shot claim",
  );

  const oldTrainingReservationId =
    "power-level-offset0-final-conversion-screen-30100001-v1";
  for (const request of [
    { startSeed: 30_100_001, seeds: 64 },
    { startSeed: 30_100_002, seeds: 1 },
    { startSeed: 30_100_000, seeds: 66 },
    { startSeed: 30_100_060, seeds: 10 },
    {
      startSeed: 30_100_001,
      seeds: 64,
      reservationId: oldTrainingReservationId,
      reservationMode: "training-screen",
    },
  ]) {
    assert.equal(
      evaluateAiBenchmarkSeedAccess(
        request as Parameters<typeof evaluateAiBenchmarkSeedAccess>[0],
      ).allowed,
      false,
    );
  }

  for (const request of [
    { startSeed: 30_200_001, seeds: 96 },
    { startSeed: 30_200_002, seeds: 1 },
    { startSeed: 30_200_090, seeds: 10 },
    {
      startSeed: 30_200_001,
      seeds: 96,
      reservationId: AI_TRAINING_SCREEN_SEED_RESERVATION_ID,
      reservationMode: "training-screen",
    },
  ]) {
    assert.equal(
      evaluateAiBenchmarkSeedAccess(
        request as Parameters<typeof evaluateAiBenchmarkSeedAccess>[0],
      ).allowed,
      false,
    );
  }

  for (const request of [
    { startSeed: 30_300_001, seeds: 64 },
    {
      startSeed: 30_300_001,
      seeds: 1,
      reservationId: AI_TRAINING_SCREEN_SEED_RESERVATION_ID,
      reservationMode: "training-screen",
    },
    {
      startSeed: 30_300_000,
      seeds: 66,
      reservationId: AI_TRAINING_SCREEN_SEED_RESERVATION_ID,
      reservationMode: "training-screen",
    },
    {
      startSeed: 30_299_999,
      seeds: 3,
      reservationId: AI_TRAINING_SCREEN_SEED_RESERVATION_ID,
      reservationMode: "training-screen",
    },
    {
      startSeed: 30_300_001,
      seeds: 64,
      reservationId: oldTrainingReservationId,
      reservationMode: "training-screen",
    },
    {
      startSeed: 30_300_001,
      seeds: 64,
      reservationId: AI_TRAINING_SCREEN_SEED_RESERVATION_ID,
    },
    {
      startSeed: 30_300_001,
      seeds: 64,
      reservationId: AI_TRAINING_SCREEN_SEED_RESERVATION_ID,
      reservationMode: "confirmation",
    },
  ]) {
    assert.equal(
      evaluateAiBenchmarkSeedAccess(
        request as Parameters<typeof evaluateAiBenchmarkSeedAccess>[0],
      ).allowed,
      false,
    );
  }
  assert.equal(
    evaluateAiBenchmarkSeedAccess({ startSeed: 51_001, seeds: 96 })
      .allowed,
    false,
  );
  assert.equal(
    evaluateAiBenchmarkSeedAccess({ startSeed: 92_300_001, seeds: 8 })
      .allowed,
    false,
  );
  assert.equal(
    evaluateAiBenchmarkSeedAccess({ startSeed: 92_310_001, seeds: 24 })
      .allowed,
    false,
  );
  assert.deepEqual(
    AI_BENCHMARK_SEED_LEDGER.find(
      (entry) => entry.startSeed === 93_000_001,
    ),
    {
      id: "cooperative-cem-power-level-training-93000001-quarantined-v1",
      disposition: "consumed",
      startSeed: 93_000_001,
      endSeed: 93_000_008,
      retirementReason:
        "infrastructure-smoke-path-exposed-before-protocol-contract",
    },
  );
  assert.deepEqual(AI_COOPERATIVE_CEM_QUARANTINED_TRAINING_SEEDS, {
    startSeed: 93_000_001,
    seeds: 8,
    endSeed: 93_000_008,
  });
  assert.deepEqual(
    AI_BENCHMARK_SEED_LEDGER.find(
      (entry) => entry.startSeed === 93_010_001,
    ),
    {
      id: "cooperative-cem-power-level-training-93010001-consumed-v1",
      disposition: "consumed",
      startSeed: 93_010_001,
      endSeed: 93_010_008,
      retirementReason:
        "completed-registered-training-artifact-21cd6816bf562c12e0a2b313a58fd77368c074921521acb7f580b53378c0f8b8",
    },
  );
  for (const request of [
    { startSeed: 93_010_001, seeds: 8 },
    {
      startSeed: 93_010_001,
      seeds: 7,
      reservationId: AI_COOPERATIVE_CEM_TRAINING_RESERVATION_ID,
      reservationMode: AI_COOPERATIVE_CEM_TRAINING_RESERVATION_MODE,
      reservationProtocolSha256: AI_COOPERATIVE_CEM_PROTOCOL_SHA256,
    },
    {
      startSeed: 93_010_000,
      seeds: 10,
      reservationId: AI_COOPERATIVE_CEM_TRAINING_RESERVATION_ID,
      reservationMode: AI_COOPERATIVE_CEM_TRAINING_RESERVATION_MODE,
      reservationProtocolSha256: AI_COOPERATIVE_CEM_PROTOCOL_SHA256,
    },
    {
      startSeed: 93_010_001,
      seeds: 8,
      reservationId: "forged-cooperative-cem-registration",
      reservationMode: AI_COOPERATIVE_CEM_TRAINING_RESERVATION_MODE,
      reservationProtocolSha256: AI_COOPERATIVE_CEM_PROTOCOL_SHA256,
    },
    {
      startSeed: 93_010_001,
      seeds: 8,
      reservationId: AI_COOPERATIVE_CEM_TRAINING_RESERVATION_ID,
      reservationMode: AI_COOPERATIVE_CEM_TRAINING_RESERVATION_MODE,
    },
    {
      startSeed: 93_010_001,
      seeds: 8,
      reservationId: AI_COOPERATIVE_CEM_TRAINING_RESERVATION_ID,
      reservationMode: AI_COOPERATIVE_CEM_TRAINING_RESERVATION_MODE,
      reservationProtocolSha256: "0".repeat(64),
    },
    {
      startSeed: 93_010_001,
      seeds: 8,
      reservationId: AI_COOPERATIVE_CEM_TRAINING_RESERVATION_ID,
      reservationMode: AI_COOPERATIVE_CEM_TRAINING_RESERVATION_MODE,
      reservationProtocolSha256: AI_COOPERATIVE_CEM_PROTOCOL_SHA256,
      reservationImplementationSha256: "not-the-registered-implementation",
      reservationConfirmation: AI_COOPERATIVE_CEM_REGISTERED_RUN_CONFIRMATION,
    },
    {
      startSeed: 93_010_001,
      seeds: 8,
      reservationId: AI_COOPERATIVE_CEM_TRAINING_RESERVATION_ID,
      reservationMode: AI_COOPERATIVE_CEM_TRAINING_RESERVATION_MODE,
      reservationProtocolSha256: AI_COOPERATIVE_CEM_PROTOCOL_SHA256,
      reservationImplementationSha256:
        AI_COOPERATIVE_CEM_IMPLEMENTATION_SHA256,
      reservationConfirmation: "not-the-registered-confirmation",
    },
  ]) {
    assert.equal(evaluateAiBenchmarkSeedAccess(request).allowed, false);
  }
  assert.deepEqual(
    evaluateAiBenchmarkSeedAccess({
      startSeed: 93_010_001,
      seeds: 8,
      reservationId: AI_COOPERATIVE_CEM_TRAINING_RESERVATION_ID,
      reservationMode: AI_COOPERATIVE_CEM_TRAINING_RESERVATION_MODE,
      reservationProtocolSha256: AI_COOPERATIVE_CEM_PROTOCOL_SHA256,
      reservationImplementationSha256:
        AI_COOPERATIVE_CEM_IMPLEMENTATION_SHA256,
      reservationConfirmation: AI_COOPERATIVE_CEM_REGISTERED_RUN_CONFIRMATION,
    }),
    {
      allowed: false,
      ledgerEntryId:
        "cooperative-cem-power-level-training-93010001-consumed-v1",
      reason:
        "seed range overlaps consumed ledger entry cooperative-cem-power-level-training-93010001-consumed-v1",
    },
  );
  assert.equal(
    evaluateAiBenchmarkSeedAccess({ startSeed: 93_100_001, seeds: 24 })
      .allowed,
    false,
  );
  assert.equal(
    evaluateAiBenchmarkSeedAccess({ startSeed: 93_200_001, seeds: 96 })
      .allowed,
    false,
  );
  assert.equal(
    evaluateAiBenchmarkSeedAccess({ startSeed: 31_200_001, seeds: 1 })
      .allowed,
    true,
  );
});

test("generic benchmark rejects protected seeds before the first game", () => {
  let progressCalls = 0;
  for (const [startSeed, seeds, expected] of [
    [51_001, 96, /seed ledger rejected access.*consumed ledger entry/],
    [30_100_001, 64, /seed ledger rejected access.*aborted-unobserved/],
    [30_200_001, 96, /seed ledger rejected access.*sealed ledger entry/],
    [30_300_001, 1, /seed ledger rejected access.*consumed ledger entry/],
    [30_400_001, 64, /seed ledger rejected access.*sealed ledger entry/],
    [30_500_001, 96, /seed ledger rejected access.*sealed ledger entry/],
    [92_300_001, 8, /seed ledger rejected access.*consumed ledger entry/],
    [92_310_001, 24, /seed ledger rejected access.*sealed ledger entry/],
  ] as const) {
    assert.throws(
      () =>
        runAiBenchmark({
          seeds,
          startSeed,
          maxRounds: 1,
          onProgress: () => {
            progressCalls += 1;
          },
        }),
      expected,
    );
  }
  assert.equal(progressCalls, 0);

  const forgedOptions = {
    seeds: 64,
    startSeed: 30_300_001,
    maxRounds: 1,
    reservationId: AI_TRAINING_SCREEN_SEED_RESERVATION_ID,
    reservationMode: "training-screen",
    onProgress: () => {
      progressCalls += 1;
    },
  } as Parameters<typeof runAiBenchmark>[0] & {
    reservationId: string;
    reservationMode: string;
  };
  assert.throws(
    () => runAiBenchmark(forgedOptions),
    /seed ledger rejected access.*consumed ledger entry/,
  );
  assert.equal(progressCalls, 0);
});

test("eight-bot benchmark rotates every seat and is deterministic", () => {
  const options = {
    seeds: 1,
    startSeed: 42,
    maxRounds: 1,
    includeGames: true,
  };
  const progress: Array<[number, number, number, number]> = [];
  const first = runAiBenchmark({
    ...options,
    onProgress: (event) => {
      progress.push([
        event.processedGames,
        event.scheduledGames,
        event.seed,
        event.rotation,
      ]);
    },
  });
  const second = runAiBenchmark(options);

  assert.deepEqual(first, second);
  assert.deepEqual(progress[0], [1, 8, 42, 0]);
  assert.deepEqual(progress.at(-1), [8, 8, 42, 7]);
  assert.equal(first.method, "eight-bot-headless-seat-rotated-v1");
  assert.equal(first.policyVersion, AI_POLICY_VERSION);
  assert.equal(first.rotationsPerSeed, 8);
  assert.equal(first.scheduledGames, 8);
  assert.equal(first.completedGames, 0);
  assert.equal(first.truncatedGames, 8);
  assert.equal(first.games?.length, 8);
  assert.deepEqual(
    first.games?.map((game) => [
      game.seed,
      game.rotation,
      game.completed,
      game.strategyPlacements,
    ]),
    Array.from({ length: 8 }, (_value, rotation) => [
      42,
      rotation,
      false,
      {},
    ]),
  );
  for (const game of first.games ?? []) {
    const bounds = Object.values(game.strategyPlacementBounds);
    assert.equal(bounds.length, 7);
    assert.equal(
      bounds.every(
        (entry) =>
          entry?.best === 1 &&
          entry.worst === 8 &&
          entry.exact === false,
      ),
      true,
    );
  }
  assert.equal(first.strategies.length, 7);
  assert.ok(first.contentVersion.length > 0);
  assert.match(first.contentSnapshotSha256, /^[0-9a-f]{64}$/);
  assert.equal(
    first.contentSnapshotSha256After,
    first.contentSnapshotSha256,
  );
  assert.equal(first.contentSnapshotStable, true);
  assert.match(first.evaluatorHash, /^[0-9a-f]{64}$/);
  assert.equal(first.evaluatorHashAfter, first.evaluatorHash);
  assert.equal(first.evaluatorStable, true);
  assert.match(first.strategyProfileHash, /^[0-9a-f]{64}$/);
  assert.equal(first.strategyProfileHashAfter, first.strategyProfileHash);
  assert.equal(first.strategyProfilesStable, true);
  for (const strategy of first.strategies) {
    assert.equal(strategy.completedGameSamples, 0);
    assert.equal(strategy.averagePlacement, null);
    assert.equal(strategy.winRate, null);
  }

  const normalCurveCandidate = {
    ...getAiStrategyProfile("player-7"),
    upgradeRoundOffset: 0,
  };
  const candidate = runAiBenchmark({
    ...options,
    profileOverrides: new Map([["player-7", normalCurveCandidate]]),
  });
  assert.notEqual(
    candidate.strategyProfileHash,
    first.strategyProfileHash,
  );
  assert.equal(getAiStrategyProfile("player-7").upgradeRoundOffset, 1);
});

test("benchmark profiles cannot be mutated during progress", () => {
  const liveProfile = getAiStrategyProfile("player-7");
  const originalRefreshes = liveProfile.maxRefreshes;
  let mutationAttempted = false;
  assert.equal(Object.isFrozen(liveProfile), true);

  assert.throws(
    () =>
      runAiBenchmark({
        seeds: 1,
        startSeed: 43,
        maxRounds: 1,
        profileOverrides: new Map([
          ["player-7", { ...liveProfile }],
        ]),
        onProgress: () => {
          if (mutationAttempted) return;
          mutationAttempted = true;
          getAiStrategyProfile("player-7").maxRefreshes += 1;
        },
      }),
    TypeError,
  );
  assert.equal(mutationAttempted, true);
  assert.equal(
    getAiStrategyProfile("player-7").maxRefreshes,
    originalRefreshes,
  );
});

test("policy search and confirmation reject active residual providers", () => {
  let providerCalls = 0;
  const scoped = withAiResidualPolicyOverrides(
    new Map([
      [
        "player-5",
        {
          policyId: "forbidden-benchmark-provider",
          policyVersion: "1",
          propose: () => {
            providerCalls += 1;
            return null;
          },
        },
      ],
    ]),
    () => {
      assert.equal(hasAnyAiResidualPolicyOverrides(), true);
      assert.throws(
        () =>
          runAiPolicySearch({
            strategyId: "powerLevel",
            parameter: "upgradeRoundOffset",
            values: [0],
            trainSeeds: 1,
            holdoutSeeds: 1,
            maxRounds: 1,
          }),
        /forbids residual policy overrides/,
      );
      assert.throws(
        () =>
          runAiPolicyConfirmation({
            strategyId: "powerLevel",
            parameter: "upgradeRoundOffset",
            candidateValue: 0,
            seeds: 1,
            startSeed: 60_011,
            maxRounds: 1,
          }),
        /forbids residual policy overrides/,
      );
      assert.throws(
        () =>
          runAiPolicyTrainingScreen({
            seeds: 1,
            startSeed: 60_021,
            maxRounds: 1,
          }),
        /forbids residual policy overrides/,
      );
      return "rejected-before-games";
    },
  );

  assert.equal(scoped.result, "rejected-before-games");
  assert.equal(providerCalls, 0);
  assert.equal(scoped.diagnostics.providerCalls, 0);
  assert.equal(hasAnyAiResidualPolicyOverrides(), false);
});

test("generic search and diagnostic screen fail fast on future reserved seeds", () => {
  let searchProgressCalls = 0;
  assert.throws(
    () =>
      runAiPolicySearch({
        strategyId: "deathrattle",
        parameter: "upgradeRoundOffset",
        values: [0],
        trainSeeds: 1,
        trainStartSeed: 30_200_001,
        holdoutSeeds: 1,
        holdoutStartSeed: 31_200_101,
        maxRounds: 1,
        onProgress: () => {
          searchProgressCalls += 1;
        },
      }),
    /seed ledger rejected access/,
  );
  assert.equal(searchProgressCalls, 0);

  let screenProgressCalls = 0;
  assert.throws(
    () =>
      runAiPolicyTrainingScreen({
        seeds: 96,
        startSeed: 30_200_001,
        maxRounds: 1,
        onProgress: () => {
          screenProgressCalls += 1;
        },
      }),
    /seed ledger rejected access.*sealed ledger entry/,
  );
  assert.equal(screenProgressCalls, 0);
});

test("policy search uses paired games and refuses evidence-free updates", () => {
  const paired = comparePairedPlacements(
    [
      {
        seed: 1,
        rotation: 0,
        completed: true,
        finalRound: 12,
        alivePlayers: 1,
        winnerPlayerId: "player-1",
        strategyPlacements: { deathrattle: 6 },
        strategyPlacementBounds: {
          deathrattle: { best: 6, worst: 6, exact: true },
        },
      },
      {
        seed: 2,
        rotation: 0,
        completed: true,
        finalRound: 13,
        alivePlayers: 1,
        winnerPlayerId: "player-2",
        strategyPlacements: { deathrattle: 5 },
        strategyPlacementBounds: {
          deathrattle: { best: 5, worst: 5, exact: true },
        },
      },
    ],
    [
      {
        seed: 1,
        rotation: 0,
        completed: true,
        finalRound: 12,
        alivePlayers: 1,
        winnerPlayerId: "player-7",
        strategyPlacements: { deathrattle: 4 },
        strategyPlacementBounds: {
          deathrattle: { best: 4, worst: 4, exact: true },
        },
      },
      {
        seed: 2,
        rotation: 0,
        completed: true,
        finalRound: 13,
        alivePlayers: 1,
        winnerPlayerId: "player-7",
        strategyPlacements: { deathrattle: 4 },
        strategyPlacementBounds: {
          deathrattle: { best: 4, worst: 4, exact: true },
        },
      },
    ],
    "deathrattle",
  );
  assert.equal(paired.pairedGames, 2);
  assert.equal(paired.seedClusters, 2);
  assert.equal(paired.meanPlacementDelta, -1.5);
  assert.ok(paired.confidence95);

  const exactFromTruncatedGame = comparePairedPlacements(
    [
      {
        seed: 3,
        rotation: 0,
        completed: false,
        finalRound: 20,
        alivePlayers: 2,
        winnerPlayerId: null,
        strategyPlacements: { deathrattle: 7 },
        strategyPlacementBounds: {
          deathrattle: { best: 7, worst: 7, exact: true },
        },
      },
    ],
    [
      {
        seed: 3,
        rotation: 0,
        completed: false,
        finalRound: 20,
        alivePlayers: 2,
        winnerPlayerId: null,
        strategyPlacements: { deathrattle: 6 },
        strategyPlacementBounds: {
          deathrattle: { best: 6, worst: 6, exact: true },
        },
      },
    ],
    "deathrattle",
  );
  assert.equal(exactFromTruncatedGame.pairedGames, 1);
  assert.equal(exactFromTruncatedGame.meanPlacementDelta, -1);

  const conservativeBounds = compareConservativePlacementBounds(
    [
      {
        seed: 4,
        rotation: 0,
        completed: false,
        finalRound: 20,
        alivePlayers: 4,
        winnerPlayerId: null,
        strategyPlacements: {},
        strategyPlacementBounds: {
          deathrattle: { best: 1, worst: 4, exact: false },
        },
      },
    ],
    [
      {
        seed: 4,
        rotation: 0,
        completed: false,
        finalRound: 20,
        alivePlayers: 3,
        winnerPlayerId: null,
        strategyPlacements: {},
        strategyPlacementBounds: {
          deathrattle: { best: 1, worst: 3, exact: false },
        },
      },
    ],
    "deathrattle",
  );
  assert.equal(conservativeBounds.pairedGames, 1);
  assert.equal(conservativeBounds.meanPlacementDelta, 2);
  const conservativeTopFour = compareConservativeRateBounds(
    [
      {
        seed: 4,
        rotation: 0,
        completed: false,
        finalRound: 20,
        alivePlayers: 4,
        winnerPlayerId: null,
        strategyPlacements: {},
        strategyPlacementBounds: {
          deathrattle: { best: 1, worst: 4, exact: false },
        },
      },
    ],
    [
      {
        seed: 4,
        rotation: 0,
        completed: false,
        finalRound: 20,
        alivePlayers: 3,
        winnerPlayerId: null,
        strategyPlacements: {},
        strategyPlacementBounds: {
          deathrattle: { best: 1, worst: 3, exact: false },
        },
      },
    ],
    "deathrattle",
    "topFour",
  );
  assert.equal(conservativeTopFour.meanRateDelta, 0);
  const conservativeWin = compareConservativeRateBounds(
    [
      {
        seed: 4,
        rotation: 0,
        completed: false,
        finalRound: 20,
        alivePlayers: 4,
        winnerPlayerId: null,
        strategyPlacements: {},
        strategyPlacementBounds: {
          deathrattle: { best: 1, worst: 4, exact: false },
        },
      },
    ],
    [
      {
        seed: 4,
        rotation: 0,
        completed: false,
        finalRound: 20,
        alivePlayers: 3,
        winnerPlayerId: null,
        strategyPlacements: {},
        strategyPlacementBounds: {
          deathrattle: { best: 1, worst: 3, exact: false },
        },
      },
    ],
    "deathrattle",
    "win",
  );
  assert.equal(conservativeWin.meanRateDelta, -1);

  let searchInputMutated = false;
  const searchOptions: AiPolicySearchOptions = {
    strategyId: "deathrattle",
    parameter: "upgradeRoundOffset",
    values: [0, 1],
    trainSeeds: 1,
    holdoutSeeds: 1,
    maxRounds: 1,
  };
  searchOptions.onProgress = () => {
    if (searchInputMutated) return;
    searchInputMutated = true;
    searchOptions.strategyId = "powerLevel";
    searchOptions.parameter = "maxRefreshes";
    searchOptions.values = [2];
    searchOptions.incumbentValue = -1;
    searchOptions.trainSeeds = 8;
    searchOptions.holdoutSeeds = 24;
    searchOptions.onProgress = undefined;
  };
  const search = runAiPolicySearch(searchOptions);
  assert.equal(searchInputMutated, true);
  assert.equal(search.strategyId, "deathrattle");
  assert.equal(search.parameter, "upgradeRoundOffset");
  assert.equal(search.recommendedValue, 1);
  assert.equal(search.accepted, false);
  assert.match(search.evaluatorHash, /^[0-9a-f]{64}$/);
  assert.match(search.searchEvaluatorHash, /^[0-9a-f]{64}$/);
  assert.equal(
    search.searchEvaluatorHashAfter,
    search.searchEvaluatorHash,
  );
  assert.equal(search.searchEvaluatorStable, true);
  assert.match(search.contentSnapshotSha256, /^[0-9a-f]{64}$/);
  assert.equal(
    search.contentSnapshotSha256After,
    search.contentSnapshotSha256,
  );
  assert.equal(search.contentSnapshotStable, true);
  assert.match(search.strategyProfileHash, /^[0-9a-f]{64}$/);
  assert.equal(
    search.strategyProfileHashAfter,
    search.strategyProfileHash,
  );
  assert.equal(search.strategyProfilesStable, true);
  assert.deepEqual(search.config, {
    trainSeeds: 1,
    trainStartSeed: 7_001,
    holdoutSeeds: 1,
    holdoutStartSeed: 9_001,
    maxRounds: 1,
    rotationsPerSeed: 8,
    trainingScheduledGames: 8,
    holdoutScheduledGames: 8,
    minimumPlacementImprovement: 0.1,
    topFourNoninferiorityGuard: 0.02,
    winRateNoninferiorityGuard: 0.03,
  });
  const searchIncumbent = search.training.variants.find(
    (variant) => variant.value === 1,
  );
  assert.equal(
    searchIncumbent?.conservativeComparisonToIncumbent.meanPlacementDelta,
    0,
  );
  assert.equal(
    searchIncumbent?.conservativeComparisonToIncumbent.pairedGames,
    8,
  );
  assert.ok(
    search.acceptanceReasons.includes(
      "training did not select a different value",
    ),
  );
  assert.throws(
    () =>
      runAiPolicySearch({
        strategyId: "deathrattle",
        parameter: "upgradeRoundOffset",
        values: [0],
        trainSeeds: 1,
        holdoutSeeds: 1,
        maxRounds: 1,
        minimumPlacementImprovement: 0.09,
      }),
    /at least 0\.10/,
  );
  assert.throws(
    () =>
      runAiPolicySearch({
        strategyId: "deathrattle",
        parameter: "upgradeRoundOffset",
        values: [0, 2],
        incumbentValue: 0,
        trainSeeds: 1,
        holdoutSeeds: 1,
        maxRounds: 1,
      }),
    /search incumbent 0 must equal live value 1/,
  );
  assert.equal(getAiStrategyProfile("player-7").upgradeRoundOffset, 1);
});

test("fixed-candidate confirmation gate accepts only complete strict evidence", () => {
  assert.equal(Object.isFrozen(AI_POLICY_CONFIRMATION_REGISTRATION), true);
  assert.equal(
    AI_POLICY_CONFIRMATION_REGISTRATION.id,
    AI_POLICY_CONFIRMATION_REGISTRATION_ID,
  );
  assert.deepEqual(AI_POLICY_CONFIRMATION_REGISTRATION, {
    id: AI_POLICY_CONFIRMATION_REGISTRATION_ID,
    strategyId: "powerLevel",
    parameter: "upgradeRoundOffset",
    liveValue: -1,
    incumbentValue: -1,
    candidateValue: 0,
    seeds: 96,
    startSeed: 51_001,
    maxRounds: 100,
    rotationsPerSeed: 8,
    scheduledGames: 768,
    minimumPlacementImprovement: 0.1,
    topFourNoninferiorityGuard: 0.02,
    winRateNoninferiorityGuard: 0.03,
  });
  assert.equal(studentTCritical95(95), 1.985252);
  assert.ok(studentTCritical95(95) > 1.96);
  assert.equal(
    studentTCritical95(96),
    studentTCritical95(95),
    "an unlisted df uses the next-lower tabulated df conservatively",
  );
  const seedClusters = AI_POLICY_CONFIRMATION_MINIMUM_SEED_CLUSTERS;
  const pairedGames = seedClusters * 8;
  const evidence = {
    registrationId: AI_POLICY_CONFIRMATION_REGISTRATION_ID,
    strategyId: "powerLevel" as const,
    parameter: "upgradeRoundOffset" as const,
    liveValue: -1,
    incumbentValue: -1,
    candidateValue: 0,
    configuredSeeds: seedClusters,
    startSeed: 51_001,
    maxRounds: 100,
    rotationsPerSeed: 8,
    scheduledGames: pairedGames,
    minimumPlacementImprovement: 0.1,
    topFourNoninferiorityGuard: 0.02,
    winRateNoninferiorityGuard: 0.03,
    incumbentDrawnGames: 0,
    candidateDrawnGames: 0,
    incumbentTruncatedGames: 0,
    candidateTruncatedGames: 0,
    placement: {
      pairedGames,
      seedClusters,
      meanPlacementDelta: -0.2,
      confidence95: { lower: -0.3, upper: -0.1 },
    },
    topFour: {
      pairedGames,
      seedClusters,
      meanRateDelta: 0,
      confidence95: { lower: -0.02, upper: 0.02 },
    },
    win: {
      pairedGames,
      seedClusters,
      meanRateDelta: 0,
      confidence95: { lower: -0.03, upper: 0.01 },
    },
    provenanceStable: true,
  };

  assert.deepEqual(evaluateAiPolicyConfirmationGate(evidence), {
    accepted: true,
    reasons: [],
  });

  const rejected = evaluateAiPolicyConfirmationGate({
    ...evidence,
    scheduledGames: pairedGames - 1,
    provenanceStable: false,
    candidateTruncatedGames: 1,
    placement: {
      ...evidence.placement,
      meanPlacementDelta: -0.05,
      confidence95: { lower: -0.1, upper: 0 },
    },
  });
  assert.equal(rejected.accepted, false);
  assert.ok(
    rejected.reasons.some((reason) => reason.includes("schedule exactly")),
  );
  assert.ok(
    rejected.reasons.some((reason) => reason.includes("provenance")),
  );
  assert.ok(
    rejected.reasons.some((reason) => reason.includes("truncated")),
  );
  assert.ok(
    rejected.reasons.some((reason) => reason.includes("at most -0.10")),
  );
  assert.ok(
    rejected.reasons.some((reason) => reason.includes("below 0")),
  );

  const extendedSeedSet = evaluateAiPolicyConfirmationGate({
    ...evidence,
    configuredSeeds: seedClusters + 1,
    scheduledGames: pairedGames + 8,
    placement: {
      ...evidence.placement,
      pairedGames: pairedGames + 8,
      seedClusters: seedClusters + 1,
    },
    topFour: {
      ...evidence.topFour,
      pairedGames: pairedGames + 8,
      seedClusters: seedClusters + 1,
    },
    win: {
      ...evidence.win,
      pairedGames: pairedGames + 8,
      seedClusters: seedClusters + 1,
    },
  });
  assert.equal(extendedSeedSet.accepted, false);
  assert.ok(
    extendedSeedSet.reasons.some((reason) =>
      reason.includes("exactly 96 seed clusters"),
    ),
  );

  const topFourBoundaryRegression = evaluateAiPolicyConfirmationGate({
    ...evidence,
    topFour: {
      ...evidence.topFour,
      confidence95: { lower: -0.02004, upper: 0.01 },
    },
  });
  assert.equal(topFourBoundaryRegression.accepted, false);
  assert.ok(
    topFourBoundaryRegression.reasons.some((reason) =>
      reason.includes("top-four CI lower bound"),
    ),
  );

  const winBoundaryRegression = evaluateAiPolicyConfirmationGate({
    ...evidence,
    win: {
      ...evidence.win,
      confidence95: { lower: -0.03004, upper: 0.01 },
    },
  });
  assert.equal(winBoundaryRegression.accepted, false);
  assert.ok(
    winBoundaryRegression.reasons.some((reason) =>
      reason.includes("win CI lower bound"),
    ),
  );
});

test("fixed-candidate confirmation validates live incumbent and candidate", () => {
  const base = {
    strategyId: "deathrattle" as const,
    parameter: "upgradeRoundOffset" as const,
    seeds: 1,
    startSeed: 61_001,
    maxRounds: 1,
  };
  assert.throws(
    () => runAiPolicyConfirmation({ ...base, candidateValue: 1 }),
    /candidate must differ/,
  );
  assert.throws(
    () =>
      runAiPolicyConfirmation({
        ...base,
        incumbentValue: 0,
        candidateValue: 2,
      }),
    /incumbent 0 must equal live value 1/,
  );
  assert.throws(
    () => runAiPolicyConfirmation({ ...base, candidateValue: 0.5 }),
    /candidate must be an integer/,
  );
});

test("one-seed fixed-candidate confirmation runs both arms but is rejected", () => {
  const progress: Array<[string, number, number]> = [];
  let mutatedOriginalOptions = false;
  const options: AiPolicyConfirmationOptions = {
    strategyId: "deathrattle",
    parameter: "upgradeRoundOffset",
    candidateValue: 0,
    seeds: 1,
    startSeed: 61_011,
    maxRounds: 1,
  };
  options.onProgress = ({ arm, processedGames, scheduledGames }) => {
    if (!mutatedOriginalOptions) {
      mutatedOriginalOptions = true;
      options.strategyId = "powerLevel";
      options.parameter = "maxRefreshes";
      options.candidateValue = 2;
      options.seeds = AI_POLICY_CONFIRMATION_REGISTRATION.seeds;
      options.startSeed = AI_POLICY_CONFIRMATION_REGISTRATION.startSeed;
      options.maxRounds = AI_POLICY_CONFIRMATION_REGISTRATION.maxRounds;
      options.minimumPlacementImprovement = 0.2;
      options.onProgress = undefined;
    }
    progress.push([arm, processedGames, scheduledGames]);
  };
  const confirmation = runAiPolicyConfirmation(options);

  assert.equal(confirmation.method, "fixed-candidate-confirmation-v1");
  assert.equal(confirmation.liveValue, 1);
  assert.equal(confirmation.incumbentValue, 1);
  assert.equal(confirmation.candidateValue, 0);
  assert.equal(confirmation.incumbent.value, 1);
  assert.equal(confirmation.candidate.value, 0);
  assert.equal(confirmation.incumbent.scheduledGames, 8);
  assert.equal(confirmation.candidate.scheduledGames, 8);
  assert.equal(confirmation.config.scheduledGames, 8);
  assert.equal(
    confirmation.config.minimumSeedClusters,
    AI_POLICY_CONFIRMATION_MINIMUM_SEED_CLUSTERS,
  );
  assert.equal(confirmation.config.topFourNoninferiorityGuard, 0.02);
  assert.equal(confirmation.config.winRateNoninferiorityGuard, 0.03);
  assert.equal(confirmation.strategyProfileBindingsStable, true);
  assert.equal(confirmation.registrationMatched, false);
  assert.equal(confirmation.accepted, false);
  assert.equal(mutatedOriginalOptions, true);
  assert.ok(
    confirmation.acceptanceReasons.some((reason) =>
      reason.includes(
        `exactly ${AI_POLICY_CONFIRMATION_MINIMUM_SEED_CLUSTERS}`,
      ),
    ),
  );
  assert.deepEqual(progress[0], ["incumbent", 1, 8]);
  assert.deepEqual(progress.at(-1), ["candidate", 8, 8]);
  assert.equal(progress.length, 16);
  assert.equal(getAiStrategyProfile("player-7").upgradeRoundOffset, 1);
});

test("training screen registration freezes exactly three isolated profiles", () => {
  assert.equal(
    AI_POLICY_TRAINING_SCREEN_REGISTRATION_ID,
    "power-level-offset0-final-conversion-screen-30300001-v1",
  );
  assert.equal(Object.isFrozen(AI_POLICY_TRAINING_SCREEN_REGISTRATION), true);
  assert.equal(
    Object.isFrozen(AI_POLICY_TRAINING_SCREEN_REGISTRATION.candidateIds),
    true,
  );
  assert.equal(Object.isFrozen(AI_POLICY_TRAINING_SCREEN_BASELINE_PROFILE), true);
  assert.equal(Object.isFrozen(AI_POLICY_TRAINING_SCREEN_CANDIDATES), true);
  assert.equal(Object.isFrozen(AI_REGISTERED_TRAINING_BATCH_ARM_ORDER), true);
  assert.equal(
    AI_REGISTERED_TRAINING_BATCH_ARM_ORDER.every(Object.isFrozen),
    true,
  );
  assert.equal(
    AI_POLICY_TRAINING_SCREEN_CANDIDATES.every(
      (candidate) =>
        Object.isFrozen(candidate) && Object.isFrozen(candidate.profile),
    ),
    true,
  );
  assert.deepEqual(AI_POLICY_TRAINING_SCREEN_REGISTRATION, {
    id: AI_POLICY_TRAINING_SCREEN_REGISTRATION_ID,
    strategyId: "powerLevel",
    playerId: "player-5",
    seeds: 64,
    startSeed: 30_300_001,
    maxRounds: 100,
    rotationsPerSeed: 8,
    scheduledGames: 512,
    baselineStrategyProfileHash:
      "c9488d3eaf97e25a5026354f9a07f7579e4733158ff13122d411487e17366051",
    minimumPlacementImprovement: 0.1,
    topFourNoninferiorityGuard: 0.01,
    winRateNoninferiorityGuard: 0.02,
    candidateIds: [
      "offset0-scouted-shield-break-v1",
      "offset0-safe-tier6-v1",
      "offset0-tier6-refresh-v1",
    ],
  });
  assert.deepEqual(
    getAiStrategyProfile("player-5"),
    AI_POLICY_TRAINING_SCREEN_BASELINE_PROFILE,
  );
  assert.deepEqual(AI_REGISTERED_TRAINING_BATCH_ARM_ORDER, [
    { arm: "baseline", candidateId: null },
    {
      arm: "candidate",
      candidateId: "offset0-scouted-shield-break-v1",
    },
    { arm: "candidate", candidateId: "offset0-safe-tier6-v1" },
    { arm: "candidate", candidateId: "offset0-tier6-refresh-v1" },
  ]);

  const baseline = AI_POLICY_TRAINING_SCREEN_BASELINE_PROFILE as unknown as
    Record<string, unknown>;
  assert.deepEqual(
    AI_POLICY_TRAINING_SCREEN_CANDIDATES.map((candidate) => {
      const profile = candidate.profile as unknown as Record<string, unknown>;
      return {
        candidateId: candidate.id,
        changedKeys: Object.keys(baseline)
          .filter((key) => profile[key] !== baseline[key])
          .sort(),
      };
    }),
    [
      {
        candidateId: "offset0-scouted-shield-break-v1",
        changedKeys: ["scoutingWeight", "upgradeRoundOffset"],
      },
      {
        candidateId: "offset0-safe-tier6-v1",
        changedKeys: [
          "safeTierSixUpgradeAcceleration",
          "upgradeRoundOffset",
        ],
      },
      {
        candidateId: "offset0-tier6-refresh-v1",
        changedKeys: ["tierSixRefreshBonus", "upgradeRoundOffset"],
      },
    ],
  );
});

test("authoritative training result schema exposes aggregate audit only", () => {
  const resultSchema = Object.freeze({
    registrationId: true,
    requestedExpectedProtocolHash: true,
    protocolHash: true,
    protocolHashAfter: true,
    protocolStable: true,
    contentVersion: true,
    contentSnapshotSha256: true,
    contentSnapshotSha256After: true,
    contentSnapshotStable: true,
    policyVersion: true,
    evaluatorHash: true,
    evaluatorHashAfter: true,
    evaluatorStable: true,
    strategyProfileHash: true,
    strategyProfileHashAfter: true,
    strategyProfilesStable: true,
    candidateProfileBindingsStable: true,
    baseline: true,
    candidateProfileHashes: true,
    candidates: true,
    selected: true,
  } satisfies Record<keyof AiRegisteredPolicyTrainingScreenResult, true>);
  const summarySchema = Object.freeze({
    value: true,
    contentSnapshotSha256: true,
    contentSnapshotSha256After: true,
    contentSnapshotStable: true,
    evaluatorHash: true,
    evaluatorHashAfter: true,
    evaluatorStable: true,
    strategyProfileHash: true,
    strategyProfileHashAfter: true,
    strategyProfilesStable: true,
    scheduledGames: true,
    completedGames: true,
    drawnGames: true,
    truncatedGames: true,
    averagePlacement: true,
    topFourRate: true,
    winRate: true,
    comparisonToIncumbent: true,
    conservativeComparisonToIncumbent: true,
    conservativeTopFourComparisonToIncumbent: true,
    conservativeWinRateComparisonToIncumbent: true,
    trainingScore: true,
  } satisfies Record<keyof AiRegisteredTrainingVariantSummary, true>);
  const candidateSchema = Object.freeze({
    candidateId: true,
    profile: true,
    expectedStrategyProfileHash: true,
    profileBindingStable: true,
    summary: true,
    qualified: true,
    qualificationReasons: true,
  } satisfies Record<
    keyof AiRegisteredPolicyTrainingScreenResult["candidates"][number],
    true
  >);
  const candidateHashSchema = Object.freeze({
    candidateId: true,
    strategyProfileHash: true,
  } satisfies Record<
    keyof AiRegisteredPolicyTrainingScreenResult["candidateProfileHashes"][number],
    true
  >);

  for (const schema of [
    resultSchema,
    summarySchema,
    candidateSchema,
    candidateHashSchema,
  ]) {
    assert.equal("games" in schema, false);
    assert.equal("raw" in schema, false);
    assert.equal("rawGames" in schema, false);
    assert.equal("rawResults" in schema, false);
  }
});

test("registered training screen preflight rejects drift before its first game", () => {
  const expectedProtocolHash =
    computeAiPolicyTrainingScreenProtocolHash();
  const retired301ProtocolHash =
    "85fd1ae26ddbeb26c6f5498c757012a3d53977ba56903b5fa80ad3fedc055209";
  let progressCalls = 0;
  assert.throws(
    () =>
      runAiPolicyTrainingScreen({
        seeds: 64,
        startSeed: 30_100_001,
        maxRounds: 100,
        onProgress: () => {
          progressCalls += 1;
        },
      }),
    /seed ledger rejected access.*aborted-unobserved/,
  );
  assert.equal(progressCalls, 0);
  assert.throws(
    () =>
      runAiPolicyTrainingScreen({
        seeds: 64,
        startSeed: 30_300_001,
        maxRounds: 1,
        onProgress: () => {
          progressCalls += 1;
        },
      }),
    /preflight failed before games.*maxRounds/,
  );
  assert.equal(progressCalls, 0);
  assert.throws(
    () =>
      runAiPolicyTrainingScreen({
        seeds: 64,
        startSeed: 30_300_001,
        maxRounds: 100,
      }),
    /preflight failed before games.*expectedProtocolHash/,
  );
  assert.throws(
    () =>
      runAiPolicyTrainingScreen({
        seeds: 64,
        startSeed: 30_300_001,
        maxRounds: 100,
        expectedProtocolHash: retired301ProtocolHash,
      }),
    /preflight failed before games.*does not match/,
  );
  assert.throws(
    () =>
      runAiPolicyTrainingScreen({
        seeds: 64,
        startSeed: 30_300_001,
        maxRounds: 100,
        expectedProtocolHash,
        onProgress: () => {
          progressCalls += 1;
        },
      }),
    /preflight failed before games.*do not accept external progress callbacks/,
  );
  assert.equal(progressCalls, 0);

  const nonTargetDrift = {
    ...getAiStrategyProfile("player-6"),
    maxRefreshes: getAiStrategyProfile("player-6").maxRefreshes + 1,
  };
  withAiStrategyProfileOverrides(
    new Map([["player-6", nonTargetDrift]]),
    () => {
      assert.throws(
        () =>
          runAiPolicyTrainingScreen({
            seeds: 64,
            startSeed: 30_300_001,
            maxRounds: 100,
            expectedProtocolHash,
          }),
        /preflight failed before games.*strategy profile hash/,
      );
    },
  );
  assert.equal(progressCalls, 0);

  const targetDrift = {
    ...getAiStrategyProfile("player-5"),
    scoutingWeight: 0.46,
  };
  withAiStrategyProfileOverrides(
    new Map([["player-5", targetDrift]]),
    () => {
      assert.throws(
        () =>
          runAiPolicyTrainingScreen({
            seeds: 64,
            startSeed: 30_300_001,
            maxRounds: 100,
            expectedProtocolHash,
          }),
        /preflight failed before games.*baseline profile bytes/,
      );
    },
  );
  assert.equal(progressCalls, 0);
});

test("protected training CLI parser accepts only the hash handshake", () => {
  const hash = computeAiPolicyTrainingScreenProtocolHash();
  const parsed = parseAiPolicyTrainingScreenCliArguments([
    "--training-screen",
    "--expected-protocol-hash",
    hash,
  ]);
  assert.deepEqual(parsed, { expectedProtocolHash: hash });
  assert.equal(Object.isFrozen(parsed), true);
  for (const invalid of [
    [],
    ["--training-screen"],
    ["--training-screen", "--training-screen", "--expected-protocol-hash", hash],
    ["--training-screen", "--expected-protocol-hash"],
    ["--training-screen", "--expected-protocol-hash", hash, "extra"],
    ["--training-screen", `--expected-protocol-hash=${hash}`],
    ["--training-screen=true", "--expected-protocol-hash", hash],
    ["--training-screen", "--expected-protocol-hash", hash, "--seeds", "64"],
    [
      "--training-screen",
      "--expected-protocol-hash",
      hash,
      "--expected-protocol-hash",
      hash,
    ],
    ["--training-screen", "--expected-protocol-hash", hash.toUpperCase()],
  ]) {
    assert.throws(() => parseAiPolicyTrainingScreenCliArguments(invalid));
  }
});

test("training screen qualification and selection use raw registered evidence", () => {
  type CandidateEvidence =
    AiPolicyTrainingScreenEvidence["candidates"][number];
  type CandidateId = CandidateEvidence["candidateId"];
  const candidate = (
    candidateId: CandidateId,
    placementUpper = -0.05,
    winLower = 0.02,
    topFourLower = -0.01,
  ): CandidateEvidence => ({
    candidateId,
    scheduledGames: 512,
    drawnGames: 0,
    truncatedGames: 0,
    placement: {
      pairedGames: 512,
      seedClusters: 64,
      meanPlacementDelta: -0.1,
      confidence95: { lower: -0.2, upper: placementUpper },
    },
    topFour: {
      pairedGames: 512,
      seedClusters: 64,
      meanRateDelta: 0.03,
      confidence95: { lower: topFourLower, upper: 0.08 },
    },
    win: {
      pairedGames: 512,
      seedClusters: 64,
      meanRateDelta: 0.04,
      confidence95: { lower: winLower, upper: 0.08 },
    },
    provenanceStable: true,
  });
  const evidence = (
    candidates: readonly CandidateEvidence[],
  ): AiPolicyTrainingScreenEvidence => ({
    registrationId: AI_POLICY_TRAINING_SCREEN_REGISTRATION_ID,
    seeds: 64,
    startSeed: 30_300_001,
    maxRounds: 100,
    rotationsPerSeed: 8,
    scheduledGames: 512,
    minimumPlacementImprovement: 0.1,
    topFourNoninferiorityGuard: 0.01,
    winRateNoninferiorityGuard: 0.02,
    baselineScheduledGames: 512,
    baselineDrawnGames: 0,
    baselineTruncatedGames: 0,
    provenanceStable: true,
    candidates,
  });
  const ids = AI_POLICY_TRAINING_SCREEN_REGISTRATION.candidateIds;
  const allAtBoundary = evidence(ids.map((id) => candidate(id)));
  assert.deepEqual(
    evaluateAiPolicyTrainingCandidateQualification(
      allAtBoundary.candidates[0]!,
      allAtBoundary,
    ),
    { qualified: true, reasons: [] },
  );

  assert.equal(
    selectAiPolicyTrainingCandidate(
      evidence([
        candidate(ids[0], -0.03, 0.08, 0.08),
        candidate(ids[1], -0.08, 0.02, -0.01),
        candidate(ids[2], -0.05, 0.08, 0.08),
      ]),
    ),
    ids[1],
    "placement CI upper bound ranks first",
  );
  assert.equal(
    selectAiPolicyTrainingCandidate(
      evidence([
        candidate(ids[0], -0.05, 0.03, 0.08),
        candidate(ids[1], -0.05, 0.04, -0.01),
        candidate(ids[2], -0.05, 0.02, 0.08),
      ]),
    ),
    ids[1],
    "win CI lower bound breaks a placement tie",
  );
  assert.equal(
    selectAiPolicyTrainingCandidate(
      evidence([
        candidate(ids[0], -0.05, 0.02, 0),
        candidate(ids[1], -0.05, 0.02, 0.01),
        candidate(ids[2], -0.05, 0.02, 0.005),
      ]),
    ),
    ids[1],
    "top-four CI lower bound breaks the next tie",
  );
  assert.equal(
    selectAiPolicyTrainingCandidate(
      evidence([...ids].reverse().map((id) => candidate(id))),
    ),
    [...ids].sort()[0],
    "candidate id provides an order-independent lexical final tie-break",
  );

  const rejectedCandidate = {
    ...candidate(ids[0]),
    truncatedGames: 1,
    win: {
      ...candidate(ids[0]).win,
      confidence95: { lower: -0.020_001, upper: 0.08 },
    },
  };
  const rejectedEvidence = evidence([
    rejectedCandidate,
    candidate(ids[1]),
    candidate(ids[2]),
  ]);
  const rejected = evaluateAiPolicyTrainingCandidateQualification(
    rejectedCandidate,
    rejectedEvidence,
  );
  assert.equal(rejected.qualified, false);
  assert.ok(rejected.reasons.some((reason) => reason.includes("truncated")));
  assert.ok(
    rejected.reasons.some((reason) => reason.includes("win CI lower bound")),
  );
  assert.equal(
    selectAiPolicyTrainingCandidate({ ...allAtBoundary, seeds: 65 }),
    null,
  );
  assert.equal(
    selectAiPolicyTrainingCandidate({
      ...allAtBoundary,
      candidates: allAtBoundary.candidates.slice(0, 2),
    }),
    null,
  );
});

test("diagnostic training screen snapshots inputs and audits all four arms", () => {
  const progress: Array<[string, string | null, number, number]> = [];
  let mutatedOriginalOptions = false;
  const options: AiPolicyTrainingScreenOptions = {
    seeds: 1,
    startSeed: 31_100_001,
    maxRounds: 1,
  };
  options.onProgress = ({
    arm,
    candidateId,
    processedGames,
    scheduledGames,
  }) => {
    if (!mutatedOriginalOptions) {
      mutatedOriginalOptions = true;
      options.seeds = AI_POLICY_TRAINING_SCREEN_REGISTRATION.seeds;
      options.startSeed = AI_POLICY_TRAINING_SCREEN_REGISTRATION.startSeed;
      options.maxRounds = AI_POLICY_TRAINING_SCREEN_REGISTRATION.maxRounds;
      options.onProgress = undefined;
    }
    progress.push([arm, candidateId, processedGames, scheduledGames]);
  };

  const result = runAiPolicyTrainingScreen(options);

  assert.equal(result.method, "fixed-candidate-training-screen-v1");
  assert.equal(result.registrationMatched, false);
  assert.equal(result.requestedExpectedProtocolHash, null);
  assert.equal(result.selected, null);
  assert.equal(result.config.seeds, 1);
  assert.equal(result.config.startSeed, 31_100_001);
  assert.equal(result.config.maxRounds, 1);
  assert.equal(result.config.scheduledGames, 8);
  assert.equal(result.baseline.scheduledGames, 8);
  assert.equal(result.candidates.length, 3);
  assert.equal(result.candidateProfileBindingsStable, true);
  assert.equal(result.protocolStable, true);
  assert.equal(result.searchEvaluatorStable, true);
  assert.equal(result.contentSnapshotStable, true);
  assert.equal(result.strategyProfilesStable, true);
  assert.equal(mutatedOriginalOptions, true);
  assert.match(result.protocolHash, /^[a-f0-9]{64}$/);
  assert.deepEqual(
    result.candidates.map((candidateResult) => candidateResult.profile),
    AI_POLICY_TRAINING_SCREEN_CANDIDATES.map((candidate) => candidate.profile),
  );
  assert.equal(
    result.candidateProfileHashes.every(({ strategyProfileHash }) =>
      /^[a-f0-9]{64}$/.test(strategyProfileHash),
    ),
    true,
  );
  for (const summary of [
    result.baseline,
    ...result.candidates.map((candidateResult) => candidateResult.summary),
  ]) {
    assert.equal(summary.scheduledGames, 8);
    assert.equal(
      summary.completedGames + summary.drawnGames + summary.truncatedGames,
      8,
    );
    assert.equal("averagePlacement" in summary, true);
    assert.equal("topFourRate" in summary, true);
    assert.equal("winRate" in summary, true);
    assert.equal("meanPlacementDelta" in summary.comparisonToIncumbent, true);
    assert.equal("confidence95" in summary.comparisonToIncumbent, true);
  }
  assert.equal(
    result.candidates.every(
      (candidateResult) =>
        candidateResult.profileBindingStable &&
        !candidateResult.qualified &&
        candidateResult.qualificationReasons.some((reason) =>
          reason.includes("fixed registration"),
        ),
    ),
    true,
  );
  assert.deepEqual(progress[0], ["baseline", null, 1, 8]);
  assert.deepEqual(progress.at(-1), [
    "candidate",
    "offset0-tier6-refresh-v1",
    8,
    8,
  ]);
  assert.equal(progress.length, 32);
});

test("upgrade decisions react to health, board pressure, and strategy", () => {
  assert.equal(
    shouldAiUpgrade({
      profile: getAiStrategyProfile("player-1"),
      round: 6,
      tavernTier: 3,
      health: 35,
      armor: 5,
      gold: 7,
      upgradeCost: 6,
      boardSize: 6,
      bestShopScore: 8,
      weakestBoardScore: 10,
    }),
    true,
    "a healthy stable board should take its normal upgrade",
  );

  assert.equal(
    shouldAiUpgrade({
      profile: getAiStrategyProfile("player-3"),
      round: 7,
      tavernTier: 3,
      health: 12,
      armor: 0,
      gold: 8,
      upgradeCost: 8,
      boardSize: 3,
      bestShopScore: 16,
      weakestBoardScore: 4,
    }),
    false,
    "the tempo profile should fill a weak board instead of spending all gold",
  );

  assert.equal(
    shouldAiUpgrade({
      profile: getAiStrategyProfile("player-5"),
      round: 5,
      tavernTier: 3,
      health: 30,
      armor: 0,
      gold: 8,
      upgradeCost: 8,
      boardSize: 5,
      bestShopScore: 5,
      weakestBoardScore: 12,
    }),
    true,
    "the power-level profile should advance early when it is safe",
  );

  assert.equal(
    shouldAiUpgrade({
      profile: getAiStrategyProfile("player-1"),
      round: 6,
      tavernTier: 3,
      health: 12,
      armor: 0,
      gold: 8,
      upgradeCost: 8,
      boardSize: 6,
      bestShopScore: 5,
      weakestBoardScore: 12,
      bestAffordableSpellScore: 10,
    }),
    false,
    "a low-health AI should spend on a strong affordable spell instead",
  );

  assert.equal(
    shouldAiUpgrade({
      profile: getAiStrategyProfile("player-1"),
      round: 6,
      tavernTier: 3,
      health: 14,
      armor: 0,
      gold: 7,
      upgradeCost: 7,
      boardSize: 6,
      bestShopScore: 5,
      weakestBoardScore: 6,
    }),
    false,
    "a pressured AI with a weak link should preserve roll-and-buy Gold",
  );

  assert.equal(
    shouldAiUpgrade({
      profile: getAiStrategyProfile("player-1"),
      round: 6,
      tavernTier: 3,
      health: 14,
      armor: 0,
      gold: 7,
      upgradeCost: 7,
      boardSize: 6,
      bestShopScore: 5,
      weakestBoardScore: 18,
    }),
    true,
    "low Health alone should not stop a genuinely strong board from leveling",
  );

});

test("Norgannon lets a healthy AI schedule the Tier 7 upgrade", () => {
  const context = {
    profile: getAiStrategyProfile("player-1"),
    round: 12,
    tavernTier: 6 as const,
    health: 35,
    armor: 10,
    gold: 10,
    upgradeCost: 10,
    boardSize: 7,
    bestShopScore: 10,
    weakestBoardScore: 20,
  };
  assert.equal(shouldAiUpgrade(context), false);
  assert.equal(
    shouldAiUpgrade({ ...context, maximumTavernTier: 7 }),
    true,
  );
});

test("fixed tier-six experiments are inert by default and obey every boundary", () => {
  const offsetZero = {
    ...getAiStrategyProfile("player-5"),
    upgradeRoundOffset: 0,
  };
  const safeTierSix = {
    ...offsetZero,
    safeTierSixUpgradeAcceleration: 1,
  };
  const safeContext = {
    round: 10,
    tavernTier: 5 as const,
    health: 24,
    armor: 0,
    gold: 10,
    upgradeCost: 7,
    boardSize: 7,
    bestShopScore: 16.49,
    weakestBoardScore: 14,
    bestAffordableSpellScore: 7.99,
  };

  assert.equal(
    shouldAiUpgrade({ profile: offsetZero, ...safeContext }),
    false,
    "the default-zero switch preserves the offset-zero tier-six schedule",
  );
  assert.equal(
    shouldAiUpgrade({ profile: safeTierSix, ...safeContext }),
    true,
    "the candidate advances tier six by exactly one round in its safe window",
  );
  for (const unsafeContext of [
    { ...safeContext, health: 23 },
    { ...safeContext, boardSize: 6 },
    { ...safeContext, gold: 9 },
    { ...safeContext, weakestBoardScore: 13.99 },
    { ...safeContext, bestShopScore: 16.5 },
    { ...safeContext, bestAffordableSpellScore: 8 },
  ]) {
    assert.equal(
      shouldAiUpgrade({ profile: safeTierSix, ...unsafeContext }),
      false,
    );
  }
  assert.equal(
    shouldAiUpgrade({
      profile: offsetZero,
      ...safeContext,
      round: 11,
    }),
    true,
    "the experiment does not delay the ordinary offset-zero schedule",
  );

  const tierSixRefresh = {
    ...offsetZero,
    tierSixRefreshBonus: 1,
  };
  assert.equal(aiRefreshLimit(offsetZero, 6, 7, 14), 2);
  assert.equal(aiRefreshLimit(tierSixRefresh, 6, 7, 14), 3);
  assert.equal(aiRefreshLimit(tierSixRefresh, 5, 7, 14), 2);
  assert.equal(aiRefreshLimit(tierSixRefresh, 6, 6, 14), 2);
  assert.equal(aiRefreshLimit(offsetZero, 6, 7, 13), 3);
  assert.equal(
    aiRefreshLimit(tierSixRefresh, 6, 7, 13),
    3,
    "low-health refresh behavior remains unchanged below the candidate floor",
  );
});

test("tribe identity is a soft preference and raw strength can override it", () => {
  const state = createGame(2_024);
  const player = playerById(state, "player-2");
  const template = player.shop[0];
  assert.ok(template);

  player.board = [
    definitionMinion(template, "BG_TTN_401", "mech-host-a"),
    definitionMinion(template, "BG_TTN_401", "mech-host-b"),
  ];

  const preferred = definitionMinion(
    template,
    "BG34_523",
    "preferred-mech",
    {
      attack: 8,
      health: 8,
      tribe: "mech",
      tribes: ["mech"],
      taunt: false,
      divineShield: false,
      reborn: false,
      poisonous: false,
      venomous: false,
      windfury: false,
      cleave: false,
    },
  );
  const offTheme = {
    ...preferred,
    instanceId: "off-theme-beast",
    tribe: "beast" as const,
    tribes: ["beast" as const],
  };
  assert.ok(
    scoreMinionForAi(player, preferred) >
      scoreMinionForAi(player, offTheme),
  );

  const overwhelmingOffTheme = {
    ...offTheme,
    instanceId: "overwhelming-beast",
    attack: 30,
    health: 30,
  };
  assert.ok(
    scoreMinionForAi(player, overwhelmingOffTheme) >
      scoreMinionForAi(player, preferred),
    "a large immediate upgrade must beat the preferred tribe",
  );
});

test("the triple profile values a pair and values its third copy even more", () => {
  const state = createGame(4_004);
  const player = playerById(state, "player-4");
  const template = player.shop[0];
  assert.ok(template);
  const candidate = definitionMinion(
    template,
    "BG28_300",
    "third-copy-candidate",
  );

  player.board = [];
  const noCopyScore = scoreMinionForAi(player, candidate);
  player.board = [
    definitionMinion(template, "BG28_300", "owned-copy-a"),
  ];
  const pairScore = scoreMinionForAi(player, candidate);
  player.board.push(
    definitionMinion(template, "BG28_300", "owned-copy-b"),
  );
  const tripleScore = scoreMinionForAi(player, candidate);

  assert.ok(pairScore > noCopyScore);
  assert.ok(tripleScore > pairScore);
});

test("AI copy-progress scoring excludes the owned minion being evaluated", () => {
  const state = createGame(4_008);
  const player = playerById(state, "player-4");
  const template = player.shop[0];
  assert.ok(template);
  const plainCopy = (instanceId: string) =>
    definitionMinion(
      template,
      "dragonspawn-lieutenant",
      instanceId,
      {
        attack: 5,
        health: 5,
        tribe: "neutral",
        tribes: [],
        taunt: false,
      },
    );
  const profile = {
    ...getAiStrategyProfile(player.id),
    statWeight: 1,
    synergyWeight: 0,
    preferredTribe: null,
    preferredTribeBonus: 0,
    pairBonus: 7,
    tripleBonus: 20,
    battlecryBonus: 0,
    deathrattleBonus: 0,
    economyBonus: 0,
    magneticBonus: 0,
    highTierBonus: 0,
  };

  withAiStrategyProfileOverrides(new Map([[player.id, profile]]), () => {
    const ownedA = plainCopy("owned-copy-progress-a");
    const ownedB = plainCopy("owned-copy-progress-b");
    const shopCandidate = plainCopy("shop-copy-progress-candidate");

    player.board = [];
    const externalNoCopyScore = scoreMinionForAi(player, shopCandidate);
    player.board = [ownedA];
    assert.equal(
      scoreMinionForAi(player, ownedA),
      externalNoCopyScore,
      "an owned singleton is not already a pair with itself",
    );
    assert.equal(
      scoreMinionForAi(player, shopCandidate) - externalNoCopyScore,
      profile.pairBonus,
      "a shop candidate still completes a real pair",
    );

    player.board.push(ownedB);
    assert.equal(
      scoreMinionForAi(player, ownedA) - externalNoCopyScore,
      profile.pairBonus,
      "each member of a real owned pair retains pair value",
    );
    assert.equal(
      scoreMinionForAi(player, shopCandidate) - externalNoCopyScore,
      profile.tripleBonus,
      "a shop candidate still receives third-copy value",
    );

    player.board = [];
    player.hand = [ownedA];
    assert.equal(
      scoreMinionForAi(player, ownedA),
      externalNoCopyScore,
      "the same self-exclusion applies to a hand singleton",
    );
    player.board = [ownedB];
    assert.equal(
      scoreMinionForAi(player, ownedA) - externalNoCopyScore,
      profile.pairBonus,
      "copy progress spans board and hand without counting the subject twice",
    );
    assert.equal(
      scoreMinionForAi(player, ownedB) - externalNoCopyScore,
      profile.pairBonus,
    );

    const ordinaryGolden = {
      ...shopCandidate,
      instanceId: "ordinary-golden-copy-progress",
      golden: true,
    };
    player.board = [ownedA, ownedB];
    player.hand = [];
    assert.equal(
      scoreMinionForAi(player, ordinaryGolden),
      externalNoCopyScore,
      "an ordinary Golden candidate cannot triple again",
    );
    assert.equal(
      scoreMinionForAi(player, shopCandidate, "magneticAttachment"),
      externalNoCopyScore,
      "a card that will be fused cannot receive pair or triple value",
    );

    const surpriseA = definitionMinion(
      template,
      "BG26_175",
      "owned-surprise-a",
      { attack: 0, health: 0 },
    );
    const surpriseB = {
      ...surpriseA,
      instanceId: "owned-surprise-b",
    };
    const surpriseC = {
      ...surpriseA,
      instanceId: "owned-surprise-c",
      golden: true,
    };
    player.board = [surpriseA];
    const surpriseSingletonScore = scoreMinionForAi(player, surpriseA);
    player.board.push(surpriseB);
    assert.equal(
      scoreMinionForAi(player, surpriseA) - surpriseSingletonScore,
      profile.pairBonus,
    );
    player.board.push(surpriseC);
    assert.equal(
      scoreMinionForAi(player, surpriseA) - surpriseSingletonScore,
      profile.tripleBonus,
      "Golden Surprise remains one physical wildcard for retriples",
    );
  });
});

test("AI values Elemental of Surprise wildcard triples and Golden retriples", () => {
  const state = createGame(4_005);
  const player = playerById(state, "player-4");
  const template = player.shop[0];
  assert.ok(template);
  const surprise = definitionMinion(
    template,
    "BG26_175",
    "surprise-candidate",
  );

  const profile = {
    ...getAiStrategyProfile(player.id),
    statWeight: 0,
    synergyWeight: 0,
    preferredTribe: null,
    preferredTribeBonus: 0,
    pairBonus: 5,
    tripleBonus: 20,
    highTierBonus: 0,
  };

  withAiStrategyProfileOverrides(new Map([[player.id, profile]]), () => {
    player.board = [
      definitionMinion(template, "BGS_126", "elemental-copy-a"),
    ];
    const elementalPairScore = scoreMinionForAi(player, surprise);
    player.board.push(
      definitionMinion(template, "BGS_126", "elemental-copy-b"),
    );
    const elementalTripleScore = scoreMinionForAi(player, surprise);
    assert.equal(elementalTripleScore - elementalPairScore, 15);

    player.board = [
      definitionMinion(template, "BG26_175", "surprise-copy-a"),
    ];
    const surprisePairScore = scoreMinionForAi(player, surprise);
    player.board.push(
      definitionMinion(template, "BG26_175", "golden-surprise-copy", {
        golden: true,
      }),
    );
    const surpriseRetripleScore = scoreMinionForAi(player, surprise);
    assert.equal(surpriseRetripleScore - surprisePairScore, 15);

    player.systemEventCounters.falseIdolsActive = 1;
    player.board = [definitionMinion(template, "BGS_126", "false-idols-pair")];
    const falseIdolsTripleScore = scoreMinionForAi(player, surprise);
    player.systemEventCounters.falseIdolsActive = 0;
    const normalPairScore = scoreMinionForAi(player, surprise);
    assert.equal(
      falseIdolsTripleScore - normalPairScore,
      profile.tripleBonus - profile.pairBonus,
      "False Idols should upgrade Surprise from pair progress to immediate triple progress",
    );
  });
});

test("AI buys a Surprise triple from a full board without selling first", () => {
  const state = createGame(4_006);
  state.round = 8;
  isolateAiLobby(state, "player-4");
  const player = playerById(state, "player-4");
  const template = player.shop[0];
  assert.ok(template);
  player.alive = true;
  player.health = 30;
  player.tavernTier = 6;
  player.gold = 3;
  player.hand = [];
  player.spellShop = null;
  player.additionalSpellShop = [];
  player.board = [
    definitionMinion(template, "BGS_126", "full-pair-a"),
    definitionMinion(template, "BGS_126", "full-pair-b"),
    ...Array.from({ length: 5 }, (_, index) =>
      definitionMinion(
        template,
        "BG34_523",
        `full-board-keeper-${index}`,
        { attack: 100, health: 100, golden: true },
      ),
    ),
  ];
  player.shop = [
    definitionMinion(template, "BG26_175", "full-board-surprise", {
      attack: 0,
      health: 1,
    }),
  ];
  const keeperIds = player.board
    .filter((minion) => minion.instanceId.startsWith("full-board-keeper-"))
    .map((minion) => minion.instanceId)
    .sort();

  const after = gameReducer(state, { type: "END_TURN" });
  const recruited = playerById(after, "player-4");
  assert.deepEqual(
    recruited.board
      .filter((minion) => minion.instanceId.startsWith("full-board-keeper-"))
      .map((minion) => minion.instanceId)
      .sort(),
    keeperIds,
  );
  assert.ok(
    recruited.board.some(
      (minion) => minion.definitionId === "BGS_126" && minion.golden,
    ),
  );
  assert.ok(recruited.board.length >= 6);
});

test("AI buys the exact shop offer certified before a full-board replacement", () => {
  const state = createGame(4_007);
  state.round = 8;
  isolateAiLobby(state, "player-1");
  const player = playerById(state, "player-1");
  const template = player.shop[0];
  assert.ok(template);
  player.alive = true;
  player.health = 30;
  player.tavernTier = 6;
  player.gold = 3;
  player.hand = [];
  player.spellShop = null;
  player.additionalSpellShop = [];

  const plainMinion = (
    instanceId: string,
    attack: number,
    health: number,
    tribe: "mech" | "neutral",
  ) =>
    definitionMinion(
      template,
      "dragonspawn-lieutenant",
      instanceId,
      {
        attack,
        health,
        tribe,
        tribes: tribe === "neutral" ? [] : [tribe],
        taunt: false,
        divineShield: false,
        reborn: false,
        poisonous: false,
        venomous: false,
        windfury: false,
        cleave: false,
      },
    );

  const weakMech = definitionMinion(
    template,
    "BG20_301",
    "replacement-weak-mech",
    {
      attack: 4,
      health: 5,
      tribe: "mech",
      tribes: ["mech"],
      taunt: false,
      divineShield: false,
      reborn: false,
      poisonous: false,
      venomous: false,
      windfury: false,
      cleave: false,
      poolCopies: 1,
    },
  );
  const certifiedOffer = {
    ...plainMinion("certified-mech-offer", 5, 5, "mech"),
    poolCopies: 1,
  };
  const uncertifiedOffer = {
    ...plainMinion("uncertified-neutral-offer", 6, 5, "neutral"),
    poolCopies: 1,
  };
  player.board = [
    weakMech,
    ...Array.from({ length: 6 }, (_, index) => ({
        ...plainMinion(
          `replacement-keeper-${index}`,
          100,
          100,
          "neutral",
        ),
        // Golden ordinary minions do not combine with the non-Golden offer;
        // the fixture is about replacement certification, not triple rules.
        golden: true,
      }),
    ),
  ];
  player.shop = [certifiedOffer, uncertifiedOffer];
  player.hand = Array.from({ length: 9 }, (_, index) => ({
    ...plainMinion(
      `locked-replacement-hand-${index}`,
      1,
      1,
      "neutral",
    ),
    golden: true,
    playableFromRound: state.round + 1,
  }));
  const weakPoolBefore = state.pool[weakMech.definitionId] ?? 0;

  const profile = {
    ...getAiStrategyProfile(player.id),
    minimumUpgradeHealth: 0,
    statWeight: 1,
    synergyWeight: 2,
    preferredTribe: null,
    preferredTribeBonus: 0,
    pairBonus: 0,
    tripleBonus: 0,
    battlecryBonus: 0,
    deathrattleBonus: 0,
    economyBonus: 0,
    magneticBonus: 0,
    highTierBonus: 0,
    replacementMargin: 0.5,
    maxRefreshes: 0,
  };

  const after = withAiStrategyProfileOverrides(
    new Map([[player.id, profile]]),
    () => {
      const weakScore = scoreMinionForAi(player, weakMech);
      const certifiedScore = scoreMinionForAi(player, certifiedOffer);
      const uncertifiedScore = scoreMinionForAi(player, uncertifiedOffer);
      assert.ok(certifiedScore > uncertifiedScore);
      assert.ok(certifiedScore >= weakScore + profile.replacementMargin);
      assert.ok(uncertifiedScore < weakScore + profile.replacementMargin);

      const afterSellingWeak = {
        ...player,
        board: player.board.filter(
          (minion) => minion.instanceId !== weakMech.instanceId,
        ),
      };
      assert.ok(
        scoreMinionForAi(afterSellingWeak, certifiedOffer) <
          scoreMinionForAi(afterSellingWeak, uncertifiedOffer),
        "selling the weak Mech must flip the shop ranking",
      );
      return gameReducer(state, { type: "END_TURN" });
    },
  );

  const recruited = playerById(after, player.id);
  assert.equal(
    recruited.board.some(
      (minion) => minion.instanceId === weakMech.instanceId,
    ),
    false,
  );
  assert.ok(
    recruited.board.some(
      (minion) => minion.instanceId === certifiedOffer.instanceId,
    ),
  );
  assert.equal(
    [...recruited.board, ...recruited.hand].some(
      (card) => card.instanceId === uncertifiedOffer.instanceId,
    ),
    false,
  );
  assert.equal(recruited.board.length, 7);
  assert.equal(
    after.pool[weakMech.definitionId],
    weakPoolBefore + 1,
    "the sold minion returns its owned pool copy",
  );
  assert.equal(
    recruited.board.find(
      (minion) => minion.instanceId === certifiedOffer.instanceId,
    )?.poolCopies,
    1,
  );
  assert.equal(
    recruited.shop.find(
      (minion) => minion.instanceId === uncertifiedOffer.instanceId,
    )?.poolCopies,
    1,
  );
  assert.equal(recruited.hand.length, 9);
  assert.equal(
    recruited.hand.some((card) => card.kind === "bloodGem"),
    false,
    "buying first prevents the sell trigger from filling the last hand slot",
  );
  assert.equal(recruited.gold, 1);
});

test("candidate A alone enables the observed shielded-taunt breaker order", () => {
  const state = createGame(7_005);
  const player = playerById(state, "player-5");
  const opponent = playerById(state, state.humanPlayerId);
  const template = player.shop[0];
  assert.ok(template);
  player.board = [
    definitionMinion(template, "BG20_301", "small-shield-breaker", {
      attack: 2,
      health: 8,
      taunt: false,
      divineShield: false,
      cleave: false,
    }),
    definitionMinion(template, "BG20_301", "large-attacker", {
      attack: 12,
      health: 12,
      taunt: false,
      divineShield: false,
      cleave: false,
    }),
  ];
  opponent.board = [
    definitionMinion(template, "BG20_301", "observed-shielded-taunt", {
      attack: 6,
      health: 6,
      taunt: true,
      divineShield: true,
      cleave: false,
    }),
  ];
  const originalOrder = player.board.map((minion) => minion.instanceId);

  assert.equal(getAiStrategyProfile("player-5").scoutingWeight, 0.45);
  assert.deepEqual(planAiBoardOrder(player, opponent), [
    "large-attacker",
    "small-shield-breaker",
  ]);
  const candidateA = AI_POLICY_TRAINING_SCREEN_CANDIDATES.find(
    (candidate) => candidate.id === "offset0-scouted-shield-break-v1",
  );
  assert.ok(candidateA);
  const candidateOrder = withAiStrategyProfileOverrides(
    new Map([["player-5", { ...candidateA.profile }]]),
    () => planAiBoardOrder(player, opponent),
  );
  assert.deepEqual(candidateOrder, [
    "small-shield-breaker",
    "large-attacker",
  ]);
  assert.deepEqual(
    player.board.map((minion) => minion.instanceId),
    originalOrder,
  );
  assert.equal(getAiStrategyProfile("player-5").scoutingWeight, 0.45);
  assert.deepEqual(planAiBoardOrder(player, opponent), [
    "large-attacker",
    "small-shield-breaker",
  ]);
});

test("opponent-aware positioning protects engines from cleave without mutation", () => {
  const state = createGame(7_007);
  const player = playerById(state, "player-7");
  const opponent = playerById(state, state.humanPlayerId);
  const template = player.shop[0];
  assert.ok(template);

  player.board = [
    definitionMinion(template, "titus-rivendare", "support-engine"),
    definitionMinion(template, "BG20_301", "large-taunt", {
      attack: 12,
      health: 12,
      taunt: true,
    }),
    definitionMinion(template, "BG28_300", "deathrattle"),
    definitionMinion(template, "BG20_301", "large-attacker", {
      attack: 10,
      health: 10,
    }),
    definitionMinion(template, "BG20_301", "cleave-buffer", {
      attack: 1,
      health: 1,
    }),
  ];
  opponent.board = [
    definitionMinion(template, "cave-hydra", "enemy-cleave", {
      cleave: true,
    }),
  ];
  const originalOrder = player.board.map((minion) => minion.instanceId);

  const plannedOrder = planAiBoardOrder(player, opponent);

  assert.deepEqual(
    player.board.map((minion) => minion.instanceId),
    originalOrder,
    "the planner must not mutate the recruit state",
  );
  const tauntIndex = plannedOrder.indexOf("large-taunt");
  assert.equal(plannedOrder[tauntIndex - 1], "cleave-buffer");
  assert.ok(
    plannedOrder.indexOf("deathrattle") <
      plannedOrder.indexOf("support-engine"),
  );
  assert.notEqual(plannedOrder[tauntIndex - 1], "support-engine");
});

test("the recruit engine executes safe leveling and low-health tempo plans", () => {
  const levelingState = createGame(5_005);
  levelingState.round = 5;
  isolateAiLobby(levelingState, "player-5");
  const leveler = playerById(levelingState, "player-5");
  const levelTemplate = leveler.shop[0];
  assert.ok(levelTemplate);
  leveler.alive = true;
  leveler.health = 30;
  leveler.armor = 0;
  leveler.tavernTier = 3;
  leveler.upgradeDiscount = 0;
  leveler.board = Array.from({ length: 5 }, (_, index) =>
    definitionMinion(
      levelTemplate,
      "BG_TTN_401",
      `stable-board-${index}`,
      { attack: 20, health: 20 },
    ),
  );
  leveler.shop = [
    definitionMinion(levelTemplate, "BG28_300", "weak-shop", {
      attack: 1,
      health: 1,
    }),
  ];
  leveler.hand = [];
  leveler.spellShop = null;
  leveler.additionalSpellShop = [];
  leveler.gold = getUpgradeCost(levelingState, leveler.id);

  const afterLeveling = gameReducer(levelingState, { type: "END_TURN" });
  assert.equal(playerById(afterLeveling, "player-5").tavernTier, 4);

  const tempoState = createGame(3_003);
  tempoState.round = 7;
  isolateAiLobby(tempoState, "player-3");
  const tempoPlayer = playerById(tempoState, "player-3");
  const tempoTemplate = tempoPlayer.shop[0];
  assert.ok(tempoTemplate);
  tempoPlayer.alive = true;
  tempoPlayer.health = 12;
  tempoPlayer.armor = 0;
  tempoPlayer.tavernTier = 3;
  tempoPlayer.upgradeDiscount = 0;
  tempoPlayer.board = [
    definitionMinion(tempoTemplate, "BG20_301", "weak-board-a", {
      attack: 1,
      health: 1,
    }),
    definitionMinion(tempoTemplate, "BG20_301", "weak-board-b", {
      attack: 1,
      health: 1,
    }),
  ];
  tempoPlayer.shop = [
    definitionMinion(tempoTemplate, "BG28_300", "tempo-shop", {
      attack: 20,
      health: 20,
    }),
  ];
  tempoPlayer.hand = [];
  tempoPlayer.spellShop = null;
  tempoPlayer.additionalSpellShop = [];
  tempoPlayer.gold = getUpgradeCost(tempoState, tempoPlayer.id);

  const afterTempo = gameReducer(tempoState, { type: "END_TURN" });
  const recruitedTempoPlayer = playerById(afterTempo, "player-3");
  assert.equal(recruitedTempoPlayer.tavernTier, 3);
  assert.ok(recruitedTempoPlayer.board.length >= 3);
});

test("round-one AI never spends its only three Gold and enters combat empty", () => {
  for (let seed = 1; seed <= 32; seed += 1) {
    const afterRecruit = gameReducer(createGame(seed), {
      type: "END_TURN",
    });
    for (const player of afterRecruit.players) {
      if (player.isHuman) {
        continue;
      }
      const battle = afterRecruit.lastRoundBattles.find(
        (candidate) =>
          candidate.playerAId === player.id ||
          candidate.playerBId === player.id,
      );
      const enteredThroughHandStartOfCombat =
        battle?.events.some(
          (event) =>
            event.type === "summon" &&
            event.actorPlayerId === player.id &&
            event.summonReason === "inHandStartOfCombat",
        ) ?? false;
      assert.ok(
        player.board.length >= 1 || enteredThroughHandStartOfCombat,
        `${player.id} entered round-one combat empty for seed ${seed}`,
      );
    }
  }
});

test("health-priced spells respect the post-purchase safety floor", () => {
  const runAtHealth = (health: number): PlayerState => {
    const state = createGame(8_008 + health);
    state.round = 3;
    isolateAiLobby(state, "player-1");
    const player = playerById(state, "player-1");
    const template = player.shop[0];
    assert.ok(template);
    player.alive = true;
    player.health = health;
    player.armor = 0;
    player.gold = 0;
    player.tavernTier = 2;
    player.board = [
      definitionMinion(template, "BG20_301", `health-board-${health}`, {
        attack: 5,
        health: 5,
      }),
    ];
    player.hand = [];
    player.shop = [];
    player.spellShop = tavernSpell(
      "tavern-spell-hasty-excavation",
      `hasty-${health}`,
    );
    player.additionalSpellShop = [];
    return playerById(
      gameReducer(state, { type: "END_TURN" }),
      player.id,
    );
  };

  assert.equal(runAtHealth(9).health, 9);
  assert.equal(runAtHealth(11).health, 8);
});

test("a full hand never makes AI sell before a purchase that cannot fit", () => {
  const state = createGame(9_009);
  state.round = 7;
  isolateAiLobby(state, "player-1");
  const player = playerById(state, "player-1");
  const template = player.shop[0];
  assert.ok(template);
  player.alive = true;
  player.health = 30;
  player.gold = 3;
  player.tavernTier = 4;
  player.board = Array.from({ length: 7 }, (_, index) =>
    definitionMinion(template, "BG20_301", `full-board-${index}`, {
      attack: 2 + index,
      health: 3 + index,
    }),
  );
  const originalBoardIds = new Set(
    player.board.map((minion) => minion.instanceId),
  );
  player.hand = Array.from({ length: 10 }, (_, index) =>
    definitionMinion(template, "BG28_300", `locked-hand-${index}`, {
      attack: 1,
      health: 1,
      playableFromRound: state.round + 1,
    }),
  );
  player.shop = [
    definitionMinion(template, "BG_TTN_401", "unbuyable-upgrade", {
      attack: 50,
      health: 50,
    }),
  ];
  player.spellShop = null;
  player.additionalSpellShop = [];

  const afterRecruit = playerById(
    gameReducer(state, { type: "END_TURN" }),
    player.id,
  );

  assert.equal(afterRecruit.board.length, 7);
  assert.ok(
    afterRecruit.board.every((minion) =>
      originalBoardIds.has(minion.instanceId),
    ),
  );
  assert.equal(afterRecruit.frozen, true);
});

test("AI positioning scouts only its own previous matchup snapshot", () => {
  const state = createGame(10_010);
  isolateAiLobby(state, "player-7");
  const player = playerById(state, "player-7");
  const human = playerById(state, state.humanPlayerId);
  const template = player.shop[0];
  assert.ok(template);
  player.gold = 0;
  player.board = [
    definitionMinion(template, "BG20_301", "first-ai-board", {
      attack: 1,
      health: 10,
    }),
  ];
  player.hand = [];
  player.shop = [];
  player.spellShop = null;
  player.additionalSpellShop = [];
  human.board = [
    definitionMinion(template, "cave-hydra", "observed-cleave", {
      attack: 1,
      health: 10,
      cleave: true,
    }),
  ];

  const priorCombat = gameReducer(state, { type: "END_TURN" });
  const nextRecruit = gameReducer(priorCombat, { type: "CONTINUE" });
  assert.ok(nextRecruit.lastRoundBattles.length > 0);
  const nextPlayer = playerById(nextRecruit, "player-7");
  const nextHuman = playerById(nextRecruit, nextRecruit.humanPlayerId);
  nextPlayer.gold = 0;
  nextPlayer.hand = [];
  nextPlayer.shop = [];
  nextPlayer.spellShop = null;
  nextPlayer.additionalSpellShop = [];
  nextPlayer.board = [
    definitionMinion(template, "titus-rivendare", "scouted-support"),
    definitionMinion(template, "BG20_301", "scouted-taunt", {
      attack: 12,
      health: 12,
      taunt: true,
    }),
    definitionMinion(template, "BG28_300", "scouted-deathrattle"),
    definitionMinion(template, "BG20_301", "scouted-attacker", {
      attack: 10,
      health: 10,
    }),
    definitionMinion(template, "BG20_301", "scouted-buffer", {
      attack: 1,
      health: 1,
    }),
  ];
  nextHuman.board = [
    definitionMinion(template, "BG20_301", "current-hidden-board", {
      attack: 0,
      health: 100,
      cleave: false,
    }),
  ];

  const nextCombat = gameReducer(nextRecruit, { type: "END_TURN" });
  const matchup = nextCombat.lastRoundBattles.find(
    (battle) =>
      battle.playerAId === nextPlayer.id ||
      battle.playerBId === nextPlayer.id,
  );
  assert.ok(matchup);
  const plannedOrder = matchup.initialBoards[nextPlayer.id].map(
    (minion) => minion.instanceId,
  );
  const tauntIndex = plannedOrder.indexOf("scouted-taunt");
  assert.equal(plannedOrder[tauntIndex - 1], "scouted-buffer");
});


test("archived seven-seat development bounds and provenance can be checked without replaying a consumed seed",()=>{
  const prefix=fileURLToPath(new URL("../docs/ai-late-game-research/2026-12-24-three-gold-stop-v7",import.meta.url));
  const [patch,manifest,report]=[prefix+".patch.json",prefix+"-seeds.json",prefix+"-dev.json"];
  const checked=verifySevenSeatArchive(patch,manifest,report);
  assert.equal(checked.games.finished,192);assert.equal(checked.games.actualChanges,128);
  assert.equal(checked.devGatePass,false);assert.equal(checked.liveApproval,false);
  const currentPrefix=fileURLToPath(new URL("../docs/ai-late-game-research/2026-12-24-full-hand-unlock-v7",import.meta.url));
  const current=verifySevenSeatArchive(currentPrefix+".patch.json",currentPrefix+"-seeds.json",currentPrefix+"-dev.json");
  assert.equal(current.games.finished,192);assert.equal(current.games.actualChanges,0);
  assert.equal(current.devGatePass,false);assert.equal(current.liveApproval,false);
  const ballerPrefix=fileURLToPath(new URL("../docs/ai-late-game-research/2026-12-24-baller-sale-value-v7",import.meta.url));
  const baller=verifySevenSeatArchive(ballerPrefix+".patch.json",ballerPrefix+"-seeds.json",ballerPrefix+"-dev.json");
  assert.equal(baller.games.finished,192);assert.equal(baller.games.actualChanges,16);
  assert.equal(baller.devGatePass,false);assert.equal(baller.liveApproval,false);
  const dir=mkdtempSync(join(tmpdir(),"hstone-archive-verify-"));
  try{
    const broken=join(dir,"tampered.json");
    const p=JSON.parse(readFileSync(patch,"utf8"));p.patch+="modified";
    writeFileSync(broken,JSON.stringify(p));
    assert.throws(()=>verifySevenSeatArchive(broken,manifest,report),/candidate patch digest mismatch/);
    const r=JSON.parse(readFileSync(report,"utf8"));r.result.metrics.rank.upper=-9;
    writeFileSync(broken,JSON.stringify(r));
    assert.throws(()=>verifySevenSeatArchive(patch,manifest,broken),/recomputed tie-aware bounds disagree/);
    const a=JSON.parse(readFileSync(report,"utf8"));a.rows[0].substitutions[0].identicalNoChangeProven=!a.rows[0].substitutions[0].identicalNoChangeProven;
    writeFileSync(broken,JSON.stringify(a));
    assert.throws(()=>verifySevenSeatArchive(patch,manifest,broken),/Expected values to be strictly equal/);
  }finally{rmSync(dir,{recursive:true,force:true});}
});


test("baller opportunity diagnostics reproduce every consumed baseline identity without running games",()=>{
  const dir=fileURLToPath(new URL("../docs/ai-late-game-research/",import.meta.url));
  const source=join(dir,"2026-12-24-full-hand-unlock-v7-dev.json");
  for(const [name,n] of [["baller-settlement-v7",55],["baller-opportunity-v7",205],["baller-sale-value-v7",225]] as const){
    const prefix=join(dir,"2026-12-24-"+name);
    const checked=verifyConsumedBaselineReplay(source,prefix+"-posthoc.json",prefix+".patch.json");
    assert.equal(checked.verifiedSeeds,24);assert.equal(checked.verifiedPhases,850);assert.equal(checked.rows,n);
  }
  const temp=mkdtempSync(join(tmpdir(),"hstone-replay-tamper-"));
  try{
    const prefix=join(dir,"2026-12-24-baller-opportunity-v7");
    const result=JSON.parse(readFileSync(prefix+"-posthoc.json","utf8"));
    result.verified[0].digest="0".repeat(64);
    const altered=join(temp,"altered.json");writeFileSync(altered,JSON.stringify(result));
    assert.throws(()=>verifyConsumedBaselineReplay(source,altered,prefix+".patch.json"),/baseline trajectory digest or phase mismatch/);
  }finally{rmSync(temp,{recursive:true,force:true});}
});

test("Tavern conversion recovery archive recomputes coverage and rejects tampering without running retired seeds",()=>{
  const path=fileURLToPath(new URL("../docs/ai-late-game-research/2026-12-25-tavern-conversion-recovery-v1-summary.json",import.meta.url));
  const original=JSON.parse(readFileSync(path,"utf8"));
  const report=verifyTavernConversionArchive(path);
  assert.equal(report.completed,24);assert.equal(report.casts,original.summary.casts);
  const dir=mkdtempSync(join(tmpdir(),"hstone-conversion-archive-"));
  try{
    for(const file of [original.protocolFile,original.manifestFile,original.archiveFile])
      writeFileSync(join(dir,file),readFileSync(join(path,"..",file)));
    const altered=join(dir,"altered.json");
    writeFileSync(altered,JSON.stringify({...original,summary:{...original.summary,positive:original.summary.positive+1}}));
    assert.throws(()=>verifyTavernConversionArchive(altered),/recomputed summary/);
    writeFileSync(altered,JSON.stringify({...original,rawSha256:"0".repeat(64)}));
    assert.throws(()=>verifyTavernConversionArchive(altered),/raw checksum/);
  }finally{rmSync(dir,{recursive:true,force:true});}
});

test("Tavern conversion seven-seat archive rejects promotion and precisely reconciles durable journal",()=>{
  const prefix=fileURLToPath(new URL("../docs/ai-late-game-research/2026-12-25-tavern-conversion-v7",import.meta.url));
  const verified=verifySevenSeatArchive(prefix+".patch.json",prefix+"-seeds.json",prefix+"-dev.json");
  assert.equal(verified.devGatePass,false);assert.equal(verified.games.finished,192);
  assert.equal(verified.games.truncated,0);assert.equal(verified.games.actualChanges,51);
  const json=JSON.parse(readFileSync(prefix+"-dev.json","utf8"));
  const journal=gunzipSync(readFileSync(prefix+"-journal.jsonl.gz"));
  assert.equal(createHash("sha256").update(journal).digest("hex"),"921122dd7d81e0ad92035372accb4b4bd21e60f5c8482645466adbd4a58279de");
  const entries=journal.toString().trim().split("\n").map(line=>JSON.parse(line));
  assert.deepEqual(entries.map(e=>e.kind),["header",...json.schedule.flatMap(()=>["started","completed"]),"result"]);
  const {kind,...header}=entries[0];assert.equal(kind,"header");
  const {rows,result,...reportHeader}=json;assert.deepEqual(header,reportHeader);
  assert.deepEqual(entries.filter(e=>e.kind==="started").map(e=>e.seed),json.schedule);
  assert.deepEqual(entries.filter(e=>e.kind==="completed").map(e=>e.row),rows);
  assert.deepEqual(entries.at(-1).result,result);
});

test("closed held battlecry cycle archive recomputes exactly without reinitializing retired seeds",()=>{
  const root=fileURLToPath(new URL("../docs/ai-late-game-research/",import.meta.url));
  const indexName="2026-12-25-held-battlecry-cycle-v1-summary.json";
  const original=join(root,indexName);
  const report=verifyHeldBattlecryCycleArchive(original);
  assert.equal(report.completed,24);assert.equal(report.phases,868);assert.equal(report.rows,1531);
  assert.equal(report.confirmed,2);assert.equal(report.distinctWindows,2);
  assert.deepEqual(report.seats,{"player-4":1,"player-6":1});assert.equal(report.gate,false);
  const copyDir=mkdtempSync(join(tmpdir(),"held-cycle-archive-"));
  try{
    const index=JSON.parse(readFileSync(original,"utf8"));
    for(const filename of [index.protocolFile,index.manifestFile,index.archiveFile]){
      writeFileSync(join(copyDir,filename),readFileSync(join(root,filename)));
    }
    index.summary.confirmed=20;
    const copyPath=join(copyDir,indexName);writeFileSync(copyPath,JSON.stringify(index));
    assert.throws(()=>verifyHeldBattlecryCycleArchive(copyPath),/summary recompute/);
    index.summary.confirmed=2;writeFileSync(copyPath,JSON.stringify(index));
    const bytes=readFileSync(join(copyDir,index.archiveFile));bytes[bytes.length-1]^=1;writeFileSync(join(copyDir,index.archiveFile),bytes);
    assert.throws(()=>verifyHeldBattlecryCycleArchive(copyPath),/checksum/);
  } finally{rmSync(copyDir,{recursive:true,force:true});}
});

test("R132 archived seven-seat development rejects the rare Resilient-role change without replaying seeds",()=>{
  const result=verifyResilientRoleArchive("docs/ai-late-game-research/2026-12-26-resilient-role-v7",
    "5bd0ce00e91fb7054567a50f45f03b22dda59be07df35deba5cfdcffdea4e987");
  assert.equal(result.devGatePass,false);
  assert.equal(result.games.finished,256);
  assert.equal(result.games.truncated,0);
  assert.equal(result.games.actualChanges,8);
  assert.equal(result.unchangedArms,216);
  assert.equal(result.rank?.upper,0.00892857142857143);
});

test("Bonus Keyword AST inventory records uncovered routes rather than claiming semantic completeness",()=>{
  const source=readFileSync("lib/game/engine.ts","utf8");
  const pinned=JSON.parse(readFileSync("docs/card-pool-research/2026-12-26-v143-bonus-keyword-ast-audit.json","utf8"));
  const protocol=JSON.parse(readFileSync("docs/card-pool-research/2026-12-26-v143-bonus-keyword-grants-v1-protocol.json","utf8"));
  assert.equal(pinned.sourceSha256,protocol.candidateFilesSha256["lib/game/engine.ts"]);
  // Historical audit stays frozen when later rounds legitimately change the
  // engine. Recheck full equality only for its exact historical source.
  if(createHash("sha256").update(source).digest("hex")===pinned.sourceSha256)
    assert.deepEqual(auditBonusKeywordSites(source),pinned);
  const audit=auditBonusKeywordSites(`
    function activateHeroPowerMutating(target){target.divineShield=true}
    function applyMagneticSourceToHost(target,source){target.reborn ||= source.reborn}
    function resolveTriples(golden){golden.resilient=true}
    function probe(target){reconcileConditionalMinion(target);observeRecruitBonusKeywordGain(target)}
  `);
  assert.ok(audit.sites.some(s=>s.enclosing==="activateHeroPowerMutating"&&s.classification.includes("transactional")));
  assert.ok(audit.sites.some(s=>s.enclosing==="applyMagneticSourceToHost"&&s.classification.includes("existing host")));
  assert.ok(audit.sites.some(s=>s.enclosing==="resolveTriples"&&s.classification.includes("creation/copy/merge")));
  assert.match(audit.scope,/not a complete|not count sites|Do not count sites/);
});

test("Bonus Keyword receipt summary excludes ghost and player-0, counts unique windows and rejects duplicate games",()=>{
  const base:import("../lib/game/engine.ts").AiBonusKeywordGainReceipt={seat:"player-1",round:9,phase:"recruit",origin:"temple",
    targetId:"real-target",targetDefinitionId:"BG35_801",sourceId:"real-source",keyword:"taunt",temporary:true,
    originalRecipient:null,ghost:false,retentionMultiplier:null,livingBoardSize:2};
  const game={seed:102710001,phases:30,trajectorySha256:"a".repeat(64),receipts:[base,{...base,keyword:"divineShield" as const},
    {...base,seat:"player-0" as const},{...base,phase:"combat" as const,origin:"combat-enchanting",ghost:true,originalRecipient:true,retentionMultiplier:0 as const}]};
  const result=summarizeBonusKeywordGains([game]);
  assert.equal(result.allObserved,4);assert.equal(result.real.events,2);
  assert.equal(result.real.windows,1);assert.equal(result.late.events,2);
  assert.equal(result.excludedGhost,1);assert.equal(result.excludedPlayer0,1);
  assert.throws(()=>summarizeBonusKeywordGains([game,game]),/duplicate seeds/);
});

test("stage2 frozen AST inventory preserves stage1 audit and remains explicit about unreviewed combat paths",()=>{
  const source=readFileSync("lib/game/engine.ts","utf8");
  const protocol=JSON.parse(readFileSync("docs/card-pool-research/2026-12-26-v143-bonus-keyword-grants-v2-protocol.json","utf8"));
  const pinned=JSON.parse(readFileSync("docs/card-pool-research/2026-12-26-v143-bonus-keyword-ast-audit-v2.json","utf8"));
  assert.equal(pinned.sourceSha256,protocol.candidateFilesSha256["lib/game/engine.ts"]);
  if(createHash("sha256").update(source).digest("hex")===pinned.sourceSha256)
    assert.deepEqual(auditBonusKeywordSitesStage2(source),pinned);
  assert.match(pinned.stage2RouteNotes.combat,/incomplete/);
  assert.match(pinned.stage2RouteNotes.activateHeroPower,/successful native commit/);
  assert.ok(pinned.sites.some((s:{classification:string})=>s.classification.includes("stage2 observed false to true")));
});

test("stage2 ordered delta retains repeated prior events, rejects missing or new unattributed routes",()=>{
  const base:import("../lib/game/engine.ts").AiBonusKeywordGainReceipt={seat:"player-1",round:9,phase:"recruit",origin:"temple",
    targetId:"target",targetDefinitionId:"BG35_801",sourceId:"source",keyword:"taunt",temporary:true,
    originalRecipient:null,ghost:false,retentionMultiplier:null,livingBoardSize:2};
  const extra={...base,origin:"fortify",temporary:false};
  const hero={...base,transaction:"heroPower" as const};
  assert.deepEqual(addedReceipts([base,base],[extra,base,hero,base]),[extra,hero]);
  assert.throws(()=>addedReceipts([base,base],[extra,base]),/prior ordered receipt missing/);
  assert.throws(()=>addedReceipts([base],[base,{...extra,phase:"combat"}]),/unclassified additional receipt/);
  assert.throws(()=>addedReceipts([base],[base,{...extra,origin:"unverified-route"}]),/unclassified additional receipt/);
  assert.throws(()=>addedReceipts([base,{...base,keyword:"reborn"}],[{...base,keyword:"reborn"},base]),/unclassified additional receipt/);
});

test("stage3 ordered combat receipt delta preserves prior duplicates and rejects unclassified or invalid writeback evidence",()=>{
  const prior:import("../lib/game/engine.ts").AiBonusKeywordGainReceipt={seat:"player-1",round:9,phase:"combat",origin:"combat-enchanting",
    targetId:"original",targetDefinitionId:"BG35_801",sourceId:null,keyword:"divineShield",temporary:false,originalRecipient:true,
    ghost:false,retentionMultiplier:1,livingBoardSize:3};
  const rally={...prior,origin:"combat-rally-shield",sourceId:"bodyguard"};
  const matrix={...prior,origin:"combat-secret-matrix",sourceId:"matrix",retentionMultiplier:0 as const};
  const spawned={...matrix,origin:"combat-timewarp-reborn-summon",sourceId:"embalmer",keyword:"reborn" as const,originalRecipient:false};
  const ghost={...rally,ghost:true,retentionMultiplier:0 as const};
  const apple={...spawned,origin:"combat-deathtouch-apple",sourceId:"trinket"};
  assert.deepEqual(addedCombatReceipts([prior,prior],[rally,prior,matrix,spawned,prior,ghost,apple]),[rally,matrix,spawned,ghost,apple]);
  assert.throws(()=>addedCombatReceipts([prior,prior],[rally,prior]),/prior ordered receipt missing/);
  for(const invalid of [{...rally,origin:"unverified-route"},{...rally,phase:"recruit" as const},{...rally,sourceId:null},
    {...rally,ghost:true},{...rally,retentionMultiplier:2 as const},{...rally,originalRecipient:false},
    {...rally,transaction:"heroPower" as const},{...matrix,retentionMultiplier:1 as const},
    {...matrix,ghost:true},{...spawned,originalRecipient:true},{...apple,retentionMultiplier:1 as const}]){
    assert.throws(()=>addedCombatReceipts([prior],[prior,invalid]),/unclassified additional receipt/);
  }
});

test("stage4 ordered genuine threshold/targeted-Venomous delta preserves prior duplicates and enforces source and actual mirror bounds",()=>{
  const prior:import("../lib/game/engine.ts").AiBonusKeywordGainReceipt={seat:"player-1",round:9,phase:"combat",origin:"combat-enchanting",
    targetId:"original",targetDefinitionId:"BG35_814",sourceId:null,keyword:"divineShield",temporary:false,originalRecipient:true,
    ghost:false,retentionMultiplier:1,livingBoardSize:3};
  const aura={...prior,origin:"combat-initial-aura-threshold",retentionMultiplier:0 as const};
  const wide={...aura,origin:"combat-wide-attack-threshold",sourceId:"bird"};
  const perm={...prior,origin:"combat-permanent-stat-threshold",sourceId:"crasher"};
  const venom={...wide,origin:"combat-targeted-venomous",keyword:"venomous" as const,temporary:true,targetDefinitionId:"BG25_039"};
  const hero={...perm,origin:"combat-hero-all-threshold",sourceId:"hero-power-all-will-burn"};
  assert.deepEqual(addedStage4CombatReceipts([prior,prior],[aura,prior,wide,venom,prior,perm,hero]),[aura,wide,venom,perm,hero]);
  assert.throws(()=>addedStage4CombatReceipts([prior,prior],[prior,wide]),/prior ordered receipt missing/);
  for(const invalid of [{...aura,sourceId:"invented"},{...aura,originalRecipient:false},{...wide,sourceId:null},
     {...wide,retentionMultiplier:1 as const},{...perm,ghost:true},{...perm,originalRecipient:false},
     {...hero,sourceId:"wrong-hero"},{...venom,retentionMultiplier:1 as const},{...venom,phase:"recruit" as const},
     {...perm,temporary:true},{...perm,transaction:"heroPower" as const},{...perm,targetDefinitionId:"BG35_801"}]){
    assert.throws(()=>addedStage4CombatReceipts([prior],[prior,invalid]),/unclassified additional receipt/);
  }
});
