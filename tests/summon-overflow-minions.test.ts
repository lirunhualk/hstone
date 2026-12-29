import {S15_V177_ROSTER_VERSION,S15_SCARLET_SURVIVOR_ID} from "../lib/game/s15-rotation-v177.ts";
import {S15_V140_ROSTER_VERSION,S15_THUNDERING_ABOMINATION_ID} from "../lib/game/s15-rotation-v140.ts";
import assert from "node:assert/strict";
import test from "node:test";
import {S15_V73_ROSTER_VERSION,S15_TOMB_RAIDER_ID} from "../lib/game/s15-rotation-v73.ts";

import { isCombatPlaybackEvent } from "../lib/game/combat-presentation.ts";
import {
  createGame,
  gameTransition,
  gameTransitionWithBonusKeywordGainDiagnostics,
  gameTransitionWithNativeDeathWaveDiagnostics,
  type NativeCombatDeathWave,
  gameReducer,
  type BoardMinionInstance,
  type GameState,
  type MagneticAttachment,
  type PlayerState,
} from "../lib/game/engine.ts";
import {
  MINION_DEFINITIONS,
  S15_V89_ROSTER_VERSION,
  getMinionDefinition,
} from "../lib/game/content.ts";

const FILLER_DEFINITION_IDS = [
  "tabbycat-token",
  "hyena-token",
  "voidwalker-token",
  "damaged-golem-token",
  "rat-token",
  "sky-pirate-token",
] as const;

function humanPlayer(state: GameState): PlayerState {
  const player = state.players.find(
    (candidate) => candidate.id === state.humanPlayerId,
  );
  assert.ok(player);
  return player;
}

function minion(
  definitionId: string,
  instanceId: string,
  overrides: Partial<BoardMinionInstance> = {},
): BoardMinionInstance {
  const definition = getMinionDefinition(definitionId);
  return {
    kind: "minion",
    instanceId,
    definitionId,
    cardId: definition.cardId,
    name: definition.name,
    tier: definition.tier,
    tribe: definition.tribe,
    tribes: [
      ...(definition.tribes ??
        (definition.tribe === "neutral" ? [] : [definition.tribe])),
    ],
    associatedTribes: [...(definition.associatedTribes ?? [])],
    effectSupport: definition.effectSupport ?? "complete",
    sellValue: definition.sellValue ?? 1,
    attack: definition.attack,
    health: definition.health,
    golden: false,
    taunt: definition.taunt === true,
    divineShield: definition.divineShield === true,
    reborn: definition.reborn === true,
    stealth: definition.stealth === true,
    poisonous: definition.poisonous === true,
    venomous: definition.venomous === true,
    windfury: definition.windfury === true,
    cleave: definition.cleave === true,
    alwaysAttacksLowestAttack:
      definition.alwaysAttacksLowestAttack === true,
    description: definition.description,
    whereverAttackBonus: 0,
    whereverHealthBonus: 0,
    astralAutomatonSummoned: false,
    ancientSoulFriendlyDeaths: 0,
    effectCounters: {},
    bloodGemAttack: 0,
    bloodGemHealth: 0,
    temporaryAttack: 0,
    temporaryHealth: 0,
    temporaryTaunt: false,
    temporaryDivineShield: false,
    temporaryVenomous: false,
    temporaryCrabDeathrattles: 0,
    temporaryGoldenCrabDeathrattles: 0,
    crabDeathrattles: 0,
    goldenCrabDeathrattles: 0,
    grantsTripleReward: false,
    poolCopies: 0,
    attachments: [],
    ...overrides,
  };
}

function goldenMinion(
  definitionId: string,
  instanceId: string,
  overrides: Partial<BoardMinionInstance> = {},
): BoardMinionInstance {
  const definition = getMinionDefinition(definitionId);
  assert.ok(definition.goldenCardId);
  assert.ok(definition.goldenDescription);
  return minion(definitionId, instanceId, {
    golden: true,
    cardId: definition.goldenCardId,
    name: `金色·${definition.name}`,
    attack: definition.attack * 2,
    health: definition.health * 2,
    description: definition.goldenDescription,
    ...overrides,
  });
}

function attachment(
  definitionId: string,
  sourceInstanceId: string,
): MagneticAttachment {
  const definition = getMinionDefinition(definitionId);
  return {
    sourceInstanceId,
    definitionId,
    cardId: definition.cardId,
    name: definition.name,
    description: definition.description,
    effectSupport: definition.effectSupport ?? "complete",
    golden: false,
    poolCopies: 0,
    attackGranted: 0,
    healthGranted: 0,
    attachments: [],
  };
}

function fillers(
  count: number,
  prefix: string,
  health = 20,
): BoardMinionInstance[] {
  return FILLER_DEFINITION_IDS.slice(0, count).map(
    (definitionId, index) =>
      minion(definitionId, `${prefix}-${index}`, {
        attack: 0,
        health,
        taunt: false,
        divineShield: false,
        reborn: false,
      }),
  );
}

function playGraverobberAndDestroy(
  state: GameState,
  targetInstanceId: string,
): GameState {
  const player = humanPlayer(state);
  const handIndex = player.hand.findIndex(
    (card) => card.definitionId === "BG28_303",
  );
  assert.ok(handIndex >= 0);
  let next = gameReducer(state, { type: "PLAY_MINION", handIndex });
  const interaction = next.pendingInteraction;
  assert.equal(interaction?.kind, "target");
  assert.ok(interaction?.kind === "target");
  next = gameReducer(next, {
    type: "RESOLVE_INTERACTION",
    interactionId: interaction.interactionId,
    optionInstanceId: targetInstanceId,
  });
  return next;
}

function prepareDuel(
  state: GameState,
  enemyBoard: BoardMinionInstance[],
): void {
  const enemy = state.players.find((player) => !player.isHuman);
  assert.ok(enemy);
  for (const player of state.players) {
    if (player.isHuman) {
      player.alive = true;
      player.health = 1_000;
      continue;
    }
    player.gold = 0;
    player.hand = [];
    player.ghostHand = [];
    player.shop = [];
    player.spellShop = null;
    player.additionalSpellShop = [];
    player.spellOnlyRefreshActive = false;
    player.frozen = false;
    if (player.id === enemy.id) {
      player.alive = true;
      player.health = 1_000;
      player.board = enemyBoard;
    } else {
      player.alive = false;
      player.health = 0;
      player.board = [];
      player.eliminatedRound = 0;
    }
  }
}

test("Tomb Raider exposes complete ordinary and Golden summon-overflow metadata", () => {
  const definition = getMinionDefinition("BG30_129");
  assert.equal(definition.name, "古墓捣蛋鬼");
  assert.equal(definition.effectSupport, "complete");
  assert.deepEqual(
    [definition.tier, definition.attack, definition.health, definition.tribe],
    [5, 4, 10, "undead"],
  );
  assert.equal(definition.description.includes("+2/+2"), true);
  assert.equal(definition.goldenCardId, "BG30_129_G");
  assert.equal(definition.goldenDescription?.includes("+4/+4"), true);
  assert.deepEqual(definition.onFriendlySummonOverflow, {
    attack: 2,
    health: 2,
  });
});

