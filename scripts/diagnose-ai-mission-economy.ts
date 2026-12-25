/** Actual v110 Mission economy ledger, observational only. No candidate policy. */
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {LIVE_ROSTER_VERSION,S15_V110_ROSTER_VERSION} from "../lib/game/content.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithMissionEconomyDiagnostics,type AiMissionEconomyRow,type AiMissionRecruitRow,type AiMissionAllocationRow} from "../lib/game/engine.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {verifyBalancedSeedManifest} from "./verify-balanced-seed-manifest.ts";

const hash=(s:string|Buffer)=>createHash("sha256").update(s).digest("hex");
const seats=Array.from({length:7},(_,i)=>`player-${i+1}`);
export interface MissionGameRecord {
  seed:number;phaseCount:number;trajectorySha256:string;
  rows:AiMissionEconomyRow[];eliminations:Array<{seat:string;round:number}>;
  placements:Array<number|null>;
}
type Bucket={recruits:number;allocations:number;purchaseCount:number;purchaseGold:number;prebuyAttempts:number;prebuyCommitted:number;
  prebuyGold:number;matchedPrebuyRewards:number;buffCasts:number;redirectedBuffs:number;uniqueRewards:number;rewardCap:number;
  unallocatedRewards:number;immediateEliminatedRewards:number;rewardsWithThreeAllocations:number;capacityOpportunity:number;
  laterRecruitGoldSpent:number;laterRecruitAfterActionsGold:number;laterRecruitCount:number;unmatchedRewardIds:number};
function blank():Bucket{return {recruits:0,allocations:0,purchaseCount:0,purchaseGold:0,prebuyAttempts:0,prebuyCommitted:0,prebuyGold:0,matchedPrebuyRewards:0,
  buffCasts:0,redirectedBuffs:0,uniqueRewards:0,rewardCap:0,unallocatedRewards:0,immediateEliminatedRewards:0,rewardsWithThreeAllocations:0,
  capacityOpportunity:0,laterRecruitGoldSpent:0,laterRecruitAfterActionsGold:0,laterRecruitCount:0,unmatchedRewardIds:0};}
function cap(base:number,max:number):number{return Math.min(max,base+Math.max(0,max-10));}

/** Pure recomputation; leaves the input unchanged and disables duplicate or
 * economically inconsistent evidence. No seed initialization in this path. */
