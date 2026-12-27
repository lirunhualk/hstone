/** Audit the actual end-of-recruit unused skills, not simulated alternate actions. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {gzipSync,gunzipSync} from "node:zlib";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics,type AiRecruitFlowRow} from "../lib/game/engine.ts";
import {LIVE_ROSTER_VERSION} from "../lib/game/content.ts";
import {AI_POLICY_VERSION} from "../lib/game/ai.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
import {aiLateGamePoolIdentity,createAiLateGameBenchmarkGame} from "./benchmark-ai-late-game.ts";
const P={startSeed:103020001,seeds:48,maxPhases:80,lateRound:9,lateTier:4,minStrictSeatRounds:12,minStrictProfiles:4,rosterVersion:"battlegrounds-36.0.3-247416-s15-mix-v160"} as const;
const sha=(v:Buffer|string)=>createHash("sha256").update(v).digest("hex");
const digest=(v:unknown)=>sha(JSON.stringify(v));
function check(v:unknown,why:string):asserts v{if(!v)throw Error(why);}
const paths=["lib/game/engine.ts","lib/game/content.ts","lib/game/ai.ts","scripts/diagnose-ai-end-activation-window.ts","scripts/ai-seed-ledger.ts"];
const files=()=>Object.fromEntries(paths.map(p=>[p,sha(readFileSync(p))]));
type Row=Pick<AiRecruitFlowRow,"seat"|"profile"|"round"|"afterActions"|"afterEndTurn"|"endActivationWindows"|"activations"|"stop"|"visible">;
type Game={seed:number;tribes:string[];phases:number;parity:number;complete:boolean;formalTurns:number;lateTurns:number;rows:Row[];trajectorySha256:string};
function summarize(games:Game[]){
  check(games.length===P.seeds,"complete batch");
  const byAbility:Record<string,{sourceWindows:number;readyAffordable:number;lateReadyAffordable:number;nativePaidPlans:number;strictLatePlans:number}>= {};
  const lateStrict:{seed:number;seat:string;round:number;profile:string;ability:string;sourceId:string;cost:number;gold:number;score:number;stopReason:string;targetId:string|null}[]=[];
  const counts=(kind:string)=>byAbility[kind]??={sourceWindows:0,readyAffordable:0,lateReadyAffordable:0,nativePaidPlans:0,strictLatePlans:0};
  const castByDefinition:Record<string,number>={};
  for(const [i,g] of games.entries()){
    check(g.seed===P.startSeed+i&&g.complete&&g.phases===g.parity&&g.phases<=P.maxPhases&&/^[a-f0-9]{64}$/.test(g.trajectorySha256),"trajectory");
    for(const r of g.rows){
      check(r.seat!=="player-0","formal seven only");
      const late=r.round>=P.lateRound&&r.afterActions.tier>=P.lateTier;
      for(const cast of r.activations??[])castByDefinition[cast.sourceDefinitionId]=(castByDefinition[cast.sourceDefinitionId]??0)+1;
      const seen=new Set<string>();
      for(const w of r.endActivationWindows??[]){
        check(!seen.has(w.sourceId)&&r.afterActions.board.some(c=>c.instanceId===w.sourceId&&c.definitionId===w.definitionId),"physical board identity");
        seen.add(w.sourceId);check(w.affordable===(r.afterActions.gold>=w.cost)&&!(w.usable&&w.usedThisTurn),"quote");
        const c=counts(w.ability);c.sourceWindows++;
        if(w.usable&&w.affordable){c.readyAffordable++;if(late)c.lateReadyAffordable++;}
        if(w.nativePlan){
          check(w.usable&&w.affordable&&w.nativePlan.score>0&&(w.targetIds===null?w.nativePlan.targetId===null:w.nativePlan.targetId!==null&&w.targetIds.includes(w.nativePlan.targetId)),"plan must match quote");
          if(w.cost>0)c.nativePaidPlans++;
          // Conservative screen: actual native positive score, paid (otherwise special
          // skills use another planner), healthy enough, full stable board, no legal
          // visible certified buy or affordable spell, no upgrade, no action cap.
          if(late&&w.cost>0&&r.afterActions.health+r.afterActions.armor>=15&&r.afterActions.board.length===7&&
            r.visible.certifiedMinions===0&&r.visible.goldSpells===0&&!r.visible.upgradeGoldAndTier&&r.stop.stopReason!=="action-limit"&&
            r.afterEndTurn.board.some(b=>b.instanceId===w.sourceId)){
            c.strictLatePlans++;lateStrict.push({seed:g.seed,seat:r.seat,profile:r.profile,round:r.round,ability:w.ability,sourceId:w.sourceId,
              cost:w.cost,gold:r.afterActions.gold,score:w.nativePlan.score,stopReason:r.stop.stopReason,targetId:w.nativePlan.targetId});
          }
        }
      }
    }
  }
  const seats=new Set(lateStrict.map(r=>[r.seed,r.seat,r.round].join("/"))),profiles=new Set(lateStrict.map(r=>r.profile));
  return {policy:AI_POLICY_VERSION,protocol:P,pool:aiLateGamePoolIdentity("frostlamp",P.rosterVersion),games:games.length,
    phases:games.reduce((n,g)=>n+g.phases,0),parity:games.reduce((n,g)=>n+g.parity,0),formalTurns:games.reduce((n,g)=>n+g.formalTurns,0),lateTurns:games.reduce((n,g)=>n+g.lateTurns,0),
    byAbility,castByDefinition,strictLatePlans:lateStrict.length,strictSeatRounds:seats.size,strictGames:new Set(lateStrict.map(r=>r.seed)).size,strictProfiles:[...profiles].sort(),
    candidateEvidenceSufficient:seats.size>=P.minStrictSeatRounds&&profiles.size>=P.minStrictProfiles,promotion:false,lateStrict};
}
const a=process.argv.slice(2);
if(a[0]==="--freeze")console.log(JSON.stringify({baseCommit:"6d3cb89a0c0621cda02326db04d21120feb4c30a",protocol:P,files:files(),pool:aiLateGamePoolIdentity("frostlamp",P.rosterVersion),
  hypothesis:"At actual final actions before settlement, a positive existing paid native activation may remain affordable. At least 12 distinct strict late seat-rounds across 4 profiles are needed before considering a final-action policy candidate. No strength comparison or promotion."},null,2));
else if(a[0]==="--verify"){
  const gz=readFileSync(a[1]),raw=gunzipSync(gz),r=JSON.parse(readFileSync(a[2],"utf8"));check(sha(gz)===r.gzipSha256&&sha(raw)===r.rawSha256,"archive");
  const games=raw.toString().trim().split("\n").map(l=>JSON.parse(l) as Game);check(digest(summarize(games))===digest(r.summary),"summary");console.log("verified without rerun");
}else{
  check(a.length===4,"protocol journal archive result");
  const protocol=JSON.parse(readFileSync(a[0],"utf8"));check(String(LIVE_ROSTER_VERSION)===P.rosterVersion&&digest(protocol.protocol)===digest(P)&&digest(protocol.files)===digest(files())&&digest(protocol.pool)===digest(aiLateGamePoolIdentity("frostlamp",P.rosterVersion)),"frozen drift");
  assertAiBenchmarkSeedAccess({startSeed:P.startSeed,seeds:P.seeds});writeFileSync(a[1],"",{flag:"wx"});const games:Game[]=[];
  for(let seed=P.startSeed;seed<P.startSeed+P.seeds;seed++){
    let state=createAiLateGameBenchmarkGame("frostlamp",seed,P.rosterVersion),phases=0,formalTurns=0,lateTurns=0;
    const tribes=[...state.activeTribes],rows:Row[]=[],trajectory=createHash("sha256").update(digest(state));
    while(state.phase!=="gameOver"&&phases<P.maxPhases){
      const flow:AiRecruitFlowRow[]=[];
      const next=advanceHeadlessGameWithRecruitFlowDiagnostics(state,r=>flow.push(r),false,false,undefined,undefined,undefined,undefined,undefined,false,undefined,false,undefined,undefined,false,false,true);
      const hash=digest(next);check(hash===digest(advanceHeadlessGame(state)),"observer parity "+seed+"/"+phases);
      const expected=state.phase==="recruit"?state.players.filter(p=>p.alive).map(p=>p.id).sort():[];
      check(digest(flow.map(r=>r.seat).sort())===digest(expected),"all living seats");
      for(const r of flow.filter(r=>r.seat!=="player-0")){
        formalTurns++;if(r.round>=P.lateRound&&r.afterActions.tier>=P.lateTier)lateTurns++;
        check(r.endActivationWindows!==undefined,"missing quotes");
        if(r.endActivationWindows.length||r.activations?.length)rows.push({seat:r.seat,profile:r.profile,round:r.round,afterActions:r.afterActions,afterEndTurn:r.afterEndTurn,endActivationWindows:r.endActivationWindows,activations:r.activations,stop:r.stop,visible:r.visible});
      }
      trajectory.update(hash);state=next;phases++;
    }
    check(state.phase==="gameOver","truncated "+seed);
    const row:Game={seed,tribes,phases,parity:phases,complete:true,formalTurns,lateTurns,rows,trajectorySha256:trajectory.digest("hex")};games.push(row);appendFileSync(a[1],JSON.stringify(row)+"\n");console.error("complete",seed,phases,rows.length);
  }
  const raw=readFileSync(a[1]),gz=gzipSync(raw);writeFileSync(a[2],gz);writeFileSync(a[3],JSON.stringify({summary:summarize(games),rawSha256:sha(raw),gzipSha256:sha(gz)},null,2)+"\n");
}
