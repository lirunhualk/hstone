/** Read-only evidence of a possible premature attack by a resource Avenge
 * source. This never changes the actual combat, or predicts hidden attacks. */
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {getMinionDefinition,S15_V101_ROSTER_VERSION} from "../lib/game/content.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
import {advanceHeadlessGame} from "../lib/game/engine.ts";
import type {BattleSummary,MinionInstance,PlayerId} from "../lib/game/types.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {verifyBalancedSeedManifest} from "./verify-balanced-seed-manifest.ts";
const sha=(source:string|Buffer)=>createHash("sha256").update(source).digest("hex");
function basic(c:MinionInstance){
  const d=getMinionDefinition(c.definitionId);
  return c.kind==="minion"&&c.attack>0&&!c.taunt&&!c.cleave&&!c.resilient&&!c.venomous&&!c.poisonous&&!c.windfury&&!c.reborn&&!c.stealth&&
    !c.attachments.length&&!c.learnedDeathrattles?.length&&!c.temporaryCrabDeathrattles&&!c.temporaryGoldenCrabDeathrattles&&!c.crabDeathrattles&&!c.goldenCrabDeathrattles&&
    !d.deathrattle?.length&&!d.rally?.length&&!d.startOfCombat?.length&&!d.aura&&!d.afterFriendlyAttacks&&!d.afterFriendlySummoned&&!d.afterFriendlyDamaged&&
    !d.afterFriendlyDealsDamage&&!d.afterFriendlyDied&&!d.afterAttackKills&&!d.afterSelfDamaged?.length&&!d.afterFriendlyCombatDied&&
    !d.combatEnchantmentRetention&&!d.extraBattlecries&&!d.extraDeathrattles&&!d.afterFriendlyPlayed&&!d.combatTavernSpellExtraCasts;
}
const ordinary=(c:MinionInstance)=>basic(c)&&!c.divineShield&&!getMinionDefinition(c.definitionId).avenge;
function resource(c:MinionInstance){
  const d=getMinionDefinition(c.definitionId);
  return basic(c)&&d.avenge?.effects.length&&d.avenge.effects.every(e=>
    e.kind==="gainRandomTavernSpell"||e.kind==="gainRandomSpellcraft"||e.kind==="gainRandomGeneratedMinion"||
    e.kind==="gainLinkedRandomMinion"||e.kind==="gainTavernSpell"||e.kind==="gainBloodGems"||e.kind==="improveBloodGems"||
    e.kind==="improveTavernSpellBuffs"||e.kind==="increaseMaxGold")?d.avenge:null;
}
export function summarizeAvengeSurvival(battle:BattleSummary,id:PlayerId){
  const board=battle.initialBoards[id]??[];
  const rows=board.flatMap((c,index)=>{
    const def=getMinionDefinition(c.definitionId);
    if(!def.avenge)return [];
    const threshold=def.avenge.threshold;
    const ownDeath=(e:BattleSummary["events"][number])=>e.type==="death"&&e.actorPlayerId===id;
    const ownSource=(e:BattleSummary["events"][number])=>e.actorPlayerId===id&&e.actorInstanceId===c.instanceId;
    const firstAttack=battle.events.findIndex(e=>e.type==="attack"&&ownSource(e));
    const firstDeath=battle.events.findIndex(e=>ownDeath(e)&&ownSource(e));
    const firstAvenge=battle.events.findIndex(e=>e.type==="avenge"&&ownSource(e));
    const triggerCount=battle.events.filter(e=>e.type==="avenge"&&ownSource(e)).length;
    const deathsBeforeAttack=firstAttack>=0?battle.events.slice(0,firstAttack).filter(ownDeath).length:null;
    const deathsBeforeDeath=firstDeath>=0?battle.events.slice(0,firstDeath).filter(ownDeath).length:null;
    const next=firstAttack>=0?battle.events.findIndex((e,i)=>i>firstAttack&&e.type==="attack"):-1;
    const ownAttackDeath=firstAttack>=0&&firstDeath>firstAttack&&(next<0||firstDeath<next);
    const alternate=board.slice(index+1).filter(ordinary);
    const structuralWindow=board.length>=5&&!!resource(c)&&alternate.length>0&&ownAttackDeath&&
       triggerCount===0&&deathsBeforeDeath!==null&&deathsBeforeDeath<threshold;
    return [{definition:c.definitionId,instanceId:c.instanceId,index,threshold,attack:c.attack,health:c.health,
      resource:!!resource(c),ordinaryBehind:alternate.map(a=>a.definitionId),
      firstAttack,firstDeath,firstAvenge,triggerCount,deathsBeforeAttack,deathsBeforeDeath,ownAttackDeath,structuralWindow}];
  });
  const a=battle.playerAId===id;
  return {round:battle.round,profile:getAiStrategyProfile(id).id,boardSize:board.length,rows,
    outcome:battle.winnerId===null?"draw":battle.winnerId===id?"win":"loss",damageTaken:a?battle.damageToPlayerA:battle.damageToPlayerB};
}
type Side=ReturnType<typeof summarizeAvengeSurvival>&{seed:number;seat:number};
function totals(sides:readonly Side[]){
  const source=sides.flatMap(s=>s.rows);
  const windows=sides.filter(s=>s.rows.some(r=>r.structuralWindow));
  return {sides:sides.length,avengeSides:sides.filter(s=>s.rows.length).length,sourceRows:source.length,
    resourceRows:source.filter(r=>r.resource).length,
    resourceEarlyAttack:source.filter(r=>r.resource&&r.firstAttack>=0&&(r.firstAvenge<0||r.firstAttack<r.firstAvenge)).length,
    resourceNoTrigger:source.filter(r=>r.resource&&r.triggerCount===0).length,
    sourceOwnAttackDeath:source.filter(r=>r.ownAttackDeath).length,
    structuralWindows:windows.length,windowSeeds:new Set(windows.map(r=>r.seed)).size,windowSeats:new Set(windows.map(r=>r.seat)).size,
    windowLosses:windows.filter(r=>r.outcome==="loss").length};
}
if(import.meta.url===pathToFileURL(process.argv[1]??"").href){
  const read=(k:string)=>{const i=process.argv.indexOf(k);if(i<0||i===process.argv.length-1)throw Error("required "+k);return process.argv[i+1];};
  const roster=S15_V101_ROSTER_VERSION;
  const verified=verifyBalancedSeedManifest(readFileSync(read("--seed-manifest"),"utf8"),read("--manifest-sha256"),roster);
  const sides:Side[]=[];const games=[];
  for(const seed of verified.schedule){
    let state=createAiLateGameBenchmarkGame("frostlamp",seed,roster);
    const digest=createHash("sha256");digest.update(sha(JSON.stringify(state)));
    let steps=0;
    for(;steps<80&&state.phase!=="gameOver";steps++){
      const phase=state.phase;
      state=advanceHeadlessGame(state);digest.update(sha(JSON.stringify(state)));
      if(phase!=="recruit")continue;
      for(const battle of state.lastRoundBattles)for(const id of [battle.playerAId,battle.playerBId]){
        if(battle.isGhost&&battle.playerBId===id||battle.round<6)continue;
        const seat=state.players.findIndex(p=>p.id===id);
        if(seat<1)continue;
        sides.push({seed,seat,...summarizeAvengeSurvival(battle,id)});
      }
    }
    if(state.phase!=="gameOver")throw Error("truncated seed "+seed);
    games.push({seed,steps,trajectorySha256:digest.digest("hex")});
    console.error("avenge-survival seed "+seed+" complete");
  }
  console.log(JSON.stringify({protocol:"actual-resource-avenge-survival-v1",rules:aiLateGamePoolIdentity("frostlamp",roster),
    manifestSha256:verified.manifestSha256,source:{script:sha(readFileSync(new URL(import.meta.url))),engine:sha(readFileSync(new URL("../lib/game/engine.ts",import.meta.url)))},
    scope:"Actual R6+ non-ghost own physical seats. Printed resource-only Avenge with no strong order conflicts; actual source death in first own attack segment before any Avenge. A later ordinary initial card is visible but its later counterfactual attack result is not proven. Not causal.",
    candidateGate:"Consider bounded resource Avenge positioning candidate only with at least 20 distinct actual sides and all seven seat exposure; no strength inference.",
    completed:games.length,games,total:totals(sides),bySeat:Object.fromEntries(Array.from({length:7},(_,i)=>[i+1,totals(sides.filter(r=>r.seat===i+1))])),
    sides:sides.filter(s=>s.rows.length)},null,2));
}
