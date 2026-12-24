/** Verify a descriptive replay against a frozen prior baseline without
 * initializing, selecting or replaying an already-retired seed. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
const sha=(text:string)=>createHash("sha256").update(text).digest("hex");
const count=(xs:string[])=>Object.fromEntries([...new Set(xs)].sort().map(x=>[x,xs.filter(y=>y===x).length]));
export function verifyConsumedBaselineReplay(sourcePath:string,replayPath:string,patchPath:string){
  const sourceText=readFileSync(sourcePath,"utf8"),source=JSON.parse(sourceText);
  const replayText=readFileSync(replayPath,"utf8"),replay=JSON.parse(replayText);
  const patch=JSON.parse(readFileSync(patchPath,"utf8"));
  assert.equal(replay.sourceReportSha256,sha(sourceText),"prior result identity mismatch");
  assert.equal(patch.priorConsumedReportSha256??patch.sourceReportSha256,sha(sourceText));
  assert.equal(sha(patch.patch),patch.patchSha256);
  if(patch.diagnosticReportSha256!==undefined)assert.equal(sha(replayText),patch.diagnosticReportSha256,"diagnostic output identity mismatch");
  // The initial state and every phase are part of the trajectory digest.
  const sourceIdentities=source.rows.map((r:{seed:number;baseline:{trajectorySha256:string;steps:number;status:string}})=>{
    assert.equal(r.baseline.status,"finished");
    return [r.seed,r.baseline.trajectorySha256,r.baseline.steps];
  });
  const verified=replay.verified.map((r:{seed:number;digest:string;steps:number})=>[r.seed,r.digest,r.steps]);
  assert.deepEqual(verified,sourceIdentities,"baseline trajectory digest or phase mismatch");
  const rows=replay.rows as Array<{seed:number;seat:string;round:number;stage?:string;boundary?:string;plan?:unknown;crossesHeld?:boolean;crossesShop?:boolean}>;
  const schedule=new Set<number>(source.schedule);
  assert.ok(rows.every(r=>schedule.has(r.seed)&&/^player-[1-7]$/.test(r.seat)&&Number.isInteger(r.round)&&r.round>=6));
  for(const r of replay.verified){
    assert.equal(r.rows,rows.filter(x=>x.seed===r.seed).length,"per-seed row count mismatch");
  }
  if(replay.summary.rows!==undefined){
    assert.equal(replay.summary.rows,rows.length);
    const qualified=rows.filter(r=>r.plan);
    assert.equal(replay.summary.qualified,qualified.length);
    assert.deepEqual(replay.summary.stages,count(rows.map(r=>r.boundary?`${r.boundary}:${r.stage}`:r.stage!)));
    assert.deepEqual(replay.summary.qualifiedBySeat,count(qualified.map(r=>r.seat)));
  }else{
    assert.equal(replay.summary.uniqueScoredRows,rows.length);
    assert.equal(replay.summary.scoreCalls,replay.verified.reduce((s:number,r:{calls:number})=>s+r.calls,0));
    const crossed=rows.filter(r=>r.crossesHeld||r.crossesShop);
    assert.equal(replay.summary.crossed,crossed.length);
    assert.deepEqual(replay.summary.crossedBySeat,count(crossed.map(r=>r.seat)));
    assert.equal(replay.summary.distinctCrossedTurns,new Set(crossed.map(r=>[r.seed,r.seat,r.round].join("/"))).size);
  }
  return {sourceReportSha256:sha(sourceText),replaySha256:sha(replayText),verifiedSeeds:verified.length,
    verifiedPhases:replay.verified.reduce((s:number,r:{steps:number})=>s+r.steps,0),rows:rows.length};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [source,replay,patch]=process.argv.slice(2);
  if(!source||!replay||!patch)throw Error("required: prior dev report, diagnostic replay, diagnostic patch");
  console.log(JSON.stringify(verifyConsumedBaselineReplay(source,replay,patch)));
}
