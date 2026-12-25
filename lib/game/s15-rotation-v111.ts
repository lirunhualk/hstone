import type { TavernSpellDefinition } from "./types.ts";

/** 37.2.2, fixed HearthstoneJSON build 260747. Minion pool unchanged. */
export const S15_V111_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v111";
export const S15_WEAPONS_FORGE_ID = "s15-BG36_884";
export const S15_WEAPONS_FORGE: TavernSpellDefinition = Object.freeze<TavernSpellDefinition>({
  id: S15_WEAPONS_FORGE_ID, cardId: "BG36_884", name: "武器锻造",
  tier: 4, cost: 2, description: "获取3张尖利箭矢。",
  effect: "weaponsForge", target: "none", effectSupport: "complete",
});
