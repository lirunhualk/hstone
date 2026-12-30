import {hasV201Rules} from "./s15-rotation-v201.ts";
/** Fixed bilingual 260747: Lava Lamp. */
export const S15_V200_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v200";
export const S15_LAVA_LAMP_ID="BG30_MagicItem_951";
export function hasV200Rules(version:unknown):boolean{return version===S15_V200_ROSTER_VERSION||hasV201Rules(version);}
export function lavaLampCost(version:unknown):number{return hasV200Rules(version)?2:3;}
export function lavaLampThreshold(version:unknown):number{return hasV200Rules(version)?6:5;}
