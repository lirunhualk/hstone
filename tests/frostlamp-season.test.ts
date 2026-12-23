import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { CURRENT_ROSTER_VERSION, LIVE_ROSTER_VERSION, getMinionDefinition, minionDefinitionsForSeason } from "../lib/game/content.ts";
import { createAiTrainingObservation } from "../lib/game/ai-training.ts";
import { createGame, createLobbyGame, gameReducer } from "../lib/game/engine.ts";
import {
  FROSTLAMP_MINION_DEFINITIONS,
  FROSTLAMP_KINDLING_SPELL_ID,
  FROSTLAMP_SEASON_ID,
  FROSTLAMP_V1_SEASON_ID,
} from "../lib/game/frostlamp-season.ts";
import { normalizePersistedGameState } from "../lib/game/save.ts";
import type { GameState } from "../lib/game/types.ts";

const PASS_QUARTERMASTER_ID = "frostlamp-pass-quartermaster";
const EMBER_MECHANIC_ID = "frostlamp-ember-mechanic";
const NIGHT_NAVIGATOR_ID = "frostlamp-night-navigator";

test("each original Frostlamp card has bundled WebP artwork", () => {
  const cardIds = [
    ...FROSTLAMP_MINION_DEFINITIONS.map((definition) => definition.cardId),
    FROSTLAMP_KINDLING_SPELL_ID,
  ];
  for (const cardId of cardIds) {
    const path = new URL(`../public/season-art/${cardId}.webp`, import.meta.url);
    const art = readFileSync(path);
    assert.equal(art.toString("ascii", 0, 4), "RIFF", cardId);
    assert.equal(art.toString("ascii", 8, 12), "WEBP", cardId);
  }
});

function restoreSave(state: GameState): GameState {
  const restored = normalizePersistedGameState(JSON.parse(JSON.stringify(state)));
  assert.ok(restored);
  return restored as GameState;
}

function beforeRecruit(state: GameState, round: number): GameState {
  return { ...state, round: round - 1, phase: "combat" };
}

function buyMinion(state: GameState, definitionId: string): GameState {
  const human = state.players[0];
  human.shop = [];
  state.pool = { [definitionId]: 1 };
  const refreshed = gameReducer(state, { type: "REFRESH_SHOP" });
  assert.equal(refreshed.players[0].shop[0]?.definitionId, definitionId);
  return gameReducer(refreshed, { type: "BUY_MINION", shopIndex: 0 });
}

function playMinion(state: GameState, definitionId: string, boardIndex?: number): GameState {
  const card = state.players[0].hand.find((entry) => entry.definitionId === definitionId);
  assert.ok(card);
  return gameReducer(state, { type: "PLAY_HAND_CARD", cardInstanceId: card.instanceId, boardIndex });
}

function buyAndPlayMinion(state: GameState, definitionId: string, boardIndex?: number): GameState {
  return playMinion(buyMinion(state, definitionId), definitionId, boardIndex);
}

function kindlingInHand(state: GameState) {
  return state.players[0].hand.filter((card) => card.definitionId === FROSTLAMP_KINDLING_SPELL_ID);
}

