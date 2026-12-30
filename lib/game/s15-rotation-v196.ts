import {hasV197Rules} from "./s15-rotation-v197.ts";
/** Official 36.6.3 / 37.0.2 and fixed 260747: Heart of the Forest. */
export const S15_V196_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v196";
export const S15_HEART_OF_FOREST_ID="BG32_MagicItem_801t";
export function hasV196Rules(version:unknown):boolean{return version===S15_V196_ROSTER_VERSION||hasV197Rules(version);}
export function heartOfForestThreshold(version:unknown):number{return hasV196Rules(version)?5:6;}
export function heartOfForestCost(version:unknown):number{return hasV196Rules(version)?3:4;}
