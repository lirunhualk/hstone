/** Stage 4 native combat threshold and targeted Venomous diagnostic. Every prior receipt must survive in order
 * on the same fresh phase, and every real game phase must match the exact prior
 * engine. No candidate policy, no promotion, no hidden predicted actions. */
import {createHash} from "node:crypto";
import {appendFileSync,readFileSync,writeFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGameWithBonusKeywordGainDiagnostics,type AiBonusKeywordGainReceipt} from "../lib/game/engine.ts";
import {S15_V146_ROSTER_VERSION} from "../lib/game/s15-rotation-v146.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
import {summarizeBonusKeywordGains} from "./diagnose-ai-bonus-keyword-gain-v1.ts";

export const P=Object.freeze({startSeed:102780001,seeds:32,maxPhases:80,lateRound:9});
function isStage4Extra(r:Receipt):boolean {
  if(r.phase!=="combat"||r.transaction!==undefined||typeof r.originalRecipient!=="boolean"||
    r.livingBoardSize<1||r.livingBoardSize>7||!r.targetId)return false;
  if(r.origin==="combat-targeted-venomous")
    return r.keyword==="venomous"&&Boolean(r.sourceId)&&r.retentionMultiplier===0;
  if(r.keyword!=="divineShield"||r.temporary||r.targetDefinitionId!=="BG35_814")return false;
  const legalMirror=r.retentionMultiplier===0||
    (r.retentionMultiplier===1&&r.originalRecipient&&!r.ghost);
  switch(r.origin){
    case "combat-initial-aura-threshold":return r.sourceId===null&&r.originalRecipient&&r.retentionMultiplier===0;
    case "combat-new-aura-threshold":
    case "combat-wide-attack-threshold":
    case "combat-health-trigger-threshold":return Boolean(r.sourceId)&&r.retentionMultiplier===0;
    case "combat-permanent-stat-threshold":return Boolean(r.sourceId)&&legalMirror;
    case "combat-hero-all-threshold":return r.sourceId==="hero-power-all-will-burn"&&legalMirror;
    case "combat-hero-flanks-threshold":return r.sourceId==="hero-power-tb_baconshop_hp_069"&&!r.ghost&&legalMirror;
    case "combat-hero-menagerie-threshold":return r.sourceId==="hero-power-tb_baconshop_hp_037a"&&!r.ghost&&legalMirror;
    default:return false;
  }
}
type Receipt=AiBonusKeywordGainReceipt;
type Phase={beforePhase:"recruit"|"combat";beforeRound:number;candidateStateSha256:string;baselineStateSha256:string;prior:Receipt[];current:Receipt[]};
type Game={seed:number;initialCandidateSha256:string;initialBaselineSha256:string;trajectorySha256:string;phases:Phase[]};
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const sha=(x:Buffer)=>createHash("sha256").update(x).digest("hex");
const canonical=(r:Receipt)=>JSON.stringify(r);
function check(v:unknown,msg:string):asserts v {if(!v)throw Error(msg);}

/** Ordered multiset difference, not a final-keyword snapshot comparison. A
 * matching prior receipt is consumed only once, even if identical events recur.
 * An extra must be a newly audited actual direct combat route. */
export function addedReceipts(prior:readonly Receipt[],current:readonly Receipt[]):Receipt[]{
  let j=0;const extra:Receipt[]=[];
  for(const r of current){
    if(j<prior.length&&canonical(r)===canonical(prior[j]))j++;
    else{
      check(isStage4Extra(r),"unclassified additional receipt "+canonical(r));
      extra.push(r);
    }
  }
  check(j===prior.length,"prior ordered receipt missing "+j+"/"+prior.length);
  return extra;
}

