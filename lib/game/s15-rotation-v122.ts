import type { MinionDefinition } from "./types.ts";

/** S15 37.2.2 build 260747: Crypt Crawler's reduced 15-death mission. */
export const S15_V122_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v122";
export const S15_CRYPT_CRAWLER_ID = "s15-BG37_042";
export const CRAWLER_DEATHS_COUNTER = "cryptCrawlerDeaths";
export const S15_V122_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: S15_CRYPT_CRAWLER_ID, cardId: "BG37_042", goldenCardId: "BG37_042_G",
    name: "地穴爬行者", tier: 3, tribe: "undead", tribes: ["undead"], attack: 5, health: 6,
    printedMechanics: ["BACON_MISSION", "TRIGGER_VISUAL"],
    description: "使命：一旦15个友方随从死亡，在本局对战中你的亡灵拥有+10攻击力，无论它们在哪。（还剩15个！）",
    goldenDescription: "使命：一旦15个友方随从死亡，在本局对战中你的亡灵拥有+20攻击力，无论它们在哪。（还剩15个！）",
    mission: { kind: "friendlyDeathsUndeadAttack", deaths: 15, attack: 10, goldenMode: "doubleAmount" },
    effectSupport: "complete", collectible: true,
  },
]);
