import type { MinionDefinition } from "./types.ts";

/** Effective S15 37.2.2, 260747 ordinary solo pool. */
export const S15_V117_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v117";
export const S15_BRUTAL_BRISTLETHORN_ID = "s15-BG37_038";
export const S15_V117_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: S15_BRUTAL_BRISTLETHORN_ID, cardId: "BG37_038", goldenCardId: "BG37_038_G",
    name: "残暴的刺棘野猪人", tier: 4, tribe: "quilboar", tribes: ["quilboar"], attack: 4, health: 7,
    printedMechanics: ["TRIGGER_VISUAL"],
    description: "在你花掉5枚铸币后，直到下回合，随机获得一个额外关键词。（还剩5枚！）",
    goldenDescription: "在你花掉5枚铸币后，直到下回合，随机获得两个额外关键词。（还剩5枚！）",
    afterGoldSpent: { threshold: 5, effects: [{ kind: "gainRandomBonusKeywords", count: 1, attack: 0, health: 0, untilNextTurn: true }] },
    effectSupport: "complete", collectible: true,
  },
]);
