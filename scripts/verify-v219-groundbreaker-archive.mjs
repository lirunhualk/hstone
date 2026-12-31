/** Independent byte, original receipt and saved ownership checks. No replay. */
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {gunzipSync} from "node:zlib";
import {execFileSync} from "node:child_process";
const p="docs/card-pool-research/2026-12-31-v219-groundbreaker",at=x=>p+x,
 read=x=>readFileSync(x),parse=x=>JSON.parse(read(x)),sha=x=>createHash("sha256").update(x).digest("hex");
const protocol=parse(at("-protocol.json")),manifest=parse(at("-seeds.json")),report=parse(at("-report.json")),raw=gunzipSync(read(at("-raw.jsonl.gz")));
assert.equal(sha(read(at("-seeds.json"))),protocol.manifestSha256);assert.equal(sha(read(at("-evidence.json"))),protocol.evidenceSha256);
assert.equal(sha(raw),report.rawSha256);assert.equal(report.formalAiPromotion,false);
for(const [name,want] of Object.entries(protocol.sources)){
 const b=name==="scripts/ai-seed-ledger.ts"?execFileSync("git",["show",protocol.baseCommit+":"+name]):read(name);
 assert.equal(sha(b),want,name);
}
const rows=raw.toString().trimEnd().split("\n").map(JSON.parse);assert.equal(rows.length,24);
assert.deepEqual(rows.map(r=>({seed:r.seed,tribes:r.tribes,old:r.old})),manifest.schedule);
for(const old of [false,true]){
 const games=rows.filter(r=>r.old===old),expected=report[old?"old":"new"],prices=old?3:6,id=old?"BG31_035":"s15-BG31_035",threshold=old?4:3;
 assert.equal(games.length,old?4:20);const receipts=games.flatMap(r=>r.receipts),ss=games.flatMap(r=>r.snapshots),growth=receipts.filter(r=>r.kind==="growth");
 assert.equal(games.reduce((s,g)=>s+g.phases,0),expected.phases);assert.equal(ss.length,expected.observations);
 for(const g of games){
  assert.equal(g.status,"gameOver");assert.equal(g.phases,g.parity);assert.equal(g.phases,g.saves);assert.ok(g.phases>0&&g.phases<=80);
  assert.equal(g.initialPool,old?(g.tribes.includes("naga")?7:0):null);
  for(const s of g.snapshots){assert.equal(s.definitionId,id);if(!old)assert.equal(s.poolCopiesOnPurchase,0);}
 }
 for(const r of receipts){
  if(r.kind==="offer"){assert.equal(r.cost,prices);assert.equal(r.affordable,r.gold>=prices);if(r.chosen)assert.ok(r.affordable);}
  if(r.kind==="acquire"){assert.equal(r.goldBefore-r.goldAfter,r.cost);assert.equal(r.goldSpentDelta,r.cost);assert.ok(r.cost===0||r.cost===prices);}
  if(r.kind==="grant"&&r.draw){assert.equal(r.draw.definitionId,id);assert.equal(r.draw.poolCopies,0);assert.equal(r.draw.poolBefore,r.draw.poolAfter);}
 }
 assert.equal(growth.length,expected.growth);assert.equal(growth.filter(r=>r.left).length,expected.leftGrowth);
 for(const r of growth){
  assert.equal(r.threshold,threshold);assert.equal(r.definitionId,id);const increment=(r.golden?2:1)*(1+Math.floor(r.spellCount/threshold));
  assert.deepEqual([r.attack,r.health],[increment,increment]);assert.equal(r.sourceAfter.attack-r.sourceBefore.attack,increment);
  assert.equal(Boolean(r.left),r.hasPortrait&&r.sourceIndex>0);if(r.left)assert.equal(r.left.after.attack-r.left.before.attack,increment);
 }
}
console.log("R255_FULL_ARCHIVE_VERIFIED",sha(raw),sha(read(at("-raw.jsonl.gz"))));
