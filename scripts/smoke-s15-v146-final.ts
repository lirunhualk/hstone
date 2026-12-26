/** Actual Maw Caster sacrifices and v145 compatibility; not policy strength evidence. */
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics} from "../lib/game/engine.ts";
import {rosterRotationEligibility} from "../lib/game/content.ts";
import {S15_V145_ROSTER_VERSION} from "../lib/game/s15-rotation-v145.ts";
import {S15_MAW_CASTER_ID,S15_V146_ROSTER_VERSION} from "../lib/game/s15-rotation-v146.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
const range={startSeed:102770001,seeds:32},compatRange={startSeed:102771001,seeds:8};
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
function check(v:unknown,msg:string):asserts v{if(!v)throw Error(msg);}
const arg=(name:string)=>{const i=process.argv.indexOf(name);check(i>=0&&!!process.argv[i+1],"missing "+name);return process.argv[i+1];};
const protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
const fileSha=(path:string)=>createHash("sha256").update(readFileSync(path)).digest("hex");
check(hash(protocol.range)===hash(range)&&hash(protocol.compatRange)===hash(compatRange),"seed contract mismatch");
for(const [p,sha] of Object.entries(protocol.candidateFilesSha256))check(fileSha(p)===sha,"candidate source drift "+p);
const base=resolve(arg("--baseline-dir"));check(fileSha(resolve(base,"lib/game/engine.ts"))===protocol.baselineEngineSha256,"baseline mismatch");
const original=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href);
const originalBench=await import(pathToFileURL(resolve(base,"scripts/benchmark-ai-late-game.ts")).href);
assertAiBenchmarkSeedAccess(range);assertAiBenchmarkSeedAccess(compatRange);
const version=S15_V146_ROSTER_VERSION;
const excluded=rosterRotationEligibility(version).poolExcluded;
const identity=aiLateGamePoolIdentity("frostlamp",version);
check(identity.poolHash===protocol.poolHash,"pool identity mismatch");
check(hash(aiLateGamePoolIdentity("frostlamp",S15_V145_ROSTER_VERSION))===
  hash(originalBench.aiLateGamePoolIdentity("frostlamp",S15_V145_ROSTER_VERSION)),"old pool mismatch");
