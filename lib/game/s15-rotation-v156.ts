import {hasV157Rules} from "./s15-rotation-v157.ts";
import type { MinionDefinition } from "./types.ts";

/** S15 build 260747: the player's actual damage history is versioned from new-game start. */
export const S15_V156_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v156";
export const S15_PAIN_PROMOTER_ID = "s15-BG37_007";
export function hasV156Rules(version: unknown): boolean {
  return version === S15_V156_ROSTER_VERSION || hasV157Rules(version);
}
export const S15_V156_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: S15_PAIN_PROMOTER_ID, cardId: "BG37_007", goldenCardId: "BG37_007_G",
    name: "痛苦汇集者", tier: 4, tribe: "demon", tribes: ["demon"], attack: 6, health: 3,
    printedMechanics: ["AURA"],
    description: "在本局对战中，你的英雄每受到过一点伤害，便拥有+1/+2（无论本随从在哪）。",
    goldenDescription: "在本局对战中，你的英雄每受到过一点伤害，便拥有+2/+4（无论本随从在哪）。",
    effectSupport: "complete", collectible: true,
  },
]);
