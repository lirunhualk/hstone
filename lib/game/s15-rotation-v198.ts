import {hasV199Rules} from "./s15-rotation-v199.ts";
/** Fixed 260747 and official 37.0.2: Miniature Ship. */
export const S15_V198_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v198";
export const S15_MINIATURE_SHIP_ID="BG35_MagicItem_710";
export function hasV198Rules(version:unknown):boolean{return version===S15_V198_ROSTER_VERSION||hasV199Rules(version);}
export function miniatureShipCost(version:unknown):number{return hasV198Rules(version)?1:3;}
export function miniatureShipAmount(version:unknown):number{return hasV198Rules(version)?4:2;}
