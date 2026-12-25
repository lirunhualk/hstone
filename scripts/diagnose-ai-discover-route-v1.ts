/** Development screen only. A single seat per seed; no production promotion. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {gzipSync,gunzipSync} from "node:zlib";
import {advanceHeadlessGame,advanceHeadlessGameWithDiscoverRouteDevelopment,type AiDiscoverRouteDevelopmentRow} from "../lib/game/engine.ts";
import {S15_V132_ROSTER_VERSION} from "../lib/game/s15-rotation-v132.ts";
import {AI_POLICY_VERSION,getAiStrategyProfile} from "../lib/game/ai.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {competitionRankGroups,weightedRankBounds,type Metric,type Bounds} from "./ai-tie-rank-bounds.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";

const P=Object.freeze({version:S15_V132_ROSTER_VERSION,startSeed:102210001,seeds:28,
  seatRule:"1+(seed-startSeed)%7",maxRounds:40,minInterventionSeatRounds:12,minProfiles:7,
  meanWorstRankMax:-0.05,meanWorstTop4Min:0,meanWorstWinMin:0,profileWorstRankMax:0.1});
const sha=(s:string|Buffer)=>createHash("sha256").update(s).digest("hex");
const digest=(v:unknown)=>sha(JSON.stringify(v));
function check(v:unknown,msg:string):asserts v{if(!v)throw Error(msg);}
const seatFor=(seed:number)=>1+(seed-P.startSeed)%7;
type Row=AiDiscoverRouteDevelopmentRow & {phase:number;selectedOnBoard:boolean;selectedInHand:boolean};
type Arm={complete:boolean;placements:(number|null)[];phaseDigests:string[];rows:Row[];parityChecks:number};
type Game={seed:number;seat:number;baseline:Arm;candidate:Arm};
function arm(seed:number,seat:number,enabled:boolean):Arm{
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,P.version),parityChecks=0;
  const rows:Row[]=[],phaseDigests:string[]=[];
  const id=state.players[seat].id;
  while(state.phase!=="gameOver"&&state.round<=P.maxRounds){
    const before=digest(state),observed:AiDiscoverRouteDevelopmentRow[]=[];
    const next=advanceHeadlessGameWithDiscoverRouteDevelopment(state,id,enabled,r=>observed.push(r));
    if(!enabled){check(digest(advanceHeadlessGame(state))===digest(next),"observer baseline changed gameplay");parityChecks++;}
    check(digest(state)===before,"input mutated");
    phaseDigests.push(digest(next));
    for(const row of observed){
      const selected=enabled?row.alternativeId:row.baselineId;
      rows.push({...row,phase:phaseDigests.length,selectedOnBoard:next.players[seat].board.some(c=>c.instanceId===selected),
        selectedInHand:next.players[seat].hand.some(c=>c.instanceId===selected)});
    }
    state=next;
  }
  return {complete:state.phase==="gameOver",placements:state.players.map(p=>p.placement??null),phaseDigests,rows,parityChecks};
}
const metrics:Metric[]=["rank","top4","win"];
const zero=():Bounds=>({lower:0,midrank:0,upper:0});
function bounds(g:Game,metric:Metric):Bounds|null{
  if(!g.baseline.complete||!g.candidate.complete)return null;
  if(!g.candidate.rows.length){check(digest(g.candidate.phaseDigests)===digest(g.baseline.phaseDigests),"zero-action trajectories differ");return zero();}
  const weights=Array.from({length:8},(_,seat)=>Number(seat===g.seat));
  const a=weightedRankBounds(g.baseline.placements,weights,metric),b=weightedRankBounds(g.candidate.placements,weights,metric);
  return {lower:b.lower-a.upper,midrank:b.midrank-a.midrank,upper:b.upper-a.lower};
}
function verify(games:Game[]){
  check(games.length===P.seeds,"scheduled games");
  for(const [i,g] of games.entries()){
    check(g.seed===P.startSeed+i&&g.seat===seatFor(g.seed),"schedule");
    const id="player-"+g.seat;
    check(g.baseline.parityChecks===g.baseline.phaseDigests.length&&g.candidate.parityChecks===0,"parity denominator");
    for(const [enabled,a] of [[false,g.baseline],[true,g.candidate]] as const){
      if(a.complete)competitionRankGroups(a.placements);
      for(const r of a.rows){
        check(r.seat===id&&r.changed===enabled&&r.baselineId!==r.alternativeId&&r.round>=9&&r.tier>=4&&r.offerCount>=2&&
          r.alternativeGain>=Math.max(1,getAiStrategyProfile(id).replacementMargin)&&r.phase>=1&&r.phase<=a.phaseDigests.length,"invalid observed route");
      }
    }
    if(!g.candidate.rows.length)check(digest(g.candidate.phaseDigests)===digest(g.baseline.phaseDigests),"no intervention parity");
  }
}
function summarize(games:Game[]){
  const score=(rows:Game[])=>Object.fromEntries(metrics.map(m=>{
    const values=rows.map(g=>bounds(g,m));if(values.some(v=>v===null))return [m,null];
    return [m,Object.fromEntries(["lower","midrank","upper"].map(k=>[k,values.reduce((s,b)=>s+b![k as keyof Bounds],0)/rows.length]))];
  })) as Record<Metric,Bounds|null>;
  const byProfile=Array.from({length:7},(_,i)=>i+1).map(seat=>{
    const rows=games.filter(g=>g.seat===seat);
    return {seat,profile:getAiStrategyProfile("player-"+seat).id,games:rows.length,changedRows:rows.reduce((s,g)=>s+g.candidate.rows.length,0),
      bounds:score(rows)};
  });
  const aggregate=score(games),candidateRows=games.flatMap(g=>g.candidate.rows);
  const exposure=new Set(games.flatMap(g=>g.candidate.rows.map(r=>g.seed+":"+g.seat+":"+r.round))).size;
  const profiles=byProfile.filter(p=>p.changedRows>0).length;
  const gate=games.every(g=>g.baseline.complete&&g.candidate.complete)&&exposure>=P.minInterventionSeatRounds&&profiles>=P.minProfiles&&
    aggregate.rank!==null&&aggregate.rank.upper<=P.meanWorstRankMax&&aggregate.top4!.lower>=P.meanWorstTop4Min&&aggregate.win!.lower>=P.meanWorstWinMin&&
    byProfile.every(p=>p.bounds.rank!==null&&p.bounds.rank.upper<=P.profileWorstRankMax);
  return {protocol:P,policy:AI_POLICY_VERSION,pool:aiLateGamePoolIdentity("frostlamp",P.version),
    games:games.length*2,completed:games.reduce((s,g)=>s+Number(g.baseline.complete)+Number(g.candidate.complete),0),
    baselineParityChecks:games.reduce((s,g)=>s+g.baseline.parityChecks,0),
    exactNoChangePairs:games.filter(g=>!g.candidate.rows.length).length,baselineOpportunities:games.reduce((s,g)=>s+g.baseline.rows.length,0),
    actualChanges:candidateRows.length,interventionSeatRounds:exposure,interventionProfiles:profiles,
    selectedOnBoardAtPhaseEnd:candidateRows.filter(r=>r.selectedOnBoard).length,selectedInHandAtPhaseEnd:candidateRows.filter(r=>r.selectedInHand).length,
    aggregate,byProfile,developmentGate:gate,formalPromotion:false};
}
function sources(){return Object.fromEntries(["./diagnose-ai-discover-route-v1.ts","./ai-tie-rank-bounds.ts","../lib/game/engine.ts","../lib/game/ai.ts"].map(p=>[p,sha(readFileSync(new URL(p,import.meta.url)))]));}
const args=process.argv.slice(2);
if(args[0]==="--freeze")console.log(JSON.stringify({parent:"47fbbb7facb7b40a2575be12ec120026c12b7c47",protocol:P,sources:sources(),
  scope:"Single physical seat, one frozen late full-board Discover candidate; actual visible offers only. A passing screen warrants a fresh seven-seat evaluation, never deployment."},null,2));
else if(args[0]==="--verify"){
  const gz=readFileSync(args[1]),raw=gunzipSync(gz),report=JSON.parse(readFileSync(args[2],"utf8")),games=JSON.parse(raw.toString()) as Game[];
  verify(games);check(sha(gz)===report.gzipSha256&&sha(raw)===report.rawSha256,"archive hashes");
  check(JSON.stringify(summarize(games))===JSON.stringify(report.summary),"report");console.log("verified without seeded rerun");
}else{
  check(args.length===4,"protocol journal archive report");
  const protocol=readFileSync(args[0]),p=JSON.parse(protocol.toString());
  check(digest(P)===digest(p.protocol)&&digest(sources())===digest(p.sources),"frozen source/protocol");
  assertAiBenchmarkSeedAccess({startSeed:P.startSeed,seeds:P.seeds});
  writeFileSync(args[1],"",{flag:"wx"});
  const games:Game[]=[];
  for(let seed=P.startSeed;seed<P.startSeed+P.seeds;seed++){
    const seat=seatFor(seed),g={seed,seat,baseline:arm(seed,seat,false),candidate:arm(seed,seat,true)};
    games.push(g);appendFileSync(args[1],JSON.stringify(g)+"\n");
    console.error(seed,seat,g.baseline.rows.length,g.candidate.rows.length,g.baseline.complete,g.candidate.complete);
  }
  verify(games);const raw=Buffer.from(JSON.stringify(games)),gz=gzipSync(raw,{level:9});
  writeFileSync(args[2],gz);writeFileSync(args[3],JSON.stringify({protocolSha256:sha(protocol),sources:sources(),rawSha256:sha(raw),gzipSha256:sha(gz),summary:summarize(games)},null,2)+"\n");
}
