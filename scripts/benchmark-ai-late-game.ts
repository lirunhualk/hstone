import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { DEFAULT_INITIAL_HEALTH } from "../lib/game/setup.ts";
import { CURRENT_ROSTER_VERSION, LIVE_ROSTER_VERSION, minionDefinitionsForSeason, type PlayableRosterVersion } from "../lib/game/content.ts";
import { tavernSpellDefinitionsForSeason } from "../lib/game/tavern-spells.ts";
import { FROSTLAMP_SEASON_ID } from "../lib/game/frostlamp-season.ts";
import { availableParallelism } from "node:os";
import { pathToFileURL } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";

import {
  advanceHeadlessGame,
  advanceHeadlessGameWithPolicyComparison,
  createHeadlessGame,
  createHeadlessLobbyGame,
  type GameState,
} from "../lib/game/engine.ts";
import {
  AI_POLICY_VERSION,
  AI_LIVE_POLICY_GENERATION,
  AI_STRATEGY_PROFILES,
  getAiStrategyProfile,
  withAiPolicyGenerationOverrides,
  type AiPolicyGeneration,
  type AiStrategyId,
} from "../lib/game/ai.ts";
import { assertAiBenchmarkSeedAccess } from "./ai-seed-ledger.ts";
import { assessAiLateGamePromotion } from "./ai-late-game-promotion.ts";

/**
 * Mixed-lobby comparison of two shared AI policy generations. Every seed is
 * played twice with mirrored seat assignments (even seats candidate, then odd
 * seats candidate), so each player id, profile and opening deal is observed
 * under both generations. Placements are compared within the same seed and
 * player id, which cancels seat and profile effects.
 */
export const AI_LATE_GAME_BENCHMARK_METHOD =
  "mixed-lobby-mirrored-generations-v3";

export type AiLateGameMode = "neutral" | "frostlamp";
export const AI_LATE_GAME_PRODUCTION_MODE: AiLateGameMode = "frostlamp";

export function createAiLateGameBenchmarkGame(
  mode: AiLateGameMode, seed: number,
  rosterVersion: PlayableRosterVersion = mode === "frostlamp" ? LIVE_ROSTER_VERSION : CURRENT_ROSTER_VERSION,
): GameState {
  if (mode === "frostlamp") return createHeadlessLobbyGame(seed, DEFAULT_INITIAL_HEALTH, FROSTLAMP_SEASON_ID, rosterVersion);
  if (mode === "neutral" && rosterVersion === CURRENT_ROSTER_VERSION) return createHeadlessGame(seed, DEFAULT_INITIAL_HEALTH);
  throw new Error(`unknown late-game benchmark mode ${String(mode)}`);
}

export function aiLateGamePoolIdentity(
  mode: AiLateGameMode,
  rosterVersion: PlayableRosterVersion = mode === "frostlamp" ? LIVE_ROSTER_VERSION : CURRENT_ROSTER_VERSION,
) {
  if (mode === "neutral" && rosterVersion !== CURRENT_ROSTER_VERSION) throw new Error("neutral benchmark uses the pinned legacy roster");
  const season = mode === "frostlamp" ? FROSTLAMP_SEASON_ID : undefined;
  const poolHash = createHash("sha256").update(JSON.stringify({
    minions: minionDefinitionsForSeason(season, rosterVersion),
    spells: tavernSpellDefinitionsForSeason(season,rosterVersion),
  })).digest("hex");
  return { mode, season: season ?? null, rosterVersion, poolHash, initialHealth: DEFAULT_INITIAL_HEALTH };
}

function sourceIdentity() {
  const root = new URL("../lib/game/", import.meta.url);
  const files = readdirSync(root, { recursive: true, encoding: "utf8" })
    .filter((file) => /\.(ts|json)$/.test(file)).sort();
  const hash = createHash("sha256");
  for (const file of files) hash.update(file).update("\0").update(readFileSync(new URL(file, root)));
  for (const file of ["benchmark-ai-late-game.ts", "ai-late-game-promotion.ts"]) {
    hash.update(file).update("\0").update(readFileSync(new URL(file, import.meta.url)));
  }
  let revision = "unknown";
  try { revision = execFileSync("git", ["rev-parse", "HEAD"], { cwd: new URL("..", import.meta.url), encoding: "utf8" }).trim(); } catch { /* source digest is still available */ }
  return { revision, evaluatorSha256: hash.digest("hex") };
}

