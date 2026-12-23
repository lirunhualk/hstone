import type { MinionDefinition } from "./types.ts";

/** Effective build 260747 recruits whose buffs use distinct Bonus Keywords. */
export const S15_V79_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v79";
export const S15_HACKERFIN_ID = "s15-BG31_148";
export const S15_WAVE_WATCHER_ID = "s15-BG37_883";
export const S15_V79_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: S15_HACKERFIN_ID, cardId: "BG31_148", goldenCardId: "BG31_148_G",
    name: "黑客鱼人", tier: 5, tribe: "murloc", tribes: ["murloc"],
    attack: 5, health: 3, printedMechanics: ["BATTLECRY"],
    description: "战吼：使你的其他随从获得+3/+2。你的战队中每有一个不同的额外关键词，重复一次。",
    goldenDescription: "战吼：使你的其他随从获得+6/+4。你的战队中每有一个不同的额外关键词，重复一次。",
    battlecry: [{ kind: "buffPerDistinctBonusKeyword", target: "otherFriendly", attack: 3, health: 2 }],
    effectSupport: "complete", collectible: true,
  },
  {
    id: S15_WAVE_WATCHER_ID, cardId: "BG37_883", goldenCardId: "BG37_883_G",
    name: "观潮元素", tier: 5, tribe: "elemental", tribes: ["elemental"],
    attack: 4, health: 9, printedMechanics: ["END_OF_TURN_TRIGGER"],
    description: "在你的回合结束时，使你的元素获得+4/+3。你的战队中每有一个不同的额外关键词，重复一次。",
    goldenDescription: "在你的回合结束时，使你的元素获得+4/+3，触发两次。你的战队中每有一个不同的额外关键词，重复一次。",
    endOfTurn: { kind: "buffPerDistinctBonusKeyword", target: "friendlyTribe", tribe: "elemental", attack: 4, health: 3, goldenMode: "repeat" },
    effectSupport: "complete", collectible: true,
  },
]);
