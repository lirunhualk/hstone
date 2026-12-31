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
const p="docs/ai-late-game-research/2026-12-31-v217-bob-visible-v7",at=s=>join(root,p+s);
const index=JSON.parse(readFileSync(at("-archive-index.json"),"utf8"));
const protocol=JSON.parse(readFileSync(at("-protocol.json"),"utf8"));
for(const [path,h] of Object.entries(index.files))assert.equal(sha(readFileSync(join(root,path))),h,path);
const gz=readFileSync(at("-dev-raw.jsonl.gz"));assert.equal(sha(gz),index.gzipSha256);
const dir=mkdtempSync(join(tmpdir(),"r253-exact-archive-"));
try{
 const parent=join(dir,"parent"),journals=join(dir,"journals");
 execFileSync("mkdir",["-p",parent,journals]);
 const tar=execFileSync("git",["archive",protocol.baseCommit],{cwd:root,maxBuffer:128*1024*1024});
 execFileSync("tar",["-xf","-","-C",parent],{input:tar});
 symlinkSync(join(root,"node_modules"),join(parent,"node_modules"),"dir");
 execFileSync("git",["apply",at("-candidate.patch.txt")],{cwd:parent});
 cpSync(at("-frozen-runner.ts.txt"),join(parent,"scripts/run-ai-bob-visible-v7.ts"));
 cpSync(at("-frozen-controls.ts.txt"),join(parent,"tests/ai-bob-visible-v7.test.ts"));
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
 const report=execFileSync(process.execPath,["--experimental-strip-types","scripts/run-ai-bob-visible-v7.ts","summarize","dev",at("-dev-seeds.json"),journals],{cwd:parent,encoding:"utf8"});
 assert.equal(report,readFileSync(at("-dev-report.json"),"utf8"));
 const r=JSON.parse(report);assert.equal(r.result.games.finished,768);assert.equal(r.result.games.truncated,0);assert.equal(r.changedGames,4);assert.equal(r.result.games.actualChanges,4);assert.deepEqual(r.future,{count:442,drawn:442,empty:0,ordinary:415,extra:27,tierMatchOnly:0});assert.equal(r.devGatePass,false);assert.equal(r.formalGatePass,false);assert.equal(r.liveApproval,false);
 console.log("R253_ARCHIVE_VERIFIED",index.rawSha256,index.gzipSha256);
}finally{rmSync(dir,{recursive:true,force:true});}
