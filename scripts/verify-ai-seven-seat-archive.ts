/** Verify an archived seven-seat development report without initializing or
 * replaying consumed seeds. This checks provenance links and recomputes result
 * bounds, not whether the archived source was executed on a particular host. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {assessTieAwareDeployment,type DeploymentSeed} from "./ai-tie-rank-bounds.ts";
import {AI_BENCHMARK_SEED_LEDGER,evaluateAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
const sha=(s:string)=>createHash("sha256").update(s).digest("hex");
const digest=(s:unknown):s is string=>typeof s==="string"&&/^[a-f0-9]{64}$/.test(s);
type ArchivedArm=DeploymentSeed["baseline"]&{
  steps:number;trajectorySha256:string;comparedRecruitTurns:number;comparedTrinketOffers:number;
  divergentRecruitTurns:number;divergentTrinketOffers:number;
};
type ArchivedSeed={seed:number;baseline:ArchivedArm;substitutions:Array<ArchivedArm&{seat:number;identicalNoChangeProven:boolean}>};
function validateArm(arm:ArchivedArm){
  for(const value of [arm.steps,arm.actualChanges,arm.comparedRecruitTurns,arm.comparedTrinketOffers,
    arm.divergentRecruitTurns,arm.divergentTrinketOffers]){
    assert.ok(Number.isSafeInteger(value)&&value>=0,"invalid physical action count");
  }
  assert.ok(digest(arm.trajectorySha256),"trajectory digest missing");
  assert.ok(arm.divergentRecruitTurns<=arm.comparedRecruitTurns&&arm.divergentTrinketOffers<=arm.comparedTrinketOffers);
  assert.equal(arm.actualChanges,arm.divergentRecruitTurns+arm.divergentTrinketOffers);
}
export function verifySevenSeatArchive(patchPath:string,manifestPath:string,reportPath:string){
  const patch=JSON.parse(readFileSync(patchPath,"utf8"));
  const manifestText=readFileSync(manifestPath,"utf8"),manifest=JSON.parse(manifestText);
  const reportText=readFileSync(reportPath,"utf8"),report=JSON.parse(reportText);
  assert.ok(typeof patch.patch==="string"&&digest(patch.patchSha256));
  assert.equal(sha(patch.patch),patch.patchSha256,"candidate patch digest mismatch");
  assert.ok(Object.values(patch.candidateSourceSha256).every(digest),"candidate file digests missing");
  assert.equal(sha(manifestText),patch.manifestSha256);
  assert.equal(sha(manifestText),report.manifestSha256);
  assert.equal(report.candidate,patch.protocol);
  assert.equal(report.method,"actual-seven-seat-substitution-v1");
  assert.equal(report.baseline,"late-game-v6");
  assert.ok(digest(report.sourceSha256));
  assert.equal(manifest.protocol,"hstone-initial-tribe-v1");
  assert.equal(manifest.onlyInitialPublicTribes,true);assert.equal(manifest.playedGames,0);
  assert.deepEqual(report.rules,manifest.rules);
  const schedule:number[]=manifest.selected.map((r:{seed:number})=>r.seed);
  assert.deepEqual(report.schedule,schedule);
  assert.ok(schedule.length===manifest.request.selectCount&&new Set(schedule).size===schedule.length);
  const start=manifest.request.blockStart,end=start+manifest.request.blockSize-1;
  assert.ok(schedule.every(s=>Number.isSafeInteger(s)&&s>=start&&s<=end));
  const access=evaluateAiBenchmarkSeedAccess({startSeed:start,seeds:manifest.request.blockSize});
  assert.equal(access.allowed,false,"envelope is not retired in seed ledger");
  assert.ok(AI_BENCHMARK_SEED_LEDGER.some(e=>e.disposition==="consumed"&&e.startSeed===start&&e.endSeed===end),"exact consumed envelope missing");
  const rows:ArchivedSeed[]=report.rows;
  assert.deepEqual(rows.map(r=>r.seed),schedule);
  for(const row of rows){
    validateArm(row.baseline);assert.equal(row.baseline.actualChanges,0);
    for(const arm of row.substitutions){
      validateArm(arm);
      assert.equal(arm.identicalNoChangeProven,
        arm.actualChanges===0&&arm.steps===row.baseline.steps&&arm.trajectorySha256===row.baseline.trajectorySha256);
    }
  }
  const evaluated=assessTieAwareDeployment(rows,schedule);
  assert.deepEqual(report.result,evaluated,"recomputed tie-aware bounds disagree");
  const {rank,top4,win}=evaluated.metrics;
  const devGatePass=evaluated.unresolvedSeeds===0&&evaluated.games.truncated===0&&
    !!rank&&rank.upper<=-.05&&!!top4&&top4.lower>=0&&!!win&&win.lower>=0&&
    Object.values(evaluated.bySeat).every(s=>s.actualChanges>0&&!!s.metrics.rank&&s.metrics.rank.upper<=.10);
  return {candidate:report.candidate,reportSha256:sha(reportText),manifestSha256:sha(manifestText),
    games:evaluated.games,devGatePass,mathematicalGatePass:evaluated.mathematicalGatePass,liveApproval:false,
    bySeat:Object.fromEntries(Object.entries(evaluated.bySeat).map(([id,s])=>[id,{actualChanges:s.actualChanges,rankUpper:s.metrics.rank?.upper}]))};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [patch,manifest,report]=process.argv.slice(2);
  if(!patch||!manifest||!report)throw Error("required: candidate patch, seed manifest, report");
  console.log(JSON.stringify(verifySevenSeatArchive(patch,manifest,report),null,2));
}
