import type { MinionDefinition } from "./types.ts";

/** Effective build 260747: permanent Undead army growth on actual friendly Deathrattle deaths. */
export const S15_V88_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v88";
export const S15_SHADE_ID="s15-BG37_876";
export const S15_V88_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {
    id:S15_SHADE_ID,cardId:"BG37_876",goldenCardId:"BG37_876_G",
    name:"被缚的影魔",tier:5,tribe:"undead",tribes:["undead"],attack:4,health:8,
    printedMechanics:["TRIGGER_VISUAL"],
    description:"每当一个友方亡语随从死亡，你的亡灵在本局对战中拥有+3攻击力（无论它们在哪）。",
    goldenDescription:"每当一个友方亡语随从死亡，你的亡灵在本局对战中拥有+6攻击力（无论它们在哪）。",
    afterFriendlyDied:{deathrattle:true,effects:[{kind:"improveUndeadArmy",attack:3,health:0}]},
    effectSupport:"complete",collectible:true,
  },
]);
