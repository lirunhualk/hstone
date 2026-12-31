import {hasV212Rules} from "./s15-rotation-v212.ts";
/** Official 36.4.2 and fixed bilingual 260747: spell thresholds. */
export const S15_V211_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v211";
export const S15_BUBBLE_CROWN_ID="BG35_MagicItem_920";
export const S15_ARCHAIC_SCROLL_ID="BG32_MagicItem_930";
export function hasV211Rules(version:unknown):boolean{return version===S15_V211_ROSTER_VERSION||hasV212Rules(version);}
export function isSpellThresholdTrinket(cardId:string):boolean{return cardId===S15_BUBBLE_CROWN_ID||cardId===S15_ARCHAIC_SCROLL_ID;}
export function spellThresholdTrinketRules(cardId:string,version:unknown):{cost:number;threshold:number;once:boolean}{
 return cardId===S15_BUBBLE_CROWN_ID?{cost:0,threshold:hasV211Rules(version)?14:12,once:true}:{cost:3,threshold:hasV211Rules(version)?8:7,once:false};
}
