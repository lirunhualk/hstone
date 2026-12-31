import {hasV223Rules} from "./s15-rotation-v223.ts";
/** Fixed 260747 bilingual generated-resource Lesser Trinket prices. */
export const S15_V222_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v222";
export const S15_SELLEMENTAL_PORTRAIT_ID="BG32_MagicItem_831";
export const S15_EXPLORER_TELESCOPE_ID="BG32_MagicItem_858";
export function hasV222Rules(version:unknown):boolean{return version===S15_V222_ROSTER_VERSION||hasV223Rules(version);}
export function isGeneratedResourcePriceTrinket(id:string):boolean{return id===S15_SELLEMENTAL_PORTRAIT_ID||id===S15_EXPLORER_TELESCOPE_ID;}
export function generatedResourceTrinketPrice(id:string,version:unknown):number{return id===S15_SELLEMENTAL_PORTRAIT_ID?(hasV222Rules(version)?3:5):(hasV222Rules(version)?0:1);}