test("Recruit multi-summons fill the last slot, then each failed summon buffs the full warband with ordinary or Golden scaling", () => {
  for (const [caseIndex, golden] of [false, true].entries()) {
    const state = createGame(0xfa00 + caseIndex);
    const player = humanPlayer(state);
    const source = minion("BG30_125", `overflow-recruit-source-${caseIndex}`);
    const watcher = (golden ? goldenMinion : minion)(
      "BG30_129",
      `overflow-recruit-watcher-${caseIndex}`,
    );
    const graverobber = minion(
      "BG28_303",
      `overflow-recruit-graverobber-${caseIndex}`,
    );
    player.board = [source, watcher, ...fillers(4, `overflow-recruit-${caseIndex}`)];
    player.hand = [graverobber];

    const next = playGraverobberAndDestroy(state, source.instanceId);
    const nextPlayer = humanPlayer(next);
    const pulse = golden ? 4 : 2;
    const total = pulse * 2;
    const grownWatcher = nextPlayer.board.find(
      (candidate) => candidate.instanceId === watcher.instanceId,
    );
    const playedGraverobber = nextPlayer.board.find(
      (candidate) => candidate.instanceId === graverobber.instanceId,
    );
    const skeletons = nextPlayer.board.filter(
      (candidate) => candidate.definitionId === "live-skeleton-token",
    );

    assert.equal(nextPlayer.board.length, 7);
    assert.equal(skeletons.length, 1);
    assert.ok(grownWatcher);
    assert.ok(playedGraverobber);
    assert.deepEqual(
      [grownWatcher.attack, grownWatcher.health],
      golden ? [8 + total, 20 + total] : [4 + total, 10 + total],
    );
    assert.deepEqual(
      [playedGraverobber.attack, playedGraverobber.health],
      [4 + total, 4 + total],
    );
    assert.deepEqual(
      [skeletons[0].attack, skeletons[0].health],
      [1 + total, 1 + total],
    );
  }
});

test("multiple ordinary and Golden overflow observers stack once for every failed Recruit summon", () => {
  const state = createGame(0xfa10);
  const player = humanPlayer(state);
  const source = minion("BG30_125", "overflow-stack-source");
  const ordinary = minion("BG30_129", "overflow-stack-ordinary");
  const golden = goldenMinion("BG30_129", "overflow-stack-golden");
  const graverobber = minion("BG28_303", "overflow-stack-graverobber");
  player.board = [source, ordinary, golden, ...fillers(3, "overflow-stack")];
  player.hand = [graverobber];

  const next = playGraverobberAndDestroy(state, source.instanceId);
  const nextPlayer = humanPlayer(next);
  const grownOrdinary = nextPlayer.board.find(
    (candidate) => candidate.instanceId === ordinary.instanceId,
  );
  const grownGolden = nextPlayer.board.find(
    (candidate) => candidate.instanceId === golden.instanceId,
  );
  const skeleton = nextPlayer.board.find(
    (candidate) => candidate.definitionId === "live-skeleton-token",
  );
  assert.ok(grownOrdinary);
  assert.ok(grownGolden);
  assert.ok(skeleton);
  assert.deepEqual(
    [grownOrdinary.attack, grownOrdinary.health],
    [16, 22],
  );
  assert.deepEqual(
    [grownGolden.attack, grownGolden.health],
    [20, 32],
  );
  assert.deepEqual([skeleton.attack, skeleton.health], [13, 13]);
});

test("playing a hand minion onto a full Recruit board is rejected before it can count as summon overflow", () => {
  const state = createGame(0xfa20);
  const player = humanPlayer(state);
  const watcher = minion("BG30_129", "overflow-blocked-watcher");
  const blocked = minion("defender-of-argus", "overflow-blocked-card");
  player.board = [watcher, ...fillers(6, "overflow-blocked")];
  player.hand = [blocked];
  const before = player.board.map((candidate) => [
    candidate.instanceId,
    candidate.attack,
    candidate.health,
  ]);

  const next = gameReducer(state, { type: "PLAY_MINION", handIndex: 0 });
  const nextPlayer = humanPlayer(next);
  assert.deepEqual(
    nextPlayer.board.map((candidate) => [
      candidate.instanceId,
      candidate.attack,
      candidate.health,
    ]),
    before,
  );
  assert.equal(nextPlayer.hand[0]?.instanceId, blocked.instanceId);
  assert.equal(next.pendingInteraction, null);
});

test("a random-summon component with no candidates does not create an extra full-board trigger", () => {
  const state = createGame(0xfa30);
  state.activeTribes = [];
  const player = humanPlayer(state);
  const source = minion("BG30_125", "overflow-no-candidate-source", {
    attachments: [
      attachment("BG25_806", "overflow-no-candidate-component"),
    ],
  });
  const watcher = minion("BG30_129", "overflow-no-candidate-watcher");
  player.board = [source, watcher, ...fillers(4, "overflow-no-candidate")];
  player.hand = [minion("BG28_303", "overflow-no-candidate-graverobber")];

  const wildcardDefinitions = MINION_DEFINITIONS.filter((definition) => {
    const tribes =
      definition.tribes ??
      (definition.tribe === "neutral" ? [] : [definition.tribe]);
    return tribes.includes("all");
  }).map((definition) => ({
    definition: definition as { collectible?: boolean },
    collectible: definition.collectible,
  }));
  assert.ok(wildcardDefinitions.length > 0);
  let next: GameState;
  try {
    for (const entry of wildcardDefinitions) {
      entry.definition.collectible = false;
    }
    next = playGraverobberAndDestroy(state, source.instanceId);
  } finally {
    for (const entry of wildcardDefinitions) {
      if (entry.collectible === undefined) {
        delete entry.definition.collectible;
      } else {
        entry.definition.collectible = entry.collectible;
      }
    }
  }

  const nextPlayer = humanPlayer(next);
  const grownWatcher = nextPlayer.board.find(
    (candidate) => candidate.instanceId === watcher.instanceId,
  );
  assert.ok(grownWatcher);
  assert.deepEqual(
    [grownWatcher.attack, grownWatcher.health],
    [8, 14],
  );
  assert.equal(
    nextPlayer.board.filter(
      (candidate) => candidate.definitionId === "live-skeleton-token",
    ).length,
    1,
  );
});

