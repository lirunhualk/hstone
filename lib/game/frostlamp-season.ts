import type { MinionDefinition, MinionInstance } from "./types.ts";

export const FROSTLAMP_V1_SEASON_ID = "frostlamp-v1" as const;
export const FROSTLAMP_SEASON_ID = "frostlamp-v2" as const;
export type FrostlampSeasonId =
  | typeof FROSTLAMP_V1_SEASON_ID
  | typeof FROSTLAMP_SEASON_ID;

export const FROSTLAMP_BONUS_ROUNDS = [4, 7] as const;
export const FROSTLAMP_KINDLING_SPELL_ID = "frostlamp-kindling";

export function isFrostlampSeason(season: unknown): season is FrostlampSeasonId {
  return season === FROSTLAMP_V1_SEASON_ID || season === FROSTLAMP_SEASON_ID;
}

export const FROSTLAMP_V1_MINION_DEFINITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: "frostlamp-snow-courier",
    cardId: "frostlamp-snow-courier",
    name: "踏雪收信人",
    tier: 2,
    tribe: "neutral",
    attack: 3,
    health: 3,
    description: "战吼：使相邻的随从获得+1/+2。",
    goldenDescription: "战吼：使相邻的随从获得+2/+4。",
    printedMechanics: ["BATTLECRY"],
    battlecry: [{ kind: "buff", target: "adjacentFriendly", attack: 1, health: 2 }],
    effectSupport: "complete",
    collectible: true,
  },
  {
    id: "frostlamp-lodge-warden",
    cardId: "frostlamp-lodge-warden",
    name: "暖石守栈人",
    tier: 3,
    tribe: "neutral",
    attack: 3,
    health: 5,
    description: "嘲讽。亡语：使你的其他随从在本场战斗中获得+2生命值。",
    goldenDescription: "嘲讽。亡语：使你的其他随从在本场战斗中获得+4生命值。",
    printedMechanics: ["TAUNT", "DEATHRATTLE"],
    taunt: true,
    deathrattle: [{ kind: "buff", target: "otherFriendly", attack: 0, health: 2 }],
    effectSupport: "complete",
    collectible: true,
  },
  {
    id: "frostlamp-hearth-accountant",
    cardId: "frostlamp-hearth-accountant",
    name: "炉火记账员",
    tier: 4,
    tribe: "neutral",
    attack: 4,
    health: 5,
    description: "每当你花掉5枚铸币，本随从获得+2/+3。（还剩5枚！）",
    goldenDescription: "每当你花掉5枚铸币，本随从获得+2/+3，触发两次。（还剩5枚！）",
    afterGoldSpent: {
      threshold: 5,
      effects: [{ kind: "buff", target: "self", attack: 2, health: 3 }],
    },
    effectSupport: "complete",
    collectible: true,
  },
  {
    id: "frostlamp-lantern-guide",
    cardId: "frostlamp-lantern-guide",
    name: "提灯引路人",
    tier: 5,
    tribe: "neutral",
    attack: 6,
    health: 7,
    description:
      "在你的回合结束时，使攻击力低于本随从的友方随从获得+2攻击力，并使生命值低于本随从的友方随从获得+3生命值。",
    goldenDescription:
      "在你的回合结束时，使攻击力低于本随从的友方随从获得+4攻击力，并使生命值低于本随从的友方随从获得+6生命值。",
    endOfTurn: { kind: "buffLowerThanSource", attack: 2, health: 3 },
    effectSupport: "complete",
    collectible: true,
  },
]);

export const FROSTLAMP_EXPANSION_MINION_DEFINITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: "frostlamp-pass-quartermaster",
    cardId: "frostlamp-pass-quartermaster",
    name: "风口补给员",
    tier: 3,
    tribe: "neutral",
    attack: 3,
    health: 4,
    description: "战吼：获得一张引灯火种。",
    goldenDescription: "战吼：获得两张引灯火种。",
    printedMechanics: ["BATTLECRY"],
    battlecry: [{
      kind: "gainTavernSpell",
      definitionId: FROSTLAMP_KINDLING_SPELL_ID,
      count: 1,
      goldenMode: "doubleCount",
    }],
    effectSupport: "complete",
    collectible: true,
  },
  {
    id: "frostlamp-ember-mechanic",
    cardId: "frostlamp-ember-mechanic",
    name: "余烬修械师",
    tier: 4,
    tribe: "mech",
    attack: 4,
    health: 5,
    description: "每当你施放一个酒馆法术，使相邻的友方随从获得+2生命值。",
    goldenDescription: "每当你施放一个酒馆法术，使相邻的友方随从获得+4生命值。",
    afterTavernSpellCast: [{ kind: "buff", target: "adjacentFriendly", attack: 0, health: 2 }],
    effectSupport: "complete",
    collectible: true,
  },
  {
    id: "frostlamp-night-navigator",
    cardId: "frostlamp-night-navigator",
    name: "长夜领航官",
    tier: 6,
    tribe: "neutral",
    attack: 7,
    health: 9,
    legendary: true,
    description: "每当你施放一个酒馆法术，使你的随从获得+1/+1。每花费5枚铸币，获得一张引灯火种。（还剩5枚！）",
    goldenDescription: "每当你施放一个酒馆法术，使你的随从获得+2/+2。每花费5枚铸币，获得两张引灯火种。（还剩5枚！）",
    afterTavernSpellCast: [{ kind: "buff", target: "allFriendly", attack: 1, health: 1 }],
    afterGoldSpent: {
      threshold: 5,
      effects: [{ kind: "gainTavernSpell", definitionId: FROSTLAMP_KINDLING_SPELL_ID, count: 1 }],
    },
    effectSupport: "complete",
    collectible: true,
  },
]);

