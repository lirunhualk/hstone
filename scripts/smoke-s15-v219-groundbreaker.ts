import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {createHeadlessLobbyGame,advanceHeadlessGame,advanceHeadlessGameWithGroundbreakerDiagnostics,type GroundbreakerReceipt,type GameState,type BoardMinionInstance} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V219_ROSTER_VERSION as N,S15_GROUNDBREAKER_ID as ID,S15_GROUNDBREAKER_OLD_ID as OID,groundbreakerPortraitPrice} from "../lib/game/s15-rotation-v219.ts";
import {S15_V218_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v218.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
const spec={blockStart:104100001,blockSize:2000,candidateCount:2000,salt:"r255-v219-groundbreaker-native-v1"};
const sha=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex"),hash=(x:unknown)=>sha(JSON.stringify(x));
function arg(k:string){const i=process.argv.indexOf(k);assert.ok(i>=0&&process.argv[i+1],k);return process.argv[i+1];}
const base=resolve(arg("--baseline-dir")),sel=await import(pathToFileURL(resolve(base,"scripts/select-balanced-tribe-seeds.ts")).href),ledger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href),parent=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href);
const initials=(sel.hashedCandidateSeeds(spec) as number[]).slice(0,160).map(seed=>({seed,tribes:(parent.createLobbyGame(seed,undefined,F,O) as GameState).activeTribes}));
const schedule=initials.slice(0,24).map((x,i)=>({...x,old:i>=20}));
const manifest={spec,initials,schedule,maxPhases:80,policy:"20 new +4 historical unconditional initial hashed lobbies, read-only true native portrait offers, paid/free acquisition, exact physical grants and source/left pulses; all saved phase state parity and fixed parent old. No policy promotion, no replay or selection by results."};
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify(manifest,null,2)+"\n",{flag:"wx"});process.exit(0);}
const protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8")),manifestBuffer=readFileSync(arg("--manifest"));assert.deepEqual(JSON.parse(manifestBuffer.toString()),manifest);assert.equal(sha(manifestBuffer),protocol.manifestSha256);
type Obs={round:number;phase:string;seat:string;profile:string;zone:string;id:string;definitionId:string;golden:boolean;poolCopies:number;poolCopiesOnPurchase:number;spellCount:number;attack:number;health:number;description:string};
type Row=typeof schedule[number]&{phases:number;saves:number;parity:number;initialPool:number|null;receipts:GroundbreakerReceipt[];snapshots:Obs[];trajectory:string;status:string};
function verifyReceipt(r:GroundbreakerReceipt,old:boolean){
 const price=groundbreakerPortraitPrice(old?O:N),id=old?OID:ID;
 if(r.kind==="offer"){assert.equal(r.cost,price);assert.equal(r.affordable,r.gold>=price);if(r.chosen)assert.ok(r.affordable);}
 if(r.kind==="acquire"){const paid=r.source==="paid"||r.source==="tripPaid"||r.source==="orbPaid";assert.equal(r.cost,paid?price:0);assert.equal(r.goldBefore-r.goldAfter,r.cost);assert.equal(r.goldSpentDelta,r.cost);}
 if(r.kind==="grant"){if(!r.draw){assert.ok(r.handBefore>=10);return;}assert.equal(r.draw.definitionId,id);assert.equal(r.draw.poolCopies,0);assert.equal(r.draw.poolBefore,r.draw.poolAfter);}
 if(r.kind==="growth"){assert.equal(r.definitionId,id);assert.equal(r.threshold,old?4:3);const amount=(r.golden?2:1)*(1+Math.floor(r.spellCount/r.threshold));assert.equal(r.attack,amount);assert.equal(r.health,amount);
  assert.equal(r.sourceAfter.attack-r.sourceBefore.attack,amount);assert.ok(r.sourceAfter.health-r.sourceBefore.health>=amount);
  assert.equal(!!r.left,r.hasPortrait&&r.sourceIndex>0);
  if(r.left){assert.equal(r.left.after.attack-r.left.before.attack,amount);assert.ok(r.left.after.health-r.left.before.health>=amount);}
 }
}
function verifyRow(r:Row){assert.equal(r.status,"gameOver");assert.equal(r.phases,r.saves);assert.equal(r.phases,r.parity);assert.equal(r.initialPool,r.old?(r.tribes.includes("naga")?7:0):null);for(const x of r.receipts)verifyReceipt(x,r.old);if(!r.old)for(const x of r.snapshots){assert.equal(x.definitionId,ID);assert.equal(x.poolCopiesOnPurchase,0);}}
function sum(rows:Row[],rawSha256:string){
 assert.deepEqual(rows.map(r=>({seed:r.seed,tribes:r.tribes,old:r.old})),schedule);rows.forEach(verifyRow);
 function detail(old:boolean){
  const g=rows.filter(r=>r.old===old),rr=g.flatMap(r=>r.receipts),ss=g.flatMap(r=>r.snapshots);
  const offers=rr.filter(r=>r.kind==="offer"),acq=rr.filter(r=>r.kind==="acquire"),grants=rr.filter(r=>r.kind==="grant"),growth=rr.filter(r=>r.kind==="growth");
  return {games:g.length,phases:g.reduce((s,r)=>s+r.phases,0),saveChecks:g.reduce((s,r)=>s+r.saves,0),parityChecks:g.reduce((s,r)=>s+r.parity,0),nagaLobbies:g.filter(r=>r.tribes.includes("naga")).length,offers:offers.length,affordable:offers.filter(r=>r.affordable).length,chosen:offers.filter(r=>r.chosen).length,acquisitions:acq.length,formalAcquisitions:acq.filter(r=>r.seat!=="player-0").length,paidAcquisitions:acq.filter(r=>r.cost>0).length,goldSpent:acq.reduce((s,r)=>s+r.cost,0),grants:grants.filter(r=>r.draw).length,blockedGrants:grants.filter(r=>!r.draw).length,growth:growth.length,leftGrowth:growth.filter(r=>r.left).length,goldenGrowth:growth.filter(r=>r.golden).length,formalGrowth:growth.filter(r=>r.seat!=="player-0").length,growthProfiles:[...new Set(growth.filter(r=>r.seat!=="player-0").map(r=>r.profile))],maxSpellCount:Math.max(0,...growth.map(r=>r.spellCount)),observations:ss.length,shop:ss.filter(r=>r.zone==="shop").length,hand:ss.filter(r=>r.zone==="hand").length,board:ss.filter(r=>r.zone==="board").length,allFinished:g.every(r=>r.status==="gameOver")};
 }return {new:detail(false),old:detail(true),rawSha256,formalAiPromotion:false};
}
if(process.argv.includes("--verify-archive")){
 const packed=readFileSync(arg("--gzip")),raw=gunzipSync(packed),report=JSON.parse(readFileSync(arg("--report"),"utf8"));
 assert.deepEqual(sum(raw.toString().trimEnd().split("\n").map(l=>JSON.parse(l)) as Row[],sha(raw)),report);
 console.log("R255_ARCHIVE_VERIFIED",sha(raw),sha(packed));process.exit(0);
}
ledger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});
const rawPath=arg("--raw"),reportPath=arg("--report");writeFileSync(rawPath,"",{flag:"wx"});const rows:Row[]=[];
for(const r of schedule){
 const v=r.old?O:N,id=r.old?OID:ID,excluded=r.old?ID:OID;
 let s=createHeadlessLobbyGame(r.seed,undefined,F,v),p0=r.old?parent.createHeadlessLobbyGame(r.seed,undefined,F,O):null;
 assert.deepEqual(s.activeTribes,r.tribes);const initialPool=s.pool[id]??null;assert.equal(initialPool,r.old?(r.tribes.includes("naga")?7:0):null);
 if(p0)assert.deepEqual(s,p0);
 let phases=0,saves=0,parity=0;const receipts:GroundbreakerReceipt[]=[],snapshots:Obs[]=[],trajectory=createHash("sha256");
 function inspect(state:GameState){
  assert.ok(!Object.hasOwn(state.pool,excluded));if(!r.old)assert.ok(!Object.hasOwn(state.pool,id));
  for(const p of state.players){if(!p.alive)continue;const list=[...p.board.map(c=>({zone:"board",c})),...p.shop.map(c=>({zone:"shop",c})),...p.hand.filter((c):c is BoardMinionInstance=>c.kind==="minion").map(c=>({zone:"hand",c}))];
   for(const {zone,c} of list){assert.notEqual(c.definitionId,excluded);if(c.definitionId!==id)continue;
    if(!r.old){assert.equal(c.poolCopiesOnPurchase??0,0);const ownership=c.poolCopiesByDefinitionId;if(ownership)assert.equal(ownership[id]??0,0);else assert.equal(c.poolCopies,0);}
    snapshots.push({round:state.round,phase:state.phase,seat:p.id,profile:getAiStrategyProfile(p.id).id,zone,id:c.instanceId,definitionId:c.definitionId,golden:c.golden,poolCopies:c.poolCopies,poolCopiesOnPurchase:c.poolCopiesOnPurchase??0,spellCount:p.playerSpellsCast,attack:c.attack,health:c.health,description:c.description});
   }
  }
 }
 inspect(s);
 while(s.phase!=="gameOver"&&phases<80){
  const before=hash(s),ctrl=advanceHeadlessGame(s),next=advanceHeadlessGameWithGroundbreakerDiagnostics(s,receipt=>{verifyReceipt(receipt,r.old);receipts.push(receipt);});assert.equal(hash(s),before);assert.deepEqual(next,ctrl);parity++;
  if(p0){p0=parent.advanceHeadlessGame(p0);assert.deepEqual(next,p0);}assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(next))));saves++;inspect(next);s=next;trajectory.update(hash(s));phases++;
 }
 const row:Row={...r,phases,saves,parity,initialPool,receipts,snapshots,trajectory:trajectory.digest("hex"),status:s.phase};verifyRow(row);rows.push(row);appendFileSync(rawPath,JSON.stringify(row)+"\n");console.log("R255",r.seed,r.old,phases,receipts.length,snapshots.length);
}
writeFileSync(reportPath,JSON.stringify(sum(rows,sha(readFileSync(rawPath))),null,2)+"\n",{flag:"wx"});
