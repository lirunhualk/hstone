import assert from "node:assert/strict";
import test from "node:test";

import {
  isPersistedSecretChoiceInteraction,
  isPersistedPendingCardPlayedEvent,
  persistedGalakrondDiscoverMatchesPlayer,
  persistedSecretChoiceMatchesPlayer,
} from "../lib/game/client-save.ts";
import { ACTIVE_GAME_SAVE_KEY, LEGACY_GAME_SAVE_KEY, V53_GAME_SAVE_KEY, V54_GAME_SAVE_KEY, V55_GAME_SAVE_KEY, V56_GAME_SAVE_KEY, V57_GAME_SAVE_KEY, V58_GAME_SAVE_KEY, V59_GAME_SAVE_KEY, V60_GAME_SAVE_KEY, V61_GAME_SAVE_KEY, V62_GAME_SAVE_KEY, V63_GAME_SAVE_KEY, V64_GAME_SAVE_KEY, V65_GAME_SAVE_KEY, V66_GAME_SAVE_KEY, V67_GAME_SAVE_KEY, V68_GAME_SAVE_KEY, V69_GAME_SAVE_KEY, V70_GAME_SAVE_KEY, V71_GAME_SAVE_KEY, V72_GAME_SAVE_KEY, V73_GAME_SAVE_KEY, V74_GAME_SAVE_KEY, V75_GAME_SAVE_KEY, V76_GAME_SAVE_KEY, readGameSave, writeGameSave } from "../lib/game/client-save-storage.ts";
import { FROSTLAMP_SEASON_ID } from "../lib/game/frostlamp-season.ts";
import { LIVE_ROSTER_VERSION, S15_V53_ROSTER_VERSION, S15_V54_ROSTER_VERSION, S15_V55_ROSTER_VERSION, S15_V56_ROSTER_VERSION, S15_V57_ROSTER_VERSION, S15_V58_ROSTER_VERSION, S15_V59_ROSTER_VERSION, S15_V60_ROSTER_VERSION, S15_V61_ROSTER_VERSION, S15_V62_ROSTER_VERSION, S15_V63_ROSTER_VERSION, S15_V64_ROSTER_VERSION, S15_V65_ROSTER_VERSION, S15_V66_ROSTER_VERSION, S15_V67_ROSTER_VERSION, S15_V68_ROSTER_VERSION, S15_V69_ROSTER_VERSION, S15_V70_ROSTER_VERSION, S15_V71_ROSTER_VERSION, S15_V72_ROSTER_VERSION, S15_V73_ROSTER_VERSION, S15_V74_ROSTER_VERSION, S15_V75_ROSTER_VERSION, S15_V76_ROSTER_VERSION, LIVE_MINION_DEFINITIONS } from "../lib/game/content.ts";
import {
  createGame,
  gameReducer,
  type GameState,
  type PlayerState,
} from "../lib/game/engine.ts";
import type { PendingDiscoverInteraction, Tribe } from "../lib/game/types.ts";

const ALL_TRIBES: Tribe[] = [
  "beast",
  "demon",
  "dragon",
  "elemental",
  "mech",
  "murloc",
  "naga",
  "pirate",
  "quilboar",
  "undead",
];

function humanPlayer(state: GameState): PlayerState {
  const player = state.players.find(
    (candidate) => candidate.id === state.humanPlayerId,
  );
  assert.ok(player);
  return player;
}

function akazamzarakSecretChoice(): GameState {
  let state = createGame(0xc11e17);
  const player = humanPlayer(state);
  player.heroId = "hero-tb-21";
  player.heroPowerId = "hero-power-tb_baconshop_hp_020";
  player.gold = 0;

  state = gameReducer(state, { type: "ACTIVATE_HERO_POWER" });
  assert.equal(state.pendingInteraction?.kind, "secretChoice");
  return state;
}

function galakrondDiscover(): GameState {
  let state = createGame(0x6a22);
  let player = humanPlayer(state);
  state.activeTribes = [...ALL_TRIBES];
  player.heroId = "hero-tb-02";
  player.heroPowerId = "hero-power-tb_baconshop_hp_011";
  player.heroPowerActiveThisTurn = false;
  player.gold = 10;
  const target = player.shop[0];
  assert.ok(target);
  assert.equal(target.tier, 1);
  for (const definitionId of Object.keys(state.pool)) {
    state.pool[definitionId] = 0;
  }
  const tierTwoDefinitions = LIVE_MINION_DEFINITIONS.filter(
    (definition) => definition.tier === 2,
  ).slice(0, 3);
  assert.equal(tierTwoDefinitions.length, 3);
  for (const definition of tierTwoDefinitions) {
    state.pool[definition.id] = 1;
  }
  state = gameReducer(state, {
    type: "ACTIVATE_HERO_POWER",
    targetInstanceId: target.instanceId,
  });
  player = humanPlayer(state);
  assert.equal(player.gold, 9);
  assert.equal(state.pendingInteraction?.kind, "discover");
  return state;
}

