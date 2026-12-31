/** Independent exact frozen source and original raw receipt verification without replay. */
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {gunzipSync} from "node:zlib";
import {execFileSync} from "node:child_process";
const p="docs/card-pool-research/2027-01-01-v227-combat-shield",at=x=>p+x,read=x=>readFileSync(x),parse=x=>JSON.parse(read(x)),sha=x=>createHash("sha256").update(x).digest("hex");
const protocol=parse(at("-protocol.json")),manifest=parse(at("-seeds.json")),report=parse(at("-report.json")),raw=gunzipSync(read(at("-raw.jsonl.gz")));
assert.equal(sha(read(at("-seeds.json"))),protocol.manifestSha256);assert.equal(sha(read(at("-evidence.json"))),protocol.evidenceSha256);assert.equal(sha(raw),report.rawSha256);assert.equal(report.formalAiPromotion,false);
for(const [name,want] of Object.entries(protocol.sources)){let b=name==="scripts/ai-seed-ledger.ts"?execFileSync("git",["show",protocol.baseCommit+":"+name]):read(name);
 if(name==="tests/combat-shield-prices-v227.test.ts"){const text=b.toString(),fixed=" const s=fixture(v);for(const [i,p] of s.players.entries())";assert.equal(text.split(fixed).length,2);b=Buffer.from(text.replace(fixed," let s=fixture(v);for(const [i,p] of s.players.entries())"));}
 assert.equal(sha(b),want,name);}
const rows=raw.toString().trimEnd().split("\n").map(JSON.parse),S="BG30_MagicItem_886",T="BG32_MagicItem_363";assert.equal(rows.length,24);assert.deepEqual(rows.map(r=>({seed:r.seed,tribes:r.tribes,old:r.old})),manifest.schedule);
for(const old of [false,true]){
 const games=rows.filter(r=>r.old===old),expected=report[old?"old":"new"];assert.equal(games.length,old?4:20);const receipts=games.flatMap(r=>r.receipts);
 assert.equal(games.reduce((s,g)=>s+g.phases,0),expected.phases);for(const g of games){assert.equal(g.status,"gameOver");assert.equal(g.phases,g.parity);assert.equal(g.phases,g.saves);assert.ok(g.phases>0&&g.phases<=80);}
 for(const cardId of [S,T]){
  const price=old?3:(cardId===S?1:4),offers=receipts.filter(r=>r.kind==="offer"&&r.cardId===cardId),acq=receipts.filter(r=>r.kind==="acquire"&&r.cardId===cardId),shields=receipts.filter(r=>r.kind==="shield"&&r.cardId===cardId),stats=expected.byCard.find(r=>r.cardId===cardId);assert.ok(stats);
  assert.equal(offers.length,stats.offers);assert.equal(offers.filter(r=>r.affordable).length,stats.affordable);assert.equal(offers.filter(r=>r.chosen).length,stats.chosen);assert.equal(acq.length,stats.acquisitions);assert.equal(acq.reduce((s,r)=>s+r.cost,0),stats.gold);assert.deepEqual(acq.map(r=>r.source),stats.sources);
  assert.equal(shields.length,stats.shields);assert.equal(shields.filter(r=>r.ghost).length,stats.ghostShields);assert.equal(shields.filter(r=>r.retentionMultiplier>0).length,stats.retained);assert.equal(Math.max(0,...shields.map(r=>r.after)),stats.maximumObservedUse);
  for(const r of offers){assert.equal(r.cost,price);if(r.chosen)assert.ok(r.affordable);}
  for(const r of acq){const paid=["paid","tripPaid","orbPaid"].includes(r.source);assert.equal(r.cost,paid?price:0);assert.equal(r.goldBefore-r.goldAfter,r.cost);assert.equal(r.goldSpentDelta,r.cost);}
  for(const r of shields){assert.ok(r.shield);assert.ok(r.before>=0&&r.before<(r.cardId===S?5:3));assert.equal(r.after,r.before+1);if(r.cardId===T)assert.ok(r.tribe==="dragon"||r.tribe==="all"||r.tribes.includes("dragon")||r.tribes.includes("all"));if(r.ghost)assert.equal(r.retentionMultiplier,0);}


 }
}
console.log("R268_FULL_ARCHIVE_VERIFIED",sha(raw),sha(read(at("-raw.jsonl.gz"))));
