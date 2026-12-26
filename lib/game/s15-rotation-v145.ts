import { S15_V146_ROSTER_VERSION } from "./s15-rotation-v146.ts";
import type { MinionDefinition } from "./types.ts";

/** S15 fixed build 260747: actual visible shop transfer, never a purchase. */
export const S15_V145_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v145";
export function hasV145Rules(version:unknown):boolean { return version===S15_V145_ROSTER_VERSION||version===S15_V146_ROSTER_VERSION; }
export const S15_DECOY_CONJURER_ID="s15-BG36_354";
export const S15_V145_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {id:S15_DECOY_CONJURER_ID,cardId:"BG36_354",goldenCardId:"BG36_354_G",
    name:"迷诱咒术师",tier:2,tribe:"neutral",tribes:[],attack:3,health:4,
    description:"发动（2）：偷取酒馆中攻击力最高的随从牌。",
    goldenDescription:"发动（2）：偷取酒馆中攻击力最高的2张随从牌。",
    activate:{kind:"stealHighestAttackMinions",cost:2},effectSupport:"complete",collectible:true},
]);
