/** Actual v151 seven-seat late-game permanent Deathrattle activation audit.
 * Candidate exposure only; no new score, policy, hidden opponent data or
 * future reason is fed to the game. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGameWithPermanentDeathrattleDiagnostics,inspectPermanentDeathrattlePrints,type AiPermanentDeathrattleReceipt} from "../lib/game/engine.ts";
import {LIVE_ROSTER_VERSION} from "../lib/game/content.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
const range={startSeed:102850001,seeds:48};
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
function check(v:unknown,msg:string):asserts v{if(!v)throw Error(msg);}
const arg=(name:string)=>{const i=process.argv.indexOf(name);check(i>=0&&!!process.argv[i+1],"missing "+name);return process.argv[i+1];};
const fileSha=(path:string)=>createHash("sha256").update(readFileSync(path)).digest("hex");
const protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
check(hash(protocol.range)===hash(range),"schedule mismatch");
for(const [path,sha] of Object.entries(protocol.candidateFilesSha256))check(fileSha(path)===sha,"source drift "+path);
const base=resolve(arg("--baseline-dir"));
check(fileSha(resolve(base,"lib/game/engine.ts"))===protocol.baselineEngineSha256,"baseline engine mismatch");
const old=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href);
const oldBench=await import(pathToFileURL(resolve(base,"scripts/benchmark-ai-late-game.ts")).href);
const oldLedger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href);
oldLedger.assertAiBenchmarkSeedAccess(range);
const pool=aiLateGamePoolIdentity("frostlamp",LIVE_ROSTER_VERSION);
check(pool.poolHash===protocol.poolHash&&hash(pool)===hash(oldBench.aiLateGamePoolIdentity("frostlamp",LIVE_ROSTER_VERSION)),"pool drift");
type Start={seed:number;round:number;seat:string;profile:string;sourceId:string;definitionId:string;
  initialIndex:number;initialStats:[number,number];golden:boolean;taunt:boolean;handLearned:boolean;
  prints:ReturnType<typeof inspectPermanentDeathrattlePrints>;matchingReceiptCount:number;
  aliveFinal:boolean;attacks:number;earlierInitialAttackerAttacked:boolean;
  outcome:"win"|"loss"|"tie";damage:number;opportunity:boolean};
const starts:Start[]=[],receipts:Array<AiPermanentDeathrattleReceipt&{seed:number;profile:string}>=[];
const phases:Array<{seed:number;count:number;sha256:string}>=[];
let actualBattleSides=0,scopePhases=0,ignoredGhost=0,ignoredHuman=0,unmatchedCurrentReceipts=0,completed=0;
for(let seed=range.startSeed;seed<range.startSeed+range.seeds;seed++){
  let s=createAiLateGameBenchmarkGame("frostlamp",seed,LIVE_ROSTER_VERSION),steps=0;
  const trajectory=createHash("sha256").update(hash(s));
  while(s.phase!=="gameOver"&&steps<80){
    const observed:AiPermanentDeathrattleReceipt[]=[];
    const next=advanceHeadlessGameWithPermanentDeathrattleDiagnostics(s,r=>observed.push(r));
    check(hash(next)===hash(old.advanceHeadlessGame(s)),"deployed/plain state drift "+seed+"/"+steps);
    if(s.phase==="recruit"){
      const battles=next.lastRoundBattles.filter(b=>b.round===s.round);
      for(const r of observed){
        check(r.round===s.round,"round mismatch");
        check(r.eventIndexAfter>=r.eventIndexBefore,"event index reversed");
        if(r.ghost){check(r.before===null&&r.after===null,"ghost ledger written");ignoredGhost++;continue;}
        if(r.seat==="player-0"){ignoredHuman++;continue;}
        check(r.before!==null&&r.after!==null,"real owner missing ledger");
        check(r.after.attack>=r.before.attack&&r.after.health>=r.before.health,"nonmonotonic direct receipt");
        check(battles.some(b=>b.playerAId===r.seat||(!b.isGhost&&b.playerBId===r.seat)),"receipt outside actual battle");
        receipts.push({...r,seed,profile:getAiStrategyProfile(r.seat).id});
      }
      for(const battle of battles)for(const seat of [battle.playerAId,...(battle.isGhost?[]:[battle.playerBId])]){
        if(seat==="player-0")continue;
        actualBattleSides++;
        const own=battle.initialBoards[seat],final=battle.finalBoards[seat];
        const current=observed.filter(r=>r.seat===seat&&!r.ghost);
        const initial=new Set(own.map(c=>c.instanceId));
        unmatchedCurrentReceipts+=current.filter(r=>!initial.has(r.sourceId)).length;
        if(s.round<9)continue;
        for(const [initialIndex,source] of own.entries()){
          const prints=inspectPermanentDeathrattlePrints(source);if(!prints.length)continue;
          const matches=current.filter(r=>r.sourceId===source.instanceId&&r.originalHost&&prints.some(p=>
            p.componentId===r.componentId&&p.componentInstanceId===r.componentInstanceId&&p.effectIndex===r.effectIndex&&p.kind===r.kind));
          const attacks=battle.events.filter(e=>e.type==="attack"&&e.actorPlayerId===seat&&e.actorInstanceId===source.instanceId).length;
          const earlierInitialAttackerAttacked=own.slice(0,initialIndex).some(c=>battle.events.some(e=>e.type==="attack"&&e.actorPlayerId===seat&&e.actorInstanceId===c.instanceId));
          const aliveFinal=final.some(c=>c.instanceId===source.instanceId&&c.health>0);
          // Strict, observational development gate: physical original finishes
          // alive without a printed activation or attack, despite earlier units
          // actually attacking. Not evidence that earlier placement fixes it.
          const opportunity=matches.length===0&&aliveFinal&&attacks===0&&earlierInitialAttackerAttacked&&initialIndex>0;
          starts.push({seed,round:s.round,seat,profile:getAiStrategyProfile(seat).id,sourceId:source.instanceId,definitionId:source.definitionId,
            initialIndex,initialStats:[source.attack,source.health],golden:source.golden,taunt:source.taunt,handLearned:source.learnedDeathrattles?.length?true:false,
            prints,matchingReceiptCount:matches.length,aliveFinal,attacks,earlierInitialAttackerAttacked,
            outcome:battle.winnerId===seat?"win":battle.winnerId===null?"tie":"loss",
            damage:battle.playerAId===seat?battle.damageToPlayerA:battle.damageToPlayerB,opportunity});
        }
      }
    }else check(observed.length===0,"unrelated phase receipts");
    s=next;trajectory.update(hash(next));steps++;
  }
  check(s.phase==="gameOver","truncated "+seed);completed++;scopePhases+=steps;
  phases.push({seed,count:steps,sha256:trajectory.digest("hex")});console.error("complete",seed,steps,starts.length,receipts.length);
}
const selected=starts.filter(s=>s.opportunity),windows=new Set(selected.map(s=>s.seed+"/"+s.seat+"/"+s.round)),games=new Set(selected.map(s=>s.seed)),profiles=new Set(selected.map(s=>s.profile));
const byKind=Object.fromEntries([...new Set(receipts.map(r=>r.kind))].sort().map(kind=>{
  const rows=receipts.filter(r=>r.kind===kind&&r.round>=9);
  return [kind,{actualLate:rows.length,uniqueGames:new Set(rows.map(r=>r.seed)).size,
    fromLivingSource:rows.filter(r=>r.sourceAlive).length,originalHost:rows.filter(r=>r.originalHost).length,
    positiveLedger:rows.filter(r=>r.before&&r.after&&(r.after.attack>r.before.attack||r.after.health>r.before.health)).length,
    zeroLivingMatching:rows.filter(r=>r.matchingLiving===0).length,
    attackDelta:rows.reduce((s,r)=>s+(r.after?.attack??0)-(r.before?.attack??0),0),
    healthDelta:rows.reduce((s,r)=>s+(r.after?.health??0)-(r.before?.health??0),0)}];
}));
const profilesSummary=Object.fromEntries(Array.from({length:7},(_,i)=>getAiStrategyProfile("player-"+(i+1)).id).map(profile=>{
 const rows=starts.filter(s=>s.profile===profile);return [profile,{starts:rows.length,activated:rows.filter(x=>x.matchingReceiptCount>0).length,opportunities:rows.filter(x=>x.opportunity).length}];
}));
const report={protocol:protocol.protocol,pool,range,completed,scopePhases,actualBattleSides,ignoredGhost,ignoredHuman,unmatchedCurrentReceipts,
 lateStarts:starts.length,activated:starts.filter(s=>s.matchingReceiptCount>0).length,
 survivedNoActivation:starts.filter(s=>s.aliveFinal&&s.matchingReceiptCount===0).length,
 strictOpportunity:{sources:selected.length,windows:windows.size,games:games.size,profiles:[...profiles].sort(),passed:windows.size>=20&&games.size>=14&&profiles.size===7},
 byKind,profilesSummary,starts,receipts,phases};
writeFileSync(arg("--output"),JSON.stringify(report,null,2)+"\n");
