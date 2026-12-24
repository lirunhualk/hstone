import type { MinionDefinition } from "./types.ts";

/** 37.2.2 ordinary pool, fixed build 260747. */
export const S15_V108_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v108";
export const S15_TWILIGHT_TRAVERSER_ID = "s15-BG37_012";
// These unchanged generated minions remain legal in hand/board and in old
// saves, but the current official pool does not offer them at random.
export const S15_CHROMADRAKE_IDS = Object.freeze([
  "BG34_634t", "BG34_635t", "BG34_636t", "BG34_637t", "BG34_638t",
]);
export const S15_V108_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: S15_TWILIGHT_TRAVERSER_ID, cardId: "BG37_012", goldenCardId: "BG37_012_G",
    name: "暮光截击飞龙", tier: 4, tribe: "dragon", tribes: ["dragon"], attack: 3, health: 5,
    printedMechanics: ["END_OF_TURN_TRIGGER"],
    description: "在你的回合结束时，随机获取一张多彩幼龙。",
    goldenDescription: "在你的回合结束时，随机获取2张多彩幼龙。",
    endOfTurn: { kind: "gainRandomGeneratedMinion", definitionIds: S15_CHROMADRAKE_IDS, count: 1, goldenMode: "doubleCount" },
    effectSupport: "complete", collectible: true,
  },
]);
