import {hasV246Rules} from "./s15-rotation-v246.ts";
/** 37.2 changes Painter from adjacent +3/+2 to all-friendly +1/+1.
 * The historical local per-low-tier-card growth multiplier is retained. */
export const S15_V245_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v245";
export const S15_TIMEWARP_PAINTER_OLD_ID="BG34_Giant_319";
export const S15_TIMEWARP_PAINTER_ID="s15-BG34_Giant_319";
export function hasV245Rules(version:unknown):boolean{return version===S15_V245_ROSTER_VERSION||hasV246Rules(version);}
export function painterId(version:unknown):string{return hasV245Rules(version)?S15_TIMEWARP_PAINTER_ID:S15_TIMEWARP_PAINTER_OLD_ID;}
