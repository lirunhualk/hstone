import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {createHeadlessLobbyGame,advanceHeadlessGame,createAiPaidMinionJourneySession,type AiPaidMinionJourneyDiagnostic,type GameState,type BoardMinionInstance} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V218_ROSTER_VERSION as NEW,S15_ABYSSAL_BRUISER_ID as ID,S15_ABYSSAL_BRUISER_OLD_ID as OID} from "../lib/game/s15-rotation-v218.ts";
import {S15_V217_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v217.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
const spec={blockStart:104090001,blockSize:2000,salt:"r254-v218-abyssal-bruiser-native-v1",candidateCount:2000};
const sha=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex"),hash=(v:unknown)=>sha(JSON.stringify(v));
function arg(k:string){const i=process.argv.indexOf(k);assert.ok(i>=0&&process.argv[i+1],k);return process.argv[i+1];}
const base=resolve(arg("--baseline-dir")),selector=await import(pathToFileURL(resolve(base,"scripts/select-balanced-tribe-seeds.ts")).href),ledger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href);
const parent=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href);
const initials=(selector.hashedCandidateSeeds(spec) as number[]).slice(0,160).map(seed=>({seed,tribes:(parent.createLobbyGame(seed,undefined,F,OLD) as GameState).activeTribes}));
const schedule=initials.slice(0,24).map((x,i)=>({...x,old:i>=20}));
const manifest={spec,initials,schedule,maxPhases:80,policy:"First 20 new and next 4 old unconditional initial hashed lobbies, no outcome selection. Exact paid minion journey and full phase snapshot history audit. Not an AI evaluation."};
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify(manifest,null,2)+"\n",{flag:"wx"});process.exit(0);}
const manifestBuffer=readFileSync(arg("--manifest")),protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));assert.deepEqual(JSON.parse(manifestBuffer.toString()),manifest);assert.equal(sha(manifestBuffer),protocol.manifestSha256);
const zones=(p:GameState["players"][number])=>[...p.board.map(m=>({zone:"board",m})),...p.shop.map(m=>({zone:"shop",m})),...p.hand.filter((m):m is BoardMinionInstance=>m.kind==="minion").map(m=>({zone:"hand",m}))];
type Snapshot={round:number;phase:string;seat:string;profile:string;zone:string;id:string;golden:boolean;poolCopies:number;count:number;attack:number;health:number;whereverAttack:number;whereverHealth:number;frozen:boolean};
type Row=typeof schedule[number]&{phases:number;saves:number;parity:number;initialPool:number;snapshots:Snapshot[];purchases:AiPaidMinionJourneyDiagnostic[];trajectory:string;status:string};
function summarize(rows:Row[]){
 assert.deepEqual(rows.map(x=>x.seed),schedule.map(x=>x.seed));
 const result=(old:boolean)=>{const games=rows.filter(r=>r.old===old),ss=games.flatMap(r=>r.snapshots),p=games.flatMap(r=>r.purchases),ai=p.filter(x=>x.seat!=="player-0");return {games:games.length,phases:games.reduce((s,r)=>s+r.phases,0),saveChecks:games.reduce((s,r)=>s+r.saves,0),parityChecks:games.reduce((s,r)=>s+r.parity,0),nagaLobbies:games.filter(g=>g.tribes.includes("naga")).length,initialPoolCount:games.map(g=>g.initialPool),observations:ss.length,byZone:Object.fromEntries(["board","shop","hand"].map(z=>[z,ss.filter(x=>x.zone===z).length])),goldenObservations:ss.filter(x=>x.golden).length,frozenShopObservations:ss.filter(x=>x.zone==="shop"&&x.frozen).length,generatedObservations:ss.filter(x=>!x.poolCopies).length,maxHistory:Math.max(0,...ss.map(x=>x.count)),purchases:p.length,formalAiPurchases:ai.length,formalAiPlayed:ai.filter(x=>x.firstRecruitPlayed||x.outcome==="played").length,formalSeatProfiles:[...new Set(ai.map(x=>x.profile))],allFinished:games.every(r=>r.status==="gameOver")};};
 return {new:result(false),old:result(true),rawSha256:sha(readFileSync(arg("--raw"))),formalAiPromotion:false};
}
if(process.argv.includes("--verify-archive")){
 const {gunzipSync}=await import("node:zlib");const packed=readFileSync(arg("--gzip"));const raw=gunzipSync(packed);assert.equal(sha(raw),JSON.parse(readFileSync(arg("--report"),"utf8")).rawSha256);
 const rows=raw.toString().trimEnd().split("\n").map(l=>JSON.parse(l)) as Row[];assert.deepEqual(rows.map(r=>r.seed),schedule.map(x=>x.seed));for(const r of rows){assert.equal(r.status,"gameOver");assert.equal(r.saves,r.phases);assert.equal(r.parity,r.phases);}console.log("R254_ARCHIVE_VERIFIED",sha(raw),sha(packed));process.exit(0);
}
ledger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});
const rawPath=arg("--raw"),reportPath=arg("--report");writeFileSync(rawPath,"",{flag:"wx"});const rows:Row[]=[];
for(const row of schedule){
 const v=row.old?OLD:NEW,id=row.old?OID:ID,excluded=row.old?ID:OID;
 let s=createHeadlessLobbyGame(row.seed,undefined,F,v);let prior=row.old?parent.createHeadlessLobbyGame(row.seed,undefined,F,OLD):null;
 const initialPool=s.pool[id];assert.equal(initialPool,row.tribes.includes("naga")?11:0);assert.ok(!Object.hasOwn(s.pool,excluded));
 assert.deepEqual(s.activeTribes,row.tribes);
 if(prior)assert.equal(hash(s),hash(prior));
 const snapshots:Snapshot[]=[],purchases:AiPaidMinionJourneyDiagnostic[]=[],session=createAiPaidMinionJourneySession(r=>{if(r.definitionId===id)purchases.push(r);assert.notEqual(r.definitionId,excluded);});
 let phases=0,saves=0,parity=0;const trajectory=createHash("sha256");
 function inspect(state:GameState){
  assert.ok(!Object.hasOwn(state.pool,excluded));
  for(const p of state.players)for(const {zone,m} of zones(p)){
   assert.notEqual(m.definitionId,excluded);
   if(m.definitionId!==id)continue;
   const k=m.golden?2:1,n=p.tavernSpellsCast;
   // Live owned cards retain the exact current native history aura. Dead-player
   // ghost snapshots may intentionally be frozen, so retain them separately
   // rather than claiming current live owner reconciliation.
   if(!p.alive)continue;
   assert.equal(m.whereverAttackBonus??0,n*(row.old?1:2)*k);
   assert.equal(m.whereverHealthBonus??0,n*k);
   assert.equal(m.cardId,m.golden?"BG35_921_G":"BG35_921");
   snapshots.push({round:state.round,phase:state.phase,seat:p.id,profile:getAiStrategyProfile(p.id).id,zone,id:m.instanceId,golden:m.golden,poolCopies:m.poolCopies,count:n,attack:m.attack,health:m.health,whereverAttack:m.whereverAttackBonus??0,whereverHealth:m.whereverHealthBonus??0,frozen:p.frozen});
  }
 }
 inspect(s);
 while(s.phase!=="gameOver"&&phases<80){
  const before=hash(s),control=advanceHeadlessGame(s),next=session.advance(s);
  assert.equal(hash(s),before);assert.deepEqual(next,control);parity++;
  if(prior){prior=parent.advanceHeadlessGame(prior);assert.deepEqual(next,prior);}
  assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(next))));saves++;
  inspect(next);s=next;trajectory.update(hash(s));phases++;
 }
 session.close(s.round);assert.equal(s.phase,"gameOver");
 for(const p of purchases){assert.equal(p.cardTier,4);assert.ok(p.tier>=4);assert.ok(p.cost>=0&&Number.isInteger(p.cost));}
 const out:Row={...row,phases,saves,parity,initialPool,snapshots,purchases,trajectory:trajectory.digest("hex"),status:s.phase};rows.push(out);
 appendFileSync(rawPath,JSON.stringify(out)+"\n");console.log("R254",row.seed,row.old,phases,snapshots.length,purchases.length);
}
writeFileSync(reportPath,JSON.stringify(summarize(rows),null,2)+"\n",{flag:"wx"});
