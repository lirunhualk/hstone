import type { MinionDefinition } from "./types.ts";

/** S15 37.2.2 build 260747: the actual current Imp-erial print. */
export const S15_V123_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v123";
export const S15_IMPERIAL_ID = "s15-BG37_008";
export const IMPERIAL_ATTACKS_COUNTER = "imperialAttacks";
export const S15_V123_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: S15_IMPERIAL_ID, cardId: "BG37_008", goldenCardId: "BG37_008_G",
    name: "小鬼大帝", tier: 3, tribe: "demon", tribes: ["demon"], attack: 3, health: 5,
    taunt: true, resilient: true, printedMechanics: ["BACON_MISSION", "KEYWORD_RESILIENT", "TAUNT", "TRIGGER_VISUAL"],
    description: "嘲讽。坚韧。使命：一旦本随从被攻击5次，随机获取一张金色恶魔牌。（还剩5次！）",
    goldenDescription: "嘲讽。坚韧。使命：一旦本随从被攻击5次，随机获取两张金色恶魔牌。（还剩5次！）",
    mission: {kind: "attackedGetGoldenDemons", attacks: 5, count: 1, goldenMode: "doubleCount"},
    effectSupport: "complete", collectible: true,
  },
]);
