/** Native v151 pool retirement: actual seven-seat and historical exact phase checks.
 * No AI policy comparison across different card pools. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics} from "../lib/game/engine.ts";
import {S15_V150_ROSTER_VERSION,S15_V150_GENERATED_ONLY_PRINTS} from "../lib/game/s15-rotation-v150.ts";
import {S15_V151_ROSTER_VERSION,S15_V151_RETIRED_MINION_IDS,isV151RetiredMinion} from "../lib/game/s15-rotation-v151.ts";
import {isV149RetiredTavernSpell} from "../lib/game/s15-rotation-v149.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
const range={startSeed:102840001,seeds:32},compatRange={startSeed:102841001,seeds:8};
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
function check(v:unknown,msg:string):asserts v{if(!v)throw Error(msg);}
const arg=(name:string)=>{const i=process.argv.indexOf(name);check(i>=0&&!!process.argv[i+1],"missing "+name);return process.argv[i+1];};
const protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
const fileSha=(path:string)=>createHash("sha256").update(readFileSync(path)).digest("hex");
check(hash(protocol.range)===hash(range)&&hash(protocol.compatRange)===hash(compatRange),"schedule mismatch");
for(const [p,sha] of Object.entries(protocol.candidateFilesSha256))check(fileSha(p)===sha,"candidate source drift "+p);
const base=resolve(arg("--baseline-dir"));
check(fileSha(resolve(base,"lib/game/content.ts"))===protocol.baselineContentSha256,"baseline mismatch");
const old=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href);
const oldBench=await import(pathToFileURL(resolve(base,"scripts/benchmark-ai-late-game.ts")).href);
const oldLedger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href);
oldLedger.assertAiBenchmarkSeedAccess(range);oldLedger.assertAiBenchmarkSeedAccess(compatRange);
const pool=aiLateGamePoolIdentity("frostlamp",S15_V151_ROSTER_VERSION);
check(pool.poolHash===protocol.poolHash,"pool mismatch");
check(hash(aiLateGamePoolIdentity("frostlamp",S15_V150_ROSTER_VERSION))===hash(oldBench.aiLateGamePoolIdentity("frostlamp",S15_V150_ROSTER_VERSION)),"old pool mismatch");
const forbiddenSpell=(id:unknown)=>isV149RetiredTavernSpell(id)||S15_V150_GENERATED_ONLY_PRINTS.some(r=>r.newId===id);
const generated=(id:unknown)=>S15_V150_GENERATED_ONLY_PRINTS.some(r=>r.newId===id);
const receipts:Array<{seed:number;round:number;seat:string;profile:string;instanceId:string;definitionId:string}>=[];
const owned=new Set<string>(),games=new Set<number>();
const profiles:Record<string,number>={};for(let i=1;i<=7;i++)profiles[getAiStrategyProfile("player-"+i).id]=0;
const compatibility=[],trajectories=[];
let completed=0,phases=0,scopeSeatTurns=0,actualMinionPurchases=0,actualLateMinionPurchases=0;
for(let seed=range.startSeed;seed<range.startSeed+range.seeds;seed++){
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V151_ROSTER_VERSION),steps=0;
  const trajectory=createHash("sha256").update(hash(state));
  const inspect=()=>{
    check(S15_V151_RETIRED_MINION_IDS.every(id=>!Object.hasOwn(state.pool,id)),"retired minion pool");
    check(!Object.keys(state.spellPool).some(forbiddenSpell),"generated-only spell pool");
    for(const p of state.players){
      check(![p.spellShop,...p.additionalSpellShop].some(c=>c&&forbiddenSpell(c.definitionId)),"retired spell offer");
      for(const c of [...p.board,...p.shop,...p.hand,...p.ghostHand]){
        check(!isV151RetiredMinion(c.definitionId),"retired owned/offered minion");
        if(p.id==="player-0"||!generated(c.definitionId))continue;
        const key=seed+"/"+p.id+"/"+c.instanceId;if(owned.has(key))continue;owned.add(key);
        const profile=getAiStrategyProfile(p.id).id;profiles[profile]++;games.add(seed);
        receipts.push({seed,round:state.round,seat:p.id,profile,instanceId:c.instanceId,definitionId:c.definitionId});
      }
    }
    for(const b of state.lastRoundBattles){
      for(const cards of Object.values(b.initialBoards))check(!cards.some(c=>isV151RetiredMinion(c.definitionId)),"retired battle initial board");
      for(const e of b.events)if(e.minion)check(!isV151RetiredMinion(e.minion.definitionId),"retired battle event");
    }
    if(state.pendingInteraction?.kind==="discover")check(!state.pendingInteraction.options.some(c=>isV151RetiredMinion(c.definitionId)),"retired discover option");
  };
  while(state.phase!=="gameOver"&&steps<80){
    inspect();const next=advanceHeadlessGameWithRecruitFlowDiagnostics(state,row=>{
      if(row.seat==="player-0")return;
      scopeSeatTurns++;check(!row.purchases.some(p=>forbiddenSpell(p.definitionId)||isV151RetiredMinion(p.definitionId)),"retired purchase");
      const n=row.purchases.filter(p=>p.kind==="minion").length;
      actualMinionPurchases+=n;if(row.round>=9)actualLateMinionPurchases+=n;
    });
    check(hash(next)===hash(advanceHeadlessGame(state)),"observer changed phase "+seed+"/"+steps);
    state=next;inspect();trajectory.update(hash(next));steps++;
  }
  check(state.phase==="gameOver","truncated "+seed);completed++;phases+=steps;trajectories.push({seed,phases:steps,sha256:trajectory.digest("hex")});
  console.error("complete",seed,steps,receipts.length);
}
for(let seed=compatRange.startSeed;seed<compatRange.startSeed+compatRange.seeds;seed++){
  let before=oldBench.createAiLateGameBenchmarkGame("frostlamp",seed,S15_V150_ROSTER_VERSION);
  let after=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V150_ROSTER_VERSION),steps=0;
  check(hash(before)===hash(after),"old initial state mismatch");
  const trajectory=createHash("sha256").update(hash(before));
  while(after.phase!=="gameOver"&&steps<80){
    before=old.advanceHeadlessGame(before);after=advanceHeadlessGame(after);steps++;
    check(hash(before)===hash(after),"old phase drift "+seed+"/"+steps);trajectory.update(hash(after));
  }
  check(before.phase==="gameOver"&&after.phase==="gameOver","old truncated");
  compatibility.push({seed,phases:steps,sha256:trajectory.digest("hex")});console.error("compatible",seed,steps);
}
writeFileSync(arg("--output"),JSON.stringify({protocol:protocol.protocol,pool,range,compatRange,completed,phases,scopeSeatTurns,actualMinionPurchases,actualLateMinionPurchases,profiles,actualGames:games.size,trajectories,receipts,compatibility},null,2)+"\n");
