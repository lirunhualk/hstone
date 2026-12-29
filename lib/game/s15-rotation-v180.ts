import {hasV181Rules} from "./s15-rotation-v181.ts";
/** Official 36.6.3 and fixed client 260747: Gem Confiscation plays three Blood Gems. */
export const S15_V180_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v180";
export const S15_V180_GEM_CONFISCATION_ID="s15-BG28_698-v180";
export const S15_V180_GEM_CONFISCATION_OLD_ID="tavern-spell-gem-confiscation";
export function hasV180Rules(version:unknown):boolean{return version===S15_V180_ROSTER_VERSION||hasV181Rules(version);}
export function isV180GemConfiscationPrint(id:string):boolean{return id===S15_V180_GEM_CONFISCATION_ID||id===S15_V180_GEM_CONFISCATION_OLD_ID;}
