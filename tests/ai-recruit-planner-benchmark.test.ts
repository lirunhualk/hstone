import assert from "node:assert/strict";
import test from "node:test";
import { assertPublicCorpusValue, eligiblePublicStart, validatePlannerPrefix, summarizeLocalPrefix, LOCAL_PREFIX_PROTOCOL } from "../scripts/diagnose-ai-local-planner-prefix-v1.ts";
import type { AiTrainingLegalAction } from "../lib/game/ai-training-environment.ts";

import {
  AI_RECRUIT_PLANNER_CONTROLLED_SEATS,
  conservativePlacementDelta,
  conservativeRateDelta,
  evaluateAiRecruitPlannerGate,
  placementBoundsFromPlacement,
  runAiRecruitPlannerBenchmark,
  summarizeAiRecruitPlannerSeedMetrics,
  type AiRecruitPlannerComparisons,
} from "../scripts/benchmark-ai-recruit-planner.ts";

test("recruit planner benchmark rejects protected seeds before progress", () => {
  let progressCalls = 0;
  for (const startSeed of [
    51_001,
    30_100_001,
    30_200_001,
    30_300_001,
    30_400_001,
    30_500_001,
  ]) {
    assert.throws(
      () =>
        runAiRecruitPlannerBenchmark({
          seeds: 1,
          startSeed,
          maxRounds: 1,
          beamWidth: 1,
          maxActions: 1,
          onProgress: () => {
            progressCalls += 1;
          },
        }),
      /AI benchmark seed ledger rejected access/,
    );
  }
  assert.equal(progressCalls, 0);
});

test("placement helpers preserve exact and truncated bounds conservatively", () => {
  const exact = placementBoundsFromPlacement(6, 3);
  const truncated = placementBoundsFromPlacement(null, 5);
  assert.deepEqual(exact, { best: 6, worst: 6, exact: true });
  assert.deepEqual(truncated, { best: 1, worst: 5, exact: false });
  assert.equal(conservativePlacementDelta(truncated, exact), -1);
  assert.equal(conservativeRateDelta(truncated, exact, "topFour"), 0);
  assert.equal(conservativeRateDelta(truncated, exact, "win"), 0);
});

test("one maxRounds=1 seed schedules one baseline and all seven deployment seats deterministically", () => {
  const progress: Array<{ kind: string; controlledSeat: number | null }> = [];
  const options = {
    seeds: 1,
    startSeed: 0x9101,
    maxRounds: 1,
    beamWidth: 1,
    maxActions: 1,
    initialHealth: 40,
  } as const;
  const first = runAiRecruitPlannerBenchmark({
    ...options,
    onProgress: (item) => progress.push({
      kind: item.kind,
      controlledSeat: item.controlledSeat,
    }),
  });
  const second = runAiRecruitPlannerBenchmark(options);

  assert.deepEqual(first, second);
  assert.equal(first.progress.scheduledRuns, 8);
  assert.equal(first.progress.processedRuns, 8);
  assert.deepEqual(progress, [
    { kind: "baseline", controlledSeat: null },
    ...AI_RECRUIT_PLANNER_CONTROLLED_SEATS.map((controlledSeat) => ({
      kind: "candidate",
      controlledSeat,
    })),
  ]);
  assert.equal(first.clusters.length, 1);
  assert.equal(first.clusters[0]?.pairs.length, 7);
  assert.deepEqual(first.runnerFailures, []);
  assert.equal(first.evaluatorStable, true);
  assert.equal(first.strategyProfiles.length, 7);
  assert.ok(first.replanActions > 0);
  assert.equal(first.boundaryViolations, 0);
  assert.equal(first.replanLimitHits, 0);
  for (const pair of first.clusters[0]?.pairs ?? []) {
    assert.deepEqual(pair.baselinePlacementBounds, {
      best: 1,
      worst: 8,
      exact: false,
    });
    assert.deepEqual(pair.candidate.placementBounds, {
      best: 1,
      worst: 8,
      exact: false,
    });
  }
});

function cleanEvidence(configuredSeeds: number, comparisons: AiRecruitPlannerComparisons) {
  return {
    configuredSeeds,
    pairedSeats: configuredSeeds * 7,
    missingPairs: 0,
    incompletePlans: 0,
    rejectedActions: 0,
    boundaryViolations: 0,
    replanLimitHits: 0,
    drawnRuns: 0,
    runnerFailures: 0,
    comparisons,
  };
}

