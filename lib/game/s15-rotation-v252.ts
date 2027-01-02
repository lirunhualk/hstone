import {hasV253Rules} from "./s15-rotation-v253.ts";
/** Official 37.0.2 Yogg Pastry and Boom's Monster Portrait fees only. Existing local effects and old saves unchanged. */
export const S15_V252_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v252";
export const S15_YOGG_PASTRY_ID="BG30_MagicItem_994";
export const S15_BOOM_PORTRAIT_ID="BG32_MagicItem_172";
export function hasV252Rules(version:unknown):boolean{return version===S15_V252_ROSTER_VERSION||hasV253Rules(version);}
export function isPastryMonsterPrice(id:string):boolean{return id===S15_YOGG_PASTRY_ID||id===S15_BOOM_PORTRAIT_ID;}
export function pastryMonsterPrice(id:string):number{return id===S15_YOGG_PASTRY_ID?3:4;}
