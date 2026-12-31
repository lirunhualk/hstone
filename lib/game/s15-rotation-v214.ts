import {hasV215Rules} from "./s15-rotation-v215.ts";
/** Fixed 260747 bilingual refresh Trinkets. */
export const S15_V214_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v214";
export const S15_STEIN_ID="BG30_MagicItem_423";
export const S15_CHEESE_WHEEL_ID="BG30_MagicItem_879t";
export const S15_CURSED_CRYSTAL_ID="BG35_MagicItem_150";
export function hasV214Rules(version:unknown):boolean{return version===S15_V214_ROSTER_VERSION||hasV215Rules(version);}
export function isRefreshEconomyTrinket(id:string):boolean{return id===S15_STEIN_ID||id===S15_CHEESE_WHEEL_ID||id===S15_CURSED_CRYSTAL_ID;}
export function refreshEconomyPrice(id:string,version:unknown):number{return hasV214Rules(version)?0:id===S15_CHEESE_WHEEL_ID?1:2;}
export function cursedCrystalValue(version:unknown):number{return hasV214Rules(version)?2:3;}
