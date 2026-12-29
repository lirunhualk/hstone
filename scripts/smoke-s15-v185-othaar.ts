/** Fresh, fixed native hero-rule receipt smoke, not a formal AI-strategy comparison. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {createHeadlessLobbyGame,advanceHeadlessGame,advanceHeadlessGameWithOthaarDiscountDiagnostics,type GameState,type AiOthaarDiscountReceipt} from "../lib/game/engine.ts";
import {aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V184_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v184.ts";
import {S15_V185_ROSTER_VERSION as NEW,S15_OTHAAR_POWER_ID as POWER,S15_OTHAAR_HERO_ID as HERO} from "../lib/game/s15-rotation-v185.ts";
const spec={blockStart:103510001,blockSize:2000,salt:"r213-v185-othaar-v1",candidateCount:2000},unconditionalCount=4,targetedPerSeat=2,oldCount=4;
const sha=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex"),hash=(x:unknown)=>sha(JSON.stringify(x));
function arg(k:string){const i=process.argv.indexOf(k);assert.ok(i>=0&&process.argv[i+1],k);return process.argv[i+1];}
const base=resolve(arg("--baseline-dir")),selector=await import(pathToFileURL(resolve(base,"scripts/select-balanced-tribe-seeds.ts")).href),ledger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href);
ledger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});
const parent=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href);
type Choice={seed:number;arm:"new"|"old";stratum:"unconditional"|"othaar-seat"|"legacy";seat:string|null};
const schedule:Choice[]=[],targets:Record<string,number>={};let old=0,examined=0;
for(const [i,seed] of (selector.hashedCandidateSeeds(spec) as number[]).entries()){
  const s=createHeadlessLobbyGame(seed,undefined,F,NEW),seat=s.players.find(p=>p.heroId===HERO&&p.heroPowerId===POWER)?.id??null;examined++;
  if(i<unconditionalCount)schedule.push({seed,arm:"new",stratum:"unconditional",seat});
  else if(seat&&(targets[seat]??0)<targetedPerSeat){schedule.push({seed,arm:"new",stratum:"othaar-seat",seat});targets[seat]=(targets[seat]??0)+1;}
  else if(old<oldCount){schedule.push({seed,arm:"old",stratum:"legacy",seat:null});old++;}
  if(old===oldCount&&Object.keys(targets).length===8&&Object.values(targets).every(n=>n===targetedPerSeat))break;
}
assert.equal(schedule.length,24);const manifestObject={spec,unconditionalCount,targetedPerSeat,oldCount,examined,schedule,playedGames:0,maxPhases:80};
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify(manifestObject,null,2)+"\n",{flag:"wx"});process.exit(0);}
type PowerObservation={round:number;phase:string;powerId:string|null;usedThisTurn?:boolean;discount:number;alive:boolean};
type Row=Choice&{phases:number;parity:number;saveChecks:number;trajectory:string;receipts:AiOthaarDiscountReceipt[];powerTimeline:PowerObservation[];lastRound:number};
function summarize(rows:Row[]){
  assert.deepEqual(rows.map(r=>r.seed),schedule.map(s=>s.seed));assert.equal(new Set(rows.map(r=>r.seed)).size,rows.length);
  const summary={newGames:0,oldGames:0,newPhases:0,oldPhases:0,newSaveChecks:0,oldSaveChecks:0,othaarGames:0,actualActivations:0,actualUsesBySeat:{} as Record<string,number>,othaarGamesBySeat:{} as Record<string,number>,uniqueActivatedSeatRounds:0,earliestActivation:null as number|null,latestActivation:0,midLateR6Plus:0,totalActualDiscountGranted:0,extraTriggers:0,stackedActivations:0,maxBank:0,actualDiscountPurchases:0,positiveGoldSavingPurchases:0,zeroGoldSavingPurchases:0,healthPurchases:0,marginalActualGoldSaved:0,marginalActualHealthSaved:0,freeGoldPurchases:0,powerSwitches:0,promotion:false};
  for(const row of rows){
    assert.equal(row.phases,row.parity);assert.equal(row.phases,row.saveChecks);
    if(row.arm==="old"){summary.oldGames++;summary.oldPhases+=row.phases;summary.oldSaveChecks+=row.saveChecks;assert.equal(row.receipts.length,0);continue;}
    summary.newGames++;summary.newPhases+=row.phases;summary.newSaveChecks+=row.saveChecks;
    if(row.seat!==null){summary.othaarGames++;summary.othaarGamesBySeat[row.seat]=(summary.othaarGamesBySeat[row.seat]??0)+1;}
    summary.powerSwitches+=row.powerTimeline.filter((p,i)=>i>0&&p.powerId!==row.powerTimeline[i-1].powerId).length;
    const credits=new Map<string,number>(),activated=new Set<string>();
    for(const r of row.receipts){
      assert.equal(r.playerId,row.seat);assert.ok(r.round>=3);
      const k=r.playerId+"|"+r.round;
      if(r.kind==="activation"){
        assert.equal(r.goldSpentDelta,0);assert.equal(r.discountAfter-r.discountBefore,r.multiplier);assert.ok(r.multiplier>=1);
        credits.set(k,(credits.get(k)??0)+r.multiplier);activated.add(k);
        summary.actualActivations++;summary.actualUsesBySeat[r.playerId]=(summary.actualUsesBySeat[r.playerId]??0)+1;
        summary.earliestActivation=Math.min(summary.earliestActivation??r.round,r.round);summary.latestActivation=Math.max(summary.latestActivation,r.round);
        summary.midLateR6Plus+=Number(r.round>=6);summary.totalActualDiscountGranted+=r.multiplier;summary.extraTriggers+=Number(r.multiplier>1);
        summary.stackedActivations+=Number(r.discountBefore>0);summary.maxBank=Math.max(summary.maxBank,r.discountAfter);
      }else{
        assert.ok(r.creditedThisTurn>0);assert.equal(r.creditedThisTurn,credits.get(k));credits.delete(k);
        assert.ok(r.discountBefore>=r.creditedThisTurn);assert.equal(r.discountAfter,0);
        assert.equal(r.withoutCurrentGrant-r.cost,r.marginalSaving);assert.ok(r.marginalSaving>=0&&r.marginalSaving<=r.creditedThisTurn);
        summary.actualDiscountPurchases++;
        if(r.currency==="gold"){summary.marginalActualGoldSaved+=r.marginalSaving;summary.positiveGoldSavingPurchases+=Number(r.marginalSaving>0);summary.zeroGoldSavingPurchases+=Number(r.marginalSaving===0);summary.freeGoldPurchases+=Number(r.cost===0);}
        else {summary.healthPurchases++;summary.marginalActualHealthSaved+=r.marginalSaving;}
      }
    }
    summary.uniqueActivatedSeatRounds+=activated.size;
  }
  assert.ok(summary.actualActivations>0&&summary.actualDiscountPurchases>0);return summary;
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
  let phases=0;const receipts:AiOthaarDiscountReceipt[]=[],trajectory=createHash("sha256").update(hash(s)),powerTimeline:PowerObservation[]=[];
  while(s.phase!=="gameOver"&&phases<80){
    const next=advanceHeadlessGameWithOthaarDiscountDiagnostics(s,r=>{assert.equal(s.phase,"recruit");assert.ok(Object.isFrozen(r));receipts.push(r);});
    assert.equal(hash(next),hash(advanceHeadlessGame(s)),"native observer drift");
    if(baseline){baseline=parent.advanceHeadlessGame(baseline);assert.equal(hash(next),hash(baseline),"legacy parent drift");}
    assert.ok(normalizePersistedGameState(structuredClone(next)),"save rejected "+choice.seed+"/"+phases);
    const owner=next.players.find(p=>p.id===choice.seat);
    if(owner)powerTimeline.push({round:next.round,phase:next.phase,powerId:owner.heroPowerId,usedThisTurn:owner.heroPowerActiveThisTurn,discount:owner.nextTavernSpellDiscount,alive:owner.alive});
    s=next;phases++;trajectory.update(hash(s));
  }
  assert.equal(s.phase,"gameOver");if(baseline)assert.equal(baseline.phase,"gameOver");
  const row:Row={...choice,phases,parity:phases,saveChecks:phases,trajectory:trajectory.digest("hex"),receipts,powerTimeline,lastRound:s.round};
  rows.push(row);appendFileSync(journal,JSON.stringify(row)+"\n");console.error(choice.seed,choice.arm,choice.seat,phases,receipts.filter(r=>r.kind==="activation").length,receipts.filter(r=>r.kind==="purchase").map(r=>[r.round,r.currency,r.cost,r.marginalSaving]));
}
const summary=summarize(rows);writeFileSync(arg("--report"),JSON.stringify({spec,oldPool,newPool,manifestSha256:sha(manifest),rawSha256:sha(readFileSync(journal)),summary},null,2)+"\n");console.log(JSON.stringify(summary,null,2));
