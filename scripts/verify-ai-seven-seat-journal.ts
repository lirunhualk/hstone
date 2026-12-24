/** Offline reconstruction of complete disjoint worker journals. Never
 * initializes a seed, starts a worker, or executes the archived candidate. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {basename,dirname,join} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {verifySevenSeatArchive} from "./verify-ai-seven-seat-archive.ts";
const sha=(b:string|Buffer)=>createHash("sha256").update(b).digest("hex");

export function verifySevenSeatWorkerJournal(indexPath:string){
  const index=JSON.parse(readFileSync(indexPath,"utf8"));
  assert.equal(index.protocol,"seven-seat-worker-journal-v1");
  const sibling=(file:string)=>{
    assert.ok(typeof file==="string"&&file!==""&&file!=="."&&file!==".."&&basename(file)===file,"invalid sibling name");
    return join(dirname(indexPath),file);
  };
  const checkedFile=(name:string,digest:string)=>{
    const p=sibling(name),bytes=readFileSync(p);
    assert.equal(sha(bytes),digest,"archive file SHA mismatch: "+name);
    return {p,bytes};
  };
  const reportFile=checkedFile(index.reportFile,index.reportSha256);
  const manifestFile=checkedFile(index.manifestFile,index.manifestSha256);
  const patchFile=checkedFile(index.patchFile,index.patchFileSha256);
  const preInitFile=checkedFile(index.preInitFile,index.preInitFileSha256);
  const report=JSON.parse(reportFile.bytes.toString("utf8"));
  const manifest=JSON.parse(manifestFile.bytes.toString("utf8"));
  const patch=JSON.parse(patchFile.bytes.toString("utf8"));
  const preInit=JSON.parse(preInitFile.bytes.toString("utf8"));
  assert.equal(index.candidate,patch.protocol);
  assert.equal(patch.preInitProtocolSha256,index.preInitFileSha256);
  const {manifestSha256,preInitProtocolSha256,...frozen}=patch;
  assert.equal(manifestSha256,index.manifestSha256);
  assert.equal(preInitProtocolSha256,index.preInitFileSha256);
  assert.deepEqual(frozen,preInit,"pre-init candidate drift");
  assert.equal(sha(patch.runnerSource),patch.runnerSha256,"runner digest mismatch");
  assert.equal(sha(index.reconstructSource),index.reconstructSha256,"reconstruction digest mismatch");
  const zipped=checkedFile(index.gzipFile,index.gzipSha256).bytes;
  const raw=gunzipSync(zipped,{maxOutputLength:16*1024*1024});
  assert.equal(sha(raw),index.rawSha256,"journal raw SHA mismatch");
  const schedule:number[]=manifest.selected.map((r:{seed:number})=>r.seed);
  assert.ok(Array.isArray(index.shards)&&index.shards.length>0&&index.shards.length<=schedule.length);
  const referenced=new Set<number>();let offset=0;
  for(const [i,shard] of index.shards.entries()){
    assert.equal(shard.worker,i);
    assert.ok(Number.isSafeInteger(shard.bytes)&&shard.bytes>0&&offset+shard.bytes<=raw.length);
    const bytes=raw.subarray(offset,offset+shard.bytes);offset+=shard.bytes;
    assert.equal(sha(bytes),shard.sha256,"shard SHA mismatch");
    const text=bytes.toString("utf8");
    assert.ok(text.endsWith("\n"),"unterminated journal row");
    const lines=text.slice(0,-1).split("\n"),expected=schedule.filter((_,j)=>j%index.shards.length===i);
    assert.equal(lines.length,shard.lines);assert.equal(lines.length,expected.length*2);
    for(const [j,seed] of expected.entries()){
      const started=JSON.parse(lines[j*2]),completed=JSON.parse(lines[j*2+1]);
      assert.deepEqual(started,{stage:"started",seed});
      assert.equal(completed.stage,"completed");assert.equal(completed.seed,seed);
      assert.equal(completed.row.seed,seed);assert.ok(!referenced.has(seed),"duplicate seed");
      referenced.add(seed);
      assert.deepEqual(completed.row,report.rows[schedule.indexOf(seed)],"journal differs from report");
    }
  }
  assert.equal(offset,raw.length,"trailing journal bytes");assert.equal(referenced.size,schedule.length);
  const result=verifySevenSeatArchive(patchFile.p,manifestFile.p,reportFile.p);
  return {...result,journalSha256:index.rawSha256,journalSeeds:referenced.size};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const index=process.argv[2];if(!index)throw Error("required journal index");
  console.log(JSON.stringify(verifySevenSeatWorkerJournal(index),null,2));
}
