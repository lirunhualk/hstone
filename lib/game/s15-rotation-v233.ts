import {hasV234Rules} from "./s15-rotation-v234.ts";
/** Official 37.0.2 and 36.6.3 periodic spell-gift trinkets, cost-only. */
export const S15_V233_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v233";
export const S15_CONCH_PORTRAIT_ID="BG35_MagicItem_305";
export const S15_BUTCHER_SICKLE_ID="BG30_MagicItem_406";
export function hasV233Rules(version:unknown):boolean{return version===S15_V233_ROSTER_VERSION||hasV234Rules(version);}
export function isPeriodicSpellGiftTrinket(id:string):boolean{return id===S15_CONCH_PORTRAIT_ID||id===S15_BUTCHER_SICKLE_ID;}
export function periodicSpellGiftPrice(id:string,version:unknown):number{return hasV233Rules(version)?id===S15_CONCH_PORTRAIT_ID?4:1:id===S15_CONCH_PORTRAIT_ID?5:3;}
