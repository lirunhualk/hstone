import type { MinionDefinition, TavernSpellDefinition, GainRandomTavernSpellEffect } from "./types.ts";
import { S15_INVOCATION_EARTH_ID, S15_INVOCATION_WATER_ID } from "./s15-rotation-v113.ts";
import { S15_INVOCATION_FIRE_ID, S15_INVOCATION_AIR_ID } from "./s15-rotation-v114.ts";

/** 37.2.2 fixed 260747; the four printed Invocations are fully implemented in v114. */
export const S15_V115_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v115";
export const S15_COMMAND_ELEMENTS_ID = "s15-BG37_894";
export const S15_THUNDER_KNIGHT_ID = "s15-BG37_013";
export const S15_TSUNAMI_SURFER_ID = "s15-BG37_015";
export const S15_EFFUSIVE_DANCER_ID = "s15-BG37_016";
/** Deterministic grant order, ascending Tavern tier; no extra RNG or pool draws. */
export const S15_INVOCATION_IDS=Object.freeze([S15_INVOCATION_EARTH_ID,S15_INVOCATION_FIRE_ID,S15_INVOCATION_AIR_ID,S15_INVOCATION_WATER_ID]);
export const S15_V115_TAVERN_SPELLS=Object.freeze<readonly TavernSpellDefinition[]>([
  { id:S15_COMMAND_ELEMENTS_ID, cardId:"BG37_894", name:"号令元素", tier:5, cost:3,
    description:"获取全部4张元素祈咒。", effect:"commandTheElements", target:"none", associatedTribes:["elemental"], effectSupport:"complete" },
]);
const gainInvocation:GainRandomTavernSpellEffect={kind:"gainRandomTavernSpell",count:1,filter:{definitionIds:S15_INVOCATION_IDS},goldenMode:"doubleCount"};
export const S15_V115_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  { id:S15_THUNDER_KNIGHT_ID, cardId:"BG37_013", goldenCardId:"BG37_013_G", name:"雷霆骑士",
    tier:5, tribe:"elemental", tribes:["elemental"], attack:5, health:5,
    description:"当你出售本随从时，获取一张号令元素。", goldenDescription:"当你出售本随从时，获取2张号令元素。",
    afterSold:[{kind:"gainTavernSpell",definitionId:S15_COMMAND_ELEMENTS_ID,count:1,goldenMode:"doubleCount"}],
    effectSupport:"complete",collectible:true },
  { id:S15_TSUNAMI_SURFER_ID, cardId:"BG37_015", goldenCardId:"BG37_015_G", name:"海啸冲浪者",
    tier:3, tribe:"elemental", tribes:["elemental"], attack:3, health:3,printedMechanics:["END_OF_TURN_TRIGGER"],
    description:"在你的回合结束时，随机获取一张元素祈咒。", goldenDescription:"在你的回合结束时，随机获取2张元素祈咒。",
    endOfTurn:gainInvocation,effectSupport:"complete",collectible:true },
  { id:S15_EFFUSIVE_DANCER_ID, cardId:"BG37_016", goldenCardId:"BG37_016_G", name:"热火舞者",
    tier:4, tribe:"elemental", tribes:["elemental"], attack:4, health:4,printedMechanics:["BATTLECRY","DEATHRATTLE"],
    description:"战吼，亡语：随机获取一张元素祈咒。", goldenDescription:"战吼，亡语：随机获取2张元素祈咒。",
    battlecry:[gainInvocation],deathrattle:[gainInvocation],effectSupport:"complete",collectible:true },
]);
