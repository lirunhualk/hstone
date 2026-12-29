/** R202: independent native bridge retention and same-offer opportunity audit. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {advanceHeadlessGameWithNeutralDraftDiagnostics,type AiNeutralDraftRow,type AiAccountantReceipt,type AiNeutralDraftOffer,type AiNeutralDraftWindow} from "../lib/game/engine.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V176_ROSTER_VERSION as VERSION} from "../lib/game/s15-rotation-v176.ts";
import {FROSTLAMP_V176_ACCOUNTANT_ID as ACC,FROSTLAMP_V174_GUIDE_ID as GUIDE,FROSTLAMP_V174_NAVIGATOR_ID as NAV} from "../lib/game/frostlamp-season.ts";
export const spec={blockStart:103410001,blockSize:2000,salt:"r202-v176-bridge-retention-native-R6-14-v1",candidateCount:2000};
export const count=24;
const engines=new Set([ACC,GUIDE,NAV]),core=new Set([GUIDE,NAV]);
const sha=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex"),hash=(x:unknown)=>sha(JSON.stringify(x));
const neutral=(s:AiNeutralDraftRow["before"])=>s.board.filter(c=>c.neutral).length;
const has=(s:AiNeutralDraftRow["before"],ids:Set<string>)=>s.board.some(c=>ids.has(c.definitionId));
export type BridgeRow=AiNeutralDraftRow&{battle:{outcome:"win"|"tie"|"loss";initialIds:string[]}|null};
export type BridgeGame={seed:number;phases:number;parentParity:number;rows:BridgeRow[];receipts:AiAccountantReceipt[];trajectory:string};
const qualified=(o:AiNeutralDraftOffer)=>o.canBuy&&o.affordable&&o.currency==="gold"&&o.cost!==null&&o.cost>0&&o.safe===true&&o.rawDamage===0&&!o.protected&&!o.golden&&o.copies===0&&!o.magnetic;
export type BridgeScreen={offerId:string;soldEngineId:string;alternativeId:string;gainGap:number;replacementGain:number;alternativeGain:number;currentNeutral:number};
/** Conservative same actual offer / actual physical sale candidate screen.
 * No unobserved shop rolls, cloned alternate purchases, or claimed causal rank. */
