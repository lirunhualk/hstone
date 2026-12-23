import type { MinionDefinition } from "./types.ts";

/** Effective build 260747 early resource and keyword recruits. */
export const S15_V76_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v76";
export const S15_SHOALFIN_ID = "s15-BG32_860";
export const S15_BRISTLEBACK_BULLY_ID = "s15-BG35_432";
export const S15_V76_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: S15_SHOALFIN_ID, cardId: "BG32_860", goldenCardId: "BG32_860_G",
    name: "浅鳍秘法师", tier: 2, tribe: "murloc", tribes: ["murloc"],
    attack: 3, health: 3,
    description: "当你出售本随从时，你的酒馆法术在本局对战中使随从额外获得+1/+1。",
    goldenDescription: "当你出售本随从时，你的酒馆法术在本局对战中使随从额外获得+2/+2。",
    afterSold: [{ kind: "improveTavernSpellBuffs", attack: 1, health: 1 }],
    effectSupport: "complete", collectible: true,
  },
  {
    id: S15_BRISTLEBACK_BULLY_ID, cardId: "BG35_432", goldenCardId: "BG35_432_G",
    name: "刺背恶霸", tier: 2, tribe: "quilboar", tribes: ["quilboar"],
    attack: 4, health: 3, taunt: true, printedMechanics: ["DEATHRATTLE", "TAUNT"],
    description: "嘲讽。亡语：获取一张鲜血宝石。该宝石还能使野猪人获得嘲讽。",
    goldenDescription: "嘲讽。亡语：获取2张鲜血宝石。该宝石还能使野猪人获得嘲讽。",
    deathrattle: [{ kind: "gainBloodGems", count: 1, goldenCount: 2, bonusKeyword: "tauntForQuilboar" }],
    effectSupport: "complete", collectible: true,
  },
]);
