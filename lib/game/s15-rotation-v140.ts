import type { MinionDefinition } from "./types.ts";

/** Official 37.2.2, build 260747. Growth occurs on actual summon or overflow. */
export const S15_V140_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v140";
export const S15_THUNDERING_ABOMINATION_ID="s15-BG30_124";
export const S15_V140_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {id:S15_THUNDERING_ABOMINATION_ID,cardId:"BG30_124",goldenCardId:"BG30_124_G",
    name:"雷鸣憎恶",tier:5,tribe:"undead",tribes:["undead"],attack:2,health:6,
    description:"每当你召唤一个亡灵，永久获得+3/+3。（如果放不下，改为+9/+9！）",
    goldenDescription:"每当你召唤一个亡灵，永久获得+6/+6。（如果放不下，改为+18/+18！）",
    selfGrowthOnFriendlySummon:{tribe:"undead",attack:3,health:3,overflowAttack:9,overflowHealth:9},
    effectSupport:"complete",collectible:true},
]);
