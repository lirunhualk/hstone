import type { MinionDefinition } from "./types.ts";

/** 37.2.2 / build 260747 ordinary solo Dragon. */
export const S15_V135_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v135";
export const S15_EFFICIENT_ENGINEER_ID="s15-BG31_301";
export const S15_V135_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {id:S15_EFFICIENT_ENGINEER_ID,cardId:"BG31_301",goldenCardId:"BG31_301_G",
    name:"高效机师",tier:5,tribe:"dragon",tribes:["dragon"],attack:5,health:6,
    description:"发动（1）：触发另一个友方随从的回合结束时效果。",
    goldenDescription:"发动（1）：触发另一个友方随从的回合结束时效果，触发两次。",
    activate:{kind:"triggerEndOfTurn",cost:1},effectSupport:"complete",collectible:true},
]);
