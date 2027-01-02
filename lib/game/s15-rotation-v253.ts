import {hasV254Rules} from "./s15-rotation-v254.ts";
/** Official 36.6.3 Rewinder Portrait fee only; local effects preserved. */
export const S15_V253_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v253";
export const S15_REWINDER_PORTRAIT_ID="BG30_MagicItem_868";
export function hasV253Rules(version:unknown):boolean{return version===S15_V253_ROSTER_VERSION||hasV254Rules(version);}
