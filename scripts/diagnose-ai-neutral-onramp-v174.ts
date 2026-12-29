/** R198: fixed unconditional R4–10 early neutral acquisition funnel. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {resolve} from "node:path";
import {gunzipSync} from "node:zlib";
import {advanceHeadlessGameWithNeutralDraftDiagnostics,type AiNeutralDraftRow,type AiNeutralDraftOffer,type AiNeutralDraftWindow} from "../lib/game/engine.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V174_ROSTER_VERSION} from "../lib/game/s15-rotation-v174.ts";
import {FROSTLAMP_V174_GUIDE_ID as GUIDE,FROSTLAMP_V174_NAVIGATOR_ID as NAV} from "../lib/game/frostlamp-season.ts";
export const spec={blockStart:103350001,blockSize:2000,salt:"r198-v174-neutral-onramp-v1",candidateCount:2000};
export const count=40;
export const recoverySpec={blockStart:103360001,blockSize:2000,salt:"r198-v174-neutral-onramp-recovery-v1",candidateCount:2000};
export const recoveryCount=25;
const core=new Set([GUIDE,NAV]);
export const supportIds=new Set(["frostlamp-snow-courier","frostlamp-lodge-warden","frostlamp-pass-quartermaster","frostlamp-hearth-accountant"]);
const sha=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex");
const hash=(x:unknown)=>sha(JSON.stringify(x));
export type Row=AiNeutralDraftRow&{battle:{outcome:"win"|"tie"|"loss";initialIds:string[]}|null};
export type Game={seed:number;phases:number;trajectory:string;rows:Row[]};
export function eligible(o:AiNeutralDraftOffer){return o.canBuy&&o.affordable&&o.currency==="gold"&&o.cost!==null&&o.cost>0&&o.safe===true&&o.rawDamage===0&&!o.protected&&!o.golden&&o.copies===0&&!o.magnetic;}
function neutralCount(w:AiNeutralDraftWindow){return w.before.board.filter(c=>c.neutral).length;}
export function onRampScreen(w:AiNeutralDraftWindow,o:AiNeutralDraftOffer){
  const rival=w.offers.find(x=>x.id===w.bestMinionId);
  if(!eligible(o)||!o.onRamp||!o.neutral||!supportIds.has(o.definitionId)||o.onRamp.tier>4||neutralCount(w)<2||w.before.hp<22||w.before.board.some(c=>core.has(c.definitionId))||w.before.held.some(c=>core.has(c.definitionId)))return false;
  if(!rival||!eligible(rival)||!rival.onRamp||rival.neutral||rival.onRamp.recurring||rival.cost!==o.cost||w.nativePrefersSpell||w.plannedActivationId!==null||w.minionCompletesTriple)return false;
  if(o.rankScore===null||rival.rankScore===null||rival.rankScore<o.rankScore||rival.rankScore-o.rankScore>=2||o.onRamp.acquiredStats<rival.onRamp.acquiredStats)return false;
  if(w.before.board.length===7){
    const a=o.replacement,b=rival.replacement;
    if(!a||!b||!a.certified||!b.certified||a.soldId!==b.soldId||a.statsDelta<0||a.growthLoss>0||w.before.board.find(c=>c.id===a.soldId)?.neutral!==false)return false;
  }
  return true;
}
type Episode={seed:number;seat:string;round:number;profile:string;id:string;definitionId:string;neutral:boolean;qualified:boolean;entry:boolean;certified:boolean;selected:boolean;bought:boolean;board:boolean;held:boolean;frozen:boolean;inBattle:boolean;nextBoard:boolean|null};
export function summarize(games:readonly Game[]){
  assert.equal(new Set(games.map(g=>g.seed)).size,games.length,"duplicate games");
  const seen=new Set<string>();const episodes=new Map<string,Episode>();
  const misses=new Map<string,{seed:number;seat:string;round:number;profile:string;id:string;definitionId:string;actualId:string;actualDefinitionId:string;scoreGap:number;stats:number;rivalStats:number;neutral:number}>();
  const rounds=Array.from({length:7},(_,i)=>({round:i+4,seatTurns:0,windows:0,neutralAtStart:0,neutralEnd:0,atLeast3:0,atLeast3NoCore:0,coreEnd:0,viableCoreEnd:0}));
  for(const g of games)for(const row of g.rows){
    const rowKey=[g.seed,row.seat,row.round].join("/");assert.ok(row.seat!=="player-0"&&row.round>=4&&row.round<=10&&!seen.has(rowKey));seen.add(rowKey);
    const rr=rounds[row.round-4];rr.seatTurns++;rr.windows+=row.decisionCount;assert.equal(row.decisionCount,row.windows.length);
    const start=row.before.board.filter(c=>c.neutral).length,end=row.afterEndTurn.board.filter(c=>c.neutral).length,hasCore=row.afterEndTurn.board.some(c=>core.has(c.definitionId));
    rr.neutralAtStart+=start;rr.neutralEnd+=end;if(end>=3){rr.atLeast3++;if(!hasCore)rr.atLeast3NoCore++;}if(hasCore){rr.coreEnd++;if(end>=4)rr.viableCoreEnd++;}
    const next=g.rows.find(r=>r.seat===row.seat&&r.round===row.round+1);
    for(const w of row.windows){
      assert.ok(w.purchasesBefore<=row.purchases.length&&w.salesBefore<=row.sales.length);assert.deepEqual(w.offers.map(o=>o.id),w.before.shop.map(o=>o.id));
      for(const o of w.offers){
        assert.ok(o.onRamp!==undefined);if(!o.neutral)continue;
        const key=rowKey+"/"+o.id+"/"+o.definitionId;
        const e=episodes.get(key)??{seed:g.seed,seat:row.seat,round:row.round,profile:row.profile,id:o.id,definitionId:o.definitionId,neutral:o.neutral,
          qualified:false,entry:false,certified:false,selected:false,bought:row.purchases.some(p=>p.kind==="minion"&&p.instanceId===o.id&&p.definitionId===o.definitionId),
          board:row.afterEndTurn.board.some(c=>c.id===o.id),held:row.afterEndTurn.held.some(c=>c.id===o.id),frozen:row.frozen&&row.afterEndTurn.shop.some(c=>c.id===o.id),
          inBattle:row.battle?.initialIds.includes(o.id)??false,nextBoard:next?next.before.board.some(c=>c.id===o.id):null};
        e.qualified||=eligible(o);e.entry||=eligible(o)&&neutralCount(w)>=2&&!w.before.board.some(c=>core.has(c.definitionId));
        e.certified||=eligible(o)&&o.rankScore!==null&&(w.before.board.length<7||o.replacement?.certified===true);e.selected||=o.id===w.bestMinionId;episodes.set(key,e);
        if(!onRampScreen(w,o))continue;
        const rival=w.offers.find(x=>x.id===w.bestMinionId)!;
        const purchased=row.purchases[w.purchasesBefore];
        if(!purchased||purchased.kind!=="minion"||purchased.instanceId!==rival.id||purchased.definitionId!==rival.definitionId||e.bought)continue;
        misses.set(key,{seed:g.seed,seat:row.seat,round:row.round,profile:row.profile,id:o.id,definitionId:o.definitionId,actualId:rival.id,actualDefinitionId:rival.definitionId,scoreGap:rival.rankScore!-o.rankScore!,stats:o.onRamp.acquiredStats,rivalStats:rival.onRamp!.acquiredStats,neutral:neutralCount(w)});
      }
    }
  }
  const all=[...episodes.values()];const byCard=(subset:Episode[])=>({offers:subset.length,games:new Set(subset.map(e=>e.seed)).size,qualified:subset.filter(e=>e.qualified).length,entry:subset.filter(e=>e.entry).length,certified:subset.filter(e=>e.certified).length,selected:subset.filter(e=>e.selected).length,bought:subset.filter(e=>e.bought).length,boughtEntry:subset.filter(e=>e.bought&&e.entry).length,onBoard:subset.filter(e=>e.bought&&e.board).length,held:subset.filter(e=>e.bought&&e.held).length,actualBattle:subset.filter(e=>e.bought&&e.inBattle).length,observableNext:subset.filter(e=>e.bought&&e.nextBoard!==null).length,nextBoard:subset.filter(e=>e.bought&&e.nextBoard===true).length,unboughtFrozen:subset.filter(e=>!e.bought&&e.frozen).length});
  const cases=[...misses.values()],missGames=new Set(cases.map(c=>c.seed)).size,missProfiles=new Set(cases.map(c=>c.profile)).size;
  return {games:games.length,phases:games.reduce((n,g)=>n+g.phases,0),rounds,allNeutral:byCard(all),customSupport:byCard(all.filter(e=>supportIds.has(e.definitionId))),otherNeutral:byCard(all.filter(e=>!supportIds.has(e.definitionId)&&!core.has(e.definitionId))),core:byCard(all.filter(e=>core.has(e.definitionId))),cards:Object.fromEntries([...supportIds,...core].map(id=>[id,byCard(all.filter(e=>e.definitionId===id))])),screen:{count:cases.length,games:missGames,profiles:missProfiles,gate:missGames>=12&&missProfiles>=4,cases},promotion:false};
}
function arg(k:string){const i=process.argv.indexOf(k);assert.ok(i>=0&&process.argv[i+1],"missing "+k);return process.argv[i+1];}
async function run(){
  const recovery=process.argv.includes("--supplement"),activeSpec=recovery?recoverySpec:spec,activeCount=recovery?recoveryCount:count;
  if(process.argv.includes("--verify")){const raw=gunzipSync(readFileSync(arg("--archive"))),report=JSON.parse(readFileSync(arg("--report"),"utf8")),manifest=readFileSync(arg("--manifest"));assert.equal(sha(raw),report.journalSha256);assert.equal(sha(manifest),report.manifestSha256);const games=raw.toString().trim().split("\n").map(l=>JSON.parse(l) as Game);const schedule=JSON.parse(manifest.toString()).schedule;assert.equal(new Set(games.map(g=>g.seed)).size,games.length);if(report.status==="interrupted-prefix"){assert.ok(Number.isInteger(report.completed)&&report.completed>0&&report.completed<schedule.length&&report.planned===schedule.length&&games.length===report.completed);assert.deepEqual(games.map(g=>g.seed),schedule.slice(0,report.completed));}else assert.deepEqual(games.map(g=>g.seed),schedule);assert.deepEqual(summarize(games),report.summary);console.log("verified without replay");return;}
  const base=resolve(arg("--baseline-dir")),selector=await import(pathToFileURL(resolve(base,"scripts/select-balanced-tribe-seeds.ts")).href);
  const ledger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href);ledger.assertAiBenchmarkSeedAccess({startSeed:activeSpec.blockStart,seeds:activeSpec.blockSize});
  const schedule=selector.hashedCandidateSeeds(activeSpec).slice(0,activeCount);
  if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify({spec:activeSpec,count:activeCount,schedule,playedGames:0,stopAfterRecruitRound:recovery?10:null,screen:"R4–10/no-core/two-typeless/health22/safe-simple-gold/custom-tier2–4/equal-cost/nonrecurring-typed-rival/same-or-better-acquired-stats/rank-gap<2/no-spell-triple-activation/same-nonneutral-sale-if-full/actual-rival-next/no-same-offer-buy/12games4profiles"},null,2)+"\n",{flag:"wx"});return;}
  const manifest=readFileSync(arg("--manifest"));assert.deepEqual(JSON.parse(manifest.toString()).schedule,schedule);assert.deepEqual(JSON.parse(manifest.toString()).spec,activeSpec);
  const old=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href),oldBench=await import(pathToFileURL(resolve(base,"scripts/benchmark-ai-late-game.ts")).href);
  const pool=aiLateGamePoolIdentity("frostlamp",S15_V174_ROSTER_VERSION);assert.equal(pool.poolHash,"1e38340a4912040beaa8713c62f89807b4814fdb71c562ceef798f1a31d5a560");assert.equal(hash(pool),hash(oldBench.aiLateGamePoolIdentity("frostlamp",S15_V174_ROSTER_VERSION)));
  const journal=arg("--journal");writeFileSync(journal,"",{flag:"wx"});const games:Game[]=[];
  for(const seed of schedule){let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V174_ROSTER_VERSION),parent=oldBench.createAiLateGameBenchmarkGame("frostlamp",seed,S15_V174_ROSTER_VERSION);assert.equal(hash(state),hash(parent));const d=createHash("sha256"),rows:Row[]=[];let phases=0;
    while(state.phase!=="gameOver"&&phases<80&&(!recovery||state.round<=10)){const observed:AiNeutralDraftRow[]=[];const next=advanceHeadlessGameWithNeutralDraftDiagnostics(state,r=>observed.push(r),true);parent=old.advanceHeadlessGame(parent);assert.equal(hash(next),hash(parent),`parent parity ${seed}/${phases}`);assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(next))));
      const seen=new Set<string>();for(const row of observed){assert.ok(state.phase==="recruit"&&row.round>=4&&row.round<=10&&row.seat!=="player-0"&&!seen.has(row.seat));seen.add(row.seat);const b=next.lastRoundBattles.find(x=>x.round===row.round&&(x.playerAId===row.seat||(!x.isGhost&&x.playerBId===row.seat)));rows.push({...row,battle:b?{outcome:b.winnerId===null?"tie":b.winnerId===row.seat?"win":"loss",initialIds:(b.initialBoards[row.seat]??[]).map(c=>c.instanceId)}:null});}
      if(state.phase==="recruit"&&state.round>=4&&state.round<=10)assert.ok([...seen].every(id=>state.players.some(p=>p.id===id&&p.alive)));else assert.equal(seen.size,0);
      phases++;state=next;d.update(hash(next));}
    if(recovery)assert.ok(state.phase==="gameOver"||state.round>10);else assert.equal(state.phase,"gameOver");const game={seed,phases,trajectory:d.digest("hex"),rows};games.push(game);appendFileSync(journal,JSON.stringify(game)+"\n");console.error("completed",seed,phases,rows.length);}
  const report={spec:activeSpec,pool,status:recovery?"recovery-supplement-R10-boundary":"complete",manifestSha256:sha(manifest),journalSha256:sha(readFileSync(journal)),summary:summarize(games)};writeFileSync(arg("--report"),JSON.stringify(report,null,2)+"\n");console.log(JSON.stringify(report.summary,null,2));
}
if(import.meta.url===pathToFileURL(process.argv[1]??"").href)await run();
