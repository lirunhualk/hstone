import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {createHeadlessLobbyGame,advanceHeadlessGame,advanceHeadlessGameWithTrinketOfferDiagnostics,advanceHeadlessGameWithRepeatTriggerDiagnostics,type RepeatTriggerReceipt,type AiTrinketOfferDiagnostic,getTrinketDefinition,type GameState} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V252_ROSTER_VERSION as N,S15_YOGG_PASTRY_ID,S15_BOOM_PORTRAIT_ID} from "../lib/game/s15-rotation-v252.ts";
import {S15_V251_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v251.ts";
const spec={blockStart:104570001,blockSize:2000,candidateCount:2000,salt:"r303-v252-pastry-monster-native-v1"};
const sha=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex"),hash=(x:unknown)=>sha(JSON.stringify(x));
function arg(k:string){const i=process.argv.indexOf(k);assert.ok(i>=0&&process.argv[i+1],k);return process.argv[i+1];}
const base=resolve(arg("--baseline-dir")),sel=await import(pathToFileURL(resolve(base,"scripts/select-balanced-tribe-seeds.ts")).href),ledger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href),parent=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href);
const initials=(sel.hashedCandidateSeeds(spec) as number[]).slice(0,160).map(seed=>({seed,tribes:(parent.createLobbyGame(seed,undefined,F,O) as GameState).activeTribes}));
const schedule=initials.slice(0,24).map((x,i)=>({...x,old:i>=20}));
const manifest={spec,initials,schedule,maxPhases:80,policy:"20 new +4 historical unconditional initial hashed lobbies, read-only all actual standard and Orb native offers, actual phased ownership/pending and price receipts for version-specific Yogg Pastry and Monster Portrait, old historical native parity; no claim of AI strength or unsupported exact payment attribution; all saved phase state parity and fixed parent old. No policy promotion, no replay or selection by results."};
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify(manifest,null,2)+"\n",{flag:"wx"});process.exit(0);}
const protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8")),manifestBuffer=readFileSync(arg("--manifest"));assert.deepEqual(JSON.parse(manifestBuffer.toString()),manifest);assert.equal(sha(manifestBuffer),protocol.manifestSha256);



