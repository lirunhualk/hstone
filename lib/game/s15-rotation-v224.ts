import {hasV225Rules} from "./s15-rotation-v225.ts";
/** Fixed 260747 bilingual Lesser/Greater Lorewalker Scroll prices. */
export const S15_V224_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v224";
export const S15_LESSER_SCROLL_ID="BG30_MagicItem_422";
export const S15_GREATER_SCROLL_ID="BG30_MagicItem_422t";
export function hasV224Rules(version:unknown):boolean{return version===S15_V224_ROSTER_VERSION||hasV225Rules(version);}
export function isLorewalkerPriceTrinket(id:string):boolean{return id===S15_LESSER_SCROLL_ID||id===S15_GREATER_SCROLL_ID;}
export function lorewalkerTrinketPrice(version:unknown):number{return hasV224Rules(version)?2:0;}
