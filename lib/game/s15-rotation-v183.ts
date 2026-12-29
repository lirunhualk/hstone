import {hasV184Rules} from "./s15-rotation-v184.ts";
/** Official 37.2.2 Reno Jackson solo Hero Power, available from v183. */
export const S15_V183_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v183";
export const S15_RENO_HERO_ID = "hero-tb-41";
export const S15_RENO_POWER_ID = "hero-power-tb_baconshop_hp_046";
export const S15_RENO_DESCRIPTION = "每局对战限一次。使一个友方随从变为金色。";
export const S15_RENO_ARMOR = 10;
export function hasV183Rules(version: unknown): boolean {
  return version === S15_V183_ROSTER_VERSION || hasV184Rules(version);
}
