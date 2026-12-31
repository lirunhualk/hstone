import {hasV224Rules} from "./s15-rotation-v224.ts";
/** Fixed 260747 bilingual Health purchase Lesser Trinket prices. */
export const S15_V223_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v223";
export const S15_PILGRIMP_ID="BG32_MagicItem_821";
export const S15_BAZAAR_ID="BG32_MagicItem_822";
export function hasV223Rules(version:unknown):boolean{return version===S15_V223_ROSTER_VERSION||hasV224Rules(version);}
export function isHealthPurchasePriceTrinket(id:string):boolean{return id===S15_PILGRIMP_ID||id===S15_BAZAAR_ID;}
export function healthPurchaseTrinketPrice(id:string,version:unknown):number{return id===S15_PILGRIMP_ID?(hasV223Rules(version)?3:2):(hasV223Rules(version)?2:0);}
