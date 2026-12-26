/** Real post-opening space summons and retired-spell draw boundaries.
 * No AI candidate/promotion and no relative strength claims across pools. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics} from "../lib/game/engine.ts";
import {rosterRotationEligibility} from "../lib/game/content.ts";
import {S15_V148_ROSTER_VERSION,S15_PROTOTYPE_BUILDER_ID} from "../lib/game/s15-rotation-v148.ts";
import {S15_V149_ROSTER_VERSION,isV149RetiredTavernSpell,S15_V149_RETIRED_TAVERN_SPELL_IDS} from "../lib/game/s15-rotation-v149.ts";
import {S15_FORAGER_ID} from "../lib/game/s15-rotation-v72.ts";
import {S15_AUTOMATON_ID} from "../lib/game/s15-rotation-v63.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
const range={startSeed:102820001,seeds:32},compatRange={startSeed:102821001,seeds:8};
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
function check(v:unknown,msg:string):asserts v{if(!v)throw Error(msg);}
const arg=(name:string)=>{const i=process.argv.indexOf(name);check(i>=0&&!!process.argv[i+1],"missing "+name);return process.argv[i+1];};
const protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
const fileSha=(path:string)=>createHash("sha256").update(readFileSync(path)).digest("hex");
check(hash(protocol.range)===hash(range)&&hash(protocol.compatRange)===hash(compatRange),"schedule mismatch");
for(const [p,sha] of Object.entries(protocol.candidateFilesSha256))check(fileSha(p)===sha,"candidate source drift "+p);
const base=resolve(arg("--baseline-dir"));
check(fileSha(resolve(base,"lib/game/engine.ts"))===protocol.baselineEngineSha256,"baseline mismatch");
const old=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href);
const oldBench=await import(pathToFileURL(resolve(base,"scripts/benchmark-ai-late-game.ts")).href);
assertAiBenchmarkSeedAccess(range);assertAiBenchmarkSeedAccess(compatRange);
const pool=aiLateGamePoolIdentity("frostlamp",S15_V149_ROSTER_VERSION);
check(pool.poolHash===protocol.poolHash,"pool mismatch");
check(hash(aiLateGamePoolIdentity("frostlamp",S15_V148_ROSTER_VERSION))===
  hash(oldBench.aiLateGamePoolIdentity("frostlamp",S15_V148_ROSTER_VERSION)),"old pool mismatch");
const excluded=rosterRotationEligibility(S15_V149_ROSTER_VERSION).poolExcluded;
const blank=()=>({forager:0,portrait:0,boon:0,builder:0,late:0,afterFirstAttack:0,openingMarkerObserved:0,retiredHandEntities:0});
const total=blank(),profiles:Record<string,ReturnType<typeof blank>>={};
for(let i=1;i<=7;i++)profiles[getAiStrategyProfile("player-"+i).id]=blank();
const actualGames=new Set<number>(),actualWindows=new Set<string>();
const ownedSpellIds=new Set<string>(),retiredHand:Record<string,number>={};
const receipts:Array<{seed:number;round:number;seat:string;kind:"forager"|"portrait"|"boon"|"builder";source:string|null;definitionId:string;
  eventIndex:number;lastOpeningMarker:number;afterFirstAttack:boolean;golden:boolean}>=[];
const add=(seat:string,k:keyof typeof total,n=1)=>{total[k]+=n;profiles[getAiStrategyProfile(seat).id][k]+=n;};
let phases=0,completed=0,scopeSeatTurns=0;
const trajectories:Array<{seed:number;phases:number;sha256:string}>=[];
for(let seed=range.startSeed;seed<range.startSeed+range.seeds;seed++){
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V149_ROSTER_VERSION),steps=0;
  const trajectory=createHash("sha256").update(hash(state));
  const checkPool=()=>{
    check(!excluded.some(id=>Object.hasOwn(state.pool,id)),"retired minion pool");
    check(S15_V149_RETIRED_TAVERN_SPELL_IDS.every(id=>!Object.hasOwn(state.spellPool,id)),"retired spell pool");
    for(const p of state.players)check(![p.spellShop,...p.additionalSpellShop].some(offer=>offer&&isV149RetiredTavernSpell(offer.definitionId)),"retired shop offer");
  };
  while(state.phase!=="gameOver"&&steps<80){
    checkPool();
    const next=advanceHeadlessGameWithRecruitFlowDiagnostics(state,row=>{
      if(row.seat==="player-0")return;
      scopeSeatTurns++;
      check(!row.purchases.some(p=>isV149RetiredTavernSpell(p.definitionId)),"retired actual purchase");
    });
    if(state.phase==="recruit")for(const battle of next.lastRoundBattles.filter(b=>b.round===state.round)){
      const lastOpeningMarker=Math.max(-1,...battle.events.filter(e=>e.type==="startOfCombat"||e.summonReason==="inHandStartOfCombat").map(e=>e.index));
      const firstAttack=battle.events.find(e=>e.type==="attack")?.index??Infinity;
      for(const seat of [battle.playerAId,...(battle.isGhost?[]:[battle.playerBId])]){
        if(seat==="player-0")continue;
        const known=new Map(battle.initialBoards[seat].map(c=>[c.instanceId,c]));
        for(const e of battle.events){
          if(e.type!=="summon"||e.targetPlayerId!==seat||!e.minion)continue;
          const source=known.get(e.actorInstanceId??"");
          const kind=e.summonReason==="startOfCombatFromHand"&&source?.definitionId===S15_FORAGER_ID?"forager":
            e.summonReason==="beetle"&&e.message.includes("甲虫恩泽召唤")?"boon":
            e.minion.definitionId===S15_AUTOMATON_ID&&e.message.includes("自动机肖像召唤")?"portrait":
            e.minion.definitionId===S15_AUTOMATON_ID&&source?.definitionId===S15_PROTOTYPE_BUILDER_ID?"builder":null;
          if(kind){
            check(e.index>lastOpeningMarker,"space summon before last opening marker "+seed+"/"+state.round+"/"+kind);
            check(e.boardIndex!==undefined&&e.boardIndex>=0&&e.boardIndex<7&&e.minion.poolCopies===0,"invalid actual space summon");
            add(seat,kind);if(state.round>=9)add(seat,"late");if(e.index>firstAttack)add(seat,"afterFirstAttack");
            if(lastOpeningMarker>=0)add(seat,"openingMarkerObserved");
            receipts.push({seed,round:state.round,seat,kind,source:e.actorInstanceId??null,definitionId:e.minion.definitionId,eventIndex:e.index,
              lastOpeningMarker,afterFirstAttack:e.index>firstAttack,golden:e.minion.golden});
            actualGames.add(seed);actualWindows.add(seed+"/"+seat+"/"+state.round);
          }
          known.set(e.minion.instanceId,e.minion);
        }
      }
    }
    for(const p of next.players.filter(p=>p.id!=="player-0"))for(const c of p.hand){
      if(!isV149RetiredTavernSpell(c.definitionId))continue;
      const id=seed+"/"+p.id+"/"+c.instanceId;
      if(!ownedSpellIds.has(id)){ownedSpellIds.add(id);retiredHand[c.definitionId]=(retiredHand[c.definitionId]??0)+1;add(p.id,"retiredHandEntities");}
    }
    check(hash(next)===hash(advanceHeadlessGame(state)),"observer changed phase "+seed+"/"+steps);
    state=next;checkPool();trajectory.update(hash(next));steps++;
  }
  check(state.phase==="gameOver","truncated "+seed);completed++;phases+=steps;
  trajectories.push({seed,phases:steps,sha256:trajectory.digest("hex")});
  console.error("complete",seed,steps,total.forager,total.portrait,total.boon,total.builder,total.retiredHandEntities);
}
const compatibility=[];
for(let seed=compatRange.startSeed;seed<compatRange.startSeed+compatRange.seeds;seed++){
  let before=oldBench.createAiLateGameBenchmarkGame("frostlamp",seed,S15_V148_ROSTER_VERSION);
  let after=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V148_ROSTER_VERSION),steps=0;
  check(hash(before)===hash(after),"old initial state mismatch");
  const trajectory=createHash("sha256").update(hash(before));
  while(after.phase!=="gameOver"&&steps<80){
    before=old.advanceHeadlessGame(before);after=advanceHeadlessGame(after);steps++;
    check(hash(before)===hash(after),"old phase drift "+seed+"/"+steps);trajectory.update(hash(after));
  }
  check(before.phase==="gameOver"&&after.phase==="gameOver","old truncated");
  compatibility.push({seed,phases:steps,sha256:trajectory.digest("hex")});
  console.error("compatible",seed,steps);
}
writeFileSync(arg("--output"),JSON.stringify({protocol:protocol.protocol,pool,range,compatRange,completed,phases,scopeSeatTurns,total,profiles,retiredHand,
  actualGames:actualGames.size,actualWindows:actualWindows.size,trajectories,receipts,compatibility},null,2)+"\n");
