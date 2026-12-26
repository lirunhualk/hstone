import type { MinionInstance } from "./types.ts";

/** Season 15 random Bonus Keyword set; historical Stealth/Poisonous are not in this set. */
export const S15_RANDOM_BONUS_KEYWORDS = ["divineShield","reborn","resilient","taunt","venomous","windfury"] as const;

export type S15BonusKeyword = typeof S15_RANDOM_BONUS_KEYWORDS[number];

/** Fresh grant is a false/absent -> true transition, not acquiring the
 * printed keyword on a newly created body or promoting a temporary copy. */
export function setS15BonusKeywordPresent(target: MinionInstance, keyword: S15BonusKeyword): boolean {
  const fresh = target[keyword] !== true;
  target[keyword] = true;
  return fresh;
}

export function isS15BonusKeyword(keyword: string): keyword is S15BonusKeyword {
  return (S15_RANDOM_BONUS_KEYWORDS as readonly string[]).includes(keyword);
}

export function s15BonusKeywordIsTemporary(target: MinionInstance, keyword: S15BonusKeyword): boolean {
  switch (keyword) {
    case "taunt": return target.temporaryTaunt === true;
    case "divineShield": return target.temporaryDivineShield === true;
    case "reborn": return target.temporaryReborn === true;
    case "windfury": return target.temporaryWindfury === true;
    case "venomous": return target.temporaryVenomous === true;
    case "resilient": return target.temporaryResilient === true;
  }
}

/** Count different keyword kinds among actual living friendly warband bodies. */
export function countS15DistinctBonusKeywords(board: readonly MinionInstance[]): number {
  return S15_RANDOM_BONUS_KEYWORDS.filter(keyword =>
    board.some(card => card.health > 0 && card[keyword] === true)).length;
}
