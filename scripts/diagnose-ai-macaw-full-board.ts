/** Offline v101 actual combat-event diagnostic; no policy change.
 * Only pre-combat own board plus recorded real events; no simulated rerolls.
 * A zero summon count is not proof of zero Deathrattle value: other hooks
 * may still gain permanent stats, improve ledgers or observe the trigger.
 */
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {getMinionDefinition,LIVE_ROSTER_VERSION} from "../lib/game/content.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
import {advanceHeadlessGame} from "../lib/game/engine.ts";
import type {BattleSummary,MinionInstance,PlayerId} from "../lib/game/types.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {verifyBalancedSeedManifest} from "./verify-balanced-seed-manifest.ts";

const sha=(source:string|Buffer)=>createHash("sha256").update(source).digest("hex");
function plainPrinted(c:MinionInstance){
  return c.kind==="minion"&&!c.attachments.length&&!c.learnedDeathrattles?.length&&
    !c.crabDeathrattles&&!c.goldenCrabDeathrattles&&!c.temporaryCrabDeathrattles&&!c.temporaryGoldenCrabDeathrattles;
}
function isMacaw(c:MinionInstance){
  return plainPrinted(c)&&!!getMinionDefinition(c.definitionId).rally?.some(e=>e.kind==="triggerLeftmostDeathrattle");
}
function pureSummon(c:MinionInstance){
  if(!plainPrinted(c))return false;
  const effects=getMinionDefinition(c.definitionId).deathrattle??[];
  return effects.length>0&&effects.every(e=>e.kind==="summon"&&typeof e.count==="number"&&e.count>0);
}
function nonSummonFixedBuff(c:MinionInstance){
  if(!plainPrinted(c))return false;
  const effects=getMinionDefinition(c.definitionId).deathrattle??[];
  // Restrict to unconditional all/other friendly positive stats; no guessed
  // hand/tribe targets or uncertain generated/retained payload.
  return effects.length>0&&effects.every(e=>e.kind==="buff"&&
    (e.target==="allFriendly"||e.target==="otherFriendly")&&
    !e.tribe&&!e.tierParity&&e.attack>=0&&e.health>=0&&e.attack+e.health>0);
}
export function summarizeMacawFullBoard(battle:BattleSummary,id:PlayerId){
  const board=battle.initialBoards[id]??[];
  const macaws=board.filter(isMacaw);
  const fixedBuffs=board.filter(nonSummonFixedBuff);
  const pureSummons=board.filter(pureSummon);
  const knownOverflowObserver=board.some(c=>!plainPrinted(c)||
    !!getMinionDefinition(c.definitionId).onFriendlySummonOverflow||
    !!getMinionDefinition(c.definitionId).onFriendlySummonOverflowToHighestHealth);
  const triggers=[];
  let ownStructureChanged=false, ownAttacks=0;
  for(let i=0;i<battle.events.length;i++){
    const event=battle.events[i];
    if((event.type==="death"&&event.actorPlayerId===id)||(event.type==="summon"&&event.targetPlayerId===id))
      ownStructureChanged=true;
    if(event.type==="attack"&&event.actorPlayerId===id)ownAttacks++;
    if(event.type!=="trigger"||event.actorPlayerId!==id||event.targetPlayerId!==id||
        !event.message.includes("的进击触发了")||!event.message.includes("的亡语"))continue;
    const macaw=macaws.find(c=>c.instanceId===event.actorInstanceId);
    const target=board.find(c=>c.instanceId===event.targetInstanceId);
    if(!macaw||!target)continue;
    // The actual announcement is emitted synchronously immediately before
    // resolveOneDeathrattle. Check the following events until the next attack
    // or next Macaw Deathrattle announcement, not a whole battle aggregate.
    let end=i+1;
    for(;end<battle.events.length;end++){
      const next=battle.events[end];
      if(next.type==="attack"||next.type==="battleEnd"||
         (next.type==="trigger"&&next.message.includes("的进击触发了")&&next.message.includes("的亡语")))break;
    }
    const segment=battle.events.slice(i+1,end);
    const summons=segment.filter(e=>e.type==="summon"&&e.actorPlayerId===id&&e.actorInstanceId===target.instanceId&&e.targetPlayerId===id).length;
    const fullUnchanged=board.length===7&&!ownStructureChanged;
    const targetPure=pureSummon(target);
    const alternative=fixedBuffs.filter(c=>c.instanceId!==macaw.instanceId&&c.instanceId!==target.instanceId);
    const structuralWindow=fullUnchanged&&targetPure&&summons===0&&alternative.length>0&&!knownOverflowObserver;
    triggers.push({eventIndex:event.index,macaw:macaw.definitionId,target:target.definitionId,
      macawPosition:board.indexOf(macaw),targetPosition:board.indexOf(target),ownAttacks,fullUnchanged,targetPure,summons,
      alternatives:alternative.map(c=>c.definitionId),structuralWindow});
  }
  const a=battle.playerAId===id;
  return {round:battle.round,profile:getAiStrategyProfile(id).id,boardSize:board.length,
    initial:board.map(c=>({id:c.instanceId,definition:c.definitionId,attack:c.attack,health:c.health,taunt:c.taunt,golden:c.golden})),
    macaws:macaws.length,pureSummons:pureSummons.length,fixedBuffs:fixedBuffs.length,knownOverflowObserver,
    triggers,outcome:battle.winnerId===null?"draw":battle.winnerId===id?"win":"loss",
    damageTaken:a?battle.damageToPlayerA:battle.damageToPlayerB};
}
type Row=ReturnType<typeof summarizeMacawFullBoard>&{seed:number;seat:number};
function totals(rows:readonly Row[]){
  const hasMacaw=rows.filter(r=>r.macaws>0);
  const windows=rows.filter(r=>r.triggers.some(t=>t.structuralWindow));
  const allTriggers=rows.flatMap(r=>r.triggers);
  return {sides:rows.length,withMacaw:hasMacaw.length,macawFullBoard:hasMacaw.filter(r=>r.boardSize===7).length,
    macawActualTriggers:allTriggers.length,fullUnchangedTriggers:allTriggers.filter(t=>t.fullUnchanged).length,
    pureSummonFullTriggers:allTriggers.filter(t=>t.fullUnchanged&&t.targetPure).length,
    zeroSummonFullTriggers:allTriggers.filter(t=>t.fullUnchanged&&t.targetPure&&t.summons===0).length,
    structuralWindows:windows.length,windowSeeds:new Set(windows.map(r=>r.seed)).size,
    windowSeats:new Set(windows.map(r=>r.seat)).size,windowLosses:windows.filter(r=>r.outcome==="loss").length};
}
if(import.meta.url===pathToFileURL(process.argv[1]??"").href){
  const value=(k:string)=>{const i=process.argv.indexOf(k);if(i<0||i===process.argv.length-1)throw Error("required "+k);return process.argv[i+1];};
  const verified=verifyBalancedSeedManifest(readFileSync(value("--seed-manifest"),"utf8"),value("--manifest-sha256"),LIVE_ROSTER_VERSION);
  const rows:Row[]=[];const games=[];let sides=0;
  for(const seed of verified.schedule){
    let state=createAiLateGameBenchmarkGame("frostlamp",seed,LIVE_ROSTER_VERSION);
    const digest=createHash("sha256");digest.update(sha(JSON.stringify(state)));
    let steps=0;
    for(;steps<80&&state.phase!=="gameOver";steps++){
      const phase=state.phase;
      state=advanceHeadlessGame(state);
      digest.update(sha(JSON.stringify(state)));
      if(phase!=="recruit")continue;
      for(const battle of state.lastRoundBattles)for(const id of [battle.playerAId,battle.playerBId]){
        if(battle.isGhost&&id===battle.playerBId||battle.round<6)continue;
        const seat=state.players.findIndex(p=>p.id===id);
        if(seat<1)continue;
        sides++;
        const row=summarizeMacawFullBoard(battle,id);
        rows.push({seed,seat,...row});
      }
    }
    if(state.phase!=="gameOver")throw Error("truncated seed "+seed);
    games.push({seed,steps,trajectorySha256:digest.digest("hex")});
    console.error("macaw-full-board seed "+seed+" complete");
  }
  const bySeat=Object.fromEntries(Array.from({length:7},(_,i)=>[i+1,totals(rows.filter(r=>r.seat===i+1))]));
  console.log(JSON.stringify({protocol:"actual-macaw-full-board-v1",rules:aiLateGamePoolIdentity("frostlamp"),
    manifestSha256:verified.manifestSha256,source:{script:sha(readFileSync(new URL(import.meta.url))),engine:sha(readFileSync(new URL("../lib/game/engine.ts",import.meta.url)))},
    scope:"Real R6+ seven physical seats; ghost opponent excluded. Full initial board with no logged own death/summon before trigger is conservative event proxy, not internal capacity instrumentation. Fixed-buff alternative is visible initial card, not proof of counterfactual result. A zero summon count is not zero total value.",
    candidateGate:"At least 20 distinct recruit/combat sides with structural windows spanning all seven physical seats before considering separate frozen candidate; no rank inference.",
    completed:games.length,sides,games,total:totals(rows),bySeat,rows:rows.filter(r=>r.macaws>0)},null,2));
}
