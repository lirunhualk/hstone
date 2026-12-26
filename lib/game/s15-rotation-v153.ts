import { hasV154Rules } from "./s15-rotation-v154.ts";
/** Combat self-damage uses the actual living warband and net hero event
 * rather than reusing the recruit snapshot. Same ordinary v152 pool. */
export const S15_V153_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v153";
export function hasV153Rules(version:unknown):boolean{return version===S15_V153_ROSTER_VERSION||hasV154Rules(version);}
