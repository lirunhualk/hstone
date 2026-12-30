import {hasV210Rules} from "./s15-rotation-v210.ts";
/** 37.0.2 and fixed bilingual 260747: Portable Factory. */
export const S15_V209_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v209";
export const S15_FACTORY_LESSER_ID="BG32_MagicItem_361";
export const S15_FACTORY_GREATER_ID="BG32_MagicItem_361t";
export function hasV209Rules(version:unknown):boolean{return version===S15_V209_ROSTER_VERSION||hasV210Rules(version);}
export function isPortableFactory(cardId:string):boolean{return cardId===S15_FACTORY_LESSER_ID||cardId===S15_FACTORY_GREATER_ID;}
export function portableFactoryRules(cardId:string,version:unknown):{cost:number;tier:4|5|6}{
 if(cardId===S15_FACTORY_LESSER_ID)return {cost:hasV209Rules(version)?5:6,tier:4};
 return {cost:hasV209Rules(version)?1:0,tier:hasV209Rules(version)?6:5};
}
