import {getMinionDefinition,tierSevenDefinitionsForRosterVersion} from "../lib/game/content.ts";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {createHeadlessLobbyGame,advanceHeadlessGame,advanceHeadlessGameWithLateResourceDiagnostics,type LateResourceReceipt,type GameState} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V228_ROSTER_VERSION as N,S15_SINSTONE_ID as S,S15_PAGLE_ROD_ID as T,lateResourceTrinketPrice} from "../lib/game/s15-rotation-v228.ts";
import {S15_V227_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v227.ts";
const spec={blockStart:104230001,blockSize:2000,candidateCount:2000,salt:"r269-v228-late-resource-native-recovery-v1"};
const sha=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex"),hash=(x:unknown)=>sha(JSON.stringify(x));
function arg(k:string){const i=process.argv.indexOf(k);assert.ok(i>=0&&process.argv[i+1],k);return process.argv[i+1];}
const base=resolve(arg("--baseline-dir")),sel=await import(pathToFileURL(resolve(base,"scripts/select-balanced-tribe-seeds.ts")).href),ledger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href),parent=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href);
const initials=(sel.hashedCandidateSeeds(spec) as number[]).slice(0,160).map(seed=>({seed,tribes:(parent.createLobbyGame(seed,undefined,F,O) as GameState).activeTribes}));
const schedule=initials.slice(0,24).map((x,i)=>({...x,old:i>=20}));
const manifest={spec,initials,schedule,maxPhases:80,policy:"20 new +4 historical unconditional initial hashed lobbies, read-only true native late resource trinket actual offers, acquisition, native tier7 grants and exact Discover copy receipts; all saved phase state parity and fixed parent old. No policy promotion, no replay or selection by results."};
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify(manifest,null,2)+"\n",{flag:"wx"});process.exit(0);}
const protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8")),manifestBuffer=readFileSync(arg("--manifest"));assert.deepEqual(JSON.parse(manifestBuffer.toString()),manifest);assert.equal(sha(manifestBuffer),protocol.manifestSha256);



