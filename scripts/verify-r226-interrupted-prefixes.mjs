/** Verify retained original prefixes, with no seed replay or claims of complete samples. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {gunzipSync} from "node:zlib";
import {resolve} from "node:path";
const sha=b=>createHash("sha256").update(b).digest("hex"),json=p=>JSON.parse(readFileSync(p,"utf8"));
const P="docs/card-pool-research/2026-12-30-v195-taethelan-interrupted",Q="docs/ai-late-game-research/2026-12-30-v194-taunt-target-interrupted";
for(const [path,num,rawSuffix] of [[P,16,"-raw-first16.jsonl.gz"],[Q,3,"-raw-first3.jsonl.gz"]]){
 const r=json(path+"-partial-report.json"),gz=readFileSync(path+rawSuffix),raw=gunzipSync(gz),rows=raw.toString().trim().split("\n").map(x=>JSON.parse(x));
 assert.equal(r.completeAudit,false);assert.equal(r.formalPromotion,false);assert.equal(sha(gz),r.rawGzipSha256);assert.equal(sha(raw),r.rawSha256);assert.equal(rows.length,num);assert.deepEqual(rows.map(x=>x.seed),r.seeds);
 assert.equal(rows.reduce((n,x)=>n+x.phases,0),r.retainedPhases);
 if(num===16){
  const m=gunzipSync(readFileSync(path+"-seeds.json.gz")),protocol=json(path+"-protocol.json");assert.equal(sha(m),protocol.manifestSha256);
  assert.deepEqual(r.seeds,JSON.parse(m).schedule.slice(0,num).map(x=>x.seed));assert.equal(r.observedActualGamesAtLeast,17);
  assert.equal(rows.reduce((n,x)=>n+x.receipts.length,0),r.retainedReceipts);
  for(const x of rows){assert.equal(x.phases,x.saves);assert.equal(x.phases,x.parity);}
  for(const [f,h] of Object.entries(protocol.candidateFilesSha256))assert.equal(sha(readFileSync(resolve(process.argv[2],f))),h);
 }else{
  const protocol=json(path+"-protocol.json");assert.deepEqual(r.seeds,protocol.schedule.slice(0,num));assert.equal(rows.reduce((n,x)=>n+x.rows.length,0),r.retainedWindows);
  for(const x of rows){assert.equal(x.phases,x.saveChecks);assert.equal(x.phases,x.parityChecks);assert.equal(x.phases,x.hashes.length);}
  for(const [f,h] of Object.entries(protocol.sources))assert.equal(sha(readFileSync(resolve(process.argv[3],"scripts",f))),h);
 }
}
console.log("R226 exact original frozen source and first16/first3 retained raw prefixes verified; incomplete, never replayed.");
