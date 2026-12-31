import {hasV219Rules} from "./s15-rotation-v219.ts";
import type {MinionDefinition} from "./types.ts";
/** Fixed 260747 bilingual, 36.2 card update and 36.2.2 Tier 4. */
export const S15_V218_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v218";
export function hasV218Rules(version:unknown):boolean{return version===S15_V218_ROSTER_VERSION||hasV219Rules(version);}
export const S15_ABYSSAL_BRUISER_OLD_ID="BG35_921";
export const S15_ABYSSAL_BRUISER_ID="s15-BG35_921";
export const S15_V218_ABYSSAL_BRUISER:MinionDefinition=Object.freeze({
 id:S15_ABYSSAL_BRUISER_ID,cardId:"BG35_921",goldenCardId:"BG35_921_G",
 name:"深渊打手",tier:4,tribe:"naga",tribes:["naga"],attack:2,health:1,divineShield:true,
 description:"圣盾。在本局对战中，你每施放一个酒馆法术，便拥有+2/+1。",
 goldenDescription:"圣盾。在本局对战中，你每施放一个酒馆法术，便拥有+4/+2。",
 printedMechanics:["AURA","DIVINE_SHIELD"],tavernSpellHistoryBuff:{attack:2,health:1},
 effectSupport:"complete",collectible:true,
} satisfies MinionDefinition);