const PLAYER_IDS = Array.from({ length: 8 }, (_, index) => `player-${index}`);
const LATE_ROUND = 10;

export interface AiLateGameBenchmarkOptions {
  readonly seeds: number;
  readonly startSeed: number;
  readonly maxRounds: number;
  readonly candidate: AiPolicyGeneration;
  readonly baseline: AiPolicyGeneration;
  readonly workers?: number;
  readonly mode?: AiLateGameMode;
}

interface LateGameDiagnostics {
  lateTurns: number;
  unchangedLateTurns: number;
  lowTierMinions: number;
  tierFiveTurns: number;
  heldHandMinions: number;
  leftoverGold: number;
  boardStats: number;
}

export interface AiDecisionExposure {
  comparedRecruitTurns: number;
  divergentRecruitTurns: number;
  comparedTrinketOffers?: number;
  divergentTrinketOffers?: number;
}

export interface AiLateGameSeedResult {
  readonly mode: AiLateGameMode;
  readonly exposure: Readonly<Partial<Record<AiStrategyId, AiDecisionExposure>>>;
  readonly seed: number;
  readonly completedGames: number;
  readonly truncatedGames: number;
  /** placement[arrangement][playerId]; arrangement 0 runs even seats as candidate. */
  readonly placements: readonly Readonly<Record<string, number>>[];
  readonly diagnostics: Readonly<Record<"candidate" | "baseline", LateGameDiagnostics>>;
}

