/** Independent archive verification, no game replay. */
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {gunzipSync} from "node:zlib";
import {execFileSync} from "node:child_process";
const p="docs/card-pool-research/2026-12-31-v220-undead-aura",at=x=>p+x,read=x=>readFileSync(x),parse=x=>JSON.parse(read(x)),sha=x=>createHash("sha256").update(x).digest("hex");
const protocol=parse(at("-protocol.json")),manifest=parse(at("-seeds.json")),report=parse(at("-report.json")),raw=gunzipSync(read(at("-raw.jsonl.gz")));
assert.equal(sha(read(at("-seeds.json"))),protocol.manifestSha256);assert.equal(sha(read(at("-evidence.json"))),protocol.evidenceSha256);assert.equal(sha(raw),report.rawSha256);assert.equal(report.formalAiPromotion,false);
for(const [name,want] of Object.entries(protocol.sources)){
 const b=name==="scripts/ai-seed-ledger.ts"?execFileSync("git",["show",protocol.baseCommit+":"+name]):read(name);
 assert.equal(sha(b),want,name);
}
// Preserve the failed executor's original 14 complete games separately, not as final sample.
const partialProtocol=parse(at("-interrupted-protocol.json")),partialManifest=parse(at("-interrupted-seeds.json")),partialRaw=gunzipSync(read(at("-interrupted-raw.jsonl.gz")));
assert.equal(sha(read(at("-interrupted-protocol.json"))),"e111cad314906482338e97505e45f08f96a810f012e8bc570df5884fd6d5746f");
assert.equal(sha(read(at("-interrupted-seeds.json"))),partialProtocol.manifestSha256);assert.equal(sha(partialRaw),"c2baad3fe4fa946378efd447e7f1438ab3d46fbbdcdfde60c89719c5abcb4a8d");
assert.equal(sha(read("scripts/smoke-s15-v220-undead-aura-interrupted.ts")),partialProtocol.sources["scripts/smoke-s15-v220-undead-aura.ts"]);
const partial=partialRaw.toString().trimEnd().split("\n").map(JSON.parse);
assert.equal(partial.length,14);assert.deepEqual(partial.map(r=>({seed:r.seed,tribes:r.tribes,old:r.old})),partialManifest.schedule.slice(0,14));
assert.equal(partial.reduce((n,r)=>n+r.phases,0),484);
for(const r of partial){assert.equal(r.status,"gameOver");assert.equal(r.old,false);assert.equal(r.phases,r.saves);assert.equal(r.phases,r.parity);}
assert.ok(partialProtocol.seedEnvelope[1]<protocol.seedEnvelope[0]);
const rows=raw.toString().trimEnd().split("\n").map(JSON.parse),C="BG30_MagicItem_547",G="BG30_MagicItem_547t",H="BG32_MagicItem_276";
assert.equal(rows.length,24);assert.deepEqual(rows.map(r=>({seed:r.seed,tribes:r.tribes,old:r.old})),manifest.schedule);
for(const old of [false,true]){
 const games=rows.filter(r=>r.old===old),expected=report[old?"old":"new"];assert.equal(games.length,old?4:20);const receipts=games.flatMap(r=>r.receipts);
 assert.equal(games.reduce((s,g)=>s+g.phases,0),expected.phases);
 for(const g of games){assert.equal(g.status,"gameOver");assert.equal(g.phases,g.parity);assert.equal(g.phases,g.saves);assert.ok(g.phases>0&&g.phases<=80);}
 for(const cardId of [C,H,G]){
  const price=cardId===G?4:old?(cardId===C?3:1):0;
  const offers=receipts.filter(r=>r.kind==="offer"&&r.cardId===cardId),acq=receipts.filter(r=>r.kind==="acquire"&&r.cardId===cardId),pulse=receipts.filter(r=>r.kind==="pulse"&&r.cardId===cardId),stats=expected.byCard.find(r=>r.cardId===cardId);assert.ok(stats);
  assert.equal(offers.length,stats.offers);assert.equal(offers.filter(r=>r.affordable).length,stats.affordable);assert.equal(offers.filter(r=>r.chosen).length,stats.chosen);assert.equal(acq.length,stats.acquisitions);assert.equal(acq.reduce((s,r)=>s+r.cost,0),stats.gold);assert.equal(pulse.length,stats.pulses);assert.equal(pulse.reduce((s,r)=>s+r.attack,0),stats.attack);assert.equal(pulse.reduce((s,r)=>s+r.targets.length,0),stats.targets);
  for(const r of offers){assert.equal(r.cost,price);if(r.chosen)assert.ok(r.affordable);}
  for(const r of acq){const paid=["paid","tripPaid","orbPaid"].includes(r.source);assert.equal(r.cost,paid?price:0);assert.equal(r.goldBefore-r.goldAfter,r.cost);assert.equal(r.goldSpentDelta,r.cost);}
  for(const r of pulse){assert.equal(r.source,cardId===H?"endTurn":"tavernSpell");assert.equal(r.attack,cardId===H?2*r.repetitions:cardId===G?2:1);assert.equal(r.armyAfter-r.armyBefore,r.attack);assert.equal(r.healthAfter,r.healthBefore);for(const t of r.targets)assert.ok(t.after-t.before>=r.attack);}
 }
}
console.log("R259_FULL_ARCHIVE_VERIFIED",sha(raw),sha(read(at("-raw.jsonl.gz"))));
