import type { MinionDefinition } from "./types.ts";

/** Effective build 260747: buying low-cost Gold offers grows Pirates. */
export const S15_V86_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v86";
export const S15_FREEBOOTER_ID="s15-BG37_033";
export const S15_V86_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {
    id:S15_FREEBOOTER_ID,cardId:"BG37_033",goldenCardId:"BG37_033_G",
    name:"自由斗士",tier:5,tribe:"pirate",tribes:["pirate"],attack:6,health:6,
    printedMechanics:["TRIGGER_VISUAL"],
    description:"每当你购买消耗为（2）或以下的牌，使你的海盗获得+5/+5。",
    goldenDescription:"每当你购买消耗为（2）或以下的牌，使你的海盗获得+5/+5，触发两次。",
    afterCheapGoldPurchase:{maximumCost:2,tribe:"pirate",attack:5,health:5},
    effectSupport:"complete",collectible:true,
  },
]);
