/** Native same-pool observations: persistent spell growth and next recruitment.
 * No policy change or alternative action. The next recruit is observed only
 * after the previous genuine battle, never used to choose actions. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {gunzipSync} from "node:zlib";
import {pathToFileURL} from "node:url";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics,type AiRecruitFlowRow} from "../lib/game/engine.ts";
import {getMinionDefinition} from "../lib/game/content.ts";
import {S15_V171_ROSTER_VERSION} from "../lib/game/s15-rotation-v171.ts";
import {S15_BLUE_WHELP_ID,S15_LIGHT_GENERATOR_ID,S15_RIBBITING_MAGICIAN_ID} from "../lib/game/s15-rotation-v84.ts";
import type {BattleSummary,PlayerId} from "../lib/game/types.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {hashedCandidateSeeds} from "./select-balanced-tribe-seeds.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
const ids=[S15_BLUE_WHELP_ID,S15_LIGHT_GENERATOR_ID,S15_RIBBITING_MAGICIAN_ID] as const;
const labels=["进击","圣盾失去","复仇"] as const;
const spec={blockStart:103280001,blockSize:2000,salt:"r190-v171-spell-ledger-cashout-v1",candidateCount:2000};
const counts={unconditional:24,targeted:40,maxPhases:80,lateRound:9,minGames:12,minProfiles:4};
const sha=(v:string|Buffer)=>createHash("sha256").update(v).digest("hex"),hash=(x:unknown)=>sha(JSON.stringify(x));
function check(v:unknown,m:string):asserts v{if(!v)throw Error(m);}
function arg(k:string):string{const i=process.argv.indexOf(k);check(i>=0&&!!process.argv[i+1],"missing "+k);return process.argv[i+1];}
const isSource=(id:string)=>ids.some(x=>x===id);
type Choice={seed:number;stratum:"unconditional"|"two-engine-tribes";tribes:string[];event:string|null};
type Receipt={source:string;definitionId:string;golden:boolean;index:number;attack:number;health:number;trigger:string};
type Side={seat:PlayerId;profile:string;round:number;priorRound:number|null;priorReceipts:Receipt[];receipts:Receipt[];currentSources:string[];currentSourceIds:string[];beforeSources:string[];soldIds:string[];purchasedIds:string[];afterIds:string[];health:number;full:boolean;priorSpells:number;nextSpells:number;casts:Array<{id:string;definitionId:string;delta:number;retained:boolean;otherChange:boolean}>};
type Game=Choice&{phases:number;allSides:number;rows:Side[];trajectorySha256:string};
function schedule():Choice[]{const rows:Choice[]=[];let targeted=0;for(const [i,seed] of hashedCandidateSeeds(spec).entries()){
  const s=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V171_ROSTER_VERSION),tribes=[...s.activeTribes],count=tribes.filter(x=>x==="beast"||x==="dragon"||x==="mech").length;
  if(i<counts.unconditional)rows.push({seed,stratum:"unconditional",tribes,event:s.systemEventId});
  else if(count>=2){rows.push({seed,stratum:"two-engine-tribes",tribes,event:s.systemEventId});if(++targeted===counts.targeted)break;}
}check(rows.length===counts.unconditional+counts.targeted,"stratum not available");return rows;}
/** All receipts are actual persistent events on a genuine side. Native event
 * payload has zero direct stat delta; require exact effect label, ID and
 * normal/golden amount, not a predicted buff from board/shield counts. */
