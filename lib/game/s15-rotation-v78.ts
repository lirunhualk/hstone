import type { MinionDefinition } from "./types.ts";

/** Effective build 260747 late-game neutral and Pirate recruits. */
export const S15_V78_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v78";
export const S15_MANTID_QUEEN_ID = "s15-BG22_402";
export const S15_WIZENED_CAPTAIN_ID = "s15-BG33_826";
export const S15_V78_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: S15_MANTID_QUEEN_ID, cardId: "BG22_402", goldenCardId: "BG22_402_G",
    name: "螳螂妖女皇", tier: 6, tribe: "neutral", tribes: [],
    attack: 5, health: 5, venomous: true, printedMechanics: ["START_OF_COMBAT", "TRIGGER_VISUAL", "VENOMOUS"],
    description: "烈毒。战斗开始时：你每有一个随从类型，获得+5/+5和一个随机额外关键词。",
    goldenDescription: "烈毒。战斗开始时：你每有一个随从类型，获得+5/+5和一个随机额外关键词，触发两次。",
    startOfCombat: [{ kind: "gainStatsAndBonusKeywordPerRepresentedTribe", attack: 5, health: 5 }],
    effectSupport: "complete", collectible: true,
  },
  {
    id: S15_WIZENED_CAPTAIN_ID, cardId: "BG33_826", goldenCardId: "BG33_826_G",
    name: "老迈的船长", tier: 6, tribe: "pirate", tribes: ["pirate"],
    attack: 6, health: 6, printedMechanics: ["TRIGGER_VISUAL"],
    description: "每当你施放一个酒馆法术，使你的海盗获得+3/+2。",
    goldenDescription: "每当你施放一个酒馆法术，使你的海盗获得+3/+2，触发两次。",
    afterTavernSpellCast: [{ kind: "buff", target: "friendlyTribe", tribe: "pirate", attack: 3, health: 2, goldenMode: "repeat" }],
    effectSupport: "complete", collectible: true,
  },
]);
