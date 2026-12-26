/** Check native Dream Inquisitor receipts, legal decisions, independent old
 * v153 state parity. This is card/rule smoke, not AI promotion. */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { createAiLateGameBenchmarkGame, aiLateGamePoolIdentity } from "./benchmark-ai-late-game.ts";
import { advanceHeadlessGame, advanceHeadlessGameWithRecruitFlowDiagnostics, type AiDreamPulseReceipt } from "../lib/game/engine.ts";
import { S15_V153_ROSTER_VERSION } from "../lib/game/s15-rotation-v153.ts";
import { S15_V154_ROSTER_VERSION, S15_DREAM_INQUISITOR_ID } from "../lib/game/s15-rotation-v154.ts";
import { getAiStrategyProfile } from "../lib/game/ai.ts";
import { getMinionDefinition } from "../lib/game/content.ts";
import { normalizePersistedGameState } from "../lib/game/save.ts";

const range={startSeed:102880001,seeds:48},compatRange={startSeed:102881001,seeds:8};
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
function check(value:unknown,message:string):asserts value {if(!value)throw Error(message);}
const arg=(key:string)=>{const i=process.argv.indexOf(key);check(i>=0&&!!process.argv[i+1],"missing "+key);return process.argv[i+1];};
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
const pool=aiLateGamePoolIdentity("frostlamp",S15_V154_ROSTER_VERSION);
check(pool.poolHash===protocol.poolHash,"pool mismatch");
check(hash(aiLateGamePoolIdentity("frostlamp",S15_V153_ROSTER_VERSION))===hash(oldBench.aiLateGamePoolIdentity("frostlamp",S15_V153_ROSTER_VERSION)),"old pool drift");
const profiles=Object.fromEntries(Array.from({length:7},(_,i)=>[getAiStrategyProfile("player-"+(i+1)).id,{purchases:0,recruitPulses:0,lateRecruitPulses:0,recruitNetDamage:0,goldenPulses:0,combatPulses:0,combatNetDamage:0}]));
const purchases:Array<{seed:number;round:number;seat:string;profile:string;id:string}>=[],
  recruit:Array<AiDreamPulseReceipt&{seed:number;round:number;seat:string;profile:string}>=[],
  combat:Array<{seed:number;round:number;seat:string;profile:string;sourceId:string;golden:boolean;rewound:boolean;netDamage:number}>=[];
const lethalStops:Array<{seed:number;round:number;seat:string;healthBefore:number;healthAfter:number;dreamPulses:number}>=[],
  compatibility=[],trajectories=[];
