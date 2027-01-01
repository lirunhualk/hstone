import {hasV232Rules} from "./s15-rotation-v232.ts";
/** Official 37.0.2 and 36.6.3 Pirate resource trinket price-only updates. */
export const S15_V231_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v231";
export const S15_SUNKEN_ANCHOR_ID="BG35_MagicItem_890";
export const S15_PRIVATEER_PORTRAIT_ID="BG35_MagicItem_712";
export function hasV231Rules(version:unknown):boolean{return version===S15_V231_ROSTER_VERSION||hasV232Rules(version);}
export function isPirateBountyPriceTrinket(id:string):boolean{return id===S15_SUNKEN_ANCHOR_ID||id===S15_PRIVATEER_PORTRAIT_ID;}
export function pirateBountyPrice(id:string,version:unknown):number{return hasV231Rules(version)?id===S15_SUNKEN_ANCHOR_ID?5:1:id===S15_SUNKEN_ANCHOR_ID?6:5;}
