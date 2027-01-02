import {hasV250Rules} from "./s15-rotation-v250.ts";
/** Official 36.4.2 Minion Bait and 36.2.2 Fang Anklet costs; local effects and older saves unchanged. */
export const S15_V249_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v249";
export const S15_BAIT_ID="BG30_MagicItem_973";
export const S15_ANKLET_ID="BG35_MagicItem_701";
export function hasV249Rules(version:unknown):boolean{return version===S15_V249_ROSTER_VERSION||hasV250Rules(version);}
export function isBaitAnkletPrice(id:string):boolean{return id===S15_BAIT_ID||id===S15_ANKLET_ID;}
export function baitAnkletPrice(id:string):number{return id===S15_BAIT_ID?0:3;}