let phases=0,scopeSeatTurns=0,completed=0,eligibleGames=0,verifiedSaves=0,ghostBuffs=0,ghostDamage=0;
for(let seed=range.startSeed;seed<range.startSeed+range.seeds;seed++){
  let s=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V154_ROSTER_VERSION),steps=0;
  const eligible=s.activeTribes.includes("demon");if(eligible)eligibleGames++;
  check((s.pool[S15_DREAM_INQUISITOR_ID]>0)===eligible,"pool eligibility");
  const trajectory=createHash("sha256").update(hash(s));
  while(s.phase!=="gameOver"&&steps<80){
    let actual=false;
    const next=advanceHeadlessGameWithRecruitFlowDiagnostics(s,row=>{
      if(row.stop.stopReason==="lethal-recruit"){
        check(row.afterActions.health<=0,"false lethal stop");lethalStops.push({seed,round:row.round,seat:row.seat,healthBefore:row.before.health,healthAfter:row.afterActions.health,dreamPulses:row.dreamPulses?.length??0});
        actual=true;
      }
      if(row.seat==="player-0")return;
      scopeSeatTurns++;const profile=profiles[row.profile];
      for(const p of row.purchases.filter(p=>p.definitionId===S15_DREAM_INQUISITOR_ID)){
        check(p.kind==="minion","wrong purchase kind");profile.purchases++;
        purchases.push({seed,round:row.round,seat:row.seat,profile:row.profile,id:p.instanceId});
      }
      const groups=new Map<string,number[]>();
      for(const r of row.dreamPulses??[]){
        check(r.actualCast>=1&&r.spellId&&r.pulse>=1&&r.pulse<=(r.golden?2:1),"wrong actual pulse");
        check([0,1].includes(r.netArmorDamage+r.netHealthDamage),"wrong net hero damage");
        check(r.targets.length>0&&r.targets.some(c=>c.instanceId===r.sourceId)&&new Set(r.targets.map(c=>c.instanceId)).size===r.targets.length,"missing physical recipient");
        check(r.targets.every(c=>c.attackAfter>=c.attackBefore+1&&c.healthAfter>=c.healthBefore+1&&getMinionDefinition(c.definitionId).tribes?.some(t=>t==="demon"||t==="all")),"wrong Demon gains");
        const key=r.sourceId+"/"+r.actualCast;
        groups.set(key,[...(groups.get(key)??[]),r.pulse]);
        profile.recruitPulses++;if(r.golden)profile.goldenPulses++;if(row.round>=9)profile.lateRecruitPulses++;
        profile.recruitNetDamage+=r.netArmorDamage+r.netHealthDamage;
        recruit.push({...r,seed,round:row.round,seat:row.seat,profile:row.profile});actual=true;
      }
      for(const values of groups.values())check(values.join(",")==="1"||values.join(",")==="1,2","duplicate pulse");
    });
    if(s.phase==="recruit")for(const battle of next.lastRoundBattles.filter(b=>b.round===s.round)){
      const dreamIds=new Set(Object.values(battle.initialBoards).flat().filter(c=>c.kind==="minion"&&c.definitionId===S15_DREAM_INQUISITOR_ID).map(c=>c.instanceId));
      for(const e of battle.events){
        if(e.minion?.kind==="minion"&&e.minion.definitionId===S15_DREAM_INQUISITOR_ID)dreamIds.add(e.minion.instanceId);
        if(e.type==="buff"&&e.actorInstanceId&&dreamIds.has(e.actorInstanceId)&&e.attackDelta===1&&battle.isGhost&&e.actorPlayerId===battle.playerBId){
          check(!e.retained,"ghost persistent buff");ghostBuffs++;
        }
        if(e.type!=="heroDamage"||!e.selfDamage||e.actorMinion?.definitionId!==S15_DREAM_INQUISITOR_ID)continue;
        const seat=e.actorPlayerId;check(seat&&e.targetPlayerId===seat&&e.amount===1,"bad damage receipt");
        if(battle.isGhost&&seat===battle.playerBId){ghostDamage++;throw Error("ghost hero damaged");}
        if(seat==="player-0")continue;
        const net=(e.armorAbsorbed??0)+(e.healthDamage??0),rewound=e.selfDamageRewound===true;
        check(net===(rewound?0:1),"net combat damage mismatch");
        const profile=getAiStrategyProfile(seat).id;profiles[profile].combatPulses++;profiles[profile].combatNetDamage+=net;
        combat.push({seed,round:s.round,seat,profile,sourceId:e.actorInstanceId!,golden:e.actorMinion.golden,rewound,netDamage:net});actual=true;
      }
    }
    check(hash(next)===hash(advanceHeadlessGame(s)),"observation drift "+seed+"/"+steps);
    if(actual){check(normalizePersistedGameState(JSON.parse(JSON.stringify(next))),"save rejected "+seed+"/"+steps);verifiedSaves++;}
    s=next;trajectory.update(hash(next));steps++;
  }
  check(s.phase==="gameOver","truncated "+seed);completed++;phases+=steps;trajectories.push({seed,phases:steps,eligible,sha256:trajectory.digest("hex")});
  console.error("complete",seed,steps,purchases.length,recruit.length,combat.length,lethalStops.length);
}
for(let seed=compatRange.startSeed;seed<compatRange.startSeed+compatRange.seeds;seed++){
  let before=oldBench.createAiLateGameBenchmarkGame("frostlamp",seed,S15_V153_ROSTER_VERSION),after=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V153_ROSTER_VERSION),steps=0;
  check(hash(before)===hash(after),"old initial mismatch");const trajectory=createHash("sha256").update(hash(before));
  while(after.phase!=="gameOver"&&steps<80){before=old.advanceHeadlessGame(before);after=advanceHeadlessGame(after);steps++;check(hash(before)===hash(after),"old phase drift "+seed+"/"+steps);trajectory.update(hash(after));}
  check(before.phase==="gameOver"&&after.phase==="gameOver","old truncated");compatibility.push({seed,phases:steps,sha256:trajectory.digest("hex")});console.error("compatible",seed,steps);
}
const rows=[...recruit,...combat];
writeFileSync(arg("--output"),JSON.stringify({protocol:protocol.protocol,pool,range,compatRange,completed,phases,scopeSeatTurns,eligibleGames,verifiedSaves,ghostBuffs,ghostDamage,lethalStops,profiles,purchases,recruit,combat,
  actualGames:new Set(rows.map(r=>r.seed)).size,actualWindows:new Set(rows.map(r=>r.seed+"/"+r.seat+"/"+r.round)).size,trajectories,compatibility},null,2)+"\n");
