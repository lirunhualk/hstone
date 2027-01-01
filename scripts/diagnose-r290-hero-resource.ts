import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gzipSync} from "node:zlib";
import {createHeadlessLobbyGame,advanceHeadlessGameWithHeroResourceDiagnostics,type HeroResourceRow,type GameState} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {LIVE_ROSTER_VERSION as V} from "../lib/game/content.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {summarizeHeroResources} from "./r290-hero-resource-summary.mjs";
const spec={blockStart:104450001,blockSize:2000,candidateCount:2000,salt:"r290-v242-initial-george-seat-hero-resource-v1"};
const GEORGE="hero-tb-15",sha=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex"),hash=(x:unknown)=>sha(JSON.stringify(x));
function arg(k:string){const i=process.argv.indexOf(k);assert.ok(i>=0&&process.argv[i+1],k);return process.argv[i+1];}
const base=resolve(arg("--baseline-dir")),parent=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href),sel=await import(pathToFileURL(resolve(base,"scripts/select-balanced-tribe-seeds.ts")).href);
const seats=Array.from({length:7},(_,i)=>"player-"+(i+1));
if(process.argv.includes("--select")){
 const counts=Object.fromEntries(seats.map(s=>[s,0])),candidates=[],schedule=[];
 for(const seed of sel.hashedCandidateSeeds(spec) as number[]){
  const init=parent.createLobbyGame(seed,undefined,F,V) as GameState,player=init.players.find(p=>p.id!=="player-0"&&p.heroId===GEORGE),georgeSeat=player?.id??null;
  const selected=georgeSeat!==null&&counts[georgeSeat]<12;candidates.push({seed,georgeSeat,selected});
  if(selected){counts[georgeSeat]++;const index=schedule.length;schedule.push({index,seed,georgeSeat,shard:index%4,tribes:init.activeTribes});}
 }
 assert.ok(seats.every(s=>counts[s]===12));assert.equal(schedule.length,84);assert.equal(new Set(schedule.map(x=>x.seed)).size,84);
 writeFileSync(arg("--manifest"),JSON.stringify({spec,counts,candidates,schedule,maxPhases:80},null,2)+"\n",{flag:"wx"});process.exit(0);
}
const manifestBytes=readFileSync(arg("--manifest")),manifest=JSON.parse(manifestBytes.toString()),protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));assert.deepEqual(manifest.spec,spec);assert.equal(sha(manifestBytes),protocol.manifestSha256);
for(const [f,h] of Object.entries(protocol.candidateFilesSha256))assert.equal(sha(readFileSync(f)),h,"candidate drift "+f);
for(const [f,h] of Object.entries(protocol.baselineFilesSha256))assert.equal(sha(readFileSync(resolve(base,f))),h,"parent drift "+f);
const shard=Number(arg("--shard"));assert.ok(Number.isInteger(shard)&&shard>=0&&shard<4);
const expected=manifest.schedule.filter((x:{shard:number})=>x.shard===shard);assert.equal(expected.length,21);
const journal=arg("--journal"),rows=[];writeFileSync(journal,"",{flag:"wx"});
for(const c of expected){
 let s=createHeadlessLobbyGame(c.seed,undefined,F,V),b:GameState=parent.createHeadlessLobbyGame(c.seed,undefined,F,V);
 assert.deepEqual(s,b);assert.deepEqual(s.activeTribes,c.tribes);assert.equal(s.players.find(x=>x.id===c.georgeSeat)?.heroId,GEORGE);
 let phases=0,saves=0,parity=0;const observations:unknown[]=[],trajectory=createHash("sha256").update(hash(s));
 while(s.phase!=="gameOver"&&phases<80){
  const before=hash(s),events:HeroResourceRow[]=[];const next=advanceHeadlessGameWithHeroResourceDiagnostics(s,r=>events.push(r));
  assert.equal(hash(s),before);b=parent.advanceHeadlessGame(b);assert.equal(hash(next),hash(b));parity++;
  assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(next))));saves++;
  for(const o of events){if(o.kind==="stop"&&o.george?.options.some(x=>x.strict)){
    const p=o.snapshot,bt=next.lastRoundBattles.find(x=>x.round===p.round&&(x.playerAId===p.seat||(!x.isGhost&&x.playerBId===p.seat)));
    const ids=bt?(bt.initialBoards[p.seat]??[]).map(c=>c.instanceId):null;
    observations.push({...o,actualBattle:ids?{retainedStrictIds:o.george.options.filter(x=>x.strict&&ids.includes(x.id)).map(x=>x.id)}:null});
   }else observations.push(o);}
  s=next;phases++;trajectory.update(hash(s));
 }
 assert.equal(s.phase,"gameOver");const row={...c,phases,saves,parity,observations,trajectory:trajectory.digest("hex"),status:s.phase};rows.push(row);
 const line=JSON.stringify(row)+"\n";appendFileSync(journal,line);const packed=gzipSync(line);const data=packed.toString("base64");for(let i=0;i<data.length;i+=24000)console.log("R290_RAW",c.index,i,sha(line),data.length,data.slice(i,i+24000));console.log("R290_GAME",c.index,c.seed,phases,observations.length);
}
const summary=summarizeHeroResources(rows,expected);writeFileSync(arg("--report"),JSON.stringify({shard,manifestSha256:sha(manifestBytes),rawSha256:sha(readFileSync(journal)),summary},null,2)+"\n",{flag:"wx"});console.log("R290_REPORT",Buffer.from(readFileSync(arg("--report"))).toString("base64"));
