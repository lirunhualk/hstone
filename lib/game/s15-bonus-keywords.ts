import type { MinionInstance } from "./types.ts";

/** Season 15 random Bonus Keyword set; historical Stealth/Poisonous are not in this set. */
export const S15_RANDOM_BONUS_KEYWORDS = ["divineShield","reborn","resilient","taunt","venomous","windfury"] as const;

/** Count different keyword kinds among actual living friendly warband bodies. */
export function countS15DistinctBonusKeywords(board: readonly MinionInstance[]): number {
  return S15_RANDOM_BONUS_KEYWORDS.filter(keyword =>
    board.some(card => card.health > 0 && card[keyword] === true)).length;
}
