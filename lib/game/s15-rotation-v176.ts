import {hasV177Rules} from "./s15-rotation-v177.ts";
export const S15_V176_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v176";
export function hasV176Rules(version:unknown):boolean{return version===S15_V176_ROSTER_VERSION||hasV177Rules(version);}
