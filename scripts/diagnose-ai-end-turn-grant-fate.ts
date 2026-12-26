/** Offline identity join of actual end-turn grants and next owned recruit.
 * No policy override, future action features, combat probes, or replay of
 * spent seed ranges. Output is survivor-conditional descriptive evidence. */
import {createHash} from "node:crypto";
import {appendFileSync,readFileSync,writeFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {
  advanceHeadlessGame,advanceHeadlessGameWithEndTurnSourceDiagnostics,
  advanceHeadlessGameWithRecruitFlowDiagnostics,advanceHeadlessGameWithHandCapacityDiagnostics,
  type AiEndTurnSourceRow,type AiRecruitFlowRow,type AiHandCapacityRow,
} from "../lib/game/engine.ts";
import {S15_V136_ROSTER_VERSION} from "../lib/game/s15-rotation-v136.ts";
import {aiLateGamePoolIdentity,createAiLateGameBenchmarkGame} from "./benchmark-ai-late-game.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";

const P={id:"frostlamp-v136-end-turn-grant-fate-v1",startSeed:102480001,seeds:32,
  maxPhases:80,minRound:6,lateRound:9,minLateGold:3,minWindows:12,minProfiles:4,minGames:8,
  oosStartSeed:102490001,oosSeeds:200} as const;
const sha=(s:string|Buffer)=>createHash("sha256").update(s).digest("hex");
const hash=(x:unknown)=>sha(JSON.stringify(x));
type HandCard=AiEndTurnSourceRow["before"]["hand"][number];
type Row={
  seat:string;profile:string;round:number;
  end:AiEndTurnSourceRow;
  start:AiHandCapacityRow["before"];
  actions:NonNullable<AiHandCapacityRow["afterActions"]>;
  endHand:NonNullable<AiHandCapacityRow["afterEndTurn"]>;
  postCombatHand:AiHandCapacityRow["after"];
  stop:AiRecruitFlowRow["stop"];
  sales:AiRecruitFlowRow["sales"];
  casts:NonNullable<AiRecruitFlowRow["targetedBuffs"]>;
  afterActions:AiRecruitFlowRow["afterActions"]["board"];
  nextCombatIds:string[];
  healthAfterCombat:number;
  aliveAfterCombat:boolean;
  grants:AiHandCapacityRow["grants"];
};
type Game={seed:number;phases:number;trajectorySha256:string;rows:Row[]};
type Fate="removed-before-end"|"absent-before-next-recruit"|"targeted-cast"|"sold"
  |"same-id-next-combat"|"still-held-after-actions"|"left-hand-unattributed"|"terminal";
const keyed=(seat:string,round:number)=>seat+"/"+round;
const hasId=(items:readonly {id:string}[],id:string)=>items.some(c=>c.id===id);
const idsEqual=(a:readonly {id:string}[],b:readonly {id:string}[])=>JSON.stringify(a.map(c=>c.id))===JSON.stringify(b.map(c=>c.id));
function check(value:unknown,message:string):asserts value{if(!value)throw Error(message);}
function grantFate(grant:HandCard,row:Row,next:Row|undefined):Fate{
  if(!hasId(row.end.after.hand,grant.id))return "removed-before-end";
  if(!next)return "terminal";
  if(!hasId(next.start.hand,grant.id))return "absent-before-next-recruit";
  if(next.casts.some(c=>c.spellId===grant.id))return "targeted-cast";
  if(next.sales.some(c=>c.instanceId===grant.id))return "sold";
  if(next.nextCombatIds.includes(grant.id))return "same-id-next-combat";
  if(hasId(next.actions.hand,grant.id))return "still-held-after-actions";
  // Includes other casts, triples, magnetism, play then removal, etc.
  return "left-hand-unattributed";
}

function emptyBucket(){return {events:0,positiveStatEvents:0,positiveStats:0,positiveStatsToCurrentCombatIds:0,
  positiveStatsToNextCombatIds:0,positiveEventsWithNextRecruit:0,
  lateGrants:0,grants:0,fate:{} as Record<string,number>,kind:{} as Record<string,number>,
  blockedEndTurn:0,lateBlockedEndTurn:0,fullHandStops:0,fullHandGoldStops:0,strictLateWindows:0};}
type Bucket=ReturnType<typeof emptyBucket>;
function increment(b:Record<string,number>,key:string,amount=1){b[key]=(b[key]??0)+amount;}
export function summarizeGrantFate(games:readonly Game[]){
  const all=emptyBucket(),perProfile:Record<string,Bucket>={},perMechanic:Record<string,Bucket>={};
  const windows:Array<{seed:number;seat:string;round:number;profile:string;gold:number;held:Array<{id:string;definitionId:string;source:string;mechanic:string}>}>=[];
  let rows=0,phases=0,nextRows=0,lateRows=0;
  const seen=new Set<number>();
  for(const game of games){
    check(!seen.has(game.seed),"duplicate seed");seen.add(game.seed);phases+=game.phases;
    const byKey=new Map(game.rows.map(r=>[keyed(r.seat,r.round),r] as const));
    check(byKey.size===game.rows.length,"duplicate seat-turn");
    for(const r of game.rows){
      const next=byKey.get(keyed(r.seat,r.round+1));
      check(r.aliveAfterCombat||!next,"eliminated seat recruited again");
      if(r.round<P.minRound)continue;
      rows++;if(r.round>=P.lateRound)lateRows++;if(next)nextRows++;
      const prof=perProfile[r.profile]??=emptyBucket();
      const grantIds=new Set<string>();
      for(const e of r.end.events){
        if(e.kind!=="minion"&&!e.handAdded.length&&!e.retained.some(c=>c.delta>0))continue;
        const mk=[e.kind,e.definitionId,e.mechanic].join("/");
        const mechanic=perMechanic[mk]??=emptyBucket();
        const buckets=[all,prof,mechanic];
        const positive=e.retained.filter(c=>c.delta>0);
        for(const b of buckets){
          b.events++;
          if(positive.length)b.positiveStatEvents++;
          const sum=(xs:readonly typeof positive[number][])=>xs.reduce((n,c)=>n+c.delta,0);
          b.positiveStats+=sum(positive);
          b.positiveStatsToCurrentCombatIds+=sum(positive.filter(c=>r.nextCombatIds.includes(c.id)));
          if(next&&positive.length){
            b.positiveEventsWithNextRecruit++;
            b.positiveStatsToNextCombatIds+=sum(positive.filter(c=>next.nextCombatIds.includes(c.id)));
          }
        }
        for(const g of e.handAdded){
          check(!grantIds.has(g.id),"duplicate end-turn grant identity");grantIds.add(g.id);
          check(!hasId(r.end.before.hand,g.id),"grant already held before end turn");
          const fate=grantFate(g,r,next);
          for(const b of buckets){
            b.grants++;if(r.round>=P.lateRound)b.lateGrants++;
            increment(b.fate,fate);increment(b.kind,g.kind);
          }
        }
      }
      const blocked=r.grants.filter(g=>g.stage==="end-turn"&&g.result==="blocked").reduce((n,g)=>n+g.count,0);
      for(const b of [all,prof]){
        b.blockedEndTurn+=blocked;if(r.round>=P.lateRound)b.lateBlockedEndTurn+=blocked;
        if(r.stop.stopReason==="hand-full"){b.fullHandStops++;if(r.stop.gold>=P.minLateGold)b.fullHandGoldStops++;}
      }
      // Predeclared causal-research gate only: same actual generated minion
      // from the preceding EOT survives in a genuinely full hand at stop;
      // native current-state classifier says no scored replacement. This is
      // NOT proof that a sale, discard, or alternative action is legal/good.
      if(!next||next.round<P.lateRound||next.stop.stopReason!=="hand-full"||
        next.stop.gold<P.minLateGold||next.actions.hand.length!==10)continue;
      const held=r.end.events.flatMap(e=>e.handAdded.filter(g=>g.kind==="minion"&&
        hasId(r.end.after.hand,g.id)&&hasId(next.start.hand,g.id)&&
        next.actions.hand.some(h=>h.id===g.id&&h.state==="no-scored-replacement"))
        .map(g=>({id:g.id,definitionId:g.definitionId,source:e.definitionId,mechanic:e.mechanic})));
      if(held.length){
        windows.push({seed:game.seed,seat:r.seat,round:next.round,profile:r.profile,gold:next.stop.gold,held});
        all.strictLateWindows++;prof.strictLateWindows++;
      }
    }
  }
  const nProfiles=new Set(windows.map(r=>r.profile)).size,nGames=new Set(windows.map(r=>r.seed)).size;
  return {completed:games.length,phases,rows,lateRows,nextRows,all,perProfile,perMechanic,
    gate:{windows:windows.length,profiles:nProfiles,games:nGames,passed:windows.length>=P.minWindows&&nProfiles>=P.minProfiles&&nGames>=P.minGames},windows};
}
function observeGame(seed:number):Game{
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V136_ROSTER_VERSION),phases=0;
  const trajectory=createHash("sha256"),rows:Row[]=[];
  for(;state.phase!=="gameOver"&&phases<P.maxPhases;phases++){
    const end:AiEndTurnSourceRow[]=[],flows:AiRecruitFlowRow[]=[],hands:AiHandCapacityRow[]=[];
    const measured=advanceHeadlessGameWithEndTurnSourceDiagnostics(state,r=>end.push(r));
    const parity=hash(measured);
    check(parity===hash(advanceHeadlessGame(state)),"plain parity "+seed+"/"+phases);
    if(state.phase==="recruit"){
      check(parity===hash(advanceHeadlessGameWithRecruitFlowDiagnostics(state,r=>flows.push(r),false,true)),"flow parity");
      check(parity===hash(advanceHeadlessGameWithHandCapacityDiagnostics(state,r=>hands.push(r))),"capacity parity");
      const expected=state.players.filter(p=>p.alive&&!p.isHuman).map(p=>p.id).sort();
      for(const lane of [end,flows,hands])check(JSON.stringify(lane.map(r=>r.seat).sort())===JSON.stringify(expected),"seat coverage");
      for(const e of end.filter(r=>r.seat!=="player-0")){
        const f=flows.find(r=>r.seat===e.seat)!,h=hands.find(r=>r.seat===e.seat)!;
        const p=measured.players.find(p=>p.id===e.seat)!;
        check(h.afterActions&&h.afterEndTurn&&h.stop,"missing hand snapshots");
        check(h.round===e.round&&f.round===e.round&&f.profile===e.profile&&h.profile===e.profile&&h.phase==="recruit","cross-lane identity");
        check(idsEqual(e.before.hand,h.afterActions.hand)&&idsEqual(e.after.hand,h.afterEndTurn.hand),"cross-lane hand identity");
        check(JSON.stringify(f.stop)===JSON.stringify(h.stop),"cross-lane stop mismatch");
        const battle=measured.lastRoundBattles.find(b=>b.round===e.round&&(b.playerAId===e.seat||(!b.isGhost&&b.playerBId===e.seat)));
        check(battle&&battle.initialBoards[e.seat],"missing physical seat's battle");
        rows.push({seat:e.seat,profile:e.profile,round:e.round,end:e,start:h.before,actions:h.afterActions,endHand:h.afterEndTurn,
          postCombatHand:h.after,stop:f.stop,sales:f.sales,casts:f.targetedBuffs??[],afterActions:f.afterActions.board,
          nextCombatIds:battle.initialBoards[e.seat].map(c=>c.instanceId),healthAfterCombat:p.health+p.armor,aliveAfterCombat:p.alive,grants:h.grants});
      }
    }else check(end.length===0,"unexpected end-turn rows");
    trajectory.update(parity);state=measured;
  }
  check(state.phase==="gameOver","truncated seed "+seed);
  return {seed,phases,trajectorySha256:trajectory.digest("hex"),rows};
}
function main(){
  const read=(k:string)=>{const index=process.argv.indexOf(k);check(index>=0&&!!process.argv[index+1],"missing "+k);return process.argv[index+1];};
  if(process.argv.includes("--verify")){
    const raw=gunzipSync(readFileSync(read("--archive")));
    check(sha(raw)===read("--sha256"),"raw archive hash mismatch");
    const entries=raw.toString().trimEnd().split("\n").map(l=>JSON.parse(l));
    const report=entries.pop();
    check(entries.length===P.seeds&&entries.every((e,i)=>e.kind==="complete"&&e.game.seed===P.startSeed+i),"archive seed schedule");
    check(report?.kind==="summary"&&report.protocol.id===P.id&&hash(report.summary)===hash(summarizeGrantFate(entries.map(e=>e.game))),"summary mismatch");
    console.log(JSON.stringify(report.summary.gate));return;
  }
  assertAiBenchmarkSeedAccess(P);
  const path=read("--journal");
  writeFileSync(path,"",{flag:"wx"});
  const games:Game[]=[];
  for(let s=P.startSeed;s<P.startSeed+P.seeds;s++){
    const game=observeGame(s);games.push(game);
    appendFileSync(path,JSON.stringify({kind:"complete",game})+"\n");
    console.error("complete",s,game.phases,game.rows.length);
  }
  const report={kind:"summary",protocol:P,rules:aiLateGamePoolIdentity("frostlamp",S15_V136_ROSTER_VERSION),
    source:Object.fromEntries(["../lib/game/engine.ts","./diagnose-ai-end-turn-grant-fate.ts"].map(f=>[f,sha(readFileSync(new URL(f,import.meta.url)))])),
    scope:"Actual EOT physical-ID join through next own recruit and next initial combat board; positive delta totals only establish presence of the recipient ID, not retention of those particular stats. Targeted cast and sale are explicit receipts; other disappearance is unresolved, not waste. Strict windows are opportunity diagnostics only, never legal or causal proof. No candidate or promotion.",
    summary:summarizeGrantFate(games)};
  appendFileSync(path,JSON.stringify(report)+"\n");writeFileSync(read("--summary"),JSON.stringify(report,null,2)+"\n");
}
if(import.meta.url===pathToFileURL(process.argv[1]??"").href)main();
