import {hasV179Rules} from "./s15-rotation-v179.ts";
/** Fixed client 260747: four historical ordinary Dragon identities leave new shops.
 * The Twilight summon chain, all original definitions and historical saves remain available. */
export const S15_V178_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v178";
export const S15_V178_RETIRED_MINION_IDS=Object.freeze([
  "BG34_630","BG29_816","BG21_014","BG34_731",
] as const);
export function hasV178Rules(version:unknown):boolean{return version===S15_V178_ROSTER_VERSION||hasV179Rules(version);}
export function isV178RetiredMinion(id:unknown):boolean{return S15_V178_RETIRED_MINION_IDS.some(retired=>retired===id);}
