/** Native actual Reef Explorer discovery smoke + exact retained v146 compatibility.
 * Not an AI strength candidate or comparison across different pools. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics,type AiReefExplorerReceipt} from "../lib/game/engine.ts";
import {rosterRotationEligibility} from "../lib/game/content.ts";
import {S15_V146_ROSTER_VERSION} from "../lib/game/s15-rotation-v146.ts";
import {S15_V147_ROSTER_VERSION,S15_REEF_EXPLORER_ID} from "../lib/game/s15-rotation-v147.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
const range={startSeed:102790001,seeds:32},compatRange={startSeed:102791001,seeds:8};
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
const pool=aiLateGamePoolIdentity("frostlamp",S15_V147_ROSTER_VERSION);
check(pool.poolHash===protocol.poolHash,"pool mismatch");
check(hash(aiLateGamePoolIdentity("frostlamp",S15_V146_ROSTER_VERSION))===
  hash(originalBench.aiLateGamePoolIdentity("frostlamp",S15_V146_ROSTER_VERSION)),"old pool mismatch");
const excluded=rosterRotationEligibility(S15_V147_ROSTER_VERSION).poolExcluded;
const blank=()=>({purchases:0,discoveries:0,lateDiscoveries:0,retainedInHand:0,bodyInCombat:0});
const total=blank(),profiles:Record<string,ReturnType<typeof blank>>={};
for(let i=1;i<=7;i++)profiles[getAiStrategyProfile("player-"+i).id]=blank();
const activeGames=new Set<number>(),activeWindows=new Set<string>();
const receipts:Array<{seed:number;seat:string;round:number;receipt:AiReefExplorerReceipt;bodyInCombat:boolean}>=[];
const add=(seat:string,k:keyof typeof total,n=1)=>{total[k]+=n;profiles[getAiStrategyProfile(seat).id][k]+=n;};
let phases=0,completed=0,scopeSeatTurns=0;
const trajectories:Array<{seed:number;phases:number;sha256:string}>=[];
for(let seed=range.startSeed;seed<range.startSeed+range.seeds;seed++){
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V147_ROSTER_VERSION),steps=0;
  check(state.pool[S15_REEF_EXPLORER_ID]>0,"neutral missing from pool");
  const trajectory=createHash("sha256").update(hash(state));
  while(state.phase!=="gameOver"&&steps<80){
    check(!excluded.some(id=>Object.hasOwn(state.pool,id)),"retired card in pool");
    const current:Array<Omit<(typeof receipts)[number],"bodyInCombat">>=[];
    const next=advanceHeadlessGameWithRecruitFlowDiagnostics(state,row=>{
      if(row.seat==="player-0")return;
      scopeSeatTurns++;
      add(row.seat,"purchases",row.purchases.filter(p=>p.definitionId===S15_REEF_EXPLORER_ID).length);
      for(const receipt of row.reefExplorerDiscoveries??[]){
        check(receipt.missingTribes.length>0&&receipt.missingTribes.every(t=>state.activeTribes.includes(t)),"missing type not active");
        check(receipt.options.length>=1&&receipt.options.length<=3&&new Set(receipt.options.map(o=>o.definitionId)).size===receipt.options.length,"invalid options");
        check(receipt.options.every(o=>o.tier<=receipt.maximumTier&&o.tribes.some(t=>t==="all"||receipt.missingTribes.includes(t))),"invalid actual option");
        check(receipt.options.some(o=>o.id===receipt.selectedId),"hidden/invalid selected id");
        add(row.seat,"discoveries");if(row.round>=9)add(row.seat,"lateDiscoveries");
        if(receipt.retainedInHand)add(row.seat,"retainedInHand");
        activeGames.add(seed);activeWindows.add(seed+"/"+row.seat+"/"+row.round);
        current.push({seed,seat:row.seat,round:row.round,receipt});
      }
    });
    for(const row of current){
      const battle=next.lastRoundBattles.find(b=>b.round===row.round&&(b.playerAId===row.seat||(!b.isGhost&&b.playerBId===row.seat)));
      const inCombat=battle?.initialBoards[row.seat]?.some(c=>c.instanceId===row.receipt.selectedId)??false;
      if(inCombat)add(row.seat,"bodyInCombat");
      receipts.push({...row,bodyInCombat:inCombat});
    }
    check(hash(next)===hash(advanceHeadlessGame(state)),"observer changed phase "+seed+"/"+steps);
    state=next;trajectory.update(hash(next));steps++;
  }
  check(state.phase==="gameOver","truncated "+seed);completed++;phases+=steps;
  trajectories.push({seed,phases:steps,sha256:trajectory.digest("hex")});
  console.error("complete",seed,steps,total.discoveries,total.bodyInCombat);
}
const compatibility=[];
for(let seed=compatRange.startSeed;seed<compatRange.startSeed+compatRange.seeds;seed++){
  let before=originalBench.createAiLateGameBenchmarkGame("frostlamp",seed,S15_V146_ROSTER_VERSION);
  let after=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V146_ROSTER_VERSION),steps=0;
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
writeFileSync(arg("--output"),JSON.stringify({protocol:protocol.protocol,pool,range,compatRange,completed,phases,scopeSeatTurns,total,profiles,
  activeGames:activeGames.size,activeWindows:activeWindows.size,trajectories,receipts,compatibility},null,2)+"\n");
