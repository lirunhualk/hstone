import type { MinionDefinition } from "./types.ts";

/** Effective build 260747: Young Murk-Eye returns to the solo recruit pool. */
export const S15_V82_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v82";
export const S15_YOUNG_MURK_EYE_ID = "s15-BG22_403";
export const S15_V82_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: S15_YOUNG_MURK_EYE_ID, cardId: "BG22_403", goldenCardId: "BG22_403_G",
    name: "小瞎眼", tier: 6, tribe: "murloc", tribes: ["murloc"],
    attack: 8, health: 5, legendary: true, printedMechanics: ["END_OF_TURN_TRIGGER"],
    description: "在你的回合结束时，触发相邻随从的战吼。",
    goldenDescription: "在你的回合结束时，触发相邻随从的战吼，触发两次。",
    endOfTurn: { kind: "triggerBothAdjacentBattlecries" },
    effectSupport: "complete", collectible: true,
  },
]);
