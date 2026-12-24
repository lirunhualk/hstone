import type { MinionDefinition } from "./types.ts";
export const S15_V94_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v94";
export const S15_HOSTILE_HAGGLER_ID="s15-BG37_031";
export const S15_V94_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {
    id:S15_HOSTILE_HAGGLER_ID,cardId:"BG37_031",goldenCardId:"BG37_031_G",name:"恶意砍价者",
    tier:2,tribe:"pirate",tribes:["pirate"],attack:3,health:4,printedMechanics:["TRIGGER_VISUAL"],
    description:"在你的回合开始时，随机使酒馆中两张牌的消耗减少（1）枚。",
    goldenDescription:"在你的回合开始时，随机使酒馆中两张牌的消耗减少（2）枚。",
    startOfTurnShopDiscount:{count:2,amount:1},effectSupport:"complete",collectible:true,
  },
]);
