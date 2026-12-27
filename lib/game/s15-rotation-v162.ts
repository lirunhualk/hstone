import {hasV163Rules} from "./s15-rotation-v163.ts";
import type { MinionDefinition } from "./types.ts";

/** Fixed build 260747: the two locale prints agree on any friendly minion,
 * not only Elementals. Golden repeats two independent stat packets. */
export const S15_V162_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v162";
export const S15_DRIFTAWAY_DJINNI_ID="s15-BG37_887";
export function hasV162Rules(version:unknown):boolean{return version===S15_V162_ROSTER_VERSION||hasV163Rules(version);}
export const S15_V162_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {id:S15_DRIFTAWAY_DJINNI_ID,cardId:"BG37_887",goldenCardId:"BG37_887_G",name:"飘荡灯神",
    tier:3,tribe:"elemental",tribes:["elemental"],attack:6,health:5,
    description:"每当一个友方随从获得一个额外关键词，获得+3/+4。",
    goldenDescription:"每当一个友方随从获得一个额外关键词，获得+3/+4，触发两次。",
    afterFriendlyGainsBonusKeyword:{attack:3,health:4},effectSupport:"complete",collectible:true},
]);
