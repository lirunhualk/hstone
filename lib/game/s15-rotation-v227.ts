import {hasV228Rules} from "./s15-rotation-v228.ts";
/** Fixed bilingual 260747 prices; existing native combat behavior is unchanged. */
export const S15_V227_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v227";
export const S15_REINFORCED_SHIELD_ID="BG30_MagicItem_886";
export const S15_FAERIE_DRAGON_SCALE_ID="BG32_MagicItem_363";
export function hasV227Rules(version:unknown):boolean{return version===S15_V227_ROSTER_VERSION||hasV228Rules(version);}
export function isCombatShieldPriceTrinket(id:string):boolean{return id===S15_REINFORCED_SHIELD_ID||id===S15_FAERIE_DRAGON_SCALE_ID;}
export function combatShieldTrinketPrice(id:string,version:unknown):number{return hasV227Rules(version)?id===S15_REINFORCED_SHIELD_ID?1:4:3;}
