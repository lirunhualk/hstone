import {hasV227Rules} from "./s15-rotation-v227.ts";
/** Fixed 260747 bilingual Mech combat Trinket prices and Automaton timing text. */
export const S15_V226_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v226";
export const S15_AUTOMATON_PORTRAIT_ID="BG30_MagicItem_303";
export const S15_FRIDGE_MAGNET_ID="BG30_MagicItem_545";
export const S15_AUTOMATON_PORTRAIT_TEXT="每场战斗中，一旦你有空位，召唤一个星元自动机。";
export function hasV226Rules(version:unknown):boolean{return version===S15_V226_ROSTER_VERSION||hasV227Rules(version);}
export function isMechCombatPriceTrinket(id:string):boolean{return id===S15_AUTOMATON_PORTRAIT_ID||id===S15_FRIDGE_MAGNET_ID;}
export function mechCombatTrinketPrice(id:string,version:unknown):number{return hasV226Rules(version)?0:id===S15_AUTOMATON_PORTRAIT_ID?1:4;}
