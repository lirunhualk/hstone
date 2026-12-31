import {hasV222Rules} from "./s15-rotation-v222.ts";
/** Fixed 260747 bilingual opening-shield Trinket costs. Native effects unchanged. */
export const S15_V221_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v221";
export const S15_HOLY_MALLET_ID="BG30_MagicItem_902";
export const S15_PROTECTIVE_RING_ID="BG35_MagicItem_711";
export function hasV221Rules(version:unknown):boolean{return version===S15_V221_ROSTER_VERSION||hasV222Rules(version);}
export function isOpeningShieldPriceTrinket(id:string):boolean{return id===S15_HOLY_MALLET_ID||id===S15_PROTECTIVE_RING_ID;}
export function openingShieldTrinketPrice(id:string,version:unknown):number{return id===S15_HOLY_MALLET_ID?(hasV221Rules(version)?0:1):(hasV221Rules(version)?2:3);}
