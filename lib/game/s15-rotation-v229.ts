import {hasV230Rules} from "./s15-rotation-v230.ts";
/** Official 37.0.2 and fixed 260747 bilingual Greater Beetle Band; Lesser unchanged. */
export const S15_V229_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v229";
export const S15_LESSER_BEETLE_BAND_ID="BG32_MagicItem_860";
export const S15_GREATER_BEETLE_BAND_ID="BG32_MagicItem_860t";
export function hasV229Rules(version:unknown):boolean{return version===S15_V229_ROSTER_VERSION||hasV230Rules(version);}
export function isBeetleBandTrinket(id:string):boolean{return id===S15_LESSER_BEETLE_BAND_ID||id===S15_GREATER_BEETLE_BAND_ID;}
export function beetleBandRules(id:string,version:unknown){return id===S15_LESSER_BEETLE_BAND_ID?{cost:0,threshold:5,count:1}:hasV229Rules(version)?{cost:4,threshold:8,count:2}:{cost:5,threshold:7,count:2};}
