import {hasV190Rules} from "./s15-rotation-v190.ts";
import type {TavernSpellDefinition} from "./types.ts";
export const S15_V189_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v189";
export const S15_FOREST_BOUNTY_ID="tavern-spell-forest-bounty-v189";
export const S15_FOREST_BOUNTY:Readonly<TavernSpellDefinition>=Object.freeze({
  id:S15_FOREST_BOUNTY_ID,cardId:"BG31_886",name:"森林秘宝",tier:5,cost:2,
  description:"抉择：使一个随从获得+6/+6，触发两次；或者使你的随从获得+2/+2。",
  effect:"forestBounty",target:"none",effectSupport:"complete",
});
export function hasV189Rules(version:unknown):boolean{return version===S15_V189_ROSTER_VERSION||hasV190Rules(version);}
export const FOREST_BOUNTY_ALL="forestBountyAll";
export const FOREST_BOUNTY_TARGET_PREFIX="forestBountyTarget:";
export function forestBountyTargetOption(id:string):`forestBountyTarget:${string}`{return `forestBountyTarget:${id}`;}
export function forestBountyTargetId(option:unknown):string|null{
  return typeof option==="string"&&option.startsWith(FOREST_BOUNTY_TARGET_PREFIX)&&option.length>FOREST_BOUNTY_TARGET_PREFIX.length
    ?option.slice(FOREST_BOUNTY_TARGET_PREFIX.length):null;
}
