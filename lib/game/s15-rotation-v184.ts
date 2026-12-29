import {hasV185Rules} from "./s15-rotation-v185.ts";
/** Official 33.6 / fixed 260747 Skycap'n Kragg solo Hero Power, from v184. */
export const S15_V184_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v184";
export const S15_KRAGG_HERO_ID = "hero-tb-68";
export const S15_KRAGG_POWER_ID = "hero-power-tb_baconshop_hp_076";
export const S15_KRAGG_DESCRIPTION = "获得2枚铸币。每回合都会提高1枚。（每局对战限一次。）";
export const S15_KRAGG_ARMOR = 14;
export function hasV184Rules(version:unknown):boolean {return version===S15_V184_ROSTER_VERSION||hasV185Rules(version);}
