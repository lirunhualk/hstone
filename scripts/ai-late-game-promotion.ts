// Pure, conservative proposal gate. Passing does not modify the live policy;
// it is necessary (not sufficient) evidence for explicit review and release.
import { AI_STRATEGY_PROFILES, type AiPolicyGeneration } from "../lib/game/ai.ts";
import { aiLateGamePoolIdentity, AI_LATE_GAME_PRODUCTION_MODE, type AiLateGameBenchmarkReport } from "./benchmark-ai-late-game.ts";

export const AI_LATE_GAME_PROMOTION_GATE = Object.freeze({
  minimumSeeds: 100,
  maxPlacementDelta: -0.05,
  maxProfilePlacementDelta: 0.10,
  maxProfilePlacementUpper95: 0.35,
  minRateLower95: -0.03,
});

export function assessAiLateGamePromotion(
  report: AiLateGameBenchmarkReport,
  expectedBaseline: AiPolicyGeneration,
): { passed: boolean; reasons: string[] } {
  const reasons: string[] = [];
  const thresholds = AI_LATE_GAME_PROMOTION_GATE;
  if (report.method !== "mixed-lobby-mirrored-generations-v3") {
    reasons.push("require seed-clustered production profile report v3");
  }
  const expectedRules = aiLateGamePoolIdentity(AI_LATE_GAME_PRODUCTION_MODE);
  if (!report.rules || Object.entries(expectedRules).some(([key, value]) =>
    report.rules[key as keyof typeof expectedRules] !== value)) {
    reasons.push("require the current production Frostlamp rules and pool identity");
  }
  if (!/^[a-f0-9]{40}$/.test(report.source?.revision ?? "") ||
      !/^[a-f0-9]{64}$/.test(report.source?.evaluatorSha256 ?? "")) {
    reasons.push("require source revision and evaluator digest");
  }
  if (report.baseline !== expectedBaseline || report.candidate === report.baseline) {
    reasons.push("candidate must be distinct and baseline must be the current policy");
  }
  if (!Number.isSafeInteger(report.seeds) ||
    report.seeds < thresholds.minimumSeeds ||
    report.games !== report.seeds * 2 || report.truncatedGames !== 0) {
    reasons.push("require at least 100 independent seeds, two complete games each");
  }
  const validSummary = (summary: AiLateGameBenchmarkReport["placementDelta"] | undefined): boolean =>
    !!summary && summary.samples === report.seeds && Number.isFinite(summary.mean) &&
    summary.confidence95.length === 2 &&
    summary.confidence95.every(Number.isFinite) &&
    summary.confidence95[0] <= summary.mean &&
    summary.mean <= summary.confidence95[1];
  const placement = report.placementDelta;
  if (!validSummary(placement) || placement.mean > thresholds.maxPlacementDelta ||
    placement.confidence95[1] >= 0) {
    reasons.push("placement must improve by at least 0.05 and upper 95% bound must be negative");
  }
  for (const [name, summary] of [
    ["top-four", report.topFourRateDelta], ["win", report.winRateDelta],
  ] as const) {
    if (!validSummary(summary) || summary.mean < 0 ||
      summary.confidence95[0] < thresholds.minRateLower95) {
      reasons.push(`${name} rate must be nonnegative with lower 95% bound >= -0.03`);
    }
  }
  for (const profile of AI_STRATEGY_PROFILES) {
    const exposure = report.exposure?.[profile.id];
    const trinketCompared=exposure?.comparedTrinketOffers??0;
    const trinketDiverged=exposure?.divergentTrinketOffers??0;
    if (!exposure || !Number.isSafeInteger(exposure.comparedRecruitTurns) ||
        !Number.isSafeInteger(exposure.divergentRecruitTurns) ||
        exposure.divergentRecruitTurns < 0 ||
        exposure.divergentRecruitTurns > exposure.comparedRecruitTurns ||
        !Number.isSafeInteger(trinketCompared)||!Number.isSafeInteger(trinketDiverged)||
        trinketDiverged<0||trinketDiverged>trinketCompared||
        exposure.divergentRecruitTurns+trinketDiverged<=0) {
      reasons.push(`${profile.id} has no demonstrated candidate transition divergence`);
    }
    const summary = report.byProfile[profile.id];
    if (!validSummary(summary) || summary.mean > thresholds.maxProfilePlacementDelta ||
      summary.confidence95[1] > thresholds.maxProfilePlacementUpper95) {
      reasons.push(`${profile.id} placement exceeds profile noninferiority limits`);
    }
  }
  return { passed: reasons.length === 0, reasons };
}
