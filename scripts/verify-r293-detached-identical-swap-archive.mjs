import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {gunzipSync} from "node:zlib";
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,rmSync} from "node:fs";
import {resolve,join} from "node:path";
import {tmpdir} from "node:os";
import {execFileSync} from "node:child_process";
import {summarize} from "./r292-identical-swap-summary.mjs";
const old="docs/ai-late-game-research/2027-01-02-v243-identical-swap",p="docs/ai-late-game-research/2027-01-02-v243-detached-identical-swap",sha=x=>createHash("sha256").update(x).digest("hex");
const manifestBytes=readFileSync(p+"-seeds.json"),manifest=JSON.parse(manifestBytes),protocol=JSON.parse(readFileSync(p+"-protocol.json")),report=JSON.parse(readFileSync(p+"-report.json"));
assert.equal(sha(manifestBytes),protocol.manifestSha256);assert.equal(sha(manifestBytes),report.manifestSha256);assert.equal(protocol.parent,"554b714d31ac0cefe6a7555d7d8a1be5058823ca");
assert.deepEqual(manifest.block,[104480001,104482000]);assert.deepEqual(manifest.schedule,Array.from({length:96},(_,index)=>({index,seed:104480001+index,shard:index%4})));
assert.equal(sha(readFileSync(p+"-observer.patch.txt")),protocol.observerPatchSha256);assert.equal(sha(readFileSync(p+"-controls.log.txt")),protocol.controlSha256);assert.match(readFileSync(p+"-controls.log.txt","utf8"),/R293_CONTROLS_OK/);
const growth=JSON.parse(/R293_DETACHED_NATIVE_GROWTH (\{.*\})/.exec(readFileSync(p+"-controls.log.txt","utf8"))[1]);
assert.deepEqual(growth,{oldBefore:[2,4],oldAfter:[4,4],heldBefore:[4,7],heldAfter:[23,30],futureBefore:[17,23],futureAfter:[19,23],recordedDelta:[2,3],recordedOld:[2,4],recordedHeld:[4,7],unchangedObservation:true,samePhysicalReferences:true,strictSave:true});
const oldProtocol=JSON.parse(readFileSync(old+"-protocol.json"));assert.equal(sha(readFileSync(old+"-protocol.json")),protocol.sameCriteriaOriginalProtocolSha256);assert.equal(sha(readFileSync(old+"-failure-audit.json")),protocol.historicalR292FailureSha256);assert.equal(JSON.parse(readFileSync(old+"-failure-audit.json")).strictConclusion,null);
for(const k of ["staticWhitelist","strictEligibility","strictGate","baselineFilesSha256"])assert.deepEqual(protocol[k],oldProtocol[k],k);
assert.equal(protocol.candidateFilesSha256["scripts/r292-identical-swap-summary.mjs"],oldProtocol.candidateFilesSha256["scripts/r292-identical-swap-summary.mjs"]);
const parent=f=>execFileSync("git",["show",protocol.parent+":"+f],{maxBuffer:8*1024*1024});for(const [f,h] of Object.entries(protocol.baselineFilesSha256))assert.equal(sha(parent(f)),h,f);
const tmp=mkdtempSync(join(tmpdir(),"r293-verify-"));
try{
 mkdirSync(join(tmp,"lib/game"),{recursive:true});writeFileSync(join(tmp,"lib/game/engine.ts"),parent("lib/game/engine.ts"));const patch=resolve(p+"-observer.patch.txt");
 execFileSync("git",["apply","--check",patch],{cwd:tmp});execFileSync("git",["apply",patch],{cwd:tmp});
 const map={"lib/game/engine.ts":join(tmp,"lib/game/engine.ts"),"scripts/r293-identical-swap-runner.ts":p+"-frozen-runner.ts.txt","scripts/r293-identical-swap-controls.mjs":p+"-frozen-controls.mjs.txt"};
 for(const [f,h] of Object.entries(protocol.candidateFilesSha256))assert.equal(sha(readFileSync(map[f]??f)),h,f);
 // Reconstruct the original R292 frozen observer on the same exact parent engine and prove the inverse of the only permitted changes.
 const orig=join(tmp,"original");mkdirSync(join(orig,"lib/game"),{recursive:true});writeFileSync(join(orig,"lib/game/engine.ts"),parent("lib/game/engine.ts"));
 execFileSync("git",["apply","--check",resolve(old+"-observer.patch.txt")],{cwd:orig});execFileSync("git",["apply",resolve(old+"-observer.patch.txt")],{cwd:orig});
 const original=readFileSync(join(orig,"lib/game/engine.ts"),"utf8"),current=readFileSync(map["lib/game/engine.ts"],"utf8");
 assert.equal(sha(original),oldProtocol.candidateFilesSha256["lib/game/engine.ts"]);
 const oldTail=original.slice(original.indexOf("export function advanceHeadlessGameWithR292IdenticalSwap"),original.indexOf("/** Detached native Bounty/Privateer grant"));
 const newTail=current.slice(current.indexOf("export function advanceHeadlessGameWithR292IdenticalSwap"),current.indexOf("/** Detached native Bounty/Privateer grant"));
 assert.ok(newTail.includes("JSON.stringify(row)!==bytes")&&newTail.includes("finishPlayerRecruit(state,p)"));
 assert.equal(current.replace("old:structuredClone(old),held:structuredClone(held)","old,held").replace(newTail,oldTail),original);
}finally{rmSync(tmp,{recursive:true,force:true});}
const receipt=JSON.parse(readFileSync(p+"-original-receipts.json"));assert.equal(receipt.runId,53206756414);assert.equal(receipt.commit,"46f8273c6b404dae47e9cda5862208b783a50cb2");assert.equal(receipt.conclusion,"success");assert.equal(receipt.manifestSha256,protocol.manifestSha256);assert.equal(receipt.phasePairSaveCount,3542);assert.equal(receipt.promotion,false);
const jobs=[164766131348,164766131638,164766131542,164766131630];const ordered=new Map();
for(let shard=0;shard<4;shard++){
 const gz=readFileSync(p+"-shard"+shard+"-raw.jsonl.gz"),raw=gunzipSync(gz),rrBytes=readFileSync(p+"-shard"+shard+"-report.json"),rr=JSON.parse(rrBytes),source=receipt.shards[shard];assert.equal(rr.shard,shard);assert.equal(sha(raw),rr.rawSha256);assert.equal(rr.manifestSha256,protocol.manifestSha256);
 assert.equal(source.shard,shard);assert.equal(source.jobId,jobs[shard]);assert.equal(source.hostedConclusion,"success");assert.equal(source.rawSha256,sha(raw));assert.equal(source.gzipSha256,sha(gz));assert.equal(source.reportSha256,sha(rrBytes));
 const lines=raw.toString().trimEnd().split("\n"),rows=lines.map(l=>JSON.parse(l));assert.deepEqual(summarize(rows,manifest.schedule.filter(x=>x.shard===shard)),rr.summary);
 assert.equal(rows.length,24);assert.deepEqual(source.counts,{games:24,phases:rr.summary.phases,windows:rr.summary.windows});
 for(let i=0;i<rows.length;i++){const line=lines[i]+"\n",r=rows[i],original=source.rawLineReceipts[i];assert.equal(original.index,r.index);assert.equal(original.seed,r.seed);assert.equal(original.sha256,sha(line));assert.ok(original.base64Length>0&&original.chunks>0);assert.ok(!ordered.has(r.index));ordered.set(r.index,line);}
}
assert.equal(ordered.size,96);const combined=Buffer.from(manifest.schedule.map(x=>ordered.get(x.index)).join(""));assert.equal(sha(combined),report.rawSha256);assert.deepEqual(combined,gunzipSync(readFileSync(p+"-raw.jsonl.gz")));const rows=combined.toString().trimEnd().split("\n").map(l=>JSON.parse(l));assert.deepEqual(summarize(rows,manifest.schedule),report.summary);
assert.equal(receipt.games,96);assert.equal(receipt.rawSha256,sha(combined));assert.equal(receipt.gzipSha256,sha(readFileSync(p+"-raw.jsonl.gz")));
assert.equal(report.summary.games,96);assert.equal(report.summary.phases,3542);assert.equal(report.summary.windows,4136);assert.equal(report.summary.eligible,4077);assert.equal(report.summary.pairs,601);assert.equal(Object.keys(report.summary.exposureByProfile).length,7);assert.equal(report.summary.broadStatDominant,1);assert.equal(report.summary.probed,0);assert.deepEqual(report.summary.reasons,{pendingOrReserved:49,tripleOrWildcard:9,noStatDominance:252,notTwoOrdinaryInventoryOwners:291});assert.equal(report.summary.strict.passes,false);assert.equal(report.summary.strict.pairs,0);assert.equal(report.summary.strict.independentGames,0);assert.deepEqual(report.summary.strict.coveredProfiles,[]);
const broad=rows.flatMap(g=>g.observations.flatMap(w=>w.pairs.filter(q=>q.statDelta.every(x=>x>=0)&&Math.max(...q.statDelta)>=2).map(q=>({g,w,q}))));
assert.equal(broad.length,1);const {g,w,q}=broad[0];assert.equal(g.seed,104480068);assert.equal(w.seat,"player-4");assert.equal(w.profile,"triple");assert.equal(w.round,11);assert.equal(q.old.definitionId,"s15-BG37_863");assert.equal(q.held.definitionId,q.old.definitionId);assert.equal(q.reason,"pendingOrReserved");assert.equal(q.reserved,true);assert.deepEqual(q.statDelta,[4,2]);assert.ok(w.actualBattle.oldRetained.includes(q.old.instanceId)&&!w.actualBattle.heldEntered.includes(q.held.instanceId));
assert.equal(report.summary.promotion,false);console.log("R293_FROZEN_DETACHED_IDENTICAL_SWAP_ARCHIVE_VERIFIED",report.rawSha256,report.summary.strict.independentGames,report.summary.strict.coveredProfiles.join(","));