test("Secret choice survives a JSON save roundtrip", () => {
  const state = akazamzarakSecretChoice();
  const persistedState = JSON.parse(JSON.stringify(state)) as GameState;
  const persisted: unknown = persistedState.pendingInteraction;

  assert.ok(isPersistedSecretChoiceInteraction(persisted));
  assert.equal(
    persistedSecretChoiceMatchesPlayer(
      persisted,
      humanPlayer(persistedState),
    ),
    true,
  );
});

test("Secret choice rejects a mismatched player", () => {
  const state = akazamzarakSecretChoice();
  const persisted: unknown = JSON.parse(
    JSON.stringify(state.pendingInteraction),
  );
  assert.ok(isPersistedSecretChoiceInteraction(persisted));

  assert.equal(
    persistedSecretChoiceMatchesPlayer(persisted, state.players[1]!),
    false,
  );
});

test("Secret choice rejects an invalid option", () => {
  const state = akazamzarakSecretChoice();
  const persisted = JSON.parse(JSON.stringify(state.pendingInteraction)) as {
    optionIds: string[];
  };
  persisted.optionIds[0] = "not-a-hero-secret";

  assert.equal(isPersistedSecretChoiceInteraction(persisted), false);
});

test("Galakrond shop replacement Discover survives a JSON save roundtrip", () => {
  const persistedState = JSON.parse(
    JSON.stringify(galakrondDiscover()),
  ) as GameState;
  const interaction = persistedState.pendingInteraction;
  assert.ok(interaction?.kind === "discover");
  assert.equal(interaction.destination.kind, "replaceShop");
  assert.equal(
    persistedGalakrondDiscoverMatchesPlayer(
      interaction,
      humanPlayer(persistedState),
      6,
    ),
    true,
  );
});

test("Galakrond save validation rejects the wrong source, filter, or target zone", () => {
  const state = galakrondDiscover();
  const interaction = state.pendingInteraction;
  assert.ok(interaction?.kind === "discover");

  const wrongSource = structuredClone(
    interaction,
  ) as PendingDiscoverInteraction;
  wrongSource.sourceDefinitionId = "not-galakrond";
  assert.equal(
    persistedGalakrondDiscoverMatchesPlayer(
      wrongSource,
      humanPlayer(state),
      6,
    ),
    false,
  );

  const wrongFilter = structuredClone(
    interaction,
  ) as PendingDiscoverInteraction;
  wrongFilter.filter.exactTier = 3;
  assert.equal(
    persistedGalakrondDiscoverMatchesPlayer(
      wrongFilter,
      humanPlayer(state),
      6,
    ),
    false,
  );

  const duplicateOptions = structuredClone(
    interaction,
  ) as PendingDiscoverInteraction;
  duplicateOptions.options[1] = structuredClone(duplicateOptions.options[0]);
  assert.equal(
    persistedGalakrondDiscoverMatchesPlayer(
      duplicateOptions,
      humanPlayer(state),
      6,
    ),
    false,
  );

  const wrongZoneState = structuredClone(state);
  humanPlayer(wrongZoneState).shop = [];
  assert.equal(
    persistedGalakrondDiscoverMatchesPlayer(
      interaction,
      humanPlayer(wrongZoneState),
      6,
    ),
    false,
  );
});


function mockStorage() {
  const map = new Map<string, string>();
  return { map, read: (key: string) => map.get(key) ?? null, write: (key: string, value: string) => { map.set(key, value); return true; } };
}
const validGame = (value: unknown): value is GameState =>
  typeof value === "object" && value !== null && "version" in value && value.version === 11;

test("rotated browser saves restore v52 classic and seasonal bytes without changing rollback key", () => {
  for (const season of [undefined, FROSTLAMP_SEASON_ID]) {
    const storage = mockStorage();
    const old = createGame(0x981405, undefined, season);
    old.round = 5;
    const oldRaw = JSON.stringify(old);
    storage.write(LEGACY_GAME_SAVE_KEY, oldRaw);
    const restored = readGameSave(storage, validGame);
    assert.ok(restored.game);
    assert.equal(restored.game.round, 5);
    assert.equal(restored.game.season, season);
    assert.deepEqual(restored.game.pool, old.pool);
    assert.equal(writeGameSave(storage, restored.game, restored.canWrite), true);
    assert.equal(storage.read(LEGACY_GAME_SAVE_KEY), oldRaw);
    const live = createGame(0x981405, undefined, season, LIVE_ROSTER_VERSION);
    assert.equal(writeGameSave(storage, live, true), true);
    const newRaw = storage.read(ACTIVE_GAME_SAVE_KEY);
    // A pre-rotation client can remove or overwrite only its own key.
    storage.map.delete(LEGACY_GAME_SAVE_KEY);
    assert.equal(storage.read(ACTIVE_GAME_SAVE_KEY), newRaw);
    const resumed = readGameSave(storage, validGame);
    assert.equal(resumed.game?.contentVersion, LIVE_ROSTER_VERSION);
    assert.deepEqual(resumed.game?.pool, live.pool);
  }
});

