import {hasV209Rules} from "./s15-rotation-v209.ts";
/** Official 37.0.2 and fixed bilingual 260747: both Booty Bay Brew trinkets. */
export const S15_V208_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v208";
export const S15_BREW_LESSER_ID="BG30_MagicItem_924";
export const S15_BREW_GREATER_ID="BG30_MagicItem_924t";
export function hasV208Rules(version:unknown):boolean{return version===S15_V208_ROSTER_VERSION||hasV209Rules(version);}
export function isBootyBayBrew(cardId:string):boolean{return cardId===S15_BREW_LESSER_ID||cardId===S15_BREW_GREATER_ID;}
export function bootyBayBrewRules(cardId:string,version:unknown):{cost:number;attack:number;health:number;targets:number}{
 if(cardId===S15_BREW_LESSER_ID)return hasV208Rules(version)?{cost:0,attack:3,health:3,targets:2}:{cost:1,attack:4,health:3,targets:1};
 return hasV208Rules(version)?{cost:1,attack:8,health:8,targets:2}:{cost:0,attack:6,health:7,targets:1};
}
