import {hasV198Rules} from "./s15-rotation-v198.ts";
/** Fixed client 260747: lower prices for two existing typeless Trinkets. */
export const S15_V197_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v197";
export const S15_NEUTRAL_ANVIL_ID="BG30_MagicItem_403";
export const S15_NEUTRAL_EYE_ID="BG30_MagicItem_981";
export function hasV197Rules(version:unknown):boolean{return version===S15_V197_ROSTER_VERSION||hasV198Rules(version);}
export function neutralTrinketVersionedCost(cardId:string,version:unknown):number|undefined{
 if(!hasV197Rules(version))return undefined;
 if(cardId===S15_NEUTRAL_ANVIL_ID)return 1;
 if(cardId===S15_NEUTRAL_EYE_ID)return 2;
 return undefined;
}