test("rejected active storage is retained, and an unwritable recovery copy blocks overwrite", () => {
  const storage = mockStorage();
  const invalid = '{"future":true}';
  storage.write(ACTIVE_GAME_SAVE_KEY, invalid);
  const old = createGame(0x981406);
  storage.write(LEGACY_GAME_SAVE_KEY, JSON.stringify(old));
  const failed = readGameSave({ ...storage, write: () => false }, validGame);
  assert.ok(failed.game);
  assert.equal(failed.canWrite, false);
  assert.equal(writeGameSave(storage, old, failed.canWrite), false);
  assert.equal(storage.read(ACTIVE_GAME_SAVE_KEY), invalid);
  const recovered = readGameSave(storage, validGame);
  assert.ok(recovered.game && recovered.canWrite);
  assert.equal(storage.read(ACTIVE_GAME_SAVE_KEY + ".recovery.0"), invalid);
  assert.ok(writeGameSave(storage, recovered.game, recovered.canWrite));
  assert.equal(storage.read(ACTIVE_GAME_SAVE_KEY + ".recovery.0"), invalid);
});


test("v54 storage restores the v53 key and isolates new games from older-client rollback", () => {
  const storage = mockStorage();
  const old = createGame(0x541, undefined, FROSTLAMP_SEASON_ID, S15_V53_ROSTER_VERSION);
  const raw = JSON.stringify(old);
  storage.write(V53_GAME_SAVE_KEY, raw);
  const restored = readGameSave(storage, validGame);
  assert.equal(restored.game?.contentVersion, S15_V53_ROSTER_VERSION);
  assert.ok(restored.game && writeGameSave(storage, restored.game, restored.canWrite));
  assert.equal(storage.read(V53_GAME_SAVE_KEY), raw);
  const live = createGame(0x541, undefined, FROSTLAMP_SEASON_ID, LIVE_ROSTER_VERSION);
  assert.ok(writeGameSave(storage, live, true));
  const liveRaw = storage.read(ACTIVE_GAME_SAVE_KEY);
  storage.map.delete(V53_GAME_SAVE_KEY);
  storage.map.delete(LEGACY_GAME_SAVE_KEY);
  assert.equal(storage.read(ACTIVE_GAME_SAVE_KEY), liveRaw);
  const resumed = readGameSave(storage, validGame);
  assert.equal(resumed.game?.contentVersion, LIVE_ROSTER_VERSION);
  assert.deepEqual(resumed.game?.pool, live.pool);
});

test("v55 storage restores the v54 read-only fallback and isolates the current key", () => {
  const storage = mockStorage();
  const prior = createGame(0x541, undefined, FROSTLAMP_SEASON_ID, S15_V54_ROSTER_VERSION);
  const bytes = JSON.stringify(prior);
  storage.write(V54_GAME_SAVE_KEY,bytes);
  const loaded = readGameSave(storage,validGame);
  assert.equal(loaded.game?.contentVersion,S15_V54_ROSTER_VERSION);
  assert.ok(loaded.game && writeGameSave(storage,loaded.game,loaded.canWrite));
  assert.equal(storage.read(V54_GAME_SAVE_KEY),bytes);
  const current = createGame(0x541,undefined,FROSTLAMP_SEASON_ID,LIVE_ROSTER_VERSION);
  assert.ok(writeGameSave(storage,current,true));
  const liveRaw=storage.read(ACTIVE_GAME_SAVE_KEY);
  storage.map.delete(V54_GAME_SAVE_KEY);
  assert.equal(storage.read(ACTIVE_GAME_SAVE_KEY),liveRaw);
  assert.deepEqual(readGameSave(storage,validGame).game?.pool,current.pool);
});

