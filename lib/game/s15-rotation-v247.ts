import {hasV248Rules} from "./s15-rotation-v248.ts";
/** Official 36.2.2 Greater deathrattle/battlecry portrait prices. Existing effects and older saves remain unchanged. */
export const S15_V247_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v247";
export const S15_V247_RIVENDARE_ID="BG30_MagicItem_310";
export const S15_V247_BRONZEBEARD_ID="BG30_MagicItem_418";
export function hasV247Rules(version:unknown):boolean{return version===S15_V247_ROSTER_VERSION||hasV248Rules(version);}
export function isCorePortraitPrice(id:string):boolean{return id===S15_V247_RIVENDARE_ID||id===S15_V247_BRONZEBEARD_ID;}
