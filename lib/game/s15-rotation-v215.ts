import {hasV216Rules} from "./s15-rotation-v216.ts";
/** Fixed 260747 / official 36.6.3 magnetic economy Trinket prices. */
export const S15_V215_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v215";
export const S15_ELECTRODE_ID="BG35_MagicItem_743";
export const S15_ACCORD_PORTRAIT_ID="BG35_MagicItem_742";
export const S15_SCRAPER_STICKER_ID="BG35_MagicItem_301";
export function hasV215Rules(version:unknown):boolean{return version===S15_V215_ROSTER_VERSION||hasV216Rules(version);}
export function isMagneticEconomyTrinket(id:string):boolean{return id===S15_ELECTRODE_ID||id===S15_ACCORD_PORTRAIT_ID||id===S15_SCRAPER_STICKER_ID;}
export function magneticEconomyPrice(id:string,version:unknown):number{return hasV215Rules(version)?id===S15_ACCORD_PORTRAIT_ID?3:1:id===S15_SCRAPER_STICKER_ID?4:5;}
