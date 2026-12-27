import {hasV160Rules} from "./s15-rotation-v160.ts";
import type { TavernSpellDefinition } from "./types.ts";

// Fixed 260747 Solo pool: two mutually exclusive native settlements.
export const S15_V159_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v159";
export const S15_CORRUPTED_COIN_ID="s15-BG36_303";
export function hasV159Rules(version:unknown):boolean{return version===S15_V159_ROSTER_VERSION||hasV160Rules(version);}
export const S15_CORRUPTED_COIN:TavernSpellDefinition=Object.freeze({
  id:S15_CORRUPTED_COIN_ID,cardId:"BG36_303",name:"腐蚀的铸币",tier:5,cost:2,
  description:"获得2枚铸币。如果你弃掉本牌，你的铸币上限提高2枚。",
  effect:"gainTwoGold",target:"none",effectSupport:"complete",
});