function emptyDiagnostics(): LateGameDiagnostics {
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

function generationFor(
  options: AiLateGameBenchmarkOptions,
  arrangement: number,
  playerIndex: number,
): AiPolicyGeneration {
  return playerIndex % 2 === arrangement ? options.candidate : options.baseline;
}

export function runAiLateGameSeed(
  options: AiLateGameBenchmarkOptions,
  seed: number,
): AiLateGameSeedResult {
  const placements: Record<string, number>[] = [];
  const diagnostics = {
    candidate: emptyDiagnostics(),
    baseline: emptyDiagnostics(),
  };
  const mode = options.mode ?? "neutral";
  const exposure: Partial<Record<AiStrategyId, AiDecisionExposure>> = {};
  let completedGames = 0;
  let truncatedGames = 0;
  for (const arrangement of [0, 1]) {
    const modes = new Map(PLAYER_IDS.map((playerId, index) =>
      [playerId, generationFor(options, arrangement, index)] as const));
    const roleOf = (playerId: string) =>
      PLAYER_IDS.indexOf(playerId) % 2 === arrangement ? "candidate" : "baseline";
    const state = (() => {
      let current: GameState = withAiPolicyGenerationOverrides(modes,
        () => createAiLateGameBenchmarkGame(mode, seed));
      const candidateSeats = new Set(PLAYER_IDS.filter((id) => roleOf(id) === "candidate"));
      const previousBoards = new Map<string, string>();
      while (current.phase !== "gameOver" && current.round <= options.maxRounds) {
        const before = current;
        current = mode === "frostlamp"
          ? advanceHeadlessGameWithPolicyComparison(current, modes, candidateSeats, options.baseline, (id, diverged, source) => {
            const profile = getAiStrategyProfile(id).id;
            const bucket = exposure[profile] ??= { comparedRecruitTurns: 0, divergentRecruitTurns: 0 };
            if(source==="trinket"){
              bucket.comparedTrinketOffers=(bucket.comparedTrinketOffers??0)+1;
              bucket.divergentTrinketOffers=(bucket.divergentTrinketOffers??0)+Number(diverged);
            }else{
              bucket.comparedRecruitTurns += 1;
              bucket.divergentRecruitTurns += Number(diverged);
            }
          })
          : withAiPolicyGenerationOverrides(modes, () => advanceHeadlessGame(current));
        if (before.phase !== "recruit") continue;
        for (const player of current.players) {
          const wasAlive = before.players.find((candidate) =>
            candidate.id === player.id)?.alive;
          if (!wasAlive) continue;
          // Board order changes every turn; only membership counts as change.
          const boardKey = player.board.map((minion) => minion.instanceId).sort().join(",");
          const previousKey = previousBoards.get(player.id);
          previousBoards.set(player.id, boardKey);
          if (before.round < LATE_ROUND) continue;
          const bucket = diagnostics[roleOf(player.id)];
          bucket.lateTurns += 1;
          if (previousKey === boardKey) bucket.unchangedLateTurns += 1;
          bucket.heldHandMinions += player.hand.filter((card) => card.kind === "minion").length;
          bucket.leftoverGold += player.gold;
          bucket.boardStats += player.board.reduce((total, minion) =>
            total + minion.attack + minion.health, 0);
          if (player.tavernTier >= 5) {
            bucket.tierFiveTurns += 1;
            bucket.lowTierMinions += player.board.filter((minion) =>
              minion.tier <= 2).length;
          }
        }
      }
      return current;
    })();
    if (state.phase === "gameOver") {
      completedGames += 1;
    } else {
      truncatedGames += 1;
    }
    const result: Record<string, number> = {};
    const alive = state.players.filter((player) => player.alive).length;
    for (const player of state.players) {
      // Truncated games give survivors their expected rank among survivors.
      result[player.id] = player.placement ?? (alive + 1) / 2;
    }
    placements.push(result);
  }
  return { seed, mode, exposure, completedGames, truncatedGames, placements, diagnostics };
}

interface PairedSummary {
  readonly samples: number;
  readonly mean: number;
  readonly confidence95: readonly [number, number];
}

function summarize(values: readonly number[]): PairedSummary {
  const samples = values.length;
  const mean = values.reduce((total, value) => total + value, 0) / Math.max(1, samples);
  const variance = samples > 1
    ? values.reduce((total, value) => total + (value - mean) ** 2, 0) / (samples - 1)
    : 0;
  const halfWidth = 1.96 * Math.sqrt(variance / Math.max(1, samples));
  return { samples, mean, confidence95: [mean - halfWidth, mean + halfWidth] };
}

/** Per-turn averages over living seats from round 10 onward. */
export interface AiLateGameSummary {
  readonly lateTurns: number;
  readonly unchangedBoardRate: number;
  /** Tier 1-2 minions kept on boards that already reached Tavern 5+. */
  readonly lowTierMinionsPerTierFiveBoard: number;
  readonly heldHandMinionsPerTurn: number;
  readonly leftoverGoldPerTurn: number;
  readonly boardStatsPerTurn: number;
}

function lateGameSummary(value: LateGameDiagnostics): AiLateGameSummary {
  const perTurn = (total: number) => total / Math.max(1, value.lateTurns);
  return {
    lateTurns: value.lateTurns,
    unchangedBoardRate: perTurn(value.unchangedLateTurns),
    lowTierMinionsPerTierFiveBoard:
      value.lowTierMinions / Math.max(1, value.tierFiveTurns),
    heldHandMinionsPerTurn: perTurn(value.heldHandMinions),
    leftoverGoldPerTurn: perTurn(value.leftoverGold),
    boardStatsPerTurn: perTurn(value.boardStats),
  };
}

export interface AiLateGameBenchmarkReport {
  readonly method: typeof AI_LATE_GAME_BENCHMARK_METHOD;
  readonly policyVersion: string;
  readonly rules: ReturnType<typeof aiLateGamePoolIdentity>;
  readonly source: ReturnType<typeof sourceIdentity>;
  readonly exposure: Readonly<Partial<Record<AiStrategyId, AiDecisionExposure>>>;
  readonly candidate: AiPolicyGeneration;
  readonly baseline: AiPolicyGeneration;
  readonly startSeed: number;
  readonly seeds: number;
  readonly games: number;
  readonly truncatedGames: number;
  /** Candidate minus baseline placement per seed (negative is better). */
  readonly placementDelta: PairedSummary;
  readonly topFourRateDelta: PairedSummary;
  readonly winRateDelta: PairedSummary;
  readonly byProfile: Readonly<Record<AiStrategyId, PairedSummary>>;
  readonly lateGame: Readonly<Record<"candidate" | "baseline", AiLateGameSummary>>;
}

export function summarizeAiLateGameBenchmark(
  options: AiLateGameBenchmarkOptions,
  results: readonly AiLateGameSeedResult[],
): AiLateGameBenchmarkReport {
  const mode = options.mode ?? "neutral";
  if (results.some((result) => result.mode !== mode)) throw new Error("cannot pool results from different rulesets");
  const exposure: Partial<Record<AiStrategyId, AiDecisionExposure>> = {};
  const placementDeltas: number[] = [];
  const topFourDeltas: number[] = [];
  const winDeltas: number[] = [];
  const profileDeltas = new Map<AiStrategyId, number[]>();
  const totals = { candidate: emptyDiagnostics(), baseline: emptyDiagnostics() };
  for (const result of results) {
    for (const profile of AI_STRATEGY_PROFILES) {
      const observed = result.exposure[profile.id];
      if (!observed) continue;
      const aggregate = exposure[profile.id] ??= { comparedRecruitTurns: 0, divergentRecruitTurns: 0 };
      aggregate.comparedRecruitTurns += observed.comparedRecruitTurns;
      aggregate.divergentRecruitTurns += observed.divergentRecruitTurns;
      if(observed.comparedTrinketOffers!==undefined){
        aggregate.comparedTrinketOffers=(aggregate.comparedTrinketOffers??0)+observed.comparedTrinketOffers;
        aggregate.divergentTrinketOffers=(aggregate.divergentTrinketOffers??0)+(observed.divergentTrinketOffers??0);
      }
    }
    let placement = 0;
    let topFour = 0;
    let wins = 0;
    for (const [arrangement, placements] of result.placements.entries()) {
      for (const [index, playerId] of PLAYER_IDS.entries()) {
        const sign = index % 2 === arrangement ? 1 : -1;
        const place = placements[playerId];
        placement += sign * place;
        topFour += sign * (place <= 4 ? 1 : 0);
        wins += sign * (place === 1 ? 1 : 0);
      }
    }
    // Eight candidate and eight baseline seat samples per seed.
    placementDeltas.push(placement / 8);
    topFourDeltas.push(topFour / 8);
    winDeltas.push(wins / 8);
    const seedProfileDeltas = new Map<AiStrategyId, number[]>();
    for (const [index, playerId] of PLAYER_IDS.entries()) {
      const candidateArrangement = index % 2;
      const delta = result.placements[candidateArrangement][playerId] -
        result.placements[1 - candidateArrangement][playerId];
      const profile = getAiStrategyProfile(playerId).id;
      seedProfileDeltas.set(profile, [...(seedProfileDeltas.get(profile) ?? []), delta]);
    }
    // Balanced has two seats (player-0 and player-1); their results from the
    // same lobby seed are correlated. Every profile gets one observation per seed.
    for (const [profile, deltas] of seedProfileDeltas) {
      const seedMean = deltas.reduce((sum, delta) => sum + delta, 0) / deltas.length;
      profileDeltas.set(profile, [...(profileDeltas.get(profile) ?? []), seedMean]);
    }
    for (const role of ["candidate", "baseline"] as const) {
      for (const key of Object.keys(totals[role]) as (keyof LateGameDiagnostics)[]) {
        totals[role][key] += result.diagnostics[role][key];
      }
    }
  }
  const lateGame = {
    candidate: lateGameSummary(totals.candidate),
    baseline: lateGameSummary(totals.baseline),
  };
  return {
    method: AI_LATE_GAME_BENCHMARK_METHOD,
    policyVersion: AI_POLICY_VERSION,
    rules: aiLateGamePoolIdentity(mode),
    source: sourceIdentity(),
    exposure,
    candidate: options.candidate,
    baseline: options.baseline,
    startSeed: options.startSeed,
    seeds: options.seeds,
    games: results.reduce((total, result) =>
      total + result.completedGames + result.truncatedGames, 0),
    truncatedGames: results.reduce((total, result) => total + result.truncatedGames, 0),
    placementDelta: summarize(placementDeltas),
    topFourRateDelta: summarize(topFourDeltas),
    winRateDelta: summarize(winDeltas),
    byProfile: Object.fromEntries(AI_STRATEGY_PROFILES.map((profile) =>
      [profile.id, summarize(profileDeltas.get(profile.id) ?? [])])) as
      Record<AiStrategyId, PairedSummary>,
    lateGame,
  };
}

function validateOptions(options: AiLateGameBenchmarkOptions): void {
  for (const [label, value] of [
    ["seeds", options.seeds],
    ["startSeed", options.startSeed],
    ["maxRounds", options.maxRounds],
  ] as const) {
    if (!Number.isSafeInteger(value) || value <= 0) {
      throw new Error(`${label} must be a positive integer`);
    }
  }
  if (options.mode !== undefined && options.mode !== "neutral" && options.mode !== "frostlamp") throw new Error("unknown late-game benchmark mode");
  for (const generation of [options.candidate, options.baseline]) {
    if (generation !== "composition-v5" && generation !== "late-game-v6") {
      throw new Error(`unknown AI policy generation ${String(generation)}`);
    }
  }
  assertAiBenchmarkSeedAccess({ startSeed: options.startSeed, seeds: options.seeds });
}

export async function runAiLateGameBenchmark(
  options: AiLateGameBenchmarkOptions,
  onProgress?: (done: number, total: number) => void,
): Promise<AiLateGameBenchmarkReport> {
  validateOptions(options);
  const sourceBefore = sourceIdentity();
  const seeds = Array.from({ length: options.seeds }, (_, index) =>
    options.startSeed + index);
  const workerCount = Math.max(1, Math.min(options.workers ?? 1, seeds.length));
  const results: AiLateGameSeedResult[] = [];
  if (workerCount === 1) {
    for (const seed of seeds) {
      results.push(runAiLateGameSeed(options, seed));
      onProgress?.(results.length, seeds.length);
    }
  } else {
    let next = 0;
    await Promise.all(Array.from({ length: workerCount }, () =>
      new Promise<void>((resolve, reject) => {
        const worker = new Worker(new URL(import.meta.url), {
          workerData: { options },
          execArgv: process.execArgv,
        });
        const dispatch = () => {
          if (next >= seeds.length) {
            void worker.terminate().then(() => resolve());
            return;
          }
          worker.postMessage(seeds[next++]);
        };
        worker.on("message", (result: AiLateGameSeedResult) => {
          results.push(result);
          onProgress?.(results.length, seeds.length);
          dispatch();
        });
        worker.on("error", reject);
        worker.on("online", dispatch);
      })));
  }
  results.sort((left, right) => left.seed - right.seed);
  const report = summarizeAiLateGameBenchmark(options, results);
  if (sourceBefore.revision !== report.source.revision || sourceBefore.evaluatorSha256 !== report.source.evaluatorSha256) {
    throw new Error("benchmark source changed during evaluation");
  }
  if (results.length !== seeds.length || results.some((result, index) => result.seed !== seeds[index])) {
    throw new Error("benchmark did not return the complete unique seed schedule");
  }
  return report;
}

function parseArguments(argv: readonly string[]): AiLateGameBenchmarkOptions {
  const value = (name: string): string | undefined => {
    const index = argv.indexOf(`--${name}`);
    return index >= 0 ? argv[index + 1] : undefined;
  };
  return {
    seeds: Number(value("seeds") ?? 40),
    mode: (value("mode") ?? AI_LATE_GAME_PRODUCTION_MODE) as AiLateGameMode,
    // The v6 rollout consumed 94_000_001-94_600_040 and 95_000_001-95_000_200.
    startSeed: Number(value("start-seed") ?? 98_000_001),
    maxRounds: Number(value("max-rounds") ?? 40),
    candidate: (value("candidate") ?? "late-game-v6") as AiPolicyGeneration,
    baseline: (value("baseline") ?? "composition-v5") as AiPolicyGeneration,
    workers: Number(value("workers") ??
      Math.max(1, Math.min(8, availableParallelism() - 1))),
  };
}

if (!isMainThread && parentPort) {
  const { options } = workerData as { options: AiLateGameBenchmarkOptions };
  parentPort.on("message", (seed: number) => {
    parentPort!.postMessage(runAiLateGameSeed(options, seed));
  });
} else if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const options = parseArguments(process.argv.slice(2));
  const report = await runAiLateGameBenchmark(options, (done, total) => {
    if (done % 10 === 0 || done === total) {
      process.stderr.write(`late-game benchmark: ${done}/${total} seeds\n`);
    }
  });
  const promotionGate = assessAiLateGamePromotion(report, AI_LIVE_POLICY_GENERATION);
  process.stdout.write(`${JSON.stringify({ ...report, promotionGate }, null, 2)}\n`);
  if (process.argv.includes("--require-promotion") && !promotionGate.passed) {
    process.exitCode = 1;
  }
}
