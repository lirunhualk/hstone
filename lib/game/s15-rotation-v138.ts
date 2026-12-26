import type { MinionDefinition } from "./types.ts";

/** 37.2.2 / build 260747: ordinary solo Neutral. */
export const S15_V138_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v138";
export const S15_TEMPLE_KEEPER_ID="s15-BG37_312";
export const S15_V138_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {id:S15_TEMPLE_KEEPER_ID,cardId:"BG37_312",goldenCardId:"BG37_312_G",
    name:"神殿守卫",tier:5,tribe:"neutral",tribes:[],attack:6,health:8,
    description:"发动（0）：直到下回合，使另一个随从获得2个随机额外关键词。",
    goldenDescription:"发动（0）：直到下回合，使另一个随从获得4个随机额外关键词。",
    activate:{kind:"grantTemporaryBonusKeywords",cost:0},effectSupport:"complete",collectible:true},
]);