export function summarizeMissionEconomy(games:readonly MissionGameRecord[]){
  if(new Set(games.map(g=>g.seed)).size!==games.length)throw Error("duplicate seed");
  const total=blank(),profiles:Record<string,Bucket>={},committingProfiles=new Set<string>(),commitContexts=new Set<string>();
  let seedsWithPurchases=0,seedsWithRewards=0;
  for(const game of games){
    if(!Number.isSafeInteger(game.seed)||game.seed<1||game.phaseCount<1||!/^[a-f0-9]{64}$/.test(game.trajectorySha256)||game.placements.length!==8)throw Error("invalid game record");
    const distinct=new Set<string>();let boughtGame=false,rewardGame=false;
    for(const row of game.rows){
      const key=[row.kind,row.seat,row.round].join("/");if(distinct.has(key)||!seats.includes(row.seat)||!Number.isSafeInteger(row.round)||row.round<1)throw Error("duplicate or invalid row");distinct.add(key);
    }
    for(const seat of seats){
      const rows=game.rows.filter(r=>r.seat===seat);
      if(!rows.length)continue;
      if(rows.some(r=>r.profile!==rows[0].profile))throw Error("profile changed");
      const order=rows.map(r=>r.round*2+Number(r.kind==="recruit"));
      if(order.some((x,i)=>i>0&&x<=order[i-1]))throw Error("mission rows not in chronological phase order");
      const b=profiles[rows[0].profile]??=blank();
      const purchases=new Map<string,{round:number;cost:number;currency:string}>(),committed=new Map<string,{round:number;cost:number}>();
      const rewards=new Map<string,{round:number;amount:number}>();
      const allocations=rows.filter((r):r is AiMissionAllocationRow=>r.kind==="allocation");
      function add<K extends keyof Bucket>(k:K,n:number){if(!Number.isFinite(n))throw Error("nonfinite metric");b[k]+=n;total[k]+=n;}
      for(const row of rows){
        if(row.kind==="allocation"){
          add("allocations",1);
          if(row.capacity!==cap(row.baseGold,row.maxGold)||row.allocated!==row.capacity+row.pendingGold+row.carriedGold+row.carryoverBonus)throw Error("allocation identity mismatch");
          const missionCap=[...rewards.values()].reduce((sum,r)=>sum+(r.round<row.round?r.amount:0),0);
          if(missionCap>0){
            if(row.maxGold-missionCap<0)throw Error("mission cap incompatible with actual max gold");
            const opportunity=row.capacity-cap(row.baseGold,row.maxGold-missionCap);
            if(opportunity<0||opportunity>missionCap)throw Error("capacity opportunity outside bounds");
            add("capacityOpportunity",opportunity);
            const recruit=rows.find((r):r is AiMissionRecruitRow=>r.kind==="recruit"&&r.round===row.round);
            if(!recruit)throw Error("surviving allocation missing recruit");
            add("laterRecruitCount",1);add("laterRecruitGoldSpent",recruit.afterGoldSpent-recruit.beforeGoldSpent);
            add("laterRecruitAfterActionsGold",recruit.afterActionsGold);
          }
          continue;
        }
        add("recruits",1);
        if(row.afterGoldSpent<row.beforeGoldSpent||Object.values(row.goldSpend).some(v=>!Number.isFinite(v)||v<0))throw Error("invalid gold spending");
        for(const p of row.purchases){
          if(purchases.has(p.instanceId)||p.definitionId!=="s15-BG37_314"||p.cost<0)throw Error("duplicate or foreign physical purchase");
          purchases.set(p.instanceId,{round:row.round,cost:p.cost,currency:p.currency});boughtGame=true;
          add("purchaseCount",1);if(p.currency==="gold")add("purchaseGold",p.cost);
        }
        for(const c of row.commitments){
          add("prebuyAttempts",1);
          if(c.healthWithArmor<18||c.boardSize>=7||c.attack>=6||c.attack+c.heldAttackBudget<6||c.cost>c.goldBefore)throw Error("invalid visible commitment");
          if(c.committed){
            const p=purchases.get(c.id);if(!p||p.round!==row.round||p.cost!==c.cost||p.currency!=="gold"||committed.has(c.id))throw Error("commitment not matched to actual unique purchase");
            committed.set(c.id,{round:row.round,cost:c.cost});committingProfiles.add(row.profile);commitContexts.add([game.seed,seat,row.round].join("/"));
            add("prebuyCommitted",1);add("prebuyGold",c.cost);
          }
        }
        const castIds=new Set<string>();
        for(const c of row.buffs){
          if(castIds.has(c.spellId)||c.redirected!==(c.targetId!==c.regularTargetId))throw Error("duplicate or inconsistent actual buff cast");castIds.add(c.spellId);
          add("buffCasts",1);if(c.redirected)add("redirectedBuffs",1);
        }
        for(const award of row.rewards){
          if(rewards.has(award.id)||award.maxGold!==(award.golden?2:1)||award.gold!==0||award.triggerCount!==1||
            !row.afterEndTurn.some(card=>card.id===award.id&&card.completed&&card.zone==="board"&&card.attack>=6))throw Error("duplicate or invalid physical reward");
          rewards.set(award.id,{round:row.round,amount:award.maxGold});rewardGame=true;
          add("uniqueRewards",1);add("rewardCap",award.maxGold);
          if(committed.has(award.id))add("matchedPrebuyRewards",1);
          if(!purchases.has(award.id))add("unmatchedRewardIds",1); // generated/triple or any unobserved purchase ancestry, not a failed buy
          const future=allocations.filter(a=>a.round>row.round);
          if(future.length===0){add("unallocatedRewards",1);if(game.eliminations.some(e=>e.seat===seat&&e.round===row.round))add("immediateEliminatedRewards",1);}
          if(future.length>=3)add("rewardsWithThreeAllocations",1);
        }
      }
    }
    seedsWithPurchases+=Number(boughtGame);seedsWithRewards+=Number(rewardGame);
  }
  return {games:games.length,seedsWithPurchases,seedsWithRewards,total,profiles,
    distinctCommitmentContexts:commitContexts.size,committingProfiles:[...committingProfiles].sort(),
    candidateScreenEligible:commitContexts.size>=20&&committingProfiles.size===7,
    interpretation:"Descriptive only. Capacity opportunity holds other observed cap components fixed; later paid gold is total observed spend, never incremental mission spend. Direct purchase and rewards match only identical physical IDs; no triple ancestry inference or strength claim."};
}

