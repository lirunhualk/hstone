import {hasV187Rules} from "./s15-rotation-v187.ts";
/** Fixed bilingual client 260747: five retired ordinary Demon identities.
 * Defiler remains available because both registered local portraits generate it.
 * Preserve historical definitions, generated tokens and all older save rules. */
export const S15_V186_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v186";
export const S15_V186_RETIRED_MINION_IDS=Object.freeze([
  "BG24_009","BG33_156","BG21_005","BG33_154","BG35_153",
] as const);
export function hasV186Rules(version:unknown):boolean{return version===S15_V186_ROSTER_VERSION||hasV187Rules(version);}
export function isV186RetiredMinion(id:unknown):boolean{return S15_V186_RETIRED_MINION_IDS.some(retired=>retired===id);}
