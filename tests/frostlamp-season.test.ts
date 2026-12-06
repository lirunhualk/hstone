import assert from "node:assert/strict";
import test from "node:test";

import { createGame, createLobbyGame, gameReducer } from "../lib/game/engine.ts";
import { FROSTLAMP_MINION_DEFINITIONS, FROSTLAMP_SEASON_ID } from "../lib/game/frostlamp-season.ts";
import { normalizePersistedGameState } from "../lib/game/save.ts";
import type { GameState } from "../lib/game/types.ts";

function restoreSave(state: GameState): GameState {
  const restored = normalizePersistedGameState(JSON.parse(JSON.stringify(state)));
  assert.ok(restored);
  return restored as GameState;
}

function beforeRecruit(state: GameState, round: number): GameState {
  return { ...state, round: round - 1, phase: "combat" };
}

function buyAndPlayMinion(state: GameState, definitionId: string, boardIndex?: number): GameState {
  const human = state.players[0];
  human.shop = [];
  state.pool = { [definitionId]: 1 };
  const refreshed = gameReducer(state, { type: "REFRESH_SHOP" });
  assert.equal(refreshed.players[0].shop[0]?.definitionId, definitionId);
  const bought = gameReducer(refreshed, { type: "BUY_MINION", shopIndex: 0 });
  const card = bought.players[0].hand.find((entry) => entry.definitionId === definitionId);
  assert.ok(card);
  return gameReducer(bought, { type: "PLAY_HAND_CARD", cardInstanceId: card.instanceId, boardIndex });
}

test("new lobbies opt into Frostlamp without altering their normal hero selection", () => {
  const legacy = createLobbyGame(0x51301);
  const seasonal = createLobbyGame(0x51301, undefined, FROSTLAMP_SEASON_ID);

  assert.equal(legacy.season, undefined);
  assert.equal(seasonal.season, FROSTLAMP_SEASON_ID);
  assert.equal(seasonal.lobbySystemsEnabled, true);
  assert.equal(seasonal.systemEventId, legacy.systemEventId);
  assert.deepEqual(seasonal.pendingInteraction, legacy.pendingInteraction);
  const offer = seasonal.pendingInteraction;
  assert.equal(offer?.kind, "heroChoice");
  const recruit = gameReducer(seasonal, {
    type: "RESOLVE_INTERACTION",
    interactionId: offer.interactionId,
    optionInstanceId: offer.optionIds[0],
  });
  assert.equal(recruit.phase, "recruit");
  assert.equal(recruit.season, FROSTLAMP_SEASON_ID);
  assert.equal(recruit.pendingInteraction, null);
});

test("Frostlamp adds four originals to the shared pool at their tavern tiers", () => {
  const legacy = createGame(0x51306);
  const seasonal = createGame(0x51306, undefined, FROSTLAMP_SEASON_ID);
  const definitions = FROSTLAMP_MINION_DEFINITIONS;
  assert.deepEqual(definitions.map((definition) => definition.tier), [2, 3, 4, 5]);
  assert.equal(new Set(definitions.map((definition) => definition.id)).size, 4);
  for (const definition of definitions) {
    assert.equal(Object.hasOwn(legacy.pool, definition.id), false);
    assert.equal(definition.tribe, "neutral");
    assert.ok(seasonal.pool[definition.id] > 0);

    const shopState = structuredClone(seasonal);
    const human = shopState.players[0];
    human.shop = [];
    human.tavernTier = (definition.tier - 1) as typeof human.tavernTier;
    shopState.pool = { [definition.id]: 1 };
    const tooEarly = gameReducer(shopState, { type: "REFRESH_SHOP" });
    assert.equal(tooEarly.players[0].shop.length, 0);
    assert.equal(tooEarly.pool[definition.id], 1);

    tooEarly.players[0].tavernTier = definition.tier as typeof human.tavernTier;
    const eligible = gameReducer(tooEarly, { type: "REFRESH_SHOP" });
    assert.deepEqual(eligible.players[0].shop.map((card) => card.definitionId), [definition.id]);
    assert.equal(eligible.pool[definition.id], 0);
  }

  const emptyId = definitions[0].id;
  seasonal.pool[emptyId] = 0;
  assert.deepEqual(restoreSave(seasonal).pool, seasonal.pool);
});

