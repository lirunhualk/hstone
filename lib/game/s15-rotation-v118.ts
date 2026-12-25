import type { MinionDefinition } from "./types.ts";

/** Effective S15 37.2.2, 260747 ordinary solo pool. */
export const S15_V118_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v118";
export const S15_GHASTCOILER_ID = "s15-BGS_008";
export const S15_V118_RETIRED = Object.freeze(["ghastcoiler"]);
export const S15_V118_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: S15_GHASTCOILER_ID, cardId: "BGS_008", goldenCardId: "TB_BaconUps_057",
    name: "阴森巨蟒", tier: 5, tribe: "beast", tribes: ["beast"], attack: 7, health: 7,
    printedMechanics: ["DEATHRATTLE"],
    description: "亡语：随机召唤两个亡语随从。",
    goldenDescription: "亡语：随机召唤四个亡语随从。",
    deathrattle: [{ kind: "summonRandomDeathrattle", count: 2 }],
    effectSupport: "complete", collectible: true,
  },
]);
