/** Native settled-choice observation, not an alternative-policy strength test. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {appendFileSync,readFileSync,writeFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {createHeadlessLobbyGame,advanceHeadlessGameWithRenoDecisionDiagnostics,type GameState,type AiRenoDecisionWindow,type AiRenoGoldenReceipt} from "../lib/game/engine.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V183_ROSTER_VERSION as V,S15_RENO_POWER_ID as POWER,S15_RENO_HERO_ID as HERO} from "../lib/game/s15-rotation-v183.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
import {aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
const spec={blockStart:103493001,blockSize:2000,candidateCount:2000,salt:"r211-v183-reno-decision-v2"};
const targetedPerSeat=3,maxPhases=80;
const sha=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex"),hash=(x:unknown)=>sha(JSON.stringify(x));
function arg(k:string){const i=process.argv.indexOf(k);assert.ok(i>=0&&process.argv[i+1],k);return process.argv[i+1];}
const parentDir=resolve(arg("--baseline-dir"));
const selector=await import(pathToFileURL(resolve(parentDir,"scripts/select-balanced-tribe-seeds.ts")).href);
const ledger=await import(pathToFileURL(resolve(parentDir,"scripts/ai-seed-ledger.ts")).href);
ledger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});
const parent=await import(pathToFileURL(resolve(parentDir,"lib/game/engine.ts")).href);
type Match={seed:number;seat:string;profile:string;tribes:readonly string[]};
const matches:Match[]=[],seatCounts:Record<string,number>={};let initializations=0;
for(const seed of selector.hashedCandidateSeeds(spec) as number[]){
  const s=parent.createHeadlessLobbyGame(seed,undefined,F,V) as GameState;
  const p=s.players.find(p=>p.id!=="player-0"&&p.heroId===HERO&&p.heroPowerId===POWER);
  initializations++;
  if(!p||(seatCounts[p.id]??0)>=targetedPerSeat)continue;
  seatCounts[p.id]=(seatCounts[p.id]??0)+1;
  matches.push({seed,seat:p.id,profile:getAiStrategyProfile(p.id).id,tribes:s.activeTribes});
  if(matches.length===7*targetedPerSeat)break;
}
assert.equal(matches.length,21);assert.equal(Object.keys(seatCounts).length,7);
const manifestObject={spec,targetedPerSeat,maxPhases,initializations,seatCounts,matches,playedGames:0};
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify(manifestObject,null,2)+"\n",{flag:"wx"});process.exit(0);}
type Fate={round:number;alive:boolean;board:readonly string[];hand:readonly string[];uses:number;heroPowerId:string|null;gold:number;health:number;armor:number};
type Row=Match&{phases:number;windows:AiRenoDecisionWindow[];receipts:AiRenoGoldenReceipt[];fates:Fate[];powerTimeline:readonly {phase:number;round:number;id:string|null;uses:number}[];trajectory:string};
function summarize(rows:Row[]){
  assert.deepEqual(rows.map(r=>r.seed),matches.map(m=>m.seed));
  const out={games:rows.length,phases:0,windows:0,midLateWindows:0,activations:0,unspent:0,lateActivations:0,activationRounds:{} as Record<string,number>,powerSwitches:0,chosenZeroGrowth:0,chosenExistingPair:0,chosenNotRetainedNextRecruit:0,chosenNotRetainedSecondRecruit:0,healthyZeroGrowthAlternatives:[] as unknown[],strictPairGrowthWindows:[] as unknown[],tierGateHigherDelta:[] as unknown[],omittedPrintedEndTurn:[] as unknown[],sevenSeatCounts:{} as Record<string,number>,promotion:false};
  for(const row of rows){
    out.phases+=row.phases;out.windows+=row.windows.length;out.midLateWindows+=row.windows.filter(w=>w.round>=6).length;
    out.sevenSeatCounts[row.seat]=(out.sevenSeatCounts[row.seat]??0)+1;
    const uses=row.windows.filter(w=>w.selectedId!==null);assert.ok(uses.length<=1);
    assert.deepEqual(uses.map(w=>[w.playerId,w.round,w.selectedId]),row.receipts.map(r=>[r.playerId,r.round,r.before.instanceId]));
    out.powerSwitches+=row.powerTimeline.filter((p,i)=>i>0&&p.id!==row.powerTimeline[i-1].id).length;
    for(const r of row.receipts){assert.equal(r.uses,1);assert.equal(r.goldSpentDelta,0);assert.equal(r.before.golden,false);assert.equal(r.after.golden,true);assert.equal(r.before.instanceId,r.after.instanceId);}
    if(!uses.length)out.unspent++;
    for(const w of row.windows){
      assert.equal(w.playerId,row.seat);
      const selected=w.options.find(o=>o.instanceId===w.selectedId);
      if(!selected)continue;
      assert.ok(selected.legal&&selected.admitted);
      assert.equal(w.options.filter(o=>o.legal&&o.admitted).sort((a,b)=>b.delta-a.delta||b.tier-a.tier||a.instanceId.localeCompare(b.instanceId))[0].instanceId,selected.instanceId);
      out.activations++;out.activationRounds[w.round]=(out.activationRounds[w.round]??0)+1;out.lateActivations+=Number(w.round>=9);
      out.chosenZeroGrowth+=Number(selected.growth<=0);out.chosenExistingPair+=Number(selected.sameOwnedOrdinaryCopies>=2);
      const next=row.fates.find(f=>f.round===w.round+1&&f.alive),second=row.fates.find(f=>f.round===w.round+2&&f.alive);
      const absent=(f:Fate|undefined,id:string)=>!!f&&!f.board.includes(id)&&!f.hand.includes(id);
      out.chosenNotRetainedNextRecruit+=Number(absent(next,selected.instanceId));out.chosenNotRetainedSecondRecruit+=Number(absent(second,selected.instanceId));
      for(const alt of w.options.filter(o=>o.instanceId!==selected.instanceId&&o.legal)){
        const base={seat:row.seat,seed:row.seed,round:w.round,health:w.health+w.armor,selected,alternative:alt,selectedAbsentNext:absent(next,selected.instanceId),selectedAbsentSecond:absent(second,selected.instanceId),alternateOwnedNext:!!next&&!absent(next,alt.instanceId),alternateOwnedSecond:!!second&&!absent(second,alt.instanceId)};
        // Predeclared conservative visible screens, not post-hoc strength claims.
        if(w.round>=6&&w.health+w.armor>15&&selected.growth<=0&&alt.growth>=6&&alt.delta>=selected.delta-4)
          out.healthyZeroGrowthAlternatives.push(base);
        if(w.round>=6&&w.health+w.armor>15&&selected.sameOwnedOrdinaryCopies>=2&&alt.sameOwnedOrdinaryCopies===1&&alt.growth>=6&&alt.delta>=selected.delta-4)
          out.strictPairGrowthWindows.push(base);
        if(w.round>=6&&w.health+w.armor>15&&!alt.admitted&&alt.delta>selected.delta&&alt.growth>=4)
          out.tierGateHigherDelta.push(base);
        // Actual known unsupported composition cases, only visible source with eligible board/hand recipients.
        if(w.round>=6&&alt.endTurnKind!==null&&["buffOwned","buffLowerThanSource","gainMinion","gainRandomGeneratedMinion","triggerBothAdjacentBattlecries"].includes(alt.endTurnKind)&&alt.growth<=0)
          out.omittedPrintedEndTurn.push(base);
      }
    }
  }
  return out;
}
const manifest=readFileSync(arg("--manifest")),protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));assert.deepEqual(JSON.parse(manifest.toString()),manifestObject);assert.equal(sha(manifest),protocol.manifestSha256);
if(process.argv.includes("--verify")){
  const raw=gunzipSync(readFileSync(arg("--archive"))),report=JSON.parse(readFileSync(arg("--report"),"utf8"));
  assert.equal(sha(raw),report.rawSha256);assert.deepEqual(summarize(raw.toString().trim().split("\n").map(l=>JSON.parse(l))),report.summary);console.log("verified without replay");process.exit(0);
}
for(const [f,h] of Object.entries(protocol.candidateFilesSha256))assert.equal(sha(readFileSync(f)),h,"candidate drift "+f);
for(const [f,h] of Object.entries(protocol.baselineFilesSha256))assert.equal(sha(readFileSync(resolve(parentDir,f))),h,"parent drift "+f);
assert.equal(aiLateGamePoolIdentity("frostlamp",V).poolHash,protocol.poolHash);
const rows:Row[]=[],journal=arg("--journal");writeFileSync(journal,"",{flag:"wx"});
for(const match of matches){
  let s=createHeadlessLobbyGame(match.seed,undefined,F,V),base=parent.createHeadlessLobbyGame(match.seed,undefined,F,V) as GameState;
  assert.equal(hash(s),hash(base));
  const windows:AiRenoDecisionWindow[]=[],receipts:AiRenoGoldenReceipt[]=[],fates:Fate[]=[],powerTimeline:{phase:number;round:number;id:string|null;uses:number}[]=[{phase:0,round:s.round,id:POWER,uses:0}],trajectory=createHash("sha256").update(hash(s));
  let phases=0;
  while(s.phase!=="gameOver"&&phases<maxPhases){
    const next=advanceHeadlessGameWithRenoDecisionDiagnostics(s,w=>{assert.ok(Object.isFrozen(w)&&Object.isFrozen(w.options)&&w.options.every(Object.isFrozen));if(w.playerId===match.seat)windows.push(w);},r=>{if(r.playerId===match.seat)receipts.push(r);});
    base=parent.advanceHeadlessGame(base);assert.equal(hash(next),hash(base),"observer drift");
    const p=next.players.find(p=>p.id===match.seat)!;
    powerTimeline.push({phase:phases+1,round:next.round,id:p.heroPowerId,uses:p.heroPowerCounters.renoUsed??0});
    if(next.phase==="combat")fates.push({round:next.round,alive:p.alive,board:p.board.map(m=>m.instanceId),hand:p.hand.map(m=>m.instanceId),uses:p.heroPowerCounters.renoUsed??0,heroPowerId:p.heroPowerId,gold:p.gold,health:p.health,armor:p.armor});
    s=next;phases++;trajectory.update(hash(s));
  }
  assert.equal(s.phase,"gameOver");
  // Identity-changing spells or events may replace Reno and reset the counter.
  // Native activation receipts, not the final power's unrelated counter, settle uses.
  assert.deepEqual(windows.filter(w=>w.selectedId!==null).map(w=>[w.round,w.selectedId]),receipts.map(r=>[r.round,r.before.instanceId]));
  if(powerTimeline.every(p=>p.id===POWER))assert.equal(receipts.length,powerTimeline.at(-1)?.uses);
  const row:Row={...match,phases,windows,receipts,fates,powerTimeline,trajectory:trajectory.digest("hex")};
  rows.push(row);appendFileSync(journal,JSON.stringify(row)+"\n");console.error(match.seed,match.seat,phases,windows.map(w=>[w.round,w.selectedId]));
}
const summary=summarize(rows);
writeFileSync(arg("--report"),JSON.stringify({spec,manifestSha256:sha(manifest),rawSha256:sha(readFileSync(journal)),summary},null,2)+"\n");
console.log(JSON.stringify(summary,null,2));