type Count={shop:number;hand:number;board:number;purchases:number;sacrifices:number;goldenSacrifices:number;discoveries:number;lateSacrifices:number;lateDiscoveries:number;retainedInHand:number;bodyInInitialCombat:number};
const blank=():Count=>({shop:0,hand:0,board:0,purchases:0,sacrifices:0,goldenSacrifices:0,discoveries:0,lateSacrifices:0,lateDiscoveries:0,retainedInHand:0,bodyInInitialCombat:0});
const total=blank(),profiles:Record<string,Count>={};
for(let i=1;i<=7;i++)profiles[getAiStrategyProfile("player-"+i).id]??=blank();
const add=(seat:string,k:keyof Count,n=1)=>{profiles[getAiStrategyProfile(seat).id][k]+=n;total[k]+=n;};
let completed=0,phases=0,parity=0,eligibleGames=0;const receipts:unknown[]=[],activeGames=new Set<number>(),sources=new Set<string>();
for(let seed=range.startSeed;seed<range.startSeed+range.seeds;seed++){
 let state=createAiLateGameBenchmarkGame("frostlamp",seed,version),steps=0;
 const eligible=state.activeTribes.includes("undead");
 check((state.pool[S15_MAW_CASTER_ID]>0)===eligible,"incorrect ordinary faction pool");
 if(eligible)eligibleGames++;
 while(state.phase!=="gameOver"&&steps<80){
  check(!excluded.some(id=>Object.hasOwn(state.pool,id)),"retired card in pool");
  for(const p of state.players){if(p.id==="player-0")continue;
   for(const [zone,cards] of [["shop",p.shop],["hand",p.hand],["board",p.board]] as const)
    for(const c of cards)if(c.kind==="minion"&&c.definitionId===S15_MAW_CASTER_ID)add(p.id,zone);
  }
  const actual:Array<{seat:string;round:number;id:string;victim:string}>=[];
  const next=advanceHeadlessGameWithRecruitFlowDiagnostics(state,row=>{
   if(row.seat==="player-0")return;
   add(row.seat,"purchases",row.purchases.filter(p=>p.definitionId===S15_MAW_CASTER_ID).length);
   for(const r of row.mawCasterSacrifices??[]){
    check(r.victimId!==r.sourceId&&r.discoveries.length<=(r.sourceGolden?2:1),"single-sacrifice cap");
    const ids=new Set<string>();
    for(const d of r.discoveries){
     check(d.id!==r.victimId&&!ids.has(d.id)&&(d.tribes.includes("undead")||d.tribes.includes("all"))&&d.tier<=row.afterActions.tier,"invalid real discovered card");
     ids.add(d.id);actual.push({seat:row.seat,round:row.round,id:d.id,victim:r.victimId});
     if(d.retainedInHand)add(row.seat,"retainedInHand");
    }
    add(row.seat,"sacrifices");if(r.sourceGolden)add(row.seat,"goldenSacrifices");
    add(row.seat,"discoveries",r.discoveries.length);
    if(row.round>=9){add(row.seat,"lateSacrifices");add(row.seat,"lateDiscoveries",r.discoveries.length);}
    check(!row.afterActions.board.some(c=>c.instanceId===r.victimId),"destroyed recruit body still present");
    activeGames.add(seed);sources.add(seed+"/"+row.seat+"/"+r.sourceId);receipts.push({seed,seat:row.seat,round:row.round,...r});
   }
  });
  for(const a of actual){const battle=next.lastRoundBattles.find(b=>b.round===a.round&&(b.playerAId===a.seat||(!b.isGhost&&b.playerBId===a.seat)));
   check(battle?.initialBoards[a.seat],"missing actual initial warband");
   check(!battle.initialBoards[a.seat].some(c=>c.instanceId===a.victim),"sacrificed body in combat");
   if(battle.initialBoards[a.seat].some(c=>c.instanceId===a.id))add(a.seat,"bodyInInitialCombat");
  }
  check(hash(next)===hash(advanceHeadlessGame(state)),"instrumented phase drift "+seed+"/"+steps);
  state=next;steps++;parity++;
 }
 check(state.phase==="gameOver","truncated "+seed);completed++;phases+=steps;
 console.error("complete",seed,steps,total.sacrifices,total.discoveries,total.bodyInInitialCombat);
}
const compatibility=[];
for(let seed=compatRange.startSeed;seed<compatRange.startSeed+compatRange.seeds;seed++){
 let old=originalBench.createAiLateGameBenchmarkGame("frostlamp",seed,S15_V145_ROSTER_VERSION);
 let now=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V145_ROSTER_VERSION),steps=0;
 check(hash(old)===hash(now),"old initial state mismatch");
 const trajectory=createHash("sha256").update(hash(old));
 while(now.phase!=="gameOver"&&steps<80){
   old=original.advanceHeadlessGame(old);now=advanceHeadlessGame(now);steps++;
   check(hash(old)===hash(now),"old phase drift "+seed+"/"+steps);trajectory.update(hash(now));
 }
 check(now.phase==="gameOver"&&old.phase==="gameOver","old truncated");
 compatibility.push({seed,phases:steps,sha256:trajectory.digest("hex")});
 console.error("compat",seed,steps);
}
console.log(JSON.stringify({range,compatRange,identity,completed,phases,parity,eligibleGames,activeGames:activeGames.size,physicalSources:sources.size,total,profiles,receipts,compatibility,
 scope:"Fresh native recruit sacrifice and Discover smoke; actual victim removed, printed cap and faction, real initial combat identity where observed, and exact v145 source compatibility. No rank or AI strength evidence."},null,2));
