import type { MinionDefinition } from "./types.ts";

/** S15 37.2.2 build 260747: ordinary solo dual-tribe print. */
export const S15_V128_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v128";
export const S15_TREASURE_PARROT_ID = "s15-BG36_763";
export const PARROT_DAMAGE_COUNTER = "treasureParrotDamageDealt";
export const S15_V128_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: S15_TREASURE_PARROT_ID, cardId: "BG36_763", goldenCardId: "BG36_763_G",
    name: "财宝鹦鹉", tier: 3, tribe: "pirate", tribes: ["beast","pirate"], attack: 5, health: 5,
    description: "使命：一旦本随从造成30点伤害，获取一张点金之触。（还剩30点！）",
    goldenDescription: "使命：一旦本随从造成30点伤害，获取两张点金之触。（还剩30点！）",
    mission: {kind:"dealDamageGetTavernSpell",damage:30,definitionId:"tavern-spell-golden-touch",count:1,goldenMode:"doubleCount"},
    effectSupport: "complete", collectible: true,
  },
]);