export function spellLedgerReceipts(battle:BattleSummary,seat:PlayerId):Receipt[]{
  if(battle.isGhost&&battle.playerBId===seat)return [];
  return battle.events.flatMap(e=>{
    if(e.type!=="buff"||!e.permanentEffectImprovement||e.actorPlayerId!==seat||e.targetPlayerId!==seat||!e.minion||!e.actorInstanceId||e.targetInstanceId!==e.actorInstanceId||e.minion.instanceId!==e.actorInstanceId)return [];
    const index=ids.findIndex(id=>id===e.minion!.definitionId);
    if(index<0)return [];
    const id=ids[index],trigger=labels[index],name=getMinionDefinition(id).name,golden=e.minion.golden;
    const prefix=(golden?"金色·":"")+name+"的"+trigger+"使酒馆法术永久额外获得+";
    if(!e.message.startsWith(prefix))return [];
    const m=e.message.slice(prefix.length).match(/^(\d+)\/\+(\d+)。$/u);check(m,"invalid receipt message");
    const attack=Number(m[1]),health=Number(m[2]),scale=golden?2:1;
    const effect=index===0?{attack:0,health:1}:index===1?{attack:2,health:0}:{attack:2,health:1};
    check(attack===effect.attack*scale&&health===effect.health*scale,"unexpected printed gain");
    check(e.attackDelta===0&&e.healthDelta===0,"receipt is not a ledger improvement");
    return [{source:e.actorInstanceId,definitionId:id,golden,index:e.index,attack,health,trigger}];
  });
}
const simple=new Set(["pointyArrow","tavernDishBanana","frostlampKindling","repairJob","seafoodStew","shinyRing"]);
function observe(choice:Choice):Game{
  let state=createAiLateGameBenchmarkGame("frostlamp",choice.seed,S15_V171_ROSTER_VERSION),phases=0,allSides=0;const rows:Side[]=[],trajectory=createHash("sha256");
  while(state.phase!=="gameOver"&&phases<counts.maxPhases){
    const flow:AiRecruitFlowRow[]=[];const next=advanceHeadlessGameWithRecruitFlowDiagnostics(state,r=>flow.push(r),false,true);
    check(hash(next)===hash(advanceHeadlessGame(state)),"native parity "+choice.seed+"/"+phases);
    if(state.phase==="recruit"&&state.round>=counts.lateRound){
      for(const battle of next.lastRoundBattles.filter(b=>b.round===state.round))for(const seat of [battle.playerAId,battle.playerBId]){
        if(seat==="player-0"||(battle.isGhost&&seat===battle.playerBId))continue;
        allSides++;const player=state.players.find(p=>p.id===seat),after=next.players.find(p=>p.id===seat),r=flow.find(x=>x.seat===seat);check(player&&after&&r,"missing seat");
        const board=battle.initialBoards[seat],prior=state.lastRoundBattles.find(b=>b.round===state.round-1&&(!b.isGhost||b.playerAId===seat)&&(b.playerAId===seat||b.playerBId===seat));
        const receipts=spellLedgerReceipts(battle,seat),priorReceipts=prior?spellLedgerReceipts(prior,seat):[];
        const currentSources=board.filter(c=>isSource(c.definitionId)),beforeSources=player.board.filter(c=>isSource(c.definitionId)).map(c=>c.instanceId),
          soldIds=r.sales.filter(c=>isSource(c.definitionId)).map(c=>c.instanceId),purchasedIds=r.purchases.filter(c=>isSource(c.definitionId)).map(c=>c.instanceId);
        if(!currentSources.length&&!beforeSources.length&&!soldIds.length&&!purchasedIds.length&&!priorReceipts.length&&!receipts.length)continue;
        const casts=(r.targetedBuffs??[]).flatMap(c=>{
          if(c.family!=="tavernSpell"||!simple.has(c.effect)||!c.targetAfter)return [];
          const delta=c.targetAfter.stats-c.targetBefore.stats;
          if(delta<=0)return [];
          return [{id:c.spellId,definitionId:c.definitionId,delta,retained:board.some(b=>b.instanceId===c.targetId&&b.definitionId===c.targetDefinitionId),otherChange:c.trackedOtherChange||c.targetStructureChanged}];
        });
        rows.push({seat,profile:r.profile,round:state.round,priorRound:prior?.round??null,priorReceipts,receipts,currentSources:currentSources.map(c=>c.definitionId),currentSourceIds:currentSources.map(c=>c.instanceId),beforeSources,soldIds,purchasedIds,afterIds:board.map(c=>c.instanceId),health:r.before.health+r.before.armor,full:r.before.board.length===7&&r.afterEndTurn.board.length===7,priorSpells:player.tavernSpellsCast,nextSpells:after.tavernSpellsCast,casts});
      }
    }
    state=next;phases++;trajectory.update(hash(state));
  }
  check(state.phase==="gameOver","truncated "+choice.seed);return {...choice,phases,allSides,rows,trajectorySha256:trajectory.digest("hex")};
}
export function summarizeSpellLedger(games:Game[]){
  check(new Set(games.map(g=>g.seed)).size===games.length,"duplicate game");
  const bySource:Record<string,{sides:number;pulses:number;attack:number;health:number;golden:number}>={},byProfile:Record<string,{sides:number;pulses:number;strict:number}>={};
  const pulseGames=new Set<number>(),strictGames=new Set<number>(),strictProfiles=new Set<string>(),nextGames=new Set<number>();
  let sourceSides=0,pulses=0,att=0,hp=0,priorSides=0,nextPhysicalCasts=0,nextRetainedCasts=0,nextPositiveStats=0,strictSales=0,actualSales=0,purchases=0,zeroPulseSides=0,roundsWithPriorAndNoCast=0;
  for(const g of games){check(new Set(g.rows.map(r=>r.seat+"/"+r.round)).size===g.rows.length,"duplicate seat-round");
    for(const r of g.rows){
      check(r.seat!=="player-0"&&r.round>=counts.lateRound,"out of scope");check(new Set(r.receipts.map(x=>x.index)).size===r.receipts.length&&new Set(r.priorReceipts.map(x=>x.index)).size===r.priorReceipts.length,"duplicate receipt");
      const profile=byProfile[r.profile]??={sides:0,pulses:0,strict:0};
      if(r.currentSources.length){sourceSides++;profile.sides++;if(!r.receipts.length)zeroPulseSides++;for(const id of new Set(r.currentSources)){const b=bySource[id]??={sides:0,pulses:0,attack:0,health:0,golden:0};b.sides++;}}
      for(const x of r.receipts){const b=bySource[x.definitionId]??={sides:0,pulses:0,attack:0,health:0,golden:0};b.pulses++;b.attack+=x.attack;b.health+=x.health;b.golden+=Number(x.golden);pulses++;att+=x.attack;hp+=x.health;profile.pulses++;pulseGames.add(g.seed);}
      actualSales+=r.soldIds.length;purchases+=r.purchasedIds.length;
      if(!r.priorReceipts.length)continue;
      check(r.priorRound===r.round-1,"prior combat round mismatch");priorSides++;nextPhysicalCasts+=r.casts.length;nextRetainedCasts+=r.casts.filter(c=>c.retained).length;nextPositiveStats+=r.casts.filter(c=>c.retained).reduce((n,c)=>n+c.delta,0);
      if(r.casts.some(c=>c.retained))nextGames.add(g.seed);else roundsWithPriorAndNoCast++;
      // Screen: actual source sale after >=2 genuine prior pulses, full board,
      // health buffer, with a real retained stat spell in ensuing Recruit.
      // This only identifies places worth reviewing, never establishes a
      // counterfactual benefit or attributes total cast stats to that source.
      for(const id of r.soldIds)if(r.full&&r.health>=15&&r.beforeSources.includes(id)&&!r.afterIds.includes(id)&&
        r.priorReceipts.filter(x=>x.source===id).length>=2&&r.casts.some(c=>c.retained&&!c.otherChange)){
        strictSales++;strictGames.add(g.seed);strictProfiles.add(r.profile);profile.strict++;
      }
    }
  }
  return {games:games.length,phases:games.reduce((n,g)=>n+g.phases,0),allSides:games.reduce((n,g)=>n+g.allSides,0),sourceSides,zeroPulseSides,pulses,attack:att,health:hp,pulseGames:pulseGames.size,priorSides,nextPhysicalCasts,nextRetainedCasts,nextPositiveStats,nextGames:nextGames.size,roundsWithPriorAndNoCast,actualSales,purchases,strictSales,strictGames:strictGames.size,strictProfiles:strictProfiles.size,exposureGate:strictGames.size>=counts.minGames&&strictProfiles.size>=counts.minProfiles,bySource,byProfile,promotion:false};
}
if(import.meta.url===pathToFileURL(process.argv[1]??"").href){
  if(process.argv.includes("--select")){assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});writeFileSync(arg("--manifest"),JSON.stringify({spec,counts,playedGames:0,schedule:schedule()},null,2)+"\n",{flag:"wx"});}
  else if(process.argv.includes("--verify")){const raw=gunzipSync(readFileSync(arg("--archive"))),report=JSON.parse(readFileSync(arg("--report"),"utf8")),m=JSON.parse(readFileSync(arg("--manifest"),"utf8"));check(sha(raw)===report.journalSha256&&sha(readFileSync(arg("--manifest")))===report.manifestSha256,"archive hash");const games=raw.toString().trim().split("\n").map(l=>JSON.parse(l) as Game);check(games.length===counts.unconditional+counts.targeted&&hash(games.map(g=>g.seed))===hash(m.schedule.map((x:Choice)=>x.seed))&&hash(summarizeSpellLedger(games))===hash(report.summary),"summary drift");console.log("verified without replay");}
  else{assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});const protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));check(hash(protocol.spec)===hash(spec)&&hash(protocol.counts)===hash(counts),"protocol drift");for(const [p,h] of Object.entries(protocol.files))check(sha(readFileSync(p))===h,"file drift "+p);const loaded=readFileSync(arg("--manifest"),"utf8"),m=JSON.parse(loaded);check(sha(loaded)===protocol.manifestSha256&&m.playedGames===0&&hash(m.schedule)===hash(schedule()),"manifest drift");const pool=aiLateGamePoolIdentity("frostlamp",S15_V171_ROSTER_VERSION);check(pool.poolHash===protocol.poolHash,"pool drift");const journal=arg("--journal");writeFileSync(journal,"",{flag:"wx"});const games:Game[]=[];for(const choice of m.schedule as Choice[]){const g=observe(choice);games.push(g);appendFileSync(journal,JSON.stringify(g)+"\n");console.error("complete",g.seed,g.phases,g.rows.length);}const report={spec,counts,pool,protocolSha256:sha(readFileSync(arg("--protocol"))),manifestSha256:sha(loaded),journalSha256:sha(readFileSync(journal)),summary:summarizeSpellLedger(games)};writeFileSync(arg("--report"),JSON.stringify(report,null,2)+"\n");console.log(JSON.stringify(report.summary,null,2));}
}
