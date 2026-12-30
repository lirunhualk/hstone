import {hasV189Rules} from "./s15-rotation-v189.ts";
/** Official 37.2.2 solo armor adjustments for the four still-mismatched,
 * fully playable local heroes. Only initial versioned hero assignment changes. */
export const S15_V188_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v188";
export const S15_V188_HERO_ARMOR=Object.freeze({
  "hero-bg20-100":20, // Rokara, 18 -> 20
  "hero-tb-02":16, // Galakrond, 18 -> 16
  "hero-tb-59":16, // Aranna, 12 -> 16
  "hero-greybough":18, // Greybough, 16 -> 18
} as const);
export function hasV188Rules(version:unknown):boolean{return version===S15_V188_ROSTER_VERSION||hasV189Rules(version);}
export function v188HeroArmor(version:unknown,id:string):number|undefined{
  return hasV188Rules(version)&&Object.hasOwn(S15_V188_HERO_ARMOR,id)
    ? S15_V188_HERO_ARMOR[id as keyof typeof S15_V188_HERO_ARMOR]:undefined;
}