function castKindling(state: GameState, targetInstanceId: string): GameState {
  const [kindling] = kindlingInHand(state);
  assert.ok(kindling);
  return gameReducer(state, {
    type: "CAST_TAVERN_SPELL",
    cardInstanceId: kindling.instanceId,
    targetInstanceId,
  });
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

test("the first Frostlamp pool keeps its four originals at their tavern tiers", () => {
  const legacy = createGame(0x51306);
  const seasonal = createGame(0x51306, undefined, FROSTLAMP_V1_SEASON_ID);
  const definitions = FROSTLAMP_MINION_DEFINITIONS.filter(({ id }) => Object.hasOwn(seasonal.pool, id));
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

test("the second Frostlamp pool expands minions and spells and respects available tribes", () => {
  const [quartermaster, mechanic, navigator] = [
    PASS_QUARTERMASTER_ID, EMBER_MECHANIC_ID, NIGHT_NAVIGATOR_ID,
  ].map((id) => FROSTLAMP_MINION_DEFINITIONS.find((definition) => definition.id === id));
  assert.ok(quartermaster && mechanic && navigator);
  assert.deepEqual([quartermaster.tier, mechanic.tier, navigator.tier], [3, 4, 6]);
  assert.deepEqual([quartermaster.tribe, mechanic.tribe, navigator.tribe], ["neutral", "mech", "neutral"]);

  const expanded = createGame(0x5130d, undefined, FROSTLAMP_SEASON_ID);
  const withoutMechs = createGame(0x51311, undefined, FROSTLAMP_SEASON_ID);
  assert.ok(expanded.activeTribes.includes("mech"));
  assert.ok(!withoutMechs.activeTribes.includes("mech"));
  for (const { id } of [quartermaster, mechanic, navigator]) {
    assert.ok(expanded.pool[id] > 0);
    assert.equal(withoutMechs.pool[id] > 0, id !== EMBER_MECHANIC_ID);
  }
  assert.ok(expanded.spellPool[FROSTLAMP_KINDLING_SPELL_ID] > 0);
  assert.ok(withoutMechs.spellPool[FROSTLAMP_KINDLING_SPELL_ID] > 0);
});

test("Kindling enters the ordinary tavern at tier three and only buffs friendly minions", () => {
  const state = createGame(0x5130e, undefined, FROSTLAMP_SEASON_ID);
  state.players[0].tavernTier = 2;
  state.players[0].gold = 20;
  const withTarget = buyAndPlayMinion(state, "BG24_715");
  withTarget.players[0].spellShop = null;
  withTarget.spellPool = { [FROSTLAMP_KINDLING_SPELL_ID]: 1 };

  const tooEarly = gameReducer(withTarget, { type: "REFRESH_SHOP" });
  assert.equal(tooEarly.players[0].spellShop, null);
  assert.equal(tooEarly.spellPool[FROSTLAMP_KINDLING_SPELL_ID], 1);

  tooEarly.players[0].tavernTier = 3;
  const offered = gameReducer(tooEarly, { type: "REFRESH_SHOP" });
  const spell = offered.players[0].spellShop;
  assert.equal(spell?.definitionId, FROSTLAMP_KINDLING_SPELL_ID);
  assert.equal(offered.spellPool[FROSTLAMP_KINDLING_SPELL_ID], 0);
  const bought = gameReducer(offered, { type: "BUY_TAVERN_SPELL", spellInstanceId: spell.instanceId });
  assert.equal(bought.players[0].gold, offered.players[0].gold - 1);
  assert.deepEqual(kindlingInHand(bought).map((card) => card.instanceId), [spell.instanceId]);
  assert.equal(bought.spellPool[FROSTLAMP_KINDLING_SPELL_ID], 1);

  assert.equal(castKindling(bought, bought.players[1].shop[0].instanceId), bought);
  const cast = castKindling(bought, bought.players[0].board[0].instanceId);
  assert.equal(kindlingInHand(cast).length, 0);
  assert.equal(cast.players[0].tavernSpellsCast, 1);
  assert.equal(cast.players[0].gold, bought.players[0].gold);
  assert.deepEqual([cast.players[0].board[0].attack, cast.players[0].board[0].health], [3, 3]);
});

test("Quartermaster supplies Kindling and each cast grows the Mechanic and Navigator board", () => {
  const state = createGame(0x5130f, undefined, FROSTLAMP_SEASON_ID);
  state.players[0].tavernTier = 6;
  state.players[0].gold = 30;
  const withScout = buyAndPlayMinion(state, "BG24_715");
  const withMechanic = buyAndPlayMinion(withScout, EMBER_MECHANIC_ID);
  const withQuartermaster = buyAndPlayMinion(withMechanic, PASS_QUARTERMASTER_ID);
  assert.equal(kindlingInHand(withQuartermaster).length, 1);
  const party = buyAndPlayMinion(withQuartermaster, NIGHT_NAVIGATOR_ID);
  const scoutId = party.players[0].board[0].instanceId;

  let recruit = castKindling(party, scoutId);
  assert.equal(kindlingInHand(recruit).length, 0);
  assert.deepEqual(
    recruit.players[0].board.map((minion) => [minion.attack, minion.health]),
    [[4, 6], [5, 6], [4, 7], [8, 10]],
  );

  for (let refresh = 1; refresh <= 5; refresh += 1) {
    recruit = gameReducer(recruit, { type: "REFRESH_SHOP" });
    assert.equal(kindlingInHand(recruit).length, refresh === 5 ? 1 : 0);
  }
  const navigatorId = recruit.players[0].board[3].instanceId;
  const second = castKindling(recruit, navigatorId);
  assert.equal(second.players[0].tavernSpellsCast, 2);
  assert.deepEqual(
    second.players[0].board.map((minion) => [minion.attack, minion.health]),
    [[5, 9], [6, 7], [5, 10], [11, 13]],
  );
});

test("a Golden Night Navigator earns two Kindlings per five gold and doubles the warband buff", () => {
  const state = createGame(0x51310, undefined, FROSTLAMP_SEASON_ID);
  state.players[0].tavernTier = 6;
  state.players[0].gold = 50;
  const withScout = buyAndPlayMinion(state, "BG24_715");
  const first = buyMinion(withScout, NIGHT_NAVIGATOR_ID);
  const second = buyMinion(first, NIGHT_NAVIGATOR_ID);
  const third = buyMinion(second, NIGHT_NAVIGATOR_ID);
  let party = playMinion(third, NIGHT_NAVIGATOR_ID);
  assert.equal(party.players[0].board[1].golden, true);
  assert.equal(kindlingInHand(party).length, 0);

  for (let refresh = 1; refresh <= 5; refresh += 1) {
    party = gameReducer(party, { type: "REFRESH_SHOP" });
    assert.equal(kindlingInHand(party).length, refresh === 5 ? 2 : 0);
  }
  const cast = castKindling(party, party.players[0].board[0].instanceId);
  assert.equal(kindlingInHand(cast).length, 1);
  assert.deepEqual(
    cast.players[0].board.map((minion) => [minion.attack, minion.health]),
    [[5, 5], [16, 20]],
  );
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

test("rounds four and seven grant one gold and a Kindling to each eligible player", () => {
  for (const round of [3, 4, 5, 6, 7, 8]) {
    const state = beforeRecruit(createGame(0x51302, undefined, FROSTLAMP_SEASON_ID), round);
    const eliminated = state.players[7];
    eliminated.alive = false;
    eliminated.health = 0;
    eliminated.gold = 2;
    const fullPlayer = state.players[2];
    const fillCard = fullPlayer.spellShop;
    assert.ok(fillCard);
    fullPlayer.hand = Array.from({ length: 10 }, (_, index) => ({ ...fillCard, instanceId: `full-${index}` }));
    state.players[1].pendingNextTurnGold = 2;

    const recruit = gameReducer(state, { type: "CONTINUE" });
    const seasonBonus = round === 4 || round === 7 ? 1 : 0;

    assert.equal(recruit.round, round);
    assert.equal(recruit.phase, "recruit");
    for (const [index, player] of recruit.players.entries()) {
      const expected = player.alive
        ? round + 2 + seasonBonus + (index === 1 ? 2 : 0)
        : eliminated.gold;
      assert.equal(player.gold, expected, `round ${round}, player ${player.id}`);
      assert.equal(player.maxGold, 10);
      assert.equal(player.pendingNextTurnGold, 0);
      assert.equal(
        player.hand.filter((card) => card.definitionId === FROSTLAMP_KINDLING_SPELL_ID).length,
        player.alive && player.id !== fullPlayer.id ? seasonBonus : 0,
        `round ${round}, player ${player.id}`,
      );
    }
    assert.equal(recruit.players[2].hand.length, 10);
    assert.equal(recruit.spellPool[FROSTLAMP_KINDLING_SPELL_ID], state.spellPool[FROSTLAMP_KINDLING_SPELL_ID]);
    assert.equal(state.phase, "combat");
    assert.equal(state.players[1].pendingNextTurnGold, 2);
    assert.equal(gameReducer(recruit, { type: "CONTINUE" }), recruit);
  }
});

test("reloading Frostlamp preserves the season and this round's grants without granting them again", () => {
  const state = createGame(0x51303, undefined, FROSTLAMP_SEASON_ID);
  const roundFour = gameReducer(beforeRecruit(restoreSave(state), 4), {
    type: "CONTINUE",
  });
  const refreshed = gameReducer(roundFour, { type: "REFRESH_SHOP" });
  const restored = restoreSave(refreshed);

  assert.equal(restored.season, FROSTLAMP_SEASON_ID);
  assert.equal(restored.round, 4);
  assert.equal(restored.players[0].gold, 6);
  assert.equal(kindlingInHand(restored).length, 1);
  assert.equal(gameReducer(restored, { type: "CONTINUE" }), restored);

  const roundFive = gameReducer(beforeRecruit(restored, 5), { type: "CONTINUE" });
  assert.equal(roundFive.players[0].gold, 7);
  assert.equal(roundFive.players[0].maxGold, 10);
  assert.equal(roundFive.players[0].pendingNextTurnGold, 0);
  assert.equal(kindlingInHand(roundFive).length, 1);
});

test("first-version Frostlamp saves retain their original stocks and gold bonus", () => {
  const state = createGame(0x5130d, undefined, FROSTLAMP_V1_SEASON_ID);
  const restored = restoreSave(state);
  assert.equal(restored.season, FROSTLAMP_V1_SEASON_ID);
  assert.deepEqual(restored.pool, state.pool);
  assert.deepEqual(restored.spellPool, state.spellPool);
  for (const id of [PASS_QUARTERMASTER_ID, EMBER_MECHANIC_ID, NIGHT_NAVIGATOR_ID]) {
    assert.equal(Object.hasOwn(restored.pool, id), false);
  }
  assert.equal(Object.hasOwn(restored.spellPool, FROSTLAMP_KINDLING_SPELL_ID), false);

  for (const round of [4, 7]) {
    const recruit = gameReducer(beforeRecruit(restored, round), { type: "CONTINUE" });
    assert.equal(recruit.players[0].gold, round + 3);
    assert.ok(recruit.players.every((player) =>
      player.hand.every((card) => card.definitionId !== FROSTLAMP_KINDLING_SPELL_ID),
    ));
  }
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


const S15_DOG = "s15-BG37_005";
const S15_TECH = "s15-BG25_016";
const OLD_TECH = "BG25_016";

test("v53 rotates only two prints in fresh games while v52 remains pinned", () => {
  for (const season of [undefined, FROSTLAMP_V1_SEASON_ID, FROSTLAMP_SEASON_ID]) {
    const old = createGame(0x5130d, undefined, season);
    const live = createGame(0x5130d, undefined, season, LIVE_ROSTER_VERSION);
    assert.equal(old.contentVersion, CURRENT_ROSTER_VERSION);
    assert.equal(live.contentVersion, LIVE_ROSTER_VERSION);
    assert.deepEqual(live.activeTribes, old.activeTribes);
    assert.deepEqual(Object.keys(old.pool).filter((id) => !Object.hasOwn(live.pool, id)), [OLD_TECH]);
    assert.deepEqual(Object.keys(live.pool).filter((id) => !Object.hasOwn(old.pool, id)), [S15_DOG, S15_TECH]);
    assert.ok(live.pool[S15_TECH] > 0);
    assert.equal(live.pool[S15_DOG] > 0, live.activeTribes.includes("demon"));
    assert.equal(minionDefinitionsForSeason(season, LIVE_ROSTER_VERSION).filter((d) => d.cardId === OLD_TECH).length, 1);
    assert.equal(minionDefinitionsForSeason(season, LIVE_ROSTER_VERSION).find((d) => d.cardId === OLD_TECH)?.id, S15_TECH);
    assert.deepEqual(getMinionDefinition(OLD_TECH).rally, [{ kind: "removeTargetKeywords", keywords: ["reborn", "taunt"] }]);
    assert.deepEqual(restoreSave(old).pool, old.pool);
    assert.deepEqual(restoreSave(live).pool, live.pool);
    const invalid = structuredClone(live);
    invalid.pool[OLD_TECH] = 1;
    assert.equal(normalizePersistedGameState(invalid), null);
  }
});

test("v53 shop, triple and Discover yield actual new cards and preserve them on save/reload", () => {
  let state = createGame(0x5130d, undefined, FROSTLAMP_SEASON_ID, LIVE_ROSTER_VERSION);
  // Force the deterministic fixture's eligible tribes and legal tavern tier.
  const human = state.players[0];
  state.activeTribes = ["demon", "beast", "mech", "dragon", "pirate"];
  human.tavernTier = 3;
  human.gold = 20;
  human.shop = [];
  for (const id of Object.keys(state.pool)) state.pool[id] = 0;
  state.pool[S15_DOG] = 3;
  state.pool[S15_TECH] = 3;
  state = gameReducer(state, { type: "REFRESH_SHOP" });
  assert.deepEqual(state.players[0].shop.map((card) => card.definitionId), [S15_DOG, S15_DOG, S15_DOG]);
  for (let i = 0; i < 3; i += 1) state = gameReducer(state, { type: "BUY_MINION", shopIndex: 0 });
  const golden = state.players[0].hand[0];
  assert.ok(golden?.kind === "minion");
  assert.deepEqual([golden.definitionId, golden.cardId, golden.golden, golden.attack, golden.health, golden.resilient], [S15_DOG, "BG37_005_G", true, 4, 8, true]);
  state = gameReducer(state, { type: "PLAY_HAND_CARD", cardInstanceId: golden.instanceId });
  const reward = state.players[0].hand.find((card) => card.kind === "tripleReward");
  assert.ok(reward);
  assert.equal(reward.tier, 4);
  state = gameReducer(state, { type: "PLAY_HAND_CARD", cardInstanceId: reward.instanceId });
  const offer = state.pendingInteraction;
  assert.ok(offer?.kind === "discover");
  assert.deepEqual(offer.options.map((card) => card.definitionId), [S15_TECH]);
  state = restoreSave(state);
  state = gameReducer(state, { type: "RESOLVE_INTERACTION", interactionId: offer.interactionId, optionInstanceId: offer.options[0].instanceId });
  const tech = state.players[0].hand.find((card) => card.definitionId === S15_TECH);
  assert.ok(tech?.kind === "minion");
  assert.deepEqual([tech.attack, tech.health, tech.divineShield, tech.windfury], [3, 4, true, true]);
  state = gameReducer(state, { type: "PLAY_HAND_CARD", cardInstanceId: tech.instanceId });
  const restored = restoreSave(state);
  assert.equal(restored.contentVersion, LIVE_ROSTER_VERSION);
  // The existing normalizer removes empty learnedDeathrattles arrays.
  const identity = (game: GameState) => game.players[0].board.map(({ instanceId, definitionId, cardId, golden, attack, health, resilient, divineShield, windfury, poolCopies }) =>
    ({ instanceId, definitionId, cardId, golden, attack, health, resilient, divineShield, windfury, poolCopies }));
  assert.deepEqual(identity(restored), identity(state));
  assert.deepEqual(restoreSave(restored), restored);
  assert.equal(createAiTrainingObservation(restored, 0).own.board[0].resilient, true);
  assert.equal(createAiTrainingObservation(restored, 0).public.contentVersion, LIVE_ROSTER_VERSION);
  assert.equal(createAiTrainingObservation(restored, 0).schemaVersion, 6);
  state = gameReducer(restored, { type: "SELL_MINION", boardIndex: 0 });
  assert.equal(state.pool[S15_DOG], 3);
});

test("v53 new recruit offers never contain the superseded print", () => {
  let state = createGame(0x5130e, undefined, FROSTLAMP_SEASON_ID, LIVE_ROSTER_VERSION);
  state.players[0].tavernTier = 4;
  state.players[0].gold = 30;
  state.players[0].shop = [];
  for (const id of Object.keys(state.pool)) state.pool[id] = 0;
  state.pool[S15_TECH] = 3;
  state = gameReducer(state, { type: "REFRESH_SHOP" });
  assert.deepEqual(state.players[0].shop.map((card) => card.definitionId), [S15_TECH, S15_TECH, S15_TECH]);
  for (let i = 0; i < 3; i += 1) state = gameReducer(state, { type: "BUY_MINION", shopIndex: 0 });
  const golden = state.players[0].hand[0];
  assert.ok(golden?.kind === "minion");
  assert.deepEqual([golden.cardId, golden.attack, golden.health, golden.divineShield, golden.windfury], ["BG25_016_G", 6, 8, true, true]);
  assert.ok(!Object.hasOwn(state.pool, OLD_TECH));
});
