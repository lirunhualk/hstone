import {isV240TrinketAvailable} from "./s15-rotation-v240.ts";
import {hasV182Rules} from "./s15-rotation-v182.ts";
/** Fixed current 260747: seven ordinary Quilboar retirees and the officially removed
 * Surveyor Portrait. Leave the still-granting local Scrapsmith Portrait and Naga-linked
 * Pufferquil untouched; preserve all historical prints and native token definitions. */
export const S15_V181_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v181";
export const S15_V181_RETIRED_MINION_IDS=Object.freeze([
  "BG20_301","BG32_430","BG30_121","BG23_018","BG28_633","BG35_437","BG26_157",
] as const);
export const S15_V181_RETIRED_TRINKET_CARD_ID="BG30_MagicItem_943";
export function hasV181Rules(version:unknown):boolean{return version===S15_V181_ROSTER_VERSION||hasV182Rules(version);}
export function isV181RetiredMinion(id:unknown):boolean{return S15_V181_RETIRED_MINION_IDS.some(retired=>id===retired);}
export function isV181TrinketAvailable(version:unknown,cardId:unknown):boolean{return (!hasV181Rules(version)||cardId!==S15_V181_RETIRED_TRINKET_CARD_ID)&&isV240TrinketAvailable(version,cardId);}
