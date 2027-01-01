import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {gunzipSync} from "node:zlib";
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,rmSync} from "node:fs";
import {resolve,join} from "node:path";
import {tmpdir} from "node:os";
import {execFileSync} from "node:child_process";
import {summarize} from "./r292-identical-swap-summary.mjs";
const p="docs/ai-late-game-research/2027-01-02-v243-identical-swap",sha=x=>createHash("sha256").update(x).digest("hex");
const manifestBytes=readFileSync(p+"-seeds.json"),manifest=JSON.parse(manifestBytes),protocol=JSON.parse(readFileSync(p+"-protocol.json")),report=JSON.parse(readFileSync(p+"-failure-audit.json"));
assert.equal(sha(manifestBytes),protocol.manifestSha256);assert.equal(sha(manifestBytes),report.manifestSha256);assert.equal(protocol.parent,"389466b9c452358076c910f8d32839701af5b69a");
assert.deepEqual(manifest.block,[104470001,104472000]);assert.deepEqual(manifest.schedule,Array.from({length:96},(_,index)=>({index,seed:104470001+index,shard:index%4})));
assert.equal(sha(readFileSync(p+"-observer.patch.txt")),protocol.observerPatchSha256);assert.match(readFileSync(p+"-controls.log.txt","utf8"),/R292_CONTROLS_OK/);
const parent=f=>execFileSync("git",["show",protocol.parent+":"+f],{maxBuffer:8*1024*1024});
for(const [f,h] of Object.entries(protocol.baselineFilesSha256))assert.equal(sha(parent(f)),h,f);
const tmp=mkdtempSync(join(tmpdir(),"r292-verify-"));
try{
 mkdirSync(join(tmp,"lib/game"),{recursive:true});writeFileSync(join(tmp,"lib/game/engine.ts"),parent("lib/game/engine.ts"));const patch=resolve(p+"-observer.patch.txt");
 execFileSync("git",["apply","--check",patch],{cwd:tmp});execFileSync("git",["apply",patch],{cwd:tmp});
 const map={"lib/game/engine.ts":join(tmp,"lib/game/engine.ts"),"scripts/r292-identical-swap-runner.ts":p+"-frozen-runner.ts.txt","scripts/r292-identical-swap-controls.mjs":p+"-frozen-controls.mjs.txt"};
 for(const [f,h] of Object.entries(protocol.candidateFilesSha256))assert.equal(sha(readFileSync(map[f]??f)),h,f);
}finally{rmSync(tmp,{recursive:true,force:true});}
const ordered=new Map();let totalPhases=0,totalGames=0,totalMismatches=0;
assert.equal(report.status,"unusable-observer-reference-contamination-no-strict-conclusion");assert.equal(report.conclusion,"failure");assert.equal(report.strictConclusion,null);assert.equal(report.promotion,false);
assert.equal(report.runId,53199788824);assert.equal(report.commit,"3c8784c44036228eeb7d9a247306d2450dfaf956");
const jobs=[164744042970,164744043255,164744043268,164744043318];
for(let shard=0;shard<4;shard++){
 const gz=readFileSync(p+"-shard"+shard+"-raw.jsonl.gz"),raw=gunzipSync(gz),rr=report.shards[shard],failure=readFileSync(p+"-shard"+shard+"-summary-failure.txt");
 assert.equal(rr.shard,shard);assert.equal(rr.jobId,jobs[shard]);assert.equal(rr.hostedConclusion,"failure");assert.equal(sha(raw),rr.rawSha256);assert.equal(sha(gz),rr.gzipSha256);assert.equal(sha(failure),rr.failureReceiptSha256);assert.match(failure.toString(),/AssertionError \[ERR_ASSERTION\]/);
 const lines=raw.toString().trimEnd().split("\n"),rows=lines.map(l=>JSON.parse(l)),expected=manifest.schedule.filter(x=>x.shard===shard);
 assert.deepEqual(rows.map(({index,seed,shard})=>({index,seed,shard})),expected);assert.equal(rows.length,24);
 const mismatch=[];let phases=0,windows=0,serializedPairs=0;
 for(let i=0;i<rows.length;i++){
  const g=rows[i],receipt=rr.rawLineReceipts[i];assert.equal(receipt.index,g.index);assert.equal(receipt.seed,g.seed);assert.equal(receipt.sha256,sha(lines[i]+"\n"));assert.ok(receipt.base64Length>0&&receipt.chunks>0);
  assert.ok(!ordered.has(g.index));ordered.set(g.index,lines[i]+"\n");assert.equal(g.status,"gameOver");assert.equal(g.phases,g.saves);assert.equal(g.phases,g.parity);assert.ok(g.phases<80);phases+=g.phases;windows+=g.observations.length;
  for(const w of g.observations)for(const q of w.pairs){serializedPairs++;const d=[q.held.attack-q.old.attack,q.held.health-q.old.health];if(d[0]!==q.statDelta[0]||d[1]!==q.statDelta[1])mismatch.push({index:g.index,seed:g.seed,seat:w.seat,round:w.round,oldId:q.old.instanceId,heldId:q.held.instanceId,recordedAtProbe:q.statDelta,serializedRecompute:d});}
 }
 assert.deepEqual(rr.counts,{games:24,phases,windows,serializedPairs});
 assert.deepEqual(rr.mismatches,mismatch);assert.equal(rr.statDifferenceMismatchCount,mismatch.length);assert.ok(mismatch.length>0);
 // Reproduce the original frozen assertion on the unmodified original journal; success would be incorrect.
 assert.throws(()=>summarize(rows,expected),err=>{assert.equal(err.code,"ERR_ASSERTION");assert.deepEqual(err.actual,mismatch[0].recordedAtProbe);assert.deepEqual(err.expected,mismatch[0].serializedRecompute);return true;});
 const logged=[...failure.toString().matchAll(/R292_GAME (\d+) (\d+) (\d+) (\d+)/g)].map(x=>x.slice(1).map(Number));
 assert.deepEqual(logged,rows.map(r=>[r.index,r.seed,r.phases,r.observations.length]));
 totalPhases+=phases;totalGames+=rows.length;totalMismatches+=mismatch.length;
}
assert.equal(totalGames,96);assert.equal(totalPhases,3542);assert.equal(report.phasePairSaveCount,totalPhases);assert.equal(totalMismatches,261);
const combined=Buffer.from(manifest.schedule.map(x=>ordered.get(x.index)).join(""));assert.equal(ordered.size,96);assert.equal(sha(combined),report.rawSha256);const gz=readFileSync(p+"-raw.jsonl.gz");assert.equal(sha(gz),report.gzipSha256);assert.deepEqual(combined,gunzipSync(gz));
console.log("R292_FROZEN_FAILED_DIAGNOSIS_ARCHIVE_VERIFIED",report.rawSha256,totalGames,totalPhases,totalMismatches,"4 original summary assertions still fail; no strategy conclusion");
