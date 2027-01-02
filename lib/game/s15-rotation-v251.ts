import {hasV252Rules} from "./s15-rotation-v252.ts";
/** Official final Eye of Sargeras fee only; local effects and old saves unchanged. */
export const S15_V251_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v251";
export const S15_EYE_SARGERAS_ID="BG30_MagicItem_701";
export function hasV251Rules(version:unknown):boolean{return version===S15_V251_ROSTER_VERSION||hasV252Rules(version);}
export function isEyePrice(id:string):boolean{return id===S15_EYE_SARGERAS_ID;}
export function eyePrice():number{return 6;}
