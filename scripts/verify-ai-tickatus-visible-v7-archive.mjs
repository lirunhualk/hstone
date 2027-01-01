/** Validate immutable raw CI archives and reconstruct exact frozen candidate
 * in an isolated parent checkout. Never executes a natural match. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,mkdtempSync,cpSync,symlinkSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join,resolve} from "node:path";
import {execFileSync} from "node:child_process";
import {gunzipSync} from "node:zlib";
const sha=x=>createHash("sha256").update(x).digest("hex");
const root=resolve(new URL("..",import.meta.url).pathname);
const p="docs/ai-late-game-research/2027-01-01-v237-tickatus-visible-v7",at=s=>join(root,p+s);
const index=JSON.parse(readFileSync(at("-archive-index.json"),"utf8"));
const protocol=JSON.parse(readFileSync(at("-protocol.json"),"utf8"));
for(const [path,h] of Object.entries(index.files))assert.equal(sha(readFileSync(join(root,path))),h,path);
const gz=readFileSync(at("-dev-raw.jsonl.gz"));assert.equal(sha(gz),index.gzipSha256);
const dir=mkdtempSync(join(tmpdir(),"r282-exact-archive-"));
try{
 const parent=join(dir,"parent"),journals=join(dir,"journals");
 execFileSync("mkdir",["-p",parent,journals]);
 const tar=execFileSync("git",["archive",protocol.baseCommit],{cwd:root,maxBuffer:128*1024*1024});
 execFileSync("tar",["-xf","-","-C",parent],{input:tar});
 symlinkSync(join(root,"node_modules"),join(parent,"node_modules"),"dir");
 execFileSync("git",["apply",at("-candidate.patch.txt")],{cwd:parent});
 cpSync(at("-frozen-runner.ts.txt"),join(parent,"scripts/run-ai-tickatus-visible-v7.ts"));
 cpSync(at("-frozen-controls.ts.txt"),join(parent,"tests/ai-tickatus-visible-v7.test.ts"));
 for(const [path,h] of Object.entries(protocol.sources))assert.equal(sha(readFileSync(join(parent,path))),h,path);
 assert.equal(sha(readFileSync(at("-dev-seeds.json"))),protocol.development.manifestSha256);
 assert.equal(sha(readFileSync(at("-oos-seeds.json"))),protocol.confirmation.manifestSha256);
 let off=0;const raws=[];
 for(const [i,member] of index.members.entries()){
  assert.equal(member.shard,i);assert.equal(member.offset,off);
  const packed=gz.subarray(off,off+member.bytes);off+=member.bytes;
  assert.equal(sha(packed),member.gzipSha256);
  const raw=gunzipSync(packed);assert.equal(sha(raw),member.rawSha256);assert.equal(raw.length,member.rawBytes);
  assert.equal(raw.toString().trimEnd().split("\n").length,member.rows);
  writeFileSync(join(journals,"shard-"+i+".jsonl"),raw);raws.push(raw);
 }
 assert.equal(off,gz.length);assert.equal(sha(Buffer.concat(raws)),index.rawSha256);
 const report=execFileSync(process.execPath,["--experimental-strip-types","scripts/run-ai-tickatus-visible-v7.ts","summarize","dev",at("-dev-seeds.json"),journals],{cwd:parent,encoding:"utf8"});
 assert.equal(report,readFileSync(at("-dev-report.json"),"utf8"));
 const r=JSON.parse(report);assert.equal(r.result.games.finished,768);assert.equal(r.result.games.truncated,0);assert.equal(r.result.unresolvedSeeds,0);assert.equal(r.changedGames,14);assert.equal(r.result.games.actualChanges,15);assert.deepEqual(r.native,{changed:15,direct:15,laterPrizes:33,laterDelivered:32,actualPrizeCasts:47});assert.deepEqual(Object.values(r.result.bySeat).map(x=>x.actualChanges),[3,4,2,2,1,1,2]);assert.ok(r.safe&&r.result.metrics.rank.upper>-.05&&r.result.metrics.top4.lower<0);assert.equal(r.result.metrics.rank.upper,0.004464285714285715);assert.equal(r.result.metrics.top4.lower,-0.001488095238095238);assert.equal(r.devGatePass,false);assert.equal(r.formalGatePass,false);assert.equal(r.liveApproval,false);
 const rows=raws.flatMap(raw=>raw.toString().trimEnd().split("\n").map(l=>JSON.parse(l)).filter(x=>x.kind==="completed").map(x=>x.row));
 assert.equal(rows.length,96);
 const arms=rows.flatMap(row=>[row.baseline,...row.substitutions]);assert.equal(arms.length,768);
 assert.equal(arms.reduce((n,a)=>n+a.steps,0),index.actualPhases);assert.equal(arms.reduce((n,a)=>n+a.saves,0),index.actualSaves);
 assert.equal(rows.flatMap(row=>row.substitutions).filter(a=>a.identicalNoChangeProven).length,index.unchangedSubstitutionsWithFullTrajectoryParity);
 assert.equal(index.actualPhases,28362);assert.equal(index.actualSaves,28362);assert.equal(index.unchangedSubstitutionsWithFullTrajectoryParity,657);
 console.log("R282_ARCHIVE_VERIFIED",index.rawSha256,index.gzipSha256);
}finally{rmSync(dir,{recursive:true,force:true});}
