import {hasV243Rules,isV243TrinketAvailable} from "./s15-rotation-v243.ts";
/** Official 37.2 retired two ordinary Tier 5 minions. Their historical
 * prints, actual effects and zero-stock generation stay registered. */
export const S15_V242_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v242";
export const S15_V242_RETIRED_MINION_IDS=["BG32_111","BG35_123"] as const;
export function hasV242Rules(version:unknown):boolean{return version===S15_V242_ROSTER_VERSION||hasV243Rules(version);}
export function isV242RetiredMinion(id:unknown):boolean{return S15_V242_RETIRED_MINION_IDS.some(x=>x===id);}
export function isV242TrinketAvailable(version:unknown,cardId:unknown):boolean{return isV243TrinketAvailable(version,cardId);}
