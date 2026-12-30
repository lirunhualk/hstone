import {hasV211Rules} from "./s15-rotation-v211.ts";
/** Fixed bilingual 260747: Lucky Tabby and Stormcoil Sticker. */
export const S15_V210_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v210";
export const S15_LUCKY_TABBY_ID="BG30_MagicItem_931";
export const S15_STORMCOIL_STICKER_ID="BG35_MagicItem_302";
export function hasV210Rules(version:unknown):boolean{return version===S15_V210_ROSTER_VERSION||hasV211Rules(version);}
export function isDeathRewardTrinket(cardId:string):boolean{return cardId===S15_LUCKY_TABBY_ID||cardId===S15_STORMCOIL_STICKER_ID;}
export function deathRewardTrinketRules(cardId:string,version:unknown):{cost:number;threshold:number;tribe:"beast"|"mech"}{
 if(cardId===S15_LUCKY_TABBY_ID)return {cost:hasV210Rules(version)?0:1,threshold:hasV210Rules(version)?6:7,tribe:"beast"};
 return {cost:0,threshold:hasV210Rules(version)?5:8,tribe:"mech"};
}
