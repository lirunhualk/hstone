import {hasV200Rules} from "./s15-rotation-v200.ts";
/** Official 36.6.3 / fixed 260747: Shark Cannon. */
export const S15_V199_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v199";
export const S15_SHARK_CANNON_ID="BG32_MagicItem_232";
export function hasV199Rules(version:unknown):boolean{return version===S15_V199_ROSTER_VERSION||hasV200Rules(version);}
export function sharkCannonThreshold(version:unknown):number{return hasV199Rules(version)?7:10;}
/** Counter encoding remains improvements*10 + pending actual Gold. */
export function isV199SharkCannonCounter(counter:unknown):boolean{
 return typeof counter==="number"&&Number.isSafeInteger(counter)&&counter>=0&&counter%10<7;
}
