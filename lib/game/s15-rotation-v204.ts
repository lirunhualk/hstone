import {hasV205Rules} from "./s15-rotation-v205.ts";
/** Official 36.6.3 Water Wheel and 36.4.2 Greater Baller Portrait, fixed 260747. */
export const S15_V204_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v204";
export const S15_WATER_WHEEL_ID="BG35_MagicItem_851";
export const S15_GREATER_BALLER_ID="BG35_MagicItem_861";
export function hasV204Rules(version:unknown):boolean{return version===S15_V204_ROSTER_VERSION||hasV205Rules(version);}
export function waterWheelCost(version:unknown):number{return hasV204Rules(version)?0:1;}
export function greaterBallerThreshold(version:unknown):number{return hasV204Rules(version)?11:10;}
export function isElementalTrinket204(cardId:string):boolean{return cardId===S15_WATER_WHEEL_ID||cardId===S15_GREATER_BALLER_ID;}
