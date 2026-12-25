import type { MinionDefinition } from "./types.ts";

/** 37.0.2 balance correction confirmed in the 37.2.2 build 260747.
 * Expert Aviator is not a current solo pool minion; Futurefin remains Tier 7. */
export const S15_V130_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v130";
export const S15_FUTUREFIN_ID = "s15-BG34_145";
export const S15_V130_RETIRED = Object.freeze(["BG34_140","BG34_145"]);
export const S15_V130_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: S15_FUTUREFIN_ID, cardId: "BG34_145", goldenCardId: "BG34_145_G",
    name: "未来鱼人", tier: 7, tribe: "murloc", tribes: ["murloc"], attack: 17, health: 23,
    description: "在你的回合结束时，使你手牌中最左边的随从牌获得本随从的属性值。",
    goldenDescription: "在你的回合结束时，使你手牌中最左边的随从牌获得本随从的双倍属性值。",
    endOfTurn: {kind:"giveStatsToLeftmostHandMinion",goldenMode:"doubleStats"},
    printedMechanics: ["END_OF_TURN_TRIGGER"], effectSupport: "complete", collectible: false,
  },
]);
