/** Independent exact frozen source and original raw receipt verification without replay. */
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {gunzipSync} from "node:zlib";
import {execFileSync} from "node:child_process";
const p="docs/card-pool-research/2027-01-01-v231-pirate-bounty",at=x=>p+x,read=x=>readFileSync(x),parse=x=>JSON.parse(read(x)),sha=x=>createHash("sha256").update(x).digest("hex");
const protocol=parse(at("-protocol.json")),manifest=parse(at("-seeds.json")),report=parse(at("-report.json")),raw=gunzipSync(read(at("-raw.jsonl.gz")));
assert.equal(sha(read(at("-seeds.json"))),protocol.manifestSha256);assert.equal(sha(read(at("-evidence.json"))),protocol.evidenceSha256);assert.equal(sha(raw),report.rawSha256);assert.equal(report.formalAiPromotion,false);
for(const [name,want] of Object.entries(protocol.sources)){const b=name==="scripts/ai-seed-ledger.ts"?execFileSync("git",["show",protocol.baseCommit+":"+name]):read(name);assert.equal(sha(b),want,name);}
const rows=raw.toString().trimEnd().split("\n").map(JSON.parse),S="BG35_MagicItem_890",T="BG35_MagicItem_712",bountyIds=new Set(["friendly","healthy","hostile","selfish","wealthy"].map(x=>"tavern-spell-"+x+"-bounty"));assert.equal(rows.length,24);assert.deepEqual(rows.map(r=>({seed:r.seed,tribes:r.tribes,old:r.old})),manifest.schedule);
for(const old of [false,true]){
 const games=rows.filter(r=>r.old===old),expected=report[old?"old":"new"];assert.equal(games.length,old?4:20);const receipts=games.flatMap(r=>r.receipts);
 assert.equal(games.reduce((s,g)=>s+g.phases,0),expected.phases);for(const g of games){assert.equal(g.status,"gameOver");assert.equal(g.phases,g.parity);assert.equal(g.phases,g.saves);assert.ok(g.phases>0&&g.phases<=80);}
 for(const cardId of [S,T]){
  const price=cardId===S?(old?6:5):(old?5:1),offers=receipts.filter(r=>r.kind==="offer"&&r.cardId===cardId),acq=receipts.filter(r=>r.kind==="acquire"&&r.cardId===cardId),bounties=receipts.filter(r=>r.kind==="bounty"&&r.cardId===cardId),privateers=receipts.filter(r=>r.kind==="privateer"&&r.cardId===cardId),stats=expected.byCard.find(r=>r.cardId===cardId);assert.ok(stats);
  assert.equal(offers.length,stats.offers);assert.equal(offers.filter(r=>r.affordable).length,stats.affordable);assert.equal(offers.filter(r=>r.chosen).length,stats.chosen);assert.equal(acq.length,stats.acquisitions);assert.equal(acq.reduce((s,r)=>s+r.cost,0),stats.gold);assert.deepEqual(acq.map(r=>r.source),stats.sources);
  assert.equal(bounties.length,stats.bountyAttempts);assert.equal(bounties.filter(r=>r.result==="created").length,stats.bountyCreated);assert.equal(bounties.filter(r=>r.origin==="start"&&r.result==="created").length,stats.bountyStart);assert.equal(bounties.filter(r=>r.origin==="acquire"&&r.result==="created").length,stats.bountyAcquire);assert.equal(bounties.filter(r=>r.result==="handFull").length,stats.bountyFull);assert.equal(bounties.filter(r=>r.result==="noCandidate").length,stats.bountyNoCandidate);assert.equal(privateers.length,stats.privateerAttempts);assert.equal(privateers.filter(r=>r.result==="created").length,stats.privateerCreated);assert.equal(privateers.filter(r=>r.result==="resolvedTriple").length,stats.privateerTriple);assert.equal(privateers.filter(r=>r.result==="handFull").length,stats.privateerFull);
  for(const r of offers){assert.equal(r.cost,price);if(r.chosen)assert.ok(r.affordable);}
  for(const r of acq){const paid=["paid","tripPaid","orbPaid"].includes(r.source);assert.equal(r.cost,paid?price:0);assert.equal(r.goldBefore-r.goldAfter,r.cost);assert.equal(r.goldSpentDelta,r.cost);}
  for(const r of bounties){assert.ok(r.index===0||r.index===1);if(r.result==="created"){const c=r.card;assert.ok(c&&r.handBefore<10&&r.activeTribes.includes("pirate"));assert.ok(bountyIds.has(c.definitionId));assert.equal(c.tier,3);assert.equal(c.poolBefore,c.poolAfter);assert.equal(r.handAfter,r.handBefore+1);}else{assert.equal(r.card,null);assert.equal(r.handBefore,r.handAfter);if(r.result==="handFull")assert.equal(r.handBefore,10);}}
  for(const r of privateers){assert.equal(cardId,T);if(r.result==="handFull"){assert.equal(r.handBefore,10);assert.equal(r.handAfter,10);assert.equal(r.card,null);}else{const c=r.card;assert.ok(c&&r.handBefore<10);assert.equal(c.definitionId,"BG33_825");assert.equal(c.tier,5);assert.equal(c.golden,false);assert.equal(c.poolCopies,0);assert.equal(c.poolBefore,c.poolAfter);if(r.result==="created")assert.equal(r.handAfter,r.handBefore+1);else assert.ok(r.handAfter<=r.handBefore+1);}}
 }
}
console.log("R272_FULL_ARCHIVE_VERIFIED",sha(raw),sha(read(at("-raw.jsonl.gz"))));
