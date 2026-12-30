import {hasV196Rules} from "./s15-rotation-v196.ts";
/** Official 36.2, confirmed fixed 260747 EN/ZH: Reliquary Research. */
export const S15_V195_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v195";
export const TAE_THELAN_POWER="hero-power-reliquary-research";
export function hasV195Rules(version:unknown):boolean{return version===S15_V195_ROSTER_VERSION||hasV196Rules(version);}
// The native quote and projected minion value share the same player-only
// cost function. Persist the new-version invariant only for this power;
// old versions retain the exact original counter shape and 4-cycle quote.
export function taethelanPurchaseInterval(counters:Readonly<Record<string,number>>):number{
  return counters.taethelanInterval===3?3:4;
}
