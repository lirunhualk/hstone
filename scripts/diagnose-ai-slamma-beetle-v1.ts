/** Read-only, fixed same-pool natural audit of grown Beetle summoning + Slamma.
 * No policy treatment, new combat simulation, or hidden information in scoring. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {gunzipSync} from "node:zlib";
import {pathToFileURL} from "node:url";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics,scoreMinionForAi,type AiRecruitFlowRow,type BattleSummary} from "../lib/game/engine.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
import {S15_V169_ROSTER_VERSION} from "../lib/game/s15-rotation-v169.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {hashedCandidateSeeds} from "./select-balanced-tribe-seeds.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
const ID="BG26_802",TOKEN="live-beetle-token";
const spec={blockStart:103240001,blockSize:2000,salt:"r187-v169-slamma-beetle-v1",candidateCount:2000};
const counts={unconditional:16,targeted:48,maxPhases:80,lateRound:9,minPulse:20,minGames:12,minProfiles:4};
const sha=(v:string|Buffer)=>createHash("sha256").update(v).digest("hex"),hash=(x:unknown)=>sha(JSON.stringify(x));
function check(v:unknown,m:string):asserts v{if(!v)throw Error(m);}
function arg(k:string):string{const i=process.argv.indexOf(k);check(i>=0&&!!process.argv[i+1],"missing "+k);return process.argv[i+1];}
type Choice={seed:number;stratum:"unconditional"|"beast";event:string|null;beast:boolean};
export type Pulse={sourceId:string;targetId:string;targetDefinitionId:string;sourceGolden:boolean;delta:number;targetAttackAfter:number;summonIndex:number;buffIndex:number;summonerId:string|null;attackIndices:number[];attackAmounts:number[]};
type Side={seat:string;round:number;ghost:boolean;sourceIds:string[];boardBeforeIds:string[];boardAfterIds:string[];soldIds:string[];purchasedSlammaIds:string[];soldSlammaIds:string[];eligible:boolean;startBeetleAttackBonus:number;startSlammaScores:{id:string;score:number;zone:string}[];pulses:Pulse[];priorPulses:Pulse[]};
type Game=Choice&{phases:number;allSides:number;rows:Side[];trajectorySha256:string};
function schedule():Choice[]{const rows:Choice[]=[];let n=0;
  for(const [i,seed] of hashedCandidateSeeds(spec).entries()){
    const s=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V169_ROSTER_VERSION),beast=s.activeTribes.includes("beast");
    if(i<counts.unconditional)rows.push({seed,stratum:"unconditional",event:s.systemEventId,beast});
    else if(beast&&s.pool[ID]>0){rows.push({seed,stratum:"beast",event:s.systemEventId,beast});if(++n===counts.targeted)break;}
  }
  check(rows.length===counts.unconditional+counts.targeted,"frozen initial-only stratum shortfall");return rows;
}
function getPulses(battle:BattleSummary,seat:string):Pulse[]{
  const initial=battle.initialBoards[seat]??[],sources=new Set(initial.filter(c=>c.definitionId===ID).map(c=>c.instanceId));
  return battle.events.flatMap(e=>{
    if(e.type!=="buff"||e.actorPlayerId!==seat||e.targetPlayerId!==seat||!e.actorInstanceId||!sources.has(e.actorInstanceId)||e.actorMinion?.definitionId!==ID||!e.message.includes("的攻击力变为")||!e.targetInstanceId||!e.minion||typeof e.attackDelta!=="number")return [];
    const summon=battle.events.findLast(x=>x.index<e.index&&x.type==="summon"&&x.targetPlayerId===seat&&x.targetInstanceId===e.targetInstanceId);
    check(summon&&summon.minion?.definitionId===e.minion.definitionId,"missing same-instance native summon");
    const before=e.minion.attack-e.attackDelta,expected=before*(e.actorMinion.golden?2:1);
    check(e.attackDelta===expected&&before>=0,"native multiplier mismatch");
    // Use actual later attack events, stopping at the next death of this same
    // entity if it is revived with a reused instance ID. Amount is attack power,
    // not HP damage (shield, poison, retaliation etc. can change damage).
    const death=battle.events.find(x=>x.index>e.index&&x.type==="death"&&x.actorPlayerId===seat&&x.actorInstanceId===e.targetInstanceId);
    const attacks=battle.events.filter(x=>x.index>e.index&&(!death||x.index<death.index)&&x.type==="attack"&&x.actorPlayerId===seat&&x.actorInstanceId===e.targetInstanceId&&typeof x.amount==="number");
    return [{sourceId:e.actorInstanceId,targetId:e.targetInstanceId,targetDefinitionId:e.minion.definitionId,sourceGolden:e.actorMinion.golden,delta:e.attackDelta,targetAttackAfter:e.minion.attack,summonIndex:summon.index,buffIndex:e.index,summonerId:summon.actorInstanceId??null,attackIndices:attacks.map(x=>x.index),attackAmounts:attacks.map(x=>x.amount!)}];
  });
}
export function summarizeSlammaBeetle(games:readonly Game[]){
  check(new Set(games.map(g=>g.seed)).size===games.length,"duplicate games");
  const sourceGames=new Set<number>(),beetleGames=new Set<number>(),highGames=new Set<number>(),highProfiles=new Set<string>(),screenGames=new Set<number>(),screenProfiles=new Set<string>();
  const windows:{seed:number;seat:string;profile:string;round:number;kind:"slamma-sale"|"summoner-sale";sourceId:string;summonerId:string;delta:number}[]=[];
  let sourceSides=0,zeroPulseSides=0,allPulses=0,beetlePulses=0,beetleDelta=0,highBeetlePulses=0,highAttackingBeetles=0,highBeetlesWithAttack=0,purchases=0,sales=0,goldenSourcePulses=0;
  for(const game of games){check(new Set(game.rows.map(r=>r.seat+"/"+r.round)).size===game.rows.length,"duplicate seat-round");for(const r of game.rows){
    check(r.seat!=="player-0"&&r.round>=counts.lateRound,"scope");if(r.ghost)continue;
    const profile=getAiStrategyProfile(r.seat).id;
    if(r.sourceIds.length){sourceGames.add(game.seed);sourceSides++;if(!r.pulses.length)zeroPulseSides++;}purchases+=r.purchasedSlammaIds.length;sales+=r.soldSlammaIds.length;
    check(new Set(r.pulses.map(p=>p.buffIndex)).size===r.pulses.length,"duplicate pulse");
    const highAttacked=new Set<string>();
    for(const p of r.pulses){check(r.sourceIds.includes(p.sourceId)&&p.targetId!==p.sourceId&&p.summonIndex<p.buffIndex&&p.delta===(p.targetAttackAfter-p.delta)*(p.sourceGolden?2:1)&&p.attackIndices.length===p.attackAmounts.length&&p.attackIndices.every(i=>i>p.buffIndex),"invalid receipt");allPulses++;if(p.sourceGolden)goldenSourcePulses++;
      if(p.targetDefinitionId===TOKEN){beetlePulses++;beetleDelta+=p.delta;beetleGames.add(game.seed);if(p.delta>=counts.minPulse){highBeetlePulses++;highGames.add(game.seed);highProfiles.add(profile);if(p.attackIndices.length){highAttacked.add(p.targetId+"/"+p.summonIndex);highBeetlesWithAttack++;}}}
    }highAttackingBeetles+=highAttacked.size;
    // Strict screen only, no inferred counterfactual: prior actual >=20 attack
    // transfer to Beetle, recipient subsequently attacked, both partners on
    // prior and current Recruit start, healthy full board, real sale and other
    // partner retained in current non-ghost combat. Dedup pair per seat-turn.
    const seen=new Set<string>();if(r.eligible)for(const p of r.priorPulses){if(p.targetDefinitionId!==TOKEN||p.delta<counts.minPulse||!p.attackIndices.length||!p.summonerId||!r.boardBeforeIds.includes(p.sourceId)||!r.boardBeforeIds.includes(p.summonerId))continue;
      const pair=p.sourceId+"/"+p.summonerId;if(seen.has(pair))continue;
      const soldSlamma=r.soldSlammaIds.includes(p.sourceId)&&!r.boardAfterIds.includes(p.sourceId)&&r.boardAfterIds.includes(p.summonerId);
      const soldSummoner=r.soldIds.includes(p.summonerId)&&!r.boardAfterIds.includes(p.summonerId)&&r.boardAfterIds.includes(p.sourceId);
      if(soldSlamma||soldSummoner){seen.add(pair);windows.push({seed:game.seed,seat:r.seat,profile,round:r.round,kind:soldSlamma?"slamma-sale":"summoner-sale",sourceId:p.sourceId,summonerId:p.summonerId,delta:p.delta});screenGames.add(game.seed);screenProfiles.add(profile);}
    }
  }}
  return {games:games.length,phases:games.reduce((n,g)=>n+g.phases,0),allSides:games.reduce((n,g)=>n+g.allSides,0),sourceGames:sourceGames.size,sourceSides,zeroPulseSides,purchases,sales,allPulses,goldenSourcePulses,beetleGames:beetleGames.size,beetlePulses,beetleDelta,highBeetlePulses,highGames:highGames.size,highProfiles:highProfiles.size,highBeetlesWithAttack,highAttackingBeetles,windows,screenGames:screenGames.size,screenProfiles:screenProfiles.size,exposureGate:screenGames.size>=counts.minGames&&screenProfiles.size>=counts.minProfiles,promotion:false};
}
function observe(choice:Choice):Game{
  let state=createAiLateGameBenchmarkGame("frostlamp",choice.seed,S15_V169_ROSTER_VERSION),phases=0,allSides=0;const rows:Side[]=[],trajectory=createHash("sha256");
  while(state.phase!=="gameOver"&&phases<counts.maxPhases){const flow:AiRecruitFlowRow[]=[];
    const next=advanceHeadlessGameWithRecruitFlowDiagnostics(state,r=>flow.push(r));check(hash(next)===hash(advanceHeadlessGame(state)),"native phase parity "+choice.seed+"/"+phases);
    if(state.phase==="recruit"&&state.round>=counts.lateRound)for(const battle of next.lastRoundBattles.filter(b=>b.round===state.round))for(const seat of [battle.playerAId,battle.playerBId]){
      if(seat==="player-0"||(battle.isGhost&&seat===battle.playerBId))continue;allSides++;
      const player=state.players.find(p=>p.id===seat),r=flow.find(x=>x.seat===seat);check(player&&r,"native seat missing");
      const board=battle.initialBoards[seat],sourceIds=board.filter(c=>c.definitionId===ID).map(c=>c.instanceId),soldSlammaIds=r.sales.filter(x=>x.definitionId===ID).map(x=>x.instanceId),purchasedSlammaIds=r.purchases.filter(x=>x.definitionId===ID).map(x=>x.instanceId);
      const startSlammaScores=([['board',player.board],['hand',player.hand],['shop',player.shop]] as const).flatMap(([zone,cards])=>cards.flatMap(c=>c.kind==="minion"&&c.definitionId===ID?[{id:c.instanceId,score:scoreMinionForAi(player,c),zone}]:[]));
      const prior=state.lastRoundBattles.find(b=>b.round===state.round-1&&!b.isGhost&&(b.playerAId===seat||b.playerBId===seat));
      const priorPulses=prior?getPulses(prior,seat):[];
      if(!sourceIds.length&&!soldSlammaIds.length&&!purchasedSlammaIds.length&&!startSlammaScores.length&&!priorPulses.length)continue;
      rows.push({seat,round:state.round,ghost:battle.isGhost,sourceIds,boardBeforeIds:player.board.map(c=>c.instanceId),boardAfterIds:board.map(c=>c.instanceId),soldIds:r.sales.map(x=>x.instanceId),purchasedSlammaIds,soldSlammaIds,eligible:r.before.board.length===7&&r.afterEndTurn.board.length===7&&r.before.health+r.before.armor>=15,startBeetleAttackBonus:player.beetleAttackBonus,startSlammaScores,pulses:getPulses(battle,seat),priorPulses});
    }
    state=next;phases++;trajectory.update(hash(state));
  }
  check(state.phase==="gameOver","truncated "+choice.seed);return {...choice,phases,allSides,rows,trajectorySha256:trajectory.digest("hex")};
}
if(import.meta.url===pathToFileURL(process.argv[1]??"").href){
  if(process.argv.includes("--select")){assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});writeFileSync(arg("--manifest"),JSON.stringify({spec,counts,playedGames:0,schedule:schedule()},null,2)+"\n",{flag:"wx"});}
  else if(process.argv.includes("--verify")){const raw=gunzipSync(readFileSync(arg("--archive"))),report=JSON.parse(readFileSync(arg("--report"),"utf8")),m=JSON.parse(readFileSync(arg("--manifest"),"utf8"));check(sha(raw)===report.journalSha256&&sha(readFileSync(arg("--manifest")))===report.manifestSha256,"artifact hash");const games=raw.toString().trim().split("\n").map(l=>JSON.parse(l) as Game);check(games.length===counts.unconditional+counts.targeted&&hash(games.map(g=>g.seed))===hash(m.schedule.map((c:Choice)=>c.seed))&&hash(summarizeSlammaBeetle(games))===hash(report.summary),"summary or schedule drift");console.log("verified without replay");}
  else {assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});const protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));for(const [p,h] of Object.entries(protocol.files))check(sha(readFileSync(p))===h,"file drift "+p);const loaded=readFileSync(arg("--manifest"),"utf8"),m=JSON.parse(loaded);check(sha(loaded)===protocol.manifestSha256&&m.playedGames===0&&hash(m.schedule)===hash(schedule()),"manifest drift");const pool=aiLateGamePoolIdentity("frostlamp",S15_V169_ROSTER_VERSION);check(pool.poolHash===protocol.poolHash,"pool drift");const journal=arg("--journal");writeFileSync(journal,"",{flag:"wx"});const games:Game[]=[];for(const choice of m.schedule as Choice[]){const g=observe(choice);games.push(g);appendFileSync(journal,JSON.stringify(g)+"\n");console.error("complete",g.seed,g.phases,g.rows.length);}const report={spec,counts,pool,protocolSha256:sha(readFileSync(arg("--protocol"))),manifestSha256:sha(loaded),journalSha256:sha(readFileSync(journal)),summary:summarizeSlammaBeetle(games)};writeFileSync(arg("--report"),JSON.stringify(report,null,2)+"\n");console.log(JSON.stringify(report.summary,null,2));}
}
