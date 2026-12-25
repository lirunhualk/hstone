import type { MinionDefinition } from "./types.ts";

/** Effective S15 37.2.2, 260747 ordinary solo pool. */
export const S15_V116_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v116";
export const S15_FUTURE_FIGHTER_ID = "s15-BG37_009";
export const S15_V116_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: S15_FUTURE_FIGHTER_ID, cardId: "BG37_009", goldenCardId: "BG37_009_G",
    name: "未来的斗士", tier: 2, tribe: "dragon", tribes: ["dragon"], attack: 2, health: 2,
    printedMechanics: ["END_OF_TURN_TRIGGER"],
    description: "在你的回合结束时，使你购买的下一张战吼随从牌的消耗减少（1）枚。",
    goldenDescription: "在你的回合结束时，使你购买的下两张战吼随从牌的消耗减少（1）枚。",
    endOfTurn: { kind: "discountNextBattlecryMinions", count: 1 },
    effectSupport: "complete", collectible: true,
  },
]);
