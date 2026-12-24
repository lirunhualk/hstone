import type { MinionDefinition } from "./types.ts";
export const S15_V89_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v89";
export const S15_COLOSSUS_ID="s15-BG37_039";
export const S15_V89_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {
    id:S15_COLOSSUS_ID,cardId:"BG37_039",goldenCardId:"BG37_039_G",name:"萨隆邪铁巨怪",
    tier:4,tribe:"undead",tribes:["undead"],attack:4,health:6,
    printedMechanics:["TRIGGER_VISUAL"],
    description:"每当你即将召唤放不下的随从，使你生命值最高的随从获得+12/+12。",
    goldenDescription:"每当你即将召唤放不下的随从，使你生命值最高的随从获得+24/+24。",
    onFriendlySummonOverflowToHighestHealth:{attack:12,health:12},
    effectSupport:"complete",collectible:true,
  },
]);
