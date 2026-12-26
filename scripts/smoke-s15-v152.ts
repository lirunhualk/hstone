/** Native v152 Patron Gatherer actual purchase and physical one-time mission
 * receipts with exact old-v151 state parity. No cross-pool strength claim. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics,type AiPatronMissionReceipt} from "../lib/game/engine.ts";
import {S15_V151_ROSTER_VERSION,S15_V151_RETIRED_MINION_IDS} from "../lib/game/s15-rotation-v151.ts";
import {S15_V152_ROSTER_VERSION,S15_PATRON_GATHERER_ID} from "../lib/game/s15-rotation-v152.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
const range={startSeed:102860001,seeds:32},compatRange={startSeed:102861001,seeds:8};
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
function check(v:unknown,msg:string):asserts v{if(!v)throw Error(msg);}
const arg=(name:string)=>{const i=process.argv.indexOf(name);check(i>=0&&!!process.argv[i+1],"missing "+name);return process.argv[i+1];};
const protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
const fileSha=(path:string)=>createHash("sha256").update(readFileSync(path)).digest("hex");
check(hash(protocol.range)===hash(range)&&hash(protocol.compatRange)===hash(compatRange),"schedule mismatch");
for(const [p,sha] of Object.entries(protocol.candidateFilesSha256))check(fileSha(p)===sha,"source drift "+p);
const base=resolve(arg("--baseline-dir"));
check(fileSha(resolve(base,"lib/game/content.ts"))===protocol.baselineContentSha256&&fileSha(resolve(base,"lib/game/engine.ts"))===protocol.baselineEngineSha256,"old source mismatch");
const old=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href);
const oldBench=await import(pathToFileURL(resolve(base,"scripts/benchmark-ai-late-game.ts")).href);
const oldLedger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href);
oldLedger.assertAiBenchmarkSeedAccess(range);oldLedger.assertAiBenchmarkSeedAccess(compatRange);
const pool=aiLateGamePoolIdentity("frostlamp",S15_V152_ROSTER_VERSION);
check(pool.poolHash===protocol.poolHash,"pool mismatch");
check(hash(aiLateGamePoolIdentity("frostlamp",S15_V151_ROSTER_VERSION))===hash(oldBench.aiLateGamePoolIdentity("frostlamp",S15_V151_ROSTER_VERSION)),"old pool mismatch");
const profiles=Object.fromEntries(Array.from({length:7},(_,i)=>[getAiStrategyProfile("player-"+(i+1)).id,{purchases:0,recruit:0,combat:0,golden:0,late:0}]));
const purchases:Array<{seed:number;round:number;seat:string;profile:string;id:string}>=[];
const recruit:Array<AiPatronMissionReceipt&{seed:number;round:number;seat:string;profile:string}>=[];
const combat:Array<{seed:number;round:number;seat:string;profile:string;sourceId:string;golden:boolean;originalSource:boolean;targets:string[];retained:number}>=[];
const compatibility=[],trajectories=[],completedIds=new Set<string>();
let phases=0,scopeSeatTurns=0,completed=0,ghostTriggers=0,retainedCombatTargets=0,verifiedSaves=0;
for(let seed=range.startSeed;seed<range.startSeed+range.seeds;seed++){
  let s=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V152_ROSTER_VERSION),steps=0;
  check(s.pool[S15_PATRON_GATHERER_ID]>0&&S15_V151_RETIRED_MINION_IDS.every(id=>!Object.hasOwn(s.pool,id)),"new pool eligibility");
  const trajectory=createHash("sha256").update(hash(s));
  while(s.phase!=="gameOver"&&steps<80){
    let actualMission=false;
    const next=advanceHeadlessGameWithRecruitFlowDiagnostics(s,row=>{
      if(row.seat==="player-0")return;
      scopeSeatTurns++;
      for(const p of row.purchases.filter(p=>p.definitionId===S15_PATRON_GATHERER_ID)){
        check(p.kind==="minion","non-minion Patron purchase");profiles[row.profile].purchases++;
        purchases.push({seed,round:row.round,seat:row.seat,profile:row.profile,id:p.instanceId});
      }
      for(const r of row.patronMissions??[]){
        const scale=r.golden?2:1;check(r.printedAttack===2*scale&&r.printedHealth===scale,"wrong recruit payout");
        check(r.targets.length===7&&new Set(r.targets.map(c=>c.instanceId)).size===7&&r.targets.some(c=>c.instanceId===r.sourceId),"not a full physical warband");
        check(r.targets.every(c=>c.attackAfter>=c.attackBefore+2*scale&&c.healthAfter>=c.healthBefore+scale),"missing actual gain");
        const key=seed+"/"+row.seat+"/"+r.sourceId;check(!completedIds.has(key),"repeat owned mission");completedIds.add(key);
        profiles[row.profile].recruit++;if(r.golden)profiles[row.profile].golden++;if(row.round>=9)profiles[row.profile].late++;
        recruit.push({...r,seed,round:row.round,seat:row.seat,profile:row.profile});actualMission=true;
      }
    });
    if(s.phase==="recruit")for(const battle of next.lastRoundBattles.filter(b=>b.round===s.round)){
      for(const e of battle.events.filter(e=>e.type==="trigger"&&e.actorMinion?.definitionId===S15_PATRON_GATHERER_ID&&e.message.includes("使命已完成"))){
        const seat=e.actorPlayerId,source=e.actorMinion!;check(seat&&source.effectCounters?.missionCompleted===1,"missing combat completion");
        const buffs=battle.events.filter(b=>b.type==="buff"&&b.actorInstanceId===source.instanceId&&b.actorPlayerId===seat&&b.index>e.index);
        check(buffs.length===7&&new Set(buffs.map(b=>b.targetInstanceId)).size===7,"wrong combat recipient count");
        const scale=source.golden?2:1;check(buffs.every(b=>b.attackDelta===2*scale&&(b.healthDelta??0)>=scale),"wrong combat payout");
        const retained=buffs.filter(b=>b.retained).length;
        if(battle.isGhost&&seat===battle.playerBId){check(retained===0,"ghost retained");ghostTriggers++;continue;}
        if(seat==="player-0")continue;
        const profile=getAiStrategyProfile(seat).id,originalSource=battle.initialBoards[seat].some(c=>c.instanceId===source.instanceId);
        if(originalSource){const key=seed+"/"+seat+"/"+source.instanceId;check(!completedIds.has(key),"repeat original combat mission");completedIds.add(key);}
        profiles[profile].combat++;if(source.golden)profiles[profile].golden++;if(s.round>=9)profiles[profile].late++;
        retainedCombatTargets+=retained;combat.push({seed,round:s.round,seat,profile,sourceId:source.instanceId,golden:source.golden,originalSource,targets:buffs.map(b=>b.targetInstanceId!),retained});actualMission=true;
      }
    }
    check(hash(next)===hash(advanceHeadlessGame(s)),"observer state mismatch "+seed+"/"+steps);
    if(actualMission){check(normalizePersistedGameState(JSON.parse(JSON.stringify(next))),"mission state rejected by save "+seed+"/"+steps);verifiedSaves++;}
    s=next;trajectory.update(hash(next));steps++;
  }
  check(s.phase==="gameOver","truncated "+seed);completed++;phases+=steps;trajectories.push({seed,phases:steps,sha256:trajectory.digest("hex")});
  console.error("complete",seed,steps,purchases.length,recruit.length,combat.length);
}
for(let seed=compatRange.startSeed;seed<compatRange.startSeed+compatRange.seeds;seed++){
  let before=oldBench.createAiLateGameBenchmarkGame("frostlamp",seed,S15_V151_ROSTER_VERSION),after=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V151_ROSTER_VERSION),steps=0;
  check(hash(before)===hash(after),"old initial mismatch");const trajectory=createHash("sha256").update(hash(before));
  while(after.phase!=="gameOver"&&steps<80){before=old.advanceHeadlessGame(before);after=advanceHeadlessGame(after);steps++;check(hash(before)===hash(after),"old phase drift "+seed+"/"+steps);trajectory.update(hash(after));}
  check(before.phase==="gameOver"&&after.phase==="gameOver","old truncated");compatibility.push({seed,phases:steps,sha256:trajectory.digest("hex")});console.error("compatible",seed,steps);
}
const rows=[...recruit,...combat];writeFileSync(arg("--output"),JSON.stringify({protocol:protocol.protocol,pool,range,compatRange,completed,phases,scopeSeatTurns,verifiedSaves,ghostTriggers,retainedCombatTargets,profiles,purchases,recruit,combat,actualGames:new Set(rows.map(r=>r.seed)).size,actualWindows:new Set(rows.map(r=>r.seed+"/"+r.seat+"/"+r.round)).size,trajectories,compatibility},null,2)+"\n");
