import {hasV238Rules} from "./s15-rotation-v238.ts";
/** Fixed official Lesser growth-resource fees; existing effects and older versions are unchanged. */
export const S15_V237_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v237";
export const S15_OLD_GODS_TOKEN_ID="BG30_MagicItem_416";
export const S15_LESSER_KALEIDOSCOPE_ID="BG35_MagicItem_821";
export function hasV237Rules(version:unknown):boolean{return version===S15_V237_ROSTER_VERSION||hasV238Rules(version);}
export function isGrowthResourceTrinket(id:string):boolean{return id===S15_OLD_GODS_TOKEN_ID||id===S15_LESSER_KALEIDOSCOPE_ID;}
export function growthResourcePrice(id:string,version:unknown):number{return hasV237Rules(version)?id===S15_OLD_GODS_TOKEN_ID?1:0:id===S15_OLD_GODS_TOKEN_ID?2:1;}
