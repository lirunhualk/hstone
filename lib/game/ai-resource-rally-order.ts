/** Offline-only candidate: preserve the normal board order except a bounded
 * one-slot advance for an own visible resource-generating Rally unit. */
import { getMinionDefinition } from "./content.ts";
import type { BoardMinionInstance, PlayerState, RallyEffect } from "./types.ts";

type OwnRecruitState = Pick<PlayerState,"board"|"hand"|"health"|"armor">;
const isPersistentGrowth=(effect:RallyEffect)=>effect.kind==="improveUndeadArmy"||
  effect.kind==="improveBloodGems"||effect.kind==="improveBeetles"||effect.kind==="improveTavernSpellBuffs";
const isCardResource=(effect:RallyEffect)=>effect.kind==="getRandomMinion"||
  effect.kind==="gainRandomTavernSpell"||effect.kind==="gainBloodGems";

export function resourceRallyAdvanceIndex(own:OwnRecruitState,round:number):number|null {
  const board=own.board;
  // The objective is long-run resources, not a desperate lethal-race trade.
  if(round<6||round>14||own.health+own.armor<20||board.length<5)return null;
  // Any adjacency/leftmost arrangement or component with ambiguous position
  // semantics remains exactly as planned by the baseline.
  if(board.some(c=>c.attachments.length>0||c.learnedDeathrattles?.length||
    getMinionDefinition(c.definitionId).combatEnchantmentRetention||
    getMinionDefinition(c.definitionId).afterFriendlyAttacks||
    getMinionDefinition(c.definitionId).startOfCombat?.length||
    getMinionDefinition(c.definitionId).rally?.some(e=>e.kind==="triggerLeftmostDeathrattle")))return null;
  const ordinary=(card:BoardMinionInstance)=>{
    const d=getMinionDefinition(card.definitionId);
    return card.attack>0&&!card.taunt&&!card.cleave&&!card.resilient&&!card.divineShield&&
      !card.venomous&&!card.poisonous&&!card.windfury&&!card.reborn&&!card.stealth&&
      !d.deathrattle?.length&&!d.rally?.length&&!d.aura&&!d.afterFriendlySummoned&&
      !d.afterFriendlyDamaged&&!d.afterFriendlyDied&&!d.afterFriendlyDealsDamage&&
      !d.avenge&&!d.afterSelfDamaged?.length&&!d.afterFriendlyCombatDied&&!d.afterAttackKills&&
      !d.afterFriendlyShieldLostSpellBonus;
  };
  for(let index=1;index<board.length;index++){
    const card=board[index];
    if(card.attack<=0||card.taunt||card.resilient||card.cleave||card.venomous||card.poisonous||
       !ordinary(board[index-1]))continue;
    const effects=getMinionDefinition(card.definitionId).rally??[];
    if(effects.some(e=>isPersistentGrowth(e)||isCardResource(e)&&own.hand.length<=8))return index;
  }
  return null;
}
