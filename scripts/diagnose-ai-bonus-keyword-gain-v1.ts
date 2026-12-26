/** Diagnostic only: audited native Bonus Keyword grants, not a complete event
 * bus, and no candidate strategy. Recompute summaries without replaying seeds. */
import {createHash} from "node:crypto";
import {appendFileSync,readFileSync,writeFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGameWithBonusKeywordGainDiagnostics,type AiBonusKeywordGainReceipt} from "../lib/game/engine.ts";
import {S15_V143_ROSTER_VERSION} from "../lib/game/s15-rotation-v143.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
import {isS15BonusKeyword} from "../lib/game/s15-bonus-keywords.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
export const P=Object.freeze({startSeed:102710001,seeds:48,maxPhases:80,lateRound:9});
type Game={seed:number;phases:number;trajectorySha256:string;receipts:AiBonusKeywordGainReceipt[]};
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const sha=(x:Buffer)=>createHash("sha256").update(x).digest("hex");
function check(v:unknown,msg:string):asserts v{if(!v)throw Error(msg);}
const scope=(r:AiBonusKeywordGainReceipt)=>r.seat!=="player-0"&&!r.ghost;
function classify(rows:readonly {seed:number;r:AiBonusKeywordGainReceipt}[]){
  const a:{events:number;lateEvents:number;temporary:number;games:Set<number>;windows:Set<string>;profiles:Set<string>;keywords:Record<string,number>}= {events:0,lateEvents:0,temporary:0,games:new Set(),windows:new Set(),profiles:new Set(),keywords:{}};
  for(const {seed,r} of rows){
    a.events++;a.lateEvents+=Number(r.round>=P.lateRound);a.temporary+=Number(r.temporary);
    a.games.add(seed);a.windows.add(seed+"/"+r.seat+"/"+r.round);a.profiles.add(getAiStrategyProfile(r.seat).id);
    a.keywords[r.keyword]=(a.keywords[r.keyword]??0)+1;
  }
  return {...a,games:a.games.size,windows:a.windows.size,profiles:[...a.profiles].sort()};
}
export function summarizeBonusKeywordGains(games:readonly Game[]){
  check(new Set(games.map(g=>g.seed)).size===games.length,"duplicate seeds");
  for(const g of games){
    check(g.phases>0&&g.phases<=P.maxPhases&&/^[a-f0-9]{64}$/.test(g.trajectorySha256),"invalid trajectory");
    for(const r of g.receipts){
      check(/^player-[0-7]$/.test(r.seat)&&Number.isSafeInteger(r.round)&&r.round>0&&r.livingBoardSize>=1&&r.livingBoardSize<=7,"bad receipt");
      check(isS15BonusKeyword(r.keyword)&&typeof r.temporary==="boolean"&&!!r.targetId&&!!r.targetDefinitionId,"bad keyword receipt");
      if(r.phase==="recruit")check(r.originalRecipient===null&&!r.ghost&&r.retentionMultiplier===null,"bad recruit scope");
      else check(r.phase==="combat"&&typeof r.originalRecipient==="boolean"&&(r.retentionMultiplier===0||r.retentionMultiplier===1||r.retentionMultiplier===2),"bad combat scope");
    }
  }
  const rows=games.flatMap(g=>g.receipts.map(r=>({seed:g.seed,r}))),real=rows.filter(x=>scope(x.r));
  const origins=[...new Set(real.map(x=>x.r.phase+"/"+x.r.origin))].sort();
  const byOrigin=Object.fromEntries(origins.map(k=>[k,classify(real.filter(x=>x.r.phase+"/"+x.r.origin===k))]));
  const combat=real.filter(x=>x.r.phase==="combat");
  return {completed:games.length,phases:games.reduce((n,g)=>n+g.phases,0),allObserved:rows.length,excludedGhost:rows.filter(x=>x.r.ghost).length,
    excludedPlayer0:rows.filter(x=>!x.r.ghost&&x.r.seat==="player-0").length,real:classify(real),late:classify(real.filter(x=>x.r.round>=P.lateRound)),byOrigin,
    originalCombat:combat.filter(x=>x.r.originalRecipient).length,nonOriginalCombat:combat.filter(x=>!x.r.originalRecipient).length,
    combatRetentionEligible:combat.filter(x=>(x.r.retentionMultiplier??0)>0).length,
    maxEventsInSameSeatTurn:Math.max(0,...real.map(x=>real.filter(y=>y.seed===x.seed&&y.r.seat===x.r.seat&&y.r.round===x.r.round).length)),
    zeroObservedGames:games.filter(g=>!g.receipts.some(scope)).length};
}
const arg=(name:string)=>{const i=process.argv.indexOf(name);check(i>=0&&!!process.argv[i+1],"missing "+name);return process.argv[i+1];};
if(import.meta.url===pathToFileURL(process.argv[1]??"").href){
  if(process.argv.includes("--verify")){
    const raw=gunzipSync(readFileSync(arg("--archive")));check(sha(raw)===arg("--sha256"),"raw hash mismatch");
    const rows=raw.toString().trimEnd().split("\n").map(l=>JSON.parse(l)),report=rows.pop();
    check(rows.length===P.seeds&&rows.every((e,i)=>e.kind==="complete"&&e.game.seed===P.startSeed+i),"wrong schedule");
    check(report?.kind==="summary"&&hash(report.protocol)===hash(P)&&hash(report.summary)===hash(summarizeBonusKeywordGains(rows.map(e=>e.game))),"summary mismatch");
    console.log(JSON.stringify(report.summary));
  }else{
    assertAiBenchmarkSeedAccess(P);
    const baselineDir=resolve(arg("--baseline-dir")),baselineEngine=await import(pathToFileURL(resolve(baselineDir,"lib/game/engine.ts")).href);
    const baselineBenchmark=await import(pathToFileURL(resolve(baselineDir,"scripts/benchmark-ai-late-game.ts")).href);
    const rules=aiLateGamePoolIdentity("frostlamp",S15_V143_ROSTER_VERSION);
    check(hash(baselineBenchmark.aiLateGamePoolIdentity("frostlamp",S15_V143_ROSTER_VERSION))===hash(rules),"baseline pool mismatch");
    const file=arg("--journal");writeFileSync(file,"",{flag:"wx"});const games:Game[]=[];
    for(let seed=P.startSeed;seed<P.startSeed+P.seeds;seed++){
      let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V143_ROSTER_VERSION),
          baseline=baselineBenchmark.createAiLateGameBenchmarkGame("frostlamp",seed,S15_V143_ROSTER_VERSION),phases=0;
      const trajectory=createHash("sha256"),receipts:AiBonusKeywordGainReceipt[]=[];
      check(hash(state)===hash(baseline),"initial parity "+seed);trajectory.update(hash(state));
      while(state.phase!=="gameOver"&&phases<P.maxPhases){
        state=advanceHeadlessGameWithBonusKeywordGainDiagnostics(state,r=>receipts.push(r));
        baseline=baselineEngine.advanceHeadlessGame(baseline);
        const digest=hash(state);check(digest===hash(baseline),"prior-source phase parity "+seed+"/"+phases);
        trajectory.update(digest);phases++;
      }
      check(state.phase==="gameOver","truncated "+seed);
      const game={seed,phases,trajectorySha256:trajectory.digest("hex"),receipts};games.push(game);
      appendFileSync(file,JSON.stringify({kind:"complete",game})+"\n");
      console.error("complete",seed,phases,receipts.length);
    }
    const report={kind:"summary",protocol:P,rules,baselineEngineSha256:sha(readFileSync(resolve(baselineDir,"lib/game/engine.ts"))),
      source:Object.fromEntries(["../lib/game/engine.ts","../lib/game/s15-bonus-keywords.ts","./diagnose-ai-bonus-keyword-gain-v1.ts"].map(f=>[f,sha(readFileSync(new URL(f,import.meta.url)))])),
      scope:"Read-only receipts from audited actual grant sites, not a complete event bus. No card coverage or strength claim. All phases compared against exact prior engine source.",
      summary:summarizeBonusKeywordGains(games)};
    appendFileSync(file,JSON.stringify(report)+"\n");writeFileSync(arg("--summary"),JSON.stringify(report,null,2)+"\n");
  }
}
