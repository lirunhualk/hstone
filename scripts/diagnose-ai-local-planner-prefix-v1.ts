/** Development-only natural Frostlamp one-turn planning prefix diagnostic.
 * See docs/ai-late-game-research/2026-12-25-local-planner-prefix-v1-protocol.md.
 * Raw engine snapshots stay local and are never inputs to a policy or exported.
 */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { gzipSync, gunzipSync } from "node:zlib";
import { AiTrainingEnvironment, type AiTrainingLegalAction } from "../lib/game/ai-training-environment.ts";
import { planAiRecruitTurn, type AiRecruitPlan } from "../lib/game/ai-recruit-planner.ts";
import { AI_POLICY_VERSION, getAiStrategyProfile } from "../lib/game/ai.ts";
import { advanceHeadlessGame, type GameState } from "../lib/game/engine.ts";
import { S15_V117_ROSTER_VERSION } from "../lib/game/s15-rotation-v117.ts";
import { aiLateGamePoolIdentity, createAiLateGameBenchmarkGame } from "./benchmark-ai-late-game.ts";
import { assertAiBenchmarkSeedAccess } from "./ai-seed-ledger.ts";

export const LOCAL_PREFIX_PROTOCOL = Object.freeze({
  id: "frostlamp-v117-local-prefix-v1",
  baselineCommit: "d2417a851cd435744cade4a4287eed72502fa76d",
  protocolSha256: "70f955580b88875118ff062c419fc26c2999b32a1a228188b70030084db82060",
  version: S15_V117_ROSTER_VERSION,
  startSeed: 101530001, seeds: 12, maxRounds: 40,
  seats: [1,2,3,4,5,6,7] as const,
  minRound:9, minTier:4, minBoard:6, lowEffectiveHealth:12,
  beamWidth:2, maxActions:3,
});
const P = LOCAL_PREFIX_PROTOCOL;
type Observation = ReturnType<AiTrainingEnvironment["observe"]>;
type CaseRow = {
  seed:number; seat:number; strategyId:string; round:number; tier:number; boardSize:number;
  effectiveHealth:number; gold:number; lowHealth:boolean; fullBoard:boolean;
  observation:Observation; legalActions:readonly Readonly<AiTrainingLegalAction>[];
  plannerLegalActions:readonly Readonly<AiTrainingLegalAction>[];
  baselinePhaseHash:string; legacyPhaseHash:string|null; parity:boolean;
  plan:AiRecruitPlan|null; executedActions:readonly Readonly<AiTrainingLegalAction>[];
  actualRandomActions:number; candidatePhaseHash:string|null; divergence:boolean;
  baselineRank:number|null; candidateRank:number|null;
  baselineFinalRound:number|null; candidateFinalRound:number|null;
  failure:string|null;
};
type SeedResult={seed:number; baselineCompleted:boolean; baselineDrawn:boolean; baselineFinalRound:number; cases:CaseRow[]; notExposedSeats:number[]};
type Metric={paired:number; divergences:number; meanRankDelta:number|null; topFourDelta:number|null; winDelta:number|null};
const FORBIDDEN_PUBLIC_KEYS = new Set([
  "rngState","randomState","seed","pool","spellPool","poolCopies","poolCopiesOnPurchase",
  "poolCopiesByDefinitionId","instanceId","sourceInstanceId","targetInstanceId","cardInstanceId","optionInstanceId",
  "interactionId","nextInstanceId","remainingPlayerIds","recruitContinuation",
]);
function check(condition:unknown,msg:string): asserts condition {if(!condition)throw new Error(msg);}
export function assertPublicCorpusValue(value:unknown,path="public"):void{
  if(value===null||typeof value!=="object")return;
  if(Array.isArray(value)){value.forEach((v,i)=>assertPublicCorpusValue(v,path+"["+i+"]"));return;}
  for(const [key,v] of Object.entries(value)){
    check(!FORBIDDEN_PUBLIC_KEYS.has(key),`forbidden raw engine field ${path}.${key}`);
    assertPublicCorpusValue(v,path+"."+key);
  }
}
function sha(value:unknown):string{return createHash("sha256").update(JSON.stringify(value)).digest("hex");}
export function eligiblePublicStart(round:number,player:{alive:boolean;tavernTier:number;board:readonly unknown[]}):boolean {
  return round>=P.minRound&&player.alive&&player.tavernTier>=P.minTier&&player.board.length>=P.minBoard;
}
/** Execute no END_TURN; retain v6's actual remainder and positioning. */
export function validatePlannerPrefix(plan:Pick<AiRecruitPlan,"termination"|"complete"|"actions">):readonly Readonly<AiTrainingLegalAction>[]{
  const last=plan.actions.at(-1);
  check(plan.actions.length>0,"empty planner fragment");
  check(plan.actions.length<=P.maxActions+1,"fragment exceeds frozen action cap");
  if(plan.termination==="endTurn"){
    check(plan.complete&&last?.type==="END_TURN"&&last.plannerDisposition==="terminal","invalid terminal fragment");
    check(plan.actions.slice(0,-1).every(a=>a.type!=="END_TURN"&&a.plannerDisposition==="deterministic"),"invalid deterministic prefix");
    return plan.actions.slice(0,-1);
  }
  check(plan.termination==="replanAfterAction"&&!plan.complete&&last?.type!=="END_TURN"&&last?.plannerDisposition==="replan","incomplete/invalid random boundary");
  check(plan.actions.slice(0,-1).every(a=>a.type!=="END_TURN"&&a.plannerDisposition==="deterministic"),"invalid pre-boundary prefix");
  return plan.actions;
}
function finish(state:GameState):GameState {
  while(state.phase!=="gameOver"&&state.round<=P.maxRounds)state=advanceHeadlessGame(state);
  return state;
}
function rank(state:GameState,seat:number):number|null{
  if(state.phase!=="gameOver"||state.winnerId===null)return null;
  const p=state.players[seat];
  const r=p.id===state.winnerId?1:p.placement;
  return typeof r==="number"&&Number.isInteger(r)&&r>=1&&r<=8?r:null;
}
function failureMessage(error:unknown):string{return error instanceof Error?error.message:String(error);}
function metric(cases:readonly CaseRow[]):Metric{
  const valid=cases.filter(r=>!r.failure&&r.baselineRank!==null&&r.candidateRank!==null);
  const mean=(xs:number[])=>xs.length?xs.reduce((a,b)=>a+b,0)/xs.length:null;
  return {
    paired:valid.length,divergences:valid.filter(r=>r.divergence).length,
    meanRankDelta:mean(valid.map(r=>r.candidateRank!-r.baselineRank!)),
    topFourDelta:mean(valid.map(r=>Number(r.candidateRank!<=4)-Number(r.baselineRank!<=4))),
    winDelta:mean(valid.map(r=>Number(r.candidateRank===1)-Number(r.baselineRank===1))),
  };
}
function evaluateCase(state:GameState,baseNext:GameState,seat:number):{row:CaseRow;branch:GameState|null}{
  // Staging is the authentic ordering, not a reconstructed/synthetic turn.
  const environment=AiTrainingEnvironment.fromHeadlessState(state,seat);
  const observation=environment.observe(),legalActions=environment.legalActions(),plannerLegalActions=environment.plannerLegalActions();
  assertPublicCorpusValue(observation);
  assertPublicCorpusValue(legalActions);
  assertPublicCorpusValue(plannerLegalActions);
  check(eligiblePublicStart(observation.public.round,observation.own),"staging changed eligibility");
  const row:CaseRow={
    seed:state.seed,seat,strategyId:getAiStrategyProfile(state.players[seat].id).id,round:observation.public.round,
    tier:observation.own.tavernTier,boardSize:observation.own.board.length,
    effectiveHealth:observation.own.health+observation.own.armor,gold:observation.own.gold,
    lowHealth:observation.own.health+observation.own.armor<=P.lowEffectiveHealth,fullBoard:observation.own.board.length===7,
    observation,legalActions,plannerLegalActions,baselinePhaseHash:sha(baseNext),legacyPhaseHash:null,parity:false,
    plan:null,executedActions:[],actualRandomActions:0,candidatePhaseHash:null,divergence:false,
    baselineRank:null,candidateRank:null,baselineFinalRound:null,candidateFinalRound:null,failure:null,
  };
  let branch:GameState|null=null;
  try{
    const legacy=environment.fork();
    legacy.completeLegacyRecruitTurn();
    row.legacyPhaseHash=sha(legacy.snapshotForBenchmark());
    row.parity=row.legacyPhaseHash===row.baselinePhaseHash;
    check(row.parity,"staged v6 completion differs from natural phase");
    const before=sha(environment.snapshotForBenchmark());
    const plan=planAiRecruitTurn(environment,{beamWidth:P.beamWidth,maxActions:P.maxActions,profile:getAiStrategyProfile(state.players[seat].id)});
    assertPublicCorpusValue(plan);
    row.plan=plan;
    check(sha(environment.snapshotForBenchmark())===before,"planning mutated actual engine state");
    const actions=validatePlannerPrefix(plan);
    const candidate=environment.fork();
    const executed:Readonly<AiTrainingLegalAction>[]=[];
    row.executedActions=executed;
    for(const action of actions){
      const result=candidate.step(action.token,{includeLegalActions:false});
      check(result.accepted,"action rejected: "+action.type);
      check(action.plannerDisposition!=="deterministic"||!result.randomnessConsumed,"unexpected private RNG: "+action.type);
      if(result.randomnessConsumed)row.actualRandomActions++;
      executed.push(action);
    }
    check(!candidate.observe().own.pendingInteraction,"candidate left unresolved public interaction");
    candidate.completeLegacyRecruitTurn();
    branch=candidate.snapshotForBenchmark();
    row.candidatePhaseHash=sha(branch);
    row.divergence=row.candidatePhaseHash!==row.baselinePhaseHash;
    if(actions.length===0)check(!row.divergence,"empty prefix changed production phase");
    return {row,branch};
  }catch(error){
    row.failure=failureMessage(error);return{row,branch:null};
  }
}
export function summarizeLocalPrefix(results:readonly SeedResult[]){
  const cases=results.flatMap(r=>r.cases);
  const byProfile=Object.fromEntries(P.seats.map(seat=>{
    const strategy=getAiStrategyProfile("player-"+seat).id;
    const rows=cases.filter(c=>c.seat===seat);
    return[strategy,{eligible:rows.length,failures:rows.filter(c=>c.failure!==null).length,...metric(rows)}];
  }));
  const seedClusters=results.map(r=>({seed:r.seed,...metric(r.cases)})).filter(r=>r.paired>0);
  const clusterMean=(field:"meanRankDelta"|"topFourDelta"|"winDelta")=>seedClusters.length
    ?seedClusters.reduce((sum,r)=>sum+r[field]!,0)/seedClusters.length:null;
  const meanRankDelta=clusterMean("meanRankDelta"),topFourDelta=clusterMean("topFourDelta"),winDelta=clusterMean("winDelta");
  const m=metric(cases),failures=cases.filter(c=>c.failure!==null).length;
  const threshold=Object.values(byProfile).every(r=>r.divergences>0&&r.meanRankDelta!==null&&r.meanRankDelta<=0.10);
  const eligibleDevelopmentGate=results.length===P.seeds&&results.every(r=>r.baselineCompleted&&!r.baselineDrawn)&&failures===0
    &&m.divergences>=20&&threshold&&meanRankDelta!==null&&meanRankDelta<=-0.05&&topFourDelta!==null&&topFourDelta>=0&&winDelta!==null&&winDelta>=0;
  return {protocol:P,poolIdentity:aiLateGamePoolIdentity("frostlamp",P.version),policyVersion:AI_POLICY_VERSION,
    scheduledSeats:P.seeds*P.seats.length,completedBaselineGames:results.filter(r=>r.baselineCompleted&&!r.baselineDrawn).length,
    eligibleCases:cases.length,notExposedSeats:results.reduce((n,r)=>n+r.notExposedSeats.length,0),fullBoardCases:cases.filter(c=>c.fullBoard).length,
    lowHealthCases:cases.filter(c=>c.lowHealth).length,parityPass:cases.filter(c=>c.parity).length,failures,
    failureReasons:Object.fromEntries([...new Set(cases.filter(c=>c.failure).map(c=>c.failure!))].sort().map(reason=>[reason,cases.filter(c=>c.failure===reason).length])),
    casesWithExecutedActions:cases.filter(c=>c.executedActions.length>0).length,actualRandomActions:cases.reduce((n,c)=>n+c.actualRandomActions,0),
    rawPaired:m,byProfile,seedClusters,clusterMean:{meanRankDelta,topFourDelta,winDelta},
    eligibleDevelopmentGate,formalPromotion:false,warning:"Single-prefix development test; no formal AI score or promotion."};
}
export function runLocalPrefix(outputDirectory:string){
  const protocolPath=new URL("../docs/ai-late-game-research/2026-12-25-local-planner-prefix-v1-protocol.md",import.meta.url);
  check(createHash("sha256").update(readFileSync(protocolPath)).digest("hex")===P.protocolSha256,"protocol changed");
  assertAiBenchmarkSeedAccess({startSeed:P.startSeed,seeds:P.seeds});
  mkdirSync(outputDirectory,{recursive:true});
  const results:SeedResult[]=[];
  for(let seed=P.startSeed;seed<P.startSeed+P.seeds;seed++){
    let state=createAiLateGameBenchmarkGame("frostlamp",seed,P.version);
    const selected=new Map<number,{row:CaseRow;branch:GameState|null}>();
    while(state.phase!=="gameOver"&&state.round<=P.maxRounds){
      const next=advanceHeadlessGame(state);
      if(state.phase==="recruit"){
        for(const seat of P.seats){
          if(selected.has(seat)||!eligiblePublicStart(state.round,state.players[seat]))continue;
          selected.set(seat,evaluateCase(state,next,seat));
        }
      }
      state=next;
    }
    const baselineRankBySeat=new Map<number,number|null>(P.seats.map(seat=>[seat,rank(state,seat)]));
    const rows:CaseRow[]=[];
    for(const [seat,entry] of selected){
      const {row,branch}=entry;
      row.baselineRank=baselineRankBySeat.get(seat)??null;
      row.baselineFinalRound=state.round;
      if(!row.failure){
        check(branch!==null,"missing candidate branch");
        const end=row.divergence?finish(branch):state;
        row.candidateRank=rank(end,seat);row.candidateFinalRound=end.round;
        if(row.baselineRank===null||row.candidateRank===null)row.failure="drawn or truncated terminal lobby";
      }
      rows.push(row);
    }
    results.push({seed,baselineCompleted:state.phase==="gameOver",baselineDrawn:state.phase==="gameOver"&&state.winnerId===null,
      baselineFinalRound:state.round,cases:rows,notExposedSeats:P.seats.filter(seat=>!selected.has(seat))});
    // Durable after every natural seed; partially generated data is never promoted.
    writeFileSync(resolve(outputDirectory,"partial.json"),JSON.stringify(results));
    console.error(`seed ${seed}: ${rows.length} eligible, ${rows.filter(r=>r.divergence).length} divergent, ${rows.filter(r=>r.failure).length} failures`);
  }
  const raw=Buffer.from(JSON.stringify(results),"utf8");
  const compressed=gzipSync(raw,{level:9});
  writeFileSync(resolve(outputDirectory,"raw.json.gz"),compressed);
  const report={...summarizeLocalPrefix(results),rawSha256:createHash("sha256").update(raw).digest("hex"),gzipSha256:createHash("sha256").update(compressed).digest("hex")};
  writeFileSync(resolve(outputDirectory,"report.json"),JSON.stringify(report,null,2)+"\n");
  return report;
}
/** Re-score the archived, already-consumed development observations without
 * replaying games, creating new cases, changing the candidate, or accessing a label.
 */
