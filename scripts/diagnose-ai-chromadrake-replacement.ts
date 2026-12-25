/** Natural same-pool stopped-recruit diagnostic; no policy or rank inference. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {gzipSync,gunzipSync} from "node:zlib";
import {advanceHeadlessGame,advanceHeadlessGameWithChromadrakeReplacementDiagnostics,type AiChromadrakeReplacementRow} from "../lib/game/engine.ts";
import {S15_V126_ROSTER_VERSION} from "../lib/game/s15-rotation-v126.ts";
import {getAiStrategyProfile,AI_POLICY_VERSION} from "../lib/game/ai.ts";
import {aiLateGamePoolIdentity,createAiLateGameBenchmarkGame} from "./benchmark-ai-late-game.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
const P=Object.freeze({startSeed:101990001,seeds:24,maxRounds:40,minRound:9,minTier:4,minNetStats:4,minWindows:12,minProfiles:4,version:S15_V126_ROSTER_VERSION});
const sha=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex");
const digest=(x:unknown)=>sha(JSON.stringify(x));
const seats=Array.from({length:7},(_,i)=>"player-"+(i+1));
type Game={seed:number;phases:number;parity:number;completed:boolean;trajectorySha256:string;rows:AiChromadrakeReplacementRow[]};
function check(x:unknown,msg:string):asserts x {if(!x)throw Error(msg);}
function sources(){return Object.fromEntries(["./diagnose-ai-chromadrake-replacement.ts","../lib/game/engine.ts"].map(p=>[p,sha(readFileSync(new URL(p,import.meta.url)))]));}
function validate(games:Game[]){
  check(games.length===P.seeds,"game count");
  for(const [i,g] of games.entries()){
    check(g.seed===P.startSeed+i&&g.completed&&g.phases===g.parity&&g.phases<=2*P.maxRounds&&/^[0-9a-f]{64}$/.test(g.trajectorySha256),"complete parity");
    const keys=new Set<string>();
    for(const r of g.rows){
      const k=r.seat+"/"+r.round;check(!keys.has(k)&&seats.includes(r.seat)&&r.round>=P.minRound&&r.held>=r.immediateBuffHeld,"row scope");keys.add(k);
      if(r.status==="confirmed")check(r.boardSize===7&&r.tier>=P.minTier&&!!r.plan&&!!r.settlement&&r.plan.predictedNetStats>=P.minNetStats&&r.settlement.netStats>=P.minNetStats&&r.settlement.retainedStats>=r.plan.predictedRetainedBuff&&r.settlement.goldGain>=1&&r.settlement.compositionGain>=-1e-9,"confirmed scope");
      else check(!r.settlement,"nonconfirmed settlement");
    }
  }
}
function summarize(games:Game[]){
  const rows=games.flatMap(g=>g.rows.map(r=>({...r,seed:g.seed})));
  const s=(xs:typeof rows)=>{
    const eligible=xs.filter(r=>r.boardSize===7&&r.tier>=P.minTier),held=eligible.filter(r=>r.held>0),immediate=eligible.filter(r=>r.immediateBuffHeld>0),confirmed=immediate.filter(r=>r.status==="confirmed");
    return {lateSeats:xs.length,fullBoardHighTier:eligible.length,anyHeld:held.length,immediateHeld:immediate.length,heldCards:held.reduce((n,r)=>n+r.held,0),
      immediateCards:immediate.reduce((n,r)=>n+r.immediateBuffHeld,0),status:Object.fromEntries(["protected","direct-action","no-plan","rng-or-interaction","illegal","unsafe-settlement","confirmed"].map(k=>[k,immediate.filter(r=>r.status===k).length])),
      confirmed:{windows:confirmed.length,profiles:new Set(confirmed.map(r=>getAiStrategyProfile(r.seat).id)).size,games:new Set(confirmed.map(r=>r.seed)).size,actualNetStats:confirmed.reduce((n,r)=>n+r.settlement!.netStats,0),retainedStats:confirmed.reduce((n,r)=>n+r.settlement!.retainedStats,0),goldGain:confirmed.reduce((n,r)=>n+r.settlement!.goldGain,0)}};
  };
  const total=s(rows);
  return {protocol:P,policy:AI_POLICY_VERSION,pool:aiLateGamePoolIdentity("frostlamp",P.version),completed:games.length,phases:games.reduce((n,g)=>n+g.phases,0),parity:games.reduce((n,g)=>n+g.parity,0),total,
    byProfile:Object.fromEntries(seats.map(seat=>[getAiStrategyProfile(seat).id,s(rows.filter(r=>r.seat===seat))])),
    candidateEvidenceSufficient:total.confirmed.windows>=P.minWindows&&total.confirmed.profiles>=P.minProfiles,promotion:false,scope:"Actual stops; any held Chromadrake from any source, only green/bronze immediate printed buffs evaluated. A single deterministic safe replacement replay is not actual play or placement."};
}
const args=process.argv.slice(2);
if(args[0]==="--freeze")console.log(JSON.stringify({baseCommit:"067e5e3eefb43ecaba4278efba04db287a92cfc8",protocol:P,sources:sources(),hypothesis:"Independent late, high-tier full-board natural stops may hide safe one-card green/bronze Chromadrake conversion. Stage only after at least 12 actual deterministic positive local windows across four profiles. Exclude speculative future spell scaling, random routes, and protected engines. No rank inference."},null,2));
else if(args[0]==="--verify"){
  const gz=readFileSync(args[1]),raw=gunzipSync(gz),report=JSON.parse(readFileSync(args[2],"utf8")),games=JSON.parse(raw.toString()) as Game[];
  validate(games);check(sha(gz)===report.gzipSha256&&sha(raw)===report.rawSha256,"archive hashes");
  check(digest(summarize(games))===digest(report.summary),"summary");console.log("verified without rerun");
}else{
  check(args.length===4,"protocol journal archive report");
  const protocol=readFileSync(args[0]),p=JSON.parse(protocol.toString());
  check(digest(p.protocol)===digest(P)&&digest(p.sources)===digest(sources()),"frozen protocol/source");
  assertAiBenchmarkSeedAccess({startSeed:P.startSeed,seeds:P.seeds});
  writeFileSync(args[1],"",{flag:"wx"});const games:Game[]=[];
  for(let seed=P.startSeed;seed<P.startSeed+P.seeds;seed++){
    let state=createAiLateGameBenchmarkGame("frostlamp",seed,P.version),phases=0,parity=0;
    const rows:AiChromadrakeReplacementRow[]=[],trajectory=createHash("sha256");
    while(state.phase!=="gameOver"&&state.round<=P.maxRounds){
      const seen:AiChromadrakeReplacementRow[]=[];
      const next=advanceHeadlessGameWithChromadrakeReplacementDiagnostics(state,r=>seen.push(r));
      const hash=digest(next);check(hash===digest(advanceHeadlessGame(state)),"observer changed state");
      if(state.phase==="recruit")check(digest(seen.map(r=>r.seat).sort())===digest(state.players.filter(p=>p.alive).map(p=>p.id).sort()),"missing recruit seat");
      else check(seen.length===0,"nonrecruit rows");
      rows.push(...seen.filter(r=>seats.includes(r.seat)&&r.round>=P.minRound));phases++;parity++;trajectory.update(hash);state=next;
    }
    const g={seed,completed:state.phase==="gameOver",phases,parity,trajectorySha256:trajectory.digest("hex"),rows};games.push(g);
    appendFileSync(args[1],JSON.stringify(g)+"\n");console.error(seed,phases,rows.length);
  }
  validate(games);
  const raw=Buffer.from(JSON.stringify(games)),gz=gzipSync(raw,{level:9});writeFileSync(args[2],gz);
  writeFileSync(args[3],JSON.stringify({protocolSha256:sha(protocol),sources:sources(),rawSha256:sha(raw),gzipSha256:sha(gz),summary:summarize(games)},null,2)+"\n");
}
