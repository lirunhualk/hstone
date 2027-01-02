import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {createHeadlessLobbyGame,advanceHeadlessGame,advanceHeadlessGameWithTrinketOfferDiagnostics,type AiTrinketOfferDiagnostic,type GameState} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V245_ROSTER_VERSION as N,S15_TIMEWARP_PAINTER_ID as B,S15_TIMEWARP_PAINTER_OLD_ID as A,painterId} from "../lib/game/s15-rotation-v245.ts";
import {S15_V244_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v244.ts";
const spec={blockStart:104500001,blockSize:2000,candidateCount:2000,salt:"r295-v245-timewarp-painter-native-v1"};
const sha=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex"),hash=(x:unknown)=>sha(JSON.stringify(x));
function arg(k:string){const i=process.argv.indexOf(k);assert.ok(i>=0&&process.argv[i+1],k);return process.argv[i+1];}
const base=resolve(arg("--baseline-dir")),sel=await import(pathToFileURL(resolve(base,"scripts/select-balanced-tribe-seeds.ts")).href),ledger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href),parent=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href);
const initials=(sel.hashedCandidateSeeds(spec) as number[]).slice(0,160).map(seed=>({seed,tribes:(parent.createLobbyGame(seed,undefined,F,O) as GameState).activeTribes}));
const schedule=initials.slice(0,24).map((x,i)=>({...x,old:i>=20}));
const manifest={spec,initials,schedule,maxPhases:80,policy:"20 new +4 historical unconditional initial hashed lobbies; native trinket offers and actual per-phase Painter locations/zero-stock metadata, no inference of precise copy source or hidden acquisition between snapshots. Full strict persisted phase validation, actual normal-vs-observer state parity, old exact published parent equality, no AI promotion or reuse."};
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify(manifest,null,2)+"\n",{flag:"wx"});process.exit(0);}
const protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8")),manifestBuffer=readFileSync(arg("--manifest"));assert.deepEqual(JSON.parse(manifestBuffer.toString()),manifest);assert.equal(sha(manifestBuffer),protocol.manifestSha256);
type Observation={round:number;phase:string;seat:string;location:string;id:string;definitionId:string;cardId:string;poolCopies:number;ownPoolCopies:number;poolCopiesOnPurchase:number;golden:boolean;growth:number;description:string};
type Row=typeof schedule[number]&{phases:number;saves:number;parity:number;offers:AiTrinketOfferDiagnostic[];observations:Observation[];trajectory:string;status:string};
const CANDLE="greater-trinket-bg35-magicitem-823t";
function verifyObservation(o:Observation,old:boolean){assert.equal(o.definitionId,painterId(old?O:N));assert.equal(o.ownPoolCopies,0);assert.equal(o.poolCopiesOnPurchase,0);assert.ok(Number.isSafeInteger(o.growth)&&o.growth>=0);const scale=o.golden?2:1;assert.ok(o.description.includes(old?"相邻的随从":"你的随从"));assert.ok(o.description.includes("+"+(old?3:1)*(o.growth+1)*scale+"/+"+(old?2:1)*(o.growth+1)*scale));}
function verifyRow(r:Row){assert.equal(r.status,"gameOver");assert.equal(r.phases,r.saves);assert.equal(r.phases,r.parity);for(const o of r.observations)verifyObservation(o,r.old);for(const o of r.offers)if(o.chosenId)assert.ok(o.options.some(x=>x.id===o.chosenId&&x.affordable));}
function sum(rows:Row[],rawSha256:string){assert.deepEqual(rows.map(r=>({seed:r.seed,tribes:r.tribes,old:r.old})),schedule);rows.forEach(verifyRow);function detail(old:boolean){const g=rows.filter(r=>r.old===old),offers=g.flatMap(r=>r.offers),c=offers.filter(o=>o.options.some(x=>x.id===CANDLE)),seen=g.flatMap(r=>r.observations);return {games:g.length,phases:g.reduce((s,r)=>s+r.phases,0),saveChecks:g.reduce((s,r)=>s+r.saves,0),parityChecks:g.reduce((s,r)=>s+r.parity,0),nativeOffers:offers.length,candlestickOffered:c.length,candlestickChosen:c.filter(x=>x.chosenId===CANDLE).length,profiles:[...new Set(offers.map(x=>x.profile))],painterObservations:seen.length,painterGames:g.filter(r=>r.observations.length>0).length,goldenObservations:seen.filter(o=>o.golden).length,locations:[...new Set(seen.map(o=>o.location))]};}return {new:detail(false),old:detail(true),rawSha256,formalAiPromotion:false};}
if(process.argv.includes("--verify-archive")){const packed=readFileSync(arg("--gzip")),raw=gunzipSync(packed),report=JSON.parse(readFileSync(arg("--report"),"utf8"));assert.deepEqual(sum(raw.toString().trimEnd().split("\n").map(l=>JSON.parse(l)) as Row[],sha(raw)),report);console.log("R295_ARCHIVE_VERIFIED",sha(raw),sha(packed));process.exit(0);}
ledger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});
const rawPath=arg("--raw"),reportPath=arg("--report");writeFileSync(rawPath,"",{flag:"wx"});const rows:Row[]=[];
for(const r of schedule){let s=createHeadlessLobbyGame(r.seed,undefined,F,r.old?O:N),p0=r.old?parent.createHeadlessLobbyGame(r.seed,undefined,F,O):null;
 assert.deepEqual(s.activeTribes,r.tribes);const initial=parent.createHeadlessLobbyGame(r.seed,undefined,F,O) as GameState;const pool={...initial.pool};if(!r.old){delete pool[A];pool[B]=0;}assert.deepEqual(s.pool,pool);assert.deepEqual(s.spellPool,initial.spellPool);if(p0)assert.deepEqual(s,p0);
 let phases=0,saves=0,parity=0;const offers:AiTrinketOfferDiagnostic[]=[],observations:Observation[]=[],trajectory=createHash("sha256");
 while(s.phase!=="gameOver"&&phases<80){const before=hash(s),ctrl=advanceHeadlessGame(s),next=advanceHeadlessGameWithTrinketOfferDiagnostics(s,receipt=>offers.push(receipt));assert.equal(hash(s),before);assert.deepEqual(next,ctrl);parity++;
 if(p0){p0=parent.advanceHeadlessGame(p0);assert.deepEqual(next,p0);}
 assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(next))));assert.equal(next.pool[painterId(r.old?O:N)],0);assert.ok(!Object.hasOwn(next.pool,r.old?B:A));
 for(const p of next.players)for(const location of ["board","hand","shop","ghostHand"] as const)for(const m of p[location])if(m.kind==="minion"&&(m.definitionId===A||m.definitionId===B)){const o={round:next.round,phase:next.phase,seat:p.id,location,id:m.instanceId,definitionId:m.definitionId,cardId:m.cardId,poolCopies:m.poolCopies,ownPoolCopies:m.poolCopiesByDefinitionId?.[m.definitionId]??(m.poolCopiesByDefinitionId?0:m.poolCopies),poolCopiesOnPurchase:m.poolCopiesOnPurchase??0,golden:m.golden,growth:m.effectCounters?.timewarpGrowth??0,description:m.description};verifyObservation(o,r.old);observations.push(o);}
 saves++;s=next;trajectory.update(hash(s));phases++;}
 const row:Row={...r,phases,saves,parity,offers,observations,trajectory:trajectory.digest("hex"),status:s.phase};verifyRow(row);rows.push(row);appendFileSync(rawPath,JSON.stringify(row)+"\n");console.log("R295",r.seed,r.old,phases,offers.length,observations.length);
}
writeFileSync(reportPath,JSON.stringify(sum(rows,sha(readFileSync(rawPath))),null,2)+"\n",{flag:"wx"});
