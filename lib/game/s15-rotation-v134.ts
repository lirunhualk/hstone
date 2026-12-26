import type { MinionDefinition } from "./types.ts";

/** 37.2.2, build 260747: ordinary solo Dragon engine. */
export const S15_V134_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v134";
export const S15_SCALED_SOVEREIGN_ID="s15-BG37_011";
export const S15_ACTIVATION_USED_ROUND_COUNTER="s15ActivationUsedRound";
export const S15_V134_RETIRED=Object.freeze(["BG33_240"]);
export const S15_V134_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {id:S15_SCALED_SOVEREIGN_ID,cardId:"BG37_011",goldenCardId:"BG37_011_G",
    name:"鳞甲龙君",tier:6,tribe:"dragon",tribes:["dragon"],attack:5,health:7,
    description:"发动（2）：施放巨龙风暴。在你使用一张龙牌后，复原此效果。",
    goldenDescription:"发动（2）：施放巨龙风暴，触发两次。在你使用一张龙牌后，复原此效果。",
    activate:{kind:"castDragonstorm",cost:2,refreshAfterPlayedTribe:"dragon"},
    printedMechanics:["TRIGGER_VISUAL"],effectSupport:"complete",collectible:true},
]);
