import {hasV217Rules} from "./s15-rotation-v217.ts";
/** Fixed 260747 bilingual / official 37.0.2 Jar o' Gems. */
export const S15_V216_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v216";
export const S15_JAR_O_GEMS_ID="BG30_MagicItem_546";
export function hasV216Rules(version:unknown):boolean{return version===S15_V216_ROSTER_VERSION||hasV217Rules(version);}
export function jarOGemsPrice(version:unknown):number{return hasV216Rules(version)?3:0;}