test("v56 restores the v55 read-only storage fallback",()=>{
  const storage=mockStorage();
  const prior=createGame(0x561,undefined,FROSTLAMP_SEASON_ID,S15_V55_ROSTER_VERSION);
  const raw=JSON.stringify(prior);
  storage.write(V55_GAME_SAVE_KEY,raw);
  const loaded=readGameSave(storage,validGame);
  assert.equal(loaded.game?.contentVersion,S15_V55_ROSTER_VERSION);
  assert.ok(loaded.game && writeGameSave(storage,loaded.game,loaded.canWrite));
  assert.equal(storage.read(V55_GAME_SAVE_KEY),raw);
  const current=createGame(0x561,undefined,FROSTLAMP_SEASON_ID,LIVE_ROSTER_VERSION);
  assert.ok(writeGameSave(storage,current,true));
  storage.map.delete(V55_GAME_SAVE_KEY);
  assert.deepEqual(readGameSave(storage,validGame).game?.pool,current.pool);
});

test("v57 restores v56 without writing to the previous storage key",()=>{
  const storage=mockStorage();
  const prior=createGame(0x571,undefined,FROSTLAMP_SEASON_ID,S15_V56_ROSTER_VERSION);
  const raw=JSON.stringify(prior);
  storage.write(V56_GAME_SAVE_KEY,raw);
  const loaded=readGameSave(storage,validGame);
  assert.equal(loaded.game?.contentVersion,S15_V56_ROSTER_VERSION);
  assert.ok(loaded.game && writeGameSave(storage,loaded.game,loaded.canWrite));
  assert.equal(storage.read(V56_GAME_SAVE_KEY),raw);
  const current=createGame(0x571,undefined,FROSTLAMP_SEASON_ID,LIVE_ROSTER_VERSION);
  assert.ok(writeGameSave(storage,current,true));
  storage.map.delete(V56_GAME_SAVE_KEY);
  assert.deepEqual(readGameSave(storage,validGame).game?.pool,current.pool);
});

test("v58 recovers v57 and leaves the older save bytes untouched",()=>{
  const storage=mockStorage();
  const prior=createGame(0x581,undefined,FROSTLAMP_SEASON_ID,S15_V57_ROSTER_VERSION);
  const raw=JSON.stringify(prior);
  storage.write(V57_GAME_SAVE_KEY,raw);
  const loaded=readGameSave(storage,validGame);
  assert.equal(loaded.game?.contentVersion,S15_V57_ROSTER_VERSION);
  assert.ok(loaded.game && writeGameSave(storage,loaded.game,loaded.canWrite));
  assert.equal(storage.read(V57_GAME_SAVE_KEY),raw);
  const current=createGame(0x581,undefined,FROSTLAMP_SEASON_ID,LIVE_ROSTER_VERSION);
  assert.ok(writeGameSave(storage,current,true));
  storage.map.delete(V57_GAME_SAVE_KEY);
  assert.deepEqual(readGameSave(storage,validGame).game?.pool,current.pool);
});

test("v59 recovers v58 and leaves the older save bytes untouched",()=>{
  const storage=mockStorage();
  const prior=createGame(0x591,undefined,FROSTLAMP_SEASON_ID,S15_V58_ROSTER_VERSION);
  const raw=JSON.stringify(prior);
  storage.write(V58_GAME_SAVE_KEY,raw);
  const loaded=readGameSave(storage,validGame);
  assert.equal(loaded.game?.contentVersion,S15_V58_ROSTER_VERSION);
  assert.ok(loaded.game && writeGameSave(storage,loaded.game,loaded.canWrite));
  assert.equal(storage.read(V58_GAME_SAVE_KEY),raw);
  const current=createGame(0x591,undefined,FROSTLAMP_SEASON_ID,LIVE_ROSTER_VERSION);
  assert.ok(writeGameSave(storage,current,true));
  storage.map.delete(V58_GAME_SAVE_KEY);
  assert.deepEqual(readGameSave(storage,validGame).game?.pool,current.pool);
});

test("v60 recovers v59 and leaves the older save bytes untouched",()=>{
  const storage=mockStorage();
  const prior=createGame(0x601,undefined,FROSTLAMP_SEASON_ID,S15_V59_ROSTER_VERSION);
  const raw=JSON.stringify(prior);
  storage.write(V59_GAME_SAVE_KEY,raw);
  const loaded=readGameSave(storage,validGame);
  assert.equal(loaded.game?.contentVersion,S15_V59_ROSTER_VERSION);
  assert.ok(loaded.game && writeGameSave(storage,loaded.game,loaded.canWrite));
  assert.equal(storage.read(V59_GAME_SAVE_KEY),raw);
  const current=createGame(0x601,undefined,FROSTLAMP_SEASON_ID,LIVE_ROSTER_VERSION);
  assert.ok(writeGameSave(storage,current,true));
  storage.map.delete(V59_GAME_SAVE_KEY);
  assert.deepEqual(readGameSave(storage,validGame).game?.pool,current.pool);
});

