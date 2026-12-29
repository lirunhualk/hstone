/** Preregistered native Reno receipt and legacy tests, not a policy strength comparison. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {createHeadlessLobbyGame,advanceHeadlessGame,advanceHeadlessGameWithRenoGoldenDiagnostics,type GameState,type AiRenoGoldenReceipt} from "../lib/game/engine.ts";
import {aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V182_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v182.ts";
import {S15_V183_ROSTER_VERSION as NEW,S15_RENO_POWER_ID as POWER,S15_RENO_HERO_ID as HERO} from "../lib/game/s15-rotation-v183.ts";
const spec={blockStart:103480001,blockSize:2000,salt:"r209-v183-reno-v1",candidateCount:2000},unconditionalCount=4,targetedPerSeat=2,oldCount=4;
const sha=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex"),hash=(x:unknown)=>sha(JSON.stringify(x));
function arg(k:string){const i=process.argv.indexOf(k);assert.ok(i>=0&&process.argv[i+1],k);return process.argv[i+1];}
const base=resolve(arg("--baseline-dir")),selector=await import(pathToFileURL(resolve(base,"scripts/select-balanced-tribe-seeds.ts")).href),ledger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href);
ledger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});
const parent=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href);
type Choice={seed:number;arm:"new"|"old";stratum:"unconditional"|"reno-seat"|"legacy";renoSeat:string|null};
const schedule:Choice[]=[],targets:Record<string,number>={};let old=0,examined=0;
for(const [i,seed] of (selector.hashedCandidateSeeds(spec) as number[]).entries()){
 const s=createHeadlessLobbyGame(seed,undefined,F,NEW),seat=s.players.find(p=>p.heroId===HERO&&p.heroPowerId===POWER)?.id??null;examined++;
 if(i<unconditionalCount)schedule.push({seed,arm:"new",stratum:"unconditional",renoSeat:seat});
 else if(seat&&(targets[seat]??0)<targetedPerSeat){schedule.push({seed,arm:"new",stratum:"reno-seat",renoSeat:seat});targets[seat]=(targets[seat]??0)+1;}
 else if(old<oldCount){schedule.push({seed,arm:"old",stratum:"legacy",renoSeat:null});old++;}
 if(old===oldCount&&Object.keys(targets).length===8&&Object.values(targets).every(n=>n===targetedPerSeat))break;
}
assert.equal(schedule.length,unconditionalCount+targetedPerSeat*8+oldCount);
const manifestObject={spec,unconditionalCount,targetedPerSeat,oldCount,examined,schedule,playedGames:0,maxPhases:80};
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify(manifestObject,null,2)+"\n",{flag:"wx"});process.exit(0);}
type Row=Choice&{phases:number;parity:number;saveChecks:number;trajectory:string;receipts:AiRenoGoldenReceipt[];finalRenoUses:number;lastRound:number;renoDiedRound:number|null};
function summarize(rows:Row[]){
 assert.deepEqual(rows.map(r=>r.seed),schedule.map(s=>s.seed));assert.equal(new Set(rows.map(r=>r.seed)).size,rows.length);
 const summary={newGames:0,oldGames:0,newPhases:0,oldPhases:0,newSaveChecks:0,oldSaveChecks:0,renoGames:0,actualUses:0,actualUsesBySeat:{} as Record<string,number>,renoGamesBySeat:{} as Record<string,number>,renoUnspent:0,earliestActivation:null as number|null,latestActivation:0,lateR9Plus:0,tiers:{} as Record<string,number>,timewarped:0,withAttachments:0,baseAttackDelta:0,baseHealthDelta:0,promotion:false};
 for(const row of rows){assert.equal(row.phases,row.parity);assert.equal(row.phases,row.saveChecks);
  if(row.arm==="old"){summary.oldGames++;summary.oldPhases+=row.phases;summary.oldSaveChecks+=row.saveChecks;assert.equal(row.receipts.length,0);continue;}
  summary.newGames++;summary.newPhases+=row.phases;summary.newSaveChecks+=row.saveChecks;
  if(row.renoSeat!==null){summary.renoGames++;summary.renoGamesBySeat[row.renoSeat]=(summary.renoGamesBySeat[row.renoSeat]??0)+1;if(row.receipts.length===0)summary.renoUnspent++;}
  assert.ok(row.receipts.length<=1);
  for(const r of row.receipts){assert.equal(r.playerId,row.renoSeat);assert.equal(r.uses,1);assert.equal(r.goldSpentDelta,0);assert.equal(r.before.instanceId,r.after.instanceId);assert.equal(r.before.definitionId,r.after.definitionId);assert.equal(r.before.golden,false);assert.equal(r.after.golden,true);assert.equal(r.after.grantsTripleReward,false);assert.equal(r.before.poolCopies,r.after.poolCopies);assert.deepEqual(r.before.poolCopiesByDefinitionId,r.after.poolCopiesByDefinitionId);assert.deepEqual(r.before.attachmentIds,r.after.attachmentIds);
   summary.actualUses++;summary.actualUsesBySeat[r.playerId]=(summary.actualUsesBySeat[r.playerId]??0)+1;summary.earliestActivation=Math.min(summary.earliestActivation??r.round,r.round);summary.latestActivation=Math.max(summary.latestActivation,r.round);summary.lateR9Plus+=Number(r.round>=9);summary.tiers[r.before.tier]=(summary.tiers[r.before.tier]??0)+1;summary.timewarped+=Number(r.before.timewarp);summary.withAttachments+=Number(r.before.attachmentIds.length>0);summary.baseAttackDelta+=r.after.attack-r.before.attack;summary.baseHealthDelta+=r.after.health-r.before.health;
  }
 }
 assert.ok(summary.actualUses>0);return summary;
}
const manifest=readFileSync(arg("--manifest")),protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));assert.deepEqual(JSON.parse(manifest.toString()),manifestObject);assert.equal(sha(manifest),protocol.manifestSha256);
if(process.argv.includes("--verify")){
 const raw=gunzipSync(readFileSync(arg("--archive"))),report=JSON.parse(readFileSync(arg("--report"),"utf8"));assert.equal(sha(raw),report.rawSha256);assert.deepEqual(summarize(raw.toString().trim().split("\n").map(l=>JSON.parse(l))),report.summary);console.log("verified without replay");process.exit(0);
}
for(const [f,h] of Object.entries(protocol.candidateFilesSha256))assert.equal(sha(readFileSync(f)),h,"candidate drift "+f);
for(const [f,h] of Object.entries(protocol.baselineFilesSha256))assert.equal(sha(readFileSync(resolve(base,f))),h,"parent drift "+f);
const oldPool=aiLateGamePoolIdentity("frostlamp",OLD),newPool=aiLateGamePoolIdentity("frostlamp",NEW);assert.equal(oldPool.poolHash,protocol.poolHash);assert.equal(newPool.poolHash,protocol.poolHash);
const journal=arg("--journal"),rows:Row[]=[];writeFileSync(journal,"",{flag:"wx"});
for(const choice of schedule){
 const newArm=choice.arm==="new";let s=createHeadlessLobbyGame(choice.seed,undefined,F,newArm?NEW:OLD),baseline:GameState|null=newArm?null:parent.createHeadlessLobbyGame(choice.seed,undefined,F,OLD);
 assert.equal(s.players.find(p=>p.heroId===HERO&&p.heroPowerId===POWER)?.id??null,choice.renoSeat);
 if(baseline)assert.equal(hash(s),hash(baseline));
 let phases=0,renoDiedRound:number|null=null;const receipts:AiRenoGoldenReceipt[]=[],trajectory=createHash("sha256").update(hash(s));
 while(s.phase!=="gameOver"&&phases<80){
  const before=s,next=advanceHeadlessGameWithRenoGoldenDiagnostics(s,r=>{assert.equal(before.phase,"recruit");assert.ok(Object.isFrozen(r)&&Object.isFrozen(r.before)&&Object.isFrozen(r.after));receipts.push(r);});
  assert.equal(hash(next),hash(advanceHeadlessGame(s)),"native observer drift");
  if(baseline){baseline=parent.advanceHeadlessGame(baseline);assert.equal(hash(next),hash(baseline),"legacy parent drift");}
  assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(next))),"save rejected "+choice.seed+"/"+phases);
  const reno=next.players.find(p=>p.id===choice.renoSeat);
  if(reno&&reno.heroPowerId===POWER){assert.ok((reno.heroPowerCounters.renoUsed??0)<=1);if(!reno.alive&&renoDiedRound===null)renoDiedRound=next.round;}
  s=next;phases++;trajectory.update(hash(s));
 }
 assert.equal(s.phase,"gameOver");if(baseline)assert.equal(baseline.phase,"gameOver");
 const reno=s.players.find(p=>p.id===choice.renoSeat);
 const row:Row={...choice,phases,parity:phases,saveChecks:phases,trajectory:trajectory.digest("hex"),receipts,finalRenoUses:reno?.heroPowerCounters.renoUsed??0,lastRound:s.round,renoDiedRound};
 rows.push(row);appendFileSync(journal,JSON.stringify(row)+"\n");console.error(choice.seed,choice.arm,choice.renoSeat,phases,receipts.map(r=>[r.round,r.before.definitionId,r.before.tier]));
}
const summary=summarize(rows);writeFileSync(arg("--report"),JSON.stringify({spec,oldPool,newPool,manifestSha256:sha(manifest),rawSha256:sha(readFileSync(journal)),summary},null,2)+"\n");console.log(JSON.stringify(summary,null,2));
