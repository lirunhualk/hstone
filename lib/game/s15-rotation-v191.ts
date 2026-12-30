import {hasV192Rules} from "./s15-rotation-v192.ts";
/** Fixed 260747: ordinary Mrrglton family stock retired. The two
 * parents remain explicit generated identities, including Sticker and
 * Wisdomball copies of already-owned generated parents. */
export const S15_V191_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v191";
export const S15_V191_RETIRED_MINION_IDS=Object.freeze(["BG35_140","BG35_141","BG35_142"] as const);
export const S15_V191_GENERATED_PARENT_IDS=Object.freeze(["BG35_140","BG35_141"] as const);
export function hasV191Rules(version:unknown):boolean{return version===S15_V191_ROSTER_VERSION||hasV192Rules(version);}
export function isV191RetiredMinion(id:unknown):boolean{return S15_V191_RETIRED_MINION_IDS.some(retired=>id===retired);}
export function isV191GeneratedParent(id:unknown):boolean{return S15_V191_GENERATED_PARENT_IDS.some(parent=>id===parent);}