test("combat overflow emits replayable events, persists original units, keeps token buffs combat-only, and counts failed Reborn", () => {
  const state = createGame(0xfa40);
  state.lobbySystemsEnabled = false;
  const player = humanPlayer(state);
  const source = minion("BG30_125", "overflow-combat-source", {
    attack: 1,
    health: 1,
    reborn: true,
  });
  const watcher = minion("BG30_129", "overflow-combat-watcher");
  const durableFillers = fillers(5, "overflow-combat", 100_000);
  const originalTarget = durableFillers[0];
  player.board = [source, watcher, ...durableFillers];
  prepareDuel(state, [
    minion("defender-of-argus", "overflow-combat-enemy", {
      attack: 100,
      health: 1_000_000,
      taunt: false,
    }),
  ]);

  const combat = gameReducer(state, { type: "END_TURN" });
  const battle = combat.lastBattle;
  assert.ok(battle);
  const triggers = battle.events.filter(
    (event) =>
      event.type === "trigger" &&
      event.actorInstanceId === watcher.instanceId &&
      event.message.includes("战队已满"),
  );
  assert.equal(triggers.length, 3);
  assert.ok(triggers.every(isCombatPlaybackEvent));

  const skeletonSummon = battle.events.find(
    (event) =>
      event.type === "summon" &&
      event.actorInstanceId === source.instanceId &&
      event.minion?.definitionId === "live-skeleton-token",
  );
  assert.ok(skeletonSummon?.targetInstanceId);
  const originalBuffs = battle.events.filter(
    (event) =>
      event.type === "buff" &&
      event.actorInstanceId === watcher.instanceId &&
      event.targetInstanceId === originalTarget.instanceId,
  );
  const tokenBuffs = battle.events.filter(
    (event) =>
      event.type === "buff" &&
      event.actorInstanceId === watcher.instanceId &&
      event.targetInstanceId === skeletonSummon.targetInstanceId,
  );
  assert.equal(originalBuffs.length, 3);
  assert.equal(tokenBuffs.length, 3);
  assert.ok(originalBuffs.every(isCombatPlaybackEvent));
  assert.ok(tokenBuffs.every(isCombatPlaybackEvent));
  assert.ok(
    originalBuffs.every(
      (event) => event.retained === true && event.retentionMultiplier === 1,
    ),
  );
  assert.ok(tokenBuffs.every((event) => event.retained === false));
  assert.deepEqual(
    tokenBuffs.map((event) => [event.attackDelta, event.healthDelta]),
    [
      [2, 2],
      [2, 2],
      [2, 2],
    ],
  );
  assert.equal(
    battle.events.some(
      (event) =>
        event.type === "summon" &&
        event.summonReason === "reborn" &&
        event.minion?.definitionId === source.definitionId,
    ),
    false,
  );

  const persisted = humanPlayer(combat);
  const persistedWatcher = persisted.board.find(
    (candidate) => candidate.instanceId === watcher.instanceId,
  );
  const persistedTarget = persisted.board.find(
    (candidate) => candidate.instanceId === originalTarget.instanceId,
  );
  const persistedSource = persisted.board.find(
    (candidate) => candidate.instanceId === source.instanceId,
  );
  assert.ok(persistedWatcher);
  assert.ok(persistedTarget);
  assert.ok(persistedSource);
  assert.deepEqual(
    [persistedWatcher.attack, persistedWatcher.health],
    [10, 16],
  );
  assert.deepEqual(
    [persistedTarget.attack, persistedTarget.health],
    [6, 100_006],
  );
  assert.deepEqual(
    [persistedSource.attack, persistedSource.health],
    [1, 1],
  );
  assert.equal(
    persisted.board.some(
      (candidate) => candidate.instanceId === skeletonSummon.targetInstanceId,
    ),
    false,
  );
});

test("ghost overflow animates without writing permanent stats back to the eliminated board", () => {
  const state = createGame(0xfa50);
  state.lobbySystemsEnabled = false;
  for (const player of state.players) {
    player.alive = false;
    player.health = 0;
    player.gold = 0;
    player.hand = [];
    player.ghostHand = [];
    player.board = [];
    player.shop = [];
    player.spellShop = null;
    player.additionalSpellShop = [];
    player.spellOnlyRefreshActive = false;
    player.frozen = false;
    player.eliminatedRound = undefined;
  }
  for (const [index, player] of state.players.slice(0, 3).entries()) {
    player.alive = true;
    player.health = 1_000;
    player.board = [
      minion("defender-of-argus", `overflow-ghost-enemy-${index}`, {
        attack: 100,
        health: 1_000_000,
        taunt: false,
      }),
    ];
  }
  const ghost = state.players[3];
  ghost.eliminatedRound = 0;
  const source = minion("BG30_125", "overflow-ghost-source", {
    attack: 1,
    health: 1,
  });
  const watcher = minion("BG30_129", "overflow-ghost-watcher");
  ghost.board = [source, watcher, ...fillers(5, "overflow-ghost", 100_000)];
  const boardBefore = structuredClone(ghost.board);

  const combat = gameReducer(state, { type: "END_TURN" });
  const ghostBattle = combat.lastRoundBattles.find(
    (battle) =>
      battle.isGhost &&
      (battle.playerAId === ghost.id || battle.playerBId === ghost.id),
  );
  assert.ok(ghostBattle);
  const triggers = ghostBattle.events.filter(
    (event) =>
      event.type === "trigger" &&
      event.actorInstanceId === watcher.instanceId &&
      event.message.includes("战队已满"),
  );
  const buffs = ghostBattle.events.filter(
    (event) =>
      event.type === "buff" && event.actorInstanceId === watcher.instanceId,
  );
  assert.equal(triggers.length, 2);
  assert.ok(triggers.every(isCombatPlaybackEvent));
  assert.ok(buffs.length > 0);
  assert.ok(buffs.every(isCombatPlaybackEvent));
  assert.ok(buffs.every((event) => event.retained === false));
  assert.deepEqual(combat.players[3].board, boardBefore);
});
test("v73 Recruit multi-summons fill the last slot, then each failed summon buffs the full warband with ordinary or Golden scaling", () => {
  for (const [caseIndex, golden] of [false, true].entries()) {
    const state = createGame(0xfa00 + caseIndex,undefined,undefined,S15_V73_ROSTER_VERSION);
    const player = humanPlayer(state);
    const source = minion("BG30_125", `overflow-recruit-source-${caseIndex}`);
    const watcher = (golden ? goldenMinion : minion)(
      S15_TOMB_RAIDER_ID,
      `overflow-recruit-watcher-${caseIndex}`,
    );
    const graverobber = minion(
      "BG28_303",
      `overflow-recruit-graverobber-${caseIndex}`,
    );
    player.board = [source, watcher, ...fillers(4, `overflow-recruit-${caseIndex}`)];
    player.hand = [graverobber];

    const next = playGraverobberAndDestroy(state, source.instanceId);
    const nextPlayer = humanPlayer(next);
    const attackTotal=golden?12:6;const healthTotal=golden?8:4;
    const grownWatcher = nextPlayer.board.find(
      (candidate) => candidate.instanceId === watcher.instanceId,
    );
    const playedGraverobber = nextPlayer.board.find(
      (candidate) => candidate.instanceId === graverobber.instanceId,
    );
    const skeletons = nextPlayer.board.filter(
      (candidate) => candidate.definitionId === "live-skeleton-token",
    );

    assert.equal(nextPlayer.board.length, 7);
    assert.equal(skeletons.length, 1);
    assert.ok(grownWatcher);
    assert.ok(playedGraverobber);
    assert.deepEqual(
      [grownWatcher.attack, grownWatcher.health],
      golden ? [8 + attackTotal, 20 + healthTotal] : [4 + attackTotal, 10 + healthTotal],
    );
    assert.deepEqual(
      [playedGraverobber.attack, playedGraverobber.health],
      [4 + attackTotal, 4 + healthTotal],
    );
    assert.deepEqual(
      [skeletons[0].attack, skeletons[0].health],
      [1 + attackTotal, 1 + healthTotal],
    );
  }
});

