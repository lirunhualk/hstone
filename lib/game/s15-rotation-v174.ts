import {hasV175Rules} from "./s15-rotation-v175.ts";
/** Local Frostlamp neutral balance release; official card pool unchanged. */
export const S15_V174_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v174";
export function hasV174Rules(version:unknown):boolean{return version===S15_V174_ROSTER_VERSION||hasV175Rules(version);}