type Owned={round:number;phase:string;seat:string;id:string;counter:number};
type MonsterSnapshot={round:number;phase:string;seat:string;hand:{id:string;golden:boolean;copies:number;attack:number;health:number}[];board:{id:string;golden:boolean;copies:number;attack:number;health:number}[];stock:number};
type Row=typeof schedule[number]&{monsterSnapshots:MonsterSnapshot[];phases:number;saves:number;parity:number;offers:AiTrinketOfferDiagnostic[];receipts:RepeatTriggerReceipt[];owned:Owned[];pending:string[];trajectory:string;status:string};
const trackedCard=(card:string)=>[S15_YOGG_PASTRY_ID,S15_BOOM_PORTRAIT_ID].includes(card);
const tracked=(id:string)=>trackedCard(getTrinketDefinition(id).cardId);
const price=(old:boolean,card:string)=>card===S15_YOGG_PASTRY_ID?(old?5:3):(old?2:4);
function verifyRow(r:Row){
 assert.equal(r.status,"gameOver");assert.equal(r.phases,r.saves);assert.equal(r.phases,r.parity);
 for(const offer of r.offers){assert.equal(new Set(offer.options.map(x=>x.id)).size,offer.options.length);if(offer.chosenId)assert.ok(offer.options.some(x=>x.id===offer.chosenId&&x.affordable));}
 for(const offer of r.offers)for(const x of offer.options.filter(x=>tracked(x.id)))assert.equal(x.cost,price(r.old,getTrinketDefinition(x.id).cardId));
 for(const receipt of r.receipts){assert.ok(trackedCard(receipt.cardId));if(receipt.kind==="offer"){assert.equal(receipt.cost,price(r.old,receipt.cardId));}if(receipt.kind==="acquire"){const source=receipt.source;assert.ok(["paid","tripPaid","orbPaid","free","souvenirCopy","mysteryCube"].includes(source),source);assert.equal(receipt.goldBefore-receipt.goldAfter,receipt.cost);assert.equal(receipt.goldSpentDelta,receipt.cost);assert.equal(receipt.cost,source==="paid"||source==="tripPaid"||source==="orbPaid"?(price(r.old,receipt.cardId)):0);}}

 for(const m of r.monsterSnapshots){assert.equal(m.stock,0);assert.ok(m.hand.concat(m.board).every(x=>x.copies===0));}
 for(const x of r.owned){assert.ok(tracked(x.id));assert.ok(getTrinketDefinition(x.id).cardId===S15_YOGG_PASTRY_ID?x.counter>=1&&x.counter<=7:x.counter===0);}
}
function sum(rows:Row[],rawSha256:string){
 assert.deepEqual(rows.map(r=>({seed:r.seed,tribes:r.tribes,old:r.old})),schedule);rows.forEach(verifyRow);
 function detail(old:boolean){const g=rows.filter(r=>r.old===old),all=g.flatMap(r=>r.offers),trackedOffers=all.filter(o=>o.options.some(x=>tracked(x.id)));return {games:g.length,phases:g.reduce((s,r)=>s+r.phases,0),saveChecks:g.reduce((s,r)=>s+r.saves,0),parityChecks:g.reduce((s,r)=>s+r.parity,0),nativeOffers:all.length,lesserOffers:all.filter(x=>x.tier==="lesser").length,trackedOffers:trackedOffers.length,trackedAffordable:trackedOffers.filter(x=>x.options.some(o=>tracked(o.id)&&o.affordable)).length,trackedChosen:trackedOffers.filter(x=>x.chosenId&&tracked(x.chosenId)).length,trackedOwners:g.reduce((s,r)=>s+new Set(r.owned.map(x=>x.seat+"|"+x.id)).size,0),trackedOwnerPhases:g.reduce((s,r)=>s+r.owned.length,0),trackedPending:g.reduce((s,r)=>s+r.pending.length,0),nativeReceipts:g.flatMap(r=>r.receipts).length,monsterPhysicalSnapshots:g.reduce((n,r)=>n+r.monsterSnapshots.length,0),nativeAcquireReceipts:g.flatMap(r=>r.receipts).filter(r=>r.kind==="acquire"),perCard:[S15_YOGG_PASTRY_ID,S15_BOOM_PORTRAIT_ID].map(cardId=>({cardId,offers:all.filter(o=>o.options.some(x=>getTrinketDefinition(x.id).cardId===cardId)).length,affordable:all.filter(o=>o.options.some(x=>getTrinketDefinition(x.id).cardId===cardId&&x.affordable)).length,chosen:all.filter(o=>o.chosenId&&getTrinketDefinition(o.chosenId).cardId===cardId).length,ownerPhases:g.reduce((n,r)=>n+r.owned.filter(x=>getTrinketDefinition(x.id).cardId===cardId).length,0)})),profiles:[...new Set(all.map(o=>o.profile))],sources:[...new Set(all.map(o=>o.source))]};}
 return {new:detail(false),old:detail(true),rawSha256,formalAiPromotion:false};
}
if(process.argv.includes("--verify-archive")){const packed=readFileSync(arg("--gzip")),raw=gunzipSync(packed),report=JSON.parse(readFileSync(arg("--report"),"utf8"));assert.deepEqual(sum(raw.toString().trimEnd().split("\n").map(l=>JSON.parse(l)) as Row[],sha(raw)),report);console.log("R303_ARCHIVE_VERIFIED",sha(raw),sha(packed));process.exit(0);}
ledger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});
const rawPath=arg("--raw"),reportPath=arg("--report");writeFileSync(rawPath,"",{flag:"wx"});const rows:Row[]=[];
for(const r of schedule){
 let s=createHeadlessLobbyGame(r.seed,undefined,F,r.old?O:N),p0=r.old?parent.createHeadlessLobbyGame(r.seed,undefined,F,O):null;
 assert.deepEqual(s.activeTribes,r.tribes);const initialOld=parent.createHeadlessLobbyGame(r.seed,undefined,F,O) as GameState;assert.deepEqual(s.pool,initialOld.pool);assert.deepEqual(s.spellPool,initialOld.spellPool);if(p0)assert.deepEqual(s,p0);
 let phases=0,saves=0,parity=0;const offers:AiTrinketOfferDiagnostic[]=[],receipts:RepeatTriggerReceipt[]=[],owned:Owned[]=[],monsterSnapshots:MonsterSnapshot[]=[],pending:string[]=[],trajectory=createHash("sha256");
 while(s.phase!=="gameOver"&&phases<80){const before=hash(s),ctrl=advanceHeadlessGame(s),next=advanceHeadlessGameWithTrinketOfferDiagnostics(s,receipt=>offers.push(receipt));assert.equal(hash(s),before);assert.deepEqual(next,ctrl);const withCore=advanceHeadlessGameWithRepeatTriggerDiagnostics(s,r=>{if(trackedCard(r.cardId))receipts.push(r);});assert.deepEqual(withCore,ctrl);assert.equal(hash(s),before);parity++;
 if(p0){p0=parent.advanceHeadlessGame(p0);assert.deepEqual(next,p0);}assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(next))));for(const p of next.players)for(const id of p.trinketIds.filter(tracked))owned.push({round:next.round,phase:next.phase,seat:p.id,id,counter:p.trinketCounters[id]??0});for(const p of next.players){const snap=(cards:GameState["players"][number]["hand"])=>cards.flatMap(c=>c.kind==="minion"&&c.definitionId==="BG31_176"?[{id:c.instanceId,golden:c.golden,copies:c.poolCopies,attack:c.attack,health:c.health}]:[]);const hand=snap(p.hand),board=snap(p.board);if(hand.length||board.length)monsterSnapshots.push({round:next.round,phase:next.phase,seat:p.id,hand,board,stock:next.pool.BG31_176??0});}if(next.pendingInteraction?.kind==="trinketChoice")pending.push(...next.pendingInteraction.optionIds.filter(tracked));
 saves++;s=next;trajectory.update(hash(s));phases++;}
 const row:Row={...r,monsterSnapshots,phases,saves,parity,offers,receipts,owned,pending,trajectory:trajectory.digest("hex"),status:s.phase};verifyRow(row);rows.push(row);appendFileSync(rawPath,JSON.stringify(row)+"\n");console.log("R303",r.seed,r.old,phases,offers.length,owned.length);
}
writeFileSync(reportPath,JSON.stringify(sum(rows,sha(readFileSync(rawPath))),null,2)+"\n",{flag:"wx"});