test("v73 combat overflow emits replayable events, persists original units, keeps token buffs combat-only, and counts failed Reborn", () => {
  const state = createGame(0xfa40,undefined,undefined,S15_V73_ROSTER_VERSION);
  state.lobbySystemsEnabled = false;
  const player = humanPlayer(state);
  const source = minion("BG30_125", "overflow-combat-source", {
    attack: 1,
    health: 1,
    reborn: true,
  });
  const watcher = minion(S15_TOMB_RAIDER_ID, "overflow-combat-watcher");
  const durableFillers = fillers(5, "overflow-combat", 100_000);
  const originalTarget = durableFillers[0];
  player.board = [source, watcher, ...durableFillers];
  prepareDuel(state, [
    minion("defender-of-argus", "overflow-combat-enemy", {
      attack: 100,
      health: 1_000_000,
      taunt: false,
    }),
  ]);

  const combat = gameReducer(state, { type: "END_TURN" });
  const battle = combat.lastBattle;
  assert.ok(battle);
  const triggers = battle.events.filter(
    (event) =>
      event.type === "trigger" &&
      event.actorInstanceId === watcher.instanceId &&
      event.message.includes("战队已满"),
  );
  assert.equal(triggers.length, 3);
  assert.ok(triggers.every(isCombatPlaybackEvent));

  const skeletonSummon = battle.events.find(
    (event) =>
      event.type === "summon" &&
      event.actorInstanceId === source.instanceId &&
      event.minion?.definitionId === "live-skeleton-token",
  );
  assert.ok(skeletonSummon?.targetInstanceId);
  const originalBuffs = battle.events.filter(
    (event) =>
      event.type === "buff" &&
      event.actorInstanceId === watcher.instanceId &&
      event.targetInstanceId === originalTarget.instanceId,
  );
  const tokenBuffs = battle.events.filter(
    (event) =>
      event.type === "buff" &&
      event.actorInstanceId === watcher.instanceId &&
      event.targetInstanceId === skeletonSummon.targetInstanceId,
  );
  assert.equal(originalBuffs.length, 3);
  assert.equal(tokenBuffs.length, 3);
  assert.ok(originalBuffs.every(isCombatPlaybackEvent));
  assert.ok(tokenBuffs.every(isCombatPlaybackEvent));
  assert.ok(
    originalBuffs.every(
      (event) => event.retained === true && event.retentionMultiplier === 1,
    ),
  );
  assert.ok(tokenBuffs.every((event) => event.retained === false));
  assert.deepEqual(
    tokenBuffs.map((event) => [event.attackDelta, event.healthDelta]),
    [
      [3, 2],
      [3, 2],
      [3, 2],
    ],
  );
  assert.equal(
    battle.events.some(
      (event) =>
        event.type === "summon" &&
        event.summonReason === "reborn" &&
        event.minion?.definitionId === source.definitionId,
    ),
    false,
  );

  const persisted = humanPlayer(combat);
  const persistedWatcher = persisted.board.find(
    (candidate) => candidate.instanceId === watcher.instanceId,
  );
  const persistedTarget = persisted.board.find(
    (candidate) => candidate.instanceId === originalTarget.instanceId,
  );
  const persistedSource = persisted.board.find(
    (candidate) => candidate.instanceId === source.instanceId,
  );
  assert.ok(persistedWatcher);
  assert.ok(persistedTarget);
  assert.ok(persistedSource);
  assert.deepEqual(
    [persistedWatcher.attack, persistedWatcher.health],
    [13, 16],
  );
  assert.deepEqual(
    [persistedTarget.attack, persistedTarget.health],
    [9, 100_006],
  );
  assert.deepEqual(
    [persistedSource.attack, persistedSource.health],
    [1, 1],
  );
  assert.equal(
    persisted.board.some(
      (candidate) => candidate.instanceId === skeletonSummon.targetInstanceId,
    ),
    false,
  );
});

test("v89 Colossus assigns each excess Recruit summon only to highest living Health, normal and Golden",()=>{
  for(const golden of [false,true]){
    const state=createGame(0x8901,undefined,undefined,S15_V89_ROSTER_VERSION),player=humanPlayer(state);
    const source=minion("BG30_125","source"),watcher=(golden?goldenMinion:minion)("s15-BG37_039","colossus");
    const others=fillers(4,"other");others[0].health=100;
    player.board=[source,watcher,...others];player.hand=[minion("BG28_303","graverobber")];
    const result=humanPlayer(playGraverobberAndDestroy(state,source.instanceId));
    const target=result.board.find(c=>c.instanceId===others[0].instanceId)!;
    const total=golden?48:24;
    assert.equal(result.board.length,7);
    assert.deepEqual([target.attack,target.health],[total,100+total]);
    assert.deepEqual([result.board.find(c=>c.instanceId==="colossus")?.attack,result.board.find(c=>c.instanceId==="colossus")?.health],[watcher.attack,watcher.health]);
    assert.equal(result.board.find(c=>c.instanceId===others[1].instanceId)?.health,20);
  }
});

test("v89 Colossus counts actual combat overflow and blocked Reborn, without ordinary persistent writeback",()=>{
  for(const golden of [false,true]){
    const state=createGame(0x8902,undefined,undefined,S15_V89_ROSTER_VERSION);
    state.lobbySystemsEnabled=false;
    const player=humanPlayer(state),source=minion("BG30_125","source",{attack:1,health:1,reborn:true});
    const watcher=(golden?goldenMinion:minion)("s15-BG37_039","colossus");
    const others=fillers(5,"other",100_000);others[0].health=200_000;
    player.board=[source,watcher,...others];
    prepareDuel(state,[minion("defender-of-argus","enemy",{attack:100,health:1_000_000,taunt:false})]);
    const result=gameReducer(state,{type:"END_TURN"});
    const events=result.lastBattle?.events.filter(e=>e.type==="buff"&&e.actorInstanceId==="colossus")??[];
    assert.equal(events.length,3);
    assert.ok(events.every(e=>e.targetInstanceId===others[0].instanceId&&e.attackDelta===(golden?24:12)&&e.healthDelta===(golden?24:12)&&e.retained===false));
    const persisted=humanPlayer(result).board.find(c=>c.instanceId===others[0].instanceId)!;
    assert.deepEqual([persisted.attack,persisted.health],[0,200_000]);
  }
});

