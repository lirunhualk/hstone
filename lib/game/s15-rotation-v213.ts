import {hasV214Rules} from "./s15-rotation-v214.ts";
/** Fixed 36.4.2 / 260747 Greater spell Trinket prices. */
export const S15_V213_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v213";
export const S15_GREATER_CYCLONE_ID="BG35_MagicItem_850t";
export const S15_FANCY_SPELLBOOK_ID="BG30_MagicItem_999";
export function hasV213Rules(version:unknown):boolean{return version===S15_V213_ROSTER_VERSION||hasV214Rules(version);}
export function isSpellEconomyPrice(id:string):boolean{return id===S15_GREATER_CYCLONE_ID||id===S15_FANCY_SPELLBOOK_ID;}
export function spellEconomyPrice(id:string,version:unknown):number{return hasV213Rules(version)?0:id===S15_GREATER_CYCLONE_ID?1:3;}
