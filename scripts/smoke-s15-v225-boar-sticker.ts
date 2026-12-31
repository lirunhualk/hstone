import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {createHeadlessLobbyGame,advanceHeadlessGame,advanceHeadlessGameWithBoarStickerDiagnostics,type BoarStickerReceipt,type GameState} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V225_ROSTER_VERSION as N,S15_LESSER_BOAR_ID as S,S15_GREATER_BOAR_ID as T,boarStickerPrice} from "../lib/game/s15-rotation-v225.ts";
import {S15_V224_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v224.ts";
const spec={blockStart:104170001,blockSize:2000,candidateCount:2000,salt:"r264-v225-boar-sticker-native-v1"};
const sha=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex"),hash=(x:unknown)=>sha(JSON.stringify(x));
function arg(k:string){const i=process.argv.indexOf(k);assert.ok(i>=0&&process.argv[i+1],k);return process.argv[i+1];}
const base=resolve(arg("--baseline-dir")),sel=await import(pathToFileURL(resolve(base,"scripts/select-balanced-tribe-seeds.ts")).href),ledger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href),parent=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href);
const initials=(sel.hashedCandidateSeeds(spec) as number[]).slice(0,160).map(seed=>({seed,tribes:(parent.createLobbyGame(seed,undefined,F,O) as GameState).activeTribes}));
const schedule=initials.slice(0,24).map((x,i)=>({...x,old:i>=20}));
const manifest={spec,initials,schedule,maxPhases:80,policy:"20 new +4 historical unconditional initial hashed lobbies, read-only true native Boar Sticker real offers, acquisition, native actual grant/capacity and hand-gem pulses; all saved phase state parity and fixed parent old. No policy promotion, no replay or selection by results."};
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify(manifest,null,2)+"\n",{flag:"wx"});process.exit(0);}
const protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8")),manifestBuffer=readFileSync(arg("--manifest"));assert.deepEqual(JSON.parse(manifestBuffer.toString()),manifest);assert.equal(sha(manifestBuffer),protocol.manifestSha256);



