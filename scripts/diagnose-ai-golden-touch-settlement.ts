/** Exact committed Golden Touch target lifecycle, offline only. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {gzipSync,gunzipSync} from "node:zlib";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics,type AiGoldenTouchObservation,type AiGoldenTouchOpportunity,type AiRecruitFlowRow} from "../lib/game/engine.ts";
import {S15_V128_ROSTER_VERSION} from "../lib/game/s15-rotation-v128.ts";
import {getAiStrategyProfile,AI_POLICY_VERSION} from "../lib/game/ai.ts";
import {aiLateGamePoolIdentity,createAiLateGameBenchmarkGame} from "./benchmark-ai-late-game.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";

const P=Object.freeze({startSeed:102060001,seeds:24,maxRounds:40,minRound:9,minTier:4,minWindows:12,minProfiles:4,version:S15_V128_ROSTER_VERSION});
const seats=Array.from({length:7},(_,i)=>"player-"+(i+1));
const sha=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex");
const digest=(x:unknown)=>sha(JSON.stringify(x));
function check(x:unknown,msg:string):asserts x{if(!x)throw Error(msg);}
function sources(){return Object.fromEntries(["./diagnose-ai-golden-touch-settlement.ts","../lib/game/engine.ts"].map(p=>[p,sha(readFileSync(new URL(p,import.meta.url)))]));}
type Cast=Extract<AiGoldenTouchObservation,{kind:"cast"}>;
type Grant=Extract<AiGoldenTouchObservation,{kind:"grant"}>;
type Status="pending"|"no-target"|"purchased"|"absent"|"eliminated"|"game-end"|"unobserved";
type Trace={cast:Cast;source:"parrot"|"other";status:Status;terminalRound:number|null;steps:Step[]};
type Step={round:number;phase:"recruit"|"combat";purchase:{currency:"gold"|"health";cost:number}|null;
  afterActionsShop:boolean|null;afterEndTurnShop:boolean|null;afterEndTurnFrozen:boolean|null;
  stopOpportunity:AiGoldenTouchOpportunity|null;boardAtEnd:boolean|null;handAtEnd:boolean|null;
  nextShop:boolean;nextOwned:boolean;nextAlive:boolean;nextPhase:string};
type Game={seed:number;completed:boolean;phases:number;parity:number;lateSeats:number;trajectorySha256:string;traces:Trace[];grants:Grant[]};
const viable=(o:AiGoldenTouchOpportunity|null)=>!!o&&o.quote?.currency==="gold"&&o.quote.affordable&&o.canBuy&&o.rawPlayDamage===0&&o.route!=="none";
function finish(t:Trace,status:Status,round:number){t.status=status;t.terminalRound=round;}
function follow(t:Trace,r:AiRecruitFlowRow|undefined,next:ReturnType<typeof advanceHeadlessGame>,phase:"recruit"|"combat",round:number){
  if(t.status!=="pending")return;
  const id=t.cast.chosenId;check(id,"missing target");
  const owner=next.players.find(p=>p.id===t.cast.seat);check(owner,"missing owner");
  const z=r?.goldenTouchZones;
  const purchase=r?.purchases.slice(round===t.cast.round?t.cast.purchasesBefore:0).find(p=>p.kind==="minion"&&p.instanceId===id);
  const step:Step={round,phase,purchase:purchase?{currency:purchase.currency,cost:purchase.cost}:null,
    afterActionsShop:z?.afterActions.shopIds.includes(id)??null,
    afterEndTurnShop:z?.afterEndTurn.shopIds.includes(id)??null,
    afterEndTurnFrozen:z?.afterEndTurn.frozen??null,
    stopOpportunity:z?.afterActions.goldenOffers.find(o=>o.instanceId===id)??null,
    boardAtEnd:r?.afterEndTurn.board.some(c=>c.instanceId===id&&c.golden)??null,
    handAtEnd:z?.afterEndTurn.handIds.includes(id)??null,nextShop:owner.shop.some(c=>c.instanceId===id),
    nextOwned:owner.board.some(c=>c.instanceId===id)||owner.hand.some(c=>c.instanceId===id),nextAlive:owner.alive,nextPhase:next.phase};
  t.steps.push(step);
  if(purchase){finish(t,"purchased",round);return;}
  if(step.boardAtEnd||step.handAtEnd||step.nextOwned){finish(t,"unobserved",round);return;}
  if(step.afterEndTurnShop===false){finish(t,"absent",round);return;}
  if(!owner.alive){finish(t,"eliminated",round);return;}
  if(next.phase==="gameOver"){finish(t,"game-end",round);return;}
  if(!step.nextShop){
    // Missing exact physical shop ID, never assert refresh rather than consumption,
    // transformation or another mechanic. Direct acquisition other than buy is not a missed buy.
    finish(t,"absent",round);return;
  }
}
function validate(games:Game[]){
  check(games.length===P.seeds,"game count");
  for(const [i,g] of games.entries()){
    check(g.seed===P.startSeed+i&&g.completed&&g.phases===g.parity&&g.phases<=2*P.maxRounds&&/^[0-9a-f]{64}$/.test(g.trajectorySha256),"game parity");
    for(const t of g.traces){
      check(seats.includes(t.cast.seat)&&t.status!=="pending"&&t.terminalRound!==null,"trace scope");
      check((t.status==="no-target")===!t.cast.chosenId,"target consistency");
      if(t.cast.chosenId)check(t.cast.opportunity?.instanceId===t.cast.chosenId,"opportunity identity");
      if(t.status==="purchased")check(t.steps.some(s=>s.purchase),"receipt missing");
      else check(t.steps.every(s=>!s.purchase),"receipt ignored");
      if(t.source==="parrot")check(g.grants.some(r=>r.seat===t.cast.seat&&r.spellId===t.cast.spellId&&r.result==="added"),"source identity");
    }
  }
}
function summarize(games:Game[]){
  const all=games.flatMap(g=>g.traces.map(t=>({...t,seed:g.seed})));
  const stat=(rows:typeof all)=>{
    const target=rows.filter(t=>t.cast.chosenId),bought=target.filter(t=>t.status==="purchased"),
      absent=target.filter(t=>t.status==="absent"),affordable=target.filter(t=>viable(t.cast.opportunity)),
      missed=absent.filter(t=>viable(t.cast.opportunity)&&t.steps[0]?.afterActionsShop!==null),
      atStop=absent.filter(t=>t.steps.some(s=>viable(s.stopOpportunity))),
      frozen=target.filter(t=>t.steps.some(s=>s.afterEndTurnShop&&s.afterEndTurnFrozen)),
      carry=target.filter(t=>t.steps.some(s=>s.phase==="combat"&&s.nextShop&&s.nextAlive&&s.nextPhase==="recruit"));
    const windows=(xs:typeof all)=>({casts:xs.length,seatRounds:new Set(xs.map(t=>[t.seed,t.cast.seat,t.cast.round].join("/"))).size,
      profiles:new Set(xs.map(t=>getAiStrategyProfile(t.cast.seat).id)).size,games:new Set(xs.map(t=>t.seed)).size});
    return {casts:rows.length,target:target.length,parrot:rows.filter(t=>t.source==="parrot").length,
      statuses:Object.fromEntries(["no-target","purchased","absent","eliminated","game-end","unobserved"].map(k=>[k,rows.filter(t=>t.status===k).length])),
      sameRecruit:bought.filter(t=>t.terminalRound===t.cast.round).length,laterRecruit:bought.filter(t=>t.terminalRound!>t.cast.round).length,
      boardAtPurchaseEnd:bought.filter(t=>t.steps.at(-1)?.boardAtEnd).length,handAtPurchaseEnd:bought.filter(t=>t.steps.at(-1)?.handAtEnd).length,
      frozen:frozen.length,carriedIntoLaterRecruit:carry.length,viableAtCast:affordable.length,viableAtCastThenAbsent:windows(missed),viableAtActualStopThenAbsent:windows(atStop)};
  };
  const late=all.filter(t=>t.cast.round>=P.minRound&&t.cast.tier>=P.minTier),total=stat(all),lateSummary=stat(late);
  return {protocol:P,policy:AI_POLICY_VERSION,pool:aiLateGamePoolIdentity("frostlamp",P.version),completed:games.length,
    phases:games.reduce((n,g)=>n+g.phases,0),parity:games.reduce((n,g)=>n+g.parity,0),lateSeats:games.reduce((n,g)=>n+g.lateSeats,0),
    all:total,late:lateSummary,lateByProfile:Object.fromEntries(seats.map(seat=>[getAiStrategyProfile(seat).id,stat(late.filter(t=>t.cast.seat===seat))])),
    candidateEvidenceSufficient:lateSummary.viableAtCastThenAbsent.seatRounds>=P.minWindows&&lateSummary.viableAtCastThenAbsent.profiles>=P.minProfiles,
    promotion:false,scope:"Committed casts and exact physical receipt/freeze/later-recruit lifecycle. Gold quote, zero projected play damage and native route are a screening proxy only, not causal value. Missing ID is not proven waste, rank effect or refresh attribution."};
}
const args=process.argv.slice(2);
if(args[0]==="--freeze")console.log(JSON.stringify({baseCommit:"96297595a17cc400056e7c640e4570aad1268489",protocol:P,sources:sources(),
  hypothesis:"Follow actual Golden Touch targets across all sources until purchase, removal, elimination or game end. Stage a policy candidate only if at least 12 distinct late high-tier seat-rounds across four profiles show an affordable gold quote, no projected play damage and native direct route after actual gilding, then disappearance from the shop without a purchase receipt or observed direct ownership. No hidden roll, future information or causal placement inference."},null,2));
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
    let state=createAiLateGameBenchmarkGame("frostlamp",seed,P.version),phases=0,parity=0,lateSeats=0;
    const grants:Grant[]=[],traces:Trace[]=[],trajectory=createHash("sha256");
    while(state.phase!=="gameOver"&&state.round<=P.maxRounds){
      const flow:AiRecruitFlowRow[]=[],observations:AiGoldenTouchObservation[]=[];
      const next=advanceHeadlessGameWithRecruitFlowDiagnostics(state,r=>flow.push(r),false,false,r=>observations.push(r));
      const hash=digest(next);check(hash===digest(advanceHeadlessGame(state)),"observer changed state");
      if(state.phase==="recruit")check(digest(flow.map(r=>r.seat).sort())===digest(state.players.filter(p=>p.alive).map(p=>p.id).sort()),"missing recruit seat");
      else check(flow.length===0,"wrong stage");
      lateSeats+=flow.filter(r=>seats.includes(r.seat)&&r.round>=P.minRound&&r.before.tier>=P.minTier).length;
      for(const o of observations){
        if(!seats.includes(o.seat))continue;
        if(o.kind==="grant"){grants.push(o);continue;}
        const t:Trace={cast:o,source:grants.some(g=>g.seat===o.seat&&g.spellId===o.spellId&&g.result==="added")?"parrot":"other",
          status:"pending",terminalRound:null,steps:[]};
        traces.push(t);
        if(!o.chosenId)finish(t,"no-target",state.round);
        else if(!flow.some(r=>r.seat===o.seat&&r.round===o.round))finish(t,"unobserved",state.round);
      }
      for(const t of traces)follow(t,flow.find(r=>r.seat===t.cast.seat),next,state.phase,state.round);
      parity++;phases++;trajectory.update(hash);state=next;
    }
    const g:Game={seed,completed:state.phase==="gameOver",phases,parity,lateSeats,trajectorySha256:trajectory.digest("hex"),traces,grants};
    games.push(g);appendFileSync(args[1],JSON.stringify(g)+"\n");console.error(seed,phases,traces.length);
  }
  validate(games);
  const raw=Buffer.from(JSON.stringify(games)),gz=gzipSync(raw,{level:9});writeFileSync(args[2],gz);
  writeFileSync(args[3],JSON.stringify({protocolSha256:sha(protocol),sources:sources(),rawSha256:sha(raw),gzipSha256:sha(gz),summary:summarize(games)},null,2)+"\n");
}
