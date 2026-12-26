import { hasV156Rules } from "./s15-rotation-v156.ts";
/** Terminate cross-season reentrant Bloodbound Earrings reward cycles.
 * Ordinary card and spell pools are identical to v154. The narrow
 * termination invariant is also honored when loading an older save. */
export const S15_V155_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v155";
export function hasV155Rules(version:unknown):boolean{return version===S15_V155_ROSTER_VERSION || hasV156Rules(version);}
