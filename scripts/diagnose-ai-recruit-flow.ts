/** Actual recruit/next-combat flow diagnostic; no intervention or promotion.
 * Entire locked initialization envelope retired after execution. */
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {LIVE_ROSTER_VERSION} from "../lib/game/content.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics,type AiRecruitFlowRow,type AiRecruitFlowSnapshot} from "../lib/game/engine.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {verifyBalancedSeedManifest} from "./verify-balanced-seed-manifest.ts";
const read=(key:string)=>{const i=process.argv.indexOf(key);if(i<0||i===process.argv.length-1)throw Error("required "+key);return process.argv[i+1];};
const hash=(s:string|Buffer)=>createHash("sha256").update(s).digest("hex");
const verified=verifyBalancedSeedManifest(readFileSync(read("--seed-manifest"),"utf8"),read("--manifest-sha256"),LIVE_ROSTER_VERSION);
const stats=(snapshot:AiRecruitFlowSnapshot)=>snapshot.board.reduce((sum,c)=>sum+c.stats,0);
function compact(snapshot:AiRecruitFlowSnapshot){
  return {g:snapshot.gold,spent:snapshot.goldSpent,t:snapshot.tier,hp:snapshot.health+snapshot.armor,
    size:snapshot.board.length,stats:stats(snapshot),engines:snapshot.board.filter(c=>c.recurring).length,hand:snapshot.handSize};
}
function identityDelta(row:AiRecruitFlowRow){
  const a=new Map(row.before.board.map(c=>[c.instanceId,c])),b=new Map(row.afterEndTurn.board.map(c=>[c.instanceId,c]));
  const kept=row.afterEndTurn.board.filter(c=>a.has(c.instanceId));
  const added=row.afterEndTurn.board.filter(c=>!a.has(c.instanceId));
  const removed=row.before.board.filter(c=>!b.has(c.instanceId));
  const retainedDelta=kept.reduce((sum,c)=>sum+c.stats-a.get(c.instanceId)!.stats,0);
  const addedStats=added.reduce((sum,c)=>sum+c.stats,0),removedStats=removed.reduce((sum,c)=>sum+c.stats,0);
  if(stats(row.afterEndTurn)-stats(row.before)!==retainedDelta+addedStats-removedStats)throw Error("identity decomposition failed");
  return {retainedDelta,addedStats,removedStats,retained:kept.length,added:added.length,removed:removed.length,
    recurringRemoved:removed.filter(c=>c.recurring).length,recurringAdded:added.filter(c=>c.recurring).length};
}
function compactRow(seed:number,row:AiRecruitFlowRow,battle:import("../lib/game/types.ts").BattleSummary){
  const before=compact(row.before),actions=compact(row.afterActions),end=compact(row.afterEndTurn);
  const knownSpend=Object.values(row.goldSpend).reduce((a,b)=>a+b,0);
  const netSpend=end.spent-before.spent;
  const isA=battle.playerAId===row.seat;
  const outcome=battle.winnerId===null?"tie":battle.winnerId===row.seat?"win":"loss";
  const damage=isA?battle.damageToPlayerA:battle.damageToPlayerB;
  return {seed,seat:row.seat,profile:row.profile,round:row.round,before,actions,end,identity:identityDelta(row),
    spend:row.goldSpend,unclassifiedNetSpend:netSpend-knownSpend,impliedNonSpendGoldDelta:end.g-before.g+netSpend,
    purchases:row.purchases.map(p=>[p.kind,p.definitionId,p.instanceId,p.currency,p.cost]),
    sales:row.sales.map(s=>[s.definitionId,s.instanceId,s.stats,s.recurring,s.refund]),
    refreshes:row.refreshes.map(r=>[r.currency,r.cost]),stop:row.stop.stopReason,visible:row.visible,
    battle:{outcome,damage,ghost:battle.isGhost}};
}
type Row=ReturnType<typeof compactRow>;
const results:Row[]=[];const phases=[];let completed=0;
for(const seed of verified.schedule){
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,LIVE_ROSTER_VERSION);
  let phaseCount=0;const digest=createHash("sha256");
  for(;state.phase!=="gameOver"&&phaseCount<80;phaseCount++){
    const rows:AiRecruitFlowRow[]=[];
    const observed=advanceHeadlessGameWithRecruitFlowDiagnostics(state,row=>rows.push(row));
    const baseline=advanceHeadlessGame(state);
    const a=hash(JSON.stringify(observed)),b=hash(JSON.stringify(baseline));
    if(a!==b)throw Error("observer mutated actual state "+seed+"/"+phaseCount);
    digest.update(a);
    if(state.phase==="recruit"){
      const expected=state.players.filter(p=>p.alive&&!p.isHuman).map(p=>p.id).sort();
      if(JSON.stringify(rows.map(r=>r.seat).sort())!==JSON.stringify(expected))throw Error("missing or duplicated actual recruit");
      for(const row of rows.filter(r=>r.seat!=="player-0"&&r.round>=6)){
        const battle=observed.lastRoundBattles.find(x=>x.round===row.round&&(x.playerAId===row.seat||(!x.isGhost&&x.playerBId===row.seat)));
        if(!battle)throw Error("actual next battle missing");
        results.push(compactRow(seed,row,battle));
      }
    }else if(rows.length)throw Error("observer ran outside recruit");
    state=observed;
  }
  if(state.phase!=="gameOver")throw Error("truncated actual seed "+seed);
  completed++;
  phases.push({seed,phaseCount,trajectorySha256:digest.digest("hex")});
  console.error("recruit-flow seed "+seed+" complete");
}
function bucket(rows:readonly Row[]){
  const n=rows.length;
  const sum=(f:(r:Row)=>number)=>rows.reduce((s,r)=>s+f(r),0);
  const count=(f:(r:Row)=>boolean)=>sum(r=>Number(f(r)));
  const losses=rows.filter(r=>r.battle.outcome==="loss");
  const spend=Object.fromEntries((["minion","spell","refresh","upgrade","trinket"]as const).map(k=>[k,sum(r=>r.spend[k])]));
  return {n,uniqueSeeds:new Set(rows.map(r=>r.seed)).size,spend,goldAtStart:sum(r=>r.before.g),
    unclassifiedNetSpend:sum(r=>r.unclassifiedNetSpend),impliedNonSpendGoldDelta:sum(r=>r.impliedNonSpendGoldDelta),
    endGold:sum(r=>r.end.g),end2Gold:count(r=>r.actions.g>=2),end3Gold:count(r=>r.actions.g>=3),
    end3GoldCertified:count(r=>r.actions.g>=3&&r.visible.certifiedMinions>0),boardGap:count(r=>r.end.size<7),
    endGoldBoardGap:count(r=>r.actions.g>=3&&r.actions.size<7),positiveSpendNoNetStats:count(r=>r.end.spent>r.before.spent&&r.end.stats<=r.before.stats),
    positiveRefreshNoNetStats:count(r=>r.spend.refresh>0&&r.end.stats<=r.before.stats),
    upgradeTurn:count(r=>r.end.t>r.before.t),refresh3Plus:count(r=>r.spend.refresh>=3),buyCount:sum(r=>r.purchases.length),
    sellCount:sum(r=>r.sales.length),recurringSales:sum(r=>r.sales.filter(s=>s[3]===true).length),
    startStats:sum(r=>r.before.stats),actionsStatsGain:sum(r=>r.actions.stats-r.before.stats),endTurnStatsGain:sum(r=>r.end.stats-r.actions.stats),
    retainedDelta:sum(r=>r.identity.retainedDelta),addedStats:sum(r=>r.identity.addedStats),removedStats:sum(r=>r.identity.removedStats),
    retained:sum(r=>r.identity.retained),added:sum(r=>r.identity.added),removed:sum(r=>r.identity.removed),
    recurringRemoved:sum(r=>r.identity.recurringRemoved),recurringAdded:sum(r=>r.identity.recurringAdded),
    losses:losses.length,damage:sum(r=>r.battle.damage),ghost:count(r=>r.battle.ghost)};
}
const groups=Object.fromEntries([...new Set(results.map(r=>r.profile))].sort().map(p=>[p,bucket(results.filter(r=>r.profile===p))]));
const stages=Object.fromEntries([[6,8],[9,11],[12,15],[16,80]].map(([lo,hi])=>[lo+"-"+hi,bucket(results.filter(r=>r.round>=lo&&r.round<=hi))]));
const source=Object.fromEntries(["../lib/game/engine.ts","./diagnose-ai-recruit-flow.ts","./verify-balanced-seed-manifest.ts"].map(file=>[file,hash(readFileSync(new URL(file,import.meta.url)))]));
console.log(JSON.stringify({protocol:"actual-recruit-flow-v1",rules:aiLateGamePoolIdentity("frostlamp"),manifestSha256:verified.manifestSha256,
  source,scope:"R6+ actual physical seats 1..7; observed and normal states hash equal every phase; descriptive survivor-conditional rows, not causal or independent",completed,phases,total:bucket(results),groups,stages,rows:results}));
