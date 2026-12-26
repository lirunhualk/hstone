/** Actual low-price purchase-trigger conversion, not a policy override. */
import {createHash} from "node:crypto";
import {appendFileSync,readFileSync,writeFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics,type AiRecruitFlowRow} from "../lib/game/engine.ts";
import {S15_V137_ROSTER_VERSION} from "../lib/game/s15-rotation-v137.ts";
import {aiLateGamePoolIdentity,createAiLateGameBenchmarkGame} from "./benchmark-ai-late-game.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
const P={id:"frostlamp-v137-cheap-purchase-growth-v1",startSeed:102530001,seeds:48,maxPhases:80,lateRound:9,
  minWindows:12,minProfiles:4,minGames:8,minRetainedRecipients:2} as const;
const sha=(s:string|Buffer)=>createHash("sha256").update(s).digest("hex");
const hash=(x:unknown)=>sha(JSON.stringify(x));
function check(x:unknown,msg:string):asserts x{if(!x)throw Error(msg);}
type Row={seat:string;profile:string;round:number;pirates:boolean;purchases:AiRecruitFlowRow["purchases"];
  pulses:NonNullable<AiRecruitFlowRow["cheapPurchasePulses"]>;combatIds:string[]};
type Game={seed:number;phases:number;trajectorySha256:string;rows:Row[]};
function blank(){return {rows:0,pirateRows:0,purchases:0,cheapGoldBuys:0,discountedBuys:0,bankerCrossings:0,
  inducedPulseBuys:0,pulseBuys:0,pulses:0,positiveRecipients:0,positiveStats:0,statsToCurrentCombatIds:0,
  statsToNextCombatIds:0,positiveStatsWithNextRecruit:0,latePulseBuys:0,lateBankerCrossingPulseBuys:0};}
