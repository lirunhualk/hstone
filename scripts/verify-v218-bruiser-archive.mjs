/** Independent offline verification of all 24 original, unreplayed natural games. */
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {gunzipSync} from "node:zlib";
import {execFileSync} from "node:child_process";
const p="docs/card-pool-research/2026-12-31-v218-bruiser",at=x=>p+x;
const read=x=>readFileSync(x),parse=x=>JSON.parse(read(x)),sha=x=>createHash("sha256").update(x).digest("hex");
const protocol=parse(at("-protocol.json")),manifest=parse(at("-seeds.json")),report=parse(at("-report.json")),raw=gunzipSync(read(at("-raw.jsonl.gz")));
assert.equal(sha(read(at("-seeds.json"))),protocol.manifestSha256);assert.equal(sha(read(at("-evidence.json"))),protocol.evidenceSha256);
for(const [name,want] of Object.entries(protocol.sources)){
 const bytes=name==="scripts/ai-seed-ledger.ts"?execFileSync("git",["show",protocol.baseCommit+":"+name]):read(name);
 assert.equal(sha(bytes),want,name);
}
assert.equal(sha(raw),report.rawSha256);const rows=raw.toString().trimEnd().split("\n").map(l=>JSON.parse(l));
assert.equal(rows.length,24);assert.deepEqual(rows.map(r=>({seed:r.seed,tribes:r.tribes,old:r.old})),manifest.schedule);
for(const row of rows){
 assert.equal(row.status,"gameOver");assert.equal(row.phases,row.saves);assert.equal(row.phases,row.parity);
 assert.ok(row.phases>0&&row.phases<=80);assert.equal(row.initialPool,row.tribes.includes("naga")?11:0);
 for(const u of row.snapshots){
  const factor=u.golden?2:1;assert.equal(u.whereverAttack,u.count*(row.old?1:2)*factor);assert.equal(u.whereverHealth,u.count*factor);assert.ok(["shop","hand","board"].includes(u.zone));
 }
 for(const u of row.purchases){assert.equal(u.definitionId,row.old?"BG35_921":"s15-BG35_921");assert.equal(u.cardTier,4);assert.ok(u.cost>=0&&Number.isInteger(u.cost));}
}
function summary(old){
 const games=rows.filter(r=>r.old===old),ss=games.flatMap(r=>r.snapshots),purchases=games.flatMap(r=>r.purchases),ai=purchases.filter(x=>x.seat!=="player-0");
 return {games:games.length,phases:games.reduce((s,r)=>s+r.phases,0),saveChecks:games.reduce((s,r)=>s+r.saves,0),parityChecks:games.reduce((s,r)=>s+r.parity,0),nagaLobbies:games.filter(g=>g.tribes.includes("naga")).length,initialPoolCount:games.map(g=>g.initialPool),observations:ss.length,byZone:Object.fromEntries(["board","shop","hand"].map(z=>[z,ss.filter(x=>x.zone===z).length])),goldenObservations:ss.filter(x=>x.golden).length,frozenShopObservations:ss.filter(x=>x.zone==="shop"&&x.frozen).length,generatedObservations:ss.filter(x=>!x.poolCopies).length,maxHistory:Math.max(0,...ss.map(x=>x.count)),purchases:purchases.length,formalAiPurchases:ai.length,formalAiPlayed:ai.filter(x=>x.firstRecruitPlayed||x.outcome==="played").length,formalSeatProfiles:[...new Set(ai.map(x=>x.profile))],allFinished:games.every(r=>r.status==="gameOver")};
}
assert.deepEqual(report,{new:summary(false),old:summary(true),rawSha256:sha(raw),formalAiPromotion:false});console.log("R254_FULL_ARCHIVE_VERIFIED",sha(raw),sha(read(at("-raw.jsonl.gz"))));
