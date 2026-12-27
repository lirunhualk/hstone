import {hasV159Rules} from "./s15-rotation-v159.ts";
import type { MinionDefinition } from "./types.ts";

/** S15 37.2.2 fixed build: one selected physical held card exchanged for gems. */
export const S15_V158_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v158";
export const S15_MANGLED_BANDIT_ID="s15-BG28_582";
export function hasV158Rules(version:unknown):boolean{return version===S15_V158_ROSTER_VERSION||hasV159Rules(version);}
export const S15_V158_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {id:S15_MANGLED_BANDIT_ID,cardId:"BG28_582",goldenCardId:"BG28_582_G",name:"重伤的强盗",tier:3,tribe:"quilboar",tribes:["quilboar"],
    attack:3,health:3,description:"发动（0）：弃掉一张牌以获取3张鲜血宝石。",
    goldenDescription:"发动（0）：弃掉一张牌以获取6张鲜血宝石。",
    activate:{kind:"discardHeldCardForBloodGems",cost:0},effectSupport:"complete",collectible:true},
]);
