/** Actual purchases, grants and unspent credits. No counterfactual games or policy edits. */
import {createHash} from "node:crypto";
import {appendFileSync,closeSync,existsSync,openSync,readFileSync,writeFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {S15_V116_ROSTER_VERSION} from "../lib/game/content.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithBattlecryDiscountDiagnostics,type AiBattlecryDiscountRow} from "../lib/game/engine.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {verifyBalancedSeedManifest} from "./verify-balanced-seed-manifest.ts";

const sha=(v:Buffer|string)=>createHash("sha256").update(v).digest("hex");
const seats=Array.from({length:8},(_,i)=>"player-"+i);
const safe=(n:number)=>Number.isSafeInteger(n)&&n>=0;
type Game={seed:number;phases:number;trajectorySha256:string;rounds:AiBattlecryDiscountRow[];final:Array<{seat:string;credit:number;alive:boolean}>;};
export function verifyDiscountRow(r:AiBattlecryDiscountRow){
  const {start,afterActions,end,eventCountAfterActions,events,offers}=r;
  if(![start,afterActions,end,eventCountAfterActions,r.fighterBought,r.baseGoldCost].every(safe)||
    eventCountAfterActions>events.length||!seats.includes(r.seat)||r.round!==r.stop.round||r.profile!==r.stop.profile)throw Error("invalid discount row");
  let cursor=start,earned=0,spent=0,quotedSaving=0,actualSaving=0,unpriced=0,unlocked=0;
  const bought=new Set<string>();
  for(const [i,e] of events.entries()){
    if(i===eventCountAfterActions&&cursor!==afterActions)throw Error("action boundary mismatch");
    if(![e.before,e.after].every(safe)||e.before!==cursor)throw Error("credit continuity mismatch");
    if(e.kind==="grant"){
      if(!safe(e.amount)||e.amount===0||e.after-e.before!==e.amount||!e.hostId)throw Error("invalid credit grant");
      earned+=e.amount;
    }else if(e.kind==="buy"){
      if(bought.has(e.id)||!e.id||![e.cost,e.withoutCost,e.goldBefore,e.tier].every(safe)||
        e.withoutCost<e.cost||e.withoutCost-e.cost>1)throw Error("invalid buy receipt");
      bought.add(e.id);
      const debit=Number(e.currency==="gold"&&e.eligible&&e.before>0);
      if(e.after!==e.before-debit||(!debit&&e.withoutCost!==e.cost)||
        (e.currency==="health"?e.chargedGold!==null:(e.chargedGold===null||!safe(e.chargedGold))))throw Error("purchase debit mismatch");
      spent+=debit;
      if(debit){
        const save=e.withoutCost-e.cost;
        quotedSaving+=save;
        if(e.chargedGold===e.cost){actualSaving+=save;unlocked+=Number(!e.withoutAffordable&&save>0);}
        else unpriced++;
      }
    }else throw Error("unknown discount event");
    cursor=e.after;
  }
  if(eventCountAfterActions===events.length&&cursor!==afterActions)throw Error("action boundary mismatch");
  if(cursor!==end||start+earned-spent!==end)throw Error("end balance mismatch");
  if(events.filter(e=>e.kind==="buy"&&e.definitionId==="s15-BG37_009").length!==r.fighterBought)throw Error("Fighter acquisition mismatch");
  if((offers.length>0&&afterActions===0)||new Set(offers.map(o=>o.id)).size!==offers.length||
    offers.some(o=>!safe(o.cost)||o.withoutCost-o.cost!==1||(o.certified&&!o.affordable)))throw Error("invalid stop offers");
  return {earned,spent,quotedSaving,actualSaving,unpriced,unlocked};
}

function bucket(){return {turns:0,earned:0,spent:0,quotedSaving:0,actualSaving:0,unpriced:0,unlocked:0,
  fighterBought:0,withCreditAtStop:0,lateWithCreditAtStop:0,unusedAtElimination:0,unusedAtWin:0};}
type Bucket=ReturnType<typeof bucket>;
export function summarizeDiscountGames(games:Game[]){
  const totals=bucket(),bySeat:Record<string,Bucket>={},byDefinition:Record<string,{uses:number;saving:number;unlocked:number}>={};
  const direct:Array<{seed:number;seat:string;round:number;gold:number;offers:string[]}>=[];
  const refresh:Array<{seed:number;seat:string;round:number;gold:number;credit:number}>=[];const seen=new Set<number>();
  let phases=0;
  for(const g of games){
    if(seen.has(g.seed)||!safe(g.phases)||g.phases<1||g.phases>80||!/^[a-f0-9]{64}$/.test(g.trajectorySha256))throw Error("invalid game");
    seen.add(g.seed);phases+=g.phases;
    const balance=new Map<string,number>(),seenRounds=new Set<string>(),lastRound=new Map<string,number>();
    for(const r of g.rounds){
      const key=r.seat+"/"+r.round;
      if(seenRounds.has(key)||r.start!==(balance.get(r.seat)??0)||r.round<=(lastRound.get(r.seat)??0))throw Error("cross-turn credit mismatch");
      seenRounds.add(key);lastRound.set(r.seat,r.round);balance.set(r.seat,r.end);
      const res=verifyDiscountRow(r);
      if(r.seat==="player-0")continue; // fixed replay anchor is not one of the seven AI profiles
      for(const b of [totals,bySeat[r.seat]??=bucket()]){
        b.turns++;for(const k of ["earned","spent","quotedSaving","actualSaving","unpriced","unlocked"] as const)b[k]+=res[k];
        b.fighterBought+=r.fighterBought;b.withCreditAtStop+=Number(r.afterActions>0);
        b.lateWithCreditAtStop+=Number(r.afterActions>0&&r.round>=9&&r.stop.tier>=4);
      }
      for(const e of r.events)if(e.kind==="buy"&&e.before-e.after===1){
        const d=byDefinition[e.definitionId]??={uses:0,saving:0,unlocked:0};
        d.uses++;d.saving+=e.chargedGold===e.cost?e.withoutCost-e.cost:0;
        d.unlocked+=Number(e.chargedGold===e.cost&&e.withoutCost>e.cost&&!e.withoutAffordable);
      }
      const stop=r.stop;
      if(r.afterActions>0&&r.round>=9&&stop.tier>=4&&stop.stopReason==="budget"&&stop.boardSize===7&&stop.handSize<10){
        const now=r.offers.filter(o=>o.certified&&!o.withoutAffordable);
        if(now.length)direct.push({seed:g.seed,seat:r.seat,round:r.round,gold:stop.gold,offers:now.map(o=>o.id)});
        if(stop.gold===3&&r.baseGoldCost===3&&stop.refreshCurrency==="gold"&&stop.refreshCost===1&&!stop.frozen&&
          !r.offers.some(o=>o.certified))refresh.push({seed:g.seed,seat:r.seat,round:r.round,gold:stop.gold,credit:r.afterActions});
      }
    }
    if(g.final.length!==8||new Set(g.final.map(f=>f.seat)).size!==8||g.final.some(f=>!seats.includes(f.seat)||!safe(f.credit)||f.credit!==(balance.get(f.seat)??0)))throw Error("final credit mismatch");
    for(const f of g.final.filter(f=>f.seat!=="player-0"))for(const b of [totals,bySeat[f.seat]??=bucket()]){
      if(f.alive)b.unusedAtWin+=f.credit;else b.unusedAtElimination+=f.credit;
    }
  }
  if(totals.earned!==totals.spent+totals.unusedAtElimination+totals.unusedAtWin)throw Error("total credit mismatch");
  const gate=(rows:Array<{seat:string}>)=>({requiredWindows:20,requiredSeats:7,observedWindows:rows.length,observedSeats:new Set(rows.map(r=>r.seat)).size});
  return {games:games.length,phases,totals,bySeat,byDefinition,
    stopWindows:{direct,refresh},gates:{direct:gate(direct),creditRefresh:gate(refresh)},
    interpretation:"Actual Gold quote savings (when actual charged Gold equals quote), not causal EV or whole-game improvement. Unlocked means the exact same visible purchase was unaffordable without the discount at that moment; no later alternatives inferred. Stop windows are opportunity diagnostics, not proven missed value."};
}

export function verifyDiscountArchive(raw:Buffer,manifestText:string,manifestSha:string){
  if(sha(manifestText)!==manifestSha)throw Error("manifest SHA mismatch");
  const m=JSON.parse(manifestText);
  if(m.protocol!=="hstone-initial-tribe-v1"||m.playedGames!==0||m.onlyInitialPublicTribes!==true||m.rules?.rosterVersion!==S15_V116_ROSTER_VERSION||!Array.isArray(m.selected))throw Error("invalid manifest");
  const rows=raw.toString().trimEnd().split("\n").map(l=>JSON.parse(l)),report=rows.pop();
  if(report?.kind!=="summary"||report.protocol!=="actual-battlecry-discounts-v1"||report.manifestSha256!==manifestSha||
    JSON.stringify(report.rules)!==JSON.stringify(m.rules)||rows.some(x=>x.kind!=="complete"))throw Error("archive provenance mismatch");
  if(JSON.stringify(rows.map(x=>x.game.seed))!==JSON.stringify(m.selected.map((x:{seed:number})=>x.seed)))throw Error("archive schedule mismatch");
  if(JSON.stringify(summarizeDiscountGames(rows.map(x=>x.game)))!==JSON.stringify(report.summary))throw Error("summary mismatch");
  return report;
}

if(import.meta.url===pathToFileURL(process.argv[1]??"").href){
  const read=(name:string)=>{const i=process.argv.indexOf(name);if(i<0||!process.argv[i+1])throw Error("missing "+name);return process.argv[i+1];};
  if(process.argv.includes("--verify-gzip")){
    const gz=readFileSync(read("--verify-gzip"));if(sha(gz)!==read("--gzip-sha256"))throw Error("gzip SHA mismatch");
    const raw=gunzipSync(gz);if(sha(raw)!==read("--raw-sha256"))throw Error("raw SHA mismatch");
    console.log(JSON.stringify(verifyDiscountArchive(raw,readFileSync(read("--seed-manifest"),"utf8"),read("--manifest-sha256")),null,2));
  }else{
    const roster=S15_V116_ROSTER_VERSION,path=read("--journal");
    if(existsSync(path))throw Error("journal exists; never replay consumed seeds");
    const manifest=verifyBalancedSeedManifest(readFileSync(read("--seed-manifest"),"utf8"),read("--manifest-sha256"),roster);
    closeSync(openSync(path,"wx"));const games:Game[]=[];
    for(const seed of manifest.schedule){
      let state=createAiLateGameBenchmarkGame("frostlamp",seed,roster),phases=0;
      const digest=createHash("sha256"),rounds:AiBattlecryDiscountRow[]=[];
      for(;state.phase!=="gameOver"&&phases<80;phases++){
        const rows:AiBattlecryDiscountRow[]=[];
        const measured=advanceHeadlessGameWithBattlecryDiscountDiagnostics(state,r=>rows.push(r));
        const ordinary=advanceHeadlessGame(state);
        const exact=sha(JSON.stringify(measured));if(exact!==sha(JSON.stringify(ordinary)))throw Error("observer state divergence "+seed+"/"+phases);
        digest.update(exact);
        if(state.phase==="recruit"){
          const expected=state.players.filter(p=>p.alive&&!p.isHuman).map(p=>p.id).sort();
          if(JSON.stringify(rows.map(r=>r.seat).sort())!==JSON.stringify(expected))throw Error("missing/doubled recruit");
          for(const r of rows){
            if(r.start!==(state.players.find(p=>p.id===r.seat)?.nextBattlecryMinionDiscounts??0)||
              r.end!==(measured.players.find(p=>p.id===r.seat)?.nextBattlecryMinionDiscounts??0))throw Error("phase balance mismatch");
          }
        }else if(rows.length||state.players.some(p=>(p.nextBattlecryMinionDiscounts??0)!==(measured.players.find(q=>q.id===p.id)?.nextBattlecryMinionDiscounts??0)))throw Error("credit outside recruit");
        rounds.push(...rows);state=measured;
      }
      if(state.phase!=="gameOver")throw Error("truncated "+seed);
      const game={seed,phases,trajectorySha256:digest.digest("hex"),rounds,final:state.players.map(p=>({seat:p.id,credit:p.nextBattlecryMinionDiscounts??0,alive:p.alive}))};
      summarizeDiscountGames([game]);games.push(game);
      appendFileSync(path,JSON.stringify({kind:"complete",game})+"\n");
      console.error("completed "+seed+" "+games.length+"/"+manifest.schedule.length);
    }
    const report={kind:"summary",protocol:"actual-battlecry-discounts-v1",rules:aiLateGamePoolIdentity("frostlamp",roster),manifestSha256:manifest.manifestSha256,summary:summarizeDiscountGames(games)};
    appendFileSync(path,JSON.stringify(report)+"\n");writeFileSync(read("--summary"),JSON.stringify(report,null,2)+"\n");
  }
}
