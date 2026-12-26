/** Real v153 combat self-damage events and exact old-v152 compatibility.
 * New games compare same-pool state up to the first intentional rule event;
 * the old arm is stopped there rather than used for AI strength claims. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGame} from "../lib/game/engine.ts";
import {S15_V152_ROSTER_VERSION} from "../lib/game/s15-rotation-v152.ts";
import {S15_V153_ROSTER_VERSION} from "../lib/game/s15-rotation-v153.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
import {getMinionDefinition} from "../lib/game/content.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import type {GameState} from "../lib/game/types.ts";
const range={startSeed:102870001,seeds:48},compatRange={startSeed:102871001,seeds:8};
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const normalized=(s:GameState)=>hash({...s,contentVersion:S15_V152_ROSTER_VERSION});
function check(v:unknown,msg:string):asserts v{if(!v)throw Error(msg);}
const arg=(name:string)=>{const i=process.argv.indexOf(name);check(i>=0&&!!process.argv[i+1],"missing "+name);return process.argv[i+1];};
const protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
const fileSha=(path:string)=>createHash("sha256").update(readFileSync(path)).digest("hex");
check(hash(protocol.range)===hash(range)&&hash(protocol.compatRange)===hash(compatRange),"schedule mismatch");
for(const [p,sha] of Object.entries(protocol.candidateFilesSha256))check(fileSha(p)===sha,"source drift "+p);
const base=resolve(arg("--baseline-dir"));
check(fileSha(resolve(base,"lib/game/engine.ts"))===protocol.baselineEngineSha256&&fileSha(resolve(base,"lib/game/content.ts"))===protocol.baselineContentSha256,"baseline mismatch");
const old=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href);
const oldBench=await import(pathToFileURL(resolve(base,"scripts/benchmark-ai-late-game.ts")).href);
const oldLedger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href);
oldLedger.assertAiBenchmarkSeedAccess(range);oldLedger.assertAiBenchmarkSeedAccess(compatRange);
const pool=aiLateGamePoolIdentity("frostlamp",S15_V153_ROSTER_VERSION);
check(pool.poolHash===protocol.poolHash&&pool.poolHash===oldBench.aiLateGamePoolIdentity("frostlamp",S15_V152_ROSTER_VERSION).poolHash,"not same exact pool");
const profiles=Object.fromEntries(Array.from({length:7},(_,i)=>[getAiStrategyProfile("player-"+(i+1)).id,{selfDamage:0,rewound:0,lateSelfDamage:0,combatTavernCasts:0,lateCombatCasts:0,lateCombatCastsInitialLiveRewinder:0}]));
const receipts:Array<{seed:number;round:number;seat:string;profile:string;actorId:string;sourceDefinitionId:string|null;amount:number;rewound:boolean;armorAbsorbed:number;healthDamage:number;eventIndex:number;initialLiveRewinderCount:number}>=[];
const trajectories=[],compatibility=[],firstRuleEvents=[];
let phases=0,completed=0,prefixParityPhases=0,ghostEvents=0,humanEvents=0,verifiedSaves=0;
for(let seed=range.startSeed;seed<range.startSeed+range.seeds;seed++){
  let s=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V153_ROSTER_VERSION),previous=oldBench.createAiLateGameBenchmarkGame("frostlamp",seed,S15_V152_ROSTER_VERSION),steps=0,compare=true;
  check(normalized(s)===normalized(previous),"same-pool initial mismatch "+seed);
  const trajectory=createHash("sha256").update(hash(s));
  while(s.phase!=="gameOver"&&steps<80){
    const next=advanceHeadlessGame(s);let realRuleEvents=0;
    if(s.phase==="recruit")for(const battle of next.lastRoundBattles.filter(b=>b.round===s.round)){
      const initial=Object.fromEntries([battle.playerAId,battle.playerBId].map(seat=>[seat,new Map(battle.initialBoards[seat].map(c=>[c.instanceId,c]))]));
      const dead=new Set<string>();
      for(const e of battle.events){
        if(e.type==="death"&&e.actorInstanceId&&e.actorPlayerId)dead.add(e.actorPlayerId+"/"+e.actorInstanceId);
        if(e.type==="tavernSpellCast"&&e.actorPlayerId&&e.actorPlayerId!=="player-0"&&!(battle.isGhost&&e.actorPlayerId===battle.playerBId)){
          const seat=e.actorPlayerId,p=profiles[getAiStrategyProfile(seat).id];p.combatTavernCasts++;
          if(s.round>=9){p.lateCombatCasts++;if([...initial[seat].values()].some(c=>!dead.has(seat+"/"+c.instanceId)&&getMinionDefinition(c.definitionId).afterHeroDamaged))p.lateCombatCastsInitialLiveRewinder++;}
        }
        if(e.type!=="heroDamage"||e.selfDamage!==true)continue;
        realRuleEvents++;
        const seat=e.targetPlayerId;check(seat&&seat===e.actorPlayerId&&e.actorInstanceId,"non-self event");
        check(typeof e.amount==="number"&&e.amount>0&&typeof e.selfDamageRewound==="boolean","invalid event");
        check((e.armorAbsorbed??0)+(e.healthDamage??0)===(e.selfDamageRewound?0:e.amount),"net damage mismatch");
        const source=initial[seat].get(e.actorInstanceId);
        if(battle.isGhost&&seat===battle.playerBId){ghostEvents++;throw Error("ghost self-damage persisted");}
        if(seat==="player-0"){humanEvents++;continue;}
        const profile=getAiStrategyProfile(seat).id,p=profiles[profile];p.selfDamage++;if(e.selfDamageRewound)p.rewound++;if(s.round>=9)p.lateSelfDamage++;
        receipts.push({seed,round:s.round,seat,profile,actorId:e.actorInstanceId,sourceDefinitionId:source?.definitionId??null,amount:e.amount,rewound:e.selfDamageRewound,armorAbsorbed:e.armorAbsorbed??0,healthDamage:e.healthDamage??0,eventIndex:e.index,
          initialLiveRewinderCount:[...initial[seat].values()].filter(c=>!dead.has(seat+"/"+c.instanceId)&&getMinionDefinition(c.definitionId).afterHeroDamaged).length});
      }
      for(const seat of [battle.playerAId,...(battle.isGhost?[]:[battle.playerBId])]){
        if(!battle.events.some(e=>e.type==="heroDamage"&&e.selfDamage===true&&e.targetPlayerId===seat))continue;
        const targetEvents=battle.events.filter(e=>e.type==="heroDamage"&&e.targetPlayerId===seat);
        const a=seat===battle.playerAId;
        const h0=a?battle.playerAHealthBefore:battle.playerBHealthBefore,h1=a?battle.playerAHealthAfter:battle.playerBHealthAfter;
        const a0=a?battle.playerAArmorBefore:battle.playerBArmorBefore,a1=a?battle.playerAArmorAfter:battle.playerBArmorAfter;
        check(h0-targetEvents.reduce((t,e)=>t+(e.healthDamage??0),0)===h1&&a0-targetEvents.reduce((t,e)=>t+(e.armorAbsorbed??0),0)===a1,"replay net ledger does not match battle result "+seed+"/"+s.round+"/"+seat);
      }
    }
    if(compare){
      const oldNext=old.advanceHeadlessGame(previous);
      if(realRuleEvents){compare=false;firstRuleEvents.push({seed,phase:steps,round:s.round,events:realRuleEvents,changed:normalized(next)!==normalized(oldNext)});}
      else {check(normalized(next)===normalized(oldNext),"unintended drift before first rule event "+seed+"/"+steps);prefixParityPhases++;previous=oldNext;}
    }
    if(realRuleEvents){check(normalizePersistedGameState(JSON.parse(JSON.stringify(next))),"save rejected real self-damage state");verifiedSaves++;}
    trajectory.update(hash(next));s=next;steps++;
  }
  check(s.phase==="gameOver","truncated "+seed);completed++;phases+=steps;trajectories.push({seed,phases:steps,sha256:trajectory.digest("hex"),allPhasesSameWithoutRuleEvent:compare});
  console.error("complete",seed,steps,receipts.length,firstRuleEvents.length);
}
for(let seed=compatRange.startSeed;seed<compatRange.startSeed+compatRange.seeds;seed++){
  let before=oldBench.createAiLateGameBenchmarkGame("frostlamp",seed,S15_V152_ROSTER_VERSION),after=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V152_ROSTER_VERSION),steps=0;
  check(hash(before)===hash(after),"old initial mismatch");const trajectory=createHash("sha256").update(hash(before));
  while(after.phase!=="gameOver"&&steps<80){before=old.advanceHeadlessGame(before);after=advanceHeadlessGame(after);steps++;check(hash(before)===hash(after),"old phase drift "+seed+"/"+steps);trajectory.update(hash(after));}
  check(before.phase==="gameOver"&&after.phase==="gameOver","old truncated");compatibility.push({seed,phases:steps,sha256:trajectory.digest("hex")});console.error("compatible",seed,steps);
}
writeFileSync(arg("--output"),JSON.stringify({protocol:protocol.protocol,pool,range,compatRange,completed,phases,prefixParityPhases,ghostEvents,humanEvents,verifiedSaves,profiles,receipts,trajectories,compatibility,firstRuleEvents},null,2)+"\n");
