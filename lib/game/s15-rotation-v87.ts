import type { MinionDefinition } from "./types.ts";

/** Effective build 260747: the chosen defender generates Tavern spells. */
export const S15_V87_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v87";
export const S15_NAPPER_ID="s15-BG37_006";
export const S15_V87_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {
    id:S15_NAPPER_ID,cardId:"BG37_006",goldenCardId:"BG37_006_G",
    name:"散漫的睡魔",tier:5,tribe:"demon",tribes:["demon"],attack:6,health:5,resilient:true,
    printedMechanics:["KEYWORD_RESILIENT","TRIGGER_VISUAL"],
    description:"坚韧。每当本随从被攻击时，随机获取一张酒馆法术牌。",
    goldenDescription:"坚韧。每当本随从被攻击时，随机获取2张酒馆法术牌。",
    whenAttackedGainTavernSpell:1,effectSupport:"complete",collectible:true,
  },
]);
