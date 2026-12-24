import assert from "node:assert/strict";
import test from "node:test";
import {runSevenSeatSeed} from "../scripts/benchmark-ai-seven-seat.ts";
import {AI_LIVE_POLICY_GENERATION,getAiPolicyGeneration} from "../lib/game/ai.ts";
import {summarizeDeployment} from "../scripts/ai-tie-rank-bounds.ts";

test("real eight-arm same-generation placebo proves complete per-phase identity for all seven opponent seats",()=>{
  // Tiny controlled trajectory fixture only: not an outcome or strength test.
  const row=runSevenSeatSeed(0x8722,AI_LIVE_POLICY_GENERATION,undefined,4);
  assert.equal(row.baseline.status,"truncated");
  assert.equal(row.baseline.steps,4);
  assert.deepEqual(row.substitutions.map(a=>a.seat),[1,2,3,4,5,6,7]);
  for(const arm of row.substitutions){
    assert.equal(arm.status,"truncated");
    assert.equal(arm.trajectorySha256,row.baseline.trajectorySha256);
    assert.equal(arm.actualChanges,0);
    assert.equal(arm.identicalNoChangeProven,true);
    assert.equal(getAiPolicyGeneration("player-"+arm.seat),AI_LIVE_POLICY_GENERATION);
  }
  const result=summarizeDeployment([row],[row.seed]);
  assert.equal(result.games.truncated,8);
  assert.equal(result.validSeeds,0);
  assert.equal(result.metrics.rank,null);
});
