import type { GameState, PlayerState } from "./types.ts";
import {
  FROSTLAMP_BONUS_ROUNDS,
  FROSTLAMP_SEASON_ID,
} from "./frostlamp-season.ts";
import { getSystemEventDefinition } from "./lobby-systems.ts";

export function baseRecruitGoldForRound(state: GameState): number {
  const bonusGold =
    state.season === FROSTLAMP_SEASON_ID &&
    FROSTLAMP_BONUS_ROUNDS.some((round) => round === state.round)
      ? 1
      : 0;
  if (
    state.lobbySystemsEnabled &&
    state.systemEventId &&
    getSystemEventDefinition(state.systemEventId).effect === "refundTrick"
  ) {
    return state.round + bonusGold;
  }
  return state.round + 2 + bonusGold;
}

export function recruitGoldCapacity(
  state: GameState,
  player: PlayerState,
): number {
  const maxGoldBonus = Math.max(0, player.maxGold - 10);
  return Math.min(player.maxGold, baseRecruitGoldForRound(state) + maxGoldBonus);
}
