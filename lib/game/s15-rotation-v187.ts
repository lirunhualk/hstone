import {hasV188Rules} from "./s15-rotation-v188.ts";
/** Fixed bilingual client 260747: eight retired ordinary Undead identities.
 * Eternal Knight is deliberately retained for its still-registered local Eternal
 * Portrait grant. Old definitions and native deathrattle tokens remain intact. */
export const S15_V187_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v187";
export const S15_V187_RETIRED_MINION_IDS=Object.freeze([
  "BG25_009","BG28_308","BG30_125","BG32_880","BG34_231","BG34_403","BG34_765","BG35_334",
] as const);
export function hasV187Rules(version:unknown):boolean{return version===S15_V187_ROSTER_VERSION||hasV188Rules(version);}
export function isV187RetiredMinion(id:unknown):boolean{return S15_V187_RETIRED_MINION_IDS.some(retired=>retired===id);}