test("v61 recovers v60 spell and minion pools and preserves older bytes",()=>{
  const storage=mockStorage();
  const prior=createGame(0x611,undefined,FROSTLAMP_SEASON_ID,S15_V60_ROSTER_VERSION);
  const raw=JSON.stringify(prior);
  storage.write(V60_GAME_SAVE_KEY,raw);
  const loaded=readGameSave(storage,validGame);
  assert.equal(loaded.game?.contentVersion,S15_V60_ROSTER_VERSION);
  assert.ok(loaded.game && writeGameSave(storage,loaded.game,loaded.canWrite));
  assert.equal(storage.read(V60_GAME_SAVE_KEY),raw);
  const current=createGame(0x611,undefined,FROSTLAMP_SEASON_ID,LIVE_ROSTER_VERSION);
  assert.ok(writeGameSave(storage,current,true));
  storage.map.delete(V60_GAME_SAVE_KEY);
  const next=readGameSave(storage,validGame).game;
  assert.deepEqual(next?.pool,current.pool);
  assert.deepEqual(next?.spellPool,current.spellPool);
});

test("v62 recovers v61 with unchanged spell pool bytes and separate new namespace",()=>{
  const storage=mockStorage();
  const prior=createGame(0x621,undefined,FROSTLAMP_SEASON_ID,S15_V61_ROSTER_VERSION);
  const raw=JSON.stringify(prior);
  storage.write(V61_GAME_SAVE_KEY,raw);
  const loaded=readGameSave(storage,validGame);
  assert.equal(loaded.game?.contentVersion,S15_V61_ROSTER_VERSION);
  assert.ok(loaded.game && writeGameSave(storage,loaded.game,loaded.canWrite));
  assert.equal(storage.read(V61_GAME_SAVE_KEY),raw);
  const current=createGame(0x621,undefined,FROSTLAMP_SEASON_ID,LIVE_ROSTER_VERSION);
  assert.ok(writeGameSave(storage,current,true));
  storage.map.delete(V61_GAME_SAVE_KEY);
  const next=readGameSave(storage,validGame).game;
  assert.deepEqual(next?.pool,current.pool);
  assert.deepEqual(next?.spellPool,current.spellPool);
});

test("v63 restores v62 minion and spell pools as historical bytes",()=>{
  const storage=mockStorage();
  const previous=createGame(0x631,undefined,FROSTLAMP_SEASON_ID,S15_V62_ROSTER_VERSION);
  const raw=JSON.stringify(previous);storage.write(V62_GAME_SAVE_KEY,raw);
  const loaded=readGameSave(storage,validGame);
  assert.equal(loaded.game?.contentVersion,S15_V62_ROSTER_VERSION);
  assert.ok(loaded.game && writeGameSave(storage,loaded.game,loaded.canWrite));
  assert.equal(storage.read(V62_GAME_SAVE_KEY),raw);
  const current=createGame(0x631,undefined,FROSTLAMP_SEASON_ID,LIVE_ROSTER_VERSION);
  assert.ok(writeGameSave(storage,current,true));storage.map.delete(V62_GAME_SAVE_KEY);
  const next=readGameSave(storage,validGame).game;
  assert.deepEqual(next?.pool,current.pool);
  assert.deepEqual(next?.spellPool,current.spellPool);
});

test("v64 recovers v63 with saved pool and preserves historical bytes in separate namespace",()=>{
  const storage=mockStorage(),previous=createGame(0x641,undefined,FROSTLAMP_SEASON_ID,S15_V63_ROSTER_VERSION);
  const raw=JSON.stringify(previous);storage.write(V63_GAME_SAVE_KEY,raw);
  const loaded=readGameSave(storage,validGame);
  assert.equal(loaded.game?.contentVersion,S15_V63_ROSTER_VERSION);
  assert.ok(loaded.game && writeGameSave(storage,loaded.game,loaded.canWrite));
  assert.equal(storage.read(V63_GAME_SAVE_KEY),raw);
  const current=createGame(0x641,undefined,FROSTLAMP_SEASON_ID,LIVE_ROSTER_VERSION);
  assert.ok(writeGameSave(storage,current,true));storage.map.delete(V63_GAME_SAVE_KEY);
  const next=readGameSave(storage,validGame).game;
  assert.deepEqual(next?.pool,current.pool);assert.deepEqual(next?.spellPool,current.spellPool);
});

