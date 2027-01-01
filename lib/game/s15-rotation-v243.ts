import {hasV244Rules,isV244TrinketAvailable} from "./s15-rotation-v244.ts";
/** Official 37.2 removed the Lesser Spell-powered Wrench. Historical
 * definition and existing local effects remain registered. */
export const S15_V243_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v243";
export const S15_V243_RETIRED_TRINKET_CARD_ID="BG32_MagicItem_170";
export function hasV243Rules(version:unknown):boolean{return version===S15_V243_ROSTER_VERSION||hasV244Rules(version);}
export function isV243TrinketAvailable(version:unknown,cardId:unknown):boolean{return (!hasV243Rules(version)||cardId!==S15_V243_RETIRED_TRINKET_CARD_ID)&&isV244TrinketAvailable(version,cardId);}
