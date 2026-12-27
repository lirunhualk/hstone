import {hasV162Rules} from "./s15-rotation-v162.ts";
import type { TavernSpellDefinition } from "./types.ts";

/** Fixed 260747 print, including the 36.4 fix for Tavern targets. */
export const S15_V161_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v161";
export const S15_WINNERS_BREAD_ID = "s15-BG36_883";
export function hasV161Rules(version:unknown):boolean { return version===S15_V161_ROSTER_VERSION||hasV162Rules(version); }
export const S15_WINNERS_BREAD: TavernSpellDefinition = Object.freeze({
  id:S15_WINNERS_BREAD_ID,cardId:"BG36_883",name:"赢家的面包",tier:2,cost:2,
  description:"使一个随从获得+2/+3。如果你赢得了下一场战斗，在你的下个回合开始时再使其获得+4/+6。",
  effect:"winnersBread",target:"anyMinion",effectSupport:"complete",
});
