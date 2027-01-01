import {hasV242Rules,isV242TrinketAvailable} from "./s15-rotation-v242.ts";
/** Official 37.2 removed Eternal Knight and Eternal Portrait.
 * Only ordinary Knight inventory and the registered Lesser selection are
 * retired. The original print and explicit zero-stock generation stay valid.
 */
export const S15_V241_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v241";
export const S15_V241_RETIRED_MINION_ID="BG25_008";
export const S15_V241_RETIRED_TRINKET_CARD_ID="BG30_MagicItem_301";
export function hasV241Rules(version:unknown):boolean{return version===S15_V241_ROSTER_VERSION||hasV242Rules(version);}
export function isV241RetiredMinion(id:unknown):boolean{return id===S15_V241_RETIRED_MINION_ID;}
export function isV241TrinketAvailable(version:unknown,cardId:unknown):boolean{return (!hasV241Rules(version)||cardId!==S15_V241_RETIRED_TRINKET_CARD_ID)&&isV242TrinketAvailable(version,cardId);}
