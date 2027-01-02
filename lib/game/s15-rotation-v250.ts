import {hasV251Rules} from "./s15-rotation-v251.ts";
/** Official 37.0.2 All-Purpose Kibble fee and printed base only. Existing local +2 growth remains. */
export const S15_V250_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v250";
export const S15_KIBBLE_ID="BG32_MagicItem_200";
export const S15_KIBBLE_TEXT="每当一只友方野兽攻击时，使其获得+4攻击力并永久提升此效果。";
export function hasV250Rules(version:unknown):boolean{return version===S15_V250_ROSTER_VERSION||hasV251Rules(version);}
export function kibbleBaseAttack(version:unknown):number{return hasV250Rules(version)?4:2;}
