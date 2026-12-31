/** Independent exact source and original completed sample verification; no reruns. */
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {gunzipSync} from "node:zlib";
import {execFileSync} from "node:child_process";
const p="docs/card-pool-research/2026-12-31-v221-opening-shield",at=x=>p+x,read=x=>readFileSync(x),parse=x=>JSON.parse(read(x)),sha=x=>createHash("sha256").update(x).digest("hex");
const protocol=parse(at("-protocol.json")),manifest=parse(at("-seeds.json")),report=parse(at("-report.json")),raw=gunzipSync(read(at("-raw.jsonl.gz")));
assert.equal(sha(read(at("-seeds.json"))),protocol.manifestSha256);assert.equal(sha(read(at("-evidence.json"))),protocol.evidenceSha256);assert.equal(sha(raw),report.rawSha256);assert.equal(report.formalAiPromotion,false);
for(const [name,want] of Object.entries(protocol.sources)){
 const b=name==="scripts/ai-seed-ledger.ts"?execFileSync("git",["show",protocol.baseCommit+":"+name]):read(name);assert.equal(sha(b),want,name);
}
const rows=raw.toString().trimEnd().split("\n").map(JSON.parse),M="BG30_MagicItem_902",R="BG35_MagicItem_711";assert.equal(rows.length,24);assert.deepEqual(rows.map(r=>({seed:r.seed,tribes:r.tribes,old:r.old})),manifest.schedule);
for(const old of [false,true]){
 const games=rows.filter(r=>r.old===old),expected=report[old?"old":"new"];assert.equal(games.length,old?4:20);const receipts=games.flatMap(r=>r.receipts);
 assert.equal(games.reduce((s,g)=>s+g.phases,0),expected.phases);for(const g of games){assert.equal(g.status,"gameOver");assert.equal(g.phases,g.parity);assert.equal(g.phases,g.saves);assert.ok(g.phases>0&&g.phases<=80);}
 for(const cardId of [M,R]){
  const price=cardId===M?(old?1:0):(old?3:2),offers=receipts.filter(r=>r.kind==="offer"&&r.cardId===cardId),acq=receipts.filter(r=>r.kind==="acquire"&&r.cardId===cardId),opening=receipts.filter(r=>r.kind==="opening"&&r.cardId===cardId),stats=expected.byCard.find(r=>r.cardId===cardId);assert.ok(stats);
  assert.equal(offers.length,stats.offers);assert.equal(offers.filter(r=>r.affordable).length,stats.affordable);assert.equal(offers.filter(r=>r.chosen).length,stats.chosen);assert.equal(acq.length,stats.acquisitions);assert.equal(acq.reduce((s,r)=>s+r.cost,0),stats.gold);assert.equal(opening.length,stats.openings);assert.equal(opening.filter(r=>r.ghost).length,stats.ghostOpenings);assert.equal(opening.reduce((s,r)=>s+r.targets.length,0),stats.targets);assert.equal(opening.reduce((s,r)=>s+r.targets.filter(t=>!t.shieldBefore).length,0),stats.newShields);assert.equal(opening.reduce((s,r)=>s+r.targets.filter(t=>t.retentionMultiplier>0).length,0),stats.retained);
  for(const r of offers){assert.equal(r.cost,price);if(r.chosen)assert.ok(r.affordable);}
  for(const r of acq){const paid=["paid","tripPaid","orbPaid"].includes(r.source);assert.equal(r.cost,paid?price:0);assert.equal(r.goldBefore-r.goldAfter,r.cost);assert.equal(r.goldSpentDelta,r.cost);}
  for(const r of opening){const eligible=cardId===M?[...new Set([r.board[0]?.id,r.board.at(-1)?.id].filter(Boolean))]:r.board.filter(m=>m.health>0&&m.tribes.some(t=>t==="pirate"||t==="all")).map(m=>m.id);assert.equal(r.targets.length,cardId===M?eligible.length:Math.min(4,eligible.length));assert.equal(new Set(r.targets.map(t=>t.id)).size,r.targets.length);for(const t of r.targets){assert.ok(eligible.includes(t.id));assert.ok(t.shieldAfter);assert.ok(t.eventIndex>=0);if(r.ghost)assert.equal(t.retentionMultiplier,0);}}
 }
}
console.log("R260_FULL_ARCHIVE_VERIFIED",sha(raw),sha(read(at("-raw.jsonl.gz"))));
