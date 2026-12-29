/** Fixed fresh native hero-rule receipt smoke, not a formal AI policy comparison. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {createHeadlessLobbyGame,advanceHeadlessGame,advanceHeadlessGameWithKraggGoldDiagnostics,type GameState,type AiKraggGoldReceipt} from "../lib/game/engine.ts";
import {aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V183_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v183.ts";
import {S15_V184_ROSTER_VERSION as NEW,S15_KRAGG_POWER_ID as POWER,S15_KRAGG_HERO_ID as HERO} from "../lib/game/s15-rotation-v184.ts";
const spec={blockStart:103500001,blockSize:2000,salt:"r212-v184-kragg-v1",candidateCount:2000},unconditionalCount=4,targetedPerSeat=2,oldCount=4;
const sha=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex"),hash=(x:unknown)=>sha(JSON.stringify(x));
function arg(k:string){const i=process.argv.indexOf(k);assert.ok(i>=0&&process.argv[i+1],k);return process.argv[i+1];}
const base=resolve(arg("--baseline-dir")),selector=await import(pathToFileURL(resolve(base,"scripts/select-balanced-tribe-seeds.ts")).href),ledger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href);
ledger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});
const parent=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href);
type Choice={seed:number;arm:"new"|"old";stratum:"unconditional"|"kragg-seat"|"legacy";seat:string|null};
const schedule:Choice[]=[],targets:Record<string,number>={};let old=0,examined=0;
for(const [i,seed] of (selector.hashedCandidateSeeds(spec) as number[]).entries()){
  const s=createHeadlessLobbyGame(seed,undefined,F,NEW),seat=s.players.find(p=>p.heroId===HERO&&p.heroPowerId===POWER)?.id??null;examined++;
  if(i<unconditionalCount)schedule.push({seed,arm:"new",stratum:"unconditional",seat});
  else if(seat&&(targets[seat]??0)<targetedPerSeat){schedule.push({seed,arm:"new",stratum:"kragg-seat",seat});targets[seat]=(targets[seat]??0)+1;}
  else if(old<oldCount){schedule.push({seed,arm:"old",stratum:"legacy",seat:null});old++;}
  if(old===oldCount&&Object.keys(targets).length===8&&Object.values(targets).every(n=>n===targetedPerSeat))break;
}
assert.equal(schedule.length,24);const manifestObject={spec,unconditionalCount,targetedPerSeat,oldCount,examined,schedule,playedGames:0,maxPhases:80};
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify(manifestObject,null,2)+"\n",{flag:"wx"});process.exit(0);}
type Settlement=AiKraggGoldReceipt&{goldSpentAfterRecruit:number;endGold:number;endTier:number;aliveAfterRecruit:boolean};
type PowerObservation={round:number;phase:string;powerId:string|null;used:number;bonus:number;alive:boolean};
type Row=Choice&{phases:number;parity:number;saveChecks:number;trajectory:string;receipts:Settlement[];powerTimeline:PowerObservation[];lastRound:number};
function summarize(rows:Row[]){
  assert.deepEqual(rows.map(r=>r.seed),schedule.map(s=>s.seed));assert.equal(new Set(rows.map(r=>r.seed)).size,rows.length);
  const summary={newGames:0,oldGames:0,newPhases:0,oldPhases:0,newSaveChecks:0,oldSaveChecks:0,kraggGames:0,actualUses:0,actualUsesBySeat:{} as Record<string,number>,kraggGamesBySeat:{} as Record<string,number>,unspent:0,earliestActivation:null as number|null,latestActivation:0,rounds:{} as Record<string,number>,reason:{} as Record<string,number>,totalPrintedGold:0,totalActualGold:0,overTen:0,withExtraTrigger:0,withLabelGold:0,nativeSpend:0,nativeUpgrade:0,spendAtLeastBaseGrant:0,powerSwitches:0,unusedAliveRounds:0,promotion:false};
  for(const row of rows){
    assert.equal(row.phases,row.parity);assert.equal(row.phases,row.saveChecks);
    if(row.arm==="old"){summary.oldGames++;summary.oldPhases+=row.phases;summary.oldSaveChecks+=row.saveChecks;assert.equal(row.receipts.length,0);continue;}
    summary.newGames++;summary.newPhases+=row.phases;summary.newSaveChecks+=row.saveChecks;
    if(row.seat!==null){
      summary.kraggGames++;summary.kraggGamesBySeat[row.seat]=(summary.kraggGamesBySeat[row.seat]??0)+1;
      if(!row.receipts.length)summary.unspent++;
    }
    assert.ok(row.receipts.length<=1);
    summary.powerSwitches+=row.powerTimeline.filter((p,i)=>i>0&&p.powerId!==row.powerTimeline[i-1].powerId).length;
    for(const p of row.powerTimeline)if(p.powerId===POWER&&p.used===0&&p.alive){assert.equal(p.bonus,p.round-1);summary.unusedAliveRounds++;}
    for(const r of row.receipts){
      assert.equal(r.playerId,row.seat);assert.equal(r.uses,1);assert.equal(r.goldSpentDelta,0);assert.equal(r.bonus,r.round-1);assert.equal(r.printedGain,r.round+1);
      assert.equal(r.goldAfter-r.goldBefore,r.printedGain*r.multiplier+r.labelGold);assert.ok(r.multiplier>=1);
      if(r.reason==="urgent")assert.ok(r.health+r.armor<=15);
      if(r.reason==="deadline")assert.ok(r.round>=7);
      if(r.reason==="upgrade-window"){assert.ok(r.round>=5&&r.round<7);assert.ok(r.upgradeCost>r.goldBefore&&r.upgradeCost+3<=r.goldAfter);}
      summary.actualUses++;summary.actualUsesBySeat[r.playerId]=(summary.actualUsesBySeat[r.playerId]??0)+1;
      summary.earliestActivation=Math.min(summary.earliestActivation??r.round,r.round);summary.latestActivation=Math.max(summary.latestActivation,r.round);
      summary.rounds[r.round]=(summary.rounds[r.round]??0)+1;summary.reason[r.reason]=(summary.reason[r.reason]??0)+1;
      summary.totalPrintedGold+=r.printedGain;summary.totalActualGold+=r.goldAfter-r.goldBefore;summary.overTen+=Number(r.goldAfter>10);
      summary.withExtraTrigger+=Number(r.multiplier>1);summary.withLabelGold+=Number(r.labelGold>0);
      summary.nativeSpend+=Number(r.goldSpentAfterRecruit>0);summary.nativeUpgrade+=Number(r.endTier>r.tier);summary.spendAtLeastBaseGrant+=Number(r.goldSpentAfterRecruit>=r.printedGain);
    }
  }
  assert.ok(summary.actualUses>0);return summary;
}
const manifest=readFileSync(arg("--manifest")),protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
assert.deepEqual(JSON.parse(manifest.toString()),manifestObject);assert.equal(sha(manifest),protocol.manifestSha256);
if(process.argv.includes("--verify")){
  const raw=gunzipSync(readFileSync(arg("--archive"))),report=JSON.parse(readFileSync(arg("--report"),"utf8"));
  assert.equal(sha(raw),report.rawSha256);assert.deepEqual(summarize(raw.toString().trim().split("\n").map(l=>JSON.parse(l))),report.summary);
  console.log("verified without replay");process.exit(0);
}
for(const [f,h] of Object.entries(protocol.candidateFilesSha256))assert.equal(sha(readFileSync(f)),h,"candidate drift "+f);
for(const [f,h] of Object.entries(protocol.baselineFilesSha256))assert.equal(sha(readFileSync(resolve(base,f))),h,"parent drift "+f);
const oldPool=aiLateGamePoolIdentity("frostlamp",OLD),newPool=aiLateGamePoolIdentity("frostlamp",NEW);
assert.equal(oldPool.poolHash,protocol.poolHash);assert.equal(newPool.poolHash,protocol.poolHash);
const journal=arg("--journal"),rows:Row[]=[];writeFileSync(journal,"",{flag:"wx"});
for(const choice of schedule){
  const newArm=choice.arm==="new";let s=createHeadlessLobbyGame(choice.seed,undefined,F,newArm?NEW:OLD),baseline:GameState|null=newArm?null:parent.createHeadlessLobbyGame(choice.seed,undefined,F,OLD);
  assert.equal(s.players.find(p=>p.heroId===HERO&&p.heroPowerId===POWER)?.id??null,choice.seat);
  if(baseline)assert.equal(hash(s),hash(baseline));
  let phases=0;const receipts:Settlement[]=[],trajectory=createHash("sha256").update(hash(s)),powerTimeline:PowerObservation[]=[];
  while(s.phase!=="gameOver"&&phases<80){
    const actual:AiKraggGoldReceipt[]=[],next=advanceHeadlessGameWithKraggGoldDiagnostics(s,r=>{assert.equal(s.phase,"recruit");assert.ok(Object.isFrozen(r));actual.push(r);});
    assert.equal(hash(next),hash(advanceHeadlessGame(s)),"native observer drift");
    if(baseline){baseline=parent.advanceHeadlessGame(baseline);assert.equal(hash(next),hash(baseline),"legacy parent drift");}
    assert.ok(normalizePersistedGameState(structuredClone(next)),"save rejected "+choice.seed+"/"+phases);
    for(const receipt of actual){const p=next.players.find(p=>p.id===receipt.playerId)!;receipts.push({...receipt,goldSpentAfterRecruit:p.goldSpentThisTurn,endGold:p.gold,endTier:p.tavernTier,aliveAfterRecruit:p.alive});}
    const owner=next.players.find(p=>p.id===choice.seat);
    if(owner)powerTimeline.push({round:next.round,phase:next.phase,powerId:owner.heroPowerId,used:owner.heroPowerCounters.kraggUsed??0,bonus:owner.heroPowerCounters.kraggBonus??0,alive:owner.alive});
    s=next;phases++;trajectory.update(hash(s));
  }
  assert.equal(s.phase,"gameOver");if(baseline)assert.equal(baseline.phase,"gameOver");
  const row:Row={...choice,phases,parity:phases,saveChecks:phases,trajectory:trajectory.digest("hex"),receipts,powerTimeline,lastRound:s.round};
  rows.push(row);appendFileSync(journal,JSON.stringify(row)+"\n");console.error(choice.seed,choice.arm,choice.seat,phases,receipts.map(r=>[r.round,r.reason,r.goldBefore,r.goldAfter,r.goldSpentAfterRecruit,r.tier,r.endTier]));
}
const summary=summarize(rows);writeFileSync(arg("--report"),JSON.stringify({spec,oldPool,newPool,manifestSha256:sha(manifest),rawSha256:sha(readFileSync(journal)),summary},null,2)+"\n");console.log(JSON.stringify(summary,null,2));
