import {hasV221Rules} from "./s15-rotation-v221.ts";
/** Fixed 260747 bilingual Undead Lesser Trinket prices (36.6.3). */
export const S15_V220_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v220";
export const S15_COMFY_COFFIN_ID="BG30_MagicItem_547";
export const S15_GREATER_COFFIN_ID="BG30_MagicItem_547t";
export const S15_ENIGMATIC_HEADSTONE_ID="BG32_MagicItem_276";
export function hasV220Rules(version:unknown):boolean{return version===S15_V220_ROSTER_VERSION||hasV221Rules(version);}
export function isUndeadAuraPriceTrinket(id:string):boolean{return id===S15_COMFY_COFFIN_ID||id===S15_ENIGMATIC_HEADSTONE_ID;}
export function undeadAuraTrinketPrice(id:string,version:unknown):number{return hasV220Rules(version)?0:id===S15_COMFY_COFFIN_ID?3:1;}
