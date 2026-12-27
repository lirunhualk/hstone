/** Fresh natural v160 end-action counterfactual of one legal recruit destruction. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {gzipSync,gunzipSync} from "node:zlib";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics,type AiRecruitFlowRow} from "../lib/game/engine.ts";
import {LIVE_ROSTER_VERSION} from "../lib/game/content.ts";
import {S15_GRAVEYARD_SKULKER_ID} from "../lib/game/s15-rotation-v142.ts";
import {AI_POLICY_VERSION} from "../lib/game/ai.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
import {aiLateGamePoolIdentity,createAiLateGameBenchmarkGame} from "./benchmark-ai-late-game.ts";
const P={startSeed:103030001,seeds:32,maxPhases:80,lateRound:9,lateTier:4,minHealthArmor:15,minStrictSeatRounds:8,minStrictProfiles:4,rosterVersion:"battlegrounds-36.0.3-247416-s15-mix-v160"} as const;
const sha=(v:Buffer|string)=>createHash("sha256").update(v).digest("hex");
const digest=(v:unknown)=>sha(JSON.stringify(v));
function check(v:unknown,why:string):asserts v{if(!v)throw Error(why);}
const paths=["lib/game/engine.ts","lib/game/content.ts","lib/game/ai.ts","scripts/diagnose-ai-skulker-settlement.ts","scripts/ai-seed-ledger.ts"];
const files=()=>Object.fromEntries(paths.map(p=>[p,sha(readFileSync(p))]));
type Row=Pick<AiRecruitFlowRow,"round"|"seat"|"profile"|"afterActions"|"afterEndTurn"|"activations"|"skulkerSettlementWindows">;
type Game={seed:number;tribes:string[];phases:number;parity:number;complete:boolean;formalTurns:number;lateTurns:number;rows:Row[];trajectorySha256:string};
function summarize(games:Game[]){
  check(games.length===P.seeds,"complete batch");
  const protectedReasons:Record<string,number>={},targets:Record<string,number>={};
  let windows=0,probes=0,deterministic=0,boardLoss=0,statLoss=0,keywordLoss=0,preexistingPositive=0,actualCasts=0,unlockedShop=0;
  const strict:{seed:number;seat:string;round:number;profile:string;sourceId:string;targetId:string;targetDefinitionId:string;goldDelta:number;attackDelta:number;healthDelta:number}[]=[];
  const seenSeats=new Set<string>(),seenGames=new Set<number>(),seenProfiles=new Set<string>();
  for(const [i,g] of games.entries()){
    check(g.seed===P.startSeed+i&&g.complete&&g.phases===g.parity&&g.phases<=P.maxPhases&&/^[a-f0-9]{64}$/.test(g.trajectorySha256),"trajectory");
    for(const r of g.rows){
      check(r.seat!=="player-0","formal only");
      actualCasts+=(r.activations??[]).filter(a=>a.sourceDefinitionId===S15_GRAVEYARD_SKULKER_ID).length;
      const seen=new Set<string>();
      for(const w of r.skulkerSettlementWindows??[]){
        const id=w.sourceId+"/"+w.targetId;
        check(!seen.has(id)&&r.round>=P.lateRound&&r.afterActions.tier>=P.lateTier&&r.afterActions.health+r.afterActions.armor>=P.minHealthArmor&&
          r.afterActions.board.some(c=>c.instanceId===w.sourceId&&c.definitionId===S15_GRAVEYARD_SKULKER_ID)&&r.afterActions.board.some(c=>c.instanceId===w.targetId&&c.definitionId===w.targetDefinitionId)&&w.sourceId!==w.targetId&&w.beforeBoardSize===r.afterActions.board.length,"actual legal physical identities");
        seen.add(id);windows++;targets[w.targetDefinitionId]=(targets[w.targetDefinitionId]??0)+1;
        seenSeats.add([g.seed,r.seat,r.round].join("/"));seenGames.add(g.seed);seenProfiles.add(r.profile);
        if(w.nativeValue>0)preexistingPositive++;
        if(w.protectedReason){protectedReasons[w.protectedReason]=(protectedReasons[w.protectedReason]??0)+1;check(!w.settlement,"protected probe");continue;}
        const c=w.settlement;check(c&&w.afterBoardSize!==null,"probe missing");probes++;
        if(c.rngUnchanged)deterministic++;
        if(w.afterBoardSize<w.beforeBoardSize)boardLoss++;
        if(c.attackDelta<0||c.healthDelta<0)statLoss++;
        if(c.keywordLoss)keywordLoss++;
        if(c.newlyAffordableOfferIds.length)unlockedShop++;
        // The gained Gold is not counted as combat value. A prospective
        // narrow candidate needs equal/greater board capacity, preserved
        // physical other bodies and aggregate keywords, no health/hand cost,
        // no sampled RNG, and immediate permanent attack/health gain.
        if(w.nativeValue<=0&&w.beforeBoardSize===7&&w.afterBoardSize>=w.beforeBoardSize&&
          c.rngUnchanged&&!c.pendingInteraction&&c.sourceRetained&&c.heroSafe&&!c.keywordLoss&&!c.otherBodyLost&&!c.handLost&&
          c.goldDelta===(w.sourceGolden?4:2)&&c.attackDelta>=0&&c.healthDelta>=0&&c.attackDelta+c.healthDelta>=2&&
          r.afterEndTurn.board.some(b=>b.instanceId===w.sourceId)){
          strict.push({seed:g.seed,seat:r.seat,round:r.round,profile:r.profile,sourceId:w.sourceId,targetId:w.targetId,targetDefinitionId:w.targetDefinitionId,goldDelta:c.goldDelta,attackDelta:c.attackDelta,healthDelta:c.healthDelta});
        }
      }
    }
  }
  const strictSeats=new Set(strict.map(r=>[r.seed,r.seat,r.round].join("/"))),strictProfiles=new Set(strict.map(r=>r.profile));
  return {policy:AI_POLICY_VERSION,protocol:P,pool:aiLateGamePoolIdentity("frostlamp",P.rosterVersion),games:games.length,
    undeadGames:games.filter(g=>g.tribes.includes("undead")).length,phases:games.reduce((n,g)=>n+g.phases,0),parity:games.reduce((n,g)=>n+g.parity,0),
    formalTurns:games.reduce((n,g)=>n+g.formalTurns,0),lateTurns:games.reduce((n,g)=>n+g.lateTurns,0),
    actualCasts,windows,windowSeatRounds:seenSeats.size,windowGames:seenGames.size,windowProfiles:[...seenProfiles].sort(),targets,protectedReasons,
    probes,deterministic,boardLoss,statLoss,keywordLoss,preexistingPositive,unlockedShop,
    strictTargets:strict.length,strictSeatRounds:strictSeats.size,strictProfiles:[...strictProfiles].sort(),
    candidateEvidenceSufficient:strictSeats.size>=P.minStrictSeatRounds&&strictProfiles.size>=P.minStrictProfiles,promotion:false,strict};
}
const a=process.argv.slice(2);
if(a[0]==="--freeze"){
  console.log(JSON.stringify({baseCommit:"19dea308d123f54ba28c94d628a8d7468134fcd6",protocol:P,files:files(),
    pool:aiLateGamePoolIdentity("frostlamp",P.rosterVersion),
    hypothesis:"Actual R9+ end-of-action legal Skulker offers with native nonpositive target value may have deterministic immediate net combat growth. Require >=8 distinct strict seat-rounds and >=4 profiles to develop a candidate. No claim of strength, no sampled random benefits or future shop spend."},null,2));
}else if(a[0]==="--verify"){
  const gz=readFileSync(a[1]),raw=gunzipSync(gz),r=JSON.parse(readFileSync(a[2],"utf8"));
  check(sha(gz)===r.gzipSha256&&sha(raw)===r.rawSha256,"archive");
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
      const next=advanceHeadlessGameWithRecruitFlowDiagnostics(state,r=>flow.push(r),false,false,undefined,undefined,undefined,undefined,undefined,false,undefined,false,undefined,undefined,false,false,false,true);
      const hash=digest(next);check(hash===digest(advanceHeadlessGame(state)),"observer parity "+seed+"/"+phases);
      const expected=state.phase==="recruit"?state.players.filter(p=>p.alive).map(p=>p.id).sort():[];
      check(digest(flow.map(r=>r.seat).sort())===digest(expected),"all living seats");
      for(const r of flow.filter(r=>r.seat!=="player-0")){
        formalTurns++;if(r.round>=P.lateRound&&r.afterActions.tier>=P.lateTier)lateTurns++;
        check(r.skulkerSettlementWindows!==undefined,"missing observation");
        if(r.skulkerSettlementWindows.length||r.activations?.some(c=>c.sourceDefinitionId===S15_GRAVEYARD_SKULKER_ID))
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
