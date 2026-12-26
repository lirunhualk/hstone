import { hasV152Rules } from "./s15-rotation-v152.ts";

/** Confirmed absent from the fixed 37.2.2 ordinary minion pool.
 * Keep the historical registry and historical matches intact. */
export const S15_V151_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v151";
export const S15_V151_RETIRED_MINION_IDS = Object.freeze([
  "BG32_324", // Drustfallen Butcher: 37.2 removed minions
  "BG34_683", // Briarback Drummer: 36.6.3 removed minions
  "BG34_682", // Razorfen Flapper: absent IS_BACON_POOL_MINION in fixed 260747
] as const);
export function hasV151Rules(version: unknown): boolean {
  return version === S15_V151_ROSTER_VERSION || hasV152Rules(version);
}
export function isV151RetiredMinion(id:unknown):boolean {
  return S15_V151_RETIRED_MINION_IDS.some(retired=>retired===id);
}