test("v65 preserves historical v64 pool bytes and active namespace",()=>{
  const storage=mockStorage(),previous=createGame(0x651,undefined,FROSTLAMP_SEASON_ID,S15_V64_ROSTER_VERSION);
  const raw=JSON.stringify(previous);storage.write(V64_GAME_SAVE_KEY,raw);
  const loaded=readGameSave(storage,validGame);
  assert.equal(loaded.game?.contentVersion,S15_V64_ROSTER_VERSION);
  assert.ok(loaded.game && writeGameSave(storage,loaded.game,loaded.canWrite));
  assert.equal(storage.read(V64_GAME_SAVE_KEY),raw);
  const current=createGame(0x651,undefined,FROSTLAMP_SEASON_ID,LIVE_ROSTER_VERSION);
  assert.ok(writeGameSave(storage,current,true));storage.map.delete(V64_GAME_SAVE_KEY);
  const next=readGameSave(storage,validGame).game;
  assert.deepEqual(next?.pool,current.pool);assert.deepEqual(next?.spellPool,current.spellPool);
});

test("v66 preserves historical v65 pool bytes and active namespace",()=>{
  const storage=mockStorage(),previous=createGame(0x661,undefined,FROSTLAMP_SEASON_ID,S15_V65_ROSTER_VERSION);
  const raw=JSON.stringify(previous);storage.write(V65_GAME_SAVE_KEY,raw);
  const loaded=readGameSave(storage,validGame);
  assert.equal(loaded.game?.contentVersion,S15_V65_ROSTER_VERSION);
  assert.ok(loaded.game && writeGameSave(storage,loaded.game,loaded.canWrite));
  assert.equal(storage.read(V65_GAME_SAVE_KEY),raw);
  const current=createGame(0x661,undefined,FROSTLAMP_SEASON_ID,LIVE_ROSTER_VERSION);
  assert.ok(writeGameSave(storage,current,true));storage.map.delete(V65_GAME_SAVE_KEY);
  const next=readGameSave(storage,validGame).game;
  assert.deepEqual(next?.pool,current.pool);assert.deepEqual(next?.spellPool,current.spellPool);
});

test("v67 preserves historical v66 pool bytes and active namespace",()=>{
  const storage=mockStorage(),previous=createGame(0x671,undefined,FROSTLAMP_SEASON_ID,S15_V66_ROSTER_VERSION);
  const raw=JSON.stringify(previous);storage.write(V66_GAME_SAVE_KEY,raw);
  const loaded=readGameSave(storage,validGame);
  assert.equal(loaded.game?.contentVersion,S15_V66_ROSTER_VERSION);
  assert.ok(loaded.game && writeGameSave(storage,loaded.game,loaded.canWrite));
  assert.equal(storage.read(V66_GAME_SAVE_KEY),raw);
  const current=createGame(0x671,undefined,FROSTLAMP_SEASON_ID,LIVE_ROSTER_VERSION);
  assert.ok(writeGameSave(storage,current,true));storage.map.delete(V66_GAME_SAVE_KEY);
  const next=readGameSave(storage,validGame).game;
  assert.deepEqual(next?.pool,current.pool);assert.deepEqual(next?.spellPool,current.spellPool);
});

test("v68 preserves historical v67 pool bytes and active namespace",()=>{
  const storage=mockStorage(),previous=createGame(0x681,undefined,FROSTLAMP_SEASON_ID,S15_V67_ROSTER_VERSION);
  const raw=JSON.stringify(previous);storage.write(V67_GAME_SAVE_KEY,raw);
  const loaded=readGameSave(storage,validGame);
  assert.equal(loaded.game?.contentVersion,S15_V67_ROSTER_VERSION);
  assert.ok(loaded.game && writeGameSave(storage,loaded.game,loaded.canWrite));
  assert.equal(storage.read(V67_GAME_SAVE_KEY),raw);
  const current=createGame(0x681,undefined,FROSTLAMP_SEASON_ID,LIVE_ROSTER_VERSION);
  assert.ok(writeGameSave(storage,current,true));storage.map.delete(V67_GAME_SAVE_KEY);
  const next=readGameSave(storage,validGame).game;
  assert.deepEqual(next?.pool,current.pool);assert.deepEqual(next?.spellPool,current.spellPool);
});

test("v69 preserves historical v68 pool bytes and active namespace",()=>{
  const storage=mockStorage(),previous=createGame(0x691,undefined,FROSTLAMP_SEASON_ID,S15_V68_ROSTER_VERSION);
  const raw=JSON.stringify(previous);storage.write(V68_GAME_SAVE_KEY,raw);
  const loaded=readGameSave(storage,validGame);
  assert.equal(loaded.game?.contentVersion,S15_V68_ROSTER_VERSION);
  assert.ok(loaded.game && writeGameSave(storage,loaded.game,loaded.canWrite));
  assert.equal(storage.read(V68_GAME_SAVE_KEY),raw);
  const current=createGame(0x691,undefined,FROSTLAMP_SEASON_ID,LIVE_ROSTER_VERSION);
  assert.ok(writeGameSave(storage,current,true));storage.map.delete(V68_GAME_SAVE_KEY);
  const next=readGameSave(storage,validGame).game;
  assert.deepEqual(next?.pool,current.pool);assert.deepEqual(next?.spellPool,current.spellPool);
});

