import type { MinionDefinition } from "./types.ts";

/** S15 returning Demon, build 260747. */
export const S15_V105_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v105";
export const S15_BATTY_TERRORGUARD_ID = "s15-BG31_871";
export const S15_V105_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id:S15_BATTY_TERRORGUARD_ID,cardId:"BG31_871",goldenCardId:"BG31_871_G",
    name:"狂蝠恐惧卫士",tier:6,tribe:"demon",tribes:["demon"],attack:6,health:2,
    printedMechanics:["TRIGGER_VISUAL"],
    description:"在你施放一个酒馆法术后，另一个友方恶魔会吞食酒馆中的一个随从以获得其属性值。",
    goldenDescription:"在你施放一个酒馆法术后，另一个友方恶魔会吞食酒馆中的一个随从以获得其双倍属性值。",
    afterTavernSpellCast:[{kind:"otherDemonConsumesShop"}],
    effectSupport:"complete",collectible:true,
  },
]);
