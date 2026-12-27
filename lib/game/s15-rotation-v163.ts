import {hasV164Rules} from "./s15-rotation-v164.ts";
import type { MinionDefinition } from "./types.ts";

/** Fixed 260747 ordinary and golden prints: any friendly fresh Bonus Keyword
 * buffs every living friendly, including the source; golden repeats twice. */
export const S15_V163_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v163";
export const S15_DESERT_DUELIST_ID="s15-BG37_888";
export function hasV163Rules(version:unknown):boolean{return version===S15_V163_ROSTER_VERSION||hasV164Rules(version);}
export const S15_V163_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {id:S15_DESERT_DUELIST_ID,cardId:"BG37_888",goldenCardId:"BG37_888_G",name:"沙漠决斗者",
    tier:6,tribe:"elemental",tribes:["elemental"],attack:6,health:6,
    description:"每当一个友方随从获得一个额外关键词，使你的随从获得+6/+6。",
    goldenDescription:"每当一个友方随从获得一个额外关键词，使你的随从获得+6/+6，触发两次。",
    afterFriendlyGainsBonusKeyword:{attack:6,health:6,target:"allFriendly"},effectSupport:"complete",collectible:true},
]);
