import {hasV174Rules} from "./s15-rotation-v174.ts";
/** Fixed official client 260747: eight independent ordinary Murloc retirees.
 * Preserve the three Mrrglton family minions until the legacy Errgl Sticker
 * acquisition path can be migrated without breaking the Frostlamp systems. */
export const S15_V173_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v173";
export const S15_V173_RETIRED_MINION_IDS=Object.freeze([
  "BG33_140","BG26_360","BG33_894","BGS_030","BG30_122","BG33_318","BG35_895","BG33_891",
] as const);
export function hasV173Rules(version:unknown):boolean{return version===S15_V173_ROSTER_VERSION||hasV174Rules(version);}
export function isV173RetiredMinion(id:unknown):boolean{return S15_V173_RETIRED_MINION_IDS.some(retired=>retired===id);}
