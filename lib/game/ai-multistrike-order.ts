/** Offline development only: one adjacent advance of a multi-strike ordinary
 * body, after the real live order has been finalized. No opponent observation,
 * RNG, prediction, or market information enters this rule. */
import {getMinionDefinition} from "./content.ts";
import {getHeroPowerDefinition} from "./hero-powers.ts";
import {getTrinketDefinition} from "./lobby-systems.ts";
import type {BoardMinionInstance,MagneticAttachment,MinionDefinition,PlayerState} from "./types.ts";

type OwnOrder=Pick<PlayerState,"board"|"tavernTier"|"heroPowerId"|"trinketIds"|"nextCombatDoubleLeftmostAttack">;
const positionPattern=/adjacent|leftmost|rightmost|flank|neighbor|copyLeft|leftFriendly|rightFriendly|destroyAndResummonLeft|相邻|最左|最右|两侧|两端|左侧|右侧|左边|右边|左右/iu;
function definitionHasPositionBehavior(d:MinionDefinition):boolean{
  // Conservative: also preserve recruit-only/source-text positioning. The
  // completed board order is reused by the next recruit after combat.
  return positionPattern.test(JSON.stringify(d));
}
function attachmentHasPositionBehavior(a:MagneticAttachment):boolean{
  return definitionHasPositionBehavior(getMinionDefinition(a.definitionId))||
    a.attachments.some(attachmentHasPositionBehavior);
}
function hasPositionBehavior(c:BoardMinionInstance):boolean{
  return definitionHasPositionBehavior(getMinionDefinition(c.definitionId))||
    c.attachments.some(attachmentHasPositionBehavior)||
    (c.learnedDeathrattles??[]).some(e=>definitionHasPositionBehavior(getMinionDefinition(e.definitionId)));
}
function ordinary(c:BoardMinionInstance):boolean{
  if(c.health<=0||c.attack<=0||c.taunt||c.resilient||c.venomous||c.poisonous||
    c.reborn||c.stealth||c.alwaysAttacksLowestAttack||c.attachments.length||
    c.learnedDeathrattles?.length)return false;
  const d=getMinionDefinition(c.definitionId);
  return d.effectSupport!=="partial"&&!d.timewarp&&!d.mission&&!d.deathrattle?.length&&!d.rally?.length&&!d.aura&&
    !d.startOfCombat?.length&&!d.combatEnchantmentRetention&&!d.afterFriendlyAttacks&&!d.afterFriendlySummoned&&
    !d.selfGrowthOnFriendlySummon&&!d.afterFriendlyDamaged&&!d.afterFriendlyDealsDamage&&!d.afterFriendlyDied&&
    !d.afterFriendlyCombatDied&&!d.avenge&&!d.afterSelfDamaged?.length&&!d.afterAttackKills&&
    !d.whenAttackedGrantOtherShield&&!d.whenAttackedGainTavernSpell&&!d.afterFriendlyShieldLostSpellBonus&&
    !d.extraDeathrattles&&!d.combatTavernSpellExtraCasts&&!d.onFriendlySummonOverflow&&!d.onFriendlySummonOverflowToHighestHealth;
}
/** Hypothesis: an earlier turn for a multi-hit unit with no worse visible
 * survival resource may convert its second strike / splash before dying.
 * Potential attack×2 is NOT expected damage or a promise of two targets.
 * Preserve a pre-positioned low-attack shield breaker, all printed positional
 * mechanisms, taunt/cleave buffers, and special role bodies. */
export function multiStrikeAdvanceIndex(own:OwnOrder,round:number):number|null{
  const board=own.board;
  if(round<9||own.tavernTier<4||board.length<5||
    own.nextCombatDoubleLeftmostAttack.length||board.some(hasPositionBehavior)||
    (own.heroPowerId!==null&&positionPattern.test(JSON.stringify(getHeroPowerDefinition(own.heroPowerId))))||
    own.trinketIds.some(id=>positionPattern.test(JSON.stringify(getTrinketDefinition(id)))))return null;
  for(let i=1;i<board.length;i++){
    const left=board[i-1],right=board[i];
    if(!ordinary(left)||!ordinary(right)||left.windfury||left.cleave||(!right.windfury&&!right.cleave))continue;
    if(board[i-2]?.taunt||board[i+1]?.taunt)continue;
    if(right.attack>left.attack||right.attack*2<=left.attack)continue;
    if(left.divineShield&&!right.divineShield)continue;
    if(!right.divineShield&&right.health<left.health)continue;
    return i;
  }
  return null;
}
