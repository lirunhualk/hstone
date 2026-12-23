import type { MinionDefinition } from "./types.ts";

/**
 * Completed individual rules for future official 37.2.2 Season 15.
 * Registered under version-specific identities for isolated regression
 * fixtures only. Nothing here belongs to the live Frostlamp/legacy pools.
 * Do not flip collectible until a separately tested official ruleset exists.
 */
export const S15_STAGED_MINION_DEFINITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: "s15-BG37_005",
    cardId: "BG37_005",
    goldenCardId: "BG37_005_G",
    name: "强韧地狱犬",
    tier: 2,
    tribe: "demon",
    tribes: ["demon"],
    attack: 2,
    health: 4,
    description: "坚韧。",
    goldenDescription: "坚韧。",
    printedMechanics: ["KEYWORD_RESILIENT"],
    resilient: true,
    effectSupport: "complete",
    collectible: false,
  },
  {
    id: "s15-BG25_016",
    cardId: "BG25_016",
    goldenCardId: "BG25_016_G",
    name: "辛多雷直射手",
    tier: 4,
    tribe: "neutral",
    tribes: [],
    attack: 3,
    health: 4,
    description: "圣盾。风怒。进击：移除目标的嘲讽、复生和坚韧。",
    goldenDescription: "圣盾。风怒。进击：移除目标的嘲讽、复生和坚韧。",
    printedMechanics: ["BACON_RALLY", "DIVINE_SHIELD", "WINDFURY"],
    divineShield: true,
    windfury: true,
    rally: [{ kind: "removeTargetKeywords", keywords: ["taunt", "reborn", "resilient"] }],
    effectSupport: "complete",
    collectible: false,
  },
]);

export function isStagedS15DefinitionId(id: unknown): boolean {
  return typeof id === "string" && S15_STAGED_MINION_DEFINITIONS.some((card) => card.id === id);
}
