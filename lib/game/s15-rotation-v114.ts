import type { TavernSpellDefinition } from "./types.ts";

/** 37.2.2 build 260747; minion pool unchanged. */
export const S15_V114_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v114";
export const S15_INVOCATION_FIRE_ID = "s15-BG37_892";
export const S15_INVOCATION_AIR_ID = "s15-BG37_893";
export const S15_V114_TAVERN_SPELLS=Object.freeze<readonly TavernSpellDefinition[]>([
  { id:S15_INVOCATION_FIRE_ID, cardId:"BG37_892", name:"火之祈咒",
    tier:3, cost:1, description:"使一个随从获得+4/+4。如果该随从是元素，还会使其获得直到下回合的复生。",
    effect:"invocationFire", target:"anyMinion", associatedTribes:["elemental"], effectSupport:"complete" },
  { id:S15_INVOCATION_AIR_ID, cardId:"BG37_893", name:"气之祈咒",
    tier:4, cost:1, description:"使一个随从获得+5/+5。如果该随从是元素，还会使其获得直到下回合的风怒。",
    effect:"invocationAir", target:"anyMinion", associatedTribes:["elemental"], effectSupport:"complete" },
]);
