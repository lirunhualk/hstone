/** Actual zero-Gold keyword grants and distinct-keyword growth: observation only. */
import {createHash} from "node:crypto";
import {appendFileSync,readFileSync,writeFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {advanceHeadlessGame,advanceHeadlessGameWithEndTurnSourceDiagnostics,type AiEndTurnSourceRow,type AiTempleKeywordReceipt} from "../lib/game/engine.ts";
import {S15_V138_ROSTER_VERSION} from "../lib/game/s15-rotation-v138.ts";
import {S15_RANDOM_BONUS_KEYWORDS} from "../lib/game/s15-bonus-keywords.ts";
import {aiLateGamePoolIdentity,createAiLateGameBenchmarkGame} from "./benchmark-ai-late-game.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
const P={id:"frostlamp-v138-temple-keyword-growth-v1",startSeed:102560001,seeds:48,maxPhases:80,lateRound:9,
  minWindows:12,minProfiles:4,minGames:8,minRetainedRecipients:2,minExpectedDelta:0.5} as const;
const sha=(s:string|Buffer)=>createHash("sha256").update(s).digest("hex");
const hash=(x:unknown)=>sha(JSON.stringify(x));
function check(x:unknown,msg:string):asserts x{if(!x)throw Error(msg);}
const keys:S15Keyword[]=Array.from(S15_RANDOM_BONUS_KEYWORDS);
type S15Keyword=typeof S15_RANDOM_BONUS_KEYWORDS[number];
type Row={seat:string;profile:string;round:number;temple:AiTempleKeywordReceipt[];
  growth:AiEndTurnSourceRow["events"];combatIds:string[]};
type Game={seed:number;phases:number;trajectorySha256:string;allRecruitRows:number;rows:Row[]};
/** Uniform distinct missing-keyword draws (without replacement).
 * Board-absent types are necessarily a subset of each target's missing set. */
export function expectedNewDistinct(global:readonly string[],local:readonly string[],count:number):number{
  check(new Set(global).size===global.length&&new Set(local).size===local.length&&local.every(k=>global.includes(k)),"invalid keyword sets");
  check(global.every(k=>keys.includes(k as S15Keyword))&&Number.isInteger(count)&&count>=0,"invalid printed count");
  const fresh=keys.length-global.length,missing=keys.length-local.length;
  return missing===0?0:Math.min(count,missing)*fresh/missing;
}
function blank(){return {allRelevantRows:0,activations:0,lateActivations:0,goldenActivations:0,granted:0,newDistinct:0,
  duplicateAcrossBoard:0,actualGlobalIncreaseWithWatcher:0,watcherActivations:0,expectationGap:0,
  waveCalls:0,waveStats:0,wavePositiveRecipients:0,waveStatsToCombatIds:0,lateWaveCalls:0};}
export function summarizeTempleGrowth(games:readonly Game[]){
  const total=blank(),perProfile:Record<string,ReturnType<typeof blank>>={};
  const windows:Array<{seed:number;seat:string;profile:string;round:number;sourceIds:string[]}>=[];
  let allRecruitRows=0,phases=0;const seen=new Set<number>();
  for(const game of games){
    check(!seen.has(game.seed),"duplicate seed");seen.add(game.seed);phases+=game.phases;allRecruitRows+=game.allRecruitRows;
    check(new Set(game.rows.map(r=>r.seat+"/"+r.round)).size===game.rows.length,"duplicate row");
    for(const row of game.rows){
      const profile=perProfile[row.profile]??=blank(),buckets=[total,profile];
      for(const b of buckets)b.allRelevantRows++;
      const waveByHost=new Map<string,Set<string>>();
      for(const e of row.growth){
        check(e.mechanic==="buffPerDistinctBonusKeyword"&&e.hostId&&e.visible,"invalid end-turn receipt");
        const ids=waveByHost.get(e.hostId)??new Set<string>();
        for(const b of buckets){
          b.waveCalls++;b.waveStats+=e.stats;if(row.round>=P.lateRound)b.lateWaveCalls++;
          for(const c of e.retained)if(c.delta>0){b.wavePositiveRecipients++;if(row.combatIds.includes(c.id))b.waveStatsToCombatIds+=c.delta;}
        }
        for(const c of e.retained)if(c.delta>0&&row.combatIds.includes(c.id))ids.add(c.id);
        waveByHost.set(e.hostId,ids);
      }
      const qualifying:string[]=[];
      for(const a of row.temple){
        check(a.sourceId!==a.targetId&&a.count===(a.golden?4:2),"bad physical source or count");
        const target=a.legalTargets.find(x=>x.id===a.targetId);
        check(target&&hash(target.keywords)===hash(a.targetKeywordsBefore)&&!a.legalTargets.some(x=>x.id===a.sourceId),"bad legal target");
        check(new Set(a.legalTargets.map(x=>x.id)).size===a.legalTargets.length,"duplicate legal targets");
        const granted=a.targetKeywordsAfter.filter(k=>!a.targetKeywordsBefore.includes(k));
        const distinct=a.boardKeywordsAfter.filter(k=>!a.boardKeywordsBefore.includes(k));
        check(granted.length===Math.min(a.count,keys.length-a.targetKeywordsBefore.length),"unexpected gain count");
        check(a.targetKeywordsBefore.every(k=>a.targetKeywordsAfter.includes(k))&&a.boardKeywordsBefore.every(k=>a.boardKeywordsAfter.includes(k))&&
          distinct.every(k=>granted.includes(k))&&distinct.length===granted.filter(k=>!a.boardKeywordsBefore.includes(k)).length,"keyword receipt mismatch");
        const chosen=expectedNewDistinct(a.boardKeywordsBefore,a.targetKeywordsBefore,a.count);
        const best=Math.max(...a.legalTargets.map(t=>expectedNewDistinct(a.boardKeywordsBefore,t.keywords,a.count)));
        const gap=best-chosen;
        for(const b of buckets){
          b.activations++;if(row.round>=P.lateRound)b.lateActivations++;if(a.golden)b.goldenActivations++;
          b.granted+=granted.length;b.newDistinct+=distinct.length;b.duplicateAcrossBoard+=granted.length-distinct.length;
          if(a.watcherIds.length){b.watcherActivations++;b.actualGlobalIncreaseWithWatcher+=distinct.length;}
          b.expectationGap+=gap;
        }
        const retained=new Set(a.watcherIds.flatMap(id=>Array.from(waveByHost.get(id)??[])));
        if(row.round>=P.lateRound&&gap>=P.minExpectedDelta&&retained.size>=P.minRetainedRecipients)qualifying.push(a.sourceId);
      }
      if(qualifying.length)windows.push({seed:game.seed,seat:row.seat,profile:row.profile,round:row.round,sourceIds:qualifying});
    }
  }
  const profiles=new Set(windows.map(w=>w.profile)).size,gameCount=new Set(windows.map(w=>w.seed)).size;
  return {completed:games.length,phases,allRecruitRows,total,perProfile,gate:{windows:windows.length,profiles,games:gameCount,
    passed:windows.length>=P.minWindows&&profiles>=P.minProfiles&&gameCount>=P.minGames},windows};
}
function observeGame(seed:number):Game{
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V138_ROSTER_VERSION),phases=0,allRecruitRows=0;
  const rows:Row[]=[],trajectory=createHash("sha256");
  while(state.phase!=="gameOver"&&phases<P.maxPhases){
    const measured:AiEndTurnSourceRow[]=[];
    const next=advanceHeadlessGameWithEndTurnSourceDiagnostics(state,r=>measured.push(r),true,true);
    const digest=hash(next);check(digest===hash(advanceHeadlessGame(state)),"phase parity "+seed+"/"+phases);
    if(state.phase==="recruit"){
      const expected=state.players.filter(p=>p.alive&&!p.isHuman).map(p=>p.id).sort();
      check(hash(measured.map(r=>r.seat).sort())===hash(expected),"seat coverage");
      for(const m of measured.filter(r=>r.seat!=="player-0")){
        allRecruitRows++;check(m.templeKeywords!==undefined,"missing keyword trace");
        const growth=m.events.filter(e=>e.mechanic==="buffPerDistinctBonusKeyword");
        if(!m.templeKeywords.length&&!growth.length)continue;
        const battle=next.lastRoundBattles.find(b=>b.round===m.round&&(b.playerAId===m.seat||(!b.isGhost&&b.playerBId===m.seat)));
        check(battle?.initialBoards[m.seat],"missing actual own battle");
        rows.push({seat:m.seat,profile:m.profile,round:m.round,temple:m.templeKeywords,growth,combatIds:battle.initialBoards[m.seat].map(c=>c.instanceId)});
      }
    }else check(measured.length===0,"unexpected recruit rows");
    state=next;trajectory.update(digest);phases++;
  }
  check(state.phase==="gameOver","truncated "+seed);
  return {seed,phases,trajectorySha256:trajectory.digest("hex"),allRecruitRows,rows};
}
function main(){
  const arg=(k:string)=>{const i=process.argv.indexOf(k);check(i>=0&&!!process.argv[i+1],"missing "+k);return process.argv[i+1];};
  if(process.argv.includes("--verify")){
    const raw=gunzipSync(readFileSync(arg("--archive")));check(sha(raw)===arg("--sha256"),"raw hash mismatch");
    const entries=raw.toString().trimEnd().split("\n").map(l=>JSON.parse(l)),report=entries.pop();
    check(entries.length===P.seeds&&entries.every((e,i)=>e.kind==="complete"&&e.game.seed===P.startSeed+i),"wrong seed schedule");
    check(report?.kind==="summary"&&hash(report.protocol)===hash(P)&&hash(report.summary)===hash(summarizeTempleGrowth(entries.map(e=>e.game))),"summary mismatch");
    console.log(JSON.stringify(report.summary.gate));return;
  }
  assertAiBenchmarkSeedAccess(P);
  const file=arg("--journal");writeFileSync(file,"",{flag:"wx"});
  const games:Game[]=[];
  for(let seed=P.startSeed;seed<P.startSeed+P.seeds;seed++){
    const game=observeGame(seed);games.push(game);appendFileSync(file,JSON.stringify({kind:"complete",game})+"\n");console.error("complete",seed,game.phases,game.rows.length);
  }
  const report={kind:"summary",protocol:P,rules:aiLateGamePoolIdentity("frostlamp",S15_V138_ROSTER_VERSION),
    source:Object.fromEntries(["../lib/game/engine.ts","./diagnose-ai-temple-keyword-growth.ts"].map(f=>[f,sha(readFileSync(new URL(f,import.meta.url)))])),
    scope:"Actual legal target receipt and actual positive end-turn pulse recipients present in initial combat. Expected new global kinds is a visible mathematical expectation, not an actual counterfactual or causal strength claim.",
    summary:summarizeTempleGrowth(games)};
  appendFileSync(file,JSON.stringify(report)+"\n");writeFileSync(arg("--summary"),JSON.stringify(report,null,2)+"\n");
}
if(import.meta.url===pathToFileURL(process.argv[1]??"").href)main();
