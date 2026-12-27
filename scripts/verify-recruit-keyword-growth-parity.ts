/** Frozen v161 native recruit growth migration. All production definitions
 * remain without the new effect. No AI policy candidate or strength inference.
 * Verify complete states across ordinary, diagnostic and prior native reducers
 * and preserve the prior diagnostics byte-for-byte, including order. */
import {createHash} from "node:crypto";
import {appendFileSync,readFileSync,writeFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {advanceHeadlessGame,advanceHeadlessGameWithBonusKeywordGainDiagnostics,type AiBonusKeywordGainReceipt} from "../lib/game/engine.ts";
import {S15_V161_ROSTER_VERSION} from "../lib/game/s15-rotation-v161.ts";
import {MINION_BY_ID} from "../lib/game/content.ts";
import {aiLateGamePoolIdentity,createAiLateGameBenchmarkGame} from "./benchmark-ai-late-game.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
import {summarizeBonusKeywordGains} from "./diagnose-ai-bonus-keyword-gain-v1.ts";

export const P=Object.freeze({startSeed:103060001,seeds:32,maxPhases:80,lateRound:9});
const sha=(data:Buffer|string)=>createHash("sha256").update(data).digest("hex");
const hash=(value:unknown)=>sha(JSON.stringify(value));
function check(v:unknown,msg:string):asserts v{if(!v)throw Error(msg);}
type Receipt=AiBonusKeywordGainReceipt;
type Phase={round:number;phase:"recruit"|"combat";plainHash:string;candidateHash:string;baselineHash:string;prior:Receipt[];current:Receipt[]};
type Game={seed:number;initialHashes:string[];trajectorySha256:string;phases:Phase[]};
function summarize(games:readonly Game[]){
  check(games.length===P.seeds&&games.every((g,i)=>g.seed===P.startSeed+i),"wrong schedule");
  for(const g of games){
    check(g.initialHashes.length===3&&new Set(g.initialHashes).size===1&&/^[0-9a-f]{64}$/.test(g.initialHashes[0]),"initial mismatch");
    check(g.phases.length>0&&g.phases.length<=P.maxPhases,"wrong phase count");
    const trajectory=createHash("sha256").update(g.initialHashes[0]);
    for(const p of g.phases){
      check(Number.isInteger(p.round)&&p.round>0&&["recruit","combat"].includes(p.phase),"invalid phase");
      check(p.plainHash===p.candidateHash&&p.candidateHash===p.baselineHash&&/^[0-9a-f]{64}$/.test(p.plainHash),"state mismatch");
      check(JSON.stringify(p.prior)===JSON.stringify(p.current),"receipt mismatch");
      trajectory.update(p.plainHash);
    }
    check(trajectory.digest("hex")===g.trajectorySha256,"trajectory mismatch");
  }
  const receipts=games.map(g=>({seed:g.seed,phases:g.phases.length,trajectorySha256:g.trajectorySha256,receipts:g.phases.flatMap(p=>p.current)}));
  const summary=summarizeBonusKeywordGains(receipts);
  return {completed:games.length,phaseParity:summary.phases,initialParity:games.length,orderedLegacyReceiptsPreserved:summary.allObserved,summary};
}
const arg=(name:string)=>{const i=process.argv.indexOf(name);check(i>=0&&!!process.argv[i+1],"missing "+name);return process.argv[i+1];};
if(import.meta.url===pathToFileURL(process.argv[1]??"").href){
  if(process.argv.includes("--verify")){
    const raw=gunzipSync(readFileSync(arg("--archive")));
    check(sha(raw)===arg("--sha256"),"raw hash mismatch");
    const rows=raw.toString().trimEnd().split("\n").map(l=>JSON.parse(l)),report=rows.pop();
    check(rows.every(r=>r.kind==="complete"),"incomplete evidence");
    check(report?.kind==="summary"&&hash(report.protocol)===hash(P)&&hash(report.summary)===hash(summarize(rows.map(r=>r.game))),"summary mismatch");
    console.log(JSON.stringify(report.summary));
  }else{
    assertAiBenchmarkSeedAccess(P);
    check(Object.values(MINION_BY_ID).every(d=>!d.afterFriendlyGainsBonusKeyword),"unfinished rule leaked to registry");
    const baselineDir=resolve(arg("--baseline-dir"));
    const baselineEngine=await import(pathToFileURL(resolve(baselineDir,"lib/game/engine.ts")).href);
    const baselineBenchmark=await import(pathToFileURL(resolve(baselineDir,"scripts/benchmark-ai-late-game.ts")).href);
    const rules=aiLateGamePoolIdentity("frostlamp",S15_V161_ROSTER_VERSION);
    check(hash(baselineBenchmark.aiLateGamePoolIdentity("frostlamp",S15_V161_ROSTER_VERSION))===hash(rules),"baseline pool mismatch");
    const frozen=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
    check(hash(frozen.protocol)===hash(P)&&hash(frozen.rules)===hash(rules),"frozen protocol mismatch");
    for(const [file,digest] of Object.entries(frozen.baselineFilesSha256))
      check(sha(readFileSync(resolve(baselineDir,file)))===digest,"baseline file mismatch "+file);
    for(const [file,digest] of Object.entries(frozen.candidateFilesSha256))
      check(sha(readFileSync(resolve(file)))===digest,"candidate file mismatch "+file);
    const file=arg("--journal");writeFileSync(file,"",{flag:"wx"});const games:Game[]=[];
    for(let seed=P.startSeed;seed<P.startSeed+P.seeds;seed++){
      let plain=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V161_ROSTER_VERSION),
          candidate=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V161_ROSTER_VERSION),
          baseline=baselineBenchmark.createAiLateGameBenchmarkGame("frostlamp",seed,S15_V161_ROSTER_VERSION);
      const initialHashes=[hash(plain),hash(candidate),hash(baseline)];
      check(new Set(initialHashes).size===1,"initial mismatch "+seed);
      const phases:Phase[]=[],trajectory=createHash("sha256").update(initialHashes[0]);
      while(plain.phase!=="gameOver"&&phases.length<P.maxPhases){
        check(plain.phase==="recruit"||plain.phase==="combat","unexpected phase");
        const round=plain.round,phase=plain.phase,prior:Receipt[]=[],current:Receipt[]=[];
        plain=advanceHeadlessGame(plain);
        candidate=advanceHeadlessGameWithBonusKeywordGainDiagnostics(candidate,r=>current.push(r));
        baseline=baselineEngine.advanceHeadlessGameWithBonusKeywordGainDiagnostics(baseline,(r:Receipt)=>prior.push(r));
        const plainHash=hash(plain),candidateHash=hash(candidate),baselineHash=hash(baseline);
        check(plainHash===candidateHash&&candidateHash===baselineHash,"state mismatch "+seed+"/"+phases.length);
        check(JSON.stringify(prior)===JSON.stringify(current),"receipt mismatch "+seed+"/"+phases.length);
        trajectory.update(plainHash);phases.push({round,phase,plainHash,candidateHash,baselineHash,prior,current});
      }
      check(plain.phase==="gameOver"&&candidate.phase==="gameOver"&&baseline.phase==="gameOver","truncated "+seed);
      const game={seed,initialHashes,trajectorySha256:trajectory.digest("hex"),phases};
      games.push(game);appendFileSync(file,JSON.stringify({kind:"complete",game})+"\n");
      console.error("complete",seed,phases.length,phases.reduce((n,p)=>n+p.current.length,0));
    }
    const report={kind:"summary",protocol:P,rules,frozen,scope:"Native recruit growth effect infrastructure, no registered consumers or gameplay/policy changes; exact natural ordinary/diagnostic/prior state and previous receipt equality.",summary:summarize(games)};
    appendFileSync(file,JSON.stringify(report)+"\n");writeFileSync(arg("--summary"),JSON.stringify(report,null,2)+"\n");
  }
}