type Row=typeof schedule[number]&{phases:number;saves:number;parity:number;receipts:LateResourceReceipt[];trajectory:string;status:string};
function verifyReceipt(r:LateResourceReceipt,old:boolean){
 assert.ok(r.cardId===S||r.cardId===T);const cost=lateResourceTrinketPrice(r.cardId,old?O:N);
 if(r.kind==="offer"){assert.equal(r.cost,cost);if(r.chosen)assert.ok(r.affordable);}
 if(r.kind==="acquire"){const paid=r.source==="paid"||r.source==="tripPaid"||r.source==="orbPaid";assert.equal(r.cost,paid?cost:0);assert.equal(r.goldBefore-r.goldAfter,r.cost);assert.equal(r.goldSpentDelta,r.cost);}
 if(r.kind==="rod"){assert.equal(r.cardId,T);if(r.result==="created"){const c=r.card;assert.ok(c&&r.handBefore<10);assert.equal(c.tier,7);assert.equal(c.poolCopies,0);assert.equal(c.poolBefore,c.poolAfter);const d=getMinionDefinition(c.definitionId),tribes=[...(d.tribes??(d.tribe==="neutral"?[]:[d.tribe])),...(d.associatedTribes??[])];assert.ok(tierSevenDefinitionsForRosterVersion(old?O:N).some(x=>x.id===c.definitionId));assert.ok(!tribes.length||tribes.includes("all")||tribes.some(t=>r.activeTribes.includes(t)));}else{assert.equal(r.card,null);if(r.result==="handFull")assert.equal(r.handBefore,10);}}
 if(r.kind==="discover"){assert.equal(r.cardId,S);assert.ok(r.before>=0&&r.before<=2);assert.equal(r.after,Math.min(2,r.before+1));assert.equal(r.poolAfterAdd,r.poolBefore);if(r.before===2){assert.equal(r.copy,null);assert.equal(r.added,false);}else{const c=r.copy;assert.ok(c);assert.notEqual(c.id,r.selected.id);assert.equal(c.definitionId,r.selected.definitionId);assert.equal(c.kind,r.selected.kind);assert.equal(c.golden,r.selected.golden);assert.equal(c.playableFromRound,r.selected.playableFromRound);if(c.kind==="minion")assert.equal(c.poolCopies,0);assert.equal(r.added,r.handBefore<10);}}


}
function verifyRow(r:Row){assert.equal(r.status,"gameOver");assert.equal(r.phases,r.saves);assert.equal(r.phases,r.parity);for(const x of r.receipts)verifyReceipt(x,r.old);}
function sum(rows:Row[],rawSha256:string){
 assert.deepEqual(rows.map(r=>({seed:r.seed,tribes:r.tribes,old:r.old})),schedule);rows.forEach(verifyRow);
 function detail(old:boolean){const g=rows.filter(r=>r.old===old),all=g.flatMap(r=>r.receipts);
  return {games:g.length,phases:g.reduce((s,r)=>s+r.phases,0),saveChecks:g.reduce((s,r)=>s+r.saves,0),parityChecks:g.reduce((s,r)=>s+r.parity,0),byCard:[S,T].map(cardId=>{
   const offers=all.filter(r=>r.kind==="offer").filter(r=>r.cardId===cardId),acqs=all.filter(r=>r.kind==="acquire").filter(r=>r.cardId===cardId),rod=all.filter(r=>r.kind==="rod").filter(r=>r.cardId===cardId),disc=all.filter(r=>r.kind==="discover").filter(r=>r.cardId===cardId);
   return {cardId,offers:offers.length,affordable:offers.filter(r=>r.affordable).length,chosen:offers.filter(r=>r.chosen).length,acquisitions:acqs.length,gold:acqs.reduce((s,r)=>s+r.cost,0),sources:acqs.map(r=>r.source),rodAttempts:rod.length,rodCreated:rod.filter(r=>r.result==="created").length,rodStartCreated:rod.filter(r=>r.result==="created"&&r.origin==="start").length,rodFull:rod.filter(r=>r.result==="handFull").length,rodNoCandidate:rod.filter(r=>r.result==="noCandidate").length,discoverEvents:disc.length,discoverAdded:disc.filter(r=>r.added).length,discoverMinionCopies:disc.filter(r=>r.added&&r.copy?.kind==="minion").length,discoverFull:disc.filter(r=>r.before<2&&!r.added).length,discoverExhausted:disc.filter(r=>r.before===2).length,discoverSharedOriginal:disc.filter(r=>r.added&&(r.selected.poolCopies??0)>0).length,profiles:[...new Set(acqs.filter(r=>r.seat!=="player-0").map(r=>r.profile))]};})};
 }return {new:detail(false),old:detail(true),rawSha256,formalAiPromotion:false};
}
if(process.argv.includes("--verify-archive")){const packed=readFileSync(arg("--gzip")),raw=gunzipSync(packed),report=JSON.parse(readFileSync(arg("--report"),"utf8"));assert.deepEqual(sum(raw.toString().trimEnd().split("\n").map(l=>JSON.parse(l)) as Row[],sha(raw)),report);console.log("R269_ARCHIVE_VERIFIED",sha(raw),sha(packed));process.exit(0);}
ledger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});
const rawPath=arg("--raw"),reportPath=arg("--report");writeFileSync(rawPath,"",{flag:"wx"});const rows:Row[]=[];
for(const r of schedule){
 let s=createHeadlessLobbyGame(r.seed,undefined,F,r.old?O:N),p0=r.old?parent.createHeadlessLobbyGame(r.seed,undefined,F,O):null;
 assert.deepEqual(s.activeTribes,r.tribes);const initialOld=parent.createHeadlessLobbyGame(r.seed,undefined,F,O) as GameState;assert.deepEqual(s.pool,initialOld.pool);assert.deepEqual(s.spellPool,initialOld.spellPool);if(p0)assert.deepEqual(s,p0);
 let phases=0,saves=0,parity=0;const receipts:LateResourceReceipt[]=[],trajectory=createHash("sha256");
 while(s.phase!=="gameOver"&&phases<80){const before=hash(s),ctrl=advanceHeadlessGame(s),next=advanceHeadlessGameWithLateResourceDiagnostics(s,receipt=>{verifyReceipt(receipt,r.old);receipts.push(receipt);});assert.equal(hash(s),before);assert.deepEqual(next,ctrl);parity++;if(p0){p0=parent.advanceHeadlessGame(p0);assert.deepEqual(next,p0);}assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(next))));saves++;s=next;trajectory.update(hash(s));phases++;}
 const row:Row={...r,phases,saves,parity,receipts,trajectory:trajectory.digest("hex"),status:s.phase};verifyRow(row);rows.push(row);appendFileSync(rawPath,JSON.stringify(row)+"\n");console.log("R269",r.seed,r.old,phases,receipts.length);
}
writeFileSync(reportPath,JSON.stringify(sum(rows,sha(readFileSync(rawPath))),null,2)+"\n",{flag:"wx"});
