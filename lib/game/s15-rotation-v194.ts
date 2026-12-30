import {hasV195Rules} from "./s15-rotation-v195.ts";
/** Official 36.2 and 36.4.2 solo hero balance, fixed 260747 EN/ZH. */
export const S15_V194_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v194";
export const S15_V194_HERO_ARMOR=Object.freeze({
  "hero-bg20-102":15,
  "hero-capn-hoggarr":14,
  "hero-bg33-001":19,
  "hero-bg34-001":14,
  "hero-sindragosa":10,
  "hero-kaelthas-sunstrider":18,
  "hero-rakanishu":10,
} as const);
export const SAURFANG_POWER="hero-power-bg20_hero_102p";
export const RAKANISHU_POWER="hero-power-light-the-tavern";
export function hasV194Rules(version:unknown):boolean{return version===S15_V194_ROSTER_VERSION||hasV195Rules(version);}
export function v194HeroArmor(version:unknown,id:string):number|undefined{
  return hasV194Rules(version)&&Object.hasOwn(S15_V194_HERO_ARMOR,id)
    ?S15_V194_HERO_ARMOR[id as keyof typeof S15_V194_HERO_ARMOR]:undefined;
}
export function heroGrowthInterval(version:unknown):number{return hasV194Rules(version)?3:4;}
