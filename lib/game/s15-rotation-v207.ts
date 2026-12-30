import {hasV208Rules} from "./s15-rotation-v208.ts";
/** 37.0.2 and fixed bilingual 260747: Trusty Crowbar. */
export const S15_V207_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v207";
export const S15_TRUSTY_CROWBAR_ID="BG35_MagicItem_713";
export function hasV207Rules(version:unknown):boolean{return version===S15_V207_ROSTER_VERSION||hasV208Rules(version);}
export function trustyCrowbarAmount(version:unknown):number{return hasV207Rules(version)?20:12;}
