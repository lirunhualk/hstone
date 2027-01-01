/** Independent exact frozen source and original raw receipt verification without replay. */
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {gunzipSync} from "node:zlib";
import {execFileSync} from "node:child_process";
const p="docs/card-pool-research/2027-01-01-v230-tavern-resource",at=x=>p+x,read=x=>readFileSync(x),parse=x=>JSON.parse(read(x)),sha=x=>createHash("sha256").update(x).digest("hex");
const protocol=parse(at("-protocol.json")),manifest=parse(at("-seeds.json")),report=parse(at("-report.json")),raw=gunzipSync(read(at("-raw.jsonl.gz")));
assert.equal(sha(read(at("-seeds.json"))),protocol.manifestSha256);assert.equal(sha(read(at("-evidence.json"))),protocol.evidenceSha256);assert.equal(sha(raw),report.rawSha256);assert.equal(report.formalAiPromotion,false);
for(const [name,want] of Object.entries(protocol.sources)){const b=name==="scripts/ai-seed-ledger.ts"?execFileSync("git",["show",protocol.baseCommit+":"+name]):read(name);assert.equal(sha(b),want,name);}
const rows=raw.toString().trimEnd().split("\n").map(JSON.parse),S="BG30_MagicItem_841",T="BG32_MagicItem_350";assert.equal(rows.length,24);assert.deepEqual(rows.map(r=>({seed:r.seed,tribes:r.tribes,old:r.old})),manifest.schedule);
for(const old of [false,true]){
 const games=rows.filter(r=>r.old===old),expected=report[old?"old":"new"];assert.equal(games.length,old?4:20);const receipts=games.flatMap(r=>r.receipts);
 assert.equal(games.reduce((s,g)=>s+g.phases,0),expected.phases);for(const g of games){assert.equal(g.status,"gameOver");assert.equal(g.phases,g.parity);assert.equal(g.phases,g.saves);assert.ok(g.phases>0&&g.phases<=80);}
 for(const cardId of [S,T]){
  const price=cardId===S?(old?1:0):(old?4:2),offers=receipts.filter(r=>r.kind==="offer"&&r.cardId===cardId),acq=receipts.filter(r=>r.kind==="acquire"&&r.cardId===cardId),auras=receipts.filter(r=>r.kind==="aura"&&r.cardId===cardId),fills=receipts.filter(r=>r.kind==="fill"&&r.cardId===cardId),golden=receipts.filter(r=>r.kind==="golden"&&r.cardId===cardId),stats=expected.byCard.find(r=>r.cardId===cardId);assert.ok(stats);
  assert.equal(offers.length,stats.offers);assert.equal(offers.filter(r=>r.affordable).length,stats.affordable);assert.equal(offers.filter(r=>r.chosen).length,stats.chosen);assert.equal(acq.length,stats.acquisitions);assert.equal(acq.reduce((s,r)=>s+r.cost,0),stats.gold);assert.deepEqual(acq.map(r=>r.source),stats.sources);
  assert.equal(auras.length,stats.auras);assert.equal(auras.reduce((n,r)=>n+r.targets.length,0),stats.auraTargets);assert.equal(fills.length,stats.fills);assert.equal(fills.filter(r=>r.target===7&&r.after===7).length,stats.ordinary7);assert.equal(fills.filter(r=>!r.refreshEffects).length,stats.refills);assert.equal(fills.reduce((n,r)=>n+r.draws.length,0),stats.sharedDraws);assert.equal(golden.length,stats.goldThresholds);assert.equal(golden.filter(r=>r.result==="created").length,stats.goldenCreated);assert.equal(golden.filter(r=>r.result==="handFull").length,stats.goldenFull);assert.equal(golden.filter(r=>r.result==="noCandidate").length,stats.goldenNoCandidate);
  for(const r of offers){assert.equal(r.cost,price);if(r.chosen)assert.ok(r.affordable);}
  for(const r of acq){const paid=["paid","tripPaid","orbPaid"].includes(r.source);assert.equal(r.cost,paid?price:0);assert.equal(r.goldBefore-r.goldAfter,r.cost);assert.equal(r.goldSpentDelta,r.cost);}
  for(const r of auras){assert.equal(cardId,S);assert.equal(r.afterAttack-r.beforeAttack,3);assert.equal(r.afterHealth-r.beforeHealth,3);assert.ok(r.targets.every(t=>t.attackAfter-t.attackBefore===3&&t.healthAfter-t.healthBefore===3));}
  for(const r of fills){assert.equal(cardId,S);assert.ok(r.target>=7&&r.minionTarget>=0&&r.after>=r.before&&r.after<=Math.max(r.before,r.target));assert.ok(r.after-r.before>=r.draws.length);for(const d of r.draws){assert.equal(d.poolCopies,1);assert.equal(d.poolBefore-d.poolAfter,1);}}
  for(const r of golden){assert.equal(cardId,T);assert.ok(r.gold>=15);assert.equal(r.counterBefore,0);assert.equal(r.counterAfter,1);if(r.result==="created"){const c=r.card;assert.ok(c&&c.tier===5&&c.golden&&!c.grantsTripleReward&&c.poolCopies===0);assert.equal(c.poolBefore,c.poolAfter);assert.equal(r.handAfter,r.handBefore+1);}else{assert.equal(r.card,null);assert.equal(r.handBefore,r.handAfter);if(r.result==="handFull")assert.equal(r.handBefore,10);}}
 }
}
console.log("R271_FULL_ARCHIVE_VERIFIED",sha(raw),sha(read(at("-raw.jsonl.gz"))));
