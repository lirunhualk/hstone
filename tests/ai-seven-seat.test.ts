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

test("complete seven-seat worker journal verifies offline and rejects tampered compressed data",async()=>{
  const {verifySevenSeatWorkerJournal}=await import("../scripts/verify-ai-seven-seat-journal.ts");
  const {mkdtempSync,readFileSync,writeFileSync,rmSync,copyFileSync}=await import("node:fs");
  const {tmpdir}=await import("node:os");
  const {join,basename}=await import("node:path");
  const src=new URL("../docs/ai-late-game-research/2026-12-25-visible-recurring-growth-v7-journal-index.json",import.meta.url);
  const result=verifySevenSeatWorkerJournal(src.pathname);
  assert.equal(result.journalSeeds,24);assert.equal(result.games.finished,192);
  assert.equal(result.devGatePass,false);assert.equal(result.liveApproval,false);
  const tmp=mkdtempSync(join(tmpdir(),"seven-seat-journal-"));
  try{
    const index=JSON.parse(readFileSync(src,"utf8"));
    for(const key of ["reportFile","manifestFile","patchFile","preInitFile","gzipFile"]){
      const f=index[key];copyFileSync(new URL(f,src),join(tmp,f));
    }
    const copied=join(tmp,basename(src.pathname));writeFileSync(copied,JSON.stringify(index));
    assert.equal(verifySevenSeatWorkerJournal(copied).journalSeeds,24);
    const compressed=readFileSync(join(tmp,index.gzipFile));compressed[compressed.length-1]^=1;
    writeFileSync(join(tmp,index.gzipFile),compressed);
    assert.throws(()=>verifySevenSeatWorkerJournal(copied),/SHA mismatch/);
    // Even rehashing a changed journal cannot substitute different results
    // for the frozen completed report.
    const {gzipSync,gunzipSync}=await import("node:zlib");
    const {createHash}=await import("node:crypto");
    const sha=(b:Buffer)=>createHash("sha256").update(b).digest("hex");
    const raw=gunzipSync(readFileSync(new URL(index.gzipFile,src)));
    const first=raw.subarray(0,index.shards[0].bytes);
    const lines=first.toString("utf8").trimEnd().split("\n");
    const completion=JSON.parse(lines[1]);completion.row.baseline.steps+=1;
    lines[1]=JSON.stringify(completion);
    const changed=Buffer.from(lines.join("\n")+"\n");
    const revised=Buffer.concat([changed,raw.subarray(first.length)]);
    const zipped=gzipSync(revised);
    index.shards[0].bytes=changed.length;index.shards[0].sha256=sha(changed);
    index.rawSha256=sha(revised);index.gzipSha256=sha(zipped);
    writeFileSync(join(tmp,index.gzipFile),zipped);writeFileSync(copied,JSON.stringify(index));
    assert.throws(()=>verifySevenSeatWorkerJournal(copied),/journal differs from report/);
  }finally{rmSync(tmp,{recursive:true,force:true});}
});
