import {hasV237Rules} from "./s15-rotation-v237.ts";
/** Fixed bilingual Lesser discovery-resource prices; earlier rules remain immutable. */
export const S15_V236_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v236";
export const S15_TICKATUS_STICKER_ID="BG30_MagicItem_707";
export const S15_TIMEWORN_CANDELABRA_ID="BG35_MagicItem_823";
export function hasV236Rules(version:unknown):boolean{return version===S15_V236_ROSTER_VERSION||hasV237Rules(version);}
export function isDiscoveryResourceTrinket(id:string):boolean{return id===S15_TICKATUS_STICKER_ID||id===S15_TIMEWORN_CANDELABRA_ID;}
export function discoveryResourcePrice(id:string,version:unknown):number{return hasV236Rules(version)?id===S15_TICKATUS_STICKER_ID?2:0:id===S15_TICKATUS_STICKER_ID?3:2;}
