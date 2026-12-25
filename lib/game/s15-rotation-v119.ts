import type { MinionDefinition } from "./types.ts";

/** S15 37.2.2 build 260747: Sanguine Champion moved from bonus Tier 7 to ordinary Tier 6. */
export const S15_V119_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v119";
export const S15_SANGUINE_CHAMPION_ID = "s15-BG23_017";
export const S15_V119_RETIRED = Object.freeze(["BG23_017"]);
export const S15_V119_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: S15_SANGUINE_CHAMPION_ID, cardId: "BG23_017", goldenCardId: "BG23_017_G",
    name: "鲜血勇士", tier: 6, tribe: "quilboar", tribes: ["quilboar"], attack: 9, health: 4,
    printedMechanics: ["BATTLECRY", "DEATHRATTLE"],
    description: "战吼，亡语：在本局对战中，你的鲜血宝石使随从额外获得+1/+1。",
    goldenDescription: "战吼，亡语：在本局对战中，你的鲜血宝石使随从额外获得+2/+2。",
    battlecry: [{kind:"improveBloodGems",attack:1,health:1}],
    deathrattle: [{kind:"improveBloodGems",attack:1,health:1}],
    effectSupport: "complete", collectible: true,
  },
]);
