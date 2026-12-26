import { hasV150Rules } from "./s15-rotation-v150.ts";
/** S15 37.2 functionality update: space-sensitive summons wait until all
 * Start of Combat effects resolve. The exact v148 minion pool is retained. */
export const S15_V149_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v149";
export function hasV149Rules(version:unknown):boolean { return version===S15_V149_ROSTER_VERSION||hasV150Rules(version); }

/** Three confirmed 37.2 removals still present in the v148 ordinary spell
 * pool. Registry entries and explicitly generated named spells stay legal. */
export const S15_V149_RETIRED_TAVERN_SPELL_IDS=Object.freeze([
  "tavern-spell-beetle-blessing","tavern-spell-slaughter","tavern-spell-blood-gem-barrage",
] as const);
export function isV149RetiredTavernSpell(id:unknown):boolean {
  return S15_V149_RETIRED_TAVERN_SPELL_IDS.some(retired=>retired===id);
}
