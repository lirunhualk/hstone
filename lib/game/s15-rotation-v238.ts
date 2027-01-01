import {hasV239Rules} from "./s15-rotation-v239.ts";
/** Fixed Greater Murloc growth trinket rules; historic versions remain unchanged. */
export const S15_V238_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v238";
export const S15_MURKY_STICKER_ID="BG35_MagicItem_753";
export const S15_DRAMALOC_STICKER_ID="BG35_MagicItem_754";
export const S15_MURKY_STICKER_TEXT="在每个回合结束时，使你最左边的两个随从获得+1/+2。（在本局对战中你每触发一个战吼都会提升！）";
export function hasV238Rules(version:unknown):boolean{return version===S15_V238_ROSTER_VERSION||hasV239Rules(version);}
export function isMurlocGrowthTrinket(id:string):boolean{return id===S15_MURKY_STICKER_ID||id===S15_DRAMALOC_STICKER_ID;}
export function murlocGrowthPrice(id:string,version:unknown):number{return hasV238Rules(version)?id===S15_MURKY_STICKER_ID?0:6:id===S15_MURKY_STICKER_ID?2:5;}
export function murkyGrowthStats(version:unknown,battlecries:number):{attack:number;health:number}{return {attack:1+battlecries,health:(hasV238Rules(version)?2:1)+battlecries};}
