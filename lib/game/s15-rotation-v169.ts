import {hasV170Rules} from "./s15-rotation-v170.ts";
import type { MinionDefinition } from "./types.ts";

/** Fixed build 260747: current solo Tier 7 Stalwart Kodo. */
export const S15_V169_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v169";
export const S15_KODO_ID = "s15-BG34_322";
export const S15_V169_RETIRED = Object.freeze(["BG34_322"]);
export function hasV169Rules(version: unknown): boolean {
  return version === S15_V169_ROSTER_VERSION || hasV170Rules(version);
}
export const S15_V169_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: S15_KODO_ID, cardId: "BG34_322", goldenCardId: "BG34_322_G",
    name: "坚韧的科多兽", tier: 7, tribe: "beast", tribes: ["beast"],
    attack: 15, health: 30, collectible: false, effectSupport: "complete",
    description: "在战斗中，在你召唤一个不同的随从后，使其获得本随从的双倍最大属性值。（每场战斗限3次。）",
    goldenDescription: "在战斗中，在你召唤一个不同的随从后，使其获得本随从的三倍最大属性值。（每场战斗限3次。）",
    printedMechanics: ["TRIGGER_VISUAL"],
    afterFriendlySummoned: {
      tribe: "all", combatOnly: true, giveSourceMaximumStats: true,
      maximumTriggersPerCombat: 3,
      sourceMaximumStatsMultiplier: 2, goldenSourceMaximumStatsMultiplier: 3,
    },
  },
]);
