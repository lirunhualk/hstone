import type { MinionDefinition } from "./types.ts";

export const FROSTLAMP_SEASON_ID = "frostlamp-v1" as const;
export const FROSTLAMP_BONUS_ROUNDS = [4, 7] as const;

export const FROSTLAMP_MINION_DEFINITIONS = Object.freeze<readonly MinionDefinition[]>([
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
