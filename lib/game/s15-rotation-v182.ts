import {hasV183Rules} from "./s15-rotation-v183.ts";
import type { Tribe } from "./types.ts";

/** 37.2 Hero Lobby Changes, fresh lobbies only. Identity powers are not Hero offers. */
export const S15_V182_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v182";
const PIRATE_LOBBY_BANNED_HERO_IDS = Object.freeze(["hero-sindragosa", "hero-millhouse-manastorm"] as const);

export function hasV182Rules(version: unknown): boolean {
  return version === S15_V182_ROSTER_VERSION || hasV183Rules(version);
}

export function isV182HeroLobbyAvailable(version: unknown, heroId: string, activeTribes: readonly Tribe[]): boolean {
  return !hasV182Rules(version) || !activeTribes.includes("pirate") ||
    !PIRATE_LOBBY_BANNED_HERO_IDS.some(id => id === heroId);
}
