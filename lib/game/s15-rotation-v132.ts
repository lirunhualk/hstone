import type { MinionDefinition } from "./types.ts";

export const S15_V132_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v132";
export const S15_AUREATE_LAUREATE_ID = "s15-BG32_236";
export const S15_V132_RETIRED = Object.freeze(["BG32_236"]);
/** Official card library and client 37.2.2 (build 260747): onlyGoldInGuide;
 * the printed 2/2 is already the Golden stat line, not a base to double. */
export const S15_V132_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: S15_AUREATE_LAUREATE_ID, cardId: "BG32_236", goldenCardId: "BG32_236_G",
    name: "夺金健将", tier: 1, tribe: "pirate", tribes: ["pirate"], attack: 2, health: 2,
    description: "圣盾。本随从始终为金色，但不会提供三连奖励。",
    goldenDescription: "圣盾。本随从始终为金色，但不会提供三连奖励。",
    divineShield: true, alwaysGolden: true, canTriple: false,
    printedMechanics: ["DIVINE_SHIELD"], effectSupport: "complete",
  },
]);
