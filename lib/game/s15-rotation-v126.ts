import type { MinionDefinition } from "./types.ts";

/** S15 37.2.2 build 260747: ordinary solo Pirate print. */
export const S15_V126_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v126";
export const S15_RUTHLESS_PURSUER_ID = "s15-BG37_232";
export const S15_V126_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: S15_RUTHLESS_PURSUER_ID, cardId: "BG37_232", goldenCardId: "BG37_232_G",
    name: "无情的追猎者", tier: 3, tribe: "pirate", tribes: ["pirate"], attack: 4, health: 3,
    description: "当你出售本随从时，刷新酒馆，使其中额外加入两张消耗为（1）的悬赏令。",
    goldenDescription: "当你出售本随从时，刷新酒馆，使其中额外加入四张消耗为（1）的悬赏令。",
    afterSold: [{kind:"refreshWithBounties",count:2}],
    effectSupport: "complete", collectible: true,
  },
]);
