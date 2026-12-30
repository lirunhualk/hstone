import {hasV207Rules} from "./s15-rotation-v207.ts";
/** Official 37.0.2 and fixed bilingual 260747: Mama Bear Sticker. */
export const S15_V206_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v206";
export const S15_MAMA_BEAR_STICKER_ID="BG35_MagicItem_871";
export function hasV206Rules(version:unknown):boolean{return version===S15_V206_ROSTER_VERSION||hasV207Rules(version);}
export function mamaBearStickerAmount(version:unknown):number{return hasV206Rules(version)?7:5;}
