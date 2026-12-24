import type { MinionDefinition } from "./types.ts";

/** 37.2.2 balance print, fixed build 260747. */
export const S15_V107_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v107";
export const S15_HUMMING_BIRD_ID = "s15-BG26_805";
export const S15_V107_RETIRED = Object.freeze(["BG26_805"]);
export const S15_V107_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: S15_HUMMING_BIRD_ID, cardId: "BG26_805", goldenCardId: "BG26_805_G",
    name: "哼鸣蜂鸟", tier: 2, tribe: "beast", tribes: ["beast"], attack: 1, health: 3,
    printedMechanics: ["START_OF_COMBAT", "TRIGGER_VISUAL"],
    description: "战斗开始时：在本场战斗的剩余时间内，你的随从拥有+1攻击力。",
    goldenDescription: "战斗开始时：在本场战斗的剩余时间内，你的随从拥有+2攻击力。",
    startOfCombat: [{ kind: "combatWideAttack", amount: 1 }],
    effectSupport: "complete", collectible: true,
  },
]);