test("v89 Colossus does not reward a legal summon with space or an illegal full-board hand play",()=>{
  let state=createGame(0x8903,undefined,undefined,S15_V89_ROSTER_VERSION),player=humanPlayer(state);
  const source=minion("BG30_125","source"),watcher=minion("s15-BG37_039","colossus",{health:100});
  player.board=[source,watcher];player.hand=[minion("BG28_303","graverobber")];
  state=playGraverobberAndDestroy(state,source.instanceId);player=humanPlayer(state);
  assert.equal(player.board.find(c=>c.instanceId==="colossus")?.health,100);
  player.board=[watcher,...fillers(6,"full")];player.hand=[minion("BG28_303","illegal")];
  const next=gameReducer(state,{type:"PLAY_MINION",handIndex:0});
  assert.deepEqual(humanPlayer(next).board,player.board);
});

test("v89 Colossus breaks a highest-Health tie with one real target, repeatably",()=>{
  const run=()=>{
    const state=createGame(0x8904,undefined,undefined,S15_V89_ROSTER_VERSION),player=humanPlayer(state);
    const source=minion("BG30_125","source"),watcher=minion("s15-BG37_039","colossus");
    const others=fillers(4,"tie");
    others[0].health=others[1].health=100;
    player.board=[source,watcher,...others];player.hand=[minion("BG28_303","graverobber")];
    const next=playGraverobberAndDestroy(state,source.instanceId);
    const health=humanPlayer(next).board.filter(c=>["tie-0","tie-1"].includes(c.instanceId)).map(c=>c.health);
    assert.deepEqual([...health].sort((a,b)=>a-b),[100,124]);
    return next;
  };
  assert.deepEqual(run(),run());
});

test("v140 actual undead combat success and overflow including failed reborn write back only original observer, once per attempt",()=>{
  for(const golden of [false,true]){
    const state=createGame(0xfa40,undefined,undefined,S15_V140_ROSTER_VERSION);
    state.lobbySystemsEnabled=false;
    const player=humanPlayer(state);player.heroPowerId=null;player.trinketIds=[];
    const source=minion("BG30_125","v140-undead-source",{attack:1,health:1,reborn:true});
    const watcher=(golden?goldenMinion:minion)(S15_THUNDERING_ABOMINATION_ID,"v140-observer",{health:100_000});
    const durable=fillers(5,"v140-durable",100_000);
    player.board=[source,watcher,...durable];
    prepareDuel(state,[minion("defender-of-argus","v140-enemy",{attack:100,health:1_000_000,taunt:false})]);
    const combat=gameReducer(state,{type:"END_TURN"}), battle=combat.lastBattle;
    assert.ok(battle);
    const buffs=battle.events.filter(e=>e.type==="buff"&&e.actorInstanceId===watcher.instanceId&&e.targetInstanceId===watcher.instanceId);
    const scale=golden?2:1;
    assert.deepEqual(buffs.map(e=>[e.attackDelta,e.healthDelta,e.retained]),[[3*scale,3*scale,true],[9*scale,9*scale,true],[9*scale,9*scale,true],[9*scale,9*scale,true]]);
    assert.ok(buffs.every(isCombatPlaybackEvent));
    const saved=humanPlayer(combat).board.find(c=>c.instanceId===watcher.instanceId);
    assert.deepEqual([saved?.attack,saved?.health],[watcher.attack+30*scale,watcher.health+30*scale]);
    assert.ok(durable.every(c=>humanPlayer(combat).board.find(x=>x.instanceId===c.instanceId)?.health===c.health));
  }
});

test("v140 non-Undead actual combat summons and overflow never trigger typed observer",()=>{
  const state=createGame(0xfa41,undefined,undefined,S15_V140_ROSTER_VERSION);
  state.lobbySystemsEnabled=false;
  const player=humanPlayer(state);player.heroPowerId=null;player.trinketIds=[];
  const source=minion("rat-pack","v140-beast-source",{attack:3,health:1,reborn:true});
  const watcher=minion(S15_THUNDERING_ABOMINATION_ID,"v140-nonundead-observer",{health:100_000});
  player.board=[source,watcher,...fillers(5,"v140-beast-durable",100_000)];
  prepareDuel(state,[minion("defender-of-argus","v140-beast-enemy",{attack:100,health:1_000_000,taunt:false})]);
  const combat=gameReducer(state,{type:"END_TURN"}),battle=combat.lastBattle;
  assert.ok(battle);
  assert.ok(battle.events.some(e=>e.type==="summon"&&e.actorInstanceId===source.instanceId));
  assert.ok(!battle.events.some(e=>e.type==="buff"&&e.actorInstanceId===watcher.instanceId));
  const saved=humanPlayer(combat).board.find(c=>c.instanceId===watcher.instanceId);
  assert.deepEqual([saved?.attack,saved?.health],[watcher.attack,watcher.health]);
});

test("v140 ghost typed growth is animated but never written to eliminated board",()=>{
  const state=createGame(0xfa50,undefined,undefined,S15_V140_ROSTER_VERSION);
  state.lobbySystemsEnabled=false;
  for(const p of state.players){
    p.alive=false;p.health=0;p.gold=0;p.hand=[];p.ghostHand=[];p.board=[];p.shop=[];p.spellShop=null;
    p.additionalSpellShop=[];p.frozen=false;p.eliminatedRound=undefined;p.heroPowerId=null;p.trinketIds=[];
  }
  for(const [index,p] of state.players.slice(0,3).entries()){
    p.alive=true;p.health=1000;p.board=[minion("defender-of-argus",`v140-ghost-enemy-${index}`,{attack:100,health:1_000_000})];
  }
  const ghost=state.players[3];ghost.eliminatedRound=0;
  const source=minion("BG30_125","v140-ghost-source",{attack:1,health:1});
  const watcher=minion(S15_THUNDERING_ABOMINATION_ID,"v140-ghost-watcher",{health:100_000});
  ghost.board=[source,watcher,...fillers(5,"v140-ghost-fillers",100_000)];
  const before=structuredClone(ghost.board);
  const combat=gameReducer(state,{type:"END_TURN"});
  const battle=combat.lastRoundBattles.find(b=>b.isGhost&&(b.playerAId===ghost.id||b.playerBId===ghost.id));
  assert.ok(battle);
  const buffs=battle.events.filter(e=>e.type==="buff"&&e.actorInstanceId===watcher.instanceId);
  assert.deepEqual(buffs.map(e=>[e.attackDelta,e.healthDelta,e.retained]),[[3,3,false],[9,9,false],[9,9,false]]);
  assert.deepEqual(combat.players[3].board,before);
});