type Row=typeof schedule[number]&{phases:number;saves:number;parity:number;receipts:BoarStickerReceipt[];trajectory:string;status:string};
function verifyReceipt(r:BoarStickerReceipt,old:boolean){
 if(r.kind==="handPulse"){assert.ok(r.owners.length>0&&r.owners.every(o=>o.cardId===S||o.cardId===T));assert.equal(r.gemAttackDelta,r.baseAttack+r.otherAttack);assert.equal(r.gemHealthDelta,r.baseHealth+r.otherHealth);assert.ok(r.actualAttackDelta>=r.gemAttackDelta);assert.ok(r.actualHealthDelta>=r.gemHealthDelta);return;}
 assert.ok(r.cardId===S||r.cardId===T);const cost=boarStickerPrice(r.cardId,old?O:N);
 if(r.kind==="offer"){assert.equal(r.cost,cost);if(r.chosen)assert.ok(r.affordable);}
 if(r.kind==="acquire"){const paid=r.source==="paid"||r.source==="tripPaid"||r.source==="orbPaid";assert.equal(r.cost,paid?cost:0);assert.equal(r.goldBefore-r.goldAfter,r.cost);assert.equal(r.goldSpentDelta,r.cost);}
 if(r.kind==="grant"){assert.equal(r.requested,r.cardId===S?3:5);assert.equal(r.added,Math.min(r.requested,10-r.handBefore));assert.equal(r.handAfter-r.handBefore,r.added);assert.equal(r.gemIds.length,r.added);assert.equal(new Set(r.gemIds).size,r.added);assert.equal(r.attackAfter-r.attackBefore,r.cardId===S?2:3);assert.equal(r.healthAfter-r.healthBefore,r.cardId===S?1:3);}
}
function verifyRow(r:Row){assert.equal(r.status,"gameOver");assert.equal(r.phases,r.saves);assert.equal(r.phases,r.parity);for(const x of r.receipts)verifyReceipt(x,r.old);}
function sum(rows:Row[],rawSha256:string){
 assert.deepEqual(rows.map(r=>({seed:r.seed,tribes:r.tribes,old:r.old})),schedule);rows.forEach(verifyRow);
 function detail(old:boolean){const g=rows.filter(r=>r.old===old),all=g.flatMap(r=>r.receipts);
  return {games:g.length,phases:g.reduce((s,r)=>s+r.phases,0),saveChecks:g.reduce((s,r)=>s+r.saves,0),parityChecks:g.reduce((s,r)=>s+r.parity,0),quilboarLobbies:g.filter(r=>r.tribes.includes("quilboar")).length,handPulses:all.filter(r=>r.kind==="handPulse").length,byCard:[S,T].map(cardId=>{
   const offers=all.filter(r=>r.kind==="offer").filter(r=>r.cardId===cardId),acqs=all.filter(r=>r.kind==="acquire").filter(r=>r.cardId===cardId),grants=all.filter(r=>r.kind==="grant").filter(r=>r.cardId===cardId),pulses=all.filter(r=>r.kind==="handPulse").filter(r=>r.owners.some(o=>o.cardId===cardId));
   const grantedCastIds=g.flatMap(game=>{const ids=new Set(game.receipts.filter(r=>r.kind==="grant").filter(r=>r.cardId===cardId).flatMap(r=>r.gemIds.map(id=>r.seat+":"+id)));return [...new Set(game.receipts.filter(r=>r.kind==="handPulse").map(r=>r.seat+":"+r.sourceId).filter(id=>ids.has(id)))];});
   return {cardId,offers:offers.length,affordable:offers.filter(r=>r.affordable).length,chosen:offers.filter(r=>r.chosen).length,acquisitions:acqs.length,gold:acqs.reduce((s,r)=>s+r.cost,0),sources:acqs.map(r=>r.source),grants:grants.length,requested:grants.reduce((s,r)=>s+r.requested,0),added:grants.reduce((s,r)=>s+r.added,0),clipped:grants.filter(r=>r.added<r.requested).length,attackIncrease:grants.reduce((s,r)=>s+r.attackAfter-r.attackBefore,0),healthIncrease:grants.reduce((s,r)=>s+r.healthAfter-r.healthBefore,0),handPulsesWhileHeld:pulses.length,distinctGrantedGemsCast:grantedCastIds.length,profiles:[...new Set(acqs.filter(r=>r.seat!=="player-0").map(r=>r.profile))]};})};
 }return {new:detail(false),old:detail(true),rawSha256,formalAiPromotion:false};
}
if(process.argv.includes("--verify-archive")){const packed=readFileSync(arg("--gzip")),raw=gunzipSync(packed),report=JSON.parse(readFileSync(arg("--report"),"utf8"));assert.deepEqual(sum(raw.toString().trimEnd().split("\n").map(l=>JSON.parse(l)) as Row[],sha(raw)),report);console.log("R264_ARCHIVE_VERIFIED",sha(raw),sha(packed));process.exit(0);}
ledger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});
const rawPath=arg("--raw"),reportPath=arg("--report");writeFileSync(rawPath,"",{flag:"wx"});const rows:Row[]=[];
for(const r of schedule){
 let s=createHeadlessLobbyGame(r.seed,undefined,F,r.old?O:N),p0=r.old?parent.createHeadlessLobbyGame(r.seed,undefined,F,O):null;
 assert.deepEqual(s.activeTribes,r.tribes);const initialOld=parent.createHeadlessLobbyGame(r.seed,undefined,F,O) as GameState;assert.deepEqual(s.pool,initialOld.pool);assert.deepEqual(s.spellPool,initialOld.spellPool);if(p0)assert.deepEqual(s,p0);
 let phases=0,saves=0,parity=0;const receipts:BoarStickerReceipt[]=[],trajectory=createHash("sha256");
 while(s.phase!=="gameOver"&&phases<80){const before=hash(s),ctrl=advanceHeadlessGame(s),next=advanceHeadlessGameWithBoarStickerDiagnostics(s,receipt=>{verifyReceipt(receipt,r.old);receipts.push(receipt);});assert.equal(hash(s),before);assert.deepEqual(next,ctrl);parity++;if(p0){p0=parent.advanceHeadlessGame(p0);assert.deepEqual(next,p0);}assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(next))));saves++;s=next;trajectory.update(hash(s));phases++;}
 const row:Row={...r,phases,saves,parity,receipts,trajectory:trajectory.digest("hex"),status:s.phase};verifyRow(row);rows.push(row);appendFileSync(rawPath,JSON.stringify(row)+"\n");console.log("R264",r.seed,r.old,phases,receipts.length);
}
writeFileSync(reportPath,JSON.stringify(sum(rows,sha(readFileSync(rawPath))),null,2)+"\n",{flag:"wx"});
