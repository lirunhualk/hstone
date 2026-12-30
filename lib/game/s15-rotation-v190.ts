import {hasV191Rules} from "./s15-rotation-v191.ts";
import type {TavernSpellDefinition} from "./types.ts";
export const S15_V190_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v190";
export const S15_TUMULTUOUS_GROWTH_ID="tavern-spell-tumultuous-growth-v190";
export const S15_TUMULTUOUS_GROWTH:Readonly<TavernSpellDefinition>=Object.freeze({
  id:S15_TUMULTUOUS_GROWTH_ID,cardId:"BG37_901",name:"剧烈生长",tier:4,cost:2,
  description:"选择一个随从。随机施放2个酒馆法术（尽可能以其为目标）。",
  effect:"tumultuousGrowth",target:"anyMinion",effectSupport:"complete",
});
export function hasV190Rules(version:unknown):boolean{return version===S15_V190_ROSTER_VERSION||hasV191Rules(version);}
