/** Native same-pool observational audit; no strategy intervention or replay. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {gunzipSync} from "node:zlib";
import {pathToFileURL} from "node:url";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics,scoreMinionForAi,type AiRecruitFlowRow} from "../lib/game/engine.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
import {getMinionDefinition} from "../lib/game/content.ts";
import {S15_V169_ROSTER_VERSION,S15_KODO_ID as ID} from "../lib/game/s15-rotation-v169.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {hashedCandidateSeeds} from "./select-balanced-tribe-seeds.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
const spec={blockStart:103230001,blockSize:2000,salt:"r186-v169-kodo-fate-v1",candidateCount:2000};
const counts={unconditional:24,targeted:40,maxPhases:80,lateRound:9,minGames:12,minProfiles:4};
const sha=(v:string|Buffer)=>createHash("sha256").update(v).digest("hex"),hash=(x:unknown)=>sha(JSON.stringify(x));
function check(v:unknown,m:string):asserts v{if(!v)throw Error(m);}
function arg(k:string):string{const i=process.argv.indexOf(k);check(i>=0&&!!process.argv[i+1],"missing "+k);return process.argv[i+1];}
type Choice={seed:number;stratum:"unconditional"|"norgannon-beast";event:string|null;beast:boolean};
type Receipt={source:string;target:string;attack:number;health:number;index:number;summonIndex:number;sourceAttack:number;golden:boolean};
type Side={seat:string;round:number;ghost:boolean;source:{id:string;golden:boolean;attack:number;health:number;index:number}[];summons:number;receipts:Receipt[];before:{id:string;score:number;stats:number;golden:boolean;zone:"board"|"hand"|"shop"}[];afterIds:string[];soldIds:string[];purchasedIds:string[];eligible:boolean;priorReceiptIds:string[];retainedPriorSummonerIds:string[]};
type Game=Choice&{phases:number;allSides:number;rows:Side[];trajectorySha256:string};
function schedule():Choice[]{const rows:Choice[]=[];let targeted=0;
  for(const [i,seed] of hashedCandidateSeeds(spec).entries()){
    const s=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V169_ROSTER_VERSION),beast=s.activeTribes.includes("beast"),event=s.systemEventId;
    if(i<counts.unconditional)rows.push({seed,stratum:"unconditional",event,beast});
    else if(beast&&event==="system-event-norgannon"){rows.push({seed,stratum:"norgannon-beast",event,beast});if(++targeted===counts.targeted)break;}
  }
  check(rows.length===counts.unconditional+counts.targeted,"frozen initial-only strata unavailable");return rows;
}
export function summarizeKodoFate(games:readonly Game[]){
  const seenGames=new Set<number>(),receiptGames=new Set<number>(),receiptProfiles=new Set<string>(),saleGames=new Set<number>(),saleProfiles=new Set<string>();
  let sides=0,lateSides=0,goldenSides=0,receipts=0,attack=0,health=0,zeroPulseSides=0,fullCapSources=0,nativePurchases=0,nativeSales=0,strictSales=0;
  const perProfile:Record<string,{sides:number;receipts:number;purchases:number;sales:number;strictSales:number}>={};
  check(new Set(games.map(g=>g.seed)).size===games.length,"duplicate seeds");
  for(const game of games){check(new Set(game.rows.map(r=>r.seat+"/"+r.round)).size===game.rows.length,"duplicate seat-round");
    for(const r of game.rows){check(r.seat!=="player-0"&&r.round>=counts.lateRound,"out of scope");if(r.ghost)continue;
      const profile=getAiStrategyProfile(r.seat).id,b=perProfile[profile]??={sides:0,receipts:0,purchases:0,sales:0,strictSales:0};
      seenGames.add(game.seed);nativePurchases+=r.purchasedIds.length;b.purchases+=r.purchasedIds.length;nativeSales+=r.soldIds.length;b.sales+=r.soldIds.length;
      if(r.source.length){sides++;b.sides++;lateSides++;if(r.source.some(s=>s.golden))goldenSides++;if(!r.receipts.length)zeroPulseSides++;}
      check(new Set(r.receipts.map(x=>x.index)).size===r.receipts.length,"duplicate receipt");
      for(const s of r.source){const rs=r.receipts.filter(x=>x.source===s.id);check(rs.length<=3,"per-source maximum exceeded");if(rs.length===3)fullCapSources++;}
      for(const x of r.receipts){check(r.source.some(s=>s.id===x.source)&&x.target!==x.source&&x.attack===x.sourceAttack*(x.golden?3:2)&&x.health>=0&&x.summonIndex<x.index,"bad receipt");receipts++;b.receipts++;attack+=x.attack;health+=x.health;receiptGames.add(game.seed);receiptProfiles.add(profile);}
      // Very conservative screen: actual native sale of a prior physical source
      // with witnessed pulses, same prior printed summoner still retained, no
      // ghost and real current combat. Not a controlled causal alternative.
      for(const id of r.soldIds){if(r.eligible&&r.priorReceiptIds.includes(id)&&r.retainedPriorSummonerIds.length&&r.before.some(c=>c.id===id&&c.zone==="board"&&!c.golden)&&!r.afterIds.includes(id)){strictSales++;b.strictSales++;saleGames.add(game.seed);saleProfiles.add(profile);}}
    }
  }
  return {games:games.length,phases:games.reduce((n,g)=>n+g.phases,0),allSides:games.reduce((n,g)=>n+g.allSides,0),seenGames:seenGames.size,sides,lateSides,goldenSides,zeroPulseSides,fullCapSources,receipts,attack,health,receiptGames:receiptGames.size,receiptProfiles:receiptProfiles.size,nativePurchases,nativeSales,strictSaleScreen:strictSales,saleGames:saleGames.size,saleProfiles:saleProfiles.size,exposureGate:saleGames.size>=counts.minGames&&saleProfiles.size>=counts.minProfiles,perProfile,promotion:false};
}
function observe(choice:Choice):Game{
  let state=createAiLateGameBenchmarkGame("frostlamp",choice.seed,S15_V169_ROSTER_VERSION),phases=0,allSides=0;const rows:Side[]=[],trajectory=createHash("sha256");
  while(state.phase!=="gameOver"&&phases<counts.maxPhases){const flow:AiRecruitFlowRow[]=[];
    const next=advanceHeadlessGameWithRecruitFlowDiagnostics(state,r=>flow.push(r));check(hash(next)===hash(advanceHeadlessGame(state)),"native parity "+choice.seed+"/"+phases);
    if(state.phase==="recruit"&&state.round>=counts.lateRound){for(const battle of next.lastRoundBattles.filter(b=>b.round===state.round)){
      for(const seat of [battle.playerAId,battle.playerBId]){if(seat==="player-0"||(battle.isGhost&&seat===battle.playerBId))continue;allSides++;
        const player=state.players.find(p=>p.id===seat),r=flow.find(x=>x.seat===seat);check(player&&r,"native seat missing");
        const board=battle.initialBoards[seat],source=board.flatMap((c,index)=>c.definitionId===ID?[{id:c.instanceId,golden:c.golden,attack:c.attack,health:c.health,index}]:[]);
        const soldIds=r.sales.filter(x=>x.definitionId===ID).map(x=>x.instanceId),purchasedIds=r.purchases.filter(x=>x.definitionId===ID).map(x=>x.instanceId);
        const before=([['board',player.board],['hand',player.hand],['shop',player.shop]] as const).flatMap(([zone,cards])=>cards.flatMap(c=>c.kind==="minion"&&c.definitionId===ID?[{id:c.instanceId,score:scoreMinionForAi(player,c),stats:c.attack+c.health,golden:c.golden,zone}]:[]));
        if(!source.length&&!soldIds.length&&!purchasedIds.length&&!before.length)continue;
        const receipts:Receipt[]=battle.events.flatMap(e=>{
          if(e.type!=="buff"||e.actorPlayerId!==seat||e.targetPlayerId!==seat||!source.some(s=>s.id===e.actorInstanceId)||e.actorMinion?.definitionId!==ID||!e.message.includes("（本场第")||!e.targetInstanceId||typeof e.attackDelta!=="number"||typeof e.healthDelta!=="number")return [];
          const summon=battle.events.find(x=>x.type==="summon"&&x.targetPlayerId===seat&&x.targetInstanceId===e.targetInstanceId&&x.index<e.index);
          check(summon,"missing actual same-side summon");
          return [{source:e.actorInstanceId!,target:e.targetInstanceId,attack:e.attackDelta,health:e.healthDelta,index:e.index,summonIndex:summon.index,sourceAttack:e.actorMinion.attack,golden:e.actorMinion.golden}];
        });
        const prior=state.lastRoundBattles.find(b=>b.round===state.round-1&&(!b.isGhost||b.playerAId===seat)&&(b.playerAId===seat||b.playerBId===seat));
        const priorSourceIds=prior?.initialBoards[seat].filter(c=>c.definitionId===ID).map(c=>c.instanceId)??[];
        const priorReceiptIds=[...new Set(prior?.events.filter(e=>e.type==="buff"&&e.actorPlayerId===seat&&e.targetPlayerId===seat&&priorSourceIds.includes(e.actorInstanceId??"")&&e.actorMinion?.definitionId===ID&&e.message.includes("（本场第")&&typeof e.attackDelta==="number"&&typeof e.healthDelta==="number").map(e=>e.actorInstanceId!)??[])];
        const retainedPriorSummonerIds=prior?.initialBoards[seat].filter(c=>c.reborn||getMinionDefinition(c.definitionId).deathrattle?.some(e=>e.kind==="summon"||e.kind==="summonRandomMinion")).filter(c=>board.some(b=>b.instanceId===c.instanceId)).map(c=>c.instanceId)??[];
        rows.push({seat,round:state.round,ghost:battle.isGhost,source,summons:battle.events.filter(e=>e.type==="summon"&&e.actorPlayerId===seat).length,receipts,before,afterIds:board.map(c=>c.instanceId),soldIds,purchasedIds,eligible:r.before.board.length===7&&r.afterEndTurn.board.length===7&&r.before.health+r.before.armor>=15,priorReceiptIds,retainedPriorSummonerIds});
      }
    }}
    state=next;phases++;trajectory.update(hash(state));
  }
  check(state.phase==="gameOver","truncated "+choice.seed);return {...choice,phases,allSides,rows,trajectorySha256:trajectory.digest("hex")};
}
if(import.meta.url===pathToFileURL(process.argv[1]??"").href){
  if(process.argv.includes("--select")){assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});writeFileSync(arg("--manifest"),JSON.stringify({spec,counts,playedGames:0,schedule:schedule()},null,2)+"\n",{flag:"wx"});}
  else if(process.argv.includes("--verify")){const raw=gunzipSync(readFileSync(arg("--archive"))),report=JSON.parse(readFileSync(arg("--report"),"utf8"));check(sha(raw)===report.journalSha256,"archive hash");const games=raw.toString().trim().split("\n").map(l=>JSON.parse(l) as Game);check(games.length===counts.unconditional+counts.targeted&&hash(summarizeKodoFate(games))===hash(report.summary),"summary drift");console.log("verified without replay");}
  else {assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});const protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));for(const [p,h] of Object.entries(protocol.files))check(sha(readFileSync(p))===h,"file drift "+p);const loaded=readFileSync(arg("--manifest"),"utf8"),m=JSON.parse(loaded);check(sha(loaded)===protocol.manifestSha256&&m.playedGames===0&&hash(m.schedule)===hash(schedule()),"manifest drift");const pool=aiLateGamePoolIdentity("frostlamp",S15_V169_ROSTER_VERSION);check(pool.poolHash===protocol.poolHash,"pool drift");const journal=arg("--journal");writeFileSync(journal,"",{flag:"wx"});const games:Game[]=[];for(const choice of m.schedule as Choice[]){const g=observe(choice);games.push(g);appendFileSync(journal,JSON.stringify(g)+"\n");console.error("complete",g.seed,g.phases,g.rows.length);}const report={spec,counts,pool,protocolSha256:sha(readFileSync(arg("--protocol"))),manifestSha256:sha(loaded),journalSha256:sha(readFileSync(journal)),summary:summarizeKodoFate(games)};writeFileSync(arg("--report"),JSON.stringify(report,null,2)+"\n");console.log(JSON.stringify(report.summary,null,2));}
}
