import type { MinionDefinition } from "./types.ts";

/** Effective build 260747: two opening-effect recruits. */
export const S15_V81_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v81";
export const S15_RUNIC_ARCANIST_ID = "s15-BG36_245";
export const S15_BOOM_IN_A_BOX_ID = "s15-BG36_620";
export const S15_V81_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: S15_RUNIC_ARCANIST_ID, cardId: "BG36_245", goldenCardId: "BG36_245_G",
    name: "符文奥术师", tier: 4, tribe: "dragon", tribes: ["dragon"],
    attack: 2, health: 4, printedMechanics: ["START_OF_COMBAT", "TRIGGER_VISUAL"],
    description: "战斗开始时：施放闪亮的戒指，触发两次。",
    goldenDescription: "战斗开始时：施放闪亮的戒指，触发4次。",
    startOfCombat: [{kind: "castOpeningTavernSpell", definitionId: "tavern-spell-shiny-ring", count: 2}],
    effectSupport: "complete", collectible: true,
  },
  {
    id: S15_BOOM_IN_A_BOX_ID, cardId: "BG36_620", goldenCardId: "BG36_620_G",
    name: "砰砰箱", tier: 4, tribe: "neutral", tribes: [],
    attack: 5, health: 10, taunt: true, printedMechanics: ["START_OF_COMBAT", "TAUNT", "TRIGGER_VISUAL"],
    description: "嘲讽。战斗开始时：对所有其他随从造成3点伤害。",
    goldenDescription: "嘲讽。战斗开始时：对所有其他随从造成3点伤害，触发两次。",
    startOfCombat: [{kind: "damageAllOtherMinions", amount: 3}],
    effectSupport: "complete", collectible: true,
  },
]);
