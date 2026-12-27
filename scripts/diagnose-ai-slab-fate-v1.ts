/** Native Slab sale-before-buy and held acquisition audit, no treatment. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {gunzipSync} from "node:zlib";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {advanceHeadlessGameWithSlabFateDiagnostics,type AiSlabFateRow} from "../lib/game/engine.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {S15_V167_ROSTER_VERSION,S15_STONE_AGE_SLAB_ID as ID} from "../lib/game/s15-rotation-v167.ts";
import {hashedCandidateSeeds} from "./select-balanced-tribe-seeds.ts";
const spec={blockStart:103190001,blockSize:2000,salt:"r183-v167-slab-fate-v1",candidateCount:2000};
const unconditionalCount=24,targetedCount=24;
const sha=(v:string|Buffer)=>createHash("sha256").update(v).digest("hex"),hash=(v:unknown)=>sha(JSON.stringify(v));
function check(v:unknown,m:string):asserts v{if(!v)throw Error(m);}
function arg(k:string):string{const i=process.argv.indexOf(k);check(i>=0&&!!process.argv[i+1],"missing "+k);return process.argv[i+1];}
type Choice={seed:number;stratum:"unconditional"|"norgannon-elemental";event:string|null;elemental:boolean};
type Row=AiSlabFateRow&{battleIds:string[];battle:boolean;ghost:boolean};
type Game=Choice&{steps:number;allRows:number;sha256:string;rows:Row[]};
function schedule():Choice[]{
  const rows:Choice[]=[];let targeted=0;
  for(const [i,seed] of hashedCandidateSeeds(spec).entries()){
    const s=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V167_ROSTER_VERSION),event=s.systemEventId,elemental=s.activeTribes.includes("elemental");
    if(i<unconditionalCount)rows.push({seed,stratum:"unconditional",event,elemental});
    else if(elemental&&event==="system-event-norgannon"){
      rows.push({seed,stratum:"norgannon-elemental",event,elemental});targeted++;
      if(targeted===targetedCount)break;
    }
  }
  check(rows.length===unconditionalCount+targetedCount,"predeclared initial-only stratum unavailable; no retuning");
  return rows;
}
export function summarizeSlabFate(games:readonly Game[]){
  const saleRows:Array<{seed:number;seat:string;round:number;profile:string;sourceId:string;laterId:string|null;strict:boolean;usable:boolean;alreadyUsed:boolean;hasOtherBuff:boolean;laterPurchase:boolean;qualifiedOffer:boolean;inCombat:boolean;hadReceipt:boolean}>=[];
  const blocked=new Map<string,{seed:number;seat:string;profile:string;round:number;id:string}>();
  const heldStart=new Set<string>(),heldEnd=new Set<string>(),deployed=new Set<string>(),boardSeen=new Set<string>();
  let activations=0,receipts=0,windows=0,rowsWithSlab=0,formalSlabPurchases=0,receiptWithGolden=0;
  check(new Set(games.map(g=>g.seed)).size===games.length,"duplicate games");
  for(const g of games){
    check(new Set(g.rows.map(r=>r.round+"/"+r.seat)).size===g.rows.length,"duplicate seat-turn");
    for(const row of g.rows){
      check(row.seat!=="player-0"&&row.round>=9,"outside scope");rowsWithSlab++;
      const key=(id:string)=>g.seed+"/"+row.seat+"/"+id;
      for(const c of row.before.hand)heldStart.add(key(c.id));
      for(const c of row.afterEnd.hand)heldEnd.add(key(c.id));
      for(const b of [...row.before.board,...row.afterEnd.board])if(b.definitionId===ID)boardSeen.add(key(b.instanceId));
      for(const c of row.before.hand)if(row.battleIds.includes(c.id))deployed.add(key(c.id));
      activations+=row.activations.filter(a=>a.sourceDefinitionId===ID).length;receipts+=row.receipts.length;receiptWithGolden+=row.receipts.filter(r=>r.multipliers.includes(3)).length;
      formalSlabPurchases+=row.purchases.filter(p=>p.kind==="minion"&&p.definitionId===ID).length;
      for(const r of row.receipts){
        let a=r.beforeAttack,h=r.beforeHealth;
        for(const m of r.multipliers){check(m===2||m===3,"multiplier");a=(a+30+r.bonusAttack)*m;h=(h+30+r.bonusHealth)*m;}
        check(r.seat===row.seat&&r.round===row.round&&a===r.afterAttack&&h===r.afterHealth,"receipt formula or owner drift");
        check(row.purchases.some(p=>p.kind==="minion"&&p.instanceId===r.instanceId),"receipt not same physical purchase");
      }
      for(const w of row.handWindows){
        windows++;
        // A screen only: native hand action absent, full board with a legal
        // low-growth-loss ordinary sale below native margin, affordable real
        // minion in same shop, and the physical Slab remains held at end.
        const strict=w.healthy&&w.eligible&&!w.golden&&w.boardSize===7&&w.native===null&&
          w.options.length>0&&w.options.every(o=>o.gain<w.margin)&&
          w.options.some(o=>!o.golden&&!o.recurring&&!o.special&&o.growthLoss<=1e-6)&&
          w.offers.some(o=>o.currency==="gold"&&o.cost!==null&&o.cost>0&&o.affordable&&o.canBuy&&o.safe&&o.rawDamage===0&&o.copies===0&&!o.golden)&&
          row.afterEnd.hand.some(c=>c.id===w.id)&&row.battle;
        if(strict)blocked.set(key(w.id)+"/"+row.round,{seed:g.seed,seat:row.seat,profile:row.profile,round:row.round,id:w.id});
      }
      for(const s of row.slabSales){
        check(row.sales.some(x=>x.instanceId===s.sourceId)&&s.purchasesBefore<=row.purchases.length&&!s.boardAfterIds.includes(s.sourceId),"not actual sale");
        const first=row.purchases.slice(s.purchasesBefore).find(p=>p.kind==="minion"),offer=first?s.afterOffers.find(o=>o.id===first.instanceId&&o.definitionId===first.definitionId):undefined;
        const qualifiedOffer=!!(first&&offer&&first.currency==="gold"&&offer.currency==="gold"&&first.cost===offer.cost&&offer.cost>0&&offer.canBuy&&offer.affordable&&offer.safe&&offer.rawDamage===0&&offer.copies===0&&!offer.golden);
        const inCombat=!!(first&&row.battle&&row.battleIds.includes(first.instanceId)&&row.afterEnd.board.some(b=>b.instanceId===first.instanceId&&!b.golden));
        const hadReceipt=!!first&&row.receipts.some(r=>r.instanceId===first.instanceId);
        const strict=s.usable&&s.affordable&&!s.usedThisTurn&&!s.golden&&s.pendingBefore===0&&s.pendingAfter===0&&qualifiedOffer&&inCombat&&!hadReceipt;
        saleRows.push({seed:g.seed,seat:row.seat,round:row.round,profile:row.profile,sourceId:s.sourceId,laterId:first?.instanceId??null,strict,usable:s.usable,alreadyUsed:s.usedThisTurn,hasOtherBuff:s.pendingBefore>0||s.pendingAfter>0,laterPurchase:!!first,qualifiedOffer,inCombat,hadReceipt});
      }
    }
  }
  const strict=saleRows.filter(s=>s.strict),blockedRows=[...blocked.values()];
  const saleGames=new Set(strict.map(s=>s.seed)).size,saleProfiles=new Set(strict.map(s=>s.profile)).size;
  const blockedGames=new Set(blockedRows.map(s=>s.seed)).size,blockedProfiles=new Set(blockedRows.map(s=>s.profile)).size;
  return {games:games.length,phases:games.reduce((n,g)=>n+g.steps,0),allRows:games.reduce((n,g)=>n+g.allRows,0),rowsWithSlab,heldStart:heldStart.size,heldEnd:heldEnd.size,deployedFromStartHand:deployed.size,boardSeen:boardSeen.size,
    formalSlabPurchases,activations,receipts,receiptWithGolden,handWindows:windows,blockedWindows:blockedRows.length,blockedGames,blockedProfiles,blockedGate:blockedGames>=12&&blockedProfiles>=4,
    sales:saleRows.length,strictSale:strict.length,saleGames,saleProfiles,saleGate:saleGames>=12&&saleProfiles>=4,saleRows,blockedRows,promotion:false};
}
async function run(){
  if(process.argv.includes("--select")){
    writeFileSync(arg("--manifest"),JSON.stringify({spec,unconditionalCount,targetedCount,playedGames:0,schedule:schedule()},null,2)+"\n",{flag:"wx"});return;
  }
  if(process.argv.includes("--verify")){
    const raw=gunzipSync(readFileSync(arg("--archive"))),report=JSON.parse(readFileSync(arg("--report"),"utf8"));
    check(sha(raw)===report.journalSha256,"archive hash");const games=raw.toString().trim().split("\n").map(l=>JSON.parse(l) as Game);
    check(hash(summarizeSlabFate(games))===hash(report.summary),"report drift");console.log("verified without replay");return;
  }
  const protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));check(hash(protocol.spec)===hash(spec)&&protocol.maxPhases===80,"frozen spec");
  for(const [p,h] of Object.entries(protocol.candidateFilesSha256))check(sha(readFileSync(p))===h,"candidate drift "+p);
  const base=resolve(arg("--baseline-dir"));for(const [p,h] of Object.entries(protocol.baselineFilesSha256))check(sha(readFileSync(resolve(base,p)))===h,"parent drift "+p);
  const old=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href),oldBench=await import(pathToFileURL(resolve(base,"scripts/benchmark-ai-late-game.ts")).href);
  const ledger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href);ledger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});
  const manifest=readFileSync(arg("--manifest"),"utf8"),m=JSON.parse(manifest);
  check(sha(manifest)===protocol.manifestSha256&&hash(m.spec)===hash(spec)&&m.playedGames===0&&hash(m.schedule)===hash(schedule()),"manifest drift");
  const pool=aiLateGamePoolIdentity("frostlamp",S15_V167_ROSTER_VERSION);
  check(pool.poolHash===protocol.poolHash&&hash(pool)===hash(oldBench.aiLateGamePoolIdentity("frostlamp",S15_V167_ROSTER_VERSION)),"pool drift");
  const journal=arg("--journal");writeFileSync(journal,"",{flag:"wx"});const games:Game[]=[];
  for(const choice of m.schedule as Choice[]){
    const {seed}=choice;let s=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V167_ROSTER_VERSION),parent=oldBench.createAiLateGameBenchmarkGame("frostlamp",seed,S15_V167_ROSTER_VERSION),steps=0,allRows=0;
    check(hash(s)===hash(parent),"parent initial drift");const d=createHash("sha256").update(hash(s)),rows:Row[]=[];
    while(s.phase!=="gameOver"&&steps<80){
      const observed:AiSlabFateRow[]=[];
      const next=advanceHeadlessGameWithSlabFateDiagnostics(s,r=>observed.push(r));parent=old.advanceHeadlessGame(parent);
      check(hash(next)===hash(parent),"parent phase drift "+seed+"/"+steps);
      if(s.phase==="recruit"&&s.round>=9){
        // A recruit-phase elimination can end the game before later shuffled
        // seats act. Every observed row must be a unique live native seat.
        const expected=s.players.filter(p=>p.id!=="player-0"&&p.alive).map(p=>p.id);
        check(new Set(observed.map(r=>r.seat)).size===observed.length&&observed.every(r=>expected.includes(r.seat)),"seat coverage");
        if(next.phase!=="gameOver")check(expected.every(id=>observed.some(r=>r.seat===id)||!next.players.find(p=>p.id===id)?.alive),"missing surviving seat");
        allRows+=observed.length;
        for(const r of observed.filter(r=>r.before.hand.length||r.afterEnd.hand.length||r.before.board.some(b=>b.definitionId===ID)||r.afterEnd.board.some(b=>b.definitionId===ID)||r.handWindows.length||r.slabSales.length||r.activations.some(a=>a.sourceDefinitionId===ID)||r.receipts.length||r.purchases.some(p=>p.definitionId===ID))){
          const battle=next.lastRoundBattles.find(b=>b.round===r.round&&(b.playerAId===r.seat||(!b.isGhost&&b.playerBId===r.seat)));
          rows.push({...r,battleIds:battle?.initialBoards[r.seat]?.map(c=>c.instanceId)??[],battle:!!battle,ghost:battle?.isGhost??false});
        }
      }else check(!observed.length,"outside scope");
      s=next;steps++;d.update(hash(s));
    }
    check(s.phase==="gameOver"&&parent.phase==="gameOver","truncated "+seed);
    const g={...choice,steps,allRows,sha256:d.digest("hex"),rows};games.push(g);appendFileSync(journal,JSON.stringify(g)+"\n");console.error("complete",seed,choice.stratum,steps,allRows,rows.length);
  }
  const report={spec,pool,manifestSha256:protocol.manifestSha256,protocolSha256:sha(readFileSync(arg("--protocol"))),journalSha256:sha(readFileSync(journal)),summary:summarizeSlabFate(games)};
  writeFileSync(arg("--report"),JSON.stringify(report,null,2)+"\n");console.log(JSON.stringify(report.summary,null,2));
}
if(import.meta.url===pathToFileURL(process.argv[1]??"").href)await run();
