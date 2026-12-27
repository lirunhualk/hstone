/** Fresh natural v160 own-board destroy/buy/play counterfactual, offline only. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {gzipSync,gunzipSync} from "node:zlib";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics,type AiRecruitFlowRow} from "../lib/game/engine.ts";
import {LIVE_ROSTER_VERSION} from "../lib/game/content.ts";
import {AI_POLICY_VERSION} from "../lib/game/ai.ts";
import {S15_GRAVEYARD_SKULKER_ID} from "../lib/game/s15-rotation-v142.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
import {aiLateGamePoolIdentity,createAiLateGameBenchmarkGame} from "./benchmark-ai-late-game.ts";
const P={startSeed:103040001,seeds:32,maxPhases:80,minStrictSeatRounds:8,minStrictProfiles:4,rosterVersion:"battlegrounds-36.0.3-247416-s15-mix-v160"} as const;
const sha=(v:Buffer|string)=>createHash("sha256").update(v).digest("hex");
const digest=(v:unknown)=>sha(JSON.stringify(v));
function check(v:unknown,why:string):asserts v{if(!v)throw Error(why);}
const paths=["lib/game/engine.ts","lib/game/content.ts","lib/game/ai.ts","scripts/diagnose-ai-skulker-bundle.ts","scripts/ai-seed-ledger.ts"];
const files=()=>Object.fromEntries(paths.map(p=>[p,sha(readFileSync(p))]));
type Row=Pick<AiRecruitFlowRow,"seat"|"profile"|"round"|"afterActions"|"afterEndTurn"|"skulkerSettlementWindows"|"activations">;
type Game={seed:number;tribes:string[];phases:number;parity:number;complete:boolean;formalTurns:number;lateTurns:number;rows:Row[];trajectorySha256:string};
function summarize(games:Game[]){
  check(games.length===P.seeds,"complete batch");
  const outcomeCounts:Record<string,number>={},saleCounts:Record<string,number>={},seen=new Set<string>();
  let combos=0,baseUnlocks=0,played=0,physicalSettled=0,deterministic=0,actualCasts=0;
  const strict:{seed:number;seat:string;profile:string;round:number;sourceId:string;targetId:string;offerId:string;definitionId:string;attackDelta:number;healthDelta:number;gold:number}[]=[];
  for(const [i,g] of games.entries()){
    check(g.seed===P.startSeed+i&&g.complete&&g.phases===g.parity&&g.phases<=P.maxPhases&&/^[a-f0-9]{64}$/.test(g.trajectorySha256),"trajectory");
    for(const r of g.rows){
      check(r.seat!=="player-0","formal only");
      actualCasts+=(r.activations??[]).filter(a=>a.sourceDefinitionId===S15_GRAVEYARD_SKULKER_ID).length;
      for(const w of r.skulkerSettlementWindows??[]){
        if(w.settlement?.newlyAffordableOfferIds.length)baseUnlocks++;
        for(const b of w.bundleProbes??[]){
          check(w.settlement&&w.nativeValue<=0&&w.beforeBoardSize===7&&r.round>=9&&r.afterActions.tier>=4&&r.afterActions.health+r.afterActions.armor>=15&&
            r.afterActions.board.some(c=>c.instanceId===w.sourceId&&c.definitionId===S15_GRAVEYARD_SKULKER_ID)&&r.afterActions.board.some(c=>c.instanceId===w.targetId)&&
            w.settlement.newlyAffordableOfferIds.includes(b.offerId)&&b.initialGold===r.afterActions.gold&&b.initialCost>b.initialGold&&b.purchaseCost<=b.postDestroyGold,"physical initial quote");
          const key=[g.seed,r.seat,r.round,w.sourceId,w.targetId,b.offerId].join("/");
          check(!seen.has(key),"duplicate");seen.add(key);combos++;
          outcomeCounts[b.outcome]=(outcomeCounts[b.outcome]??0)+1;saleCounts[b.saleAlternative]=(saleCounts[b.saleAlternative]??0)+1;
          if(b.outcome!=="played"){check(!b.final,"unsettled final");continue;}
          const f=b.final;check(f,"missing final");played++;
          if(f.physicalOfferOnBoard)physicalSettled++;
          if(f.rngUnchanged)deterministic++;
          // True current displayed offer, destroyed source, bought/played the
          // same physical card, deterministic and no opportunity to buy it
          // through an ordinary same-target sale. Other sales/refreshes are
          // not enumerated, so this is not a globally dominant policy.
          if(b.saleAlternative==="same-offer-unaffordable"&&f.physicalOfferOnBoard&&f.boardSize===7&&f.sourceRetained&&
            f.heroSafe&&f.rngUnchanged&&!f.pendingInteraction&&!f.keywordLoss&&!f.otherBodyLost&&!f.handLost&&f.gold>=0&&
            f.attackDelta>=0&&f.healthDelta>=0&&f.attackDelta+f.healthDelta>=4&&r.afterEndTurn.board.some(c=>c.instanceId===w.sourceId)){
            strict.push({seed:g.seed,seat:r.seat,profile:r.profile,round:r.round,sourceId:w.sourceId,targetId:w.targetId,
              offerId:b.offerId,definitionId:b.offerDefinitionId,attackDelta:f.attackDelta,healthDelta:f.healthDelta,gold:f.gold});
          }
        }
      }
    }
  }
  const seats=new Set(strict.map(r=>[r.seed,r.seat,r.round].join("/"))),profiles=new Set(strict.map(r=>r.profile));
  return {policy:AI_POLICY_VERSION,protocol:P,pool:aiLateGamePoolIdentity("frostlamp",P.rosterVersion),games:games.length,
    undeadGames:games.filter(g=>g.tribes.includes("undead")).length,phases:games.reduce((n,g)=>n+g.phases,0),parity:games.reduce((n,g)=>n+g.parity,0),
    formalTurns:games.reduce((n,g)=>n+g.formalTurns,0),lateTurns:games.reduce((n,g)=>n+g.lateTurns,0),
    actualCasts,baseUnlocks,combos,outcomeCounts,saleCounts,played,physicalSettled,deterministic,strictTargets:strict.length,strictSeatRounds:seats.size,
    strictGames:new Set(strict.map(r=>r.seed)).size,strictProfiles:[...profiles].sort(),
    candidateEvidenceSufficient:seats.size>=P.minStrictSeatRounds&&profiles.size>=P.minStrictProfiles,promotion:false,strict};
}
const a=process.argv.slice(2);
if(a[0]==="--freeze")console.log(JSON.stringify({baseCommit:"3611507bbf3e3d4650804020e64d664c8c74aeed",protocol:P,files:files(),
  pool:aiLateGamePoolIdentity("frostlamp",P.rosterVersion),hypothesis:"R167 found 29 price unlock windows but zero direct strict gains. Fresh sample tests actual deterministic destroy -> same physical offer buy -> play, compared to ordinary same-target sale affordability; strict full-board immediate stats +4, distinct 8 seat-rounds and 4 profiles. No promotion or strength estimate."},null,2));
else if(a[0]==="--verify"){
  const gz=readFileSync(a[1]),raw=gunzipSync(gz),r=JSON.parse(readFileSync(a[2],"utf8"));check(sha(gz)===r.gzipSha256&&sha(raw)===r.rawSha256,"archive");
  const games=raw.toString().trim().split("\n").map(l=>JSON.parse(l) as Game);check(digest(summarize(games))===digest(r.summary),"summary");console.log("verified without rerun");
}else{
  check(a.length===4,"protocol journal archive result");
  const proto=JSON.parse(readFileSync(a[0],"utf8"));check(String(LIVE_ROSTER_VERSION)===P.rosterVersion&&digest(proto.protocol)===digest(P)&&digest(proto.files)===digest(files())&&digest(proto.pool)===digest(aiLateGamePoolIdentity("frostlamp",P.rosterVersion)),"frozen drift");
  assertAiBenchmarkSeedAccess({startSeed:P.startSeed,seeds:P.seeds});
  writeFileSync(a[1],"",{flag:"wx"});const games:Game[]=[];
  for(let seed=P.startSeed;seed<P.startSeed+P.seeds;seed++){
    let state=createAiLateGameBenchmarkGame("frostlamp",seed,P.rosterVersion),phases=0,formalTurns=0,lateTurns=0;
    const tribes=[...state.activeTribes],rows:Row[]=[],trajectory=createHash("sha256").update(digest(state));
    while(state.phase!=="gameOver"&&phases<P.maxPhases){
      const flow:AiRecruitFlowRow[]=[];
      const next=advanceHeadlessGameWithRecruitFlowDiagnostics(state,r=>flow.push(r),false,false,undefined,undefined,undefined,undefined,undefined,false,undefined,false,undefined,undefined,false,false,false,false,true);
      const hash=digest(next);check(hash===digest(advanceHeadlessGame(state)),"observer parity "+seed+"/"+phases);
      const expected=state.phase==="recruit"?state.players.filter(p=>p.alive).map(p=>p.id).sort():[];
      check(digest(flow.map(r=>r.seat).sort())===digest(expected),"all living seats");
      for(const r of flow.filter(r=>r.seat!=="player-0")){
        formalTurns++;if(r.round>=9&&r.afterActions.tier>=4)lateTurns++;
        check(r.skulkerSettlementWindows!==undefined,"missing observation");
        if(r.skulkerSettlementWindows.some(w=>w.bundleProbes?.length||w.settlement?.newlyAffordableOfferIds.length)||r.activations?.some(c=>c.sourceDefinitionId===S15_GRAVEYARD_SKULKER_ID))
          rows.push({seat:r.seat,profile:r.profile,round:r.round,afterActions:r.afterActions,afterEndTurn:r.afterEndTurn,skulkerSettlementWindows:r.skulkerSettlementWindows,activations:r.activations});
      }
      trajectory.update(hash);state=next;phases++;
    }
    check(state.phase==="gameOver","truncated "+seed);
    const row:Game={seed,tribes,phases,parity:phases,complete:true,formalTurns,lateTurns,rows,trajectorySha256:trajectory.digest("hex")};games.push(row);
    appendFileSync(a[1],JSON.stringify(row)+"\n");console.error("complete",seed,phases,rows.length);
  }
  const raw=readFileSync(a[1]),gz=gzipSync(raw);writeFileSync(a[2],gz);
  writeFileSync(a[3],JSON.stringify({summary:summarize(games),rawSha256:sha(raw),gzipSha256:sha(gz)},null,2)+"\n");
}
