import {isV181TrinketAvailable} from "./s15-rotation-v181.ts";
import {hasV173Rules} from "./s15-rotation-v173.ts";
/** Fixed client 260747: remaining eight ordinary Mech retirees.
 * Both linked portraits were also explicitly removed in patch 37.2. */
export const S15_V172_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v172";
export const S15_V172_RETIRED_MINION_IDS=Object.freeze([
  "BG32_170","BG35_340","BG31_178","BG28_741","BG31_175","BG31_171","BG35_342","BG35_890",
] as const);
export const S15_V172_RETIRED_TRINKET_CARD_IDS=Object.freeze([
  "BG32_MagicItem_283", // Czarina Portrait
  "BG35_MagicItem_740", // Sky Golem Portrait
] as const);
export function hasV172Rules(version:unknown):boolean{return version===S15_V172_ROSTER_VERSION||hasV173Rules(version);}
export function isV172RetiredMinion(id:unknown):boolean{return S15_V172_RETIRED_MINION_IDS.some(retired=>retired===id);}
export function isV172TrinketAvailable(version:unknown,cardId:unknown):boolean{
  return (!hasV172Rules(version)||!S15_V172_RETIRED_TRINKET_CARD_IDS.some(id=>id===cardId))&&isV181TrinketAvailable(version,cardId);
}
