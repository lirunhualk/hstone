/** Independent exact frozen source and original raw receipt verification without replay. */
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {gunzipSync} from "node:zlib";
import {execFileSync} from "node:child_process";
const p="docs/card-pool-research/2027-01-01-v232-lesser-gift",at=x=>p+x,read=x=>readFileSync(x),parse=x=>JSON.parse(read(x)),sha=x=>createHash("sha256").update(x).digest("hex");
const protocol=parse(at("-protocol.json")),manifest=parse(at("-seeds.json")),report=parse(at("-report.json")),raw=gunzipSync(read(at("-raw.jsonl.gz")));
assert.equal(sha(read(at("-seeds.json"))),protocol.manifestSha256);assert.equal(sha(read(at("-evidence.json"))),protocol.evidenceSha256);assert.equal(sha(raw),report.rawSha256);assert.equal(report.formalAiPromotion,false);
const frozenBrowserPath="scripts/verify-v232-lesser-gift-browser.mjs",frozenBrowser=gunzipSync(read(at("-frozen-browser.mjs.gz"))),currentBrowser=read(frozenBrowserPath).toString();
const mobileBranch=`   if(touch){const controls=page.getByTestId("compact-hand-card-target");await page.locator('.info-panel[data-open="true"]').waitFor({timeout:15000});await controls.first().waitFor({timeout:15000});assert.deepEqual((await controls.evaluateAll(els=>els.map(e=>e.dataset.targetInstanceId))).sort(),native.players[0].board.map(c=>c.instanceId).sort());await press(controls.and(page.locator('[data-target-instance-id="'+f.body+'"]')));}
   else await press(body);await exact(cast);`;
assert.equal(currentBrowser.split(mobileBranch).length,2);
assert.equal(currentBrowser.replace(mobileBranch,"   await press(body);await exact(cast);"),frozenBrowser.toString());
for(const [name,want] of Object.entries(protocol.sources)){const b=name==="scripts/ai-seed-ledger.ts"?execFileSync("git",["show",protocol.baseCommit+":"+name]):name===frozenBrowserPath?frozenBrowser:read(name);assert.equal(sha(b),want,name);}
const rows=raw.toString().trimEnd().split("\n").map(JSON.parse),S="BG35_MagicItem_434",T="BG35_MagicItem_815";assert.equal(rows.length,24);assert.deepEqual(rows.map(r=>({seed:r.seed,tribes:r.tribes,old:r.old})),manifest.schedule);
for(const old of [false,true]){
 const games=rows.filter(r=>r.old===old),expected=report[old?"old":"new"];assert.equal(games.length,old?4:20);const receipts=games.flatMap(r=>r.receipts);
 assert.equal(games.reduce((s,g)=>s+g.phases,0),expected.phases);for(const g of games){assert.equal(g.status,"gameOver");assert.equal(g.phases,g.parity);assert.equal(g.phases,g.saves);assert.ok(g.phases>0&&g.phases<=80);}
 for(const cardId of [S,T]){
  const price=cardId===S?(old?0:1):(old?2:1),offers=receipts.filter(r=>r.kind==="offer"&&r.cardId===cardId),acq=receipts.filter(r=>r.kind==="acquire"&&r.cardId===cardId),gems=receipts.filter(r=>r.kind==="gem"&&r.cardId===cardId),minions=receipts.filter(r=>r.kind==="minion"&&r.cardId===cardId),stats=expected.byCard.find(r=>r.cardId===cardId);assert.ok(stats);
  assert.equal(offers.length,stats.offers);assert.equal(offers.filter(r=>r.affordable).length,stats.affordable);assert.equal(offers.filter(r=>r.chosen).length,stats.chosen);assert.equal(acq.length,stats.acquisitions);assert.equal(acq.reduce((s,r)=>s+r.cost,0),stats.gold);assert.deepEqual(acq.map(r=>r.source),stats.sources);
  assert.equal(gems.length,stats.gemAttempts);assert.equal(gems.filter(r=>r.result==="created").length,stats.gemsCreated);assert.equal(gems.filter(r=>r.result==="handFull").length,stats.gemsFull);assert.equal(minions.length,stats.minionAttempts);assert.equal(minions.filter(r=>r.result==="created").length,stats.minionsCreated);assert.equal(minions.filter(r=>r.result==="resolvedTriple").length,stats.minionTriples);assert.equal(minions.filter(r=>r.result==="handFull").length,stats.minionsFull);assert.equal(minions.filter(r=>r.result==="noCandidate").length,stats.minionsNoCandidate);
  for(const r of offers){assert.equal(r.cost,price);if(r.chosen)assert.ok(r.affordable);}
  for(const r of acq){const paid=["paid","tripPaid","orbPaid"].includes(r.source);assert.equal(r.cost,paid?price:0);assert.equal(r.goldBefore-r.goldAfter,r.cost);assert.equal(r.goldSpentDelta,r.cost);}
  for(const r of gems){assert.equal(r.cardId,S);assert.ok(["tauntForQuilboar","divineShieldForQuilboar","rebornForQuilboar"].includes(r.keyword));if(r.result==="created"){assert.ok(r.cardIdCreated);assert.equal(r.handAfter,r.handBefore+1);}else{assert.equal(r.handBefore,10);assert.equal(r.handAfter,10);assert.equal(r.cardIdCreated,null);}}
  for(const r of minions){assert.equal(r.cardId,T);assert.ok([1,2,3].includes(r.tier));assert.ok([0,1].includes(r.index));if(r.result==="handFull"||r.result==="noCandidate"){assert.equal(r.handBefore,r.handAfter);assert.equal(r.card,null);if(r.result==="handFull")assert.equal(r.handBefore,10);}else{const c=r.card;assert.ok(c&&r.handBefore<10);assert.equal(c.tier,r.tier);assert.equal(c.poolCopies,0);assert.equal(c.poolBefore,c.poolAfter);if(r.result==="created")assert.equal(r.handAfter,r.handBefore+1);else assert.ok(r.handAfter<=r.handBefore+1);}}
 }
}
console.log("R273_FULL_ARCHIVE_VERIFIED",sha(raw),sha(read(at("-raw.jsonl.gz"))));
