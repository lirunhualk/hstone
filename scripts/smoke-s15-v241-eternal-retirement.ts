import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {createHeadlessLobbyGame,advanceHeadlessGame,advanceHeadlessGameWithTrinketOfferDiagnostics,type AiTrinketOfferDiagnostic,getTrinketDefinition,type GameState} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V241_ROSTER_VERSION as N,S15_V241_RETIRED_TRINKET_CARD_ID as L,S15_V241_RETIRED_MINION_ID as K} from "../lib/game/s15-rotation-v241.ts";
import {S15_V240_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v240.ts";
const spec={blockStart:104430001,blockSize:2000,candidateCount:2000,salt:"r288-v241-eternal-retirement-native-v1"};
const sha=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex"),hash=(x:unknown)=>sha(JSON.stringify(x));
function arg(k:string){const i=process.argv.indexOf(k);assert.ok(i>=0&&process.argv[i+1],k);return process.argv[i+1];}
const base=resolve(arg("--baseline-dir")),sel=await import(pathToFileURL(resolve(base,"scripts/select-balanced-tribe-seeds.ts")).href),ledger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href),parent=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href);
const initials=(sel.hashedCandidateSeeds(spec) as number[]).slice(0,160).map(seed=>({seed,tribes:(parent.createLobbyGame(seed,undefined,F,O) as GameState).activeTribes}));
const schedule=initials.slice(0,24).map((x,i)=>({...x,old:i>=20}));
const manifest={spec,initials,schedule,maxPhases:80,policy:"20 new +4 historical unconditional initial hashed lobbies, read-only all actual standard and Orb native offers, phased ownership/pending absence for retired exact Lesser, Knight zero shared stock and recorded actual zone snapshots, old historical native parity; no claim of AI strength or unsupported exact payment attribution; all saved phase state parity and fixed parent old. No policy promotion, no replay or selection by results."};
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify(manifest,null,2)+"\n",{flag:"wx"});process.exit(0);}
const protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8")),manifestBuffer=readFileSync(arg("--manifest"));assert.deepEqual(JSON.parse(manifestBuffer.toString()),manifest);assert.equal(sha(manifestBuffer),protocol.manifestSha256);



