/** Same-pool natural diagnostic, no intervention. Direct effect receipts are
 * independent of UI event text; target comparison uses only unchanged public
 * initial full-board printed effects, never a simulated alternate. */
import {createHash} from "node:crypto";
import {appendFileSync,readFileSync,writeFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {advanceHeadlessGame,advanceHeadlessGameWithSummonGrowthDiagnostics,knownRallyOverflowOptions,type AiSummonGrowthReceipt,type AiRallyOverflowReceipt} from "../lib/game/engine.ts";
import {S15_V141_ROSTER_VERSION} from "../lib/game/s15-rotation-v141.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
import {aiLateGamePoolIdentity,createAiLateGameBenchmarkGame} from "./benchmark-ai-late-game.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
export const P={id:"frostlamp-v141-summon-overflow-growth-v1",startSeed:102630001,seeds:48,maxPhases:80,firstRound:6,lateRound:9,
  minWindows:12,minProfiles:4,minGames:8,minPrintedPermanentGap:6} as const;
const sha=(s:string|Buffer)=>createHash("sha256").update(s).digest("hex");
const hash=(x:unknown)=>sha(JSON.stringify(x));
function check(x:unknown,msg:string):asserts x{if(!x)throw Error(msg);}
type ObservedRally=AiRallyOverflowReceipt&{sameInitialPublic:boolean};
export type Row={seat:string;profile:string;round:number;initialIds:string[];afterIds:string[];growth:AiSummonGrowthReceipt[];rallies:ObservedRally[]};
export type Game={seed:number;phases:number;trajectorySha256:string;allSides:number;rows:Row[]};
const mechanisms=["typedSuccess","typedOverflow","warbandOverflow","highestHealthOverflow"] as const;
function blank(){return {count:0,late:0,printedStats:0,actualHealth:0,retainedOriginal:0,printedRetained:0,retainedEntityPresent:0};}
function summaryBlank(){return {relevantSides:0,growthSides:0,lateGrowthSides:0,allRallies:0,fullRallies:0,fullWithWatchers:0,
  initialComparable:0,comparablePair:0,scoreGap:0,actualMatches:0,
  growth:Object.fromEntries(mechanisms.map(k=>[k,blank()])) as Record<typeof mechanisms[number],ReturnType<typeof blank>>};}
/** Only exact initial board and known pure summons on both choices; actual
 * printed direct-growth sum must match chosen's fixed model, not an inferred
 * counterfactual. Multiple pulses or repeated triggers are not independent. */
export function qualifyingRally(r:ObservedRally,initialIds:readonly string[]){
  if(r.round<P.lateRound||!r.fullLiving||!r.sameInitialPublic||r.ghost||r.auxiliary||r.repetition!==0||
    !r.visible.watchers.length||!initialIds.includes(r.sourceId))return null;
  const actual=r.visible.candidates.find(c=>c.id===r.targetId);
  if(!actual?.known)return null;
  const alternatives=r.visible.candidates.filter(c=>c.known&&c.id!==actual.id)
    .sort((a,b)=>b.printedPermanent-a.printedPermanent||a.id.localeCompare(b.id));
  const best=alternatives[0];
  const gain=r.growth.filter(g=>g.retained&&g.originalRecipient&&initialIds.includes(g.recipientId)&&
    (g.mechanism==="typedOverflow"||g.mechanism==="warbandOverflow")).reduce((n,g)=>n+g.printedAttack+g.printedHealth,0);
  if(!best||best.printedPermanent-actual.printedPermanent<P.minPrintedPermanentGap||gain!==actual.printedPermanent||gain<=0)return null;
  return {sourceId:r.sourceId,actualId:actual.id,alternativeId:best.id,actualPrintedGain:gain,potentialGap:best.printedPermanent-actual.printedPermanent};
}
export function summarizeOverflowGrowth(games:readonly Game[]){
  const total=summaryBlank(),perProfile:Record<string,ReturnType<typeof summaryBlank>>={};
  const windows:Array<{seed:number;seat:string;profile:string;round:number;rallies:NonNullable<ReturnType<typeof qualifyingRally>>[]}>=[],seen=new Set<number>();
  let phases=0,allSides=0;
  for(const game of games){
    check(!seen.has(game.seed),"duplicate seed");seen.add(game.seed);phases+=game.phases;allSides+=game.allSides;
    check(new Set(game.rows.map(r=>r.seat+"/"+r.round)).size===game.rows.length,"duplicate side");
    check(game.rows.length<=game.allSides,"rows exceed all sides");
    for(const r of game.rows){
      check(r.round>=P.firstRound&&r.profile===getAiStrategyProfile(r.seat).id,"wrong round or profile");
      check(new Set(r.initialIds).size===r.initialIds.length&&new Set(r.afterIds).size===r.afterIds.length,"duplicate physical IDs");
      const profile=perProfile[r.profile]??=summaryBlank(),buckets=[total,profile],qualifying=[];
      for(const b of buckets){b.relevantSides++;if(r.growth.length){b.growthSides++;if(r.round>=P.lateRound)b.lateGrowthSides++;}}
      for(const g of r.growth){
        check(g.seat===r.seat&&g.round===r.round&&!g.ghost&&mechanisms.includes(g.mechanism),"bad direct receipt");
        check(Number.isFinite(g.printedAttack)&&Number.isFinite(g.printedHealth)&&g.printedAttack>=0&&g.printedHealth>=0&&g.actualHealth>=g.printedHealth,"invalid deltas");
        for(const b of buckets){const t=b.growth[g.mechanism];t.count++;if(r.round>=P.lateRound)t.late++;
          t.printedStats+=g.printedAttack+g.printedHealth;t.actualHealth+=g.actualHealth;
          if(g.retained&&g.originalRecipient&&r.initialIds.includes(g.recipientId)){t.retainedOriginal++;t.printedRetained+=g.printedAttack+g.printedHealth;if(r.afterIds.includes(g.recipientId))t.retainedEntityPresent++;}
        }
      }
      for(const a of r.rallies){
        check(a.seat===r.seat&&a.round===r.round&&!a.ghost&&a.targetId!==a.sourceId,"bad rally receipt");
        check(a.growth.every(g=>g.seat===r.seat&&g.round===r.round&&!g.ghost),"bad scoped growth");
        const actual=a.visible.candidates.find(c=>c.id===a.targetId);
        const alternative=a.visible.candidates.filter(c=>c.known&&c.id!==a.targetId).sort((x,y)=>y.printedPermanent-x.printedPermanent)[0];
        const comparable=a.fullLiving&&a.sameInitialPublic&&!a.auxiliary&&a.repetition===0;
        for(const b of buckets){b.allRallies++;if(a.fullLiving){b.fullRallies++;if(a.visible.watchers.length)b.fullWithWatchers++;}
          if(comparable&&a.visible.watchers.length){b.initialComparable++;if(actual?.known&&alternative){b.comparablePair++;
            if(alternative.printedPermanent>actual.printedPermanent)b.scoreGap++;
            const gain=a.growth.filter(g=>g.retained&&g.originalRecipient&&r.initialIds.includes(g.recipientId)&&(g.mechanism==="typedOverflow"||g.mechanism==="warbandOverflow")).reduce((n,g)=>n+g.printedAttack+g.printedHealth,0);
            if(gain===actual.printedPermanent&&gain>0)b.actualMatches++;
          }}
        }
        const q=qualifyingRally(a,r.initialIds);if(q)qualifying.push(q);
      }
      if(qualifying.length)windows.push({seed:game.seed,seat:r.seat,profile:r.profile,round:r.round,rallies:qualifying});
    }
  }
  const profiles=new Set(windows.map(w=>w.profile)).size,gameCount=new Set(windows.map(w=>w.seed)).size;
  return {completed:games.length,phases,allSides,total,perProfile,gate:{windows:windows.length,profiles,games:gameCount,
    passed:windows.length>=P.minWindows&&profiles>=P.minProfiles&&gameCount>=P.minGames},windows};
}
function observeGame(seed:number):Game{
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V141_ROSTER_VERSION),phases=0,allSides=0;
  const rows:Row[]=[],trajectory=createHash("sha256");
  while(state.phase!=="gameOver"&&phases<P.maxPhases){
    const growth:AiSummonGrowthReceipt[]=[],rallies:AiRallyOverflowReceipt[]=[];
    const next=advanceHeadlessGameWithSummonGrowthDiagnostics(state,{growth:r=>growth.push(r),rally:r=>rallies.push(r)});
    const digest=hash(next);check(digest===hash(advanceHeadlessGame(state)),"phase parity "+seed+"/"+phases);
    if(state.phase==="recruit"&&state.round>=P.firstRound){
      const seen=new Set<string>();
      for(const battle of next.lastRoundBattles.filter(b=>b.round===state.round)){
        for(const seat of [battle.playerAId,battle.playerBId]){
          if(seat==="player-0"||(battle.isGhost&&seat===battle.playerBId))continue;
          check(!seen.has(seat),"duplicated battle");seen.add(seat);allSides++;
          const g=growth.filter(x=>x.seat===seat&&!x.ghost),rr=rallies.filter(x=>x.seat===seat&&!x.ghost);
          if(!g.length&&!rr.length)continue;
          const initial=battle.initialBoards[seat];check(initial,"missing initial board");
          const initialIds=initial.map(c=>c.instanceId);
          const a=rr.map(r=>({...r,sameInitialPublic:hash(initialIds)===hash(r.boardIds)&&
            hash(knownRallyOverflowOptions(initial,r.sourceId))===hash(r.visible)}));
          const after=next.players.find(p=>p.id===seat);check(after,"missing owner after battle");
          rows.push({seat,profile:getAiStrategyProfile(seat).id,round:state.round,initialIds,afterIds:after.board.map(c=>c.instanceId),growth:g,rallies:a});
        }
      }
      check([...growth,...rallies].filter(r=>r.seat!=="player-0"&&!r.ghost).every(r=>seen.has(r.seat)),"unattached combat receipt");
    }else if(state.phase!=="recruit")check(growth.length===0&&rallies.length===0,"observer fired outside recruit-combat phase");
    state=next;trajectory.update(digest);phases++;
  }
  check(state.phase==="gameOver","truncated "+seed);
  return {seed,phases,trajectorySha256:trajectory.digest("hex"),allSides,rows};
}
if(import.meta.url===pathToFileURL(process.argv[1]??"").href){
  const arg=(k:string)=>{const i=process.argv.indexOf(k);check(i>=0&&!!process.argv[i+1],"missing "+k);return process.argv[i+1];};
  if(process.argv.includes("--verify")){
    const raw=gunzipSync(readFileSync(arg("--archive")));check(sha(raw)===arg("--sha256"),"raw hash mismatch");
    const records=raw.toString().trimEnd().split("\n").map(l=>JSON.parse(l)),report=records.pop();
    check(records.length===P.seeds&&records.every((e,i)=>e.kind==="complete"&&e.game.seed===P.startSeed+i),"wrong seed schedule");
    check(report?.kind==="summary"&&hash(report.protocol)===hash(P)&&hash(report.summary)===hash(summarizeOverflowGrowth(records.map(e=>e.game))),"summary mismatch");
    console.log(JSON.stringify(report.summary.gate));
  }else{
    assertAiBenchmarkSeedAccess(P);
    const file=arg("--journal");writeFileSync(file,"",{flag:"wx"});const games:Game[]=[];
    for(let seed=P.startSeed;seed<P.startSeed+P.seeds;seed++){
      const game=observeGame(seed);games.push(game);appendFileSync(file,JSON.stringify({kind:"complete",game})+"\n");
      console.error("complete",seed,game.phases,game.rows.length);
    }
    const report={kind:"summary",protocol:P,rules:aiLateGamePoolIdentity("frostlamp",S15_V141_ROSTER_VERSION),
      source:Object.fromEntries(["../lib/game/engine.ts","./diagnose-ai-summon-overflow-growth-v1.ts"].map(f=>[f,sha(readFileSync(new URL(f,import.meta.url)))])),
      scope:"Direct typed success/overflow, warband overflow and highest-health growth receipts; actual retained original ID and positive printed deltas; same actual unchanged full-board Rally with fixed printed/learned summons. The alternative is visible arithmetic only, not a counterfactual or strength proof.",
      summary:summarizeOverflowGrowth(games)};
    appendFileSync(file,JSON.stringify(report)+"\n");writeFileSync(arg("--summary"),JSON.stringify(report,null,2)+"\n");
  }
}
