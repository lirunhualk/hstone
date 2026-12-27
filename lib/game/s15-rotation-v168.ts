import {hasV169Rules} from "./s15-rotation-v169.ts";
import type { MinionDefinition } from "./types.ts";

/** Fixed 37.2.2 client build 260747: two existing solo Tier 7 prints. */
export const S15_V168_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v168";
export const S15_V168_RETIRED = Object.freeze(["BG27_016", "BG27_017"]);
export const S15_CHAMPION_ID = "s15-BG27_016";
export const S15_RAVAGER_ID = "s15-BG27_017";
export function hasV168Rules(version: unknown): boolean {
  return version === S15_V168_ROSTER_VERSION || hasV169Rules(version);
}
export const S15_V168_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: S15_CHAMPION_ID, cardId: "BG27_016", goldenCardId: "BG27_016_G",
    name: "萨格拉斯的勇士", tier: 7, tribe: "demon", tribes: ["demon"],
    attack: 12, health: 12, collectible: false, effectSupport: "complete",
    description: "战吼，亡语：使酒馆中的随从在本局对战中获得+12/+12。",
    goldenDescription: "战吼，亡语：使酒馆中的随从在本局对战中获得+24/+24。",
    printedMechanics: ["BATTLECRY", "DEATHRATTLE"],
    battlecry: [{kind: "buffTavern", attack: 12, health: 12, goldenMode: "repeat"}],
    deathrattle: [{kind: "buffTavern", attack: 12, health: 12, goldenMode: "repeat"}],
  },
  {
    id: S15_RAVAGER_ID, cardId: "BG27_017", goldenCardId: "BG27_017_G",
    name: "黑曜石掠夺者", tier: 7, tribe: "dragon", tribes: ["dragon"],
    attack: 11, health: 11, collectible: false, effectSupport: "complete",
    description: "进击：对目标及一个相邻的随从造成等同于本随从攻击力的伤害。",
    goldenDescription: "进击：对目标及相邻的随从造成等同于本随从攻击力的伤害。",
    printedMechanics: ["BACON_RALLY"],
    rally: [{kind: "damageTargetAndAdjacent", goldenMode: "bothAdjacent"}],
  },
]);
