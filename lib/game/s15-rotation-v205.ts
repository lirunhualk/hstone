import {hasV206Rules} from "./s15-rotation-v206.ts";
/** Official 37.0.2 Nerglish Phrasebook text and fixed bilingual 260747 costs. */
export const S15_V205_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v205";
export const S15_PHRASEBOOK_LESSER_ID="BG30_MagicItem_914";
export const S15_PHRASEBOOK_GREATER_ID="BG30_MagicItem_914t";
export function hasV205Rules(version:unknown):boolean{return version===S15_V205_ROSTER_VERSION||hasV206Rules(version);}
export function isPhrasebook(cardId:string):boolean{return cardId===S15_PHRASEBOOK_LESSER_ID||cardId===S15_PHRASEBOOK_GREATER_ID;}
export function phrasebookCost(cardId:string,version:unknown):number{return cardId===S15_PHRASEBOOK_GREATER_ID&&hasV205Rules(version)?0:1;}
export function phrasebookAmount(cardId:string,version:unknown):number{return cardId===S15_PHRASEBOOK_LESSER_ID?(hasV205Rules(version)?5:3):(hasV205Rules(version)?10:6);}
