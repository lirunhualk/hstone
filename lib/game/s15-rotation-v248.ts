import {hasV249Rules} from "./s15-rotation-v249.ts";
/** Official 36.4.2 Lesser Blessing Portrait and 37.0.2 Greater
 * Quilligraphy Set retirement. Historical definitions and effects stay intact. */
export const S15_V248_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v248";
export const S15_V248_RETIRED_TRINKET_CARD_IDS=Object.freeze(["BG32_MagicItem_894","BG30_MagicItem_410t2"] as const);
export function hasV248Rules(version:unknown):boolean{return version===S15_V248_ROSTER_VERSION||hasV249Rules(version);}
export function isV248TrinketAvailable(version:unknown,cardId:unknown):boolean{return !hasV248Rules(version)||!S15_V248_RETIRED_TRINKET_CARD_IDS.some(id=>id===cardId);}
