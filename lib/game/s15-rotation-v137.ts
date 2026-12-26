import type { MinionDefinition } from "./types.ts";

/** 37.2.2 / build 260747: current ordinary solo Pirate. */
export const S15_V137_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v137";
export const S15_CROOKED_BANKER_ID="s15-BG37_231";
export const S15_V137_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {id:S15_CROOKED_BANKER_ID,cardId:"BG37_231",goldenCardId:"BG37_231_G",
    name:"违规的银行职员",tier:4,tribe:"pirate",tribes:["pirate"],attack:5,health:6,
    description:"发动（1）：酒馆中卡牌消耗的铸币减少（1）枚。",
    goldenDescription:"发动（1）：酒馆中卡牌消耗的铸币减少（2）枚。",
    activate:{kind:"discountCurrentTavern",cost:1},effectSupport:"complete",collectible:true},
]);
