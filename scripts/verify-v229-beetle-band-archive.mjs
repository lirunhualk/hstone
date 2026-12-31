/** Independent exact frozen source and original raw receipt verification without replay. */
import assert from "node:assert/strict";
import ts from "typescript";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {gunzipSync} from "node:zlib";
import {execFileSync} from "node:child_process";
const p="docs/card-pool-research/2027-01-01-v229-beetle-band",at=x=>p+x,read=x=>readFileSync(x),parse=x=>JSON.parse(read(x)),sha=x=>createHash("sha256").update(x).digest("hex");
const protocol=parse(at("-protocol.json")),manifest=parse(at("-seeds.json")),report=parse(at("-report.json")),raw=gunzipSync(read(at("-raw.jsonl.gz")));
assert.equal(sha(read(at("-seeds.json"))),protocol.manifestSha256);assert.equal(sha(read(at("-evidence.json"))),protocol.evidenceSha256);assert.equal(sha(raw),report.rawSha256);assert.equal(report.formalAiPromotion,false);
for(const [name,want] of Object.entries(protocol.sources)){let b=name==="scripts/ai-seed-ledger.ts"?execFileSync("git",["show",protocol.baseCommit+":"+name]):read(name);if(name==="tests/beetle-band-v229.test.ts"){let src=b.toString();for(const k of ["death","summon"]){const from='rows.filter((x):x is Extract<BeetleBandReceipt,{kind:"'+k+'"}>=>x.kind==="'+k+'"&&x.cardId===id&&x.seat===s.players[0].id)',to='rows.filter(x=>x.kind==="'+k+'"&&x.cardId===id&&x.seat===s.players[0].id)';assert.equal(src.split(from).length,2);src=src.replace(from,to);}const compile=x=>ts.transpileModule(x,{compilerOptions:{target:ts.ScriptTarget.ESNext,module:ts.ModuleKind.ESNext}}).outputText;let candidateJS=compile(b.toString());for(const k of ["death","summon"]){const needle='rows.filter((x) => x.kind === "'+k+'" && x.cardId === id && x.seat === s.players[0].id)';assert.equal(candidateJS.split(needle).length,2);candidateJS=candidateJS.replace(needle,needle.replace("(x) =>","x =>"));}assert.equal(candidateJS,compile(src));b=Buffer.from(src);}assert.equal(sha(b),want,name);}
const rows=raw.toString().trimEnd().split("\n").map(JSON.parse),S="BG32_MagicItem_860",T="BG32_MagicItem_860t";assert.equal(rows.length,24);assert.deepEqual(rows.map(r=>({seed:r.seed,tribes:r.tribes,old:r.old})),manifest.schedule);
for(const old of [false,true]){
 const games=rows.filter(r=>r.old===old),expected=report[old?"old":"new"];assert.equal(games.length,old?4:20);const receipts=games.flatMap(r=>r.receipts);
 assert.equal(games.reduce((s,g)=>s+g.phases,0),expected.phases);for(const g of games){assert.equal(g.status,"gameOver");assert.equal(g.phases,g.parity);assert.equal(g.phases,g.saves);assert.ok(g.phases>0&&g.phases<=80);}
 for(const cardId of [S,T]){
  const price=cardId===S?0:old?5:4,threshold=cardId===S?5:old?7:8,count=cardId===S?1:2,offers=receipts.filter(r=>r.kind==="offer"&&r.cardId===cardId),acq=receipts.filter(r=>r.kind==="acquire"&&r.cardId===cardId),deaths=receipts.filter(r=>r.kind==="death"&&r.cardId===cardId),summons=receipts.filter(r=>r.kind==="summon"&&r.cardId===cardId),stats=expected.byCard.find(r=>r.cardId===cardId);assert.ok(stats);
  assert.equal(offers.length,stats.offers);assert.equal(offers.filter(r=>r.affordable).length,stats.affordable);assert.equal(offers.filter(r=>r.chosen).length,stats.chosen);assert.equal(acq.length,stats.acquisitions);assert.equal(acq.reduce((s,r)=>s+r.cost,0),stats.gold);assert.deepEqual(acq.map(r=>r.source),stats.sources);
  assert.equal(deaths.length,stats.deaths);assert.equal(deaths.filter(r=>r.triggered).length,stats.triggers);assert.equal(deaths.filter(r=>r.ghost&&r.triggered).length,stats.ghostTriggers);
  assert.equal(summons.length,stats.summonAttempts);assert.equal(summons.filter(r=>r.result==="inserted").length,stats.inserted);assert.equal(summons.filter(r=>r.result==="full").length,stats.full);assert.equal(summons.filter(r=>r.ghost&&r.result==="inserted").length,stats.ghostInserted);assert.equal(summons.filter(r=>r.card&&(r.card.bonusAttack>0||r.card.bonusHealth>0)).length,stats.grown);
  for(const r of offers){assert.equal(r.cost,price);if(r.chosen)assert.ok(r.affordable);}
  for(const r of acq){const paid=["paid","tripPaid","orbPaid"].includes(r.source);assert.equal(r.cost,paid?price:0);assert.equal(r.goldBefore-r.goldAfter,r.cost);assert.equal(r.goldSpentDelta,r.cost);}
  for(const r of deaths){assert.equal(r.threshold,threshold);assert.ok(r.before>=0&&r.before<threshold);assert.equal(r.after,(r.before+1)%threshold);assert.equal(r.triggered,r.before===threshold-1);}
  for(const r of summons){assert.ok(r.index>=0&&r.index<count);if(r.result==="full"){assert.equal(r.boardBefore,7);assert.equal(r.card,null);}else{const c=r.card;assert.ok(c&&r.boardBefore<7&&c.taunt);assert.equal(c.definitionId,"live-beetle-token");assert.equal(c.poolCopies,0);assert.equal(c.attack,2+c.bonusAttack);assert.equal(c.health,2+c.bonusHealth);}}
 }
}
console.log("R270_FULL_ARCHIVE_VERIFIED",sha(raw),sha(read(at("-raw.jsonl.gz"))));