test("Snow Courier buffs exactly its adjacent board positions when played", () => {
  const state = createGame(0x51307, undefined, FROSTLAMP_SEASON_ID);
  state.players[0].tavernTier = 2;
  state.players[0].gold = 20;
  const bystander = buyAndPlayMinion(state, "BG35_801");
  const leftNeighbor = buyAndPlayMinion(bystander, "BG24_715");
  const rightNeighbor = buyAndPlayMinion(leftNeighbor, "BG20_203");
  const played = buyAndPlayMinion(rightNeighbor, "frostlamp-snow-courier", 2);

  assert.deepEqual(
    played.players[0].board.map((minion) => [minion.attack, minion.health]),
    [[2, 3], [2, 3], [3, 3], [4, 6]],
  );
});

test("three Snow Couriers triple normally and double the Golden battlecry", () => {
  const state = createGame(0x5130b, undefined, FROSTLAMP_SEASON_ID);
  state.players[0].tavernTier = 2;
  state.players[0].gold = 20;
  const bystander = buyAndPlayMinion(state, "BG24_715");
  const definitionId = "frostlamp-snow-courier";
  const first = buyAndPlayMinion(bystander, definitionId);
  const second = buyAndPlayMinion(first, definitionId);
  const third = buyAndPlayMinion(second, definitionId);

  const [neighbor, courier] = third.players[0].board;
  assert.equal(third.players[0].board.length, 2);
  assert.equal(courier.definitionId, definitionId);
  assert.equal(courier.golden, true);
  assert.deepEqual([courier.attack, courier.health], [7, 8]);
  assert.deepEqual([neighbor.attack, neighbor.health], [4, 7]);
});

test("Hearth Accountant activates after five more gold have been spent", () => {
  const state = createGame(0x51308, undefined, FROSTLAMP_SEASON_ID);
  state.players[0].tavernTier = 4;
  state.players[0].gold = 20;
  let recruit = buyAndPlayMinion(state, "frostlamp-hearth-accountant");

  for (let refresh = 1; refresh <= 6; refresh += 1) {
    recruit = gameReducer(recruit, { type: "REFRESH_SHOP" });
    const accountant = recruit.players[0].board[0];
    assert.deepEqual([accountant.attack, accountant.health], refresh >= 5 ? [6, 8] : [4, 5]);
  }
});

test("Lantern Guide compares attack and health independently at the end of recruit", () => {
  const state = createGame(0x51309, undefined, FROSTLAMP_SEASON_ID);
  state.players[0].tavernTier = 5;
  state.players[0].gold = 20;
  const guide = buyAndPlayMinion(state, "frostlamp-lantern-guide");
  const attackTarget = buyAndPlayMinion(guide, "BG24_715");
  const recruit = buyAndPlayMinion(attackTarget, "BG27_002");
  Object.assign(recruit.players[0].board[1], { attack: 5, health: 7 });
  Object.assign(recruit.players[0].board[2], { attack: 6, health: 6 });

  const combat = gameReducer(recruit, { type: "END_TURN" });
  assert.equal(combat.phase, "combat");
  assert.deepEqual(
    combat.players[0].board.map((minion) => [minion.attack, minion.health]),
    [[6, 7], [7, 7], [6, 9]],
  );
});

test("Lodge Warden gives its surviving ally health for combat only", () => {
  const state = createGame(0x5130a, undefined, FROSTLAMP_SEASON_ID);
  state.players[0].tavernTier = 3;
  state.players[0].gold = 20;
  const warden = buyAndPlayMinion(state, "frostlamp-lodge-warden");
  const recruit = buyAndPlayMinion(warden, "BG24_715");
  const [source, ally] = recruit.players[0].board;

  const enemy = recruit.players[1];
  const opponent = enemy.shop[0];
  Object.assign(opponent, { attack: 6, health: 100 });
  enemy.board = [opponent];
  enemy.shop = [];
  enemy.gold = 0;
  for (const player of recruit.players.slice(2)) {
    player.alive = false;
    player.health = 0;
  }

  const combat = gameReducer(recruit, { type: "END_TURN" });
  assert.equal(combat.phase, "combat");
  const deathrattle = combat.lastBattle?.events.find(
    (event) => event.type === "buff" && event.actorInstanceId === source.instanceId &&
      event.targetInstanceId === ally.instanceId,
  );
  assert.ok(deathrattle);
  assert.equal(deathrattle.attackDelta, 0);
  assert.equal(deathrattle.healthDelta, 2);
  assert.equal(combat.players[0].board[1].health, ally.health);
});