export function summarizeCheapGrowth(games:readonly Game[]){
  const total=blank(),perProfile:Record<string,ReturnType<typeof blank>>={};
  const windows:Array<{seed:number;seat:string;profile:string;round:number;purchaseIds:string[]}>=[];let phases=0;
  const seen=new Set<number>();
  for(const game of games){
    check(!seen.has(game.seed),"duplicate seed");seen.add(game.seed);phases+=game.phases;
    const index=new Map(game.rows.map(r=>[r.seat+"/"+r.round,r] as const));check(index.size===game.rows.length,"duplicate seat-turn");
    for(const row of game.rows){
      const next=index.get(row.seat+"/"+(row.round+1));
      const profile=perProfile[row.profile]??=blank(),buckets=[total,profile],qualifying:string[]=[];
      const byPurchase=new Map<number,typeof row.pulses>();
      for(const p of row.pulses){
        check(Number.isInteger(p.purchaseIndex)&&p.purchaseIndex>=0&&hash(row.purchases[p.purchaseIndex])===hash(p.purchase),"unmatched actual purchase");
        check(p.purchase.currency==="gold"&&p.purchase.cost<=p.maximumCost,"trigger on ineligible purchase");
        check(new Set(p.recipients.map(c=>c.id)).size===p.recipients.length,"duplicate target");
        const events=byPurchase.get(p.purchaseIndex)??[];events.push(p);byPurchase.set(p.purchaseIndex,events);
      }
      for(const b of buckets){b.rows++;if(row.pirates)b.pirateRows++;}
      for(const [i,p] of row.purchases.entries()){
        const paid=p.currency==="gold",saved=p.bankerGoldSaved??0;
        check(saved===0||(paid&&Number.isSafeInteger(saved)&&saved>0),"invalid marginal saving");
        const crossing=paid&&p.cost<=2&&p.cost+saved>2;
        const pulses=byPurchase.get(i)??[];
        const induced=pulses.filter(e=>p.cost+saved>e.maximumCost);
        const retained=new Set<string>();
        for(const b of buckets){
          b.purchases++;if(paid&&p.cost<=2)b.cheapGoldBuys++;if(saved)b.discountedBuys++;if(crossing)b.bankerCrossings++;
          if(pulses.length){b.pulseBuys++;if(row.round>=P.lateRound)b.latePulseBuys++;}
          if(induced.length){b.inducedPulseBuys++;if(row.round>=P.lateRound)b.lateBankerCrossingPulseBuys++;}
          for(const pulse of pulses){
            b.pulses++;
            for(const c of pulse.recipients){
              const delta=Math.max(0,c.afterAttack-c.beforeAttack)+Math.max(0,c.afterHealth-c.beforeHealth);
              if(!delta)continue;
              b.positiveRecipients++;b.positiveStats+=delta;
              if(row.combatIds.includes(c.id))b.statsToCurrentCombatIds+=delta;
              if(next){b.positiveStatsWithNextRecruit+=delta;if(next.combatIds.includes(c.id))b.statsToNextCombatIds+=delta;}
            }
          }
        }
        for(const pulse of induced)for(const c of pulse.recipients)
          if(c.afterAttack+c.afterHealth>c.beforeAttack+c.beforeHealth&&row.combatIds.includes(c.id))retained.add(c.id);
        if(row.round>=P.lateRound&&crossing&&retained.size>=P.minRetainedRecipients)qualifying.push(p.instanceId);
      }
      if(qualifying.length)windows.push({seed:game.seed,seat:row.seat,profile:row.profile,round:row.round,purchaseIds:qualifying});
    }
  }
  const profiles=new Set(windows.map(x=>x.profile)).size,gameCount=new Set(windows.map(x=>x.seed)).size;
  return {completed:games.length,phases,total,perProfile,gate:{windows:windows.length,profiles,games:gameCount,
    passed:windows.length>=P.minWindows&&profiles>=P.minProfiles&&gameCount>=P.minGames},windows};
}
function observeGame(seed:number):Game{
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V137_ROSTER_VERSION),phases=0;
  const trajectory=createHash("sha256"),rows:Row[]=[];
  while(state.phase!=="gameOver"&&phases<P.maxPhases){
    const measured:AiRecruitFlowRow[]=[];
    const next=advanceHeadlessGameWithRecruitFlowDiagnostics(state,r=>measured.push(r),false,false,
      undefined,undefined,undefined,undefined,undefined,true);
    const parity=hash(next);check(parity===hash(advanceHeadlessGame(state)),"state parity "+seed+"/"+phases);
    if(state.phase==="recruit"){
      const expected=state.players.filter(p=>p.alive&&!p.isHuman).map(p=>p.id).sort();
      check(hash(measured.map(r=>r.seat).sort())===hash(expected),"seat coverage");
      for(const r of measured.filter(r=>r.seat!=="player-0")){
        check(r.cheapPurchasePulses,"missing trace");
        const battle=next.lastRoundBattles.find(b=>b.round===r.round&&(b.playerAId===r.seat||(!b.isGhost&&b.playerBId===r.seat)));
        check(battle?.initialBoards[r.seat],"missing actual combat lineup");
        rows.push({seat:r.seat,profile:r.profile,round:r.round,pirates:state.activeTribes.includes("pirate"),
          purchases:r.purchases,pulses:r.cheapPurchasePulses,combatIds:battle.initialBoards[r.seat].map(c=>c.instanceId)});
      }
    }else check(measured.length===0,"unexpected recruit observations");
    trajectory.update(parity);state=next;phases++;
  }
  check(state.phase==="gameOver","truncated seed "+seed);
  return {seed,phases,trajectorySha256:trajectory.digest("hex"),rows};
}
function main(){
  const arg=(k:string)=>{const i=process.argv.indexOf(k);check(i>=0&&!!process.argv[i+1],"missing "+k);return process.argv[i+1];};
  if(process.argv.includes("--verify")){
    const raw=gunzipSync(readFileSync(arg("--archive")));check(sha(raw)===arg("--sha256"),"raw hash mismatch");
    const entries=raw.toString().trimEnd().split("\n").map(l=>JSON.parse(l)),report=entries.pop();
    check(entries.length===P.seeds&&entries.every((e,i)=>e.kind==="complete"&&e.game.seed===P.startSeed+i),"wrong seed schedule");
    check(report?.kind==="summary"&&report.protocol.id===P.id&&hash(report.summary)===hash(summarizeCheapGrowth(entries.map(x=>x.game))),"summary mismatch");
    console.log(JSON.stringify(report.summary.gate));return;
  }
  assertAiBenchmarkSeedAccess(P);
  const file=arg("--journal");writeFileSync(file,"",{flag:"wx"});
  const games:Game[]=[];
  for(let seed=P.startSeed;seed<P.startSeed+P.seeds;seed++){
    const game=observeGame(seed);games.push(game);appendFileSync(file,JSON.stringify({kind:"complete",game})+"\n");
    console.error("complete",seed,game.phases,game.rows.length);
  }
  const report={kind:"summary",protocol:P,rules:aiLateGamePoolIdentity("frostlamp",S15_V137_ROSTER_VERSION),
    source:Object.fromEntries(["../lib/game/engine.ts","./diagnose-ai-cheap-purchase-growth.ts"].map(f=>[f,sha(readFileSync(new URL(f,import.meta.url)))])),
    scope:"Actual successful purchase quote and actual per-component pulse; marginal Banker quote crossing is not a causal purchase or strength effect. Current/next initial battle board ID presence does not prove that the precise stats survive. Gate is for future independent candidate research, never promotion.",
    summary:summarizeCheapGrowth(games)};
  appendFileSync(file,JSON.stringify(report)+"\n");writeFileSync(arg("--summary"),JSON.stringify(report,null,2)+"\n");
}
if(import.meta.url===pathToFileURL(process.argv[1]??"").href)main();
