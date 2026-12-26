import { hasV151Rules } from "./s15-rotation-v151.ts";
/** 36.6.3 prints retained for explicit generation after 37.2 pool removal. */
export const S15_V150_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v150";
export const S15_BUTCHERING_ID = "s15-BG28_604";
export const S15_BLOOD_GEM_BARRAGE_ID = "s15-BG34_689";
export const S15_V150_GENERATED_ONLY_PRINTS = Object.freeze([
  { oldId: "tavern-spell-slaughter", newId: S15_BUTCHERING_ID },
  { oldId: "tavern-spell-blood-gem-barrage", newId: S15_BLOOD_GEM_BARRAGE_ID },
]);
export function hasV150Rules(version: unknown): boolean {
  return version === S15_V150_ROSTER_VERSION || hasV151Rules(version);
}
