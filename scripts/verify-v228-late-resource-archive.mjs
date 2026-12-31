import {getMinionDefinition,tierSevenDefinitionsForRosterVersion} from "../lib/game/content.ts";
import {S15_V228_ROSTER_VERSION as N} from "../lib/game/s15-rotation-v228.ts";
import {S15_V227_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v227.ts";
/** Independent exact frozen source and original raw receipt verification without replay. */
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {gunzipSync} from "node:zlib";
import {execFileSync} from "node:child_process";
const p="docs/card-pool-research/2027-01-01-v228-late-resource",at=x=>p+x,read=x=>readFileSync(x),parse=x=>JSON.parse(read(x)),sha=x=>createHash("sha256").update(x).digest("hex");
const protocol=parse(at("-protocol.json")),manifest=parse(at("-seeds.json")),report=parse(at("-report.json")),raw=gunzipSync(read(at("-raw.jsonl.gz")));
assert.equal(sha(read(at("-seeds.json"))),protocol.manifestSha256);assert.equal(sha(read(at("-evidence.json"))),protocol.evidenceSha256);assert.equal(sha(raw),report.rawSha256);assert.equal(report.formalAiPromotion,false);
for(const [name,want] of Object.entries(protocol.sources)){const b=name==="scripts/ai-seed-ledger.ts"?execFileSync("git",["show",protocol.baseCommit+":"+name]):read(name);assert.equal(sha(b),want,name);}
const interruptedProtocol=parse(at("-interrupted-protocol.json")),interruptedManifest=parse(at("-interrupted-seeds.json")),interruptedRaw=gunzipSync(read(at("-interrupted-raw.jsonl.gz")));
assert.equal(sha(read(at("-interrupted-seeds.json"))),interruptedProtocol.manifestSha256);
assert.equal(sha(read(at("-interrupted-audit-source.txt"))),interruptedProtocol.sources["scripts/smoke-s15-v228-late-resource.ts"]);
assert.equal(sha(interruptedRaw),protocol.interrupted.rawSha256);const oldRows=interruptedRaw.toString().trimEnd().split("\n").map(JSON.parse);assert.equal(oldRows.length,21);assert.deepEqual(oldRows.map(r=>({seed:r.seed,tribes:r.tribes,old:r.old})),interruptedManifest.schedule.slice(0,21));for(const r of oldRows){assert.equal(r.status,"gameOver");assert.equal(r.phases,r.parity);assert.equal(r.phases,r.saves);}
assert.equal(protocol.interrupted.observedCompleteGames,23);assert.equal(protocol.interrupted.localBrowserObservedGreen,10);assert.equal(protocol.interrupted.finalBrowserMissingOrUnverified,2);assert.ok(interruptedProtocol.seedEnvelope[1]<protocol.seedEnvelope[0]);
const rows=raw.toString().trimEnd().split("\n").map(JSON.parse),S="BG30_MagicItem_801",T="BG30_MagicItem_993";assert.equal(rows.length,24);assert.deepEqual(rows.map(r=>({seed:r.seed,tribes:r.tribes,old:r.old})),manifest.schedule);
for(const old of [false,true]){
 const games=rows.filter(r=>r.old===old),expected=report[old?"old":"new"];assert.equal(games.length,old?4:20);const receipts=games.flatMap(r=>r.receipts);
 assert.equal(games.reduce((s,g)=>s+g.phases,0),expected.phases);for(const g of games){assert.equal(g.status,"gameOver");assert.equal(g.phases,g.parity);assert.equal(g.phases,g.saves);assert.ok(g.phases>0&&g.phases<=80);}
 for(const cardId of [S,T]){
  const price=old?(cardId===S?3:4):(cardId===S?1:3),offers=receipts.filter(r=>r.kind==="offer"&&r.cardId===cardId),acq=receipts.filter(r=>r.kind==="acquire"&&r.cardId===cardId),rod=receipts.filter(r=>r.kind==="rod"&&r.cardId===cardId),disc=receipts.filter(r=>r.kind==="discover"&&r.cardId===cardId),stats=expected.byCard.find(r=>r.cardId===cardId);assert.ok(stats);
  assert.equal(offers.length,stats.offers);assert.equal(offers.filter(r=>r.affordable).length,stats.affordable);assert.equal(offers.filter(r=>r.chosen).length,stats.chosen);assert.equal(acq.length,stats.acquisitions);assert.equal(acq.reduce((s,r)=>s+r.cost,0),stats.gold);assert.deepEqual(acq.map(r=>r.source),stats.sources);
  assert.equal(rod.length,stats.rodAttempts);assert.equal(rod.filter(r=>r.result==="created").length,stats.rodCreated);assert.equal(rod.filter(r=>r.result==="created"&&r.origin==="start").length,stats.rodStartCreated);assert.equal(rod.filter(r=>r.result==="handFull").length,stats.rodFull);assert.equal(rod.filter(r=>r.result==="noCandidate").length,stats.rodNoCandidate);
  assert.equal(disc.length,stats.discoverEvents);assert.equal(disc.filter(r=>r.added).length,stats.discoverAdded);assert.equal(disc.filter(r=>r.added&&r.copy?.kind==="minion").length,stats.discoverMinionCopies);assert.equal(disc.filter(r=>r.before<2&&!r.added).length,stats.discoverFull);assert.equal(disc.filter(r=>r.before===2).length,stats.discoverExhausted);assert.equal(disc.filter(r=>r.added&&(r.selected.poolCopies??0)>0).length,stats.discoverSharedOriginal);
  for(const r of offers){assert.equal(r.cost,price);if(r.chosen)assert.ok(r.affordable);}
  for(const r of acq){const paid=["paid","tripPaid","orbPaid"].includes(r.source);assert.equal(r.cost,paid?price:0);assert.equal(r.goldBefore-r.goldAfter,r.cost);assert.equal(r.goldSpentDelta,r.cost);}
  for(const r of rod){assert.equal(cardId,T);if(r.result==="created"){const c=r.card;assert.ok(c&&r.handBefore<10);assert.equal(c.tier,7);assert.equal(c.poolCopies,0);assert.equal(c.poolBefore,c.poolAfter);const d=getMinionDefinition(c.definitionId),tribes=[...(d.tribes??(d.tribe==="neutral"?[]:[d.tribe])),...(d.associatedTribes??[])];assert.ok(tierSevenDefinitionsForRosterVersion(old?O:N).some(x=>x.id===c.definitionId));assert.ok(!tribes.length||tribes.includes("all")||tribes.some(t=>r.activeTribes.includes(t)));}else{assert.equal(r.card,null);if(r.result==="handFull")assert.equal(r.handBefore,10);}}
  for(const r of disc){assert.equal(cardId,S);assert.ok(r.before>=0&&r.before<=2);assert.equal(r.after,Math.min(2,r.before+1));assert.equal(r.poolAfterAdd,r.poolBefore);if(r.before===2){assert.equal(r.copy,null);assert.equal(r.added,false);}else{const c=r.copy;assert.ok(c);assert.notEqual(c.id,r.selected.id);assert.equal(c.definitionId,r.selected.definitionId);assert.equal(c.kind,r.selected.kind);assert.equal(c.golden,r.selected.golden);assert.equal(c.playableFromRound,r.selected.playableFromRound);if(c.kind==="minion")assert.equal(c.poolCopies,0);assert.equal(r.added,r.handBefore<10);}}


 }
}
console.log("R269_FULL_ARCHIVE_VERIFIED",sha(raw),sha(read(at("-raw.jsonl.gz"))));