export function bridgeScreen(row:BridgeRow,w:AiNeutralDraftWindow):BridgeScreen|null {
  if(row.round<6||row.round>14||w.before.hp<15||w.before.board.length!==7||neutral(w.before)<3||
    w.minionCompletesTriple||w.needsBoardMinion||w.nativePrefersSpell||w.plannedActivationId!==null||!w.bestMinionId)return null;
  const offer=w.offers.find(o=>o.id===w.bestMinionId);
  if(!offer||!qualified(offer)||!offer.replacement?.certified||!offer.bridgeAlternatives||offer.replacement.statsDelta<0)return null;
  const chosen=offer.bridgeAlternatives.find(a=>a.soldId===offer.replacement!.soldId);
  const sold=w.before.board.find(c=>c.id===offer.replacement!.soldId);
  if(!sold||!engines.has(sold.definitionId)||sold.golden||!chosen)return null;
  // Require an actual subsequent sale and actual matching physical purchase;
  // the physical offer must settle on the battlefield, not just enter hand.
  const sale=row.sales[w.salesBefore],purchase=row.purchases[w.purchasesBefore];
  if(!sale||sale.instanceId!==sold.id||sale.definitionId!==sold.definitionId||
    !purchase||purchase.kind!=="minion"||purchase.instanceId!==offer.id||purchase.definitionId!==offer.definitionId||purchase.currency!=="gold"||
    purchase.cost!==offer.cost||!row.afterEndTurn.board.some(c=>c.id===offer.id&&c.definitionId===offer.definitionId))return null;
  const alternative=offer.bridgeAlternatives.filter(a=>{
    const c=w.before.board.find(c=>c.id===a.soldId);
    return !!c&&!c.neutral&&!c.golden&&!c.recurring&&a.soldId!==sold.id&&a.certified&&a.growthLoss<=0&&a.refund>=sale.refund&&
      a.statsDelta>=Math.max(0,chosen.statsDelta)&&chosen.gain-a.gain>=0&&chosen.gain-a.gain<2;
  }).sort((a,b)=>b.gain-a.gain)[0];
  if(!alternative)return null;
  return {offerId:offer.id,soldEngineId:sold.id,alternativeId:alternative.soldId,gainGap:chosen.gain-alternative.gain,replacementGain:chosen.gain,
    alternativeGain:alternative.gain,currentNeutral:neutral(w.before)};
}
export function summarizeBridge(games:readonly BridgeGame[]){
  assert.equal(new Set(games.map(g=>g.seed)).size,games.length);
  const rows=games.flatMap(g=>g.rows.map(row=>({seed:g.seed,row})));
  const keys=new Set<string>(),screen=new Map<string,BridgeScreen&{seed:number;seat:string;profile:string;round:number}>();
  const offers=new Map<string,{definitionId:string;eligible:boolean;viable:boolean;bought:boolean;onBoard:boolean}>();
  const engineAppearances=new Set<string>(),firstAcc=new Map<string,{seed:number;seat:string;round:number;id:string}>();
  const sales=new Map<string,{seed:number;seat:string;round:number;id:string;definitionId:string;startNeutral:number;endNeutral:number;paidSameRound:boolean;coreEnd:boolean;settledShopPair:boolean}>();
  const accPayouts={payments:0,thresholds:0,golden:0,printedStats:0,observedStats:0,targets:0,eligibleTargets:0,ineligibleTargets:0,exactTargetDeltas:0,otherDifferences:0};
  const corePayouts={guide:0,navigator:0,printedStats:0,observedStats:0,targets:0};
  let allWindows=0,bridgeTurns=0,accTurns=0,coreTurns=0,viableTurns=0,accThree=0,viableBattles=0,win=0,tie=0,loss=0,paidRecruitGold=0;
  for(const {seed,row} of rows){
    const rowKey=[seed,row.seat,row.round].join("/");assert.ok(row.seat!=="player-0"&&row.round>=6&&row.round<=14&&!keys.has(rowKey));keys.add(rowKey);
    const end=row.afterEndTurn,n=neutral(end),acc=end.board.some(c=>c.definitionId===ACC),c=has(end,core);
    assert.ok(row.bridgeSpend);allWindows+=row.windows.length;
    if(acc||c){bridgeTurns++;paidRecruitGold+=Object.values(row.bridgeSpend).reduce((a,b)=>a+(b??0),0);}
    if(acc){accTurns++;if(n>=3)accThree++;}
    if(c)coreTurns++;
    if(c&&n>=4){viableTurns++;if(row.battle&&end.board.some(x=>core.has(x.definitionId)&&row.battle!.initialIds.includes(x.id))){viableBattles++;if(row.battle.outcome==="win")win++;else if(row.battle.outcome==="tie")tie++;else loss++;}}
    for(const x of end.board.filter(c=>engines.has(c.definitionId))){
      engineAppearances.add([seed,row.seat,x.id].join("/"));
      if(x.definitionId===ACC&&n>=3&&!c&&!firstAcc.has([seed,row.seat].join("/")))firstAcc.set([seed,row.seat].join("/"),{seed,seat:row.seat,round:row.round,id:x.id});
    }
    for(const p of row.payouts){const count=p.targets.length;assert.equal(new Set(p.targets.map(t=>t.id)).size,count);assert.equal(p.attackPerTarget,p.healthPerTarget);
      if(p.kind==="guide"){assert.equal(p.sourceDefinitionId,GUIDE);assert.equal(p.attackPerTarget,Math.min(count,4)**2*(p.golden?2:1));assert.ok(p.targets.every(x=>x.id!==p.sourceId));}
      else{assert.equal(p.sourceDefinitionId,NAV);assert.equal(p.attackPerTarget,4*(p.golden?2:1));assert.ok(p.castOrdinal!==null);}
      corePayouts[p.kind]++;corePayouts.printedStats+=count*(p.attackPerTarget+p.healthPerTarget);corePayouts.targets+=count;
      corePayouts.observedStats+=p.targets.reduce((sum,t)=>sum+t.afterAttack-t.beforeAttack+t.afterHealth-t.beforeHealth,0);
    }
    for(const w of row.windows){
      assert.ok(w.purchasesBefore<=row.purchases.length&&w.salesBefore<=row.sales.length&&w.refreshesBefore<=row.refreshes.length);
      for(const o of w.offers.filter(o=>engines.has(o.definitionId))){
        const k=rowKey+"/"+o.id, prior=offers.get(k)??{definitionId:o.definitionId,eligible:false,viable:false,bought:row.purchases.some(p=>p.kind==="minion"&&p.instanceId===o.id&&p.definitionId===o.definitionId),onBoard:end.board.some(c=>c.id===o.id&&c.definitionId===o.definitionId)};
        const q=qualified(o),other=neutral(w.before)-(o.replacement&&w.before.board.some(c=>c.id===o.replacement!.soldId&&c.neutral)?1:0);
        prior.eligible||=q&&(w.before.board.length<7||o.replacement?.certified===true);
        prior.viable||=q&&other>=3&&(w.before.board.length<7||o.replacement?.certified===true);offers.set(k,prior);
      }
      const eligible=bridgeScreen(row,w);
      if(eligible)screen.set(rowKey+"/"+eligible.soldEngineId+"/"+eligible.offerId,{...eligible,seed,seat:row.seat,profile:row.profile,round:row.round});
    }
    for(const sale of row.sales.filter(s=>engines.has(s.definitionId))){
      const key=rowKey+"/"+sale.instanceId;assert.ok(!sales.has(key));
      const settledShopPair=row.windows.some(w=>w.bestMinionId&&w.offers.some(o=>o.id===w.bestMinionId&&o.replacement?.soldId===sale.instanceId&&row.sales[w.salesBefore]?.instanceId===sale.instanceId&&row.purchases[w.purchasesBefore]?.instanceId===o.id&&row.afterEndTurn.board.some(c=>c.id===o.id)));
      const g=games.find(g=>g.seed===seed)!;
      sales.set(key,{seed,seat:row.seat,round:row.round,id:sale.instanceId,definitionId:sale.definitionId,startNeutral:neutral(row.before),endNeutral:n,paidSameRound:g.receipts.some(p=>p.sourceId===sale.instanceId&&p.round===row.round&&p.seat===row.seat),coreEnd:c,settledShopPair});
    }
  }
  for(const g of games)for(const r of g.receipts){
    assert.equal(r.definitionId,ACC);assert.ok(r.round>=6&&r.round<=14&&r.seat!=="player-0");assert.ok(keys.has([g.seed,r.seat,r.round].join("/")));
    assert.equal(r.thresholds,Math.floor((r.progressBefore+r.paid)/5));assert.equal(r.progressAfter,(r.progressBefore+r.paid)%5);
    assert.ok(r.board.some(c=>c.id===r.sourceId&&c.neutral));assert.equal(new Set(r.board.map(c=>c.id)).size,r.board.length);
    const inc=2*r.thresholds*(r.golden?2:1);
    accPayouts.payments++;accPayouts.thresholds+=r.thresholds;if(r.golden)accPayouts.golden++;
    for(const t of r.board){const deltaA=t.afterAttack-t.beforeAttack,deltaH=t.afterHealth-t.beforeHealth,expected=t.neutral?inc:0;
      accPayouts.targets++;if(t.neutral)accPayouts.eligibleTargets++;else accPayouts.ineligibleTargets++;
      accPayouts.printedStats+=2*expected;accPayouts.observedStats+=deltaA+deltaH;
      if(deltaA===expected&&deltaH===expected)accPayouts.exactTargetDeltas++;else accPayouts.otherDifferences++;
    }
  }
  const cohorts=[...firstAcc.values()].map(f=>{
    const own=rows.filter(x=>x.seed===f.seed&&x.row.seat===f.seat&&x.row.round>f.round).map(x=>x.row).sort((a,b)=>a.round-b.round),after=own.find(r=>r.round===f.round+1),r14=own.find(r=>r.round===14);
    return {...f,nextObservable:!!after,nextRetained:after?.before.board.some(x=>x.id===f.id)??false,nextThree:after?neutral(after.before)>=3:false,
      throughR14Observable:!!r14,throughR14Retained:r14?.afterEndTurn.board.some(x=>x.id===f.id)??false,converted:own.some(r=>has(r.afterEndTurn,core)&&neutral(r.afterEndTurn)>=4)};
  });
  const screened=[...screen.values()];const screenGames=new Set(screened.map(x=>x.seed)).size,profiles=[...new Set(screened.map(x=>x.profile))];
  return {games:games.length,phases:games.reduce((n,g)=>n+g.phases,0),parentParity:games.reduce((n,g)=>n+g.parentParity,0),seatTurns:rows.length,allWindows,engineAppearances:engineAppearances.size,bridgeTurns,accTurns,coreTurns,viableTurns,accThree,paidRecruitGold,viableBattles,win,tie,loss,
    accPayouts,corePayouts,offers:[ACC,GUIDE,NAV].map(definitionId=>{const a=[...offers.values()].filter(x=>x.definitionId===definitionId);return {definitionId,offers:a.length,eligible:a.filter(x=>x.eligible).length,viable:a.filter(x=>x.viable).length,bought:a.filter(x=>x.bought).length,onBoard:a.filter(x=>x.onBoard).length};}),
    cohort:{total:cohorts.length,nextObservable:cohorts.filter(x=>x.nextObservable).length,nextRetained:cohorts.filter(x=>x.nextRetained).length,nextThree:cohorts.filter(x=>x.nextThree).length,r14Observable:cohorts.filter(x=>x.throughR14Observable).length,r14Retained:cohorts.filter(x=>x.throughR14Retained).length,converted:cohorts.filter(x=>x.converted).length,rows:cohorts},
    sales:[...sales.values()],screen:{cases:screened,independentGames:screenGames,profiles,gate:screenGames>=12&&profiles.length>=4},promotion:false};
}
function arg(k:string){const i=process.argv.indexOf(k);assert.ok(i>=0&&process.argv[i+1],"missing "+k);return process.argv[i+1];}
async function main(){
 if(process.argv.includes("--verify")){const m=readFileSync(arg("--manifest")),raw=gunzipSync(readFileSync(arg("--raw"))),report=JSON.parse(readFileSync(arg("--report"),"utf8")),games=raw.toString().trim().split("\n").map(l=>JSON.parse(l) as BridgeGame);assert.equal(sha(m),report.manifestSha256);assert.equal(sha(raw),report.journalSha256);assert.deepEqual(games.map(g=>g.seed),JSON.parse(m.toString()).schedule);assert.deepEqual(summarizeBridge(games),report.summary);console.log("verified without replay");return;}
 const base=resolve(arg("--baseline-dir")),selector=await import(pathToFileURL(resolve(base,"scripts/select-balanced-tribe-seeds.ts")).href),ledger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href);
 ledger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});
 const schedule=selector.hashedCandidateSeeds(spec).slice(0,count);
 if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify({spec,count,schedule,rounds:[6,14],allUnconditional:true,screen:"actual next same-offer purchase + engine sale + board settlement, full board >=3 neutral, hp>=15, simple ordinary no-copy safely deployable paid offer, native certified nonneutral ordinary nonrecurring alternate sale; no extra score loss >=2, no stats, growth, refund worsening; 12 games 4 profiles before any future policy OOS"},null,2)+"\n",{flag:"wx"});return;}
 const manifest=readFileSync(arg("--manifest"));assert.deepEqual(JSON.parse(manifest.toString()).schedule,schedule);
 const old=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href),oldBench=await import(pathToFileURL(resolve(base,"scripts/benchmark-ai-late-game.ts")).href);
 const pool=aiLateGamePoolIdentity("frostlamp",VERSION);assert.equal(pool.poolHash,"91063d0ef5f73f116a37205528387ad19ddb8817cd27a8541409ee65e83d6294");assert.deepEqual(pool,oldBench.aiLateGamePoolIdentity("frostlamp",VERSION));
 const journal=arg("--journal");writeFileSync(journal,"",{flag:"wx"});const games:BridgeGame[]=[];
 for(const seed of schedule){
   let state=createAiLateGameBenchmarkGame("frostlamp",seed,VERSION),parent=oldBench.createAiLateGameBenchmarkGame("frostlamp",seed,VERSION);assert.equal(hash(state),hash(parent));let phases=0;
   const rows:BridgeRow[]=[],receipts:AiAccountantReceipt[]=[],trajectory=createHash("sha256");
   while(state.phase!=="gameOver"&&state.round<=14){
     const observed:AiNeutralDraftRow[]=[],paid:AiAccountantReceipt[]=[];
     const next=advanceHeadlessGameWithNeutralDraftDiagnostics(state,r=>observed.push(r),false,r=>paid.push(r));
     parent=old.advanceHeadlessGame(parent);assert.equal(hash(next),hash(parent),`parent parity ${seed}/${phases}`);
     assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(next))));
     if(state.phase==="recruit"&&state.round>=6){const expected=state.players.filter(p=>p.id!=="player-0"&&p.alive).map(p=>p.id);assert.deepEqual(observed.map(r=>r.seat).sort(),expected.sort());}else assert.equal(observed.length,0);
     for(const r of observed){const b=next.lastRoundBattles.find(b=>b.round===r.round&&(b.playerAId===r.seat||(!b.isGhost&&b.playerBId===r.seat)));
       rows.push({...r,battle:b?{outcome:b.winnerId===null?"tie":b.winnerId===r.seat?"win":"loss",initialIds:(b.initialBoards[r.seat]??[]).map(c=>c.instanceId)}:null});}
     receipts.push(...paid.filter(r=>r.round>=6&&r.round<=14));phases++;state=next;trajectory.update(hash(next));
   }
   const g={seed,phases,parentParity:phases,rows,receipts,trajectory:trajectory.digest("hex")};games.push(g);appendFileSync(journal,JSON.stringify(g)+"\n");console.error("completed",seed,phases,rows.length,receipts.length);
 }
 const report={spec,pool,manifestSha256:sha(manifest),journalSha256:sha(readFileSync(journal)),summary:summarizeBridge(games)};
 writeFileSync(arg("--report"),JSON.stringify(report,null,2)+"\n");console.log(JSON.stringify({...report.summary,cohort:{...report.summary.cohort,rows:undefined},sales:report.summary.sales.length,screen:{...report.summary.screen,cases:report.summary.screen.cases.length}},null,2));
}
if(import.meta.url===pathToFileURL(process.argv[1]??"").href)await main();
