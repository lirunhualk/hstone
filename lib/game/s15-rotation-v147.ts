import { S15_V148_ROSTER_VERSION } from "./s15-rotation-v148.ts";
import type { MinionDefinition } from "./types.ts";

/** S15 fixed build 260747: a real ordinary Tier 4 discovery/pivot card. */
export const S15_V147_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v147";
export function hasV147Rules(version:unknown):boolean { return version===S15_V147_ROSTER_VERSION||version===S15_V148_ROSTER_VERSION; }
export const S15_REEF_EXPLORER_ID="s15-BG23_016";
export const S15_V147_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {id:S15_REEF_EXPLORER_ID,cardId:"BG23_016",goldenCardId:"BG23_016_G",
    name:"海礁探险者",tier:4,tribe:"neutral",tribes:[],attack:3,health:3,
    description:"战吼：发现你尚未控制的一个类型的一张随从牌。",
    goldenDescription:"战吼：发现你尚未控制的一个类型的2张随从牌。",
    interactiveBattlecry:{kind:"discoverMinion",discoverUncontrolledTribes:true,goldenMode:"repeat"},
    effectSupport:"complete",collectible:true},
]);
