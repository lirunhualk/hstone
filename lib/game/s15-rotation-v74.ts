import type { MinionDefinition } from "./types.ts";

/** Returning ordinary minions from effective 37.2.2 client build 260747.
 * New identities preserve historical token-only and old save behavior.
 */
export const S15_V74_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v74";
export const S15_SEWER_RAT_ID = "s15-BG19_010";
export const S15_MANASABER_ID = "s15-BG26_800";
export const S15_CUBLING_ID = "s15-BG26_800t";

export const S15_V74_TOKENS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: S15_CUBLING_ID, cardId: "BG26_800t", goldenCardId: "BG26_800_Gt",
    name: "豹宝宝", tier: 1, tribe: "beast", tribes: ["beast"],
    attack: 0, health: 1, taunt: true, description: "嘲讽", goldenDescription: "嘲讽",
    effectSupport: "complete", collectible: false,
  },
]);
export const S15_V74_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: S15_SEWER_RAT_ID, cardId: "BG19_010", goldenCardId: "BG19_010_G",
    name: "下水道老鼠", tier: 2, tribe: "beast", tribes: ["beast"],
    attack: 3, health: 2, printedMechanics: ["DEATHRATTLE"],
    description: "亡语：召唤一只2/3并具有嘲讽的龟。",
    goldenDescription: "亡语：召唤一只4/6并具有嘲讽的龟。",
    deathrattle: [{ kind: "summon", definitionId: "live-half-shell-token", count: 1, goldenMode: "goldenToken" }],
    effectSupport: "complete", collectible: true,
  },
  {
    id: S15_MANASABER_ID, cardId: "BG26_800", goldenCardId: "BG26_800_G",
    name: "魔刃豹", tier: 1, tribe: "beast", tribes: ["beast"],
    attack: 4, health: 1, printedMechanics: ["DEATHRATTLE"],
    description: "亡语：召唤两只0/1并具有嘲讽的豹宝宝。",
    goldenDescription: "亡语：召唤四只0/1并具有嘲讽的豹宝宝。",
    deathrattle: [{ kind: "summon", definitionId: S15_CUBLING_ID, count: 2, goldenMode: "doubleCount" }],
    effectSupport: "complete", collectible: true,
  },
]);