export const FROSTLAMP_MINION_DEFINITIONS = Object.freeze([
  ...FROSTLAMP_V1_MINION_DEFINITIONS,
  ...FROSTLAMP_EXPANSION_MINION_DEFINITIONS,
]);

/** A true untyped Neutral; All, dual tribes and associated-race tags are not
 * substitute types. Associated tags do not themselves grant an actual type. */
export function isFrostlampTypeless(minion: Pick<MinionInstance,"tribe"|"tribes">): boolean {
  return minion.tribe === "neutral" && minion.tribes.length === 0;
}

export const FROSTLAMP_V174_GUIDE_ID = "frostlamp-lantern-guide-v174";
export const FROSTLAMP_V174_NAVIGATOR_ID = "frostlamp-night-navigator-v174";
export const FROSTLAMP_V174_REPLACED_IDS = Object.freeze([
  "frostlamp-lantern-guide", "frostlamp-night-navigator",
] as const);
const oldGuide = FROSTLAMP_V1_MINION_DEFINITIONS.find(d=>d.id===FROSTLAMP_V174_REPLACED_IDS[0])!;
const oldNavigator = FROSTLAMP_EXPANSION_MINION_DEFINITIONS.find(d=>d.id===FROSTLAMP_V174_REPLACED_IDS[1])!;
export const FROSTLAMP_V174_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    ...oldGuide,
    id: FROSTLAMP_V174_GUIDE_ID,
    description:"在你的回合结束时，使其他中立随从各获得+N/+N，N等于其他中立随从数量的平方（最多按4个计算）。",
    goldenDescription:"在你的回合结束时，使其他中立随从各获得+N/+N，N等于其他中立随从数量平方的两倍（最多按4个计算）。",
    endOfTurn:{kind:"neutralQuadraticEndOfTurn",countCap:4},
  },
  {
    ...oldNavigator,
    id:FROSTLAMP_V174_NAVIGATOR_ID,
    description:"每当你施放一个酒馆法术，使你的中立随从获得+4/+4。每花费5枚铸币，获得一张引灯火种。（还剩5枚！）",
    goldenDescription:"每当你施放一个酒馆法术，使你的中立随从获得+8/+8。每花费5枚铸币，获得两张引灯火种。（还剩5枚！）",
    afterTavernSpellCast:[{kind:"buff",target:"friendlyTribe",tribe:"neutral",attack:4,health:4}],
  },
]);

export const FROSTLAMP_V174_MINION_DEFINITIONS = Object.freeze([
  ...FROSTLAMP_MINION_DEFINITIONS.filter(d=>!FROSTLAMP_V174_REPLACED_IDS.some(id=>id===d.id)),
  ...FROSTLAMP_V174_ADDITIONS,
]);

/** One actual trigger; golden doubles the amount, never squares it again. */
export function frostlampNeutralQuadraticGain(
  otherNeutralCount:number,countCap:number,scale:number,
):number {
  return Math.min(otherNeutralCount,countCap)**2*scale;
}

// New versioned print, preserving historical copies.
export const FROSTLAMP_ACCOUNTANT_LEGACY_ID = "frostlamp-hearth-accountant";
export const FROSTLAMP_V176_ACCOUNTANT_ID = "frostlamp-hearth-accountant-v176";
const oldAccountant=FROSTLAMP_V1_MINION_DEFINITIONS.find(d=>d.id===FROSTLAMP_ACCOUNTANT_LEGACY_ID)!;
export const FROSTLAMP_V176_ACCOUNTANT:MinionDefinition=Object.freeze({
  ...oldAccountant,
  id:FROSTLAMP_V176_ACCOUNTANT_ID,
  description:"每当你花费5枚铸币，使你的中立随从获得+2/+2。（还剩5枚！）",
  goldenDescription:"每当你花费5枚铸币，使你的中立随从获得+4/+4。（还剩5枚！）",
  afterGoldSpent:{threshold:5,effects:[{kind:"buff" as const,target:"friendlyTribe" as const,tribe:"neutral" as const,attack:2,health:2}]},
});
export const FROSTLAMP_V176_MINION_DEFINITIONS=Object.freeze([
  ...FROSTLAMP_V174_MINION_DEFINITIONS.filter(d=>d.id!==FROSTLAMP_ACCOUNTANT_LEGACY_ID),
  FROSTLAMP_V176_ACCOUNTANT,
]);
