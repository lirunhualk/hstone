/** Offline, observation-only timing of committed leftmost stat spells and visible Bloodfin Scholar. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {gzipSync,gunzipSync} from "node:zlib";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics,type AiBloodfinTiming,type AiBloodfinCopy,type AiRecruitFlowRow} from "../lib/game/engine.ts";
import {S15_V131_ROSTER_VERSION,S15_BLOODFIN_SCHOLAR_ID} from "../lib/game/s15-rotation-v131.ts";
import {getAiStrategyProfile,AI_POLICY_VERSION} from "../lib/game/ai.ts";
import {aiLateGamePoolIdentity,createAiLateGameBenchmarkGame} from "./benchmark-ai-late-game.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
const P=Object.freeze({startSeed:102170001,seeds:48,maxRounds:40,minRound:9,minTier:4,minWindows:12,minProfiles:4,version:S15_V131_ROSTER_VERSION});
const seats=Array.from({length:7},(_,i)=>"player-"+(i+1));
const sha=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex");
const digest=(x:unknown)=>sha(JSON.stringify(x));
function check(ok:unknown,msg:string):asserts ok{if(!ok)throw Error(msg);}
function sources(){return Object.fromEntries(["./diagnose-ai-bloodfin-timing.ts","../lib/game/engine.ts"].map(p=>[p,sha(readFileSync(new URL(p,import.meta.url)))]));}
type Window=AiBloodfinTiming&{laterBoughtIds:string[];endSourceIds:string[];endCasts:number};
type Game={seed:number;completed:boolean;phases:number;parity:number;lateSeats:number;murloc:boolean;purchaseCount:number;trajectorySha256:string;windows:Window[];copies:AiBloodfinCopy[]};
const viable=(offer:AiBloodfinTiming["offers"][number])=>offer.quote?.currency==="gold"&&offer.quote.affordable&&offer.canBuy&&offer.rawPlayDamage===0&&(offer.openSlot||offer.canReplace);
function validate(games:Game[]){
  check(games.length===P.seeds,"game count");
  for(const [i,g] of games.entries()){
    check(g.seed===P.startSeed+i&&g.completed&&g.parity===g.phases&&g.phases<=P.maxRounds*2&&/^[0-9a-f]{64}$/.test(g.trajectorySha256),"complete trajectory");
    for(const w of g.windows){
      check(seats.includes(w.seat)&&w.handSize>0&&w.laterBoughtIds.every(id=>w.offers.some(o=>o.instanceId===id)),"window identity");
      check(w.endCasts===g.copies.filter(c=>c.round===w.round&&c.seat===w.seat).reduce((n,c)=>n+c.actualCasts,0),"cast count");
    }
  }
}
function summarize(games:Game[]){
  const rows=games.flatMap(g=>g.windows.map(w=>({...w,seed:g.seed})));
  const late=rows.filter(w=>w.round>=P.minRound&&w.tier>=P.minTier);
  const firstOpportunity=late.filter(w=>w.handSize<=8&&!w.boardSources.length&&!w.heldSources.length&&w.offers.some(viable));
  const settled=firstOpportunity.filter(w=>w.offers.some(o=>viable(o)&&w.laterBoughtIds.includes(o.instanceId)&&w.endSourceIds.includes(o.instanceId)));
  const distinct=(xs:typeof rows)=>({casts:xs.length,seatRounds:new Set(xs.map(w=>[w.seed,w.seat,w.round].join("/"))).size,profiles:new Set(xs.map(w=>getAiStrategyProfile(w.seat).id)).size,games:new Set(xs.map(w=>w.seed)).size});
  const gate=distinct(settled);
  return {protocol:P,policy:AI_POLICY_VERSION,pool:aiLateGamePoolIdentity("frostlamp",P.version),completed:games.length,
    phases:games.reduce((n,g)=>n+g.phases,0),parity:games.reduce((n,g)=>n+g.parity,0),lateSeats:games.reduce((n,g)=>n+g.lateSeats,0),
    murlocLobbies:games.filter(g=>g.murloc).length,purchaseCount:games.reduce((n,g)=>n+g.purchaseCount,0),
    copyPulses:games.flatMap(g=>g.copies).length,copyCasts:games.flatMap(g=>g.copies).reduce((n,c)=>n+c.actualCasts,0),
    all:distinct(rows),late:distinct(late),lateHeldSource:distinct(late.filter(w=>w.heldSources.length)),lateBoardSource:distinct(late.filter(w=>w.boardSources.length)),
    lateAffordableDirectOfferBeforeCast:distinct(firstOpportunity),lateLaterPurchasedAndOnBoardAtEnd:gate,
    candidateEvidenceSufficient:gate.seatRounds>=P.minWindows&&gate.profiles>=P.minProfiles,promotion:false,
    scope:"Actual leftmost deterministic spell committed, visible same physical Scholar, subsequent real purchase and final board. Direct route is only a screening proxy. No projected stat credit or causal rank inference."};
}
const args=process.argv.slice(2);
if(args[0]==="--freeze")console.log(JSON.stringify({baseCommit:"43e0870481be2af03dbde7a56d1986653e78b7e1",protocol:P,sources:sources(),
  hypothesis:"Before ordinary casting of the physical leftmost eligible permanent stat spell, record visible native Bloodfin purchases. Stage pre-purchase candidate only with at least 12 distinct R9+ high-tier seat-rounds across 4 profiles where hand has <=8 cards, no current Scholar, gold quote affordable, open slot or native replacement, zero projected damage, and that same physical minion is later bought and remains on board at end. No outcome-selected rerun."},null,2));
else if(args[0]==="--verify"){
  const gz=readFileSync(args[1]),raw=gunzipSync(gz),report=JSON.parse(readFileSync(args[2],"utf8")),games=JSON.parse(raw.toString()) as Game[];
  validate(games);check(sha(raw)===report.rawSha256&&sha(gz)===report.gzipSha256,"archive hashes");check(digest(summarize(games))===digest(report.summary),"summary mismatch");console.log("verified without rerun");
}else{
  check(args.length===4,"protocol journal archive report");
  const protocol=readFileSync(args[0]),p=JSON.parse(protocol.toString());
  check(digest(p.protocol)===digest(P)&&digest(p.sources)===digest(sources()),"frozen protocol/source");
  assertAiBenchmarkSeedAccess({startSeed:P.startSeed,seeds:P.seeds});
  writeFileSync(args[1],"",{flag:"wx"});const games:Game[]=[];
  for(let seed=P.startSeed;seed<P.startSeed+P.seeds;seed++){
    let state=createAiLateGameBenchmarkGame("frostlamp",seed,P.version),phases=0,parity=0,lateSeats=0,purchaseCount=0;
    const murloc=state.activeTribes.includes("murloc"),windows:Window[]=[],copies:AiBloodfinCopy[]=[],trajectory=createHash("sha256");
    while(state.phase!=="gameOver"&&state.round<=P.maxRounds){
      const flow:AiRecruitFlowRow[]=[],timing:AiBloodfinTiming[]=[],pulses:AiBloodfinCopy[]=[];
      const next=advanceHeadlessGameWithRecruitFlowDiagnostics(state,r=>flow.push(r),false,false,undefined,undefined,undefined,r=>pulses.push(r),r=>timing.push(r));
      const hash=digest(next);check(hash===digest(advanceHeadlessGame(state)),"observer changed state");
      if(state.phase==="recruit")check(digest(flow.map(r=>r.seat).sort())===digest(state.players.filter(p=>p.alive).map(p=>p.id).sort()),"missing recruit seat");
      else check(flow.length===0,"wrong phase");
      const ai=flow.filter(r=>seats.includes(r.seat));
      lateSeats+=ai.filter(r=>r.round>=P.minRound&&r.before.tier>=P.minTier).length;
      purchaseCount+=ai.flatMap(r=>r.purchases).filter(c=>c.definitionId===S15_BLOODFIN_SCHOLAR_ID).length;
      copies.push(...pulses.filter(r=>seats.includes(r.seat)));
      for(const w of timing.filter(r=>seats.includes(r.seat))){
        const f=ai.find(r=>r.seat===w.seat);check(f&&f.round===w.round,"actual recruit receipt");
        const laterBoughtIds=f.purchases.slice(w.purchasesBefore).filter(c=>w.offers.some(o=>o.instanceId===c.instanceId)).map(c=>c.instanceId);
        const endSourceIds=f.afterEndTurn.board.filter(c=>c.definitionId===S15_BLOODFIN_SCHOLAR_ID).map(c=>c.instanceId);
        windows.push({...w,laterBoughtIds,endSourceIds,endCasts:pulses.filter(c=>c.seat===w.seat&&c.round===w.round).reduce((n,c)=>n+c.actualCasts,0)});
      }
      phases++;parity++;trajectory.update(hash);state=next;
    }
    const g:Game={seed,completed:state.phase==="gameOver",phases,parity,lateSeats,murloc,purchaseCount,trajectorySha256:trajectory.digest("hex"),windows,copies};
    games.push(g);appendFileSync(args[1],JSON.stringify(g)+"\n");console.error(seed,phases,windows.length,purchaseCount);
  }
  validate(games);
  const raw=Buffer.from(JSON.stringify(games)),gz=gzipSync(raw,{level:9});writeFileSync(args[2],gz);
  writeFileSync(args[3],JSON.stringify({protocolSha256:sha(protocol),sources:sources(),rawSha256:sha(raw),gzipSha256:sha(gz),summary:summarize(games)},null,2)+"\n");
}