test("gate rejects statistically insufficient evidence", () => {
  const comparisons = summarizeAiRecruitPlannerSeedMetrics([
    { seed: 1, placementDelta: -1, topFourDelta: 0, winDelta: 0 },
  ]);
  const gate = evaluateAiRecruitPlannerGate(cleanEvidence(1, comparisons));
  assert.equal(gate.accepted, false);
  assert.ok(gate.reasons.some((reason) => reason.includes("24")));
});

test("gate rejects comparison metadata that omits configured clusters", () => {
  const metrics = Array.from({ length: 24 }, (_value, index) => ({
    seed: index + 1,
    placementDelta: -1 / 7,
    topFourDelta: 0,
    winDelta: 0,
  }));
  const comparisons = summarizeAiRecruitPlannerSeedMetrics(metrics);
  const gate = evaluateAiRecruitPlannerGate({
    ...cleanEvidence(25, comparisons),
    pairedSeats: 25 * 7,
  });
  assert.equal(gate.accepted, false);
  assert.ok(
    gate.reasons.some((reason) => reason.includes("configured seed clusters")),
  );
});

test("pure clustered fixture passes the strict statistical gate and runner failures veto it", () => {
  const metrics = Array.from({ length: 24 }, (_value, index) => ({
    seed: index + 1,
    placementDelta: -1 / 7,
    topFourDelta: 0,
    winDelta: 0,
  }));
  const comparisons = summarizeAiRecruitPlannerSeedMetrics(metrics);
  assert.equal(comparisons.placement.seedClusters, 24);
  assert.ok((comparisons.placement.confidence95?.upper ?? 1) < 0);

  const evidence = cleanEvidence(24, comparisons);
  assert.deepEqual(evaluateAiRecruitPlannerGate(evidence), {
    accepted: true,
    reasons: [],
  });
  const failed = evaluateAiRecruitPlannerGate({
    ...evidence,
    runnerFailures: 1,
  });
  assert.equal(failed.accepted, false);
  assert.ok(failed.reasons.some((reason) => reason.includes("runner failures")));
});


function prefixAction(type:AiTrainingLegalAction["type"],plannerDisposition:AiTrainingLegalAction["plannerDisposition"]):AiTrainingLegalAction{
  return {token:"0:planner:0",type,plannerDisposition,source:null,target:null,boardIndex:null,choiceIndex:null,cost:null};
}
test("v117 local prefix diagnostic permits only public observation, full denominator and authentic late-game selection",()=>{
  assert.doesNotThrow(()=>assertPublicCorpusValue({own:{board:[{definitionId:"test"}]},public:{players:[{seat:1,alive:true}]}}));
  for(const field of ["seed","pool","rngState","instanceId","poolCopies","spellPool","sourceInstanceId"]){
    assert.throws(()=>assertPublicCorpusValue({own:{board:[{[field]:123}]}}),/forbidden raw engine field/);
  }
  const player={alive:true,tavernTier:4,board:Array(6).fill(null)};
  assert.equal(eligiblePublicStart(9,player),true);
  assert.equal(eligiblePublicStart(8,player),false);
  assert.equal(eligiblePublicStart(9,{...player,tavernTier:3}),false);
  assert.equal(eligiblePublicStart(9,{...player,board:[]}),false);
  assert.equal(eligiblePublicStart(9,{...player,alive:false}),false);
  const empty=summarizeLocalPrefix([]);
  assert.equal(empty.scheduledSeats,LOCAL_PREFIX_PROTOCOL.seeds*7);
  assert.equal(empty.eligibleDevelopmentGate,false);
  assert.equal(empty.formalPromotion,false);
});
test("v117 frozen planner prefix skips END_TURN, never speculates after random boundary",()=>{
  const end=prefixAction("END_TURN","terminal"),freeze=prefixAction("TOGGLE_FREEZE","deterministic"),buy=prefixAction("BUY_MINION","replan");
  assert.deepEqual(validatePlannerPrefix({termination:"endTurn",complete:true,actions:[end]}),[]);
  assert.deepEqual(validatePlannerPrefix({termination:"endTurn",complete:true,actions:[freeze,end]}),[freeze]);
  assert.deepEqual(validatePlannerPrefix({termination:"replanAfterAction",complete:false,actions:[freeze,buy]}),[freeze,buy]);
  assert.throws(()=>validatePlannerPrefix({termination:"endTurn",complete:true,actions:[buy,end]}),/invalid deterministic prefix/);
  assert.throws(()=>validatePlannerPrefix({termination:"replanAfterAction",complete:false,actions:[buy,buy]}),/invalid pre-boundary prefix/);
  assert.throws(()=>validatePlannerPrefix({termination:"searchExhausted",complete:false,actions:[freeze]}),/incomplete\/invalid/);
});
