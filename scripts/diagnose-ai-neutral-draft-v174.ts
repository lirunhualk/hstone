/** R197: fixed unconditional native mid/late neutral drafting and settlement.
 * This is opportunity screening, never a policy trial or promotion. */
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

export const spec={blockStart:103340001,blockSize:2000,salt:"r197-v174-native-neutral-draft-v1",candidateCount:2000};
export const count=48;
const sha=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex");
const hash=(x:unknown)=>sha(JSON.stringify(x));
const ids=new Set([GUIDE,NAV]);
const coreCount=(w:AiNeutralDraftWindow,id:string)=>w.before.board.filter(c=>c.definitionId===id).length;
const neutralCount=(w:AiNeutralDraftWindow)=>w.before.board.filter(c=>c.neutral).length;
const qualifiedOffer=(o:AiNeutralDraftOffer)=>o.canBuy&&o.affordable&&o.currency==="gold"&&o.cost!==null&&o.cost>0&&o.safe===true&&o.rawDamage===0&&!o.protected&&!o.golden&&o.copies===0&&!o.magnetic;
type Battle={outcome:"win"|"tie"|"loss";initialIds:string[];ghost:boolean}|null;
export type Row=AiNeutralDraftRow&{battle:Battle};
export type Game={seed:number;phases:number;allRows:number;windows:number;trajectory:string;rows:Row[]};
type Screen={seed:number;seat:string;round:number;profile:string;id:string;definitionId:string;gold:number;neutral:number;printed:number;
  nativeEfficiency:number;alternativeEfficiency:number;minionEfficiency:number;actualMinionId:string;actualMinionDefinitionId:string};
