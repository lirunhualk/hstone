/** Fixed development-only same-pool experiment. No policy deployment. */
import {createHash} from "node:crypto";
import {appendFileSync,closeSync,openSync,readFileSync,writeFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {gzipSync,gunzipSync} from "node:zlib";
import {AiTrainingEnvironment,type AiTrainingLegalAction} from "../lib/game/ai-training-environment.ts";
import {planAiRecruitTurn,type AiRecruitPlan} from "../lib/game/ai-recruit-planner.ts";
import {AI_POLICY_VERSION,getAiStrategyProfile} from "../lib/game/ai.ts";
import {S15_V123_ROSTER_VERSION} from "../lib/game/s15-rotation-v123.ts";
import {advanceHeadlessGame,type GameState} from "../lib/game/engine.ts";
import {aiLateGamePoolIdentity,createAiLateGameBenchmarkGame} from "./benchmark-ai-late-game.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
import {assertPublicCorpusValue} from "./diagnose-ai-local-planner-prefix-v1.ts";

export const MULTI_REPLAN_PROTOCOL=Object.freeze({id:"frostlamp-v123-late-multi-replan-v1",version:S15_V123_ROSTER_VERSION,startSeed:101870001,seeds:12,maxRounds:40,seats:[1,2,3,4,5,6,7] as const,tiers:[5,6] as const,minRound:12,beamWidth:2,maxActions:2,maxFragments:3,allowFreeze:false,lowHealth:12});
const P=MULTI_REPLAN_PROTOCOL;
type Tier=typeof P.tiers[number];
type Obs=ReturnType<AiTrainingEnvironment["observe"]>;
type Act=Readonly<AiTrainingLegalAction>;
type Fragment={observation:Obs;mask:readonly Act[];plan:AiRecruitPlan;executed:{action:Act;randomnessConsumed:boolean}[];post:Obs};
type Case={seed:number;seat:number;profile:string;tier:Tier;round:number;boardSize:number;effectiveHealth:number;fragments:Fragment[];baselinePhaseHash:string;legacyPhaseHash:string|null;candidatePhaseHash:string|null;stop:string;failure:string|null;baselineRank:number|null;candidateRank:number|null;baselineFinalRound:number|null;candidateFinalRound:number|null};
type Game={seed:number;complete:boolean;draw:boolean;finalRound:number;cases:Case[];notExposed:{seat:number;tier:Tier}[]};
const hash=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex");
const digest=(x:unknown)=>hash(JSON.stringify(x));
function check(v:unknown,message:string):asserts v{if(!v)throw Error(message);}
export function exposureTier(round:number,player:{alive:boolean;tavernTier:number}):Tier|null{
  return player.alive&&round>=P.minRound&&(player.tavernTier===5||player.tavernTier===6)?player.tavernTier:null;
}
export function checkedMultiFragment(plan:Pick<AiRecruitPlan,"termination"|"complete"|"actions">):readonly Act[]{
  check(plan.actions.length>0&&plan.actions.length<=P.maxActions+1,"fragment length");
  check(plan.actions.every(a=>a.type!=="TOGGLE_FREEZE"&&a.type!=="CONTINUE"),"protected freeze/continue");
  const last=plan.actions.at(-1)!;
  check(plan.actions.slice(0,-1).every(a=>a.type!=="END_TURN"&&a.plannerDisposition==="deterministic"),"non-deterministic speculative prefix");
  if(plan.termination==="endTurn"){check(plan.complete&&last.type==="END_TURN"&&last.plannerDisposition==="terminal","invalid terminal");return plan.actions.slice(0,-1);}
  check(plan.termination==="replanAfterAction"&&!plan.complete&&last.type!=="END_TURN"&&last.plannerDisposition==="replan","invalid boundary");
  return plan.actions;
}
function finish(state:GameState):GameState{while(state.phase!=="gameOver"&&state.round<=P.maxRounds)state=advanceHeadlessGame(state);return state;}
function rank(state:GameState,seat:number):number|null{
  if(state.phase!=="gameOver"||state.winnerId===null)return null;
  const p=state.players[seat],r=p.id===state.winnerId?1:p.placement;return typeof r==="number"&&Number.isInteger(r)&&r>=1&&r<=8?r:null;
}
function evaluate(state:GameState,baseNext:GameState,seat:number,tier:Tier):{row:Case;branch:GameState|null}{
  const env=AiTrainingEnvironment.fromHeadlessState(state,seat),obs=env.observe(),profile=getAiStrategyProfile(state.players[seat].id);
  const row:Case={seed:state.seed,seat,profile:profile.id,tier,round:obs.public.round,boardSize:obs.own.board.length,effectiveHealth:obs.own.health+obs.own.armor,
    fragments:[],baselinePhaseHash:digest(baseNext),legacyPhaseHash:null,candidatePhaseHash:null,stop:"notRun",failure:null,baselineRank:null,candidateRank:null,baselineFinalRound:null,candidateFinalRound:null};
  try{
    check(exposureTier(obs.public.round,obs.own)===tier,"actual staged tier mismatch");
    const base=env.fork();base.completeLegacyRecruitTurn();row.legacyPhaseHash=digest(base.snapshotForBenchmark());
    check(row.legacyPhaseHash===row.baselinePhaseHash,"staged legacy mismatch");
    const candidate=env.fork();
    for(let i=0;i<P.maxFragments;i++){
      const observation=candidate.observe(),mask=candidate.plannerLegalActions();
      assertPublicCorpusValue(observation);assertPublicCorpusValue(mask);
      check(!observation.own.pendingInteraction,"unresolved public interaction");
      const before=digest(candidate.snapshotForBenchmark());
      const plan=planAiRecruitTurn(candidate,{profile,beamWidth:P.beamWidth,maxActions:P.maxActions,allowFreeze:P.allowFreeze});
      assertPublicCorpusValue(plan);
      check(digest(candidate.snapshotForBenchmark())===before,"planning mutated state");
      const actions=checkedMultiFragment(plan),executed:Fragment["executed"]=[];
      for(const action of actions){
        const actual=candidate.step(action.token,{includeLegalActions:false});
        check(actual.accepted,"committed action rejected: "+action.type);
        check(action.plannerDisposition!=="deterministic"||!actual.randomnessConsumed,"private randomness crossed");
        executed.push({action,randomnessConsumed:actual.randomnessConsumed});
      }
      const post=candidate.observe();assertPublicCorpusValue(post);
      row.fragments.push({observation,mask,plan,executed,post});
      check(!post.own.pendingInteraction,"committed boundary opened unresolved public interaction");
      if(plan.termination==="endTurn"){row.stop="terminalPlan";break;}
      row.stop="fragmentCap";
    }
    candidate.completeLegacyRecruitTurn();
    const branch=candidate.snapshotForBenchmark();row.candidatePhaseHash=digest(branch);
    if(row.fragments.every(f=>f.executed.length===0))check(row.candidatePhaseHash===row.baselinePhaseHash,"empty prefix divergence");
    return {row,branch};
  }catch(e){row.failure=e instanceof Error?e.message:String(e);return {row,branch:null};}
}
function metrics(rows:readonly Case[]){
  const v=rows.filter(r=>!r.failure&&r.baselineRank!==null&&r.candidateRank!==null);
  const mean=(a:number[])=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
  return {exposed:rows.length,paired:v.length,failures:rows.length-v.length,divergent:v.filter(r=>r.candidatePhaseHash!==r.baselinePhaseHash).length,
    rankDelta:mean(v.map(r=>r.candidateRank!-r.baselineRank!)),topFourDelta:mean(v.map(r=>Number(r.candidateRank!<=4)-Number(r.baselineRank!<=4))),winDelta:mean(v.map(r=>Number(r.candidateRank===1)-Number(r.baselineRank===1))),
    rankImproved:v.filter(r=>r.candidateRank!<r.baselineRank!).length,rankWorsened:v.filter(r=>r.candidateRank!>r.baselineRank!).length};
}
export function summarizeMultiReplan(games:readonly Game[]){
  const cases=games.flatMap(g=>g.cases),fragments=cases.flatMap(c=>c.fragments),actions=fragments.flatMap(f=>f.executed);
  const byTier=Object.fromEntries(P.tiers.map(t=>[t,{scheduled:games.length*P.seats.length,...metrics(cases.filter(r=>r.tier===t))}]));
  const byProfile=Object.fromEntries(P.seats.map(seat=>[getAiStrategyProfile("player-"+seat).id,{scheduled:games.length*P.tiers.length,...metrics(cases.filter(r=>r.seat===seat))}]));
  const bySeed=games.map(g=>({seed:g.seed,...metrics(g.cases)}));
  const cluster=bySeed.filter(r=>r.paired>0);
  const clusterMean=(k:"rankDelta"|"topFourDelta"|"winDelta")=>cluster.length?cluster.reduce((sum,r)=>sum+r[k]!,0)/cluster.length:null;
  const mean={rankDelta:clusterMean("rankDelta"),topFourDelta:clusterMean("topFourDelta"),winDelta:clusterMean("winDelta")};
  const total=metrics(cases),exposureGate=Object.values(byProfile).every(m=>m.divergent>0&&m.rankDelta!==null&&m.rankDelta<=0.10)&&Object.values(byTier).every(m=>m.divergent>0&&m.rankDelta!==null&&m.rankDelta<=0.10);
  const eligibleDevelopmentGate=games.length===P.seeds&&games.every(g=>g.complete&&!g.draw)&&total.failures===0&&total.divergent>=20&&exposureGate&&mean.rankDelta!==null&&mean.rankDelta<=-0.05&&mean.topFourDelta!==null&&mean.topFourDelta>=0&&mean.winDelta!==null&&mean.winDelta>=0;
  const counts:Record<string,number>={};for(const a of actions)counts[a.action.type]=(counts[a.action.type]??0)+1;
  const failureReasons:Record<string,number>={};for(const c of cases)if(c.failure)failureReasons[c.failure]=(failureReasons[c.failure]??0)+1;
  return {plan:P,rules:aiLateGamePoolIdentity("frostlamp",P.version),policy:AI_POLICY_VERSION,scheduled:games.length*P.seats.length*P.tiers.length,notExposed:games.reduce((n,g)=>n+g.notExposed.length,0),
    baselineComplete:games.filter(g=>g.complete&&!g.draw).length,parity:cases.filter(c=>c.legacyPhaseHash===c.baselinePhaseHash).length,fullBoard:cases.filter(c=>c.boardSize===7).length,lowHealth:cases.filter(c=>c.effectiveHealth<=P.lowHealth).length,
    multipleFragments:cases.filter(c=>c.fragments.length>=2).length,fullCap:cases.filter(c=>c.stop==="fragmentCap").length,fragments:fragments.length,actions:actions.length,randomActions:actions.filter(a=>a.randomnessConsumed).length,actionCounts:counts,failureReasons,
    total,byTier,byProfile,bySeed,clusterMean:mean,eligibleDevelopmentGate,formalPromotion:false};
}
function verify(games:readonly Game[]){
  check(games.length===P.seeds,"game count");
  games.forEach((g,i)=>{
    check(g.seed===P.startSeed+i,"seed sequence");
    const expected=P.seats.flatMap(seat=>P.tiers.map(tier=>seat+":"+tier)).sort();
    const found=[...g.cases,...g.notExposed].map(c=>c.seat+":"+c.tier).sort();
    check(JSON.stringify(expected)===JSON.stringify(found),"all seat/tier denominators");
    for(const c of g.cases){
      check(c.seed===g.seed&&c.round>=P.minRound&&c.fragments.length<=P.maxFragments,"case boundaries");
      for(let j=0;j<c.fragments.length;j++){
        const f=c.fragments[j];
        assertPublicCorpusValue(f);
        const expectedActions=checkedMultiFragment(f.plan);
        check(JSON.stringify(expectedActions)===JSON.stringify(f.executed.map(x=>x.action)),"executed fragment mismatch");
        check(f.executed.every(a=>a.action.plannerDisposition!=="deterministic"||!a.randomnessConsumed),"unexpected RNG in archive");
        if(j>0)check(digest(c.fragments[j-1].post)===digest(f.observation),"replan discontinuity");
      }
    }
  });
}
function sources(){return Object.fromEntries(["./diagnose-ai-late-multi-replan-v1.ts","../lib/game/engine.ts","../lib/game/ai-training-environment.ts","../lib/game/ai-recruit-planner.ts"].map(path=>[path,hash(readFileSync(new URL(path,import.meta.url)))]));}
function run(protocolPath:string,journal:string,gzipPath:string,reportPath:string){
  const protocol=readFileSync(protocolPath),frozen=JSON.parse(protocol.toString());
  check(JSON.stringify(frozen.plan)===JSON.stringify(P)&&JSON.stringify(frozen.sources)===JSON.stringify(sources()),"frozen protocol mismatch");
  assertAiBenchmarkSeedAccess({startSeed:P.startSeed,seeds:P.seeds});
  closeSync(openSync(journal,"wx"));
  const games:Game[]=[];
  for(let seed=P.startSeed;seed<P.startSeed+P.seeds;seed++){
    let state=createAiLateGameBenchmarkGame("frostlamp",seed,P.version);
    const selected=new Map<string,{row:Case;branch:GameState|null}>();
    while(state.phase!=="gameOver"&&state.round<=P.maxRounds){
      const next=advanceHeadlessGame(state);
      if(state.phase==="recruit")for(const seat of P.seats){
        const tier=exposureTier(state.round,state.players[seat]);if(tier===null)continue;
        const key=seat+":"+tier;if(selected.has(key))continue;
        selected.set(key,evaluate(state,next,seat,tier));
      }
      state=next;
    }
    const cases:Case[]=[];
    for(const {row,branch} of selected.values()){
      row.baselineRank=rank(state,row.seat);row.baselineFinalRound=state.round;
      if(!row.failure){check(branch!==null,"missing branch");const end=row.baselinePhaseHash===row.candidatePhaseHash?state:finish(branch);
        row.candidateRank=rank(end,row.seat);row.candidateFinalRound=end.round;
        if(row.baselineRank===null||row.candidateRank===null)row.failure="drawn or truncated terminal lobby";
      }
      cases.push(row);
    }
    const game={seed,complete:state.phase==="gameOver",draw:state.winnerId===null,finalRound:state.round,cases,notExposed:P.seats.flatMap(seat=>P.tiers.filter(tier=>!selected.has(seat+":"+tier)).map(tier=>({seat,tier})))};
    games.push(game);appendFileSync(journal,JSON.stringify(game)+"\n");console.error(seed,cases.length,cases.filter(c=>c.failure).length,cases.filter(c=>c.fragments.length>=2).length);
  }
  verify(games);
  const raw=Buffer.from(JSON.stringify(games)),gz=gzipSync(raw,{level:9});
  writeFileSync(gzipPath,gz);
  const report={protocolSha256:hash(protocol),sources:sources(),rawSha256:hash(raw),gzipSha256:hash(gz),summary:summarizeMultiReplan(games)};
  writeFileSync(reportPath,JSON.stringify(report,null,2)+"\n");
}
function verifyArchive(gzipPath:string,reportPath:string){
  const gz=readFileSync(gzipPath),raw=gunzipSync(gz),games=JSON.parse(raw.toString()) as Game[],report=JSON.parse(readFileSync(reportPath,"utf8"));
  verify(games);check(hash(gz)===report.gzipSha256&&hash(raw)===report.rawSha256,"archive hashes");
  // Historical source hashes remain frozen; verification re-scores the archive without re-execution.
  check(JSON.stringify(summarizeMultiReplan(games))===JSON.stringify(report.summary),"archive summary mismatch");console.log("archive verified, no game rerun");
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const a=process.argv.slice(2);
  if(a[0]==="--freeze"){console.log(JSON.stringify({baseCommit:"886a8dd28b0a58018e5f2d85866698dd7744728e",plan:P,sources:sources(),rules:aiLateGamePoolIdentity("frostlamp",P.version),gate:"development only; 20+ actual phase divergences, all 7 profiles and both tiers with divergence and rank delta <= .10, zero failures, clustered rank <= -.05, top4/win nonnegative; no formal promotion"},null,2));}
  else if(a[0]==="--verify")verifyArchive(a[1],a[2]);
  else if(a.length===4)run(a[0],a[1],a[2],a[3]);else throw Error("freeze, protocol journal gzip report, or --verify gzip report");
}
