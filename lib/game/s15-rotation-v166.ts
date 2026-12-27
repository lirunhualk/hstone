import {hasV167Rules} from "./s15-rotation-v167.ts";
import type { MinionDefinition } from "./types.ts";
/** Build 260747: each genuine friendly bonus-keyword gain plays actual Gems. */
export const S15_V166_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v166";
export const S15_VOIDTOUCHED_GEOPRIESTESS_ID="s15-BG37_034";
export function hasV166Rules(version:unknown):boolean{return version===S15_V166_ROSTER_VERSION||hasV167Rules(version);}
export const S15_V166_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {id:S15_VOIDTOUCHED_GEOPRIESTESS_ID,cardId:"BG37_034",goldenCardId:"BG37_034_G",name:"虚触大地祭司",
    tier:5,tribe:"quilboar",tribes:["quilboar"],attack:6,health:7,
    description:"每当一个友方随从获得一个额外关键词，本随从对你的其他随从各使用2张鲜血宝石。",
    goldenDescription:"每当一个友方随从获得一个额外关键词，本随从对你的其他随从各使用4张鲜血宝石。",
    afterFriendlyGainsBonusKeywordBloodGems:{count:2},effectSupport:"complete",collectible:true},
]);