export function verifyLocalPrefixArchive(gzipPath:string,reportPath:string){
  const compressed=readFileSync(gzipPath);
  const raw=gunzipSync(compressed);
  const results=JSON.parse(raw.toString("utf8")) as SeedResult[];
  check(results.length===P.seeds,"archive seed count");
  results.forEach((result,i)=>{
    check(result.seed===P.startSeed+i,"archive seed identity");
    const seats=[...result.cases.map(c=>c.seat),...result.notExposedSeats].sort((a,b)=>a-b);
    check(JSON.stringify(seats)===JSON.stringify(P.seats),"archive must preserve every seat");
    for(const row of result.cases){
      check(row.seed===result.seed,"case seed identity");
      assertPublicCorpusValue(row.observation);
      assertPublicCorpusValue(row.legalActions);
      assertPublicCorpusValue(row.plannerLegalActions);
      assertPublicCorpusValue(row.executedActions);
      if(row.plan)assertPublicCorpusValue(row.plan);
    }
  });
  const actual={...summarizeLocalPrefix(results),rawSha256:createHash("sha256").update(raw).digest("hex"),gzipSha256:createHash("sha256").update(compressed).digest("hex")};
  const expected=JSON.parse(readFileSync(reportPath,"utf8"));
  check(JSON.stringify(actual)===JSON.stringify(expected),"archive report differs");
  return actual;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  if(process.argv[2]==="--verify-archive"){
    check(process.argv[3]&&process.argv[4],"provide gzip and report paths");
    console.log(JSON.stringify(verifyLocalPrefixArchive(process.argv[3],process.argv[4]),null,2));
  }else{
    check(process.argv[2],"provide output directory");
    console.log(JSON.stringify(runLocalPrefix(process.argv[2]),null,2));
  }
}
