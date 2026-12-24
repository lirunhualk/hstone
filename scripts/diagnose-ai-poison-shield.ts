/** Read-only diagnostic of actual first-attack resource loss, not a policy trial. */
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {getMinionDefinition,LIVE_ROSTER_VERSION} from "../lib/game/content.ts";
import {advanceHeadlessGame} from "../lib/game/engine.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
import type {BattleSummary,MinionInstance,PlayerId} from "../lib/game/types.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";

function plainAlternative(card:MinionInstance){
  const d=getMinionDefinition(card.definitionId);
  return card.attack>0&&!card.taunt&&!card.divineShield&&!card.venomous&&!card.poisonous&&!card.cleave&&!card.resilient&&
    !card.reborn&&!card.windfury&&!card.stealth&&!card.attachments.length&&!card.learnedDeathrattles?.length&&
    !d.rally?.length&&!d.deathrattle?.length&&!d.startOfCombat?.length&&!d.aura&&!d.afterFriendlyAttacks&&
    !d.afterFriendlySummoned&&!d.afterFriendlyDamaged&&!d.afterFriendlyDied&&!d.afterFriendlyDealsDamage&&!d.avenge;
}
export function summarizePoisonShieldSide(battle:BattleSummary,prior:readonly BattleSummary[],id:PlayerId,lastOpponentId:PlayerId|null|undefined,tier:number){
  const enemy=battle.playerAId===id?battle.playerBId:battle.playerAId;
  const board=battle.initialBoards[id]??[];
  // Exactly the prior-opponent visibility boundary of arrangeAiBoard.
  const observed=lastOpponentId===enemy?prior.find(b=>!b.isGhost&&((b.playerAId===id&&b.playerBId===enemy)||(b.playerBId===id&&b.playerAId===enemy)))?.initialBoards[enemy]:undefined;
  const priorShieldTaunt=observed?.some(c=>c.taunt&&c.divineShield)??false;
  const first=battle.events.findIndex(e=>e.type==="attack"&&e.actorPlayerId===id);
  const event=first>=0?battle.events[first]:undefined;
  const source=board.find(c=>c.instanceId===event?.actorInstanceId);
  const alternatives=board.filter(c=>c.instanceId!==source?.instanceId&&plainAlternative(c));
  const firstIsLethal=!!source&&(source.venomous||source.poisonous)&&!!event?.actorMinion&&
    (event.actorMinion.venomous||event.actorMinion.poisonous);
  const nextAttack=first>=0?battle.events.findIndex((e,i)=>i>first&&e.type==="attack"):-1;
  const segment=first>=0?battle.events.slice(first+1,nextAttack>=0?nextAttack:undefined):[];
  const broken=segment.some(e=>e.type==="shieldBroken"&&e.actorInstanceId===source?.instanceId&&e.targetInstanceId===event?.targetInstanceId);
  const died=segment.some(e=>e.type==="death"&&(e.targetInstanceId===source?.instanceId||e.actorInstanceId===source?.instanceId));
  const opportunity=!!firstIsLethal&&alternatives.length>0&&broken&&died;
  return {round:battle.round,profile:getAiStrategyProfile(id).id,tier,hasPrior:!!observed,priorShieldTaunt,
    firstIsLethal:!!firstIsLethal,sourceFirstSlot:!!source&&source.instanceId===board[0]?.instanceId,ordinaryAlternatives:alternatives.length,
    shieldBroken:broken,diedInAttackSegment:died,opportunity,priorVisibleOpportunity:opportunity&&priorShieldTaunt,
    outcome:battle.winnerId===null?"draw":battle.winnerId===id?"win":"loss"};
}
if(import.meta.url===pathToFileURL(process.argv[1]??"").href){
  const startSeed=100250001,seeds=24;assertAiBenchmarkSeedAccess({startSeed,seeds});
  const rows: (ReturnType<typeof summarizePoisonShieldSide>&{seed:number;seat:number})[]=[];
  let completed=0,truncated=0,steps=0;
  for(let seed=startSeed;seed<startSeed+seeds;seed++){
    let state=createAiLateGameBenchmarkGame("frostlamp",seed,LIVE_ROSTER_VERSION);
    for(let i=0;i<80&&state.phase!=="gameOver";i++){
      const before=state;
      state=advanceHeadlessGame(state);steps++;
      if(before.phase!=="recruit"||!["combat","gameOver"].includes(state.phase))continue;
      for(const battle of state.lastRoundBattles)for(const id of [battle.playerAId,battle.playerBId]){
        const seat=state.players.findIndex(p=>p.id===id);
        if(seat<1||battle.isGhost&&id===battle.playerBId)continue;
        const player=state.players[seat];
        if(battle.round>=8&&player.tavernTier>=3)
          rows.push({seed,seat,...summarizePoisonShieldSide(battle,before.lastRoundBattles,id,before.players[seat].lastOpponentId,player.tavernTier)});
      }
    }
    if(state.phase==="gameOver")completed++;else truncated++;
    console.error("poison shield seed "+seed+" complete");
  }
  const summarize=(rs:typeof rows)=>({sides:rs.length,prior:rs.filter(r=>r.hasPrior).length,priorShield:rs.filter(r=>r.priorShieldTaunt).length,
    firstLethal:rs.filter(r=>r.firstIsLethal).length,shieldBroken:rs.filter(r=>r.firstIsLethal&&r.shieldBroken).length,
    opportunity:rs.filter(r=>r.opportunity).length,priorVisibleOpportunity:rs.filter(r=>r.priorVisibleOpportunity).length});
  const profiles=Object.fromEntries([...new Set(rows.map(r=>r.profile))].sort().map(profile=>[profile,summarize(rows.filter(r=>r.profile===profile))]));
  console.log(JSON.stringify({rules:aiLateGamePoolIdentity("frostlamp",LIVE_ROSTER_VERSION),startSeed,seeds,completed,truncated,steps,totals:summarize(rows),profiles,
    scope:"Only actual first attack by tracked live physical AI seat R8+ T3+, initial lethal keyword and actual attack snapshot, shield pop and same pre-next-attack segment death with visible ordinary alternate. Prior scout exactly previous non-ghost same opponent; no hidden current state used to decide. Descriptive labels cannot establish causal rank benefit.",
    candidateGate:"At least 20 prior-visible actual opportunities and nonzero in all seven profiles before a separate future policy candidate (not automatic promotion).",rows,
    scriptSha256:createHash("sha256").update(readFileSync(new URL(import.meta.url))).digest("hex")},null,2));
  if(truncated)process.exitCode=1;
}
