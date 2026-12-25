import type { MinionDefinition } from "./types.ts";

/** S15 37.2.2 build 260747: ordinary solo Beast print. */
export const S15_V127_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v127";
export const S15_LOTI_ID = "s15-BG37_324";
export const LOTI_DAMAGE_COUNTER = "lotiDamageDealt";
export const S15_V127_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: S15_LOTI_ID, cardId: "BG37_324", goldenCardId: "BG37_324_G",
    name: "罗缇，魔暴龙形态", tier: 5, tribe: "beast", tribes: ["beast"], attack: 10, health: 10,
    description: "使命：一旦本随从造成40点伤害，随机获取一张等级7的随从牌。（还剩40点！）",
    goldenDescription: "使命：一旦本随从造成40点伤害，随机获取两张等级7的随从牌。（还剩40点！）",
    mission: {kind:"dealDamageGetTierSeven",damage:40,count:1,goldenMode:"doubleCount"},
    effectSupport: "complete", collectible: true,
  },
]);