test("Frostlamp gives each living player one recruit gold in rounds four and seven", () => {
  for (const round of [3, 4, 5, 6, 7, 8]) {
    const state = beforeRecruit(createGame(0x51302, undefined, FROSTLAMP_SEASON_ID), round);
    const eliminated = state.players[7];
    eliminated.alive = false;
    eliminated.health = 0;
    eliminated.gold = 2;
    state.players[1].pendingNextTurnGold = 2;

    const recruit = gameReducer(state, { type: "CONTINUE" });
    const seasonGold = round === 4 || round === 7 ? 1 : 0;

    assert.equal(recruit.round, round);
    assert.equal(recruit.phase, "recruit");
    for (const [index, player] of recruit.players.entries()) {
      const expected = player.alive
        ? round + 2 + seasonGold + (index === 1 ? 2 : 0)
        : eliminated.gold;
      assert.equal(player.gold, expected, `round ${round}, player ${player.id}`);
      assert.equal(player.maxGold, 10);
      assert.equal(player.pendingNextTurnGold, 0);
    }
    assert.equal(state.phase, "combat");
    assert.equal(state.players[1].pendingNextTurnGold, 2);
    assert.equal(gameReducer(recruit, { type: "CONTINUE" }), recruit);
  }
});

test("reloading Frostlamp preserves the season and current gold without granting it again", () => {
  const state = createGame(0x51303, undefined, FROSTLAMP_SEASON_ID);
  const roundFour = gameReducer(beforeRecruit(restoreSave(state), 4), {
    type: "CONTINUE",
  });
  const refreshed = gameReducer(roundFour, { type: "REFRESH_SHOP" });
  const restored = restoreSave(refreshed);

  assert.equal(restored.season, FROSTLAMP_SEASON_ID);
  assert.equal(restored.round, 4);
  assert.equal(restored.players[0].gold, 6);
  assert.equal(gameReducer(restored, { type: "CONTINUE" }), restored);

  const roundFive = gameReducer(beforeRecruit(restored, 5), { type: "CONTINUE" });
  assert.equal(roundFive.players[0].gold, 7);
  assert.equal(roundFive.players[0].maxGold, 10);
  assert.equal(roundFive.players[0].pendingNextTurnGold, 0);
});

test("a pre-Frostlamp save retains its lobby state and normal round-four budget", () => {
  const lobby = createLobbyGame(0x51304);
  const restoredLobby = restoreSave(lobby);

  assert.equal(restoredLobby.season, undefined);
  assert.equal(restoredLobby.lobbySystemsEnabled, true);
  assert.equal(restoredLobby.systemEventId, lobby.systemEventId);
  assert.deepEqual(restoredLobby.pendingInteraction, lobby.pendingInteraction);

  const state = createGame(0x51305);
  const restored = restoreSave(beforeRecruit(state, 4));
  const recruit = gameReducer(restored, { type: "CONTINUE" });

  assert.equal(recruit.season, undefined);
  assert.equal(recruit.round, 4);
  assert.deepEqual(recruit.players.map((player) => player.gold), Array(8).fill(6));
});

test("save loading rejects unknown seasons and inconsistent Frostlamp pools", () => {
  const state = createGame(0x5130c, undefined, FROSTLAMP_SEASON_ID);
  const missingSeason = structuredClone(state);
  delete missingSeason.season;
  const missingMinion = structuredClone(state);
  const minionId = FROSTLAMP_MINION_DEFINITIONS[0].id;
  delete missingMinion.pool[minionId];

  for (const invalid of [
    { ...state, season: "unknown-season" },
    missingSeason,
    missingMinion,
    { ...state, pool: { ...state.pool, [minionId]: -1 } },
  ]) {
    assert.equal(normalizePersistedGameState(invalid), null);
  }
});
