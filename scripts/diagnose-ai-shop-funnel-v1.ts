/** Native shop-decision funnel, R6+ seven formal seats, v165. No candidate
 * or policy promotion. Replay summaries are computed from immutable logs. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {advanceHeadlessGameWithShopFunnelDiagnostics,type AiShopFunnelRow,type AiShopDecisionOffer,type AiShopDecisionWindow} from "../lib/game/engine.ts";
import {S15_V165_ROSTER_VERSION} from "../lib/game/s15-rotation-v165.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {verifyBalancedSeedManifest} from "./verify-balanced-seed-manifest.ts";
const sha=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex");
const fileSha=(p:string)=>sha(readFileSync(p));
const hash=(x:unknown)=>sha(JSON.stringify(x));
function check(value:unknown,msg:string):asserts value{if(!value)throw Error(msg);}
const spec={blockStart:103130001,blockSize:2000,salt:"r178-v165-shop-funnel-v1",candidateCount:256,selectCount:48};
type Row=AiShopFunnelRow&{battle:{outcome:"win"|"loss"|"tie";damage:number;ghost:boolean}|null};
export type ShopFunnelGame={seed:number;steps:number;trajectorySha256:string;rows:Row[]};
type Observation={offer:AiShopDecisionOffer;window:AiShopDecisionWindow;windowIndex:number};
type Episode={seed:number;row:Row;id:string;definitionId:string;observations:Observation[];bought:boolean;fate:string};
const uniq=(xs:readonly string[])=>new Set(xs).size;
const classify=(row:Row,id:string,definitionId:string):{bought:boolean;fate:string}=>{
  const bought=row.purchases.some(p=>p.kind==="minion"&&p.instanceId===id&&p.definitionId===definitionId);
  const board=row.afterEndTurn.board.find(c=>c.instanceId===id);
  const hand=row.afterEndTurnHandIds.includes(id),shop=row.afterEndTurnShopIds.includes(id);
  const sold=row.sales.some(s=>s.instanceId===id&&s.definitionId===definitionId);
  const fate=bought?(board?.definitionId===definitionId?"bought-board-same-print":
    board?"bought-board-other-print":hand?"bought-same-id-hand":sold?"bought-sold":"bought-absent-unattributed"):
    board||hand?"unbought-same-id-owned":shop?(row.frozen?"unbought-frozen-shop":"unbought-shop"):"unbought-absent-unattributed";
  return {bought,fate};
};
function checkRow(row:Row):void{
  check(row.seat!=="player-0"&&row.round>=6,"unexpected formal sample");
  let prior=[0,0,0,0];
  for(const w of row.windows){
    const current=[w.actions,w.purchasesBefore,w.salesBefore,w.refreshesBefore];
    check(current.every((v,i)=>Number.isSafeInteger(v)&&v>=prior[i]),"nonmonotone observation offset");
    check(w.purchasesBefore<=row.purchases.length&&w.salesBefore<=row.sales.length&&w.refreshesBefore<=row.refreshes.length,"offset out of transcript");
    check(uniq([...w.offers,...w.spells].map(o=>o.id))===w.offers.length+w.spells.length,"duplicate shop physical id");
    const best=w.offers.filter(o=>o.rankScore!==null).reduce<AiShopDecisionOffer|null>((a,b)=>!a||b.rankScore!>a.rankScore!?b:a,null);
    check((best?.id??null)===w.bestMinionId,"native rank not reproduced");
    for(const c of w.offers){
      check(c.rankScore===null||Number.isFinite(c.rankScore),"nonfinite rank");
      if(c.bestReplacement)check(Number.isFinite(c.bestReplacement.gain)&&Number.isFinite(c.bestReplacement.growthLoss)&&
        c.certifiedReplacement===(c.bestReplacement.gain>=w.replacementMargin),"replacement certificate drift");
      else check(!c.certifiedReplacement,"missing replacement receipt");
    }
    prior=current;
  }
}
function episodes(rows:readonly {seed:number;row:Row}[],predicate:(w:AiShopDecisionWindow)=>boolean):Episode[]{
  const out:Episode[]=[];
  for(const {seed,row} of rows){
    const map=new Map<string,Episode>();
    for(const [windowIndex,window] of row.windows.entries()){
      if(!predicate(window))continue;
      for(const offer of window.offers){
        // Same physical instance can transform. Never join different prints
        // as a purchase merely because the physical instance id survived.
        const key=JSON.stringify([offer.id,offer.definitionId]);
        let ep=map.get(key);
        if(!ep){ep={seed,row,id:offer.id,definitionId:offer.definitionId,observations:[],...classify(row,offer.id,offer.definitionId)};map.set(key,ep);}
        ep.observations.push({offer,window,windowIndex});
      }
    }
    out.push(...map.values());
  }
  return out;
}
function counts<T extends string>(xs:readonly T[]):Record<string,number>{
  const out:Record<string,number>={};for(const x of xs)out[x]=(out[x]??0)+1;return out;
}
const ordinary=(o:Observation)=>o.window.boardSize===7&&o.offer.copies<2&&!o.offer.magnetic;
const ready=(o:Observation)=>o.offer.canBuy&&!o.offer.excluded&&o.offer.safeToPlay===true;
const strict=(o:Observation)=>ordinary(o)&&ready(o)&&o.offer.copies===0&&o.offer.currency==="gold"&&o.offer.rawPlayDamage===0&&!o.offer.golden;
const certified=(o:Observation)=>strict(o)&&o.offer.certifiedReplacement;
const positiveBelow=(o:Observation)=>strict(o)&&o.offer.bestReplacement!==null&&
  o.offer.bestReplacement.gain>0&&!o.offer.certifiedReplacement&&o.offer.bestReplacement.statsDelta>0;
function exposure(rows:readonly Episode[],predicate:(o:Observation)=>boolean){
  const ep=rows.filter(e=>e.observations.some(predicate));
  return {episodes:ep.length,games:new Set(ep.map(e=>e.seed)).size,seatTurns:new Set(ep.map(e=>[e.seed,e.row.seat,e.row.round].join("/"))).size,
    profiles:counts(ep.map(e=>e.row.profile)),bought:ep.filter(e=>e.bought).length,fates:counts(ep.map(e=>e.fate))};
}
function summarizeGroup(rows:readonly {seed:number;row:Row}[],filter:(w:AiShopDecisionWindow)=>boolean){
  const windows=rows.flatMap(({row})=>row.windows.filter(filter)),ep=episodes(rows,filter);
  const rankCandidates=exposure(ep,o=>o.offer.rankScore!==null),certifiedOrdinary=exposure(ep,certified);
  const readyUnbought=ep.filter(e=>!e.bought&&e.observations.some(certified));
  const belowUnbought=ep.filter(e=>!e.bought&&e.observations.some(positiveBelow));
  const limitExamples=(list:Episode[],p:(o:Observation)=>boolean)=>list.slice(0,12).map(e=>{
    const first=e.observations.find(p)!;
    const next=e.row.windows[first.windowIndex+1];
    return {seed:e.seed,seat:e.row.seat,profile:e.row.profile,round:e.row.round,id:e.id,definitionId:e.definitionId,
      tier:first.window.tier,gold:first.window.gold,quote:first.offer.cost,margin:first.window.replacementMargin,
      gain:first.offer.bestReplacement?.gain??null,statsDelta:first.offer.bestReplacement?.statsDelta??null,
      growthLoss:first.offer.bestReplacement?.growthLoss??null,selected:first.window.bestMinionId,spell:first.window.bestSpellId,
      plannedActivation:first.window.plannedActivationId,intervalPurchases:e.row.purchases.slice(first.window.purchasesBefore,next?.purchasesBefore??e.row.purchases.length),
      intervalRefreshes:e.row.refreshes.slice(first.window.refreshesBefore,next?.refreshesBefore??e.row.refreshes.length),
      fate:e.fate,battle:e.row.battle};
  });
  return {windows:windows.length,seatTurns:rows.filter(({row})=>row.windows.some(filter)).length,episodes:ep.length,
    games:new Set(rows.filter(({row})=>row.windows.some(filter)).map(r=>r.seed)).size,
    quotedAffordable:exposure(ep,o=>o.offer.affordable),nativeBuyable:exposure(ep,o=>o.offer.canBuy&&!o.offer.excluded),
    rankCandidates,ordinaryStrict:exposure(ep,strict),certifiedOrdinary,
    positiveStatsBelowMargin:exposure(ep,positiveBelow),
    certifiedUnbought:exposure(readyUnbought,certified),belowMarginUnbought:exposure(belowUnbought,positiveBelow),
    examplesCertifiedUnbought:limitExamples(readyUnbought,certified),examplesBelowMarginUnbought:limitExamples(belowUnbought,positiveBelow)};
}
export function summarizeShopFunnel(games:readonly ShopFunnelGame[]){
  check(new Set(games.map(g=>g.seed)).size===games.length,"duplicate seed");
  const rows=games.flatMap(g=>g.rows.map(row=>({seed:g.seed,row})));
  check(new Set(rows.map(({seed,row})=>[seed,row.seat,row.round].join("/"))).size===rows.length,"duplicate seat-turn");
  for(const {row} of rows)checkRow(row);
  const mid=rows.filter(({row})=>row.round>=6&&row.round<=8),late=rows.filter(({row})=>row.round>=9),end=rows.filter(({row})=>row.round>=12);
  const all=(_:AiShopDecisionWindow)=>true,full=(w:AiShopDecisionWindow)=>w.boardSize===7;
  return {games:games.length,phases:games.reduce((n,g)=>n+g.steps,0),rows:rows.length,
    missingBattleRows:rows.filter(({row})=>row.battle===null).length,
    midAll:summarizeGroup(mid,all),lateAll:summarizeGroup(late,all),lateFull:summarizeGroup(late,full),endFull:summarizeGroup(end,full),
    lateFullByProfile:Object.fromEntries([...new Set(late.map(r=>r.row.profile))].sort().map(p=>[p,summarizeGroup(late.filter(r=>r.row.profile===p),full)])),
    promotion:false};
}

async function run(){
  const arg=(key:string)=>{const i=process.argv.indexOf(key);check(i>=0&&!!process.argv[i+1],"missing "+key);return process.argv[i+1];};
  const protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
  check(hash(protocol.spec)===hash(spec)&&protocol.maxPhases===80,"frozen spec mismatch");
  for(const [p,digest] of Object.entries(protocol.candidateFilesSha256))check(fileSha(p)===digest,"candidate drift "+p);
  const base=resolve(arg("--baseline-dir"));
  for(const [p,digest] of Object.entries(protocol.baselineFilesSha256))check(fileSha(resolve(base,p))===digest,"baseline drift "+p);
  const manifest=readFileSync(arg("--manifest"),"utf8");
  const verified=verifyBalancedSeedManifest(manifest,protocol.manifestSha256,S15_V165_ROSTER_VERSION);
  check(hash(JSON.parse(manifest).request)===hash(spec),"manifest parameters drift");
  const old=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href);
  const oldBench=await import(pathToFileURL(resolve(base,"scripts/benchmark-ai-late-game.ts")).href);
  const pool=aiLateGamePoolIdentity("frostlamp",S15_V165_ROSTER_VERSION);
  check(hash(pool)===hash(oldBench.aiLateGamePoolIdentity("frostlamp",S15_V165_ROSTER_VERSION))&&pool.poolHash===protocol.poolHash,"same pool mismatch");
  const journal=arg("--journal");writeFileSync(journal,"",{flag:"wx"});
  const games:ShopFunnelGame[]=[];
  for(const seed of verified.schedule){
    let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V165_ROSTER_VERSION),
      baseline=oldBench.createAiLateGameBenchmarkGame("frostlamp",seed,S15_V165_ROSTER_VERSION),steps=0;
    check(hash(state)===hash(baseline),"initial parity drift "+seed);
    const digest=createHash("sha256").update(hash(state)),rows:Row[]=[];
    while(state.phase!=="gameOver"&&steps<80){
      const observed:AiShopFunnelRow[]=[];
      const next=advanceHeadlessGameWithShopFunnelDiagnostics(state,row=>observed.push(row));
      baseline=old.advanceHeadlessGame(baseline);
      check(hash(next)===hash(baseline),"exact parent parity drift "+seed+"/"+steps);
      if(state.phase==="recruit"&&state.round>=6){
        for(const row of observed){
          const battle=next.lastRoundBattles.find(b=>b.round===row.round&&(b.playerAId===row.seat||(!b.isGhost&&b.playerBId===row.seat)));
          const outcome=battle===undefined?null:{outcome:battle.winnerId===null?"tie" as const:battle.winnerId===row.seat?"win" as const:"loss" as const,
            damage:battle.playerAId===row.seat?battle.damageToPlayerA:battle.damageToPlayerB,ghost:battle.isGhost};
          const full={...row,battle:outcome};checkRow(full);rows.push(full);
        }
        const expected=state.players.filter(p=>p.id!=="player-0"&&p.alive).map(p=>p.id).sort();
        check(JSON.stringify(observed.map(r=>r.seat).sort())===JSON.stringify(expected),"missing actual recruit rows");
      }else check(!observed.length,"unexpected outside R6+ recruit");
      steps++;state=next;digest.update(hash(next));
    }
    check(state.phase==="gameOver"&&baseline.phase==="gameOver","truncated "+seed);
    const game={seed,steps,trajectorySha256:digest.digest("hex"),rows};games.push(game);
    appendFileSync(journal,JSON.stringify(game)+"\n");console.error("complete",seed,steps,rows.length,rows.reduce((n,r)=>n+r.windows.length,0));
  }
  const report={protocol:protocol.protocol,spec,pool,manifestSha256:protocol.manifestSha256,
    journalSha256:fileSha(journal),...summarizeShopFunnel(games)};
  writeFileSync(arg("--report"),JSON.stringify(report,null,2)+"\n");
  console.log(JSON.stringify({games:report.games,phases:report.phases,rows:report.rows,lateFull:report.lateFull},null,2));
}
if(import.meta.url===pathToFileURL(process.argv[1]??"").href)await run();
