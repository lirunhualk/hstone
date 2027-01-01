import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {createHeadlessLobbyGame,advanceHeadlessGame,advanceHeadlessGameWithTrinketOfferDiagnostics,type AiTrinketOfferDiagnostic,type GameState} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V242_ROSTER_VERSION as N,S15_V242_RETIRED_MINION_IDS as IDS} from "../lib/game/s15-rotation-v242.ts";
import {S15_V241_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v241.ts";
const spec={blockStart:104440001,blockSize:2000,candidateCount:2000,salt:"r289-v242-spell-minion-retirement-native-v1"};
const sha=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex"),hash=(x:unknown)=>sha(JSON.stringify(x));
function arg(k:string){const i=process.argv.indexOf(k);assert.ok(i>=0&&process.argv[i+1],k);return process.argv[i+1];}
const base=resolve(arg("--baseline-dir")),sel=await import(pathToFileURL(resolve(base,"scripts/select-balanced-tribe-seeds.ts")).href),ledger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href),parent=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href);
const initials=(sel.hashedCandidateSeeds(spec) as number[]).slice(0,160).map(seed=>({seed,tribes:(parent.createLobbyGame(seed,undefined,F,O) as GameState).activeTribes}));
const schedule=initials.slice(0,24).map((x,i)=>({...x,old:i>=20}));
const manifest={spec,initials,schedule,maxPhases:80,policy:"20 new +4 historical unconditional initial hashed lobbies; two retired exact pool ids absent from every new phase, actual zone snapshots (not acquisitions), strict saves and instrumented-control parity, old exact parent parity; no AI strength or replay, no outcome filtering."};
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify(manifest,null,2)+"\n",{flag:"wx"});process.exit(0);}
const protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8")),manifestBuffer=readFileSync(arg("--manifest"));assert.deepEqual(JSON.parse(manifestBuffer.toString()),manifest);assert.equal(sha(manifestBuffer),protocol.manifestSha256);



type Obs={round:number;phase:string;seat:string;definitionId:string;zone:string;id:string;copies:number;claim:number;golden:boolean};
type Row=typeof schedule[number]&{observations:Obs[];poolKeyChecks:number;phases:number;saves:number;parity:number;offers:AiTrinketOfferDiagnostic[];trajectory:string;status:string};
const retired=(id:string)=>IDS.some(x=>x===id);
function verifyRow(r:Row){
 assert.equal(r.status,"gameOver");assert.equal(r.phases,r.saves);assert.equal(r.phases,r.parity);assert.equal(r.phases,r.poolKeyChecks);
 if(!r.old)assert.ok(r.observations.every(k=>k.copies===0&&k.claim===0));
 for(const offer of r.offers){assert.equal(new Set(offer.options.map(x=>x.id)).size,offer.options.length);if(offer.chosenId)assert.ok(offer.options.some(x=>x.id===offer.chosenId&&x.affordable));}
}
function sum(rows:Row[],rawSha256:string){
 assert.deepEqual(rows.map(r=>({seed:r.seed,tribes:r.tribes,old:r.old})),schedule);rows.forEach(verifyRow);
 function detail(old:boolean){const g=rows.filter(r=>r.old===old),all=g.flatMap(r=>r.offers);return {games:g.length,phases:g.reduce((s,r)=>s+r.phases,0),saveChecks:g.reduce((s,r)=>s+r.saves,0),parityChecks:g.reduce((s,r)=>s+r.parity,0),nativeOffers:all.length,poolKeyChecks:g.reduce((s,r)=>s+r.poolKeyChecks,0),profiles:[...new Set(all.map(o=>o.profile))],retired:Object.fromEntries(IDS.map(id=>[id,{phaseObservations:g.reduce((s,r)=>s+r.observations.filter(k=>k.definitionId===id).length,0),distinctInstances:g.reduce((s,r)=>s+new Set(r.observations.filter(k=>k.definitionId===id).map(k=>k.seat+"|"+k.id)).size,0),zones:Object.fromEntries(["shop","board","hand","ghostHand"].map(zone=>[zone,g.reduce((s,r)=>s+r.observations.filter(k=>k.definitionId===id&&k.zone===zone).length,0)]))}]))};}
 return {new:detail(false),old:detail(true),rawSha256,formalAiPromotion:false};
}
if(process.argv.includes("--verify-archive")){const packed=readFileSync(arg("--gzip")),raw=gunzipSync(packed),report=JSON.parse(readFileSync(arg("--report"),"utf8"));assert.deepEqual(sum(raw.toString().trimEnd().split("\n").map(l=>JSON.parse(l)) as Row[],sha(raw)),report);console.log("R289_ARCHIVE_VERIFIED",sha(raw),sha(packed));process.exit(0);}
ledger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});
const rawPath=arg("--raw"),reportPath=arg("--report");writeFileSync(rawPath,"",{flag:"wx"});const rows:Row[]=[];
for(const r of schedule){
 let s=createHeadlessLobbyGame(r.seed,undefined,F,r.old?O:N),p0=r.old?parent.createHeadlessLobbyGame(r.seed,undefined,F,O):null;
 assert.deepEqual(s.activeTribes,r.tribes);const initialOld=parent.createHeadlessLobbyGame(r.seed,undefined,F,O) as GameState;const expectedPool={...initialOld.pool};if(!r.old)for(const id of IDS)delete expectedPool[id];assert.deepEqual(s.pool,expectedPool);assert.deepEqual(s.spellPool,initialOld.spellPool);if(p0)assert.deepEqual(s,p0);
 let phases=0,saves=0,parity=0,poolKeyChecks=0;const observations:Obs[]=[],offers:AiTrinketOfferDiagnostic[]=[],trajectory=createHash("sha256");
 while(s.phase!=="gameOver"&&phases<80){const before=hash(s),ctrl=advanceHeadlessGame(s),next=advanceHeadlessGameWithTrinketOfferDiagnostics(s,receipt=>offers.push(receipt));assert.equal(hash(s),before);assert.deepEqual(next,ctrl);parity++;
 if(p0){p0=parent.advanceHeadlessGame(p0);assert.deepEqual(next,p0);}assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(next))));if(!r.old)for(const id of IDS)assert.ok(!Object.hasOwn(next.pool,id));poolKeyChecks++;
 for(const p of next.players)for(const zone of ["shop","board","hand","ghostHand"] as const)for(const card of p[zone])if(card.kind==="minion"&&retired(card.definitionId)){const k={round:next.round,phase:next.phase,seat:p.id,definitionId:card.definitionId,zone,id:card.instanceId,copies:card.poolCopies,claim:card.poolCopiesOnPurchase??0,golden:card.golden};if(!r.old){assert.equal(k.copies,0);assert.equal(k.claim,0);}observations.push(k);}saves++;s=next;trajectory.update(hash(s));phases++;}
 const row:Row={...r,phases,saves,parity,offers,observations,poolKeyChecks,trajectory:trajectory.digest("hex"),status:s.phase};verifyRow(row);rows.push(row);appendFileSync(rawPath,JSON.stringify(row)+"\n");console.log("R289",r.seed,r.old,phases,observations.length);
}
writeFileSync(reportPath,JSON.stringify(sum(rows,sha(readFileSync(rawPath))),null,2)+"\n",{flag:"wx"});
