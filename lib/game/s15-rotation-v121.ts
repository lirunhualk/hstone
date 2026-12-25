import type { MinionDefinition } from "./types.ts";

/** S15 37.2.2 build 260747: Air Baller returns to the ordinary Tier 4 pool. */
export const S15_V121_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v121";
export const S15_AIR_BALLER_ID = "s15-BG36_181";
export const S15_V121_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: S15_AIR_BALLER_ID, cardId: "BG36_181", goldenCardId: "BG36_181_G",
    name: "空气投球手", tier: 4, tribe: "elemental", tribes: ["elemental"], attack: 6, health: 6,
    description: "当你出售本随从时，使你的随从获得+2/+2。提升你此后投球手的效果。",
    goldenDescription: "当你出售本随从时，使你的随从获得+4/+4。提升你此后投球手的效果。",
    afterSold: [{kind:"improveBallers",attack:2,health:2}],
    effectSupport: "complete", collectible: true,
  },
]);
