import type { MinionDefinition } from "./types.ts";

/** Two independently verified prints from 37.2.2 build 260747. Earlier
 * rosters retain the two replaced minions and their original effects.
 */
export const S15_RETIRED_V56=Object.freeze(["BG26_135","BG25_806"]);
export const S15_ROTATION_V56=Object.freeze<readonly MinionDefinition[]>([
  {
    id:"s15-BG37_238",cardId:"BG37_238",goldenCardId:"BG37_238_G",
    name:"廉价船员",tier:1,tribe:"pirate",tribes:["pirate"],attack:2,health:2,
    description:"嘲讽。本随从消耗的铸币为（2）枚。",goldenDescription:"嘲讽。本随从消耗的铸币为（2）枚。",
    printedMechanics:["TAUNT"],taunt:true,printedPurchaseCost:2,
    effectSupport:"complete",collectible:true,
  },
  {
    id:"s15-BG37_326",cardId:"BG37_326",goldenCardId:"BG37_326_G",
    name:"飞猴",tier:3,tribe:"beast",tribes:["beast"],attack:4,health:4,
    description:"亡语：获取2张香蕉果盘。",goldenDescription:"亡语：获取4张香蕉果盘。",
    printedMechanics:["DEATHRATTLE"],
    deathrattle:[{kind:"gainTavernSpell",definitionId:"tavern-spell-tavern-dish-banana",count:2,goldenMode:"doubleCount"}],
    effectSupport:"complete",collectible:true,
  },
]);
