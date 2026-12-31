import {hasV213Rules} from "./s15-rotation-v213.ts";
/** Fixed 260747 bilingual economy Trinkets. */
export const S15_V212_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v212";
export const S15_COIN_PURSE_ID="BG35_MagicItem_814";
export const S15_MYSTERIOUS_ORB_ID="BG35_MagicItem_818";
export function hasV212Rules(version:unknown):boolean{return version===S15_V212_ROSTER_VERSION||hasV213Rules(version);}
export function isEconomyTrinket(id:string):boolean{return id===S15_COIN_PURSE_ID||id===S15_MYSTERIOUS_ORB_ID;}
export function economyTrinketGold(id:string,version:unknown):number{return (id===S15_COIN_PURSE_ID?12:8)+(hasV212Rules(version)?2:0);}
