import {hasV186Rules} from "./s15-rotation-v186.ts";
/** Official 31.2 / fixed 260747 Exarch Othaar, from v185. */
export const S15_V185_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v185";
export const S15_OTHAAR_HERO_ID = "hero-bg31-006";
export const S15_OTHAAR_POWER_ID = "hero-power-bg31_hero_006p";
export const S15_OTHAAR_DESCRIPTION = "你购买的下一张酒馆法术牌消耗的铸币减少（1）枚。（第3回合解锁。）";
export const S15_OTHAAR_ARMOR = 15;
export function hasV185Rules(version:unknown):boolean {return version===S15_V185_ROSTER_VERSION||hasV186Rules(version);}
