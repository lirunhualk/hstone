import type { MinionDefinition } from "./types.ts";

/** Two independent early Beast prints pinned to 37.2.2 build 260747.
 * The prior Beetle minions remain usable in their original saved rosters.
 */
export const S15_BEAST_RETIRED_V55 = Object.freeze(["BG31_803", "BG31_801"]);
export const S15_BEAST_TOKENS_V55 = Object.freeze<readonly MinionDefinition[]>([
  {
    id: "s15-BG_CFM_315t",
    cardId: "BG_CFM_315t", goldenCardId: "TB_BaconUps_093t",
    name: "雌斑虎", tier: 1, tribe: "beast", tribes: ["beast"], attack: 1, health: 1,
    description: "由雄斑虎召唤。", goldenDescription: "由金色雄斑虎召唤。",
    effectSupport: "complete", collectible: false,
  },
]);
export const S15_BEAST_ROTATION_V55 = Object.freeze<readonly MinionDefinition[]>([
  {
    id: "s15-BG_CFM_315", cardId: "BG_CFM_315", goldenCardId: "TB_BaconUps_093",
    name: "雄斑虎", tier: 1, tribe: "beast", tribes: ["beast"], attack: 1, health: 1,
    description: "战吼：召唤一头1/1的雌斑虎。", goldenDescription: "战吼：召唤一头2/2的雌斑虎。",
    printedMechanics: ["BATTLECRY"],
    battlecry: [{ kind: "summon", definitionId: "s15-BG_CFM_315t", count: 1 }],
    effectSupport: "complete", collectible: true,
  },
  {
    id: "s15-BG37_325", cardId: "BG37_325", goldenCardId: "BG37_325_G",
    name: "年轻的穆克拉", tier: 2, tribe: "beast", tribes: ["beast"], attack: 1, health: 1,
    description: "战吼：获取2张香蕉果盘。", goldenDescription: "战吼：获取4张香蕉果盘。",
    printedMechanics: ["BATTLECRY"],
    battlecry: [{ kind: "gainTavernSpell", definitionId: "tavern-spell-tavern-dish-banana", count: 2, goldenMode: "doubleCount" }],
    effectSupport: "complete", collectible: true,
  },
]);
