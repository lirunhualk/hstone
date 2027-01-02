import {isV248TrinketAvailable} from "./s15-rotation-v248.ts";
import {hasV247Rules} from "./s15-rotation-v247.ts";
/** Official 37.2 removed Greater Butcher's Sickle from the trinket pool.
 * Keep its registered definition and all previously legal saved rules. */
export const S15_V246_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v246";
export const S15_V246_RETIRED_TRINKET_CARD_ID="BG30_MagicItem_406";
export function hasV246Rules(version:unknown):boolean{return version===S15_V246_ROSTER_VERSION||hasV247Rules(version);}
export function isV246TrinketAvailable(version:unknown,cardId:unknown):boolean{return (!hasV246Rules(version)||cardId!==S15_V246_RETIRED_TRINKET_CARD_ID)&&isV248TrinketAvailable(version,cardId);}
