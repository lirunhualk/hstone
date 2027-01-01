import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {gunzipSync} from "node:zlib";
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,rmSync} from "node:fs";
import {resolve,join} from "node:path";
import {tmpdir} from "node:os";
import {execFileSync} from "node:child_process";
import {summarizeHeroResources} from "./r290-hero-resource-summary.mjs";
import {describeHeroResourceContext} from "./r290-hero-resource-context.mjs";
const p="docs/ai-late-game-research/2027-01-02-v242-hero-resource",sha=x=>createHash("sha256").update(x).digest("hex");
const manifestBytes=readFileSync(p+"-seeds.json"),manifest=JSON.parse(manifestBytes),protocol=JSON.parse(readFileSync(p+"-protocol.json")),report=JSON.parse(readFileSync(p+"-report.json"));
assert.equal(sha(manifestBytes),protocol.manifestSha256);assert.equal(sha(manifestBytes),report.manifestSha256);assert.equal(protocol.parent,"4bde57a3e3f46167f382d0b64d69300db062e73c");
const expected={blockStart:104450001,blockSize:2000,candidateCount:2000,salt:"r290-v242-initial-george-seat-hero-resource-v1"};assert.deepEqual(manifest.spec,expected);
const generated=new Set(),span=BigInt(expected.blockSize),limit=(1n<<64n)/span*span;
for(let i=0;generated.size<expected.candidateCount&&i<expected.candidateCount*100;i++){const b=createHash("sha256").update("hstone-initial-tribe-v1\0"+expected.salt+"\0"+expected.blockStart+"\0"+expected.blockSize+"\0"+i).digest();const v=b.readBigUInt64BE(0);if(v<limit)generated.add(expected.blockStart+Number(v%span));}
assert.deepEqual(manifest.candidates.map(x=>x.seed),[...generated]);const counts=Object.fromEntries(Array.from({length:7},(_,i)=>["player-"+(i+1),0])),chosen=[];
for(const c of manifest.candidates){assert.ok(c.georgeSeat===null||Object.hasOwn(counts,c.georgeSeat));const select=c.georgeSeat!==null&&counts[c.georgeSeat]<12;assert.equal(c.selected,select);if(select){counts[c.georgeSeat]++;chosen.push({seed:c.seed,georgeSeat:c.georgeSeat,index:chosen.length,shard:chosen.length%4});}}
assert.deepEqual(counts,manifest.counts);assert.equal(chosen.length,84);assert.ok(Object.values(counts).every(x=>x===12));assert.deepEqual(chosen,manifest.schedule.map(({seed,georgeSeat,index,shard})=>({seed,georgeSeat,index,shard})));
assert.equal(sha(readFileSync(p+"-controls.log.txt")),protocol.controlSha256);
const parent=f=>execFileSync("git",["show",protocol.parent+":"+f],{maxBuffer:8*1024*1024});
for(const [f,h] of Object.entries(protocol.baselineFilesSha256))assert.equal(sha(parent(f)),h,f);
const tmp=mkdtempSync(join(tmpdir(),"r290-verify-"));
try{
 mkdirSync(join(tmp,"lib/game"),{recursive:true});writeFileSync(join(tmp,"lib/game/engine.ts"),parent("lib/game/engine.ts"));const patch=resolve(p+"-observer.patch.txt");
 execFileSync("git",["apply","--check",patch],{cwd:tmp});execFileSync("git",["apply",patch],{cwd:tmp});
 const map={"lib/game/engine.ts":join(tmp,"lib/game/engine.ts"),"scripts/diagnose-r290-hero-resource.ts":p+"-frozen-runner.ts.txt","scripts/r290-hero-resource-controls.mjs":p+"-frozen-controls.mjs.txt"};
 for(const [f,h] of Object.entries(protocol.candidateFilesSha256))assert.equal(sha(readFileSync(map[f]??f)),h,f);
}finally{rmSync(tmp,{recursive:true,force:true});}
const ordered=new Map();
for(let shard=0;shard<4;shard++){
 const raw=gunzipSync(readFileSync(p+"-shard"+shard+"-raw.jsonl.gz")),rr=JSON.parse(readFileSync(p+"-shard"+shard+"-report.json"));assert.equal(rr.shard,shard);assert.equal(sha(raw),rr.rawSha256);assert.equal(rr.manifestSha256,protocol.manifestSha256);
 const lines=raw.toString().trimEnd().split("\n"),rows=lines.map(l=>JSON.parse(l));assert.deepEqual(summarizeHeroResources(rows,manifest.schedule.filter(x=>x.shard===shard)),rr.summary);
 for(let i=0;i<rows.length;i++){assert.ok(!ordered.has(rows[i].index));ordered.set(rows[i].index,lines[i]+"\n");}
}
assert.equal(ordered.size,84);const combined=Buffer.from(manifest.schedule.map(x=>ordered.get(x.index)).join(""));assert.equal(sha(combined),report.rawSha256);assert.deepEqual(combined,gunzipSync(readFileSync(p+"-raw.jsonl.gz")));const rows=combined.toString().trimEnd().split("\n").map(l=>JSON.parse(l));assert.deepEqual(summarizeHeroResources(rows,manifest.schedule),report.summary);
assert.deepEqual(describeHeroResourceContext(rows),JSON.parse(readFileSync(p+"-read-only-context.json")));
assert.equal(report.summary.games,84);assert.equal(report.summary.promotion,false);console.log("R290_FROZEN_NATIVE_HERO_RESOURCE_ARCHIVE_VERIFIED",report.rawSha256,report.summary.primary.independentGames,report.summary.primary.coveredProfiles.join(","));
