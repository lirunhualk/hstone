import {hasV229Rules} from "./s15-rotation-v229.ts";
/** Fixed bilingual 260747 Greater late resource prices; native effects unchanged. */
export const S15_V228_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v228";
export const S15_SINSTONE_ID="BG30_MagicItem_801";
export const S15_PAGLE_ROD_ID="BG30_MagicItem_993";
export function hasV228Rules(version:unknown):boolean{return version===S15_V228_ROSTER_VERSION||hasV229Rules(version);}
export function isLateResourcePriceTrinket(id:string):boolean{return id===S15_SINSTONE_ID||id===S15_PAGLE_ROD_ID;}
export function lateResourceTrinketPrice(id:string,version:unknown):number{return hasV228Rules(version)?id===S15_SINSTONE_ID?1:3:id===S15_SINSTONE_ID?3:4;}
