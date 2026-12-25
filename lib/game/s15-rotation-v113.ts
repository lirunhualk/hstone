import type { TavernSpellDefinition } from "./types.ts";

/** 37.2.2 fixed build 260747; minion pool unchanged. The other two
 * invocations require their own expiring-keyword implementation. */
export const S15_V113_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v113";
export const S15_INVOCATION_EARTH_ID = "s15-BG37_891";
export const S15_INVOCATION_WATER_ID = "s15-BG37_890";
export const S15_V113_TAVERN_SPELLS=Object.freeze<readonly TavernSpellDefinition[]>([
  { id:S15_INVOCATION_EARTH_ID, cardId:"BG37_891", name:"土之祈咒",
    tier:2, cost:1, description:"使一个随从获得+3/+3。如果该随从是元素，还会使其获得直到下回合的嘲讽。",
    effect:"invocationEarth", target:"anyMinion", associatedTribes:["elemental"], effectSupport:"complete" },
  { id:S15_INVOCATION_WATER_ID, cardId:"BG37_890", name:"水之祈咒",
    tier:5, cost:1, description:"使一个随从获得+6/+6。如果该随从是元素，还会使其获得直到下回合的圣盾。",
    effect:"invocationWater", target:"anyMinion", associatedTribes:["elemental"], effectSupport:"complete" },
]);
