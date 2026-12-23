import { normalizePersistedGameState } from "./save.ts";
import type { GameState } from "./types.ts";

/** Each earlier client knows only its own active key. Older storage namespaces
 * are read-only fallbacks, including on rollback. */
export const ACTIVE_GAME_SAVE_KEY = "hearthstone-battlegrounds-local.save.v11.rotation.v77";
export const V76_GAME_SAVE_KEY = "hearthstone-battlegrounds-local.save.v11.rotation.v76";
export const V75_GAME_SAVE_KEY = "hearthstone-battlegrounds-local.save.v11.rotation.v75";
export const V74_GAME_SAVE_KEY = "hearthstone-battlegrounds-local.save.v11.rotation.v74";
export const V73_GAME_SAVE_KEY = "hearthstone-battlegrounds-local.save.v11.rotation.v73";
export const V72_GAME_SAVE_KEY = "hearthstone-battlegrounds-local.save.v11.rotation.v72";
export const V71_GAME_SAVE_KEY = "hearthstone-battlegrounds-local.save.v11.rotation.v71";
export const V70_GAME_SAVE_KEY = "hearthstone-battlegrounds-local.save.v11.rotation.v70";
export const V69_GAME_SAVE_KEY = "hearthstone-battlegrounds-local.save.v11.rotation.v69";
export const V68_GAME_SAVE_KEY = "hearthstone-battlegrounds-local.save.v11.rotation.v68";
export const V67_GAME_SAVE_KEY = "hearthstone-battlegrounds-local.save.v11.rotation.v67";
export const V66_GAME_SAVE_KEY = "hearthstone-battlegrounds-local.save.v11.rotation.v66";
export const V65_GAME_SAVE_KEY = "hearthstone-battlegrounds-local.save.v11.rotation.v65";
export const V64_GAME_SAVE_KEY = "hearthstone-battlegrounds-local.save.v11.rotation.v64";
export const V63_GAME_SAVE_KEY = "hearthstone-battlegrounds-local.save.v11.rotation.v63";
export const V62_GAME_SAVE_KEY = "hearthstone-battlegrounds-local.save.v11.rotation.v62";
export const V61_GAME_SAVE_KEY = "hearthstone-battlegrounds-local.save.v11.rotation.v61";
export const V60_GAME_SAVE_KEY = "hearthstone-battlegrounds-local.save.v11.rotation.v60";
export const V59_GAME_SAVE_KEY = "hearthstone-battlegrounds-local.save.v11.rotation.v59";
export const V58_GAME_SAVE_KEY = "hearthstone-battlegrounds-local.save.v11.rotation.v58";
export const V57_GAME_SAVE_KEY = "hearthstone-battlegrounds-local.save.v11.rotation.v57";
export const V56_GAME_SAVE_KEY = "hearthstone-battlegrounds-local.save.v11.rotation.v56";
export const V55_GAME_SAVE_KEY = "hearthstone-battlegrounds-local.save.v11.rotation.v55";
export const V54_GAME_SAVE_KEY = "hearthstone-battlegrounds-local.save.v11.rotation.v54";
export const V53_GAME_SAVE_KEY = "hearthstone-battlegrounds-local.save.v11.rotation";
export const LEGACY_GAME_SAVE_KEY = "hearthstone-battlegrounds-local.save.v11";
export const GAME_SAVE_READ_KEYS = [
  ACTIVE_GAME_SAVE_KEY,
  V76_GAME_SAVE_KEY,
  V75_GAME_SAVE_KEY,
  V74_GAME_SAVE_KEY,
  V73_GAME_SAVE_KEY,
  V72_GAME_SAVE_KEY,
  V71_GAME_SAVE_KEY,
  V70_GAME_SAVE_KEY,
  V69_GAME_SAVE_KEY,
  V68_GAME_SAVE_KEY,
  V67_GAME_SAVE_KEY,
  V66_GAME_SAVE_KEY,
  V65_GAME_SAVE_KEY,
  V64_GAME_SAVE_KEY,
  V63_GAME_SAVE_KEY,
  V62_GAME_SAVE_KEY,
  V61_GAME_SAVE_KEY,
  V60_GAME_SAVE_KEY,
  V59_GAME_SAVE_KEY,
  V58_GAME_SAVE_KEY,
  V57_GAME_SAVE_KEY,
  V56_GAME_SAVE_KEY,
  V55_GAME_SAVE_KEY,
  V54_GAME_SAVE_KEY,
  V53_GAME_SAVE_KEY,
  LEGACY_GAME_SAVE_KEY,
  ...[10, 9, 8, 7, 6, 5].map((version) => `hearthstone-battlegrounds-local.save.v${version}`),
] as const;

interface GameSaveStorage {
  read(key: string): string | null;
  write(key: string, value: string): boolean;
}

/** Never delete a rejected game. Before the new active key is overwritten,
 * retain its exact original bytes under a distinct recovery key. If storage
 * is full or blocked, do not allow an overwrite. Older keys are read-only. */
export function readGameSave(
  storage: GameSaveStorage,
  validate: (value: unknown) => value is GameState,
): { game: GameState | null; canWrite: boolean } {
  let canWrite = true;
  for (const key of GAME_SAVE_READ_KEYS) {
    const raw = storage.read(key);
    if (raw === null) continue;
    try {
      const state = normalizePersistedGameState(JSON.parse(raw));
      if (validate(state)) return { game: state, canWrite };
    } catch {
      // Preserve the original bytes below; a malformed save is not disposable.
    }
    if (key === ACTIVE_GAME_SAVE_KEY) {
      canWrite = false;
      for (let i = 0; i < 100; i += 1) {
        const recoveryKey = `${key}.recovery.${i}`;
        const previous = storage.read(recoveryKey);
        if (previous === raw) {
          canWrite = true;
          break;
        }
        if (previous === null) {
          canWrite = storage.write(recoveryKey, raw);
          break;
        }
      }
    }
  }
  return { game: null, canWrite };
}

export function writeGameSave(
  storage: GameSaveStorage,
  game: GameState,
  canWrite: boolean,
): boolean {
  return canWrite && storage.write(ACTIVE_GAME_SAVE_KEY, JSON.stringify(game));
}
