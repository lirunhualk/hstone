/** Paid physical minion acquisition audit; no candidate, no policy override. */
import {createHash} from "node:crypto";
import {appendFileSync,closeSync,existsSync,openSync,readFileSync,writeFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {S15_V112_ROSTER_VERSION} from "../lib/game/content.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics,createAiPaidMinionJourneySession,type AiPaidMinionJourneyDiagnostic,type AiRecruitFlowRow} from "../lib/game/engine.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {verifyBalancedSeedManifest} from "./verify-balanced-seed-manifest.ts";

const sha=(v:string|Buffer)=>createHash("sha256").update(v).digest("hex");
const seats=Array.from({length:7},(_,i)=>"player-"+(i+1));
type Evidence={seat:string;round:number;id:string;definitionId:string;currency:"gold"|"health";cost:number;
  finalBoard:boolean;actualCombat:"same-id"|"absent"|"unpaired";ghost:boolean;sold:boolean};
type Game={seed:number;phases:number;trajectorySha256:string;quotes:Evidence[];journeys:AiPaidMinionJourneyDiagnostic[]};
const key=(seat:string,id:string)=>seat+"/"+id;
function bucket(){return {count:0,gold:0,health:0,firstCombat:{same:0,absent:0,unpaired:0},firstFate:{} as Record<string,number>,
  heldOutcome:{} as Record<string,number>,heldLaterUse:0,heldSameCombatUse:0,heldSameRecruitUse:0,heldTerminal:0,heldUnknown:0,heldCensored:0,
  lateResolvedAtRoundSum:0};}
type Bucket=ReturnType<typeof bucket>;
const action=new Set(["played","triple","magnetic","sold","combat-hand-summon"]);
function add(b:Bucket,r:AiPaidMinionJourneyDiagnostic){
  b.count++;b[r.currency]+=r.cost;b.firstCombat[r.firstCombat==="same-id"?"same":r.firstCombat]++;
  b.firstFate[r.firstRecruitFate]=(b.firstFate[r.firstRecruitFate]??0)+1;
  if(r.firstRecruitFate!=="hand")return;
  b.heldOutcome[r.outcome]=(b.heldOutcome[r.outcome]??0)+1;
  if(action.has(r.outcome)){
    if(r.resolvedRound>r.acquiredRound){b.heldLaterUse++;b.lateResolvedAtRoundSum+=r.resolvedRound-r.acquiredRound;}
    else if(r.outcome==="combat-hand-summon")b.heldSameCombatUse++;
    else b.heldSameRecruitUse++;
  }else if(r.outcome==="removed")b.heldUnknown++;
  else if(r.outcome==="censored")b.heldCensored++;
  else b.heldTerminal++;
}
export function summarizePaidMinionJourney(games:Game[]){
  const total=bucket(),late=bucket(),latePaidGold=bucket(),bySeat:Record<string,Bucket>={},byFee:Record<string,Bucket>={};
  const distinct=new Set<number>();let phases=0;
  for(const g of games){
    if(distinct.has(g.seed)||!Number.isInteger(g.phases)||g.phases<1||g.phases>80||!/^[a-f0-9]{64}$/.test(g.trajectorySha256))throw Error("invalid game");distinct.add(g.seed);phases+=g.phases;
    const qs=new Map(g.quotes.map(q=>[key(q.seat,q.id),q]));
    if(qs.size!==g.quotes.length||g.journeys.length!==qs.size)throw Error("purchase coverage mismatch");
    for(const r of g.journeys){
      const id=key(r.seat,r.instanceId),q=qs.get(id);
      if(!q||!seats.includes(r.seat)||q.round!==r.acquiredRound||q.definitionId!==r.definitionId||q.cost!==r.cost||q.currency!==r.currency||
        q.actualCombat!==r.firstCombat||q.ghost!==r.firstGhostOpponent||q.finalBoard!==(r.firstRecruitFate==="board")||q.sold!==(r.firstRecruitFate==="sold")||
        !Number.isSafeInteger(r.cost)||r.cost<0||r.resolvedRound<r.acquiredRound||
        !["board","hand","triple","magnetic","sold","removed"].includes(r.firstRecruitFate)||
        !["same-id","absent","unpaired"].includes(r.firstCombat)||
        !["played","triple","magnetic","sold","combat-hand-summon","eliminated","game-over-held","removed","censored"].includes(r.outcome))
        throw Error("purchase identity/fate mismatch "+g.seed+"/"+id);
      if(r.firstRecruitFate==="hand"&&r.firstCombat==="same-id")throw Error("held card cannot be original initial board");
      if(r.firstRecruitFate==="board"&&r.outcome!=="played")throw Error("board first fate not played");
      if(["triple","magnetic","sold"].includes(r.firstRecruitFate)&&r.outcome!==r.firstRecruitFate)throw Error("terminal transaction mismatch");
      qs.delete(id);add(total,r);
      if(r.acquiredRound>=9&&r.tier>=4&&r.firstCombat!=="unpaired"&&!r.firstGhostOpponent){
        add(late,r);add(bySeat[r.seat]??=bucket(),r);add(byFee[r.currency+(r.cost===0?"-free":"-positive")]??=bucket(),r);
        if(r.currency==="gold"&&r.cost>0)add(latePaidGold,r);
      }
    }
    if(qs.size)throw Error("missing purchase");
  }
  return {games:games.length,phases,total,late,latePaidGold,bySeat,byFee,
    interpretation:"Every successful actual shop minion purchase recorded by quote, independent recruit-flow observer validates first actual combat presence and same-round sale; held cards followed until first observed transaction/hand summon or terminal. Physical identity is not descendant lineage or causal value; unknown removal is not waste; no candidate promoted."};
}
export function verifyPaidMinionJourneyArchive(raw:Buffer,manifestText:string,manifestSha:string){
  if(sha(manifestText)!==manifestSha)throw Error("manifest SHA mismatch");
  const m=JSON.parse(manifestText);
  if(m.protocol!=="hstone-initial-tribe-v1"||m.playedGames!==0||m.onlyInitialPublicTribes!==true||m.rules?.rosterVersion!==S15_V112_ROSTER_VERSION||!Array.isArray(m.selected))throw Error("invalid manifest");
  const lines=raw.toString().trimEnd().split("\n").map(l=>JSON.parse(l));
  const report=lines.pop();
  if(report?.kind!=="summary"||report.protocol!=="actual-paid-minion-journey-v1"||report.manifestSha256!==manifestSha||
    JSON.stringify(report.rules)!==JSON.stringify(m.rules)||lines.some(x=>x.kind!=="complete"))throw Error("archive provenance mismatch");
  if(JSON.stringify(lines.map(x=>x.game.seed))!==JSON.stringify(m.selected.map((x:{seed:number})=>x.seed)))throw Error("archive schedule mismatch");
  if(JSON.stringify(summarizePaidMinionJourney(lines.map(x=>x.game)))!==JSON.stringify(report.summary))throw Error("summary mismatch");
  return report;
}
if(import.meta.url===pathToFileURL(process.argv[1]??"").href){
  const read=(name:string)=>{const i=process.argv.indexOf(name);if(i<0||!process.argv[i+1])throw Error("missing "+name);return process.argv[i+1];};
  if(process.argv.includes("--verify-gzip")){
    const gz=readFileSync(read("--verify-gzip"));if(sha(gz)!==read("--gzip-sha256"))throw Error("gzip SHA mismatch");
    const raw=gunzipSync(gz);if(sha(raw)!==read("--raw-sha256"))throw Error("raw SHA mismatch");
    console.log(JSON.stringify(verifyPaidMinionJourneyArchive(raw,readFileSync(read("--seed-manifest"),"utf8"),read("--manifest-sha256")),null,2));
  }else{
    const roster=S15_V112_ROSTER_VERSION,path=read("--journal");
    if(existsSync(path))throw Error("journal exists; never replay consumed seeds");
    const manifest=verifyBalancedSeedManifest(readFileSync(read("--seed-manifest"),"utf8"),read("--manifest-sha256"),roster);
    closeSync(openSync(path,"wx"));const games:Game[]=[];
    for(const seed of manifest.schedule){
      const quotes:Evidence[]=[],journeys:AiPaidMinionJourneyDiagnostic[]=[];
      let state=createAiLateGameBenchmarkGame("frostlamp",seed,roster),phases=0;
      const journey=createAiPaidMinionJourneySession(r=>{if(seats.includes(r.seat))journeys.push(r);});
      const digest=createHash("sha256");
      for(;state.phase!=="gameOver"&&phases<80;phases++){
        const rows:AiRecruitFlowRow[]=[];
        const measured=journey.advance(state);
        const flow=advanceHeadlessGameWithRecruitFlowDiagnostics(state,r=>rows.push(r));
        const exact=sha(JSON.stringify(measured));
        if(exact!==sha(JSON.stringify(flow))||(!games.length&&exact!==sha(JSON.stringify(advanceHeadlessGame(state)))))throw Error("observer state divergence "+seed+"/"+phases);
        digest.update(exact);
        for(const r of rows.filter(r=>seats.includes(r.seat))){
          const battle=flow.lastRoundBattles.find(b=>b.round===r.round&&(b.playerAId===r.seat||(!b.isGhost&&b.playerBId===r.seat)));
          for(const q of r.purchases.filter(p=>p.kind==="minion"))quotes.push({seat:r.seat,round:r.round,id:q.instanceId,definitionId:q.definitionId,
            currency:q.currency,cost:q.cost,finalBoard:r.afterEndTurn.board.some(c=>c.instanceId===q.instanceId),
            actualCombat:!battle?"unpaired":battle.initialBoards[r.seat].some(c=>c.instanceId===q.instanceId)?"same-id":"absent",
            ghost:battle?.isGhost??false,sold:r.sales.some(s=>s.instanceId===q.instanceId)});
        }
        state=measured;
      }
      journey.close(state.round);
      if(state.phase!=="gameOver")throw Error("truncated "+seed);
      const game={seed,phases,trajectorySha256:digest.digest("hex"),quotes,journeys};
      summarizePaidMinionJourney([game]);games.push(game);
      appendFileSync(path,JSON.stringify({kind:"complete",game})+"\n");
      console.error("completed "+seed+" "+games.length+"/"+manifest.schedule.length);
    }
    const report={kind:"summary",protocol:"actual-paid-minion-journey-v1",rules:aiLateGamePoolIdentity("frostlamp",roster),
      manifestSha256:manifest.manifestSha256,summary:summarizePaidMinionJourney(games)};
    appendFileSync(path,JSON.stringify(report)+"\n");writeFileSync(read("--summary"),JSON.stringify(report,null,2)+"\n");
  }
}
