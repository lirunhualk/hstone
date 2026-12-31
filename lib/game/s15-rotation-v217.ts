import {hasV218Rules} from "./s15-rotation-v218.ts";
/** Fixed 260747 bilingual / official 37.0.2 recruit economy Trinkets. */
export const S15_V217_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v217";
export const S15_BOB_BLEHEAD_ID="BG30_MagicItem_998";
export const S15_MUSIC_BOX_ID="BG30_MagicItem_430";
export const S15_REFLECTIVE_PENDANT_ID="BG30_MagicItem_706";
export function hasV217Rules(version:unknown):boolean{return version===S15_V217_ROSTER_VERSION||hasV218Rules(version);}
export function isRecruitEconomyTrinket(id:string):boolean{return id===S15_BOB_BLEHEAD_ID||id===S15_MUSIC_BOX_ID||id===S15_REFLECTIVE_PENDANT_ID;}
export function recruitEconomyPrice(id:string,version:unknown):number{return id===S15_REFLECTIVE_PENDANT_ID?hasV217Rules(version)?5:6:id===S15_MUSIC_BOX_ID?hasV217Rules(version)?0:1:0;}
export function bobBleheadGold(version:unknown):number{return hasV217Rules(version)?3:2;}
