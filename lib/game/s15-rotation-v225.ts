import {hasV226Rules} from "./s15-rotation-v226.ts";
/** Fixed 260747 bilingual Lesser/Greater Great Boar Sticker prices. */
export const S15_V225_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v225";
export const S15_LESSER_BOAR_ID="BG30_MagicItem_988";
export const S15_GREATER_BOAR_ID="BG30_MagicItem_988t";
export function hasV225Rules(version:unknown):boolean{return version===S15_V225_ROSTER_VERSION||hasV226Rules(version);}
export function isBoarStickerPriceTrinket(id:string):boolean{return id===S15_LESSER_BOAR_ID||id===S15_GREATER_BOAR_ID;}
export function boarStickerPrice(id:string,version:unknown):number{return hasV225Rules(version)?0:id===S15_LESSER_BOAR_ID?1:2;}
