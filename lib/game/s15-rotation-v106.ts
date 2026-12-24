import type { MinionDefinition } from "./types.ts";

/** S15 balance print, fixed build 260747. Earlier saves retain BG26_814. */
export const S15_V106_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v106";
export const S15_BALLADIST_ID = "s15-BG26_814";
export const S15_V106_RETIRED = Object.freeze(["BG26_814"]);
export const S15_V106_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: S15_BALLADIST_ID, cardId: "BG26_814", goldenCardId: "BG26_814_G",
    name: "苦情民谣歌手", tier: 4, tribe: "pirate", tribes: ["pirate"], attack: 3, health: 4,
    printedMechanics: ["BATTLECRY"],
    description: "战吼：使一个海盗获得+2生命值。（在本回合中你每花费一枚铸币都会提升！）",
    goldenDescription: "战吼：使一个海盗获得+2生命值，触发两次。（在本回合中你每花费一枚铸币都会提升！）",
    interactiveBattlecry: {
      kind: "targetedBuff", target: "friendlyTribe", targetTribe: "pirate",
      attack: 0, health: 2, attackPerTavernSpell: 0, healthPerTavernSpell: 0,
      healthPerGoldSpentThisTurn: 1, goldenMode: "repeat",
    },
    effectSupport: "complete", collectible: true,
  },
]);