const sorted=(x:Set<string|number>)=>[...x].sort();
function summarizeStratum(games:readonly Game[],minRound:number,maxRound:number){
  const coreOffers=new Map<string,{seed:number;seat:string;round:number;profile:string;id:string;definitionId:string;bought:boolean;
    everQualified:boolean;everViable:boolean;everCertified:boolean;board:boolean;held:boolean;frozen:boolean}>();
  const supportOffers=new Map<string,{seed:number;seat:string;round:number;id:string;qualified:boolean;positive:boolean;bought:boolean}>();
  const payoutStats={guide:0,guideZero:0,guidePositive:0,guideGolden:0,guidePrinted:0,guideNet:0,navigator:0,navigatorGolden:0,navigatorPrinted:0,navigatorNet:0,navigatorTargetReceipts:0,guideTargetReceipts:0};
  const pulseSeats=new Set<string>(),pulseGames=new Set<number>(),guideSeats=new Set<string>(),guideGames=new Set<number>(),navSeats=new Set<string>(),navGames=new Set<number>();
  const viableGames=new Set<number>(),viableSeats=new Set<string>(),engineGames=new Set<number>();
  let engineRows=0,viableRows=0,actualCorePurchases=0,actualCoreSales=0,battleRows=0,viableBattles=0,viableWins=0,viableTies=0,viableLosses=0,naturalMaxNeutral=0;
  const screens=new Map<string,Screen>();
  const observed=new Set<string>();
  for(const game of games)for(const row of game.rows){
    if(row.round<minRound||row.round>maxRound)continue;
    const rowKey=[game.seed,row.seat,row.round].join("/");assert.ok(row.seat!=="player-0"&&!observed.has(rowKey),"duplicate/formal seat drift");observed.add(rowKey);
    const end=row.afterEndTurn,neutral=end.board.filter(c=>c.neutral).length;
    const engine=end.board.some(c=>ids.has(c.definitionId));
    actualCorePurchases+=row.purchases.filter(p=>p.kind==="minion"&&ids.has(p.definitionId)).length;
    actualCoreSales+=row.sales.filter(p=>ids.has(p.definitionId)).length;
    if(engine){engineRows++;engineGames.add(game.seed);naturalMaxNeutral=Math.max(naturalMaxNeutral,neutral);if(neutral>=4){viableRows++;viableGames.add(game.seed);viableSeats.add(row.profile);}}
    if(row.battle){battleRows++;const viable=engine&&neutral>=4&&end.board.some(c=>ids.has(c.definitionId)&&row.battle!.initialIds.includes(c.id));
      if(viable){viableBattles++;if(row.battle.outcome==="win")viableWins++;else if(row.battle.outcome==="tie")viableTies++;else viableLosses++;}}
    for(const p of row.payouts){
      const count=p.targets.length;assert.equal(new Set(p.targets.map(t=>t.id)).size,count,"duplicate paid target");
      if(p.kind==="guide"){
        assert.equal(p.sourceDefinitionId,GUIDE);assert.equal(p.attackPerTarget,Math.min(count,4)**2*(p.golden?2:1));
        assert.ok(p.targets.every(t=>t.id!==p.sourceId),"Guide self-target");payoutStats.guide++;payoutStats.guideTargetReceipts+=count;
        if(count===0)payoutStats.guideZero++;else payoutStats.guidePositive++;
        if(p.golden)payoutStats.guideGolden++;
        guideGames.add(game.seed);guideSeats.add(row.profile);
      }else{
        assert.equal(p.sourceDefinitionId,NAV);assert.equal(p.attackPerTarget,4*(p.golden?2:1));assert.ok(p.castOrdinal!==null&&p.castOrdinal>0);
        payoutStats.navigator++;payoutStats.navigatorTargetReceipts+=count;if(p.golden)payoutStats.navigatorGolden++;navGames.add(game.seed);navSeats.add(row.profile);
      }
      assert.equal(p.healthPerTarget,p.attackPerTarget);
      payoutStats[p.kind==="guide"?"guidePrinted":"navigatorPrinted"]+=(p.attackPerTarget+p.healthPerTarget)*count;
      payoutStats[p.kind==="guide"?"guideNet":"navigatorNet"]+=p.targets.filter(t=>t.stillOnBoard).reduce((n,t)=>n+t.afterAttack-t.beforeAttack+t.afterHealth-t.beforeHealth,0);
      pulseSeats.add(row.profile);pulseGames.add(game.seed);
    }
    for(const [i,w] of row.windows.entries()){
      assert.ok(w.purchasesBefore<=row.purchases.length&&w.salesBefore<=row.sales.length&&w.refreshesBefore<=row.refreshes.length);
      for(const o of w.offers){
        const key=rowKey+"/"+o.id+"/"+o.definitionId;
        const bought=row.purchases.some(p=>p.kind==="minion"&&p.instanceId===o.id&&p.definitionId===o.definitionId);
        if(ids.has(o.definitionId)){
          const existing=coreOffers.get(key)??{seed:game.seed,seat:row.seat,round:row.round,profile:row.profile,id:o.id,definitionId:o.definitionId,bought,
            everQualified:false,everViable:false,everCertified:false,board:end.board.some(c=>c.id===o.id&&c.definitionId===o.definitionId),
            held:end.held.some(c=>c.id===o.id&&c.definitionId===o.definitionId),frozen:row.frozen&&end.shop.some(c=>c.id===o.id&&c.definitionId===o.definitionId)};
          const qualified=qualifiedOffer(o), other=neutralCount(w)-(o.replacement&&w.before.board.some(c=>c.id===o.replacement!.soldId&&c.neutral)?1:0);
          existing.everQualified||=qualified;
          existing.everViable||=qualified&&other>=3; // potential board synergy, not an inference of an optimal buy
          existing.everCertified||=qualified&&(w.before.board.length<7||o.replacement?.certified===true);
          coreOffers.set(key,existing);
        }else if(o.neutral){
          const existing=supportOffers.get(key)??{seed:game.seed,seat:row.seat,round:row.round,id:o.id,qualified:false,positive:false,bought};
          const q=qualifiedOffer(o);existing.qualified||=q;
          // A true positive support replacement, not just a neutral in a shop.
          existing.positive||=q&&o.replacement!==null&&o.replacement.certified&&o.replacement.statsDelta>=0&&
            w.before.board.some(c=>c.id===o.replacement!.soldId&&!c.neutral);
          supportOffers.set(key,existing);
        }
      }
      // Predeclared narrow score-screen: native best simple spell, same own
      // legal resources, existing Navigator and >=3 neutral bodies, healthy,
      // no tempo/triple/activation incentive. Compare a conservative bounded
      // half-credit for this actual printed payout against native efficiency.
      if(row.round<9||w.before.hp<15||w.before.board.length!==7||neutralCount(w)<3||coreCount(w,NAV)===0||
        !w.spellPreservesTempo||w.minionCompletesTriple||w.needsBoardMinion||w.nativePrefersSpell||w.plannedActivationId!==null||
        w.minionEfficiency===null||w.spellEfficiency===null||w.bestMinionId===null||w.bestSpellId===null)continue;
      const spell=w.spells.find(s=>s.id===w.bestSpellId);
      if(!spell||!spell.safeSimple||!spell.canBuy||!spell.affordable||spell.currency!=="gold"||spell.cost===null||spell.cost<1||spell.cost>2||
        spell.nativeScore===null||spell.actualPrintedNavigatorStats<24)continue;
      const alternative=(spell.nativeScore+Math.min(24,spell.actualPrintedNavigatorStats)*0.5)/Math.max(1,spell.cost);
      if(alternative<w.minionEfficiency*0.85||w.spellEfficiency>=w.minionEfficiency*0.85)continue;
      const next=w.purchasesBefore<(row.windows[i+1]?.purchasesBefore??row.purchases.length)?row.purchases[w.purchasesBefore]:undefined;
      if(!next||next.kind!=="minion"||next.instanceId!==w.bestMinionId||
        row.purchases.some(p=>p.kind==="tavernSpell"&&p.instanceId===spell.id&&p.definitionId===spell.definitionId))continue;
      const key=rowKey+"/"+spell.id+"/"+spell.definitionId;
      if(!screens.has(key))screens.set(key,{seed:game.seed,seat:row.seat,round:row.round,profile:row.profile,id:spell.id,definitionId:spell.definitionId,
        gold:w.before.gold,neutral:neutralCount(w),printed:spell.actualPrintedNavigatorStats,
        nativeEfficiency:w.spellEfficiency,alternativeEfficiency:alternative,minionEfficiency:w.minionEfficiency,
        actualMinionId:next.instanceId,actualMinionDefinitionId:next.definitionId});
    }
  }
  const offers=[...coreOffers.values()],supports=[...supportOffers.values()],screen=[...screens.values()];
  const screenGames=new Set(screen.map(s=>s.seed)),screenProfiles=new Set(screen.map(s=>s.profile));
  const fates=(xs:typeof offers)=>({count:xs.length,qualified:xs.filter(o=>o.everQualified).length,potentialViable:xs.filter(o=>o.everViable).length,
    certified:xs.filter(o=>o.everCertified).length,bought:xs.filter(o=>o.bought).length,
    boughtQualified:xs.filter(o=>o.bought&&o.everQualified).length,boughtViable:xs.filter(o=>o.bought&&o.everViable).length,
    samePhysicalBoard:xs.filter(o=>o.bought&&o.board).length,samePhysicalHeld:xs.filter(o=>o.bought&&o.held).length,
    otherFate:xs.filter(o=>o.bought&&!o.board&&!o.held).length,unboughtFrozen:xs.filter(o=>!o.bought&&o.frozen).length});
  return {observedRows:observed.size,engineRows,engineGames:engineGames.size,viableRows,viableGames:viableGames.size,viableProfiles:viableSeats.size,naturalMaxNeutral,
    actualCorePurchases,actualCoreSales,battleRows,viableBattles,viableWins,viableTies,viableLosses,
    coreOffers:{guide:fates(offers.filter(o=>o.definitionId===GUIDE)),navigator:fates(offers.filter(o=>o.definitionId===NAV))},
    supports:{count:supports.length,qualified:supports.filter(o=>o.qualified).length,positiveCertified:supports.filter(o=>o.positive).length,
      positiveCertifiedBought:supports.filter(o=>o.positive&&o.bought).length},
    payouts:payoutStats,pulseGames:pulseGames.size,pulseProfiles:pulseSeats.size,guideGames:guideGames.size,guideProfiles:guideSeats.size,navGames:navGames.size,navProfiles:navSeats.size,
    screen:{cases:screen.length,games:screenGames.size,profiles:screenProfiles.size,gameIds:sorted(screenGames),
      gate:screenGames.size>=12&&screenProfiles.size>=4,examples:screen.slice(0,24)}};
}
export function summarizeNeutralDraft(games:readonly Game[]){
  assert.equal(new Set(games.map(g=>g.seed)).size,games.length,"duplicate games");
  return {games:games.length,phases:games.reduce((n,g)=>n+g.phases,0),formalR6Rows:games.reduce((n,g)=>n+g.allRows,0),
    allDecisionWindows:games.reduce((n,g)=>n+g.windows,0),retainedRelevantRows:games.reduce((n,g)=>n+g.rows.length,0),
    mid:summarizeStratum(games,6,8),late:summarizeStratum(games,9,99),end:summarizeStratum(games,12,99),promotion:false};
}
function arg(k:string){const i=process.argv.indexOf(k);assert.ok(i>=0&&process.argv[i+1],"missing "+k);return process.argv[i+1];}
async function run(){
  if(process.argv.includes("--select")){
    const base=resolve(arg("--baseline-dir")),selector=await import(pathToFileURL(resolve(base,"scripts/select-balanced-tribe-seeds.ts")).href);
    const schedule=selector.hashedCandidateSeeds(spec).slice(0,count);
    writeFileSync(arg("--manifest"),JSON.stringify({spec,count,schedule,playedGames:0,screen:"R9+/healthy/full/native-simple-spell-selected/no-tempo-triple-activation/half-credit-cap24/minimum12games4profiles"},null,2)+"\n",{flag:"wx"});return;
  }
  if(process.argv.includes("--verify")){
    const raw=gunzipSync(readFileSync(arg("--archive"))),report=JSON.parse(readFileSync(arg("--report"),"utf8"));
    assert.equal(sha(raw),report.journalSha256);
    const manifest=readFileSync(arg("--manifest"));assert.equal(sha(manifest),report.manifestSha256);
    const games=raw.toString().trim().split("\n").map(l=>JSON.parse(l) as Game);
    assert.deepEqual(games.map(g=>g.seed),JSON.parse(manifest.toString()).schedule);
    assert.deepEqual(summarizeNeutralDraft(games),report.summary);console.log("verified without replay");return;
  }
  const base=resolve(arg("--baseline-dir")),manifestBytes=readFileSync(arg("--manifest"));
  const selector=await import(pathToFileURL(resolve(base,"scripts/select-balanced-tribe-seeds.ts")).href);
  const manifest=JSON.parse(manifestBytes.toString());assert.deepEqual(manifest.spec,spec);assert.equal(manifest.count,count);
  assert.deepEqual(manifest.schedule,selector.hashedCandidateSeeds(spec).slice(0,count));assert.equal(manifest.playedGames,0);
  const old=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href),oldBench=await import(pathToFileURL(resolve(base,"scripts/benchmark-ai-late-game.ts")).href);
  const ledger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href);ledger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});
  const pool=aiLateGamePoolIdentity("frostlamp",S15_V174_ROSTER_VERSION);
  assert.equal(pool.poolHash,"1e38340a4912040beaa8713c62f89807b4814fdb71c562ceef798f1a31d5a560");
  assert.equal(hash(pool),hash(oldBench.aiLateGamePoolIdentity("frostlamp",S15_V174_ROSTER_VERSION)));
  const journal=arg("--journal");writeFileSync(journal,"",{flag:"wx"});const games:Game[]=[];
  for(const seed of manifest.schedule as number[]){
    let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V174_ROSTER_VERSION);
    let parent=oldBench.createAiLateGameBenchmarkGame("frostlamp",seed,S15_V174_ROSTER_VERSION);
    assert.equal(hash(state),hash(parent));const d=createHash("sha256");let phases=0,allRows=0,windows=0;const rows:Row[]=[];
    while(state.phase!=="gameOver"&&phases<80){
      const observed:AiNeutralDraftRow[]=[];
      const next=advanceHeadlessGameWithNeutralDraftDiagnostics(state,r=>observed.push(r));parent=old.advanceHeadlessGame(parent);
      assert.equal(hash(next),hash(parent),"parent parity "+seed+"/"+phases);
      assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(next))),"save rejected");
      const seen=new Set<string>();
      for(const r of observed){
        assert.ok(state.phase==="recruit"&&r.round>=6&&r.seat!=="player-0"&&!seen.has(r.seat));seen.add(r.seat);
        allRows++;windows+=r.decisionCount;
        const b=next.lastRoundBattles.find(b=>b.round===r.round&&(b.playerAId===r.seat||(!b.isGhost&&b.playerBId===r.seat)));
        const battle:Battle=b?{outcome:b.winnerId===null?"tie":b.winnerId===r.seat?"win":"loss",
          initialIds:(b.initialBoards[r.seat]??[]).map(c=>c.instanceId),ghost:b.isGhost}:null;
        const relevant=r.windows.length>0||r.payouts.length>0||r.purchases.some(p=>ids.has(p.definitionId))||r.sales.some(p=>ids.has(p.definitionId))||
          [r.before,r.afterActions,r.afterEndTurn].some(s=>[...s.board,...s.held].some(c=>ids.has(c.definitionId)));
        if(relevant)rows.push({...r,battle});
      }
      if(state.phase==="recruit"&&state.round>=6){
        const expected=state.players.filter(p=>p.id!=="player-0"&&p.alive).map(p=>p.id);
        assert.ok([...seen].every(id=>expected.includes(id)));
      }else assert.equal(seen.size,0);
      phases++;state=next;d.update(hash(next));
    }
    assert.equal(state.phase,"gameOver");const game={seed,phases,allRows,windows,trajectory:d.digest("hex"),rows};games.push(game);
    appendFileSync(journal,JSON.stringify(game)+"\n");console.error("completed",seed,phases,allRows,rows.length,windows);
  }
  const report={spec,pool,manifestSha256:sha(manifestBytes),journalSha256:sha(readFileSync(journal)),summary:summarizeNeutralDraft(games)};
  writeFileSync(arg("--report"),JSON.stringify(report,null,2)+"\n");
  console.log(JSON.stringify(report.summary,null,2));
}
if(import.meta.url===pathToFileURL(process.argv[1]??"").href)await run();
