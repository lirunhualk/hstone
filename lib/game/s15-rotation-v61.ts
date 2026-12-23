import type { MinionDefinition } from "./types.ts";

/** First versioned normal Tavern Spell batch, pinned to 37.2.2 (260747). */
export const S15_V61_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v61";
export const S15_SANCTIFY_ID = "s15-tavern-spell-sanctify";
export const S15_EYES_OF_EARTH_MOTHER_ID = "s15-tavern-spell-eyes-of-earth-mother";

export const S15_RETIRED_V61 = Object.freeze(["BG33_809"]);
export const S15_ROTATION_V61: readonly MinionDefinition[] = Object.freeze([
  {
    id:"s15-BG33_809",cardId:"BG33_809",goldenCardId:"BG33_809_G",
    name:"神圣火花机器人",tier:4,tribe:"mech",tribes:["mech"],attack:4,health:1,
    taunt:true,divineShield:true,description:"嘲讽。圣盾。亡语：获取一张圣洁庇护。",
    goldenDescription:"嘲讽。圣盾。亡语：获取2张圣洁庇护。",
    printedMechanics:["DEATHRATTLE","DIVINE_SHIELD","TAUNT"],
    deathrattle:[{kind:"gainTavernSpell",definitionId:S15_SANCTIFY_ID,count:1,goldenMode:"doubleCount"}],
    collectible:true,effectSupport:"complete",
  },
]);