test("v140 non-Undead failed recruit summons are not typed growth; a real Undead summon still triggers",()=>{
  const s=createGame(0xfa61,undefined,undefined,S15_V140_ROSTER_VERSION);
  const p=humanPlayer(s);p.heroPowerId=null;p.trinketIds=[];
  const watcher=minion(S15_THUNDERING_ABOMINATION_ID,"v140-recruit-typed");
  const source=minion("BG30_125","v140-recruit-source",{attachments:[attachment("rat-pack","v140-rat-component")]});
  p.board=[source,watcher,...fillers(4,"v140-recruit-filler")];
  p.hand=[minion("BG28_303","v140-recruit-grave")];
  const next=playGraverobberAndDestroy(s,source.instanceId);
  // One slot fits the Skeleton; two additional Skeletons overflow. Other
  // deathrattle copies attempt non-Undead and must not contribute.
  const grown=humanPlayer(next).board.find(c=>c.instanceId===watcher.instanceId);
  assert.deepEqual([grown?.attack,grown?.health],[watcher.attack+3+9+9,watcher.health+3+9+9]);
  assert.equal(humanPlayer(next).board.filter(c=>c.definitionId==="live-skeleton-token").length,1);
});

test("v140 ordinary and Golden typed observers independently scale the same actual random overflow choice and coexist with untyped Crasher",()=>{
  const observedDeltas=new Set<number>();
  for(let seed=0xfa70;seed<0xfa80;seed++){
    const s=createGame(seed,undefined,undefined,S15_V140_ROSTER_VERSION);
    const p=humanPlayer(s);p.heroPowerId=null;p.trinketIds=[];
    const ordinary=minion(S15_THUNDERING_ABOMINATION_ID,"v140-random-ordinary");
    const golden=goldenMinion(S15_THUNDERING_ABOMINATION_ID,"v140-random-golden");
    const crasher=minion(S15_TOMB_RAIDER_ID,"v140-random-crasher");
    const source=minion("BG30_125","v140-random-source",{attachments:[attachment("BG25_806","v140-random-beast-component")]});
    p.board=[source,ordinary,golden,crasher,...fillers(2,"v140-random-filler")];
    p.hand=[minion("BG28_303","v140-random-grave")];
    const next=playGraverobberAndDestroy(s,source.instanceId),board=humanPlayer(next).board;
    assert.equal(board.length,7);assert.equal(board.filter(c=>c.definitionId==="live-skeleton-token").length,1);
    const find=(id:string)=>board.find(c=>c.instanceId===id)!;
    const generic=find(crasher.instanceId).attack-crasher.attack;
    // Two failed Skeletons plus one failed random Beast. If this random
    // print also has Undead/all, both typed watchers grow, not just one.
    assert.equal(generic,9);
    const a=find(ordinary.instanceId).attack-ordinary.attack-generic;
    const b=find(golden.instanceId).attack-golden.attack-generic;
    assert.ok(a===21||a===30);assert.equal(b,2*a);
    observedDeltas.add(a);
  }
  assert.ok(observedDeltas.size>=1);
});

test("v140 dead observer cannot grow from a later Undead deathrattle in the same combat",()=>{
  const s=createGame(0xfa82,undefined,undefined,S15_V140_ROSTER_VERSION);
  s.lobbySystemsEnabled=false;
  const p=humanPlayer(s);p.heroPowerId=null;p.trinketIds=[];
  const watcher=minion(S15_THUNDERING_ABOMINATION_ID,"v140-dead-watcher",{attack:1,health:1,taunt:true});
  const source=minion("BG30_125","v140-later-source",{attack:1,health:1});
  p.board=[watcher,source,...fillers(5,"v140-dead-fillers",100_000)];
  prepareDuel(s,[minion("defender-of-argus","v140-dead-enemy",{attack:100,health:1_000_000})]);
  const combat=gameReducer(s,{type:"END_TURN"}),battle=combat.lastBattle;assert.ok(battle);
  assert.ok(battle.events.some(e=>e.type==="summon"&&e.actorInstanceId===source.instanceId));
  assert.ok(!battle.events.some(e=>e.type==="buff"&&e.actorInstanceId===watcher.instanceId));
  assert.deepEqual([humanPlayer(combat).board[0].attack,humanPlayer(combat).board[0].health],[1,1]);
});

test("R128 visible fixed-summon overflow model includes real learned Ritual counts and excludes mixed-effect uncertainty",async()=>{
  const {knownRallyOverflowOptions}=await import("../lib/game/engine.ts");
  const macaw=minion("s15-BGS_078","r128-macaw");
  const chosen=minion("BG30_125","r128-skeleton-source");
  const alternative=goldenMinion("s15-BG37_041","r128-more-skeletons",{learnedDeathrattles:[{sourceInstanceId:"ritual-r128-six",definitionId:"s15-BG37_900e",golden:false,count:6}]});
  const ritual=minion("BG35_801","r128-ritual",{learnedDeathrattles:[{sourceInstanceId:"ritual-test-r128",definitionId:"s15-BG37_900e",golden:false,count:4}]});
  const mixed=minion("BG25_806","r128-unknown-random",{learnedDeathrattles:[{sourceInstanceId:"ritual-test-r128-random",definitionId:"s15-BG37_900e",golden:false}]});
  const typed=minion(S15_THUNDERING_ABOMINATION_ID,"r128-typed");
  const crasher=minion(S15_TOMB_RAIDER_ID,"r128-generic");
  const opts=knownRallyOverflowOptions([macaw,chosen,alternative,ritual,mixed,typed,crasher],macaw.instanceId);
  assert.equal(opts.watchers.length,2);assert.equal(opts.multiplier,1);
  assert.deepEqual(opts.candidates.map(c=>[c.id,c.known,c.attempts,c.printedPermanent]),
    [[chosen.instanceId,true,3,159],[alternative.instanceId,true,6,318],[ritual.instanceId,true,4,212],[mixed.instanceId,false,0,0]]);
  assert.equal(knownRallyOverflowOptions([macaw,chosen,typed],macaw.instanceId).candidates[0].printedPermanent,54);
});

