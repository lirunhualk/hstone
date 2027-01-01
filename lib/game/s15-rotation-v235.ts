import {hasV236Rules} from "./s15-rotation-v236.ts";
/** Fixed bilingual purchase-economy trinket fees; earlier rules remain immutable. */
export const S15_V235_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v235";
export const S15_TYPEWRITER_ID="BG35_MagicItem_931";
export const S15_GRIFTER_PORTRAIT_ID="BG32_MagicItem_957";
export function hasV235Rules(version:unknown):boolean{return version===S15_V235_ROSTER_VERSION||hasV236Rules(version);}
export function isPurchaseEconomyTrinket(id:string):boolean{return id===S15_TYPEWRITER_ID||id===S15_GRIFTER_PORTRAIT_ID;}
export function purchaseEconomyPrice(id:string,version:unknown):number{return hasV235Rules(version)?id===S15_TYPEWRITER_ID?1:2:id===S15_TYPEWRITER_ID?2:6;}
