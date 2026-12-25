/** Natural same-pool v125 observation; no rank comparison or policy change. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {gzipSync,gunzipSync} from "node:zlib";
import {advanceHeadlessGame,advanceHeadlessGameWithCombatGeneratedDiagnostics,type AiCombatGeneratedGrant,type AiCombatGeneratedSettlement} from "../lib/game/engine.ts";
import {S15_V125_ROSTER_VERSION,S15_BOT_LAUNCHER_ID} from "../lib/game/s15-rotation-v125.ts";
import {getAiStrategyProfile,AI_POLICY_VERSION} from "../lib/game/ai.ts";
import {getMinionDefinition} from "../lib/game/content.ts";
import {aiLateGamePoolIdentity,createAiLateGameBenchmarkGame} from "./benchmark-ai-late-game.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";

const P=Object.freeze({startSeed:101950001,seeds:24,maxRounds:40,minLateRound:9,minHeldWindows:12,minProfiles:4,version:S15_V125_ROSTER_VERSION});
const sha=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex");
const digest=(x:unknown)=>sha(JSON.stringify(x));
const seats=Array.from({length:7},(_,i)=>"player-"+(i+1));
type Row = {grant:AiCombatGeneratedGrant;aliveAfterCombat:boolean;settlement:AiCombatGeneratedSettlement|null};
type Game={seed:number;completed:boolean;phases:number;parity:number;trajectorySha256:string;lateAIRecruitSeats:number;rows:Row[]};
function check(x:unknown,msg:string):asserts x {if(!x)throw Error(msg);}
function sources(){return Object.fromEntries(["./diagnose-ai-combat-generated-settlement.ts","../lib/game/engine.ts"].map(p=>[p,sha(readFileSync(new URL(p,import.meta.url)))]));}
function validate(games:Game[]){
  check(games.length===P.seeds,"game count");
  for(const [i,g] of games.entries()){
    check(g.seed===P.startSeed+i&&g.completed&&g.phases===g.parity&&g.phases<=2*P.maxRounds&&/^[0-9a-f]{64}$/.test(g.trajectorySha256),"complete parity");
    const ids=new Set<string>();
    for(const r of g.rows){
      const a=r.grant,s=r.settlement;
      check(seats.includes(a.seat)&&a.round>0&&a.handBefore>=0&&a.handBefore<=10&&a.boardBefore>=0&&a.boardBefore<=7,"grant scope");
      check((a.result==="added")===!!a.instanceId&&(a.result==="added")===!!a.definitionId,"actual grant identity");
      if(a.instanceId){check(!ids.has(a.instanceId),"duplicate exact grant");ids.add(a.instanceId);}
      if(a.result==="handFull")check(a.handBefore===10,"full hand");
      if(s)check(a.result==="added"&&r.aliveAfterCombat&&s.seat===a.seat&&s.round===a.round+1&&s.instanceId===a.instanceId,"actual same seat next recruit");
      if(a.sourceDefinitionId===S15_BOT_LAUNCHER_ID&&a.definitionId)check(getMinionDefinition(a.definitionId).magnetic,"launcher magnetic");
    }
  }
}
function summarize(games:Game[]){
  const rows=games.flatMap(g=>g.rows.map(r=>({...r,seed:g.seed})));
  const count=(r:typeof rows,f:(x:typeof rows[number])=>boolean)=>r.filter(f).length;
  const stats=(r:typeof rows)=>{
    const stalled=r.filter(x=>x.grant.round+1>=P.minLateRound&&x.settlement?.before.location==="hand"&&x.settlement.before.legalMagneticHosts>0&&x.settlement.after.location==="hand"&&x.settlement.after.legalMagneticHosts>0);
    return {attempts:r.length,added:count(r,x=>x.grant.result==="added"),burned:count(r,x=>x.grant.result==="handFull"),noCandidate:count(r,x=>x.grant.result==="noCandidate"),
      eliminated:count(r,x=>x.grant.result==="added"&&!x.aliveAfterCombat),unobservedNextRecruit:count(r,x=>x.grant.result==="added"&&x.aliveAfterCombat&&!x.settlement),
      nextRecruit:count(r,x=>!!x.settlement),beforeHand:count(r,x=>x.settlement?.before.location==="hand"),
      afterHand:count(r,x=>x.settlement?.after.location==="hand"),afterBoard:count(r,x=>x.settlement?.after.location==="board"),afterAttachment:count(r,x=>x.settlement?.after.location==="attachment"),afterAbsent:count(r,x=>x.settlement?.after.location==="absent"),
      lateHeldWithHost:{grants:stalled.length,seatRounds:new Set(stalled.map(x=>x.seed+"/"+x.grant.seat+"/"+x.settlement!.round)).size,profiles:new Set(stalled.map(x=>getAiStrategyProfile(x.grant.seat).id)).size,games:new Set(stalled.map(x=>x.seed)).size}};
  };
  return {protocol:P,policy:AI_POLICY_VERSION,pool:aiLateGamePoolIdentity("frostlamp",P.version),games:games.length,phases:games.reduce((n,g)=>n+g.phases,0),parity:games.reduce((n,g)=>n+g.parity,0),lateAIRecruitSeats:games.reduce((n,g)=>n+g.lateAIRecruitSeats,0),
    total:stats(rows),launcher:stats(rows.filter(r=>r.grant.sourceDefinitionId===S15_BOT_LAUNCHER_ID)),byProfile:Object.fromEntries(seats.map(seat=>[getAiStrategyProfile(seat).id,stats(rows.filter(r=>r.grant.seat===seat))])),
    bySource:Object.fromEntries([...new Set(rows.map(r=>r.grant.sourceDefinitionId))].sort().map(id=>[id,stats(rows.filter(r=>r.grant.sourceDefinitionId===id))])),
    candidateEvidenceSufficient:stats(rows).lateHeldWithHost.seatRounds>=P.minHeldWindows&&stats(rows).lateHeldWithHost.profiles>=P.minProfiles,
    promotion:false,scope:"Only explicit random-generated combat minion grants, not all combat or recruit grants. Physical identity tracked privately through next actual recruit actions; absent not attributed to sale/triple; attachment copies are not independent gains. Held with legal host is not evidence of suboptimal play."};
}
const args=process.argv.slice(2);
if(args[0]==="--freeze") console.log(JSON.stringify({baseCommit:"fa0d9b5c3846491d303a9f2f2c89781c40267675",protocol:P,sources:sources(),hypothesis:"Combat-generated magnetic rewards may remain unconverted despite an actual available host; stage only if at least 12 distinct late seat-rounds across at least four profiles. No treatment effect inferred."},null,2));
else if(args[0]==="--verify"){
  const gz=readFileSync(args[1]),raw=gunzipSync(gz),report=JSON.parse(readFileSync(args[2],"utf8")),games=JSON.parse(raw.toString()) as Game[];
  validate(games);check(sha(gz)===report.gzipSha256&&sha(raw)===report.rawSha256,"archive hashes");check(digest(summarize(games))===digest(report.summary),"summary");console.log("verified without rerun");
}else{
  check(args.length===4,"protocol journal archive report");
  const protocol=readFileSync(args[0]),p=JSON.parse(protocol.toString());
  check(digest(p.protocol)===digest(P)&&digest(p.sources)===digest(sources()),"frozen protocol/source");assertAiBenchmarkSeedAccess({startSeed:P.startSeed,seeds:P.seeds});
  writeFileSync(args[1],"",{flag:"wx"});
  const games:Game[]=[];
  for(let seed=P.startSeed;seed<P.startSeed+P.seeds;seed++){
    let state=createAiLateGameBenchmarkGame("frostlamp",seed,P.version),phases=0,parity=0,lateAIRecruitSeats=0;
    let pending:Row[]=[];const rows:Row[]=[];const trajectory=createHash("sha256");
    while(state.phase!=="gameOver"&&state.round<=P.maxRounds){
      const tracked=new Map<string,string[]>();
      for(const r of pending)if(r.grant.instanceId){const xs=tracked.get(r.grant.seat)??[];xs.push(r.grant.instanceId);tracked.set(r.grant.seat,xs);}
      const grants:AiCombatGeneratedGrant[]=[];
      if(state.phase==="recruit"&&state.round>=P.minLateRound)lateAIRecruitSeats+=state.players.filter(p=>p.alive&&seats.includes(p.id)).length;
      const next=advanceHeadlessGameWithCombatGeneratedDiagnostics(state,tracked,a=>{if(seats.includes(a.seat))grants.push(a);},s=>{
        const r=pending.find(r=>r.grant.seat===s.seat&&r.grant.instanceId===s.instanceId);check(r&&!r.settlement,"settlement identity");r.settlement=s;
      });
      const plain=advanceHeadlessGame(state),hash=digest(next);check(hash===digest(plain),"observer changed state");parity++;phases++;trajectory.update(hash);
      if(state.phase==="recruit"){
        pending=grants.map(grant=>({grant,aliveAfterCombat:!!next.players.find(p=>p.id===grant.seat)?.alive,settlement:null}));
        rows.push(...pending);
      }else check(grants.length===0,"grant outside combat");
      state=next;
    }
    const g={seed,completed:state.phase==="gameOver",phases,parity,lateAIRecruitSeats,trajectorySha256:trajectory.digest("hex"),rows};games.push(g);
    appendFileSync(args[1],JSON.stringify(g)+"\n");console.error(seed,phases,rows.length);
  }
  validate(games);
  const raw=Buffer.from(JSON.stringify(games)),gz=gzipSync(raw,{level:9});
  writeFileSync(args[2],gz);writeFileSync(args[3],JSON.stringify({protocolSha256:sha(protocol),sources:sources(),rawSha256:sha(raw),gzipSha256:sha(gz),summary:summarize(games)},null,2)+"\n");
}
