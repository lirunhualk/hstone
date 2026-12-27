/** Actual R6+ Temple timing and physical acquisition fate, v166; no treatment. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {gunzipSync} from "node:zlib";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {advanceHeadlessGameWithTempleAcquisitionTimingDiagnostics,type AiTempleAcquisitionRow} from "../lib/game/engine.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {S15_V166_ROSTER_VERSION} from "../lib/game/s15-rotation-v166.ts";
import {hashedCandidateSeeds} from "./select-balanced-tribe-seeds.ts";
import {S15_VOIDTOUCHED_GEOPRIESTESS_ID as PRIEST} from "../lib/game/s15-rotation-v166.ts";
const spec={blockStart:103170001,blockSize:2000,salt:"r181-v166-temple-target-capacity-v1",candidateCount:64};
const sha=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex");const hash=(x:unknown)=>sha(JSON.stringify(x));
function check(x:unknown,msg:string):asserts x{if(!x)throw Error(msg);}
type Row=AiTempleAcquisitionRow&{combatIds:string[];battle:{win:boolean;ghost:boolean}|null};
export type Game={seed:number;steps:number;allRecruitRows:number;sha256:string;rows:Row[]};
export function summarizeTempleAcquisition(games:readonly Game[]){
  check(new Set(games.map(g=>g.seed)).size===games.length,"duplicate seed");
  let activations=0,late=0,loop=0,final=0,withWatcher=0,actualGains=0,gems=0,lateGems=0;
  const episodes:Array<{seed:number;seat:string;profile:string;round:number;sourceId:string;targetId:string;offerId:string;definitionId:string;ready:boolean;laterBought:boolean;onBoard:boolean;sourceAndTargetCombat:boolean;strict:boolean}>=[];
  const perProfile:Record<string,{activations:number;late:number;gems:number;strict:number}>={};
  let heldLaterCombat=0,capacityTies=0,capacityGap=0,lateCapacityGap=0,watcherGap=0,priestGap=0;
  const targetWindows:Array<{seed:number;seat:string;profile:string;round:number;sourceId:string;targetId:string;chosenCapacity:number;maxCapacity:number;actualFresh:number;directGemPulses:number;qualifying:boolean;alternativeIds:string[]}>=[];
  for(const game of games){
    check(new Set(game.rows.map(r=>r.seat+"/"+r.round)).size===game.rows.length,"duplicate seat-turn");
    for(const row of game.rows){
      check(row.round>=6&&row.seat!=="player-0","unexpected scope");
      const p=perProfile[row.profile]??={activations:0,late:0,gems:0,strict:0};
      const used=new Set<string>();
      for(const a of row.activations){
        check(!used.has(a.sourceId),"repeated Temple source");used.add(a.sourceId);
        check(a.sourceId!==a.targetId&&a.native&&a.purchasesBefore<=row.purchases.length&&a.salesBefore<=row.sales.length&&a.refreshesBefore<=row.refreshes.length,"bad activation receipt");
        check(a.actualTempleGains.length<=(a.golden?4:2)&&new Set(a.actualTempleGains).size===a.actualTempleGains.length&&a.actualTempleGains.every(k=>!a.targetKeywordsBefore.includes(k)),"bad fresh keyword receipt");
        check(a.gemPulses.every(g=>g.seat===row.seat&&g.round===row.round&&g.phase==="recruit"&&g.sourceId!==g.targetId&&g.index>=0&&g.index<g.count),"bad Gem receipt");
        activations++;p.activations++;if(row.round>=9){late++;p.late++;lateGems+=a.gemPulses.length;}
        if(a.native.phase==="loop")loop++;else final++;
        if(a.beforePayoffs.length)withWatcher++;
        actualGains+=a.actualTempleGains.length;gems+=a.gemPulses.length;p.gems+=a.gemPulses.length;
        const sourceAndTargetCombat=row.combatIds.includes(a.sourceId)&&row.combatIds.includes(a.targetId);
        const chosen=a.legalTargets.find(t=>t.id===a.targetId);
        check(chosen&&hash(chosen.keywords)===hash(a.targetKeywordsBefore)&&!a.legalTargets.some(t=>t.id===a.sourceId),"missing actual legal target");
        check(new Set(a.legalTargets.map(t=>t.id)).size===a.legalTargets.length&&a.legalTargets.every(t=>Number.isFinite(t.nativeScore)&&t.freshCapacity===Math.min(a.golden?4:2,6-t.keywords.length)),"target capacity drift");
        const nativeBest=[...a.legalTargets].filter(t=>t.nativeScore>0).sort((x,y)=>y.nativeScore-x.nativeScore||x.id.localeCompare(y.id))[0];
        if(a.native.phase==="final")check(nativeBest?.id===a.targetId,"native final target mismatch");
        const maxCapacity=Math.max(...a.legalTargets.map(t=>t.freshCapacity));
        const gap=maxCapacity-chosen.freshCapacity;
        if(gap===0)capacityTies++;else{
          capacityGap++;if(row.round>=9)lateCapacityGap++;if(a.beforePayoffs.length)watcherGap++;
          const priest=a.beforePayoffs.some(w=>w.definitionId===PRIEST);if(priest)priestGap++;
          const alternativeIds=a.legalTargets.filter(t=>t.freshCapacity===maxCapacity&&row.combatIds.includes(t.id)).map(t=>t.id);
          const qualifying=row.round>=9&&priest&&a.gemPulses.length>0&&a.actualTempleGains.length===chosen.freshCapacity&&sourceAndTargetCombat&&alternativeIds.length>0&&row.battle!==null;
          targetWindows.push({seed:game.seed,seat:row.seat,profile:row.profile,round:row.round,sourceId:a.sourceId,targetId:a.targetId,chosenCapacity:chosen.freshCapacity,maxCapacity,actualFresh:a.actualTempleGains.length,directGemPulses:a.gemPulses.length,qualifying,alternativeIds});
        }
        heldLaterCombat+=a.held.filter(h=>row.combatIds.includes(h.id)).length;
        check(new Set(a.offers.map(o=>o.id)).size===a.offers.length,"duplicate offer");
        for(const o of a.offers){
          const laterBought=row.purchases.slice(a.purchasesBefore).some(x=>x.kind==="minion"&&x.instanceId===o.id&&x.definitionId===o.definitionId);
          const onBoard=row.afterEndTurn.board.some(c=>c.instanceId===o.id&&c.definitionId===o.definitionId)&&row.combatIds.includes(o.id);
          const ready=!!(a.native.phase==="loop"&&a.native.bestMinionId===o.id&&a.native.protectedId===null&&o.currency==="gold"&&o.cost!==null&&o.cost>0&&o.canBuy&&o.safeToPlay&&o.rawDamage===0&&!o.golden&&o.copies===0&&
            (a.boardSize<7||(o.certifiedReplace&&o.soldId!==a.sourceId&&o.soldId!==a.targetId&&o.growthLoss!==null&&o.growthLoss<=1e-6)));
          // This is an exposure gate, not a causal alternative or safety proof.
          const strict=row.round>=9&&a.actualTempleGains.length>0&&ready&&laterBought&&onBoard&&sourceAndTargetCombat&&row.battle!==null;
          if(strict)p.strict++;
          episodes.push({seed:game.seed,seat:row.seat,profile:row.profile,round:row.round,sourceId:a.sourceId,targetId:a.targetId,offerId:o.id,definitionId:o.definitionId,ready,laterBought,onBoard,sourceAndTargetCombat,strict});
        }
      }
    }
  }
  // Physical offer can be seen by different activations; do not treat them as
  // different acquisitions when counting outcomes.
  const n=(predicate:(e:typeof episodes[number])=>boolean)=>new Set(episodes.filter(predicate).map(e=>[e.seed,e.seat,e.round,e.offerId,e.definitionId].join("/"))).size;
  const strict=episodes.filter(e=>e.strict),strictGames=new Set(strict.map(e=>e.seed)).size,strictProfiles=new Set(strict.map(e=>e.profile)).size;
  const qualified=targetWindows.filter(w=>w.qualifying),targetStrictGames=new Set(qualified.map(w=>w.seed)).size,targetStrictProfiles=new Set(qualified.map(w=>w.profile)).size;
  return {games:games.length,phases:games.reduce((n,g)=>n+g.steps,0),allRecruitRows:games.reduce((n,g)=>n+g.allRecruitRows,0),activations,late,loop,final,withWatcher,actualGains,gems,lateGems,heldLaterCombat,
    offerEpisodes:n(()=>true),lateOfferEpisodes:n(e=>e.round>=9),ready:n(e=>e.ready),laterBought:n(e=>e.laterBought),laterBoughtOnBoard:n(e=>e.laterBought&&e.onBoard),strict:n(e=>e.strict),strictGames,strictProfiles,
    acquisitionGate:strictGames>=12&&strictProfiles>=4,capacityTies,capacityGap,lateCapacityGap,watcherGap,priestGap,targetStrict:qualified.length,targetStrictGames,targetStrictProfiles,targetGate:targetStrictGames>=12&&targetStrictProfiles>=4,targetWindows,perProfile,episodes,promotion:false};
}
async function run(){
  const arg=(k:string)=>{const i=process.argv.indexOf(k);check(i>=0&&!!process.argv[i+1],"missing "+k);return process.argv[i+1];};
  if(process.argv.includes("--verify")){
    const raw=gunzipSync(readFileSync(arg("--archive"))),report=JSON.parse(readFileSync(arg("--report"),"utf8"));
    check(sha(raw)===report.journalSha256,"archive hash");const games=raw.toString().trim().split("\n").map((l)=>JSON.parse(l) as Game);
    check(hash(summarizeTempleAcquisition(games))===hash(report.summary),"report drift");console.log("verified without replay");return;
  }
  const protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));check(hash(protocol.spec)===hash(spec)&&protocol.maxPhases===80,"frozen spec");
  for(const [p,h] of Object.entries(protocol.candidateFilesSha256))check(sha(readFileSync(p))===h,"candidate source drift "+p);
  const base=resolve(arg("--baseline-dir"));for(const [p,h] of Object.entries(protocol.baselineFilesSha256))check(sha(readFileSync(resolve(base,p)))===h,"parent source drift "+p);
  const old=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href),oldBench=await import(pathToFileURL(resolve(base,"scripts/benchmark-ai-late-game.ts")).href);
  const manifest=readFileSync(arg("--manifest"),"utf8"),m=JSON.parse(manifest);
  check(sha(manifest)===protocol.manifestSha256&&hash(m.spec)===hash(spec)&&m.initializationRead===false&&m.playedGames===0,"manifest spec");
  const schedule=hashedCandidateSeeds(spec);check(hash(schedule)===hash(m.schedule),"manifest schedule");
  const pool=aiLateGamePoolIdentity("frostlamp",S15_V166_ROSTER_VERSION);check(hash(pool)===hash(oldBench.aiLateGamePoolIdentity("frostlamp",S15_V166_ROSTER_VERSION))&&pool.poolHash===protocol.poolHash,"pool identity");
  const journal=arg("--journal");writeFileSync(journal,"",{flag:"wx"});const games:Game[]=[];
  for(const seed of schedule){
    let s=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V166_ROSTER_VERSION),parent=oldBench.createAiLateGameBenchmarkGame("frostlamp",seed,S15_V166_ROSTER_VERSION),steps=0,allRecruitRows=0;
    check(hash(s)===hash(parent),"parent initial drift");const d=createHash("sha256").update(hash(s)),rows:Row[]=[];
    while(s.phase!=="gameOver"&&steps<80){
      const observed:AiTempleAcquisitionRow[]=[];const next=advanceHeadlessGameWithTempleAcquisitionTimingDiagnostics(s,r=>observed.push(r));parent=old.advanceHeadlessGame(parent);
      check(hash(next)===hash(parent),"parent phase drift "+seed+"/"+steps);
      if(s.phase==="recruit"&&s.round>=6){
        const expected=s.players.filter(p=>p.id!=="player-0"&&p.alive).map(p=>p.id).sort();check(hash(expected)===hash(observed.map(r=>r.seat).sort()),"seat coverage");
        allRecruitRows+=observed.length;
        for(const row of observed.filter(r=>r.activations.length>0)){
          const battle=next.lastRoundBattles.find(b=>b.round===row.round&&(b.playerAId===row.seat||(!b.isGhost&&b.playerBId===row.seat)));
          rows.push({...row,combatIds:battle?.initialBoards[row.seat]?.map(c=>c.instanceId)??[],battle:battle?{win:battle.winnerId===row.seat,ghost:battle.isGhost}:null});
        }
      }else check(!observed.length,"outside scope");
      s=next;steps++;d.update(hash(s));
    }
    check(s.phase==="gameOver"&&parent.phase==="gameOver","truncated seed "+seed);const g={seed,steps,allRecruitRows,sha256:d.digest("hex"),rows};games.push(g);appendFileSync(journal,JSON.stringify(g)+"\n");console.error("complete",seed,steps,allRecruitRows,rows.length);
  }
  const report={spec,pool,manifestSha256:protocol.manifestSha256,protocolSha256:sha(readFileSync(arg("--protocol"))),journalSha256:sha(readFileSync(journal)),summary:summarizeTempleAcquisition(games)};
  writeFileSync(arg("--report"),JSON.stringify(report,null,2)+"\n");console.log(JSON.stringify(report.summary,null,2));
}
if(import.meta.url===pathToFileURL(process.argv[1]??"").href)await run();
