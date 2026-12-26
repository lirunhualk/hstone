import { S15_V147_ROSTER_VERSION } from "./s15-rotation-v147.ts";
import type { MinionDefinition } from "./types.ts";

/** S15 fixed build 260747, and the 32.4.2 single-sacrifice correction. */
export const S15_V146_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v146";
export function hasV146Rules(version:unknown):boolean { return version===S15_V146_ROSTER_VERSION||version===S15_V147_ROSTER_VERSION; }
export const S15_MAW_CASTER_ID="s15-BG32_340";
export const S15_V146_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {id:S15_MAW_CASTER_ID,cardId:"BG32_340",goldenCardId:"BG32_340_G",name:"噬渊施法者",
    tier:4,tribe:"undead",tribes:["undead"],attack:4,health:5,
    description:"战吼：消灭一个友方亡灵以发现一张亡灵牌。",
    goldenDescription:"战吼：消灭一个友方亡灵以发现2张亡灵牌。",
    interactiveBattlecry:{kind:"destroyUndeadAndDiscover",goldenMode:"doubleDiscoveries"},
    effectSupport:"complete",collectible:true},
]);
