import assert from "node:assert/strict";
import test from "node:test";
import {createHash} from "node:crypto";
import {verifyBalancedSeedManifest} from "../scripts/verify-balanced-seed-manifest.ts";
import {BALANCED_TRIBES,chooseBalancedInitialRows,hashedCandidateSeeds,selectBalancedTribeSeeds,summarizeTribes} from "../scripts/select-balanced-tribe-seeds.ts";
test("balanced seed selection uses unique hash spacing and refuses a protected envelope",()=>{
  const request={blockStart:123450001,blockSize:10000,salt:"control-only",candidateCount:64};
  const a=hashedCandidateSeeds(request);
  assert.deepEqual(a,hashedCandidateSeeds(request));assert.equal(new Set(a).size,64);
  assert.ok(a.every(s=>s>=request.blockStart&&s<request.blockStart+request.blockSize));
  assert.ok(a.some((s,i)=>i>0&&Math.abs(s-a[i-1])>1));
  assert.throws(()=>hashedCandidateSeeds({...request,blockStart:100390001,blockSize:24,candidateCount:4}),/ledger rejected/);
});
test("selection is deterministic, balanced, rejects duplicate seeds and impossible coverage",()=>{
  const rows=Array.from({length:12},(_,i)=>({seed:i+1,activeTribes:i%2===0?BALANCED_TRIBES.slice(0,5):BALANCED_TRIBES.slice(5)}));
  const result=chooseBalancedInitialRows(rows,6);
  assert.deepEqual(result,chooseBalancedInitialRows(rows,6));
  assert.deepEqual(summarizeTribes(result).marginalRange,[3,3]);
  assert.throws(()=>chooseBalancedInitialRows([...rows,rows[0]],6),/duplicate/);
  assert.throws(()=>chooseBalancedInitialRows(rows.filter((_,i)=>i%2===0),6),/balance/);
});
test("actual initialized-only Frostlamp sample balances every public tribe and never plays games",()=>{
  const result=selectBalancedTribeSeeds({blockStart:123470001,blockSize:10000,salt:"fixed-test-only",candidateCount:64,selectCount:12});
  assert.equal(result.playedGames,0);assert.equal(result.onlyInitialPublicTribes,true);assert.equal(result.selected.length,12);
  assert.ok(Object.values(result.selectedSummary.marginal).every(n=>Math.abs(n-6)<=1));
  assert.ok(result.selected.every(r=>r.activeTribes.length===5));
});

test("locked manifest must match exact content, actual initial public seeds and the same roster",()=>{
  const request={blockStart:123490001,blockSize:10000,salt:"manifest-control",candidateCount:64,selectCount:12};
  const manifest=selectBalancedTribeSeeds(request),json=JSON.stringify(manifest),sha=(s:string)=>createHash("sha256").update(s).digest("hex");
  const verified=verifyBalancedSeedManifest(json,sha(json));
  assert.deepEqual(verified.schedule,manifest.selected.map(r=>r.seed));
  assert.throws(()=>verifyBalancedSeedManifest(json+" ",sha(json)),/SHA256/);
  const changed=structuredClone(manifest);changed.selected[0].seed=changed.selected[1].seed;
  const invalid=JSON.stringify(changed);
  assert.throws(()=>verifyBalancedSeedManifest(invalid,sha(invalid)),/reproduce/);
  const protectedBlock=structuredClone(manifest);protectedBlock.request.blockStart=100390001;
  const protectedJson=JSON.stringify(protectedBlock);
  assert.throws(()=>verifyBalancedSeedManifest(protectedJson,sha(protectedJson)),/ledger rejected/);
});

test("round 58 retires both complete diagnostic initialization envelopes",()=>{
  for(const blockStart of [100870001,100890001]){
    for(const start of [blockStart,blockStart+1999]){
      assert.throws(()=>hashedCandidateSeeds({blockStart:start,blockSize:1,salt:"retirement-control",candidateCount:1}),/ledger rejected/);
    }
    assert.throws(()=>hashedCandidateSeeds({blockStart:blockStart-1,blockSize:2,salt:"boundary-control",candidateCount:1}),/ledger rejected/);
  }
});
