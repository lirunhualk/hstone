import type { MinionDefinition } from "./types.ts";

/** S15 effective build 260747: spell-driven Murloc hand and warband scaling. */
export const S15_V104_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v104";
export const S15_SHAMANIC_TIDECALLER_ID = "s15-BG36_704";
export const S15_V104_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id:S15_SHAMANIC_TIDECALLER_ID,cardId:"BG36_704",goldenCardId:"BG36_704_G",
    name:"萨满招潮者",tier:5,tribe:"murloc",tribes:["murloc"],attack:6,health:9,
    printedMechanics:["TRIGGER_VISUAL"],
    description:"每当你对一个鱼人施放法术，使你手牌中和场上的鱼人获得+3/+4。",
    goldenDescription:"每当你对一个鱼人施放法术，使你手牌中和场上的鱼人获得+6/+8。",
    afterTribeTargetSpellBuff:{tribe:"murloc",attack:3,health:4},
    effectSupport:"complete",collectible:true,
  },
]);