function reduce(games:readonly Game[]){
  check(games.length===P.seeds&&games.every((g,i)=>g.seed===P.startSeed+i),"schedule mismatch");
  const rows=games.map(g=>{
    check(g.initialCandidateSha256===g.initialBaselineSha256&&/^[a-f0-9]{64}$/.test(g.initialCandidateSha256),"initial mismatch");
    check(g.phases.length>0&&g.phases.length<=P.maxPhases,"invalid phase count");
    const trajectory=createHash("sha256").update(g.initialCandidateSha256);
    for(const phase of g.phases){
      check(phase.candidateStateSha256===phase.baselineStateSha256&&/^[a-f0-9]{64}$/.test(phase.candidateStateSha256),"phase digest mismatch");
      check((phase.beforePhase==="recruit"||phase.beforePhase==="combat")&&Number.isInteger(phase.beforeRound)&&phase.beforeRound>0,"invalid phase origin");
      trajectory.update(phase.candidateStateSha256);
    }
    check(trajectory.digest("hex")===g.trajectorySha256,"trajectory mismatch");
    const base={seed:g.seed,phases:g.phases.length,trajectorySha256:g.trajectorySha256};
    return {prior:{...base,receipts:g.phases.flatMap(p=>p.prior)},current:{...base,receipts:g.phases.flatMap(p=>p.current)},
      added:{...base,receipts:g.phases.flatMap(p=>addedReceipts(p.prior,p.current))}};
  });
  const retained=rows.reduce((n,g)=>n+g.prior.receipts.length,0);
  const added=rows.reduce((n,g)=>n+g.added.receipts.length,0);
  const current=rows.reduce((n,g)=>n+g.current.receipts.length,0);
  check(current===retained+added,"receipt conservation");
  const combatNew=rows.flatMap(g=>g.added.receipts);
  return {completed:games.length,phaseParity:games.reduce((n,g)=>n+g.phases.length,0),priorOrderedReceiptsPreserved:retained,
    addedActualReceipts:added,currentAllReceipts:current,newCombatOriginalRecipients:combatNew.filter(r=>r.originalRecipient).length,newCombatSpawnedRecipients:combatNew.filter(r=>r.originalRecipient===false).length,newCombatRetainedOnce:combatNew.filter(r=>r.retentionMultiplier===1).length,
    prior:summarizeBonusKeywordGains(rows.map(x=>x.prior)),current:summarizeBonusKeywordGains(rows.map(x=>x.current)),
    added:summarizeBonusKeywordGains(rows.map(x=>x.added))};
}
const arg=(name:string)=>{const i=process.argv.indexOf(name);check(i>=0&&!!process.argv[i+1],"missing "+name);return process.argv[i+1];};
if(import.meta.url===pathToFileURL(process.argv[1]??"").href){
  if(process.argv.includes("--verify")){
    const raw=gunzipSync(readFileSync(arg("--archive")));check(sha(raw)===arg("--sha256"),"raw hash mismatch");
    const rows=raw.toString().trimEnd().split("\n").map(l=>JSON.parse(l)),report=rows.pop();
    check(rows.every(e=>e.kind==="complete"),"incomplete journal");
    check(report?.kind==="summary"&&hash(report.protocol)===hash(P)&&hash(report.summary)===hash(reduce(rows.map(e=>e.game))),"summary mismatch");
    console.log(JSON.stringify(report.summary));
  }else{
    assertAiBenchmarkSeedAccess(P);
    const baselineDir=resolve(arg("--baseline-dir")),baselineEngine=await import(pathToFileURL(resolve(baselineDir,"lib/game/engine.ts")).href);
    const baselineBenchmark=await import(pathToFileURL(resolve(baselineDir,"scripts/benchmark-ai-late-game.ts")).href);
    const rules=aiLateGamePoolIdentity("frostlamp",S15_V146_ROSTER_VERSION);
    check(hash(baselineBenchmark.aiLateGamePoolIdentity("frostlamp",S15_V146_ROSTER_VERSION))===hash(rules),"baseline pool mismatch");
    const frozen=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
    check(frozen.startSeed===P.startSeed&&frozen.seeds===P.seeds&&frozen.maxPhases===P.maxPhases&&frozen.lateRound===P.lateRound,"frozen schedule mismatch");
    check(rules.poolHash===frozen.poolHash,"frozen pool mismatch");
    const engineSha=sha(readFileSync(resolve(baselineDir,"lib/game/engine.ts")));
    check(engineSha===frozen.baselineEngineSha256,"base engine mismatch");
    for(const [file,digest] of Object.entries(frozen.candidateFilesSha256)){
      check(sha(readFileSync(resolve(file)))===digest,"frozen source mismatch "+file);
    }
    const file=arg("--journal");writeFileSync(file,"",{flag:"wx"});const games:Game[]=[];
    for(let seed=P.startSeed;seed<P.startSeed+P.seeds;seed++){
      let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V146_ROSTER_VERSION),
          baseline=baselineBenchmark.createAiLateGameBenchmarkGame("frostlamp",seed,S15_V146_ROSTER_VERSION);
      const phases:Phase[]=[];
      const initialCandidateSha256=hash(state),initialBaselineSha256=hash(baseline);
      check(initialCandidateSha256===initialBaselineSha256,"initial parity "+seed);
      const trajectory=createHash("sha256").update(initialCandidateSha256);
      while(state.phase!=="gameOver"&&phases.length<P.maxPhases){
        const beforePhase=state.phase,beforeRound=state.round,prior:Receipt[]=[],current:Receipt[]=[];
        state=advanceHeadlessGameWithBonusKeywordGainDiagnostics(state,r=>current.push(r));
        baseline=baselineEngine.advanceHeadlessGameWithBonusKeywordGainDiagnostics(baseline,(r:Receipt)=>prior.push(r));
        const candidateStateSha256=hash(state),baselineStateSha256=hash(baseline);
        check(candidateStateSha256===baselineStateSha256,"prior source phase parity "+seed+"/"+phases.length);
        addedReceipts(prior,current);
        trajectory.update(candidateStateSha256);
        phases.push({beforePhase,beforeRound,candidateStateSha256,baselineStateSha256,prior,current});
      }
      check(state.phase==="gameOver"&&baseline.phase==="gameOver","truncated "+seed);
      const game={seed,initialCandidateSha256,initialBaselineSha256,trajectorySha256:trajectory.digest("hex"),phases};
      games.push(game);appendFileSync(file,JSON.stringify({kind:"complete",game})+"\n");
      console.error("complete",seed,phases.length,phases.reduce((n,p)=>n+p.prior.length,0),phases.reduce((n,p)=>n+p.current.length,0));
    }
    const report={kind:"summary",protocol:P,rules,baselineEngineSha256:engineSha,
      source:frozen.candidateFilesSha256,scope:"Actual directly targeted Venomous, initial/new aura, wide Attack, health-trigger, explicit permanent stats and three hero opening threshold grants. No live observer/card/AI effect. Exact prior v146 phase state and ordered receipts preserved.",summary:reduce(games)};
    appendFileSync(file,JSON.stringify(report)+"\n");writeFileSync(arg("--summary"),JSON.stringify(report,null,2)+"\n");
  }
}
