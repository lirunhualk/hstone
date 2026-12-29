import {hasV180Rules} from "./s15-rotation-v180.ts";
/** Current fixed 260747 prints; older match values never migrate. */
export const S15_V179_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v179";
export const S15_V179_EASTERLY_WINDS_ID="s15-BG34_444-v179";
export const S15_V179_WAVE_OF_GOLD_ID="s15-BG34_990-v179";
export const S15_V179_EASTERLY_WINDS_OLD_ID="tavern-spell-ride-the-wind";
export const S15_V179_WAVE_OF_GOLD_OLD_ID="tavern-spell-wave-of-gold";
export function hasV179Rules(version:unknown):boolean{return version===S15_V179_ROSTER_VERSION||hasV180Rules(version);}
export function isV179UpdatedSpell(id:string):boolean{return id===S15_V179_EASTERLY_WINDS_ID||id===S15_V179_WAVE_OF_GOLD_ID||id===S15_V179_EASTERLY_WINDS_OLD_ID||id===S15_V179_WAVE_OF_GOLD_OLD_ID;}
