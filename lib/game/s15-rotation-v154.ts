import { hasV155Rules } from "./s15-rotation-v155.ts";
import type { MinionDefinition } from "./types.ts";

/** S15 build 260747: Dream Inquisitor is a real per-cast Demon engine. */
export const S15_V154_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v154";
export const S15_DREAM_INQUISITOR_ID = "s15-BG32_892";
export function hasV154Rules(version: unknown): boolean {
  return version === S15_V154_ROSTER_VERSION || hasV155Rules(version);
}
export const S15_V154_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: S15_DREAM_INQUISITOR_ID, cardId: "BG32_892", goldenCardId: "BG32_892_G",
    name: "梦境审判官", tier: 5, tribe: "demon", tribes: ["demon"], attack: 5, health: 5,
    printedMechanics: ["TRIGGER_VISUAL"],
    description: "每当你施放一个酒馆法术，对你的英雄造成1点伤害并使你的恶魔获得+1/+1。",
    goldenDescription: "每当你施放一个酒馆法术，对你的英雄造成1点伤害并使你的恶魔获得+1/+1，触发两次。",
    afterTavernSpellCast: [{ kind: "damageHeroBuffDemons" }],
    effectSupport: "complete", collectible: true,
  },
]);
