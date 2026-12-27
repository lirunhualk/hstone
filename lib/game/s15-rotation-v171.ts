import {hasV172Rules,isV172TrinketAvailable} from "./s15-rotation-v172.ts";
/** Fixed client build 260747: remaining ordinary Elemental retirees,
 * including Elemental/Demon and Elemental/Mech dual-tribe prints.
 * Naga is deliberately retained until the new tribe transition is safe. */
export const S15_V171_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v171";
export const S15_V171_RETIRED_MINION_IDS = Object.freeze([
  "BG25_041", "BG31_859", "BG32_842", "BGS_116", "BG26_162",
] as const);
export const S15_V171_RETIRED_TRINKET_CARD_IDS = Object.freeze([
  "BG32_MagicItem_830", // Felemental Portrait
] as const);
export function hasV171Rules(version: unknown): boolean {
  return version === S15_V171_ROSTER_VERSION || hasV172Rules(version);
}
export function isV171RetiredMinion(id: unknown): boolean {
  return S15_V171_RETIRED_MINION_IDS.some(retired => retired === id);
}
export function isV171TrinketAvailable(version: unknown, cardId: unknown): boolean {
  return (!hasV171Rules(version) || !S15_V171_RETIRED_TRINKET_CARD_IDS.some(id => id === cardId)) && isV172TrinketAvailable(version,cardId);
}
