/** Official 36.4.2 retired the Lesser Copper Coil. Keep the historical print
 * and its existing acquisition/alias behavior in every old roster version. */
export const S15_V240_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v240";
export const S15_V240_RETIRED_TRINKET_CARD_ID="BG35_MagicItem_300";
export function hasV240Rules(version:unknown):boolean{return version===S15_V240_ROSTER_VERSION;}
export function isV240TrinketAvailable(version:unknown,cardId:unknown):boolean{return !hasV240Rules(version)||cardId!==S15_V240_RETIRED_TRINKET_CARD_ID;}