test("v70 preserves historical v69 pool bytes and active namespace",()=>{
  const storage=mockStorage(),previous=createGame(0x701,undefined,FROSTLAMP_SEASON_ID,S15_V69_ROSTER_VERSION);
  const raw=JSON.stringify(previous);storage.write(V69_GAME_SAVE_KEY,raw);
  const loaded=readGameSave(storage,validGame);
  assert.equal(loaded.game?.contentVersion,S15_V69_ROSTER_VERSION);
  assert.ok(loaded.game && writeGameSave(storage,loaded.game,loaded.canWrite));
  assert.equal(storage.read(V69_GAME_SAVE_KEY),raw);
  const current=createGame(0x701,undefined,FROSTLAMP_SEASON_ID,LIVE_ROSTER_VERSION);
  assert.ok(writeGameSave(storage,current,true));storage.map.delete(V69_GAME_SAVE_KEY);
  const next=readGameSave(storage,validGame).game;
  assert.deepEqual(next?.pool,current.pool);assert.deepEqual(next?.spellPool,current.spellPool);
});

test("v71 preserves historical v70 pool bytes and active namespace",()=>{
  const storage=mockStorage(),previous=createGame(0x711,undefined,FROSTLAMP_SEASON_ID,S15_V70_ROSTER_VERSION);
  const raw=JSON.stringify(previous);storage.write(V70_GAME_SAVE_KEY,raw);
  const loaded=readGameSave(storage,validGame);
  assert.equal(loaded.game?.contentVersion,S15_V70_ROSTER_VERSION);
  assert.ok(loaded.game && writeGameSave(storage,loaded.game,loaded.canWrite));
  assert.equal(storage.read(V70_GAME_SAVE_KEY),raw);
  const current=createGame(0x711,undefined,FROSTLAMP_SEASON_ID,LIVE_ROSTER_VERSION);
  assert.ok(writeGameSave(storage,current,true));storage.map.delete(V70_GAME_SAVE_KEY);
  const next=readGameSave(storage,validGame).game;
  assert.deepEqual(next?.pool,current.pool);assert.deepEqual(next?.spellPool,current.spellPool);
});
test("v72 preserves historical v71 pool bytes and active namespace",()=>{
  const storage=mockStorage(),previous=createGame(0x721,undefined,FROSTLAMP_SEASON_ID,S15_V71_ROSTER_VERSION);
  const raw=JSON.stringify(previous);storage.write(V71_GAME_SAVE_KEY,raw);
  const loaded=readGameSave(storage,validGame);
  assert.equal(loaded.game?.contentVersion,S15_V71_ROSTER_VERSION);
  assert.ok(loaded.game && writeGameSave(storage,loaded.game,loaded.canWrite));
  assert.equal(storage.read(V71_GAME_SAVE_KEY),raw);
  const current=createGame(0x721,undefined,FROSTLAMP_SEASON_ID,LIVE_ROSTER_VERSION);
  assert.ok(writeGameSave(storage,current,true));storage.map.delete(V71_GAME_SAVE_KEY);
  const next=readGameSave(storage,validGame).game;
  assert.deepEqual(next?.pool,current.pool);assert.deepEqual(next?.spellPool,current.spellPool);
});
test("v73 preserves historical v72 pool bytes and active namespace",()=>{
  const storage=mockStorage(),previous=createGame(0x731,undefined,FROSTLAMP_SEASON_ID,S15_V72_ROSTER_VERSION);
  const raw=JSON.stringify(previous);storage.write(V72_GAME_SAVE_KEY,raw);
  const loaded=readGameSave(storage,validGame);
  assert.equal(loaded.game?.contentVersion,S15_V72_ROSTER_VERSION);
  assert.ok(loaded.game && writeGameSave(storage,loaded.game,loaded.canWrite));
  assert.equal(storage.read(V72_GAME_SAVE_KEY),raw);
  const current=createGame(0x731,undefined,FROSTLAMP_SEASON_ID,LIVE_ROSTER_VERSION);
  assert.ok(writeGameSave(storage,current,true));storage.map.delete(V72_GAME_SAVE_KEY);
  const next=readGameSave(storage,validGame).game;
  assert.deepEqual(next?.pool,current.pool);assert.deepEqual(next?.spellPool,current.spellPool);
});

