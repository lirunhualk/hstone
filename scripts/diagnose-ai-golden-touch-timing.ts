/** Frozen same-pool study of actual held Golden Touch timing. No policy or rank inference. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {gzipSync,gunzipSync} from "node:zlib";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics,type AiGoldenTouchObservation,type AiGoldenTouchTimingObservation,type AiGoldenTouchOpportunity,type AiRecruitFlowRow} from "../lib/game/engine.ts";
import {S15_V129_ROSTER_VERSION} from "../lib/game/s15-rotation-v129.ts";
import {getAiStrategyProfile,AI_POLICY_VERSION} from "../lib/game/ai.ts";
import {aiLateGamePoolIdentity,createAiLateGameBenchmarkGame} from "./benchmark-ai-late-game.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";

const P=Object.freeze({startSeed:102100001,seeds:24,maxRounds:40,minRound:9,minTier:4,boardSize:7,minHealthWithArmor:12,maxHandSnapshots:8,minWindows:12,minProfiles:4,version:S15_V129_ROSTER_VERSION});
const seats=Array.from({length:7},(_,i)=>"player-"+(i+1));
const sha=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex");
const digest=(x:unknown)=>sha(JSON.stringify(x));
function check(x:unknown,msg:string):asserts x{if(!x)throw Error(msg);}
function sources(){return Object.fromEntries(["./diagnose-ai-golden-touch-timing.ts","../lib/game/engine.ts"].map(p=>[p,sha(readFileSync(new URL(p,import.meta.url)))]));}
type Cast=Extract<AiGoldenTouchObservation,{kind:"cast"}>;
type Trace={decision:AiGoldenTouchTimingObservation;actual:Cast[];source:"parrot"|"same-turn-purchase"|"held-at-start"|"other";
  settlement:{handAfterActions:number;handEnd:number;targetBought:boolean;targetOnBoard:boolean;targetInHand:boolean;targetInShopAtEnd:boolean;frozen:boolean}|null};
type Game={seed:number;phases:number;parity:number;completed:boolean;lateSeats:number;trajectorySha256:string;traces:Trace[];otherPulseCount:number};
const viable=(o:AiGoldenTouchOpportunity)=>o.route!=="none"&&o.quote?.currency==="gold"&&o.quote.affordable&&o.canBuy&&o.rawPlayDamage===0;
function candidate(t:Trace){
  const d=t.decision,s=t.settlement;
  return d.round>=P.minRound&&d.tier>=P.minTier&&d.boardSize===P.boardSize&&d.healthWithArmor>=P.minHealthWithArmor&&d.handBefore<=P.maxHandSnapshots&&d.handAfter<=P.maxHandSnapshots&&
    d.castCount===1&&d.projectedOffers.length>0&&d.projectedOffers.every(o=>o.route==="none")&&d.shopExactlyExpected&&!!d.chosenShopMatchId&&d.sideEffectFields.length===0&&
    t.actual.length===1&&t.actual[0].chosenId===d.chosenShopMatchId&&!!s&&s.handAfterActions<=P.maxHandSnapshots&&s.handEnd<=P.maxHandSnapshots&&
    !s.targetBought&&!s.targetOnBoard&&!s.targetInHand&&!s.targetInShopAtEnd;
}
function validate(games:Game[]){
  check(games.length===P.seeds,"game count");
  for(const [i,g] of games.entries()){
    check(g.seed===P.startSeed+i&&g.completed&&g.phases===g.parity&&g.phases<=2*P.maxRounds&&/^[0-9a-f]{64}$/.test(g.trajectorySha256),"complete parity");
    const seen=new Set<string>();
    for(const t of g.traces){
      const d=t.decision,key=d.seat+"/"+d.spellId;
      check(seats.includes(d.seat)&&!seen.has(key),"cast identity");seen.add(key);
      check(d.castCount===t.actual.length,"real pulse count");
      check(new Set(d.projectedOffers.map(o=>o.instanceId)).size===d.projectedOffers.length,"projection ids");
      if(t.actual[0]?.chosenId){
        const selected=d.projectedOffers.find(o=>o.instanceId===t.actual[0].chosenId);
        check(selected,"chosen was not in actual pre-cast visible options");
        const {definitionId,...pre}=selected;
        check(definitionId===t.actual[0].chosenDefinitionId&&digest(pre)===digest(t.actual[0].opportunity),"projected actual target/quote mismatch");
      }else check(d.projectedOffers.length===0,"target missing");
      if(d.chosenShopMatchId)check(d.castCount===1&&d.shopExactlyExpected&&d.chosenShopMatchId===t.actual[0].chosenId,"expected actual physical target");
    }
  }
}
function summarize(games:Game[]){
  const all=games.flatMap(g=>g.traces.map(t=>({...t,seed:g.seed})));
  const windows=(xs:typeof all)=>({casts:xs.length,seatRounds:new Set(xs.map(t=>[t.seed,t.decision.seat,t.decision.round].join("/"))).size,
    profiles:new Set(xs.map(t=>getAiStrategyProfile(t.decision.seat).id)).size,games:new Set(xs.map(t=>t.seed)).size});
  const stat=(xs:typeof all)=>{
    const withOffers=xs.filter(t=>t.decision.projectedOffers.length>0),none=withOffers.filter(t=>t.decision.projectedOffers.every(o=>o.route==="none")),
      noViable=withOffers.filter(t=>!t.decision.projectedOffers.some(viable)),noRouteNoSideEffect=none.filter(t=>t.decision.shopExactlyExpected&&t.decision.sideEffectFields.length===0&&t.decision.castCount===1),
      eligible=xs.filter(candidate);
    return {casts:xs.length,sourceCounts:Object.fromEntries(["parrot","same-turn-purchase","held-at-start","other"].map(k=>[k,xs.filter(t=>t.source===k).length])),
      noOffer:xs.length-withOffers.length,totalProjectedOffers:xs.reduce((n,t)=>n+t.decision.projectedOffers.length,0),
      allNoNativeRoute:windows(none),noCurrentlyAffordableSafeNativeRoute:windows(noViable),
      allNoRouteNoObservedDirectSideEffect:windows(noRouteNoSideEffect),
      sideEffects:Object.fromEntries([...new Set(xs.flatMap(t=>t.decision.sideEffectFields))].sort().map(k=>[k,xs.filter(t=>t.decision.sideEffectFields.includes(k)).length])),
      multiPulseCasts:xs.filter(t=>t.decision.castCount>1).length,exactExpectedShop:xs.filter(t=>t.decision.shopExactlyExpected).length,
      targetBought:xs.filter(t=>t.settlement?.targetBought).length,targetAtEnd:xs.filter(t=>t.settlement?.targetInShopAtEnd).length,
      candidateWindows:windows(eligible),candidateSourceCounts:Object.fromEntries(["parrot","same-turn-purchase","held-at-start","other"].map(k=>[k,eligible.filter(t=>t.source===k).length]))};
  };
  const late=all.filter(t=>t.decision.round>=P.minRound&&t.decision.tier>=P.minTier),total=stat(all),lateSummary=stat(late);
  return {protocol:P,policy:AI_POLICY_VERSION,pool:aiLateGamePoolIdentity("frostlamp",P.version),completed:games.length,
    phases:games.reduce((n,g)=>n+g.phases,0),parity:games.reduce((n,g)=>n+g.parity,0),lateSeats:games.reduce((n,g)=>n+g.lateSeats,0),
    actualNonHeldCastPulses:games.reduce((n,g)=>n+g.otherPulseCount,0),all:total,late:lateSummary,
    byProfile:Object.fromEntries(seats.map(seat=>[getAiStrategyProfile(seat).id,stat(late.filter(t=>t.decision.seat===seat))])),
    candidateEvidenceSufficient:lateSummary.candidateWindows.seatRounds>=P.minWindows&&lateSummary.candidateWindows.profiles>=P.minProfiles,
    promotion:false,scope:"Exact direct held cast, before RNG all currently visible projected golden outcomes. Full-board no-route/side-effect/hand-snapshot screening only. Generic spell counters may have future value, intermediate hand pressure and later shop consumption aren't excluded; no counterfactual, placement, or waste claim."};
}
const args=process.argv.slice(2);
if(args[0]==="--freeze")console.log(JSON.stringify({baseCommit:"d9d62ac45ce47bd5cdc6d1657a7c19508b7b6cc0",protocol:P,sources:sources(),
  hypothesis:"A direct held Golden Touch might be more useful deferred when every currently visible nongolden offer lacks a native direct conversion route even if gilded. Screen actual single pulses at R9+, tier4+, full board, health+armor>=12, hand snapshots<=8, all projected routes none (not merely unaffordable), exact expected realized shop and no observed immediate own direct side effect, then no actual purchase or direct retained hand/board and absent from shop at EOT. Stage only after >=12 distinct actual seat-rounds across 4+ profiles. Generic cast counters, possible future uses, intermediate hand capacity and later consumption remain caveats. No policy change or rank inference."},null,2));
else if(args[0]==="--verify"){
  const gz=readFileSync(args[1]),raw=gunzipSync(gz),report=JSON.parse(readFileSync(args[2],"utf8")),games=JSON.parse(raw.toString()) as Game[];
  validate(games);check(sha(gz)===report.gzipSha256&&sha(raw)===report.rawSha256,"archive hashes");
  check(digest(summarize(games))===digest(report.summary),"summary");console.log("verified without rerun");
}else{
  check(args.length===4,"protocol journal archive report");
  const protocol=readFileSync(args[0]),p=JSON.parse(protocol.toString());check(digest(p.protocol)===digest(P)&&digest(p.sources)===digest(sources()),"frozen protocol/source");
  assertAiBenchmarkSeedAccess({startSeed:P.startSeed,seeds:P.seeds});writeFileSync(args[1],"",{flag:"wx"});const games:Game[]=[];
  for(let seed=P.startSeed;seed<P.startSeed+P.seeds;seed++){
    let state=createAiLateGameBenchmarkGame("frostlamp",seed,P.version),phases=0,parity=0,lateSeats=0,otherPulseCount=0;
    const traces:Trace[]=[],grants=new Set<string>(),trajectory=createHash("sha256");
    while(state.phase!=="gameOver"&&state.round<=P.maxRounds){
      const flow:AiRecruitFlowRow[]=[],observation:AiGoldenTouchObservation[]=[],decisions:AiGoldenTouchTimingObservation[]=[];
      const next=advanceHeadlessGameWithRecruitFlowDiagnostics(state,r=>flow.push(r),false,false,r=>observation.push(r),r=>decisions.push(r));
      const hash=digest(next);check(hash===digest(advanceHeadlessGame(state)),"observer changed state");
      if(state.phase==="recruit")check(digest(flow.map(r=>r.seat).sort())===digest(state.players.filter(p=>p.alive).map(p=>p.id).sort()),"missing recruit seat");
      else check(flow.length===0,"wrong stage");
      lateSeats+=flow.filter(r=>seats.includes(r.seat)&&r.round>=P.minRound&&r.before.tier>=P.minTier).length;
      const pulses=observation.filter((o):o is Cast=>o.kind==="cast"&&seats.includes(o.seat));
      for(const g of observation)if(g.kind==="grant"&&g.result==="added"&&g.spellId)grants.add(g.seat+"/"+g.spellId);
      const held=decisions.filter(d=>seats.includes(d.seat));
      for(const d of held){
        const actual=pulses.filter(o=>o.seat===d.seat&&o.spellId===d.spellId);
        const f=flow.find(r=>r.seat===d.seat&&r.round===d.round),z=f?.goldenTouchZones;
        const target=d.castCount===1?actual[0]?.chosenId:null;
        const bought=!!f?.purchases.slice(0,actual[0]?.purchasesBefore??0).some(p=>p.kind==="tavernSpell"&&p.instanceId===d.spellId);
        const source=grants.has(d.seat+"/"+d.spellId)?"parrot":bought?"same-turn-purchase":state.players.find(p=>p.id===d.seat)?.hand.some(c=>c.instanceId===d.spellId)?"held-at-start":"other";
        const settlement=f&&z&&target?{handAfterActions:f.afterActions.handSize,handEnd:f.afterEndTurn.handSize,
          targetBought:f.purchases.slice(actual[0].purchasesBefore).some(p=>p.kind==="minion"&&p.instanceId===target),
          targetOnBoard:f.afterEndTurn.board.some(c=>c.instanceId===target),targetInHand:z.afterEndTurn.handIds.includes(target),
          targetInShopAtEnd:z.afterEndTurn.shopIds.includes(target),frozen:z.afterEndTurn.frozen}:null;
        traces.push({decision:d,actual,source,settlement});
      }
      otherPulseCount+=pulses.filter(o=>!held.some(d=>d.seat===o.seat&&d.spellId===o.spellId)).length;
      phases++;parity++;trajectory.update(hash);state=next;
    }
    const g={seed,phases,parity,completed:state.phase==="gameOver",lateSeats,trajectorySha256:trajectory.digest("hex"),traces,otherPulseCount};
    games.push(g);appendFileSync(args[1],JSON.stringify(g)+"\n");console.error(seed,phases,traces.length);
  }
  validate(games);const raw=Buffer.from(JSON.stringify(games)),gz=gzipSync(raw,{level:9});writeFileSync(args[2],gz);
  writeFileSync(args[3],JSON.stringify({protocolSha256:sha(protocol),sources:sources(),rawSha256:sha(raw),gzipSha256:sha(gz),summary:summarize(games)},null,2)+"\n");
}
