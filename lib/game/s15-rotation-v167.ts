import {hasV168Rules} from "./s15-rotation-v168.ts";
import type {MinionDefinition} from "./types.ts";

/** Build 260747: the Tier 7 Slab is now a free, manual, player-bound activation. */
export const S15_V167_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v167";
export const S15_STONE_AGE_SLAB_ID="s15-BG34_950";
export function hasV167Rules(version:unknown):boolean{return version===S15_V167_ROSTER_VERSION||hasV168Rules(version);}
export const S15_V167_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {id:S15_STONE_AGE_SLAB_ID,cardId:"BG34_950",goldenCardId:"BG34_950_G",name:"石器时代顽石",
    tier:7,tribe:"elemental",tribes:["elemental"],attack:10,health:10,
    description:"发动（0）：使你在本回合中购买的下一个随从获得+30/+30并使其属性值翻倍。",
    goldenDescription:"发动（0）：使你在本回合中购买的下一个随从获得+30/+30并使其属性值变为三倍。",
    activate:{kind:"armSlabPurchase",cost:0},effectSupport:"complete",collectible:false},
]);
