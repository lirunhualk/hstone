/** Actual v148 Builder recruit and combat event smoke; exact v147 compatibility.
 * No AI promotion or cross-pool strength comparison. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics} from "../lib/game/engine.ts";
import {rosterRotationEligibility} from "../lib/game/content.ts";
import {S15_V147_ROSTER_VERSION} from "../lib/game/s15-rotation-v147.ts";
import {S15_V148_ROSTER_VERSION,S15_PROTOTYPE_BUILDER_ID} from "../lib/game/s15-rotation-v148.ts";
import {S15_AUTOMATON_ID} from "../lib/game/s15-rotation-v63.ts";
import {S15_RANDOM_BONUS_KEYWORDS} from "../lib/game/s15-bonus-keywords.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
const range={startSeed:102810001,seeds:32},compatRange={startSeed:102811001,seeds:8};
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
function check(v:unknown,msg:string):asserts v{if(!v)throw Error(msg);}
const arg=(name:string)=>{const i=process.argv.indexOf(name);check(i>=0&&!!process.argv[i+1],"missing "+name);return process.argv[i+1];};
const protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
const fileSha=(path:string)=>createHash("sha256").update(readFileSync(path)).digest("hex");
check(hash(protocol.range)===hash(range)&&hash(protocol.compatRange)===hash(compatRange),"schedule mismatch");
for(const [p,sha] of Object.entries(protocol.candidateFilesSha256))check(fileSha(p)===sha,"candidate source drift "+p);
const base=resolve(arg("--baseline-dir"));
check(fileSha(resolve(base,"lib/game/engine.ts"))===protocol.baselineEngineSha256,"baseline mismatch");
const original=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href);
const originalBench=await import(pathToFileURL(resolve(base,"scripts/benchmark-ai-late-game.ts")).href);
assertAiBenchmarkSeedAccess(range);assertAiBenchmarkSeedAccess(compatRange);
const pool=aiLateGamePoolIdentity("frostlamp",S15_V148_ROSTER_VERSION);
check(pool.poolHash===protocol.poolHash,"pool mismatch");
check(hash(aiLateGamePoolIdentity("frostlamp",S15_V147_ROSTER_VERSION))===
  hash(originalBench.aiLateGamePoolIdentity("frostlamp",S15_V147_ROSTER_VERSION)),"old pool mismatch");
const excluded=rosterRotationEligibility(S15_V148_ROSTER_VERSION).poolExcluded;
const blank=()=>({purchases:0,openingBuilders:0,summons:0,lateSummons:0,goldenSummons:0,copiedKeywordKinds:0,afterFirstAttack:0});
const total=blank(),profiles:Record<string,ReturnType<typeof blank>>={};
for(let i=1;i<=7;i++)profiles[getAiStrategyProfile("player-"+i).id]=blank();
const actualGames=new Set<number>(),actualWindows=new Set<string>();
const receipts:Array<{seed:number;seat:string;round:number;source:string;summoned:string;golden:boolean;keywords:string[];afterFirstAttack:boolean;attack:number;health:number}>=[];
const add=(seat:string,k:keyof typeof total,n=1)=>{total[k]+=n;profiles[getAiStrategyProfile(seat).id][k]+=n;};
let phases=0,completed=0,scopeSeatTurns=0,mechGames=0;
const trajectories:Array<{seed:number;phases:number;sha256:string}>=[];
for(let seed=range.startSeed;seed<range.startSeed+range.seeds;seed++){
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V148_ROSTER_VERSION),steps=0;
  check((state.pool[S15_PROTOTYPE_BUILDER_ID]>0)===state.activeTribes.includes("mech"),"incorrect eligibility");
  if(state.activeTribes.includes("mech"))mechGames++;
  const trajectory=createHash("sha256").update(hash(state));
  while(state.phase!=="gameOver"&&steps<80){
    check(!excluded.some(id=>Object.hasOwn(state.pool,id)),"retired card in pool");
    const next=advanceHeadlessGameWithRecruitFlowDiagnostics(state,row=>{
      if(row.seat==="player-0")return;
      scopeSeatTurns++;
      add(row.seat,"purchases",row.purchases.filter(p=>p.definitionId===S15_PROTOTYPE_BUILDER_ID).length);
    });
    if(state.phase==="recruit")for(const battle of next.lastRoundBattles.filter(b=>b.round===state.round)){
      for(const seat of [battle.playerAId,...(battle.isGhost?[]:[battle.playerBId])]){
        if(seat==="player-0")continue;
        const known=new Map(battle.initialBoards[seat].map(c=>[c.instanceId,c]));
        add(seat,"openingBuilders",battle.initialBoards[seat].filter(c=>c.definitionId===S15_PROTOTYPE_BUILDER_ID).length);
        const used=new Set<string>();
        const firstAttack=battle.events.find(e=>e.type==="attack")?.index??Infinity;
        for(const event of battle.events){
          if(event.type!=="summon"||event.targetPlayerId!==seat||!event.minion)continue;
          const source=known.get(event.actorInstanceId??"");
          if(source?.definitionId===S15_PROTOTYPE_BUILDER_ID&&event.minion.definitionId===S15_AUTOMATON_ID){
            check(!used.has(source.instanceId),"duplicate physical Builder summon");used.add(source.instanceId);
            check(event.minion.poolCopies===0&&event.minion.golden===source.golden,"invalid generated Automaton");
            check(event.boardIndex!==undefined&&event.boardIndex>=0&&event.boardIndex<7,"overflow");
            const copy=battle.events.find(e=>e.index>event.index&&e.type==="buff"&&e.actorInstanceId===source.instanceId&&e.targetInstanceId===event.minion!.instanceId&&e.message.includes("额外关键词"));
            const keywords=S15_RANDOM_BONUS_KEYWORDS.filter(k=>copy?.minion?.[k]===true);
            const afterFirstAttack=event.index>firstAttack;
            add(seat,"summons");if(state.round>=9)add(seat,"lateSummons");if(event.minion.golden)add(seat,"goldenSummons");
            add(seat,"copiedKeywordKinds",keywords.length);if(afterFirstAttack)add(seat,"afterFirstAttack");
            receipts.push({seed,seat,round:state.round,source:source.instanceId,summoned:event.minion.instanceId,golden:event.minion.golden,
              keywords,afterFirstAttack,attack:event.minion.attack,health:event.minion.health});
            actualGames.add(seed);actualWindows.add(seed+"/"+seat+"/"+state.round);
          }
          known.set(event.minion.instanceId,event.minion);
        }
      }
    }
    check(hash(next)===hash(advanceHeadlessGame(state)),"observer changed phase "+seed+"/"+steps);
    state=next;trajectory.update(hash(next));steps++;
  }
  check(state.phase==="gameOver","truncated "+seed);completed++;phases+=steps;
  trajectories.push({seed,phases:steps,sha256:trajectory.digest("hex")});
  console.error("complete",seed,steps,total.purchases,total.summons);
}
const compatibility=[];
for(let seed=compatRange.startSeed;seed<compatRange.startSeed+compatRange.seeds;seed++){
  let before=originalBench.createAiLateGameBenchmarkGame("frostlamp",seed,S15_V147_ROSTER_VERSION);
  let after=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V147_ROSTER_VERSION),steps=0;
  check(hash(before)===hash(after),"old initial state mismatch");
  const trajectory=createHash("sha256").update(hash(before));
  while(after.phase!=="gameOver"&&steps<80){
    before=original.advanceHeadlessGame(before);after=advanceHeadlessGame(after);steps++;
    check(hash(before)===hash(after),"old phase drift "+seed+"/"+steps);trajectory.update(hash(after));
  }
  check(before.phase==="gameOver"&&after.phase==="gameOver","old truncated");
  compatibility.push({seed,phases:steps,sha256:trajectory.digest("hex")});
  console.error("compatible",seed,steps);
}
writeFileSync(arg("--output"),JSON.stringify({protocol:protocol.protocol,pool,range,compatRange,completed,phases,scopeSeatTurns,mechGames,total,profiles,
  actualGames:actualGames.size,actualWindows:actualWindows.size,trajectories,receipts,compatibility},null,2)+"\n");
