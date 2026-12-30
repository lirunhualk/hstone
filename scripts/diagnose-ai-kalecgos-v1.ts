/** Native late-game Kalecgos decision/payout audit, no production policy change.
 * Seed schedule uses public initial tribes only and never selects by results. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {advanceHeadlessGame,advanceHeadlessGameWithKalecgosDiagnostics,type AiKalecgosRow} from "../lib/game/engine.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V186_ROSTER_VERSION as VERSION} from "../lib/game/s15-rotation-v186.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
const CORE="s15-BGS_041";
const spec={blockStart:103550001,blockSize:2000,salt:"r216-v186-kalecgos-engine-native-v1",candidateCount:2000},unconditionalCount=8,targetedCount=16;
const sha=(v:string|Buffer)=>createHash("sha256").update(v).digest("hex"),hash=(v:unknown)=>sha(JSON.stringify(v));
const uniq=(v:readonly string[])=>new Set(v).size;
function arg(k:string):string{const i=process.argv.indexOf(k);assert.ok(i>=0&&process.argv[i+1],"missing "+k);return process.argv[i+1];}
type Match={seed:number;stratum:"unconditional"|"dragon";dragon:boolean;tribes:string[]};
type Game=Match&{phases:number;parity:number;saveChecks:number;trajectorySha256:string;rows:AiKalecgosRow[]};
const base=resolve(arg("--baseline-dir"));
const parentBench=await import(pathToFileURL(resolve(base,"scripts/benchmark-ai-late-game.ts")).href);
const selector=await import(pathToFileURL(resolve(base,"scripts/select-balanced-tribe-seeds.ts")).href);
const ledger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href);
ledger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});
const schedule:Match[]=[];let selected=0;
for(const [i,seed] of (selector.hashedCandidateSeeds(spec) as number[]).entries()){
  const s=parentBench.createAiLateGameBenchmarkGame("frostlamp",seed,VERSION),dragon=s.activeTribes.includes("dragon");
  if(i<unconditionalCount)schedule.push({seed,stratum:"unconditional",dragon,tribes:[...s.activeTribes]});
  else if(dragon&&selected<targetedCount){schedule.push({seed,stratum:"dragon",dragon,tribes:[...s.activeTribes]});selected++;}
  if(selected===targetedCount)break;
}
assert.equal(schedule.length,unconditionalCount+targetedCount);
if(process.argv.includes("--select")){
  writeFileSync(arg("--manifest"),JSON.stringify({spec,unconditionalCount,targetedCount,schedule,playedGames:0,maxPhases:80},null,2)+"\n",{flag:"wx"});process.exit(0);
}
const sample=readFileSync(arg("--manifest")),protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
assert.deepEqual(JSON.parse(sample.toString()).schedule,schedule);assert.equal(sha(sample),protocol.manifestSha256);
type StrictExample={seed:number;seat:string;profile:string;round:number;id:string;definitionId:string;gold:number;quote:number;nativeMargin:number;nativeGain:number;
  soldId:string;watchers:number;dragons:number;printedStats:number;statsDelta:number;weightedHypothesis:number;actualBoundary:"paid-refresh"|"stop"};
function summarize(games:Game[]){
  assert.deepEqual(games.map(g=>g.seed),schedule.map(g=>g.seed));assert.equal(uniq(games.map(g=>String(g.seed))),games.length);
  let coreWindows=0,coreOfferEpisodes=0,coreOfferBought=0,coreOfferRetained=0,coreBoardTurns=0,corePurchases=0,corePlays=0,coreSales=0,
    watcherPulses=0,directPulses=0,unattributedPulses=0,goldenPulses=0,targets=0,exactTargets=0,printedStats=0,actualStats=0,
    battlecryOfferEpisodes=0,legalBattlecryEpisodes=0,legalBought=0,legalBoughtPlays=0,legalBoughtDirectPulse=0,legalBoughtRetained=0;
  const coreOfferGames=new Set<number>(),coreBoardGames=new Set<number>(),pulseGames=new Set<number>(),directGames=new Set<number>();
  const watcherProfiles=new Set<string>(),pulseProfiles=new Set<string>(),strict:StrictExample[]=[];
  const legalProfiles:Record<string,number>={};
  for(const g of games){
    assert.equal(g.parity,g.phases);assert.equal(g.saveChecks,g.phases);
    const rowKeys=new Set<string>();
    for(const r of g.rows){
      const key=r.seat+"/"+r.round;assert.ok(!rowKeys.has(key));rowKeys.add(key);assert.ok(r.seat!=="player-0"&&r.round>=6);
      const coreOnBoard=r.before.board.some(c=>c.definitionId===CORE)||r.afterActions.board.some(c=>c.definitionId===CORE)||r.afterEndTurn.board.some(c=>c.definitionId===CORE)||r.windows.some(w=>w.watcherIds.length>0);
      if(coreOnBoard){coreBoardTurns++;coreBoardGames.add(g.seed);watcherProfiles.add(r.profile);}
      corePurchases+=r.purchases.filter(x=>x.kind==="minion"&&x.definitionId===CORE).length;
      corePlays+=r.plays.filter(x=>x.definitionId===CORE).length;coreSales+=r.sales.filter(x=>x.definitionId===CORE).length;
      coreWindows+=r.windows.filter(w=>w.watcherIds.length>0).length;
      for(const p of r.pulses){
        assert.equal(p.componentId,CORE);assert.equal(p.attackPerTarget,p.golden?6:3);assert.equal(p.healthPerTarget,p.golden?6:3);
        assert.equal(uniq(p.targets.map(t=>t.id)),p.targets.length);assert.ok(p.targets.some(t=>t.id===p.watcherId));
        watcherPulses++;pulseGames.add(g.seed);pulseProfiles.add(r.profile);goldenPulses+=Number(p.golden);
        if(p.playedSourceId){assert.ok(r.plays.some(x=>x.id===p.playedSourceId&&x.triggerCount>0),"unmatched direct native play");directPulses++;directGames.add(g.seed);}else unattributedPulses++;
        for(const t of p.targets){targets++;const a=t.afterAttack-t.attack,h=t.afterHealth-t.health;
          printedStats+=p.attackPerTarget+p.healthPerTarget;actualStats+=a+h;
          exactTargets+=Number(t.stillOnBoard&&a===p.attackPerTarget&&h===p.healthPerTarget);
        }
      }
      const coreEpisodes=new Map<string,boolean>(),battleEpisodes=new Map<string,{id:string;definitionId:string;legal:boolean}>();
      const strictEpisodes=new Set<string>();
      let prior=[0,0,0,0];
      for(const [wi,w] of r.windows.entries()){
        const offsets=[w.actions,w.purchasesBefore,w.salesBefore,w.refreshesBefore];assert.ok(offsets.every((v,i)=>Number.isSafeInteger(v)&&v>=prior[i]));
        assert.ok(w.purchasesBefore<=r.purchases.length&&w.salesBefore<=r.sales.length&&w.refreshesBefore<=r.refreshes.length);prior=offsets;
        assert.equal(uniq([...w.offers,...w.spells].map(c=>c.id)),w.offers.length+w.spells.length);
        for(const id of w.coreOffers){const offer=w.offers.find(c=>c.id===id);assert.ok(offer&&offer.definitionId===CORE);coreEpisodes.set(id,true);}
        if(w.watcherIds.length===0)continue;
        for(const b of w.battlecries){
          const o=w.offers.find(c=>c.id===b.id&&c.definitionId===b.definitionId);assert.ok(o);
          const episode=JSON.stringify([o.id,o.definitionId]);
          const safe=o.canBuy&&o.affordable&&!o.excluded&&o.safeToPlay===true&&o.rawPlayDamage===0&&o.currency==="gold";
          const existing=battleEpisodes.get(episode)??{id:o.id,definitionId:o.definitionId,legal:false};existing.legal||=safe;battleEpisodes.set(episode,existing);
          // Only an unchosen ordinary safe BC at a real full-board refresh or final
          // stop with no competing native choice. Score+printed is a conjecture,
          // not a rerun or evidence of realizable benefit.
          if(strictEpisodes.has(episode)||r.round<9||w.tier<4||w.health+w.armor<15||w.boardSize!==7||w.dragonIds.length<3||
            w.handSize>7||!safe||!b.simple||o.golden||o.copies!==0||o.magnetic||o.cost===null||o.cost<1||o.cost>3||
            w.protectedShopId||w.bestMinionId||w.bestSpellId||w.plannedActivationId||o.rankScore!==null)continue;
          if(r.purchases.some(x=>x.instanceId===o.id&&x.definitionId===o.definitionId))continue;
          const next=r.windows[wi+1],intervalPurchases=r.purchases.slice(w.purchasesBefore,next?.purchasesBefore??r.purchases.length),
            intervalSales=r.sales.slice(w.salesBefore,next?.salesBefore??r.sales.length),intervalRefreshes=r.refreshes.slice(w.refreshesBefore,next?.refreshesBefore??r.refreshes.length);
          if(intervalPurchases.length||intervalSales.length)continue;
          const paid=intervalRefreshes.some(x=>x.currency==="gold"&&x.cost>0);
          const stop=!next&&!intervalRefreshes.length&&r.stop.gold>=o.cost&&r.afterEndShopIds.includes(o.id)&&!r.frozen&&
            ["budget","refresh-limit","refresh-unavailable"].includes(r.stop.stopReason);
          if(!paid&&!stop)continue;
          const profile=getAiStrategyProfile(r.seat);
          for(const a of b.replacementAlternatives){
            assert.ok(Number.isFinite(a.gain)&&Number.isFinite(a.growthLoss)&&Number.isFinite(a.oneTriggerPrintedStats));
            const sold=w.board.find(c=>c.id===a.soldId);assert.ok(sold);
            if(sold.golden||w.watcherIds.some(id=>!a.retainedWatcherIds.includes(id))||a.growthLoss>1e-6||
              a.oneTriggerPrintedStats<18||a.statsDelta+a.oneTriggerPrintedStats<=0||a.gain>=w.replacementMargin||
              a.gain+a.oneTriggerPrintedStats*profile.statWeight<w.replacementMargin)continue;
            strictEpisodes.add(episode);strict.push({seed:g.seed,seat:r.seat,profile:r.profile,round:r.round,id:o.id,definitionId:o.definitionId,
              gold:w.gold,quote:o.cost,nativeMargin:w.replacementMargin,nativeGain:a.gain,soldId:a.soldId,watchers:a.retainedWatcherIds.length,
              dragons:a.retainedDragonIds.length,printedStats:a.oneTriggerPrintedStats,statsDelta:a.statsDelta,
              weightedHypothesis:a.gain+a.oneTriggerPrintedStats*profile.statWeight,actualBoundary:paid?"paid-refresh":"stop"});break;
          }
        }
      }
      for(const [id] of coreEpisodes){coreOfferEpisodes++;coreOfferGames.add(g.seed);const bought=r.purchases.some(c=>c.instanceId===id&&c.definitionId===CORE);
        coreOfferBought+=Number(bought);coreOfferRetained+=Number(bought&&r.afterEndTurn.board.some(c=>c.instanceId===id&&c.definitionId===CORE));}
      for(const b of battleEpisodes.values()){
        battlecryOfferEpisodes++;if(!b.legal)continue;legalBattlecryEpisodes++;legalProfiles[r.profile]=(legalProfiles[r.profile]??0)+1;
        const bought=r.purchases.some(x=>x.instanceId===b.id&&x.definitionId===b.definitionId);
        legalBought+=Number(bought);legalBoughtPlays+=Number(bought&&r.plays.some(x=>x.id===b.id&&x.definitionId===b.definitionId));
        legalBoughtDirectPulse+=Number(bought&&r.pulses.some(p=>p.playedSourceId===b.id));
        legalBoughtRetained+=Number(bought&&r.afterEndTurn.board.some(c=>c.instanceId===b.id&&c.definitionId===b.definitionId));
      }
    }
  }
  const strictGames=new Set(strict.map(x=>x.seed)),strictProfiles=new Set(strict.map(x=>x.profile));
  return {games:games.length,dragonGames:games.filter(g=>g.dragon).length,phases:games.reduce((n,g)=>n+g.phases,0),parity:games.reduce((n,g)=>n+g.parity,0),saveChecks:games.reduce((n,g)=>n+g.saveChecks,0),
    coreWindows,coreOfferEpisodes,coreOfferGames:coreOfferGames.size,coreOfferBought,coreOfferRetained,coreBoardTurns,coreBoardGames:coreBoardGames.size,
    watcherProfiles:[...watcherProfiles].sort(),corePurchases,corePlays,coreSales,watcherPulses,directPulses,unattributedPulses,goldenPulses,pulseGames:pulseGames.size,
    directGames:directGames.size,pulseProfiles:[...pulseProfiles].sort(),targets,exactTargets,printedStats,actualStats,battlecryOfferEpisodes,legalBattlecryEpisodes,legalProfiles,
    legalBought,legalBoughtPlays,legalBoughtDirectPulse,legalBoughtRetained,strictExamples:strict,strictGames:strictGames.size,strictProfiles:[...strictProfiles].sort(),
    exposureEntryGate:strictGames.size>=12&&strictProfiles.size===7,promotion:false};
}
if(process.argv.includes("--verify")){
  const raw=gunzipSync(readFileSync(arg("--archive"))),report=JSON.parse(readFileSync(arg("--report"),"utf8"));
  assert.equal(sha(raw),report.rawSha256);assert.deepEqual(summarize(raw.toString().trim().split("\n").map(l=>JSON.parse(l))),report.summary);console.log("verified without replay");process.exit(0);
}
for(const [f,h] of Object.entries(protocol.candidateFilesSha256))assert.equal(sha(readFileSync(f)),h,"candidate drift "+f);
for(const [f,h] of Object.entries(protocol.baselineFilesSha256))assert.equal(sha(readFileSync(resolve(base,f))),h,"baseline drift "+f);
const parent=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href);
const identity=aiLateGamePoolIdentity("frostlamp",VERSION);assert.equal(identity.poolHash,protocol.poolHash);assert.deepEqual(identity,parentBench.aiLateGamePoolIdentity("frostlamp",VERSION));
const journal=arg("--journal");writeFileSync(journal,"",{flag:"wx"});const games:Game[]=[];
for(const match of schedule){
  let s=createAiLateGameBenchmarkGame("frostlamp",match.seed,VERSION),a=parentBench.createAiLateGameBenchmarkGame("frostlamp",match.seed,VERSION);
  assert.deepEqual(s.activeTribes,match.tribes);assert.equal(hash(s),hash(a));
  const trajectory=createHash("sha256").update(hash(s));let phases=0;const rows:AiKalecgosRow[]=[];
  while(s.phase!=="gameOver"&&phases<80){
    const next=advanceHeadlessGameWithKalecgosDiagnostics(s,r=>rows.push(r));a=parent.advanceHeadlessGame(a);
    assert.equal(hash(next),hash(a),"parent parity "+match.seed+"/"+phases);
    assert.equal(hash(next),hash(advanceHeadlessGame(s)),"observer parity "+match.seed+"/"+phases);
    assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(next))),"save "+match.seed+"/"+phases);
    s=next;trajectory.update(hash(s));phases++;
  }
  assert.equal(s.phase,"gameOver");assert.equal(a.phase,"gameOver");
  const game={...match,phases,parity:phases,saveChecks:phases,trajectorySha256:trajectory.digest("hex"),rows};games.push(game);appendFileSync(journal,JSON.stringify(game)+"\n");
  console.error(games.length,match.seed,match.dragon,phases,rows.length,rows.reduce((n,r)=>n+r.pulses.length,0));
}
const summary=summarize(games);writeFileSync(arg("--report"),JSON.stringify({identity,manifestSha256:sha(sample),rawSha256:sha(readFileSync(journal)),summary},null,2)+"\n");console.log(JSON.stringify(summary,null,2));
