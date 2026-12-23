import type { MinionDefinition } from "./types.ts";

/** Effective build 260747 resource-generating recruits. */
export const S15_V75_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v75";
export const S15_GROUNDSKEEPER_ID = "s15-BG27_000";
export const S15_FIRESCALE_HOARDER_ID = "s15-BG32_820";
export const S15_V75_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: S15_GROUNDSKEEPER_ID, cardId: "BG27_000", goldenCardId: "BG27_000_G",
    name: "钢铁场地管理员", tier: 3, tribe: "neutral", tribes: [],
    attack: 2, health: 2, printedMechanics: ["BATTLECRY"],
    description: "战吼：获取2张强固。", goldenDescription: "战吼：获取4张强固。",
    battlecry: [{ kind: "gainTavernSpell", definitionId: "tavern-spell-fortify", count: 2, goldenMode: "doubleCount" }],
    effectSupport: "complete", collectible: true,
  },
  {
    id: S15_FIRESCALE_HOARDER_ID, cardId: "BG32_820", goldenCardId: "BG32_820_G",
    name: "火鳞囤积者", tier: 5, tribe: "naga", tribes: ["naga", "dragon"],
    attack: 5, health: 5, printedMechanics: ["BATTLECRY", "DEATHRATTLE"],
    description: "战吼，亡语：获取一张闪亮的戒指。", goldenDescription: "战吼，亡语：获取2张闪亮的戒指。",
    battlecry: [{ kind: "gainTavernSpell", definitionId: "tavern-spell-shiny-ring", count: 1, goldenMode: "doubleCount" }],
    deathrattle: [{ kind: "gainTavernSpell", definitionId: "tavern-spell-shiny-ring", count: 1, goldenMode: "doubleCount" }],
    effectSupport: "complete", collectible: true,
  },
]);