function readArg(key:string){const i=process.argv.indexOf(key);if(i<0||i+1===process.argv.length)throw Error("required "+key);return process.argv[i+1];}
function main(){
  if(process.argv.includes("--verify-gzip")){
    const binary=readFileSync(readArg("--verify-gzip"));if(hash(binary)!==readArg("--gzip-sha256"))throw Error("gzip SHA mismatch");
    const raw=gunzipSync(binary);if(hash(raw)!==readArg("--raw-sha256"))throw Error("raw SHA mismatch");
    const report=JSON.parse(raw.toString());if(report.protocol!=="mission-economy-v1"||JSON.stringify(summarizeMissionEconomy(report.games))!==JSON.stringify(report.summary))throw Error("summary mismatch");
    console.log(JSON.stringify({verified:true,summary:report.summary},null,2));return;
  }
  if(String(LIVE_ROSTER_VERSION)!==S15_V110_ROSTER_VERSION)throw Error("historical diagnostic requires v110 frozen checkout");
  const manifest=verifyBalancedSeedManifest(readFileSync(readArg("--seed-manifest"),"utf8"),readArg("--manifest-sha256"),LIVE_ROSTER_VERSION);
  const games:MissionGameRecord[]=[];
  for(const seed of manifest.schedule){
    let state=createAiLateGameBenchmarkGame("frostlamp",seed,LIVE_ROSTER_VERSION),phaseCount=0;
    const digest=createHash("sha256"),rows:AiMissionEconomyRow[]=[],eliminations:MissionGameRecord["eliminations"]=[];
    for(;state.phase!=="gameOver"&&phaseCount<80;phaseCount++){
      const observedRows:AiMissionEconomyRow[]=[];
      const observed=advanceHeadlessGameWithMissionEconomyDiagnostics(state,row=>observedRows.push(row));
      const baseline=advanceHeadlessGame(state),a=hash(JSON.stringify(observed)),b=hash(JSON.stringify(baseline));
      if(a!==b)throw Error("observer mutated actual state "+seed+"/"+phaseCount);
      digest.update(a);
      const expect=state.phase==="recruit"||observed.phase==="recruit"?state.players.filter(p=>p.alive).map(p=>p.id).sort():[];
      if(JSON.stringify(observedRows.map(r=>r.seat).sort())!==JSON.stringify(expect))throw Error("missing or duplicate real seat observation");
      if(observedRows.some(r=>r.kind!==(state.phase==="recruit"?"recruit":"allocation")))throw Error("incorrect observation phase");
      for(const p of state.players)if(p.alive&&!observed.players.find(q=>q.id===p.id)?.alive)eliminations.push({seat:p.id,round:state.round});
      rows.push(...observedRows.filter(r=>r.seat!=="player-0"));state=observed;
    }
    if(state.phase!=="gameOver")throw Error("truncated "+seed);
    games.push({seed,phaseCount,trajectorySha256:digest.digest("hex"),rows,eliminations,placements:state.players.map(p=>p.placement??null)});
    console.error("mission economy seed "+seed+" complete");
  }
  const source=Object.fromEntries(["../lib/game/engine.ts","../lib/game/gold.ts","./diagnose-ai-mission-economy.ts","./verify-balanced-seed-manifest.ts"].map(p=>[p,hash(readFileSync(new URL(p,import.meta.url)))]));
  console.log(JSON.stringify({protocol:"mission-economy-v1",rules:aiLateGamePoolIdentity("frostlamp"),manifestSha256:manifest.manifestSha256,source,
    scope:"all real recruit phases seven physical AI seats, base replay equality exact; no candidate; all seed envelopes consumed",summary:summarizeMissionEconomy(games),games}));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main();
