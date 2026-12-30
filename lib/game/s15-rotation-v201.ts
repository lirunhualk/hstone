import {hasV202Rules} from "./s15-rotation-v202.ts";
/** Official 36.6.3 and fixed 260747: Greater Artisanal Urn. */
export const S15_V201_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v201";
export const S15_GREATER_URN_ID="BG30_MagicItem_989t";
export function hasV201Rules(version:unknown):boolean{return version===S15_V201_ROSTER_VERSION||hasV202Rules(version);}
export function greaterUrnAttack(version:unknown):number{return hasV201Rules(version)?20:15;}
