/** Actual transaction snapshots for paid buy→play→sell sequences, never a value oracle. */
import {createHash} from "node:crypto";
import {appendFileSync,closeSync,existsSync,openSync,readFileSync,writeFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {S15_V114_ROSTER_VERSION} from "../lib/game/content.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics,type AiRecruitFlowRow,type AiPaidCycleTransaction} from "../lib/game/engine.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {verifyBalancedSeedManifest} from "./verify-balanced-seed-manifest.ts";

const sha=(v:string|Buffer)=>createHash("sha256").update(v).digest("hex");
const seats=Array.from({length:7},(_,i)=>"player-"+(i+1));
type Cycle={id:string;seat:string;profile:string;round:number;buy:AiPaidCycleTransaction;play:AiPaidCycleTransaction|null;sell:AiPaidCycleTransaction;
  nested:boolean;endBoardIds:string[];endHandIds:string[];combatInitialIds:string[];ghost:boolean;};
type Round={seat:string;profile:string;round:number;positiveGoldLateBuys:number;buyCount:number;saleCount:number;cycleCount:number;
  transactionsSha256:string;cycles:Cycle[];};
type Game={seed:number;phases:number;trajectorySha256:string;rounds:Round[];};
const key=(x:{id:string;definitionId:string;currency:string|null;cost:number})=>[x.id,x.definitionId,x.currency,x.cost].join("/");
const saleKey=(x:{id:string;definitionId:string;refund:number})=>[x.id,x.definitionId,x.refund].join("/");
const sum=(values:number[])=>values.reduce((a,b)=>a+b,0);
const unique=(xs:string[])=>new Set(xs).size===xs.length;
export function extractPaidCycles(row:AiRecruitFlowRow,initialIds:string[],ghost:boolean):Round{
  const actual=row.cycleTransactions;
  if(!actual||!row.cycleEndHandIds)throw Error("paid cycle capture absent");
  if(actual.some((a,i)=>a.index!==i||a.parent!==null&&(a.parent<0||a.parent>=i)))throw Error("invalid transaction sequence");
  const buys=actual.filter(a=>a.kind==="buy"),sales=actual.filter(a=>a.kind==="sell");
  if(JSON.stringify(buys.map(key).sort())!==JSON.stringify(row.purchases.filter(p=>p.kind==="minion").map(p=>key({...p,id:p.instanceId})).sort())||
    JSON.stringify(sales.map(saleKey).sort())!==JSON.stringify(row.sales.map(s=>saleKey({...s,id:s.instanceId})).sort())||
    !unique(buys.map(b=>b.id))||!unique(sales.map(s=>s.id)))throw Error("independent actual quote/sale coverage mismatch");
  const endBoardIds=row.afterEndTurn.board.map(c=>c.instanceId),endHandIds=row.cycleEndHandIds;
  const eligible=buys.filter(b=>row.round>=9&&b.tier>=4&&b.currency==="gold"&&b.cost>0&&!ghost);
  const cycles=eligible.flatMap(buy=>{
    const sell=sales.find(s=>s.id===buy.id&&s.index>buy.index);
    if(!sell)return [];
    const play=actual.find(p=>p.kind==="play"&&p.id===buy.id&&p.index>buy.index&&p.index<sell.index)??null;
    const center=[buy,play,sell].filter(x=>x!==null);
    const nested=center.some(a=>a.parent!==null||actual.some(b=>b.parent===a.index));
    return [{id:buy.id,seat:row.seat,profile:row.profile,round:row.round,buy,play,sell,nested,endBoardIds,endHandIds,combatInitialIds:initialIds,ghost}];
  });
  return {seat:row.seat,profile:row.profile,round:row.round,positiveGoldLateBuys:eligible.length,buyCount:buys.length,saleCount:sales.length,
    cycleCount:cycles.length,transactionsSha256:sha(JSON.stringify(actual)),cycles};
}
function validateCycle(c:Cycle){
  if(!seats.includes(c.seat)||c.round<9||c.ghost||c.buy.kind!=="buy"||c.buy.id!==c.id||c.buy.tier<4||
    c.buy.currency!=="gold"||c.buy.cost<=0||c.sell.kind!=="sell"||c.sell.id!==c.id||c.sell.index<=c.buy.index||
    c.play&&(c.play.kind!=="play"||c.play.id!==c.id||c.play.index<=c.buy.index||c.play.index>=c.sell.index)||
    c.endBoardIds.includes(c.id)||c.endHandIds.includes(c.id)||c.combatInitialIds.includes(c.id))throw Error("invalid physical cycle");
  for(const a of [c.buy,c.play,c.sell].filter(x=>x!==null)){
    if(!unique([...a.before.board,...a.before.hand].map(m=>m.id))||!unique([...a.after.board,...a.after.hand].map(m=>m.id))||
      !Number.isSafeInteger(a.cost)||a.cost<0||!Number.isSafeInteger(a.refund)||a.refund<0)throw Error("invalid transaction snapshot");
  }
}
export function classifyPaidCycle(c:Cycle){
  validateCycle(c);
  if(!c.play)return {status:"no-play" as const};
  if(c.sell.origin==="spell")return {status:"spell-sale" as const};
  if(c.nested||c.buy.definitionId!==c.play.definitionId||c.buy.definitionId!==c.sell.definitionId||[c.buy,c.play,c.sell].some(a=>a.parent!==null||a.before.pending||a.after.pending))return {status:"nested-or-pending" as const};
  const actions=[c.buy,c.play,c.sell],newIds=new Set<string>(),counterIds=new Set<string>(),statDelta=new Map<string,number>();
  let keywordGains=0,keywordLosses=0,attachmentsAdded=0;
  const persistent:Record<string,number>={};
  for(const a of actions){
    const before=new Map([...a.before.board,...a.before.hand].map(m=>[m.id,m]));
    for(const card of [...a.after.board,...a.after.hand]){
      if(card.id===c.id)continue;
      const prev=before.get(card.id);
      if(!prev){newIds.add(card.id);continue;}
      if(card.definitionId!==prev.definitionId||card.kind!==prev.kind){counterIds.add(card.id);continue;}
      statDelta.set(card.id,(statDelta.get(card.id)??0)+card.stats-prev.stats);
      const pre=new Set(prev.keywords.split(",").filter(Boolean)),post=new Set(card.keywords.split(",").filter(Boolean));
      keywordGains+=[...post].filter(k=>!pre.has(k)).length;
      keywordLosses+=[...pre].filter(k=>!post.has(k)).length;
      attachmentsAdded+=Math.max(0,card.attachments-prev.attachments);
      if(card.counterState!==prev.counterState||card.golden!==prev.golden)counterIds.add(card.id);
    }
    for(const k of Object.keys(a.before.persistent)){
      if(!Object.hasOwn(a.after.persistent,k))throw Error("missing persistent counter");
      persistent[k]=(persistent[k]??0)+a.after.persistent[k]-a.before.persistent[k];
    }
  }
  const delta=(k:"gold"|"maxGold"|"nextGold"|"freeRefreshes"|"health"|"armor"|"battlecries")=>sum(actions.map(a=>a.after[k]-a.before[k]));
  const netGold=delta("gold"),otherGold=netGold+c.buy.cost-c.sell.refund;
  const final=new Set([...c.endBoardIds,...c.endHandIds]),initial=new Set(c.combatInitialIds);
  const newAtEnd=[...newIds].filter(id=>final.has(id)).length,newAtCombat=[...newIds].filter(id=>initial.has(id)).length;
  const boardRetainedDelta=sum([...statDelta].filter(([id])=>initial.has(id)).map(([,n])=>n));
  const otherRetainedDelta=sum([...statDelta].filter(([id])=>final.has(id)).map(([,n])=>n));
  const persistentPositive=Object.values(persistent).some(x=>x>0);
  const positiveSignal=otherGold>0||delta("maxGold")>0||delta("nextGold")>0||delta("freeRefreshes")>0||
    delta("health")+delta("armor")>0||newIds.size>0||[...statDelta.values()].some(n=>n>0)||keywordGains>0||attachmentsAdded>0||persistentPositive;
  const unvaluedSignal=counterIds.size>0||delta("battlecries")!==0;
  return {status:"direct" as const,netGold,otherGold,refund:c.sell.refund,cost:c.buy.cost,
    nextGold:delta("nextGold"),maxGold:delta("maxGold"),freeRefreshes:delta("freeRefreshes"),health:delta("health"),armor:delta("armor"),battlecries:delta("battlecries"),
    addedIds:newIds.size,newAtEnd,newAtCombat,boardRetainedDelta,otherRetainedDelta,positiveSignal,unvaluedSignal,
    keywordGains,keywordLosses,attachmentsAdded,persistent,counterChanged:counterIds.size,
    otherAffordableQuotes:c.buy.visibleQuotes.filter(q=>q.id!==c.id&&q.affordable&&q.currency==="gold").length};
}
function bucket(){return {cycles:0,direct:0,noPlay:0,spellSale:0,nestedOrPending:0,cost:0,refund:0,netGold:0,otherGold:0,nextGold:0,maxGold:0,freeRefreshes:0,
  battlecries:0,addedIds:0,newAtEnd:0,newAtCombat:0,boardRetainedDelta:0,nonnegativeGold:0,positiveSignal:0,unvaluedOnly:0,
  noTrackedSignalNegativeGold:0,noTrackedSignalNegativeGoldWithOtherQuote:0};}
type Bucket=ReturnType<typeof bucket>;
function add(b:Bucket,c:Cycle){
  b.cycles++;
  const r=classifyPaidCycle(c);
  if(r.status!=="direct"){if(r.status==="no-play")b.noPlay++;else if(r.status==="spell-sale")b.spellSale++;else b.nestedOrPending++;return;}
  b.direct++;
  for(const k of ["cost","refund","netGold","otherGold","nextGold","maxGold","freeRefreshes","battlecries","addedIds","newAtEnd","newAtCombat","boardRetainedDelta"] as const)b[k]+=r[k];
  b.nonnegativeGold+=Number(r.netGold>=0);b.positiveSignal+=Number(r.positiveSignal);b.unvaluedOnly+=Number(!r.positiveSignal&&r.unvaluedSignal);
  const gap=r.netGold<0&&!r.positiveSignal&&!r.unvaluedSignal;
  b.noTrackedSignalNegativeGold+=Number(gap);b.noTrackedSignalNegativeGoldWithOtherQuote+=Number(gap&&r.otherAffordableQuotes>0);
}
export function summarizePaidCycles(games:Game[]){
  const seen=new Set<number>(),total=bucket(),bySeat:Record<string,Bucket>={},byDefinition:Record<string,Bucket>={};
  let phases=0,rounds=0,positiveGoldLateBuys=0,buyCount=0,saleCount=0;
  const gaps:Array<{seed:number;seat:string;round:number;id:string;definitionId:string;cost:number;otherAffordableQuotes:number}>=[];
  for(const g of games){
    if(seen.has(g.seed)||!Number.isInteger(g.phases)||g.phases<1||g.phases>80||!/^[a-f0-9]{64}$/.test(g.trajectorySha256))throw Error("invalid game");
    seen.add(g.seed);phases+=g.phases;
    const roundKeys=new Set<string>();
    for(const row of g.rounds){
      const k=row.seat+"/"+row.round;
      if(!seats.includes(row.seat)||roundKeys.has(k)||row.cycleCount!==row.cycles.length||row.positiveGoldLateBuys<row.cycleCount||
        !/^[a-f0-9]{64}$/.test(row.transactionsSha256)||!unique(row.cycles.map(c=>c.id)))throw Error("invalid recruit row");
      roundKeys.add(k);rounds++;positiveGoldLateBuys+=row.positiveGoldLateBuys;buyCount+=row.buyCount;saleCount+=row.saleCount;
      for(const c of row.cycles){
        if(c.seat!==row.seat||c.round!==row.round||c.profile!==row.profile)throw Error("cycle identity mismatch");
        for(const b of [total,bySeat[c.seat]??=bucket(),byDefinition[c.buy.definitionId]??=bucket()])add(b,c);
        const r=classifyPaidCycle(c);
        if(r.status==="direct"&&r.netGold<0&&!r.positiveSignal&&!r.unvaluedSignal)gaps.push({seed:g.seed,seat:c.seat,round:c.round,id:c.id,definitionId:c.buy.definitionId,cost:r.cost,otherAffordableQuotes:r.otherAffordableQuotes});
      }
    }
  }
  return {games:games.length,phases,rounds,positiveGoldLateBuys,buyCount,saleCount,total,bySeat,byDefinition,gaps,
    gate:{requiredWindows:20,requiredSeats:7,observedWindows:new Set(gaps.filter(g=>g.otherAffordableQuotes>0).map(g=>g.seed+"/"+g.seat+"/"+g.round)).size,observedSeats:new Set(gaps.filter(g=>g.otherAffordableQuotes>0).map(g=>g.seat)).size},
    interpretation:"Actual same-recruit positive-gold purchases from R9 tier4+ with direct physical play and sale. Local deltas only, no credit for unrelated intervening actions; direct sale omits outer post-sale gold-threshold hook; spell/nested/pending separated. Stats minus explicit temporary stats, counters and new IDs are signals, not value. Missing signals do not establish waste; quoted alternatives are not certified better. No policy candidate or win-rate claims."};
}
export function verifyPaidCycleArchive(raw:Buffer,manifestText:string,manifestSha:string){
  if(sha(manifestText)!==manifestSha)throw Error("manifest SHA mismatch");
  const m=JSON.parse(manifestText);
  if(m.protocol!=="hstone-initial-tribe-v1"||m.playedGames!==0||m.onlyInitialPublicTribes!==true||m.rules?.rosterVersion!==S15_V114_ROSTER_VERSION||!Array.isArray(m.selected))throw Error("invalid manifest");
  const records=raw.toString().trimEnd().split("\n").map(l=>JSON.parse(l)),report=records.pop();
  if(report?.kind!=="summary"||report.protocol!=="actual-paid-cycle-value-v1"||report.manifestSha256!==manifestSha||
    JSON.stringify(report.rules)!==JSON.stringify(m.rules)||records.some(x=>x.kind!=="complete"))throw Error("archive provenance mismatch");
  if(JSON.stringify(records.map(x=>x.game.seed))!==JSON.stringify(m.selected.map((x:{seed:number})=>x.seed)))throw Error("archive schedule mismatch");
  if(JSON.stringify(summarizePaidCycles(records.map(x=>x.game)))!==JSON.stringify(report.summary))throw Error("summary mismatch");
  return report;
}
if(import.meta.url===pathToFileURL(process.argv[1]??"").href){
  const read=(name:string)=>{const i=process.argv.indexOf(name);if(i<0||!process.argv[i+1])throw Error("missing "+name);return process.argv[i+1];};
  if(process.argv.includes("--verify-gzip")){
    const gz=readFileSync(read("--verify-gzip"));if(sha(gz)!==read("--gzip-sha256"))throw Error("gzip SHA mismatch");
    const raw=gunzipSync(gz);if(sha(raw)!==read("--raw-sha256"))throw Error("raw SHA mismatch");
    console.log(JSON.stringify(verifyPaidCycleArchive(raw,readFileSync(read("--seed-manifest"),"utf8"),read("--manifest-sha256")),null,2));
  }else{
    const roster=S15_V114_ROSTER_VERSION,path=read("--journal");
    if(existsSync(path))throw Error("journal exists; never replay consumed seeds");
    const manifest=verifyBalancedSeedManifest(readFileSync(read("--seed-manifest"),"utf8"),read("--manifest-sha256"),roster);
    closeSync(openSync(path,"wx"));const games:Game[]=[];
    for(const seed of manifest.schedule){
      const rounds:Round[]=[];let state=createAiLateGameBenchmarkGame("frostlamp",seed,roster),phases=0;
      const digest=createHash("sha256");
      for(;state.phase!=="gameOver"&&phases<80;phases++){
        const rows:AiRecruitFlowRow[]=[];
        const measured=advanceHeadlessGameWithRecruitFlowDiagnostics(state,r=>rows.push(r),true);
        const ordinary=advanceHeadlessGameWithRecruitFlowDiagnostics(state,()=>{});
        const exact=sha(JSON.stringify(measured));
        if(exact!==sha(JSON.stringify(ordinary))||(!games.length&&exact!==sha(JSON.stringify(advanceHeadlessGame(state)))))throw Error("observer state divergence "+seed+"/"+phases);
        digest.update(exact);
        if(state.phase==="recruit"){
          const expected=state.players.filter(p=>p.alive&&!p.isHuman).map(p=>p.id).sort();
          if(JSON.stringify(rows.map(r=>r.seat).sort())!==JSON.stringify(expected))throw Error("missing/doubled recruit");
        }else if(rows.length)throw Error("observer ran outside recruit");
        for(const r of rows.filter(r=>seats.includes(r.seat))){
          const battle=measured.lastRoundBattles.find(b=>b.round===r.round&&(b.playerAId===r.seat||(!b.isGhost&&b.playerBId===r.seat)));
          if(!battle)throw Error("missing actual combat");
          rounds.push(extractPaidCycles(r,battle.initialBoards[r.seat].map(c=>c.instanceId),battle.isGhost));
        }
        state=measured;
      }
      if(state.phase!=="gameOver")throw Error("truncated "+seed);
      const game={seed,phases,trajectorySha256:digest.digest("hex"),rounds};
      summarizePaidCycles([game]);games.push(game);
      appendFileSync(path,JSON.stringify({kind:"complete",game})+"\n");
      console.error("completed "+seed+" "+games.length+"/"+manifest.schedule.length);
    }
    const report={kind:"summary",protocol:"actual-paid-cycle-value-v1",rules:aiLateGamePoolIdentity("frostlamp",roster),
      manifestSha256:manifest.manifestSha256,summary:summarizePaidCycles(games)};
    appendFileSync(path,JSON.stringify(report)+"\n");writeFileSync(read("--summary"),JSON.stringify(report,null,2)+"\n");
  }
}
