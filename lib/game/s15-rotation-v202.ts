import {hasV203Rules} from "./s15-rotation-v203.ts";
/** Official 36.4.2 and fixed bilingual 260747: Nazjatar Postcard. */
export const S15_V202_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v202";
export const S15_NAZJATAR_POSTCARD_ID="BG30_MagicItem_919";
export function hasV202Rules(version:unknown):boolean{return version===S15_V202_ROSTER_VERSION||hasV203Rules(version);}
export function nazjatarPostcardCost(version:unknown):number{return hasV202Rules(version)?2:6;}
export function nazjatarPostcardThreshold(version:unknown):number{return hasV202Rules(version)?2:1;}
