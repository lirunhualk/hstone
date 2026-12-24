/** Actual own visible growth-input paths; no policy intervention. */
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {LIVE_ROSTER_VERSION} from "../lib/game/content.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithEndTurnSourceDiagnostics,type AiEndTurnSourceRow} from "../lib/game/engine.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {verifyBalancedSeedManifest} from "./verify-balanced-seed-manifest.ts";
const read=(key:string)=>{const i=process.argv.indexOf(key);if(i<0||i===process.argv.length-1)throw Error("required "+key);return process.argv[i+1];};
const hash=(s:string|Buffer)=>createHash("sha256").update(s).digest("hex");
const verified=verifyBalancedSeedManifest(readFileSync(read("--seed-manifest"),"utf8"),read("--manifest-sha256"),LIVE_ROSTER_VERSION);
type Row={seed:number;seat:string;profile:string;round:number;growth:NonNullable<AiEndTurnSourceRow["growth"]>;events:AiEndTurnSourceRow["events"];ownBattle:{outcome:"win"|"loss"|"tie";damage:number}};
const rows:Row[]=[],phases=[];let allRecruitRows=0;
for(const seed of verified.schedule){
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,LIVE_ROSTER_VERSION);
  let phaseCount=0;const digest=createHash("sha256");
  for(;state.phase!=="gameOver"&&phaseCount<80;phaseCount++){
    const events:AiEndTurnSourceRow[]=[];
    const observed=advanceHeadlessGameWithEndTurnSourceDiagnostics(state,row=>events.push(row),true);
    if(hash(JSON.stringify(observed))!==hash(JSON.stringify(advanceHeadlessGame(state))))throw Error("observer changed state "+seed+"/"+phaseCount);
    digest.update(hash(JSON.stringify(observed)));
    if(state.phase==="recruit"){
      const expected=state.players.filter(p=>p.alive&&!p.isHuman).map(p=>p.id).sort();
      if(JSON.stringify(events.map(r=>r.seat).sort())!==JSON.stringify(expected))throw Error("missing or duplicate recruit");
      for(const row of events.filter(r=>r.seat!=="player-0"&&r.round>=6)){
        allRecruitRows++;
        if(!row.growth)throw Error("missing growth inputs");
        const relevant=row.events.filter(e=>e.visible!==undefined);
        const {before,afterActions,sales}=row.growth;
        if(!before.watcherIds.length&&!before.eaterIds.length&&!afterActions.watcherIds.length&&!afterActions.eaterIds.length&&!sales.length&&
          !relevant.some(e=>e.mechanic!=="gainRandomBonusKeywords"))continue;
        const battle=observed.lastRoundBattles.find(b=>b.round===row.round&&(b.playerAId===row.seat||(!b.isGhost&&b.playerBId===row.seat)));
        if(!battle)throw Error("missing actual next own combat");
        rows.push({seed,seat:row.seat,profile:row.profile,round:row.round,growth:row.growth,events:relevant,
          ownBattle:{outcome:battle.winnerId===null?"tie":battle.winnerId===row.seat?"win":"loss",
            damage:battle.playerAId===row.seat?battle.damageToPlayerA:battle.damageToPlayerB}});
      }
    }else if(events.length)throw Error("observer outside recruit");
    state=observed;
  }
  if(state.phase!=="gameOver")throw Error("truncated seed "+seed);
  phases.push({seed,phaseCount,trajectorySha256:digest.digest("hex")});
  console.error("visible growth inputs seed "+seed+" complete");
}
function bucket(records:readonly Row[]){
  let watcherCalls=0,watcherStats=0,watcherKeywordTotal=0,watcherElementalTotal=0,eaterCalls=0,eaterStats=0,emptyFoodCalls=0,zeroFoodCalls=0,zeroWithFood=0;
  let sales=0,keywordLossWithRetainedWatcher=0,lossStillAtEnd=0,watcherSold=0,foodStartEmpty=0,foodEmptyPayable=0,foodEmptyLegalBudgetStop=0,foodEmptyPayableUnfrozen=0,eaterAfterActions=0;
  for(const r of records){
    const {before,afterActions,refresh,stop}=r.growth;
    if(afterActions.eaterIds.length){
      eaterAfterActions++;
      if(!afterActions.shop.length){
        foodStartEmpty++;
        if(refresh?.affordable&&refresh.currency==="gold"&&refresh.remainingRefreshes>0){
          foodEmptyPayable++;
          if(!afterActions.frozen){
            foodEmptyPayableUnfrozen++;
            if(stop.stopReason==="budget"&&stop.actions<50)foodEmptyLegalBudgetStop++;
          }
        }
      }
    }
    for(const sale of r.growth.sales){
      sales++;
      const retained=sale.before.watcherIds.some(id=>sale.after.watcherIds.includes(id));
      if(sale.before.watcherIds.includes(sale.soldId))watcherSold++;
      const lost=sale.before.keywords.filter(k=>!sale.after.keywords.includes(k));
      if(retained&&lost.length){keywordLossWithRetainedWatcher++;if(lost.some(k=>!afterActions.keywords.includes(k))&&sale.after.watcherIds.some(id=>afterActions.watcherIds.includes(id)))lossStillAtEnd++;}
    }
    for(const event of r.events){
      const visible=event.visible!;
      if(event.mechanic==="buffPerDistinctBonusKeyword"){
        watcherCalls++;watcherStats+=event.stats;watcherKeywordTotal+=visible.before.keywords.length;watcherElementalTotal+=visible.before.elementalCount;
      }
      if(event.mechanic==="consumeHighestHealthShop"||event.mechanic==="demonsConsumeShop"){
        eaterCalls++;eaterStats+=event.stats;
        if(visible.before.shop.length===0)emptyFoodCalls++;
        if(event.stats<=0){zeroFoodCalls++;if(visible.before.shop.length>0)zeroWithFood++;}
      }
    }
    // before is included even if the actual engine was removed in recruit.
    if(before.watcherIds.length===0&&before.eaterIds.length===0&&r.growth.sales.length===0&&afterActions.watcherIds.length===0&&afterActions.eaterIds.length===0&&!r.events.length)throw Error("irrelevant row");
  }
  return {n:records.length,seeds:new Set(records.map(r=>r.seed)).size,watcherCalls,watcherStats,watcherKeywordTotal,watcherElementalTotal,
    sales,watcherSold,keywordLossWithRetainedWatcher,lossStillAtEnd,eaterAfterActions,foodStartEmpty,foodEmptyPayable,foodEmptyPayableUnfrozen,foodEmptyLegalBudgetStop,eaterCalls,eaterStats,emptyFoodCalls,zeroFoodCalls,zeroWithFood};
}
const source=Object.fromEntries(["../lib/game/engine.ts","./diagnose-ai-visible-growth-inputs.ts","./verify-balanced-seed-manifest.ts"].map(file=>[file,hash(readFileSync(new URL(file,import.meta.url)))]));
console.log(JSON.stringify({protocol:"actual-visible-growth-inputs-v1",rules:aiLateGamePoolIdentity("frostlamp"),manifestSha256:verified.manifestSha256,source,
  scope:"R6+ actual physical seats 1..7, relevant subset; actual success sales, own visible shop and keyword set at source boundary; no hidden info or intervention; survivor conditional",
  completed:phases.length,phases,allRecruitRows,total:bucket(rows),stages:Object.fromEntries([[6,8],[9,11],[12,15],[16,80]].map(([lo,hi])=>[lo+"-"+hi,bucket(rows.filter(r=>r.round>=lo&&r.round<=hi))])),profiles:Object.fromEntries([...new Set(rows.map(r=>r.profile))].sort().map(p=>[p,bucket(rows.filter(r=>r.profile===p))])),rows}));