test("v74 preserves historical v73 pool bytes and active namespace",()=>{
  const storage=mockStorage(),previous=createGame(0x741,undefined,FROSTLAMP_SEASON_ID,S15_V73_ROSTER_VERSION);
  const raw=JSON.stringify(previous);storage.write(V73_GAME_SAVE_KEY,raw);
  const loaded=readGameSave(storage,validGame);
  assert.equal(loaded.game?.contentVersion,S15_V73_ROSTER_VERSION);
  assert.ok(loaded.game && writeGameSave(storage,loaded.game,loaded.canWrite));
  assert.equal(storage.read(V73_GAME_SAVE_KEY),raw);
  const current=createGame(0x741,undefined,FROSTLAMP_SEASON_ID,LIVE_ROSTER_VERSION);
  assert.ok(writeGameSave(storage,current,true));storage.map.delete(V73_GAME_SAVE_KEY);
  const next=readGameSave(storage,validGame).game;
  assert.deepEqual(next?.pool,current.pool);assert.deepEqual(next?.spellPool,current.spellPool);
});

test("v75 preserves historical v74 pool bytes and active namespace",()=>{
  const storage=mockStorage(),previous=createGame(0x751,undefined,FROSTLAMP_SEASON_ID,S15_V74_ROSTER_VERSION);
  const raw=JSON.stringify(previous);storage.write(V74_GAME_SAVE_KEY,raw);
  const loaded=readGameSave(storage,validGame);
  assert.equal(loaded.game?.contentVersion,S15_V74_ROSTER_VERSION);
  assert.ok(loaded.game && writeGameSave(storage,loaded.game,loaded.canWrite));
  assert.equal(storage.read(V74_GAME_SAVE_KEY),raw);
  const current=createGame(0x751,undefined,FROSTLAMP_SEASON_ID,LIVE_ROSTER_VERSION);
  assert.ok(writeGameSave(storage,current,true));storage.map.delete(V74_GAME_SAVE_KEY);
  const next=readGameSave(storage,validGame).game;
  assert.deepEqual(next?.pool,current.pool);assert.deepEqual(next?.spellPool,current.spellPool);
});

test("v76 preserves historical v75 pool bytes and active namespace",()=>{
  const storage=mockStorage(),previous=createGame(0x761,undefined,FROSTLAMP_SEASON_ID,S15_V75_ROSTER_VERSION);
  const raw=JSON.stringify(previous);storage.write(V75_GAME_SAVE_KEY,raw);
  const loaded=readGameSave(storage,validGame);
  assert.equal(loaded.game?.contentVersion,S15_V75_ROSTER_VERSION);
  assert.ok(loaded.game && writeGameSave(storage,loaded.game,loaded.canWrite));
  assert.equal(storage.read(V75_GAME_SAVE_KEY),raw);
  const current=createGame(0x761,undefined,FROSTLAMP_SEASON_ID,LIVE_ROSTER_VERSION);
  assert.ok(writeGameSave(storage,current,true));storage.map.delete(V75_GAME_SAVE_KEY);
  const next=readGameSave(storage,validGame).game;
  assert.deepEqual(next?.pool,current.pool);assert.deepEqual(next?.spellPool,current.spellPool);
});

test("v77 preserves historical v76 pool bytes and active namespace",()=>{
  const storage=mockStorage(),previous=createGame(0x771,undefined,FROSTLAMP_SEASON_ID,S15_V76_ROSTER_VERSION);
  const raw=JSON.stringify(previous);storage.write(V76_GAME_SAVE_KEY,raw);
  const loaded=readGameSave(storage,validGame);
  assert.equal(loaded.game?.contentVersion,S15_V76_ROSTER_VERSION);
  assert.ok(loaded.game && writeGameSave(storage,loaded.game,loaded.canWrite));
  assert.equal(storage.read(V76_GAME_SAVE_KEY),raw);
  const current=createGame(0x771,undefined,FROSTLAMP_SEASON_ID,LIVE_ROSTER_VERSION);
  assert.ok(writeGameSave(storage,current,true));storage.map.delete(V76_GAME_SAVE_KEY);
  const next=readGameSave(storage,validGame).game;
  assert.deepEqual(next?.pool,current.pool);assert.deepEqual(next?.spellPool,current.spellPool);
});


test("typeless minion with pending Discover restores as a real neutral played minion, not an invalid missing tribe",()=>{
  const event={sourceInstanceId:"source",cardKind:"minion",tier:4,tribe:"neutral",tribes:[]};
  assert.equal(isPersistedPendingCardPlayedEvent(event),true);
  assert.equal(isPersistedPendingCardPlayedEvent({...event,tribe:"dragon"}),false);
  assert.equal(isPersistedPendingCardPlayedEvent({...event,tribe:"dragon",tribes:["dragon"]}),true);
  assert.equal(isPersistedPendingCardPlayedEvent({...event,cardKind:"tavernSpell"}),false);
  assert.equal(isPersistedPendingCardPlayedEvent({...event,cardKind:"tavernSpell",tribe:undefined}),true);
});
