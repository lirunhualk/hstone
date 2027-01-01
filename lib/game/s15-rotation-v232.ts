import {hasV233Rules} from "./s15-rotation-v233.ts";
/** Official 37.0.2 Lesser resource trinket prices, with immutable historical costs. */
export const S15_V232_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v232";
export const S15_JEWELRY_BOX_ID="BG35_MagicItem_434";
export const S15_MAGICIANS_HAT_ID="BG35_MagicItem_815";
export function hasV232Rules(version:unknown):boolean{return version===S15_V232_ROSTER_VERSION||hasV233Rules(version);}
export function isLesserGiftPriceTrinket(id:string):boolean{return id===S15_JEWELRY_BOX_ID||id===S15_MAGICIANS_HAT_ID;}
export function lesserGiftPrice(id:string,version:unknown):number{return hasV232Rules(version)?1:id===S15_JEWELRY_BOX_ID?0:2;}
