import {hasV255Rules} from "./s15-rotation-v255.ts";
/** Official 37.0.2 Beatboxer Portrait fee only; existing magnetic effects preserved. */
export const S15_V254_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v254";
export const S15_BEATBOXER_PORTRAIT_ID="BG35_MagicItem_741";
export function hasV254Rules(version:unknown):boolean{return version===S15_V254_ROSTER_VERSION||hasV255Rules(version);}