test("R128 native full-board Macaw resolves actual overflow and records direct typed + warband growth without changing state",async()=>{
  const {advanceHeadlessGame,advanceHeadlessGameWithSummonGrowthDiagnostics}=await import("../lib/game/engine.ts");
  const s=createGame(0xfa95,undefined,undefined,S15_V140_ROSTER_VERSION);
  s.lobbySystemsEnabled=false;s.systemEventId=null;s.round=10;
  const p=humanPlayer(s);p.heroPowerId=null;p.trinketIds=[];p.gold=0;p.shop=[];p.hand=[];p.spellShop=null;p.additionalSpellShop=[];
  const macaw=minion("s15-BGS_078","r128-live-macaw",{attack:100,health:100_000});
  const chosen=minion("s15-BG37_041","r128-live-chosen",{attack:2000,health:100_000,learnedDeathrattles:[{sourceInstanceId:"ritual-r128-live-three",definitionId:"s15-BG37_900e",golden:false,count:3}]});
  const alternative=goldenMinion("s15-BG37_041","r128-live-alt",{attack:1,health:10,learnedDeathrattles:[{sourceInstanceId:"ritual-r128-live-six",definitionId:"s15-BG37_900e",golden:false,count:6}]});
  const typed=minion(S15_THUNDERING_ABOMINATION_ID,"r128-live-typed",{health:100_000});
  const crasher=minion(S15_TOMB_RAIDER_ID,"r128-live-generic",{health:100_000});
  p.board=[macaw,chosen,alternative,typed,crasher,...fillers(2,"r128-live-filler",100_000)];
  prepareDuel(s,[minion("defender-of-argus","r128-live-enemy",{attack:100,health:1_000_000})]);
  for(const player of s.players){player.isHuman=false;player.heroPowerId=null;player.trinketIds=[];}
  const growth:import("../lib/game/engine.ts").AiSummonGrowthReceipt[]=[],rallies:import("../lib/game/engine.ts").AiRallyOverflowReceipt[]=[];
  const next=advanceHeadlessGameWithSummonGrowthDiagnostics(s,{growth:r=>growth.push(r),rally:r=>rallies.push(r)});
  assert.deepEqual(next,advanceHeadlessGame(s));
  const r=rallies.find(r=>r.seat==="player-0"&&r.sourceId===macaw.instanceId);
  assert.ok(r&&r.fullLiving&&!r.auxiliary&&!r.ghost);assert.equal(r.targetId,chosen.instanceId);
  const pulses=r.growth.filter(x=>x.retained&&x.originalRecipient);
  assert.equal(pulses.filter(x=>x.mechanism==="typedOverflow").length,3);
  assert.equal(pulses.filter(x=>x.mechanism==="warbandOverflow").length,21);
  assert.equal(pulses.reduce((n,x)=>n+x.printedAttack+x.printedHealth,0),159);
  assert.ok(r.visible.candidates.some(c=>c.id===alternative.instanceId&&c.printedPermanent===318));
  assert.ok(growth.length>=pulses.length);
  const {qualifyingRally,summarizeOverflowGrowth}=await import("../scripts/diagnose-ai-summon-overflow-growth-v1.ts");
  const {knownRallyOverflowOptions}=await import("../lib/game/engine.ts");
  const {getAiStrategyProfile}=await import("../lib/game/ai.ts");
  const battle=next.lastRoundBattles.find(b=>b.playerAId==="player-0"||b.playerBId==="player-0");assert.ok(battle);
  const initial=battle.initialBoards["player-0"],ids=initial.map(c=>c.instanceId);
  assert.deepEqual(r.boardIds,ids);assert.deepEqual(r.visible,knownRallyOverflowOptions(initial,r.sourceId));
  const observed={...r,sameInitialPublic:true};
  const q=qualifyingRally(observed,ids);
  assert.deepEqual(q,{sourceId:macaw.instanceId,actualId:chosen.instanceId,alternativeId:alternative.instanceId,actualPrintedGain:159,potentialGap:159});
  assert.equal(qualifyingRally({...observed,sameInitialPublic:false},ids),null);
  assert.equal(qualifyingRally({...observed,growth:[]},ids),null);
  assert.equal(qualifyingRally({...observed,auxiliary:true},ids),null);
  assert.equal(qualifyingRally({...observed,repetition:1},ids),null);
  const game={seed:123,phases:1,trajectorySha256:"synthetic",allSides:1,rows:[{seat:"player-0",profile:getAiStrategyProfile("player-0").id,
    round:10,initialIds:ids,afterIds:ids,growth:growth.filter(g=>g.seat==="player-0"&&!g.ghost),rallies:[observed,observed]}]};
  const result=summarizeOverflowGrowth([game]);
  assert.equal(result.gate.windows,1);assert.equal(result.windows[0].rallies.length,2);assert.equal(result.gate.passed,false);
  assert.throws(()=>summarizeOverflowGrowth([game,game]),/duplicate seed/);
});

test("stage4 native full-board Crasher permanent stat gain crosses a real original Dragon threshold and records single written-back shield",()=>{
  const state=createGame(0xfa40,undefined,undefined,"battlegrounds-36.0.3-247416-s15-mix-v146");
  state.lobbySystemsEnabled=false;state.systemEventId=null;
  const player=humanPlayer(state);
  const source=minion("BG30_125","stage4-perm-source",{attack:1,health:1,reborn:true});
  const watcher=minion(S15_TOMB_RAIDER_ID,"stage4-perm-crasher");
  const dragon=minion("BG35_814","stage4-perm-dragon",{attack:3,health:100000,divineShield:false});
  player.board=[source,watcher,dragon,...fillers(4,"stage4-perm",100000)];
  prepareDuel(state,[minion("defender-of-argus","stage4-perm-enemy",{attack:100,health:1000000,taunt:false})]);
  for(const p of state.players){p.heroPowerId=null;p.trinketIds=[];}
  const rows:import("../lib/game/engine.ts").AiBonusKeywordGainReceipt[]=[];
  const observed=gameTransitionWithBonusKeywordGainDiagnostics(state,{type:"END_TURN"},r=>rows.push(r));
  assert.deepEqual(observed,gameTransition(state,{type:"END_TURN"}));
  const gains=rows.filter(r=>r.origin==="combat-permanent-stat-threshold"&&r.targetId===dragon.instanceId);
  assert.equal(gains.length,1);
  assert.deepEqual([gains[0].sourceId,gains[0].retentionMultiplier,gains[0].originalRecipient,gains[0].ghost],[watcher.instanceId,1,true,false]);
  assert.ok(humanPlayer(observed.state).board.find(c=>c.instanceId===dragon.instanceId)?.divineShield);
});
test("stage4 ghost Crasher threshold gain has no permanent writeback or duplicate",()=>{
  const state=createGame(0xfa50,undefined,undefined,"battlegrounds-36.0.3-247416-s15-mix-v146");
  state.lobbySystemsEnabled=false;state.systemEventId=null;
  for(const player of state.players){
    player.alive=false;player.health=0;player.gold=0;player.hand=[];player.ghostHand=[];player.board=[];player.shop=[];
    player.spellShop=null;player.additionalSpellShop=[];player.heroPowerId=null;player.trinketIds=[];player.eliminatedRound=undefined;
  }
  for(const [index,player] of state.players.slice(0,3).entries()){
    player.alive=true;player.health=1000;player.board=[minion("defender-of-argus","stage4-ghost-enemy-"+index,{attack:100,health:1000000,taunt:false})];
  }
  const ghost=state.players[3];ghost.eliminatedRound=0;
  const source=minion("BG30_125","stage4-ghost-source",{attack:1,health:1});
  const watcher=minion(S15_TOMB_RAIDER_ID,"stage4-ghost-crasher");
  const dragon=minion("BG35_814","stage4-ghost-dragon",{attack:3,health:100000,divineShield:false});
  ghost.board=[source,watcher,dragon,...fillers(4,"stage4-ghost",100000)];
  const before=structuredClone(ghost.board);
  const rows:import("../lib/game/engine.ts").AiBonusKeywordGainReceipt[]=[];
  const observed=gameTransitionWithBonusKeywordGainDiagnostics(state,{type:"END_TURN"},r=>rows.push(r));
  assert.deepEqual(observed,gameTransition(state,{type:"END_TURN"}));
  const gains=rows.filter(r=>r.origin==="combat-permanent-stat-threshold"&&r.targetId===dragon.instanceId);
  assert.equal(gains.length,1);
  assert.deepEqual([gains[0].sourceId,gains[0].retentionMultiplier,gains[0].originalRecipient,gains[0].ghost],[watcher.instanceId,0,true,true]);
  assert.deepEqual(observed.state.players[3].board,before);
});


