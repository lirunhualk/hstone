/** Independent exact frozen source and original raw receipt verification without replay. */
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {gunzipSync} from "node:zlib";
import {execFileSync} from "node:child_process";
const p="docs/card-pool-research/2026-12-31-v222-generated-resource",at=x=>p+x,read=x=>readFileSync(x),parse=x=>JSON.parse(read(x)),sha=x=>createHash("sha256").update(x).digest("hex");
const protocol=parse(at("-protocol.json")),manifest=parse(at("-seeds.json")),report=parse(at("-report.json")),raw=gunzipSync(read(at("-raw.jsonl.gz")));
assert.equal(sha(read(at("-seeds.json"))),protocol.manifestSha256);assert.equal(sha(read(at("-evidence.json"))),protocol.evidenceSha256);assert.equal(sha(raw),report.rawSha256);assert.equal(report.formalAiPromotion,false);
for(const [name,want] of Object.entries(protocol.sources)){const b=name==="scripts/ai-seed-ledger.ts"?execFileSync("git",["show",protocol.baseCommit+":"+name]):read(name);assert.equal(sha(b),want,name);}
const rows=raw.toString().trimEnd().split("\n").map(JSON.parse),S="BG32_MagicItem_831",T="BG32_MagicItem_858";assert.equal(rows.length,24);assert.deepEqual(rows.map(r=>({seed:r.seed,tribes:r.tribes,old:r.old})),manifest.schedule);
for(const old of [false,true]){
 const games=rows.filter(r=>r.old===old),expected=report[old?"old":"new"];assert.equal(games.length,old?4:20);const receipts=games.flatMap(r=>r.receipts);
 assert.equal(games.reduce((s,g)=>s+g.phases,0),expected.phases);for(const g of games){assert.equal(g.status,"gameOver");assert.equal(g.phases,g.parity);assert.equal(g.phases,g.saves);assert.ok(g.phases>0&&g.phases<=80);}
 for(const cardId of [S,T]){
  const price=cardId===S?(old?5:3):(old?1:0),offers=receipts.filter(r=>r.kind==="offer"&&r.cardId===cardId),acq=receipts.filter(r=>r.kind==="acquire"&&r.cardId===cardId),grants=receipts.filter(r=>r.kind==="grant"&&r.cardId===cardId),stats=expected.byCard.find(r=>r.cardId===cardId);assert.ok(stats);
  assert.equal(offers.length,stats.offers);assert.equal(offers.filter(r=>r.affordable).length,stats.affordable);assert.equal(offers.filter(r=>r.chosen).length,stats.chosen);assert.equal(acq.length,stats.acquisitions);assert.equal(acq.reduce((s,r)=>s+r.cost,0),stats.gold);assert.equal(grants.length,stats.attempts);assert.equal(grants.filter(r=>r.card).length,stats.generated);assert.equal(grants.filter(r=>r.origin==="acquire"&&r.card).length,stats.acquireGrants);assert.equal(grants.filter(r=>r.origin==="start"&&r.card).length,stats.startGrants);assert.equal(grants.filter(r=>r.result==="handFull").length,stats.full);assert.equal(grants.filter(r=>r.result==="noCandidate").length,stats.noCandidate);assert.equal(grants.filter(r=>r.card&&!r.card.inHandAfter).length,stats.resolvedAway);
  for(const r of offers){assert.equal(r.cost,price);if(r.chosen)assert.ok(r.affordable);}
  for(const r of acq){const paid=["paid","tripPaid","orbPaid"].includes(r.source);assert.equal(r.cost,paid?price:0);assert.equal(r.goldBefore-r.goldAfter,r.cost);assert.equal(r.goldSpentDelta,r.cost);}
  for(const r of grants){assert.ok(r.origin==="acquire"||cardId===S&&r.origin==="start");if(r.card){assert.equal(r.result,"created");assert.ok(r.handBefore<10);assert.equal(r.card.poolCopies,0);assert.equal(r.card.poolBefore,r.card.poolAfterCreation);assert.equal(r.card.poolBefore,r.card.poolAfterResolution);if(cardId===S){assert.equal(r.card.definitionId,"BGS_115");assert.equal(r.card.tier,2);assert.equal(r.card.golden,false);}else assert.equal(r.card.tier,4);}else if(r.result==="handFull")assert.equal(r.handBefore,10);else{assert.equal(r.result,"noCandidate");assert.equal(cardId,T);}}
 }
}
console.log("R261_FULL_ARCHIVE_VERIFIED",sha(raw),sha(read(at("-raw.jsonl.gz"))));
