import type { MinionDefinition } from "./types.ts";

/** Effective build 260747 recruits that gain Season 15 Bonus Keywords. */
export const S15_V77_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v77";
export const S15_BUBBLE_GUNNER_ID = "s15-BG31_149";
export const S15_SEFIN_APPRENTICE_ID = "s15-BG32_332";
export const S15_V77_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: S15_BUBBLE_GUNNER_ID, cardId: "BG31_149", goldenCardId: "BG31_149_G",
    name: "气泡枪手", tier: 1, tribe: "murloc", tribes: ["murloc"],
    attack: 2, health: 2, printedMechanics: ["BATTLECRY"],
    description: "战吼：获得一个随机额外关键词。",
    goldenDescription: "战吼：获得2个随机额外关键词。",
    battlecry: [{ kind: "gainRandomBonusKeywords", count: 1, attack: 0, health: 0 }],
    effectSupport: "complete", collectible: true,
  },
  {
    id: S15_SEFIN_APPRENTICE_ID, cardId: "BG32_332", goldenCardId: "BG32_332_G",
    name: "鳛芙的学徒", tier: 4, tribe: "murloc", tribes: ["murloc"],
    attack: 4, health: 4, printedMechanics: ["END_OF_TURN_TRIGGER"],
    description: "在你的回合结束时，获得+2/+2和一个随机额外关键词。",
    goldenDescription: "在你的回合结束时，获得+4/+4和两个随机额外关键词。",
    endOfTurn: { kind: "gainRandomBonusKeywords", count: 1, attack: 2, health: 2 },
    effectSupport: "complete", collectible: true,
  },
]);
