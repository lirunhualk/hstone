import {hasV240Rules} from "./s15-rotation-v240.ts";
/** Greater Copper Coil current fixed print, preserving historical growth law. */
export const S15_V239_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v239";
export const S15_GREATER_COPPER_COIL_ID="BG35_MagicItem_300t";
export const S15_GREATER_COPPER_COIL_TEXT="每当你磁力吸附一个随从时，使其获得+2/+2并提升此效果。";
export function hasV239Rules(version:unknown):boolean{return version===S15_V239_ROSTER_VERSION||hasV240Rules(version);}
export function greaterCopperCoilStats(version:unknown):{attack:number;health:number}{return {attack:hasV239Rules(version)?2:3,health:2};}
