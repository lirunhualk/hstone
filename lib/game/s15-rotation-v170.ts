import {hasV171Rules,isV171TrinketAvailable} from "./s15-rotation-v171.ts";
/** Fixed client 260747: remaining ordinary-pool Beast retirees, including
 * the two Beast dual-tribe prints. Old version registries are untouched. */
export const S15_V170_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v170";
export const S15_V170_RETIRED_MINION_IDS = Object.freeze([
  "BG27_004", // Surf n' Surf (Naga/Beast)
  "BG34_781", // Felhorn (Demon/Beast)
  "BG34_312", // Hardy Orca
  "BG26_801", // Rylak Metalhead
  "BG29_807", // Trigore the Lasher
  "BG34_523", // Hunting Tiger Shark
  "BG35_601", // Wyvern Outrider
  "BG29_806", // Iridescent Skyblazer
  "BG29_808", // Spiked Savior
  "BG31_809", // Turquoise Skitterer
  "BG32_204", // Silky Shimmermoth
  "BG34_321", // Rabid Panther
] as const);
export function hasV170Rules(version: unknown): boolean {
  return version === S15_V170_ROSTER_VERSION || hasV171Rules(version);
}
export function isV170RetiredMinion(id: unknown): boolean {
  return S15_V170_RETIRED_MINION_IDS.some(retired=>retired===id);
}
/** The inherited mixed-pool portrait directly grants retired Rylak, so only
 * new v170 games exclude that coupled source; older games retain it. */
export const S15_V170_RETIRED_TRINKET_CARD_ID = "BG35_MagicItem_834";
export function isV170TrinketAvailable(version: unknown, cardId: unknown): boolean {
  return (!hasV170Rules(version) || cardId!==S15_V170_RETIRED_TRINKET_CARD_ID) && isV171TrinketAvailable(version,cardId);
}
