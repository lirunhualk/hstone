import {hasV161Rules} from "./s15-rotation-v161.ts";

/** Fixed build 260747, official 36.6.3 and 37.2 ordinary-pool removals.
 * Historical definitions remain available to existing games and the registry. */
export const S15_V160_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v160";
export const S15_V160_RETIRED_MINION_IDS = Object.freeze([
  "BG32_841", // Sand Swirler
  "BG33_323", // Dustbone Devastator
  "BG31_824", // Dual-Wield Corsair
  "BG32_846", // Unleashed Mana Surge
  "BG33_155", // Devout Hellcaller
  "BG34_684", // Trench Fighter
] as const);
export function hasV160Rules(version: unknown): boolean {
  return version === S15_V160_ROSTER_VERSION || hasV161Rules(version);
}
export function isV160RetiredMinion(id: unknown): boolean {
  return S15_V160_RETIRED_MINION_IDS.some(retired => retired === id);
}