test("v177 ghost Scarlet Survivor may complete combat copy only without mutating real eliminated source",()=>{
  const state=createGame(0xfa50,undefined,undefined,S15_V177_ROSTER_VERSION);
  state.lobbySystemsEnabled=false;state.systemEventId=null;
  for(const player of state.players){
    player.alive=false;player.health=0;player.gold=0;player.hand=[];player.ghostHand=[];player.board=[];player.shop=[];
    player.spellShop=null;player.additionalSpellShop=[];player.heroPowerId=null;player.trinketIds=[];player.eliminatedRound=undefined;
  }
  for(const [index,player] of state.players.slice(0,3).entries()){
    player.alive=true;player.health=1000;player.board=[minion("defender-of-argus","stage4-ghost-enemy-"+index,{attack:100,health:1000000,taunt:false})];
  }
  const ghost=state.players[3];ghost.eliminatedRound=0;
  const source=minion("BG30_125","stage4-ghost-source",{attack:1,health:1});
  const watcher=minion(S15_TOMB_RAIDER_ID,"stage4-ghost-crasher");
  const dragon=minion(S15_SCARLET_SURVIVOR_ID,"stage4-ghost-dragon",{attack:3,health:100000,divineShield:false});
  ghost.board=[source,watcher,dragon,...fillers(4,"stage4-ghost",100000)];
  const before=structuredClone(ghost.board);
  const rows:import("../lib/game/engine.ts").AiBonusKeywordGainReceipt[]=[];
  const observed=gameTransitionWithBonusKeywordGainDiagnostics(state,{type:"END_TURN"},r=>rows.push(r));
  assert.deepEqual(observed,gameTransition(state,{type:"END_TURN"}));
  const gains=rows.filter(r=>r.origin==="combat-permanent-stat-threshold"&&r.targetId===dragon.instanceId);
  assert.equal(gains.length,1);
  assert.deepEqual([gains[0].sourceId,gains[0].retentionMultiplier,gains[0].originalRecipient,gains[0].ghost],[watcher.instanceId,0,true,true]);
  assert.deepEqual(observed.state.players[3].board,before);
  assert.ok(observed.state.lastRoundBattles.every(b=>!b.events.some(e=>e.actorInstanceId===dragon.instanceId&&e.message.includes("完成使命，永久获得圣盾"))));
});


test("native death waves preserve simultaneous positions, actual event indices and Reborn identity", () => {
  const state = createGame(0xfa96);
  state.lobbySystemsEnabled = false;
  state.systemEventId = null;
  const player = humanPlayer(state);
  player.board = [
    minion("tabbycat-token", "wave-0", {attack:0, health:1000}),
    minion("tabbycat-token", "wave-1", {attack:0, health:3, reborn:true}),
    minion("tabbycat-token", "wave-2", {attack:0, health:4, taunt:true}),
    minion("tabbycat-token", "wave-3", {attack:0, health:5}),
  ];
  prepareDuel(state, [minion("tabbycat-token", "wave-enemy", {
    attack:100, health:1000, cleave:true,
  })]);
  for (const p of state.players) { p.heroPowerId=null; p.trinketIds=[]; }
  const rows: NativeCombatDeathWave[] = [];
  const observed = gameTransitionWithNativeDeathWaveDiagnostics(state, {type:"END_TURN"}, row => rows.push(row));
  assert.deepEqual(observed, gameTransition(state, {type:"END_TURN"}));
  assert.ok(observed.accepted);
  const battle = observed.state.lastBattle;
  assert.ok(battle);
  const wave = rows.find(r => r.deaths.some(d => d.instanceId === "wave-2"));
  assert.ok(wave);
  assert.deepEqual(wave.deaths.map(d => [d.instanceId,d.position,d.preRemovalBoardSize,d.survivorGap,d.maximumHealth]),
    [["wave-1",1,4,1,3],["wave-2",2,4,1,4],["wave-3",3,4,1,5]]);
  const receipts = rows.flatMap(r => r.deaths).sort((a,b)=>a.eventIndex-b.eventIndex);
  assert.deepEqual(receipts.map(r => [r.eventIndex,r.ownerId,r.instanceId,r.cardId]), battle.events.filter(e=>e.type==="death")
    .map(e => [e.index,e.actorPlayerId,e.actorInstanceId,e.minion?.cardId]));
  const reborn = receipts.find(r => !r.originalRecruitMinion && r.ownerId === player.id);
  assert.ok(reborn);
  assert.equal(reborn.maximumHealth,1);
  assert.equal(reborn.cardId,wave.deaths[0].cardId);
  assert.notEqual(reborn.instanceId,wave.deaths[0].instanceId);
  assert.ok(Object.isFrozen(wave) && Object.isFrozen(wave.deaths) && Object.isFrozen(wave.deaths[0].tribes));
});

test("native death diagnostics do not leak rejected actions or callback failures into live reduction", () => {
  const state = createGame(0xfa97);
  state.lobbySystemsEnabled=false; state.systemEventId=null;
  const player = humanPlayer(state);
  player.board = [minion("tabbycat-token","failure-check",{attack:0,health:1})];
  prepareDuel(state,[minion("tabbycat-token","failure-enemy",{attack:10,health:10})]);
  for (const p of state.players) { p.heroPowerId=null; p.trinketIds=[]; }
  const reject = gameTransitionWithNativeDeathWaveDiagnostics(state,{type:"SELL_MINION",boardIndex:99},
    () => assert.fail("rejected action emitted a death"));
  assert.equal(reject.accepted,false);
  assert.throws(() => gameTransitionWithNativeDeathWaveDiagnostics(state,{type:"END_TURN"},
    () => { throw Error("observer failure"); }),/observer failure/);
  const rows: NativeCombatDeathWave[]=[];
  assert.deepEqual(gameTransitionWithNativeDeathWaveDiagnostics(state,{type:"END_TURN"},r=>rows.push(r)),
    gameTransition(state,{type:"END_TURN"}));
  assert.ok(rows.length>0);
});
