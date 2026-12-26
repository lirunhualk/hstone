import type { MinionDefinition } from "./types.ts";

/** 37.2.2 / build 260747: ordinary solo Undead. */
export const S15_V139_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v139";
export const S15_OSSIFIER_ID="s15-BG37_110";
export const OSSIFIER_CASTS_COUNTER="ossifierTargetedSpellsThisTurn";
export const S15_V139_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {id:S15_OSSIFIER_ID,cardId:"BG37_110",goldenCardId:"BG37_110_G",
    name:"化骨亡灵",tier:4,tribe:"undead",tribes:["undead"],attack:4,health:4,
    description:"每当你对本随从施放法术，召唤一个1/1的骷髅（每回合限3次。）",
    goldenDescription:"每当你对本随从施放法术，召唤两个1/1的骷髅（每回合限3次。）",
    effectSupport:"complete",collectible:true},
]);
