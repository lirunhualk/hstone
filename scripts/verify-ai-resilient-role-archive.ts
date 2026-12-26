/** Reconstruct the frozen R132 seven-seat development report without running
 * the rejected candidate, re-initializing a seed, or interpreting tie slots
 * as arbitrary seat ordering. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {gunzipSync} from "node:zlib";
import {pathToFileURL} from "node:url";
import {assessTieAwareDeployment,type DeploymentSeed} from "./ai-tie-rank-bounds.ts";
import {evaluateAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
const sha=(s:Buffer|string)=>createHash("sha256").update(s).digest("hex");
const validHash=(s:unknown)=>typeof s==="string"&&/^[a-f0-9]{64}$/.test(s);
type ArchivedArm=DeploymentSeed["baseline"]&{
  steps:number;trajectorySha256:string;comparedRecruitTurns:number;comparedTrinketOffers:number;
  divergentRecruitTurns:number;divergentTrinketOffers:number;
};
type ArchivedSeed={seed:number;baseline:ArchivedArm;substitutions:Array<ArchivedArm&{seat:number;identicalNoChangeProven:boolean}>};
function validateArm(a:ArchivedArm){
  for(const n of [a.steps,a.actualChanges,a.comparedRecruitTurns,a.comparedTrinketOffers,a.divergentRecruitTurns,a.divergentTrinketOffers]){
    assert.ok(Number.isSafeInteger(n)&&n>=0);
  }
  assert.ok(validHash(a.trajectorySha256));
  assert.ok(a.divergentRecruitTurns<=a.comparedRecruitTurns&&a.divergentTrinketOffers<=a.comparedTrinketOffers);
  assert.equal(a.actualChanges,a.divergentRecruitTurns+a.divergentTrinketOffers);
}
export function verifyResilientRoleArchive(base:string,rawSha256:string){
  const protocol=JSON.parse(readFileSync(base+"-protocol.json","utf8"));
  const raw=gunzipSync(readFileSync(base+"-dev-raw.jsonl.gz"),{maxOutputLength:2*1024*1024});
  const report=JSON.parse(readFileSync(base+"-dev-report.json","utf8"));
  assert.equal(sha(raw),rawSha256);
  assert.equal(sha(protocol.patch),protocol.patchSha256);
  assert.equal(sha(protocol.runnerSource),protocol.runnerSha256);
  assert.equal(protocol.protocol,"resilient-role-v7");
  assert.equal(protocol.runnerSha256,protocol.candidateFilesSha256["scripts/run-ai-resilient-role-dev.ts"]);
  for(const [key,digest] of Object.entries(report.source)){
    const p=key.startsWith("../")?key.slice(3):"scripts/"+key.slice(2);
    assert.ok(validHash(digest));assert.equal(digest,protocol.candidateFilesSha256[p]);
  }
  const P=report.P;
  assert.deepEqual(P,{start:protocol.development.start,n:protocol.development.n,shards:protocol.development.shards,
    maxSteps:protocol.development.maxSteps,candidate:protocol.protocol,holdoutStart:protocol.holdout.start,holdoutN:protocol.holdout.n});
  assert.equal(report.rules.rosterVersion,"battlegrounds-36.0.3-247416-s15-mix-v143");
  assert.equal(report.rules.mode,"frostlamp");assert.equal(report.rules.poolHash,protocol.poolHash);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:P.start,seeds:P.n}).allowed,false);
  const schedule=Array.from({length:P.n},(_,i)=>P.start+i);
  assert.deepEqual(report.schedule,schedule);
  const entries=raw.toString("utf8").trimEnd().split("\n").map(l=>JSON.parse(l));
  const rows:ArchivedSeed[]=[];
  for(let i=0;i<P.shards;i++){
    assert.deepEqual(entries.shift(),{stage:"header",i,P,rules:report.rules,source:report.source});
    for(const seed of schedule.filter((_,j)=>j%P.shards===i)){
      assert.deepEqual(entries.shift(),{stage:"started",seed});
      const completed=entries.shift();assert.equal(completed.stage,"completed");assert.equal(completed.seed,seed);
      const row:ArchivedSeed=completed.row;assert.equal(row.seed,seed);validateArm(row.baseline);
      assert.equal(row.baseline.actualChanges,0);
      for(const arm of row.substitutions){
        validateArm(arm);
        assert.equal(arm.identicalNoChangeProven,arm.actualChanges===0&&arm.steps===row.baseline.steps&&arm.trajectorySha256===row.baseline.trajectorySha256);
        assert.ok(arm.actualChanges>0||arm.identicalNoChangeProven);
      }
      rows.push(row);
    }
  }
  assert.equal(entries.length,0);
  rows.sort((a,b)=>a.seed-b.seed);assert.deepEqual(rows,report.rows);
  const result=assessTieAwareDeployment(rows,schedule);
  assert.deepEqual(result,report.result);
  const {rank,top4,win}=result.metrics;
  const devGatePass=result.unresolvedSeeds===0&&result.games.truncated===0&&!!rank&&rank.upper<=-.05&&!!top4&&top4.lower>=0&&!!win&&win.lower>=0&&Object.values(result.bySeat).every(s=>s.actualChanges>0&&!!s.metrics.rank&&s.metrics.rank.upper<=.10);
  assert.equal(devGatePass,report.devGatePass);assert.equal(report.liveApproval,false);
  return {devGatePass,games:result.games,rank,top4,win,unchangedArms:rows.reduce((n,r)=>n+r.substitutions.filter(a=>a.identicalNoChangeProven).length,0)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [base,rawSha256]=process.argv.slice(2);
  assert.ok(base&&validHash(rawSha256),"required archive prefix and raw SHA-256");
  console.log(JSON.stringify(verifyResilientRoleArchive(base,rawSha256),null,2));
}
