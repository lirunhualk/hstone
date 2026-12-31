import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {createHeadlessLobbyGame,advanceHeadlessGame,type GameState} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V225_ROSTER_VERSION as N} from "../lib/game/s15-rotation-v225.ts";
import {S15_V224_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v224.ts";
const spec={blockStart:104190001,blockSize:2000,candidateCount:2000,salt:"r265-independent-transform-save-v225-v1"};
const sha=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex"),hash=(x:unknown)=>sha(JSON.stringify(x));
function arg(k:string){const i=process.argv.indexOf(k);assert.ok(i>=0&&process.argv[i+1],k);return process.argv[i+1];}
const base=resolve(arg("--baseline-dir")),sel=await import(pathToFileURL(resolve(base,"scripts/select-balanced-tribe-seeds.ts")).href),ledger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href),parent=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href);
const initials=(sel.hashedCandidateSeeds(spec) as number[]).slice(0,160).map(seed=>({seed,tribes:(parent.createLobbyGame(seed,undefined,F,N) as GameState).activeTribes}));
const schedule=initials.slice(0,24).map((x,i)=>({...x,old:i>=20}));
const manifest={spec,initials,schedule,maxPhases:80,policy:"Unconditional fixed 20 live v225 corrected all-AI lobbies +4 legacy v224, exact old parent parity, deterministic native repeat parity and strict normalized JSON save every phase, no dropped runs or AI promotion. Observed identity replacements compare recruit or battle snapshots only; they do not claim same-phase unavailable provenance."};
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify(manifest,null,2)+"\n",{flag:"wx"});process.exit(0);}
const protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8")),manifestBuffer=readFileSync(arg("--manifest"));assert.deepEqual(JSON.parse(manifestBuffer.toString()),manifest);assert.equal(sha(manifestBuffer),protocol.manifestSha256);
type Transform={seat:string;instanceId:string;from:string;to:string;round:number;oldReborn:boolean;oldWindfury:boolean;oldResilient:boolean;nextReborn:boolean;nextWindfury:boolean;nextResilient:boolean};
type Row=typeof schedule[number]&{phases:number;saves:number;parity:number;parentParity:number;transforms:Transform[];trajectory:string;status:string};
function rowsCheck(rows:Row[],rawSha256:string){assert.deepEqual(rows.map(r=>({seed:r.seed,tribes:r.tribes,old:r.old})),schedule);for(const r of rows){assert.equal(r.status,"gameOver");assert.ok(r.phases>0&&r.phases<=80);assert.equal(r.saves,r.phases);assert.equal(r.parity,r.phases);assert.equal(r.parentParity,r.old?r.phases:0);assert.match(r.trajectory,/^[a-f0-9]{64}$/);}return {rawSha256,formalAiPromotion:false,new:detail(false),old:detail(true)};function detail(old:boolean){const g=rows.filter(r=>r.old===old);return {games:g.length,phases:g.reduce((s,r)=>s+r.phases,0),saves:g.reduce((s,r)=>s+r.saves,0),parity:g.reduce((s,r)=>s+r.parity,0),parentParity:g.reduce((s,r)=>s+r.parentParity,0),observedIdentityChanges:g.reduce((s,r)=>s+r.transforms.length,0),observedPriorTemporary:g.flatMap(r=>r.transforms).filter(t=>t.oldReborn||t.oldWindfury||t.oldResilient).length};}}
if(process.argv.includes("--verify-archive")){const raw=gunzipSync(readFileSync(arg("--gzip"))),report=JSON.parse(readFileSync(arg("--report"),"utf8"));assert.deepEqual(rowsCheck(raw.toString().trimEnd().split("\n").map(l=>JSON.parse(l)) as Row[],sha(raw)),report);console.log("R265_ARCHIVE_VERIFIED",sha(raw));process.exit(0);}
ledger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});
const rawPath=arg("--raw"),reportPath=arg("--report");writeFileSync(rawPath,"",{flag:"wx"});const rows:Row[]=[];
for(const r of schedule){let s=createHeadlessLobbyGame(r.seed,undefined,F,r.old?O:N),p0=r.old?parent.createHeadlessLobbyGame(r.seed,undefined,F,O):null;assert.deepEqual(s.activeTribes,r.tribes);if(p0)assert.deepEqual(s,p0);let phases=0,saves=0,parity=0,parentParity=0;const transforms:Transform[]=[],trajectory=createHash("sha256");
 while(s.phase!=="gameOver"&&phases<80){const before=hash(s),next=advanceHeadlessGame(s),repeat=advanceHeadlessGame(s);assert.equal(hash(s),before);assert.deepEqual(next,repeat);parity++;if(p0){p0=parent.advanceHeadlessGame(p0);assert.deepEqual(next,p0);parentParity++;}assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(next))),`strict save seed ${r.seed} phase ${phases+1} ${next.phase} R${next.round}`);saves++;
 for(const seat of next.players){const prior=s.players.find(p=>p.id===seat.id)!;for(const t of seat.board){const p=prior.board.find(b=>b.instanceId===t.instanceId);if(p&&p.definitionId!==t.definitionId)transforms.push({seat:seat.id,instanceId:t.instanceId,from:p.definitionId,to:t.definitionId,round:next.round,oldReborn:p.temporaryReborn===true,oldWindfury:p.temporaryWindfury===true,oldResilient:p.temporaryResilient===true,nextReborn:t.temporaryReborn===true,nextWindfury:t.temporaryWindfury===true,nextResilient:t.temporaryResilient===true});}}
 s=next;trajectory.update(hash(s));phases++;}
 const row:Row={...r,phases,saves,parity,parentParity,transforms,trajectory:trajectory.digest("hex"),status:s.phase};assert.equal(row.status,"gameOver");rows.push(row);appendFileSync(rawPath,JSON.stringify(row)+"\n");console.log("R265_FIX",r.seed,r.old,phases,transforms.length);
}
writeFileSync(reportPath,JSON.stringify(rowsCheck(rows,sha(readFileSync(rawPath))),null,2)+"\n",{flag:"wx"});
