import {isV246TrinketAvailable} from "./s15-rotation-v246.ts";
import {hasV245Rules} from "./s15-rotation-v245.ts";
/** Official 37.2 removed both Beetle Band trinket tiers; prior saved rules remain registered. */
export const S15_V244_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v244";
export const S15_V244_RETIRED_TRINKET_CARD_IDS=["BG32_MagicItem_860","BG32_MagicItem_860t"] as const;
export function hasV244Rules(version:unknown):boolean{return version===S15_V244_ROSTER_VERSION||hasV245Rules(version);}
export function isV244TrinketAvailable(version:unknown,cardId:unknown):boolean{return (!hasV244Rules(version)||!S15_V244_RETIRED_TRINKET_CARD_IDS.some(id=>id===cardId))&&isV246TrinketAvailable(version,cardId);}