type Owned={round:number;phase:string;seat:string;id:string;counter:number};
type KnightObservation={round:number;phase:string;seat:string;zone:string;id:string;copies:number;claim:number;golden:boolean};
type Row=typeof schedule[number]&{knights:KnightObservation[];poolKeyChecks:number;phases:number;saves:number;parity:number;offers:AiTrinketOfferDiagnostic[];owned:Owned[];pending:string[];trajectory:string;status:string};
const retired=(id:string)=>getTrinketDefinition(id).cardId===L;
function verifyRow(r:Row){
 assert.equal(r.status,"gameOver");assert.equal(r.phases,r.saves);assert.equal(r.phases,r.parity);assert.equal(r.phases,r.poolKeyChecks);if(!r.old)assert.ok(r.knights.every(k=>k.copies===0&&k.claim===0));
 for(const offer of r.offers){assert.equal(new Set(offer.options.map(x=>x.id)).size,offer.options.length);if(offer.chosenId)assert.ok(offer.options.some(x=>x.id===offer.chosenId&&x.affordable));}
 if(!r.old){assert.ok(r.offers.every(o=>o.options.every(x=>!retired(x.id))));assert.deepEqual(r.owned,[]);assert.deepEqual(r.pending,[]);}
 for(const x of r.owned){assert.ok(retired(x.id));assert.ok(x.counter>=0);}
}
function sum(rows:Row[],rawSha256:string){
 assert.deepEqual(rows.map(r=>({seed:r.seed,tribes:r.tribes,old:r.old})),schedule);rows.forEach(verifyRow);
 function detail(old:boolean){const g=rows.filter(r=>r.old===old),all=g.flatMap(r=>r.offers),retiredOffers=all.filter(o=>o.options.some(x=>retired(x.id)));return {games:g.length,phases:g.reduce((s,r)=>s+r.phases,0),saveChecks:g.reduce((s,r)=>s+r.saves,0),parityChecks:g.reduce((s,r)=>s+r.parity,0),nativeOffers:all.length,lesserOffers:all.filter(x=>x.tier==="lesser").length,retiredOffers:retiredOffers.length,retiredAffordable:retiredOffers.filter(x=>x.options.some(o=>retired(o.id)&&o.affordable)).length,retiredChosen:retiredOffers.filter(x=>x.chosenId&&retired(x.chosenId)).length,retiredOwners:g.reduce((s,r)=>s+new Set(r.owned.map(x=>x.seat+"|"+x.id)).size,0),retiredOwnerPhases:g.reduce((s,r)=>s+r.owned.length,0),retiredPending:g.reduce((s,r)=>s+r.pending.length,0),knightPhaseObservations:g.reduce((s,r)=>s+r.knights.length,0),knightZoneCounts:Object.fromEntries(["shop","board","hand","ghostHand"].map(zone=>[zone,g.reduce((s,r)=>s+r.knights.filter(k=>k.zone===zone).length,0)])),knightDistinctInstances:g.reduce((s,r)=>s+new Set(r.knights.map(k=>k.seat+"|"+k.id)).size,0),poolKeyChecks:g.reduce((s,r)=>s+r.poolKeyChecks,0),profiles:[...new Set(all.map(o=>o.profile))],sources:[...new Set(all.map(o=>o.source))]};}
 return {new:detail(false),old:detail(true),rawSha256,formalAiPromotion:false};
}
if(process.argv.includes("--verify-archive")){const packed=readFileSync(arg("--gzip")),raw=gunzipSync(packed),report=JSON.parse(readFileSync(arg("--report"),"utf8"));assert.deepEqual(sum(raw.toString().trimEnd().split("\n").map(l=>JSON.parse(l)) as Row[],sha(raw)),report);console.log("R288_ARCHIVE_VERIFIED",sha(raw),sha(packed));process.exit(0);}
ledger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});
const rawPath=arg("--raw"),reportPath=arg("--report");writeFileSync(rawPath,"",{flag:"wx"});const rows:Row[]=[];
for(const r of schedule){
 let s=createHeadlessLobbyGame(r.seed,undefined,F,r.old?O:N),p0=r.old?parent.createHeadlessLobbyGame(r.seed,undefined,F,O):null;
 assert.deepEqual(s.activeTribes,r.tribes);const initialOld=parent.createHeadlessLobbyGame(r.seed,undefined,F,O) as GameState;const expectedPool={...initialOld.pool};if(!r.old)delete expectedPool[K];assert.deepEqual(s.pool,expectedPool);assert.deepEqual(s.spellPool,initialOld.spellPool);if(p0)assert.deepEqual(s,p0);
 let phases=0,saves=0,parity=0,poolKeyChecks=0;const knights:KnightObservation[]=[];const offers:AiTrinketOfferDiagnostic[]=[],owned:Owned[]=[],pending:string[]=[],trajectory=createHash("sha256");
 while(s.phase!=="gameOver"&&phases<80){const before=hash(s),ctrl=advanceHeadlessGame(s),next=advanceHeadlessGameWithTrinketOfferDiagnostics(s,receipt=>offers.push(receipt));assert.equal(hash(s),before);assert.deepEqual(next,ctrl);parity++;
 if(p0){p0=parent.advanceHeadlessGame(p0);assert.deepEqual(next,p0);}assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(next))));for(const p of next.players)for(const id of p.trinketIds.filter(retired))owned.push({round:next.round,phase:next.phase,seat:p.id,id,counter:p.trinketCounters[id]??0});if(next.pendingInteraction?.kind==="trinketChoice")pending.push(...next.pendingInteraction.optionIds.filter(retired));if(!r.old){assert.equal(owned.length,0);assert.equal(pending.length,0);assert.ok(offers.every(o=>o.options.every(x=>!retired(x.id))));assert.ok(!Object.hasOwn(next.pool,K));}poolKeyChecks++;for(const p of next.players)for(const zone of ["shop","board","hand","ghostHand"] as const)for(const card of p[zone])if(card.kind==="minion"&&card.definitionId===K){const k={round:next.round,phase:next.phase,seat:p.id,zone,id:card.instanceId,copies:card.poolCopies,claim:card.poolCopiesOnPurchase??0,golden:card.golden};if(!r.old){assert.equal(k.copies,0);assert.equal(k.claim,0);}knights.push(k);}saves++;s=next;trajectory.update(hash(s));phases++;}
 const row:Row={...r,phases,saves,parity,offers,owned,pending,knights,poolKeyChecks,trajectory:trajectory.digest("hex"),status:s.phase};verifyRow(row);rows.push(row);appendFileSync(rawPath,JSON.stringify(row)+"\n");console.log("R288",r.seed,r.old,phases,offers.length,owned.length);
}
writeFileSync(reportPath,JSON.stringify(sum(rows,sha(readFileSync(rawPath))),null,2)+"\n",{flag:"wx"});
