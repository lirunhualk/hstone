/** Independent exact frozen source and original raw receipt verification without replay. */
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {gunzipSync} from "node:zlib";
import {execFileSync} from "node:child_process";
const p="docs/card-pool-research/2027-01-01-v225-boar-sticker",at=x=>p+x,read=x=>readFileSync(x),parse=x=>JSON.parse(read(x)),sha=x=>createHash("sha256").update(x).digest("hex");
const protocol=parse(at("-protocol.json")),manifest=parse(at("-seeds.json")),report=parse(at("-report.json")),raw=gunzipSync(read(at("-raw.jsonl.gz")));
assert.equal(sha(read(at("-seeds.json"))),protocol.manifestSha256);assert.equal(sha(read(at("-evidence.json"))),protocol.evidenceSha256);assert.equal(sha(raw),report.rawSha256);assert.equal(report.formalAiPromotion,false);
for(const [name,want] of Object.entries(protocol.sources)){const b=name==="scripts/ai-seed-ledger.ts"?execFileSync("git",["show",protocol.baseCommit+":"+name]):read(name);assert.equal(sha(b),want,name);}
const rows=raw.toString().trimEnd().split("\n").map(JSON.parse),S="BG30_MagicItem_988",T="BG30_MagicItem_988t";assert.equal(rows.length,24);assert.deepEqual(rows.map(r=>({seed:r.seed,tribes:r.tribes,old:r.old})),manifest.schedule);
for(const old of [false,true]){
 const games=rows.filter(r=>r.old===old),expected=report[old?"old":"new"];assert.equal(games.length,old?4:20);const receipts=games.flatMap(r=>r.receipts);
 assert.equal(games.reduce((s,g)=>s+g.phases,0),expected.phases);for(const g of games){assert.equal(g.status,"gameOver");assert.equal(g.phases,g.parity);assert.equal(g.phases,g.saves);assert.ok(g.phases>0&&g.phases<=80);}
 for(const cardId of [S,T]){
  const price=old?(cardId===S?1:2):0,offers=receipts.filter(r=>r.kind==="offer"&&r.cardId===cardId),acq=receipts.filter(r=>r.kind==="acquire"&&r.cardId===cardId),grants=receipts.filter(r=>r.kind==="grant"&&r.cardId===cardId),pulses=receipts.filter(r=>r.kind==="handPulse"&&r.owners.some(o=>o.cardId===cardId)),stats=expected.byCard.find(r=>r.cardId===cardId);assert.ok(stats);
  assert.equal(offers.length,stats.offers);assert.equal(offers.filter(r=>r.affordable).length,stats.affordable);assert.equal(offers.filter(r=>r.chosen).length,stats.chosen);assert.equal(acq.length,stats.acquisitions);assert.equal(acq.reduce((s,r)=>s+r.cost,0),stats.gold);assert.deepEqual(acq.map(r=>r.source),stats.sources);
  assert.equal(grants.length,stats.grants);assert.equal(grants.reduce((s,r)=>s+r.requested,0),stats.requested);assert.equal(grants.reduce((s,r)=>s+r.added,0),stats.added);assert.equal(grants.filter(r=>r.added<r.requested).length,stats.clipped);assert.equal(grants.reduce((s,r)=>s+r.attackAfter-r.attackBefore,0),stats.attackIncrease);assert.equal(grants.reduce((s,r)=>s+r.healthAfter-r.healthBefore,0),stats.healthIncrease);assert.equal(pulses.length,stats.handPulsesWhileHeld);
  let cast=0;for(const game of games){const ids=new Set(game.receipts.filter(r=>r.kind==="grant"&&r.cardId===cardId).flatMap(r=>r.gemIds.map(id=>r.seat+":"+id)));const used=new Set(game.receipts.filter(r=>r.kind==="handPulse").map(r=>r.seat+":"+r.sourceId).filter(id=>ids.has(id)));cast+=used.size;}assert.equal(cast,stats.distinctGrantedGemsCast);
  for(const r of offers){assert.equal(r.cost,price);if(r.chosen)assert.ok(r.affordable);}
  for(const r of acq){const paid=["paid","tripPaid","orbPaid"].includes(r.source);assert.equal(r.cost,paid?price:0);assert.equal(r.goldBefore-r.goldAfter,r.cost);assert.equal(r.goldSpentDelta,r.cost);}
  for(const r of grants){assert.equal(r.requested,cardId===S?3:5);assert.equal(r.added,Math.min(r.requested,10-r.handBefore));assert.equal(r.handAfter-r.handBefore,r.added);assert.equal(r.gemIds.length,r.added);assert.equal(new Set(r.gemIds).size,r.added);assert.equal(r.attackAfter-r.attackBefore,cardId===S?2:3);assert.equal(r.healthAfter-r.healthBefore,cardId===S?1:3);}

 }
 const direct=receipts.filter(r=>r.kind==="handPulse");assert.equal(direct.length,expected.handPulses);for(const r of direct){assert.ok(r.owners.length>0&&r.owners.every(o=>o.cardId===S||o.cardId===T));assert.equal(r.gemAttackDelta,r.baseAttack+r.otherAttack);assert.equal(r.gemHealthDelta,r.baseHealth+r.otherHealth);assert.ok(r.actualAttackDelta>=r.gemAttackDelta);assert.ok(r.actualHealthDelta>=r.gemHealthDelta);}
}
console.log("R264_FULL_ARCHIVE_VERIFIED",sha(raw),sha(read(at("-raw.jsonl.gz"))));
