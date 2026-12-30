import {hasV194Rules} from "./s15-rotation-v194.ts";
/** Fixed 260747: five former ordinary Tavern spells retired from shop and
 * random/discover pools. Explicit named generation and legacy registry stay. */
export const S15_V193_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v193";
export const S15_V193_RETIRED_TAVERN_SPELL_IDS=Object.freeze([
  "tavern-spell-fleeting-vigor","tavern-spell-stacked-avalanche","tavern-spell-back-to-back",
  "tavern-spell-blazing-inferno","tavern-spell-knockoff-wisdomball",
] as const);
export function hasV193Rules(version:unknown):boolean{return version===S15_V193_ROSTER_VERSION||hasV194Rules(version);}
export function isV193RetiredTavernSpell(id:unknown):boolean{return S15_V193_RETIRED_TAVERN_SPELL_IDS.some(retired=>retired===id);}
