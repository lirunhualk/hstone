import {hasV204Rules} from "./s15-rotation-v204.ts";
/** Official 36.4.2 and fixed bilingual 260747: both Nomi Sticker tiers. */
export const S15_V203_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v203";
export const S15_NOMI_LESSER_ID="BG30_MagicItem_544";
export const S15_NOMI_GREATER_ID="BG30_MagicItem_544t";
export function hasV203Rules(version:unknown):boolean{return version===S15_V203_ROSTER_VERSION||hasV204Rules(version);}
export function isNomiSticker(cardId:string):boolean{return cardId===S15_NOMI_LESSER_ID||cardId===S15_NOMI_GREATER_ID;}
export function nomiStickerCost(cardId:string,version:unknown):number{return cardId===S15_NOMI_LESSER_ID?(hasV203Rules(version)?0:1):(hasV203Rules(version)?1:4);}
export function nomiStickerBuff(cardId:string,version:unknown):{attack:number;health:number}{return cardId===S15_NOMI_LESSER_ID?{attack:hasV203Rules(version)?3:2,health:2}:{attack:5,health:5};}
