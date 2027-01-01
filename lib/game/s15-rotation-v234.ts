import {hasV235Rules} from "./s15-rotation-v235.ts";
/** Official cost-only repeat-trigger trinket prices; earlier versions remain immutable. */
export const S15_V234_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v234";
export const S15_WISHBONE_ID="BG30_MagicItem_804";
export const S15_GHASTLY_STICKER_ID="BG32_MagicItem_367";
export function hasV234Rules(version:unknown):boolean{return version===S15_V234_ROSTER_VERSION||hasV235Rules(version);}
export function isRepeatTriggerTrinket(id:string):boolean{return id===S15_WISHBONE_ID||id===S15_GHASTLY_STICKER_ID;}
export function repeatTriggerPrice(id:string,version:unknown):number{return hasV234Rules(version)?id===S15_WISHBONE_ID?0:4:id===S15_WISHBONE_ID?2:3;}
