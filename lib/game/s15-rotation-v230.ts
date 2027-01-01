import {hasV231Rules} from "./s15-rotation-v231.ts";
/** Official Glowing Gauntlet and Splinter of Aurum current cost-only updates. */
export const S15_V230_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v230";
export const S15_GLOWING_GAUNTLET_ID="BG30_MagicItem_841";
export const S15_SPLINTER_AURUM_ID="BG32_MagicItem_350";
export function hasV230Rules(version:unknown):boolean{return version===S15_V230_ROSTER_VERSION||hasV231Rules(version);}
export function isTavernResourcePriceTrinket(id:string):boolean{return id===S15_GLOWING_GAUNTLET_ID||id===S15_SPLINTER_AURUM_ID;}
export function tavernResourcePrice(id:string,version:unknown):number{return hasV230Rules(version)?id===S15_GLOWING_GAUNTLET_ID?0:2:id===S15_GLOWING_GAUNTLET_ID?1:4;}
