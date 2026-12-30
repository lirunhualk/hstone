import {hasV193Rules} from "./s15-rotation-v193.ts";
/** Fixed 260747 official ordinary Pirate stock retired. No retained explicit
 * generator exists for these seven identities; legacy print registry is kept. */
export const S15_V192_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v192";
export const S15_V192_RETIRED_MINION_IDS=Object.freeze([
  "BG21_018","BGS_049","BG33_820","BG35_702","BG35_701","BG31_820","BG32_234",
] as const);
export function hasV192Rules(version:unknown):boolean{return version===S15_V192_ROSTER_VERSION||hasV193Rules(version);}
export function isV192RetiredMinion(id:unknown):boolean{return S15_V192_RETIRED_MINION_IDS.some(retired=>retired===id);}
