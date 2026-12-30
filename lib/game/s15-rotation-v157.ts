import {hasV158Rules} from "./s15-rotation-v158.ts";
import type { MinionDefinition, TavernSpellDefinition } from "./types.ts";

/** S15 37.2.2 build 260747. An Activate targets one physical held spell. */
export const S15_V157_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v157";
export const S15_SQUIRKY_ID="s15-BG37_862";
export function hasV157Rules(version:unknown):boolean{return version===S15_V157_ROSTER_VERSION||hasV158Rules(version);}
export const S15_V157_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {id:S15_SQUIRKY_ID,cardId:"BG37_862",goldenCardId:"BG37_862_G",name:"滑滑",tier:3,tribe:"murloc",tribes:["murloc"],
    attack:4,health:3,description:"发动（0）：选择你手牌中一张使随从获得属性值的酒馆法术牌，使其额外获得+3/+3。",
    goldenDescription:"发动（0）：选择你手牌中一张使随从获得属性值的酒馆法术牌，使其额外获得+6/+6。",
    activate:{kind:"improveHeldTavernSpell",cost:0},effectSupport:"complete",collectible:true},
]);

/** Current implemented printed stat-grant effects matching the fixed client
 * 4254-tagged spells, plus the explicit local Frostlamp stat-only spell.
 * Effect identity, not the CardID alone, takes precedence in the mixed pool
 * (e.g. old Friendly Bounty is a recruit grant, not a stat buff). */
const statSpellEffects:ReadonlySet<TavernSpellDefinition["effect"]>=new Set([
  "fortify","pointyArrow","tavernDishBanana","frostlampKindling","themApples","mightOfStormwind",
  "fleetingVigor","healthyBounty","hostileBounty","selfishBounty","shinyRing","staffOfEnrichment",
  "trickyTrousers","timeManagement","stackedAvalanche","backToBack","deepwaterClan","defendersRites",
  "misplacedTeaSet","naturalBlessing","shiftingTide","rideTheWind","blazingInferno","arcaneAbsorption",
  "eonarsFavor","invokeTheDevourer","queensCommand","sanctify","waveOfGold","azeriteEmpowerment",
  "perfectVision","goldrinnBlessing","repairJob","seafoodStew","invocationEarth","invocationWater",
  "invocationFire","invocationAir","echoingRoar","dragonstorm","winnersBread","forestBounty",
]);
export function squirkyCanImproveSpell(definition:Pick<TavernSpellDefinition,"effect">):boolean {
  return statSpellEffects.has(definition.effect);
}
