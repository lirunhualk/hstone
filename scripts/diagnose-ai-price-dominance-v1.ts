/** R219 observational native price/zero-direct-spell funnel; no policy arm. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {advanceHeadlessGameWithShopFunnelDiagnostics,type AiShopFunnelRow,type AiShopDecisionWindow} from "../lib/game/engine.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {LIVE_ROSTER_VERSION} from "../lib/game/content.ts";
const spec={blockStart:103580001,blockSize:2000,salt:"r219-v187-price-dominance-v1",candidateCount:2000,selectCount:24};
const sha=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex"),hash=(x:unknown)=>sha(JSON.stringify(x));
function arg(k:string):string{const i=process.argv.indexOf(k);assert.ok(i>=0&&process.argv[i+1],"missing "+k);return process.argv[i+1];}
const base=resolve(arg("--baseline-dir")),selector=await import(pathToFileURL(resolve(base,"scripts/select-balanced-tribe-seeds.ts")).href),ledger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href);
ledger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});
const schedule=(selector.hashedCandidateSeeds(spec) as number[]).slice(0,spec.selectCount);
assert.equal(new Set(schedule).size,spec.selectCount);
if(process.argv.includes("--select")){
  writeFileSync(arg("--manifest"),JSON.stringify({spec,schedule,playedGames:0,maxPhases:80,gate:{minGames:12,all7Profiles:true}},null,2)+"\n",{flag:"wx"});process.exit(0);
}
type Entry={windowIndex:number;actions:number;gold:number;kind:"equivalent-minion"|"zero-direct-spell";id:string;definitionId:string;
  selectedId:string|null;actualNextPurchases:AiShopFunnelRow["purchases"];actualNextSales:AiShopFunnelRow["sales"];actualNextRefreshes:AiShopFunnelRow["refreshes"];
  actualSameTurnPurchases:AiShopFunnelRow["purchases"];presentNext:boolean;presentFinal:boolean;observedQuote:number;
  strict:boolean;facts:Record<string,unknown>};
type Row={seat:string;profile:string;round:number;tier:number;windows:number;rankChosen:number;allGoldQuote:number;stableZeroDirect:number;entries:Entry[]};
type Game={seed:number;phases:number;trajectory:string;rows:Row[]};
function inspect(row:AiShopFunnelRow):Row|null{
  if(row.round<9)return null;
  const out:Row={seat:row.seat,profile:row.profile,round:row.round,tier:row.before.tier,windows:0,rankChosen:0,allGoldQuote:0,stableZeroDirect:0,entries:[]};
  const contains=(w:AiShopDecisionWindow,id:string)=>w.offers.some(c=>c.id===id)||w.spells.some(c=>c.id===id);
  const seen=new Set<string>();
  const spellEntries=new Map<string,Entry>();
  for(const [i,w] of row.windows.entries()){
    if(w.tier<4||w.boardSize!==7||w.handSize>=10)continue;
    assert.ok(w.priceAudit);out.windows++;
    const next=row.windows[i+1],purchases=row.purchases.slice(w.purchasesBefore,next?.purchasesBefore??row.purchases.length),
      sales=row.sales.slice(w.salesBefore,next?.salesBefore??row.sales.length),refreshes=row.refreshes.slice(w.refreshesBefore,next?.refreshesBefore??row.refreshes.length);
    const selected=w.offers.find(o=>o.id===w.bestMinionId);
    if(selected){out.rankChosen++;if(selected.currency==="gold")out.allGoldQuote++;}
    const common=(kind:Entry["kind"],id:string,definitionId:string,quote:number,strict:boolean,facts:Record<string,unknown>):Entry=>({
      windowIndex:i,actions:w.actions,gold:w.gold,kind,id,definitionId,selectedId:w.bestMinionId,
      actualNextPurchases:purchases,actualNextSales:sales,actualNextRefreshes:refreshes,
      actualSameTurnPurchases:row.purchases.filter(p=>p.instanceId===id&&p.definitionId===definitionId),
      presentNext:next?contains(next,id):row.afterActionShopIds.includes(id),
      presentFinal:row.afterEndTurnShopIds.includes(id),observedQuote:quote,strict,facts});
    const chosenPrice=w.priceAudit.comparableMinions.find(c=>c.id===selected?.id);
    if(selected&&chosenPrice&&selected.rankScore!==null&&selected.cost!==null&&selected.cost>0&&
      !chosenPrice.heldSamePrint&&selected.bestReplacement&&purchases.some(p=>p.kind==="minion"&&p.instanceId===selected.id&&p.definitionId===selected.definitionId&&p.currency==="gold"&&p.cost===selected.cost)){
      for(const cheaper of w.priceAudit.comparableMinions){
        if(cheaper.id===chosenPrice.id||cheaper.key!==chosenPrice.key||cheaper.heldSamePrint)continue;
        const alt=w.offers.find(c=>c.id===cheaper.id);assert.ok(alt);
        if(alt.cost===null||alt.cost>=selected.cost||alt.rankScore!==selected.rankScore||alt.bestReplacement?.soldId!==selected.bestReplacement.soldId||
          alt.bestReplacement?.gain!==selected.bestReplacement.gain||alt.bestReplacement?.growthLoss!==selected.bestReplacement.growthLoss)continue;
        const k="minion/"+selected.id+"/"+alt.id;if(seen.has(k))continue;seen.add(k);
        const strict=w.plannedActivationId===null&&w.protectedShopId===null&&selected.safeToPlay===true&&alt.safeToPlay===true&&
          w.offers.every(o=>!(o.canBuy&&o.copies>=2))&&sales.some(s=>s.instanceId===selected.bestReplacement!.soldId)&&
          !row.purchases.some(p=>p.instanceId===alt.id);
        out.entries.push(common("equivalent-minion",alt.id,alt.definitionId,alt.cost,strict,
          {selected:{...selected},alternative:{...alt},payloadSha:sha(cheaper.key),attack:cheaper.attack,health:cheaper.health,
            selectedBankerSaved:chosenPrice.bankerSaved,alternativeBankerSaved:cheaper.bankerSaved,refundActual:sales.find(s=>s.instanceId===selected.bestReplacement!.soldId)?.refund??null,
            savedPotential:selected.cost-alt.cost,holdSame:false}));
      }
    }
    for(const z of w.priceAudit.zeroDirectSpells){
      if(z.stablePrice&&z.printedPositive)out.stableZeroDirect++;
      const k="spell/"+z.id+"/"+z.definitionId;
      if(purchases.some(p=>p.instanceId===z.id))continue;
      const same=row.purchases.filter(p=>p.instanceId===z.id&&p.definitionId===z.definitionId);
      const presentNext=next?contains(next,z.id):row.afterActionShopIds.includes(z.id);
      const presentFinal=row.afterEndTurnShopIds.includes(z.id);
      // A real interval containing a refresh and disappearance is not a
      // causal attribution. Alternatively observe an unfrozen end offer.
      const lostInterval=refreshes.length>0&&!presentNext;
      const unfrozenEnd=!next&&presentFinal&&!row.frozen;
      const nativeOther=purchases.some(p=>p.cost>0&&p.currency==="gold")||lostInterval||unfrozenEnd;
      if(!nativeOther)continue;
      const strict=z.stablePrice&&z.printedPositive&&!z.hasDreamRisk&&same.length===0&&w.protectedShopId===null&&w.plannedActivationId===null&&
        !w.offers.some(o=>o.canBuy&&o.copies>=2)&&(lostInterval||unfrozenEnd);
      const entry=common("zero-direct-spell",z.id,z.definitionId,0,strict,{...z,lostInterval,unfrozenEnd,neverBought:same.length===0,
        receivedInFinalHand:row.afterEndTurnHandIds.includes(z.id),nativeBestSpell:w.bestSpellId,nativeActivation:w.plannedActivationId});
      const old=spellEntries.get(k);if(!old||(!old.strict&&entry.strict))spellEntries.set(k,entry);
    }
  }
  out.entries.push(...spellEntries.values());
  return out.windows?out:null;
}
function summarize(games:Game[]){
  assert.deepEqual(games.map(g=>g.seed),schedule);
  const rs=games.flatMap(g=>g.rows.map(row=>({seed:g.seed,row})));
  const es=rs.flatMap(({seed,row})=>row.entries.map(entry=>({seed,seat:row.seat,profile:row.profile,round:row.round,entry})));
  const group=(kind:Entry["kind"])=>{
    const all=es.filter(e=>e.entry.kind===kind),strict=all.filter(e=>e.entry.strict),profiles=Object.fromEntries([...new Set(strict.map(e=>e.profile))].sort().map(p=>[p,strict.filter(e=>e.profile===p).length])),
      independentGames=new Set(strict.map(e=>e.seed)).size;
    return {all:all.length,strict:strict.length,independentGames,profiles,seatTurns:new Set(strict.map(e=>[e.seed,e.seat,e.round].join("/"))).size,
      entersDevelopment:independentGames>=12&&Object.keys(profiles).length===7,examples:strict.slice(0,8)};
  };
  return {games:games.length,phases:games.reduce((n,g)=>n+g.phases,0),rows:rs.length,windows:rs.reduce((n,g)=>n+g.row.windows,0),
    rankChosen:rs.reduce((n,g)=>n+g.row.rankChosen,0),goldSelected:rs.reduce((n,g)=>n+g.row.allGoldQuote,0),
    stableZeroDirectWindows:rs.reduce((n,g)=>n+g.row.stableZeroDirect,0),equivalentMinion:group("equivalent-minion"),zeroDirectSpell:group("zero-direct-spell"),promotion:false};
}
const manifest=readFileSync(arg("--manifest")),protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
assert.deepEqual(JSON.parse(manifest.toString()).schedule,schedule);assert.equal(sha(manifest),protocol.manifestSha256);
if(process.argv.includes("--verify")){
  const raw=gunzipSync(readFileSync(arg("--archive"))),report=JSON.parse(readFileSync(arg("--report"),"utf8"));
  assert.equal(sha(raw),report.rawSha256);assert.deepEqual(summarize(raw.toString().trim().split("\n").map(l=>JSON.parse(l))),report.summary);
  console.log("verified without replay");process.exit(0);
}
for(const [f,h] of Object.entries(protocol.candidateFilesSha256))assert.equal(sha(readFileSync(f)),h,"candidate drift "+f);
for(const [f,h] of Object.entries(protocol.baselineFilesSha256))assert.equal(sha(readFileSync(resolve(base,f))),h,"parent drift "+f);
const parent=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href),parentBench=await import(pathToFileURL(resolve(base,"scripts/benchmark-ai-late-game.ts")).href);
const pool=aiLateGamePoolIdentity("frostlamp",LIVE_ROSTER_VERSION);assert.equal(pool.poolHash,protocol.poolHash);
assert.deepEqual(pool,parentBench.aiLateGamePoolIdentity("frostlamp",LIVE_ROSTER_VERSION));
const journal=arg("--journal");writeFileSync(journal,"",{flag:"wx"});const games:Game[]=[];
for(const seed of schedule){
  let s=createAiLateGameBenchmarkGame("frostlamp",seed,LIVE_ROSTER_VERSION),p=parentBench.createAiLateGameBenchmarkGame("frostlamp",seed,LIVE_ROSTER_VERSION),phases=0;
  assert.equal(hash(s),hash(p));const traj=createHash("sha256").update(hash(s)),rows:Row[]=[];
  while(s.phase!=="gameOver"&&phases<80){
    const observed:AiShopFunnelRow[]=[];
    const next=advanceHeadlessGameWithShopFunnelDiagnostics(s,r=>observed.push(r),true);
    p=parent.advanceHeadlessGame(p);assert.equal(hash(next),hash(p),"native parity "+seed+"/"+phases);
    if(s.phase==="recruit"&&s.round>=6)assert.deepEqual(observed.map(r=>r.seat).sort(),s.players.filter(x=>x.id!=="player-0"&&x.alive).map(x=>x.id).sort());
    for(const o of observed){const row=inspect(o);if(row)rows.push(row);}
    s=next;phases++;traj.update(hash(s));
  }
  assert.equal(s.phase,"gameOver");assert.equal(p.phase,"gameOver");
  const game={seed,phases,trajectory:traj.digest("hex"),rows};games.push(game);appendFileSync(journal,JSON.stringify(game)+"\n");
  console.error(seed,phases,rows.reduce((n,r)=>n+r.windows,0),rows.flatMap(r=>r.entries).filter(e=>e.strict).map(e=>e.kind));
}
const summary=summarize(games);writeFileSync(arg("--report"),JSON.stringify({spec,pool,manifestSha256:sha(manifest),rawSha256:sha(readFileSync(journal)),summary},null,2)+"\n");console.log(JSON.stringify(summary,null,2));
