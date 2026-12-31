import {getMinionDefinition} from "../lib/game/content.ts";
/** Independent exact frozen source and original raw receipt verification without replay. */
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {gunzipSync} from "node:zlib";
import {execFileSync} from "node:child_process";
const p="docs/card-pool-research/2027-01-01-v226-mech-combat",at=x=>p+x,read=x=>readFileSync(x),parse=x=>JSON.parse(read(x)),sha=x=>createHash("sha256").update(x).digest("hex");
const protocol=parse(at("-protocol.json")),manifest=parse(at("-seeds.json")),report=parse(at("-report.json")),raw=gunzipSync(read(at("-raw.jsonl.gz")));
assert.equal(sha(read(at("-seeds.json"))),protocol.manifestSha256);assert.equal(sha(read(at("-evidence.json"))),protocol.evidenceSha256);assert.equal(sha(raw),report.rawSha256);assert.equal(report.formalAiPromotion,false);
for(const [name,want] of Object.entries(protocol.sources)){const b=name==="scripts/ai-seed-ledger.ts"?execFileSync("git",["show",protocol.baseCommit+":"+name]):read(name);assert.equal(sha(b),want,name);}
const rows=raw.toString().trimEnd().split("\n").map(JSON.parse),S="BG30_MagicItem_303",T="BG30_MagicItem_545";assert.equal(rows.length,24);assert.deepEqual(rows.map(r=>({seed:r.seed,tribes:r.tribes,old:r.old})),manifest.schedule);
for(const old of [false,true]){
 const games=rows.filter(r=>r.old===old),expected=report[old?"old":"new"];assert.equal(games.length,old?4:20);const receipts=games.flatMap(r=>r.receipts);
 assert.equal(games.reduce((s,g)=>s+g.phases,0),expected.phases);for(const g of games){assert.equal(g.status,"gameOver");assert.equal(g.phases,g.parity);assert.equal(g.phases,g.saves);assert.ok(g.phases>0&&g.phases<=80);}
 for(const cardId of [S,T]){
  const price=old?(cardId===S?1:4):0,offers=receipts.filter(r=>r.kind==="offer"&&r.cardId===cardId),acq=receipts.filter(r=>r.kind==="acquire"&&r.cardId===cardId),armed=receipts.filter(r=>r.kind==="armed"&&r.cardId===cardId),summons=receipts.filter(r=>r.kind==="summon"&&r.cardId===cardId),deaths=receipts.filter(r=>r.kind==="avenge"&&r.cardId===cardId),rewards=receipts.filter(r=>r.kind==="reward"&&r.cardId===cardId),stats=expected.byCard.find(r=>r.cardId===cardId);assert.ok(stats);
  assert.equal(offers.length,stats.offers);assert.equal(offers.filter(r=>r.affordable).length,stats.affordable);assert.equal(offers.filter(r=>r.chosen).length,stats.chosen);assert.equal(acq.length,stats.acquisitions);assert.equal(acq.reduce((s,r)=>s+r.cost,0),stats.gold);assert.deepEqual(acq.map(r=>r.source),stats.sources);
  assert.equal(armed.length,stats.armed);assert.equal(armed.filter(r=>r.boardSize===7).length,stats.armedFull);assert.equal(summons.length,stats.summons);assert.equal(summons.filter(r=>r.ghost).length,stats.ghostSummons);
  assert.equal(deaths.length,stats.deaths);assert.equal(deaths.filter(r=>r.triggered).length,stats.avengeTriggers);assert.equal(deaths.filter(r=>r.triggered&&r.ghost).length,stats.ghostTriggers);assert.equal(rewards.length,stats.rewards);for(const status of ["added","handFull","noCandidate","noOwner"])assert.equal(rewards.filter(r=>r.result===status).length,stats[status]);
  for(const r of offers){assert.equal(r.cost,price);if(r.chosen)assert.ok(r.affordable);}
  for(const r of acq){const paid=["paid","tripPaid","orbPaid"].includes(r.source);assert.equal(r.cost,paid?price:0);assert.equal(r.goldBefore-r.goldAfter,r.cost);assert.equal(r.goldSpentDelta,r.cost);}
  for(const r of armed){assert.equal(cardId,S);assert.ok(r.boardSize<=7);}
  for(const r of summons){assert.equal(cardId,S);assert.ok(r.boardBefore<7);assert.equal(r.armedAfter,0);assert.ok(r.openingResolved&&r.minion);assert.equal(r.minion.definitionId,"s15-BG_TTN_401");assert.equal(r.minion.poolCopies,0);}
  for(const r of deaths){assert.equal(cardId,T);assert.ok(r.before>=0&&r.before<=2);assert.equal(r.after,(r.before+1)%3);assert.equal(r.triggered,r.before===2);}
  for(const r of rewards){assert.equal(cardId,T);if(r.result==="added"){assert.ok(!r.ghost&&r.minion&&r.ownerTier!==null);assert.ok(r.minion.tier<=r.ownerTier);assert.ok(getMinionDefinition(r.minion.definitionId).magnetic);assert.equal(r.minion.poolCopies,0);assert.equal(r.minion.poolAfter,r.minion.poolBefore);}else{assert.equal(r.minion,null);if(r.ghost)assert.equal(r.result,"noOwner");if(r.result==="handFull")assert.equal(r.handBefore,10);}}

 }
}
console.log("R266_FULL_ARCHIVE_VERIFIED",sha(raw),sha(read(at("-raw.jsonl.gz"))));
