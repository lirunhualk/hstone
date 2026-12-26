import assert from "node:assert/strict";
import test from "node:test";
import { S15_V70_ROSTER_VERSION, S15_REFINER_ID } from "../lib/game/s15-rotation-v70.ts";

import { FROSTLAMP_SEASON_ID } from "../lib/game/frostlamp-season.ts";
import { normalizePersistedGameState } from "../lib/game/save.ts";
import { getMinionDefinition } from "../lib/game/content.ts";
import {
  createGame,
  advanceHeadlessGame,
  advanceHeadlessGameWithResilientExchangeDiagnostics,
  type AiResilientExchangeReceipt,
  gameReducer,
  getScheduledPairings,
  scoreMinionForAi,
  type BattleEvent,
  type BloodGemSpellInstance,
  type BoardMinionInstance,
  type GameState,
  type PlayerState,
} from "../lib/game/engine.ts";
import { projectCombatBoard } from "../lib/game/playback.ts";

function humanPlayer(state: GameState): PlayerState {
  const player = state.players.find(
    (candidate) => candidate.id === state.humanPlayerId,
  );
  assert.ok(player);
  return player;
}

function definitionMinion(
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
    ...(definition.resilient ? { resilient: true } : {}),
    poisonous: definition.poisonous === true,
    venomous: definition.venomous === true,
    windfury: definition.windfury === true,
    cleave: definition.cleave === true,
    alwaysAttacksLowestAttack:
      definition.alwaysAttacksLowestAttack === true,
    description: definition.description,
    grantsTripleReward: false,
    poolCopies: 0,
    attachments: [],
    ...overrides,
    bloodGemAttack: overrides.bloodGemAttack ?? 0,
    bloodGemHealth: overrides.bloodGemHealth ?? 0,
    temporaryAttack: overrides.temporaryAttack ?? 0,
    temporaryHealth: overrides.temporaryHealth ?? 0,
    temporaryTaunt: overrides.temporaryTaunt ?? false,
    temporaryDivineShield:
      overrides.temporaryDivineShield ?? false,
    temporaryCrabDeathrattles:
      overrides.temporaryCrabDeathrattles ?? 0,
  };
}

function keepOnlyOneOpponent(
  state: GameState,
  enemyBoard: BoardMinionInstance[],
): PlayerState {
  for (const [index, player] of state.players.entries()) {
    player.gold = 0;
    player.hand = [];
    player.shop = [];
    player.frozen = false;
    if (index > 1) {
      player.alive = false;
      player.health = 0;
      player.board = [];
      player.eliminatedRound = undefined;
    }
  }
  const enemy = state.players[1];
  enemy.alive = true;
  enemy.health = 40;
  enemy.board = enemyBoard;
  return enemy;
}

function keepOnlyPoolDefinition(
  state: GameState,
  definitionId: string,
  copies: number,
): void {
  for (const id of Object.keys(state.pool)) {
    state.pool[id] = id === definitionId ? copies : 0;
  }
}

function enableMurlocLobby(state: GameState): void {
  state.activeTribes = [
    "murloc",
    "beast",
    "mech",
    "dragon",
    "undead",
  ];
}

function bloodGem(instanceId: string): BloodGemSpellInstance {
  return {
    kind: "bloodGem",
    instanceId,
    definitionId: "blood-gem",
    cardId: "BG20_GEM",
    name: "鲜血宝石",
    description: "使一个友方随从获得鲜血宝石的当前属性值。",
    spellFamily: "bloodGem",
  };
}

test("Expert Aviator summons a temporary copy of the highest-Attack hand minion before combat damage", () => {
  const state = createGame(5101);
  const human = humanPlayer(state);
  const aviator = definitionMinion(
    "BG34_140",
    "expert-aviator",
  );
  const filler = definitionMinion(
    "BG25_001",
    "aviator-filler",
    { attack: 0, health: 100 },
  );
  const lowerAttack = definitionMinion(
    "BG25_010",
    "lower-attack-hand",
    { attack: 12, health: 30, poolCopies: 1 },
  );
  const highestAttack = definitionMinion(
    "BG29_611",
    "highest-attack-hand",
    { attack: 37, health: 200, poolCopies: 3 },
  );
  human.board = [aviator, filler];
  human.hand = [lowerAttack, highestAttack];
  const poolBefore = state.pool[highestAttack.definitionId];
  keepOnlyOneOpponent(state, [
    definitionMinion("BG25_001", "aviator-enemy", {
      attack: 100,
      health: 100,
      taunt: true,
      reborn: false,
    }),
  ]);
  human.hand = [lowerAttack, highestAttack];

  const next = gameReducer(state, { type: "END_TURN" });
  const battle = next.lastBattle;
  assert.ok(battle);
  const attack = battle.events.find(
    (event) =>
      event.type === "attack" &&
      event.actorInstanceId === aviator.instanceId,
  );
  const summon = battle.events.find(
    (event) =>
      event.type === "summon" &&
      event.actorInstanceId === aviator.instanceId &&
      event.summonReason === "rallyFromHand",
  );
  const death = battle.events.find(
    (event) =>
      event.type === "death" &&
      event.actorInstanceId === aviator.instanceId,
  );
  assert.ok(attack);
  assert.ok(summon);
  assert.ok(death);
  assert.ok(attack.index < summon.index);
  assert.ok(summon.index < death.index);
  assert.equal(summon.boardIndex, 1);
  assert.equal(summon.minion?.definitionId, highestAttack.definitionId);
  assert.equal(summon.minion?.attack, highestAttack.attack);
  assert.equal(summon.minion?.health, highestAttack.health);
  assert.equal(summon.minion?.poolCopies, 0);
  assert.notEqual(summon.targetInstanceId, highestAttack.instanceId);
  assert.match(summon.message, /仅限本场战斗/u);

  const permanentHand = humanPlayer(next).hand.filter(
    (card): card is BoardMinionInstance => card.kind === "minion",
  );
  assert.deepEqual(
    permanentHand.map((card) => card.instanceId),
    [lowerAttack.instanceId, highestAttack.instanceId],
  );
  assert.equal(permanentHand[1].poolCopies, 3);
  assert.equal(next.pool[highestAttack.definitionId], poolBefore);
});

test("Expert Aviator does not reapply an owned Undead Army bonus to a rallyFromHand copy", () => {
  const state = createGame(5110);
  const human = humanPlayer(state);
  const aviator = definitionMinion(
    "BG34_140",
    "undead-army-expert-aviator",
    { health: 1_000 },
  );
  human.board = [
    aviator,
    definitionMinion("BG25_001", "undead-army-aviator-filler", {
      attack: 0,
      health: 1_000,
    }),
  ];
  const heldUndead = definitionMinion(
    "BG25_008",
    "undead-army-rally-hand",
    {
      tribe: "undead",
      tribes: ["undead"],
      attack: 7,
      health: 4,
    },
  );
  keepOnlyOneOpponent(state, [
    definitionMinion("BG25_001", "undead-army-rally-wall", {
      attack: 0,
      health: 1_000,
      taunt: true,
      reborn: false,
    }),
  ]);
  human.undeadArmyAttackBonus = 3;
  human.undeadArmyHealthBonus = 2;
  human.hand = [heldUndead];

  const combat = gameReducer(state, { type: "END_TURN" });
  const summon = combat.lastBattle?.events.find(
    (event) =>
      event.type === "summon" &&
      event.actorInstanceId === aviator.instanceId &&
      event.summonReason === "rallyFromHand",
  );
  assert.ok(summon);
  assert.deepEqual(
    [summon.minion?.attack, summon.minion?.health],
    [7, 4],
  );
  assert.deepEqual(
    humanPlayer(combat).hand.map((card) => [
      card.instanceId,
      card.kind === "minion" ? card.attack : undefined,
      card.kind === "minion" ? card.health : undefined,
    ]),
    [[heldUndead.instanceId, 7, 4]],
  );
});

test("Expert Aviator does not reapply an Undead Army gain that already reached the hand during combat", () => {
  const state = createGame(5111);
  const human = humanPlayer(state);
  const dustbone = definitionMinion(
    "BG33_323",
    "combat-army-dustbone",
    { health: 1_000_000 },
  );
  const aviator = definitionMinion(
    "BG34_140",
    "combat-army-expert-aviator",
    { health: 1_000_000 },
  );
  human.board = [dustbone, aviator];
  const heldUndead = definitionMinion(
    "BG25_008",
    "combat-army-rally-hand",
    {
      tribe: "undead",
      tribes: ["undead"],
      attack: 7,
      health: 4,
    },
  );
  keepOnlyOneOpponent(state, [
    definitionMinion("BG25_001", "combat-army-rally-wall", {
      attack: 0,
      health: 1_000_000,
      taunt: true,
      reborn: false,
    }),
  ]);
  human.undeadArmyAttackBonus = 3;
  human.hand = [heldUndead];

  const combat = gameReducer(state, { type: "END_TURN" });
  const battle = combat.lastBattle;
  assert.ok(battle);
  const armyGain = battle.events.find(
    (event) =>
      event.type === "buff" &&
      event.actorInstanceId === dustbone.instanceId &&
      event.attackDelta === 2,
  );
  const summon = battle.events.find(
    (event) =>
      event.type === "summon" &&
      event.actorInstanceId === aviator.instanceId &&
      event.summonReason === "rallyFromHand",
  );
  assert.ok(armyGain);
  assert.ok(summon);
  assert.ok(armyGain.index < summon.index);
  assert.deepEqual(
    [summon.minion?.attack, summon.minion?.health],
    [9, 4],
  );
});

test("Expert Aviator keeps combat-only Beast buffs on an Undead hand copy", () => {
  const state = createGame(5112);
  const human = humanPlayer(state);
  const hummingBird = definitionMinion(
    "BG26_805",
    "dual-tribe-humming-bird",
    { health: 1_000_000 },
  );
  const aviator = definitionMinion(
    "BG34_140",
    "dual-tribe-expert-aviator",
    { health: 1_000_000 },
  );
  human.board = [hummingBird, aviator];
  const heldDualTribe = definitionMinion(
    "BG25_008",
    "dual-tribe-rally-hand",
    {
      tribe: "beast",
      tribes: ["beast", "undead"],
      attack: 7,
      health: 4,
    },
  );
  keepOnlyOneOpponent(state, [
    definitionMinion("BG25_001", "dual-tribe-rally-wall", {
      attack: 0,
      health: 1_000_000,
      taunt: true,
      reborn: false,
    }),
  ]);
  human.undeadArmyAttackBonus = 3;
  human.undeadArmyHealthBonus = 2;
  human.hand = [heldDualTribe];

  const combat = gameReducer(state, { type: "END_TURN" });
  const summon = combat.lastBattle?.events.find(
    (event) =>
      event.type === "summon" &&
      event.actorInstanceId === aviator.instanceId &&
      event.summonReason === "rallyFromHand",
  );
  assert.ok(summon);
  assert.deepEqual(
    [summon.minion?.attack, summon.minion?.health],
    [8, 4],
  );
});

test("Golden Expert Aviator summons the two distinct highest-Attack hand minions in order", () => {
  const state = createGame(5102);
  const human = humanPlayer(state);
  const aviator = definitionMinion(
    "BG34_140",
    "golden-expert-aviator",
    { golden: true, attack: 6, health: 8 },
  );
  human.board = [
    aviator,
    definitionMinion("BG25_001", "golden-aviator-filler", {
      attack: 0,
      health: 100,
    }),
  ];
  const highest = definitionMinion(
    "BG29_611",
    "golden-aviator-highest",
    { attack: 30, health: 200 },
  );
  const second = definitionMinion(
    "BG25_010",
    "golden-aviator-second",
    { attack: 20, health: 200 },
  );
  const third = definitionMinion(
    "BG21_014",
    "golden-aviator-third",
    { attack: 10, health: 200 },
  );
  keepOnlyOneOpponent(state, [
    definitionMinion("BG25_001", "golden-aviator-enemy", {
      attack: 100,
      health: 100,
      taunt: true,
      reborn: false,
    }),
  ]);
  human.hand = [third, second, highest];

  const next = gameReducer(state, { type: "END_TURN" });
  const summons =
    next.lastBattle?.events.filter(
      (event) =>
        event.type === "summon" &&
        event.actorInstanceId === aviator.instanceId &&
        event.summonReason === "rallyFromHand",
    ) ?? [];
  assert.equal(summons.length, 2);
  assert.deepEqual(
    summons.map((event) => event.minion?.definitionId),
    [highest.definitionId, second.definitionId],
  );
  assert.deepEqual(
    summons.map((event) => event.boardIndex),
    [1, 2],
  );
  assert.equal(
    new Set(summons.map((event) => event.targetInstanceId)).size,
    2,
  );
  assert.deepEqual(
    humanPlayer(next).hand.map((card) => card.instanceId),
    [third.instanceId, second.instanceId, highest.instanceId],
  );
});

test("Expert Aviator does not reserve a future slot when its board is full at Rally time", () => {
  const state = createGame(5103);
  const human = humanPlayer(state);
  const aviator = definitionMinion(
    "BG34_140",
    "full-board-aviator",
  );
  human.board = [
    aviator,
    ...Array.from({ length: 6 }, (_, index) =>
      definitionMinion(
        "BG25_001",
        `full-board-aviator-filler-${index}`,
        { attack: 0, health: 100 },
      ),
    ),
  ];
  keepOnlyOneOpponent(state, [
    definitionMinion("BG25_001", "full-board-aviator-enemy", {
      attack: 100,
      health: 100,
      taunt: true,
      reborn: false,
    }),
  ]);
  human.hand = [
    definitionMinion("BG29_611", "full-board-aviator-hand", {
      attack: 50,
      health: 50,
    }),
  ];

  const next = gameReducer(state, { type: "END_TURN" });
  assert.equal(
    next.lastBattle?.events.some(
      (event) =>
        event.type === "summon" &&
        event.actorInstanceId === aviator.instanceId &&
        event.summonReason === "rallyFromHand",
    ),
    false,
  );
});

test("Windfury Expert Aviator can summon fresh copies of the same hand minion on both strikes", () => {
  const state = createGame(5104);
  const human = humanPlayer(state);
  const aviator = definitionMinion(
    "BG34_140",
    "windfury-expert-aviator",
    { windfury: true, health: 1000 },
  );
  human.board = [
    aviator,
    definitionMinion("BG25_001", "windfury-aviator-filler", {
      attack: 0,
      health: 1000,
    }),
  ];
  const held = definitionMinion(
    "BG29_611",
    "windfury-aviator-held",
    { attack: 25, health: 1000 },
  );
  keepOnlyOneOpponent(state, [
    definitionMinion("BG25_001", "windfury-aviator-enemy", {
      attack: 0,
      health: 1000,
      taunt: true,
      reborn: false,
    }),
  ]);
  human.hand = [held];

  const next = gameReducer(state, { type: "END_TURN" });
  const relevant =
    next.lastBattle?.events.filter(
      (event) =>
        event.actorInstanceId === aviator.instanceId &&
        (event.type === "attack" ||
          (event.type === "summon" &&
            event.summonReason === "rallyFromHand")),
    ) ?? [];
  assert.deepEqual(
    relevant.slice(0, 4).map((event) => event.type),
    ["attack", "summon", "attack", "summon"],
  );
  const firstTwoSummons = relevant
    .filter((event) => event.type === "summon")
    .slice(0, 2);
  assert.equal(firstTwoSummons.length, 2);
  assert.deepEqual(
    firstTwoSummons.map((event) => event.minion?.definitionId),
    [held.definitionId, held.definitionId],
  );
  assert.notEqual(
    firstTwoSummons[0].targetInstanceId,
    firstTwoSummons[1].targetInstanceId,
  );
  assert.equal(humanPlayer(next).hand[0].instanceId, held.instanceId);
});

test("AI Expert Aviator uses the same temporary hand-copy rules", () => {
  const state = createGame(5108);
  const aviator = definitionMinion(
    "BG34_140",
    "ai-expert-aviator",
    { health: 100 },
  );
  const enemy = keepOnlyOneOpponent(state, [
    definitionMinion("BG25_001", "ai-aviator-sacrifice", {
      attack: 50,
      health: 1,
      taunt: false,
      reborn: false,
    }),
    aviator,
    definitionMinion("BG25_001", "ai-aviator-taunt", {
      attack: 0,
      health: 1000,
      taunt: true,
      reborn: false,
    }),
    ...Array.from({ length: 4 }, (_, index) =>
      definitionMinion(
        "BG25_001",
        `ai-aviator-filler-${index}`,
        { attack: 0, health: 1000, reborn: false },
      ),
    ),
  ]);
  const held = definitionMinion(
    "BG25_010",
    "ai-aviator-held",
    { attack: 40, health: 100 },
  );
  enemy.hand = [held];
  humanPlayer(state).board = [
    definitionMinion("BG25_001", "ai-aviator-human-target", {
      attack: 100,
      health: 1000,
      taunt: true,
      reborn: false,
    }),
  ];

  const next = gameReducer(state, { type: "END_TURN" });
  const summon = next.lastBattle?.events.find(
    (event) =>
      event.type === "summon" &&
      event.actorPlayerId === enemy.id &&
      event.actorInstanceId === aviator.instanceId &&
      event.summonReason === "rallyFromHand",
  );
  assert.ok(summon);
  assert.equal(summon.minion?.definitionId, held.definitionId);
  assert.notEqual(summon.targetInstanceId, held.instanceId);
  assert.equal(
    next.players.find((player) => player.id === enemy.id)?.hand[0]
      .instanceId,
    held.instanceId,
  );
});

test("Sin'dorei Straight Shot removes Reborn and Taunt before damage and prevents the target from Reborning", () => {
  const state = createGame(5105);
  const human = humanPlayer(state);
  const straightShot = definitionMinion(
    "BG25_016",
    "sindorei-straight-shot",
  );
  human.board = [
    straightShot,
    definitionMinion("BG25_001", "straight-shot-filler", {
      attack: 0,
      health: 100,
    }),
  ];
  const target = definitionMinion(
    "BG25_010",
    "straight-shot-target",
    {
      attack: 100,
      health: 6,
      taunt: true,
      reborn: true,
    },
  );
  const enemy = keepOnlyOneOpponent(state, [target]);

  const next = gameReducer(state, { type: "END_TURN" });
  const battle = next.lastBattle;
  assert.ok(battle);
  const firstAttack = battle.events.find(
    (event) =>
      event.type === "attack" &&
      event.actorInstanceId === straightShot.instanceId,
  );
  const removal = battle.events.find(
    (event) =>
      event.type === "keywordRemoved" &&
      event.actorInstanceId === straightShot.instanceId,
  );
  assert.ok(firstAttack);
  assert.ok(removal);
  assert.ok(firstAttack.index < removal.index);
  assert.deepEqual(removal.removedKeywords, ["reborn", "taunt"]);
  assert.equal(removal.targetInstanceId, target.instanceId);
  assert.equal(removal.minion?.reborn, false);
  assert.equal(removal.minion?.taunt, false);
  assert.equal(
    battle.events.some(
      (event) =>
        event.type === "summon" &&
        event.summonReason === "reborn" &&
        event.actorInstanceId === target.instanceId,
    ),
    false,
  );
  const permanentTarget = next.players
    .find((player) => player.id === enemy.id)
    ?.board.find((minion) => minion.instanceId === target.instanceId);
  assert.ok(permanentTarget);
  assert.equal(permanentTarget.reborn, true);
  assert.equal(permanentTarget.taunt, true);
  assert.deepEqual(JSON.parse(JSON.stringify(removal)), removal);
});

test("Windfury Straight Shot re-evaluates Taunt and strips a different current target on its second strike", () => {
  const state = createGame(5106);
  const human = humanPlayer(state);
  const straightShot = definitionMinion(
    "BG25_016",
    "windfury-straight-shot",
    { health: 1000 },
  );
  human.board = [
    straightShot,
    definitionMinion("BG25_001", "straight-shot-filler-a", {
      attack: 0,
      health: 100,
    }),
    definitionMinion("BG25_001", "straight-shot-filler-b", {
      attack: 0,
      health: 100,
    }),
  ];
  const firstTarget = definitionMinion(
    "BG25_010",
    "straight-shot-taunt-a",
    { attack: 0, health: 100, taunt: true, reborn: false },
  );
  const secondTarget = definitionMinion(
    "BG25_010",
    "straight-shot-taunt-b",
    { attack: 0, health: 100, taunt: true, reborn: false },
  );
  keepOnlyOneOpponent(state, [firstTarget, secondTarget]);

  const next = gameReducer(state, { type: "END_TURN" });
  const relevant =
    next.lastBattle?.events.filter(
      (event) =>
        event.actorInstanceId === straightShot.instanceId &&
        (event.type === "attack" ||
          event.type === "keywordRemoved"),
    ) ?? [];
  assert.deepEqual(
    relevant.slice(0, 4).map((event) => event.type),
    [
      "attack",
      "keywordRemoved",
      "attack",
      "keywordRemoved",
    ],
  );
  const removals = relevant
    .filter((event) => event.type === "keywordRemoved")
    .slice(0, 2);
  assert.deepEqual(
    removals.map((event) => event.removedKeywords),
    [["taunt"], ["taunt"]],
  );
  assert.equal(
    new Set(removals.map((event) => event.targetInstanceId)).size,
    2,
  );
});

test("combat playback applies a structured keyword-removal snapshot", () => {
  const state = createGame(5107);
  const playerId = state.humanPlayerId;
  const target = definitionMinion(
    "BG25_010",
    "playback-keyword-target",
    { taunt: true, reborn: true },
  );
  const stripped = {
    ...target,
    taunt: false,
    reborn: false,
  };
  const event: BattleEvent = {
    index: 0,
    type: "keywordRemoved",
    actorPlayerId: playerId,
    actorInstanceId: "playback-straight-shot",
    targetPlayerId: playerId,
    targetInstanceId: target.instanceId,
    removedKeywords: ["reborn", "taunt"],
    minion: stripped,
    message: "辛多雷直射手移除了目标的复生和嘲讽。",
  };

  const [projected] = projectCombatBoard(
    [target],
    playerId,
    [event],
  );
  assert.equal(projected.instanceId, target.instanceId);
  assert.equal(projected.reborn, false);
  assert.equal(projected.taunt, false);
  assert.deepEqual(
    projectCombatBoard([target], "another-player", [event])[0],
    target,
  );
});

test("Dustbone Destroyer permanently improves current, held, and future Undead with normal and Golden values", () => {
  for (const [caseIndex, golden] of [false, true].entries()) {
    const state = createGame(5200 + caseIndex);
    const human = humanPlayer(state);
    const destroyer = definitionMinion(
      "BG33_323",
      `dustbone-${caseIndex}`,
      {
        golden,
        attack: 10,
        health: 50,
      },
    );
    const boardUndead = definitionMinion(
      "BG25_008",
      `dustbone-board-undead-${caseIndex}`,
      { attack: 1000, health: 1000 },
    );
    human.board = [destroyer, boardUndead];
    keepOnlyOneOpponent(state, [
      definitionMinion("BG29_611", `dustbone-enemy-${caseIndex}`, {
        attack: 100,
        health: 500,
        taunt: true,
        reborn: false,
      }),
    ]);
    const heldUndead = definitionMinion(
      "BG25_010",
      `dustbone-held-undead-${caseIndex}`,
      { poolCopies: 1 },
    );
    human.hand = [heldUndead];
    const poolBefore = JSON.parse(
      JSON.stringify(state.pool),
    ) as GameState["pool"];

    const combat = gameReducer(state, { type: "END_TURN" });
    const owner = humanPlayer(combat);
    const expected = golden ? 4 : 2;
    assert.equal(owner.undeadArmyAttackBonus, expected);
    assert.equal(owner.undeadArmyHealthBonus, 0);
    assert.equal(
      owner.board.find(
        (minion) => minion.instanceId === destroyer.instanceId,
      )?.attack,
      destroyer.attack + expected,
    );
    assert.equal(
      owner.board.find(
        (minion) => minion.instanceId === boardUndead.instanceId,
      )?.attack,
      boardUndead.attack + expected,
    );
    assert.equal(
      owner.hand.find(
        (card): card is BoardMinionInstance =>
          card.kind === "minion" &&
          card.instanceId === heldUndead.instanceId,
      )?.attack,
      heldUndead.attack + expected,
    );
    assert.deepEqual(combat.pool, poolBefore);

    const rallyBuffs =
      combat.lastBattle?.events.filter(
        (event) =>
          event.type === "buff" &&
          event.actorInstanceId === destroyer.instanceId &&
          event.attackDelta === expected,
      ) ?? [];
    assert.deepEqual(
      new Set(
        rallyBuffs.map((event) => event.targetInstanceId),
      ),
      new Set([destroyer.instanceId, boardUndead.instanceId]),
    );

    if (!golden) {
      const recruit = gameReducer(combat, { type: "CONTINUE" });
      const recruitHuman = humanPlayer(recruit);
      const futureUndead = definitionMinion(
        "BG25_001",
        "dustbone-future-undead",
        { poolCopies: 1 },
      );
      recruitHuman.shop = [futureUndead];
      recruitHuman.gold = 10;
      const bought = gameReducer(recruit, {
        type: "BUY_MINION",
        shopIndex: 0,
      });
      assert.equal(
        humanPlayer(bought).hand.find(
          (card): card is BoardMinionInstance =>
            card.kind === "minion" &&
            card.instanceId === futureUndead.instanceId,
        )?.attack,
        futureUndead.attack + expected,
      );
    }
  }
});

test("Valiant Counterattacker gains the target's Attack before damage, with the Golden version doubling only that gain", () => {
  for (const [caseIndex, golden] of [false, true].entries()) {
    const state = createGame(5210 + caseIndex);
    const human = humanPlayer(state);
    const counterattacker = definitionMinion(
      "BG34_604",
      `counterattacker-${caseIndex}`,
      {
        golden,
        attack: 2,
        health: 5,
      },
    );
    human.board = [
      counterattacker,
      definitionMinion("BG29_611", `counter-filler-${caseIndex}`, {
        attack: 1000,
        health: 1000,
      }),
    ];
    const target = definitionMinion(
      "BG29_611",
      `counter-target-${caseIndex}`,
      {
        attack: 7,
        health: 500,
        taunt: true,
        divineShield: false,
        reborn: false,
      },
    );
    keepOnlyOneOpponent(state, [target]);

    const combat = gameReducer(state, { type: "END_TURN" });
    const expectedGain = golden ? 14 : 7;
    const buff = combat.lastBattle?.events.find(
      (event) =>
        event.type === "buff" &&
        event.actorInstanceId === counterattacker.instanceId &&
        event.targetInstanceId === counterattacker.instanceId,
    );
    const damage = combat.lastBattle?.events.find(
      (event) =>
        event.type === "damage" &&
        event.actorPlayerId === human.id &&
        event.targetInstanceId === target.instanceId,
    );
    assert.equal(buff?.attackDelta, expectedGain);
    assert.equal(buff?.minion?.attack, 2 + expectedGain);
    assert.equal(damage?.amount, 2 + expectedGain);
    assert.equal(
      humanPlayer(combat).board.find(
        (minion) =>
          minion.instanceId === counterattacker.instanceId,
      )?.attack,
      2,
    );
  }
});

test("Stealth prevents targeting until Valiant Counterattacker attacks, then playback removes it", () => {
  const state = createGame(5220);
  const human = humanPlayer(state);
  const counterattacker = definitionMinion(
    "BG34_604",
    "stealth-counterattacker",
    { attack: 1, health: 100 },
  );
  const visibleFiller = definitionMinion(
    "BG29_611",
    "stealth-visible-filler",
    { attack: 0, health: 1 },
  );
  human.board = [counterattacker, visibleFiller];
  const enemy = keepOnlyOneOpponent(state, [
    definitionMinion("BG29_611", "stealth-enemy-a", {
      attack: 10,
      health: 1000,
      reborn: false,
    }),
    definitionMinion("BG29_611", "stealth-enemy-b", {
      attack: 1,
      health: 1000,
      reborn: false,
    }),
    definitionMinion("BG29_611", "stealth-enemy-c", {
      attack: 1,
      health: 1000,
      reborn: false,
    }),
  ]);

  const combat = gameReducer(state, { type: "END_TURN" });
  const battle = combat.lastBattle;
  assert.ok(battle);
  const firstEnemyAttack = battle.events.find(
    (event) =>
      event.type === "attack" &&
      event.actorPlayerId === enemy.id,
  );
  assert.equal(
    firstEnemyAttack?.targetInstanceId,
    visibleFiller.instanceId,
  );
  const stealthRemoval = battle.events.find(
    (event) =>
      event.type === "keywordRemoved" &&
      event.actorInstanceId === counterattacker.instanceId &&
      event.removedKeywords?.includes("stealth"),
  );
  assert.ok(stealthRemoval);
  assert.equal(stealthRemoval.targetPlayerId, human.id);
  assert.equal(
    stealthRemoval.targetInstanceId,
    counterattacker.instanceId,
  );
  assert.equal(stealthRemoval.minion?.stealth, false);
  assert.ok(
    battle.events.some(
      (event) =>
        event.type === "attack" &&
        event.actorPlayerId === enemy.id &&
        event.targetInstanceId === counterattacker.instanceId &&
        event.index > stealthRemoval.index,
    ),
  );

  const projected = projectCombatBoard(
    battle.initialBoards[human.id].filter(
      (minion): minion is BoardMinionInstance =>
        minion.kind === "minion",
    ),
    human.id,
    battle.events.slice(0, stealthRemoval.index + 1),
  );
  assert.equal(
    projected.find(
      (minion) =>
        minion.instanceId === counterattacker.instanceId,
    )?.stealth,
    false,
  );
});

test("a combat with only Stealthed targets terminates as a tie", () => {
  const state = createGame(5221);
  const human = humanPlayer(state);
  human.board = [
    definitionMinion("BG34_604", "double-stealth-human", {
      attack: 1,
      health: 100,
    }),
  ];
  keepOnlyOneOpponent(state, [
    definitionMinion("BG34_604", "double-stealth-enemy", {
      attack: 1,
      health: 100,
    }),
  ]);

  const combat = gameReducer(state, { type: "END_TURN" });
  assert.equal(combat.lastBattle?.winnerId, null);
  assert.equal(
    combat.lastBattle?.events.some(
      (event) => event.type === "attack",
    ),
    false,
  );
  assert.equal(
    combat.lastBattle?.events.at(-1)?.type,
    "battleEnd",
  );
});

test("Seabed Recruiter casts Chef's Choice once normally and twice while Golden", () => {
  for (const [caseIndex, golden] of [false, true].entries()) {
    const state = createGame(5230 + caseIndex);
    enableMurlocLobby(state);
    const human = humanPlayer(state);
    human.tavernTier = 6;
    const recruiter = definitionMinion(
      "BG34_925",
      `seabed-recruiter-${caseIndex}`,
      { golden, attack: 1, health: 5 },
    );
    const rightMurloc = definitionMinion(
      "BG32_330",
      `seabed-right-${caseIndex}`,
      { attack: 1000, health: 1000 },
    );
    human.board = [recruiter, rightMurloc];
    keepOnlyOneOpponent(state, [
      definitionMinion("BG29_611", `seabed-enemy-${caseIndex}`, {
        attack: 10,
        health: 1000,
        taunt: true,
        reborn: false,
      }),
    ]);
    human.hand = [];
    const candidateId = "BG33_140";
    const expected = golden ? 2 : 1;
    keepOnlyPoolDefinition(state, candidateId, expected);

    const combat = gameReducer(state, { type: "END_TURN" });
    const gains =
      combat.lastBattle?.events.filter(
        (event) =>
          event.type === "cardGain" &&
          event.actorInstanceId === recruiter.instanceId &&
          event.cardGainResult === "added",
      ) ?? [];
    assert.equal(gains.length, expected);
    assert.equal(
      humanPlayer(combat).hand.filter(
        (card) =>
          card.kind === "minion" &&
          card.definitionId === candidateId,
      ).length,
      expected,
    );
    assert.equal(combat.pool[candidateId], 0);
  }
});

test("Golden Windfury Seabed Recruiter re-evaluates each cast and triggers combat Tavern-Spell responders", () => {
  const state = createGame(5232);
  enableMurlocLobby(state);
  const human = humanPlayer(state);
  human.tavernTier = 6;
  const recruiter = definitionMinion(
    "BG34_925",
    "windfury-golden-seabed",
    {
      golden: true,
      windfury: true,
      attack: 1,
      health: 100,
    },
  );
  const rightMurloc = definitionMinion(
    "BG32_330",
    "windfury-seabed-right",
    { attack: 1000, health: 1000 },
  );
  const hooktail = definitionMinion(
    "BG27_005",
    "windfury-seabed-hooktail",
    { attack: 0, health: 1000 },
  );
  human.board = [recruiter, rightMurloc, hooktail];
  keepOnlyOneOpponent(state, [
    definitionMinion("BG29_611", "windfury-seabed-enemy", {
      attack: 60,
      health: 5000,
      taunt: true,
      reborn: false,
    }),
  ]);
  human.hand = [];
  const candidateId = "BG33_140";
  keepOnlyPoolDefinition(state, candidateId, 4);

  const combat = gameReducer(state, { type: "END_TURN" });
  const gains =
    combat.lastBattle?.events.filter(
      (event) =>
        event.type === "cardGain" &&
        event.actorInstanceId === recruiter.instanceId &&
        event.cardGainResult === "added",
    ) ?? [];
  assert.equal(gains.length, 4);
  const responsePulses =
    combat.lastBattle?.events.filter(
      (event) =>
        event.type === "buff" &&
        event.actorInstanceId === hooktail.instanceId &&
        event.targetInstanceId === recruiter.instanceId,
    ) ?? [];
  assert.equal(responsePulses.length, 4);
  const gainedMurlocs = humanPlayer(combat).hand.filter(
    (card): card is BoardMinionInstance =>
      card.kind === "minion" &&
      card.definitionId === candidateId,
  );
  assert.equal(gainedMurlocs.length, 4);
  assert.equal(
    gainedMurlocs.some((minion) => minion.golden),
    false,
  );

  const recruit = gameReducer(combat, { type: "CONTINUE" });
  const recruitMurlocs = humanPlayer(recruit).hand.filter(
    (card): card is BoardMinionInstance =>
      card.kind === "minion" && card.definitionId === candidateId,
  );
  assert.equal(recruitMurlocs.length, 2);
  assert.equal(
    recruitMurlocs.filter((minion) => minion.golden).length,
    1,
  );
  assert.equal(
    recruitMurlocs.filter((minion) => !minion.golden).length,
    1,
  );
});

test("Seabed Recruiter preserves the pool with a full hand but still counts as casting Chef's Choice", () => {
  const state = createGame(5233);
  enableMurlocLobby(state);
  const human = humanPlayer(state);
  human.tavernTier = 6;
  const recruiter = definitionMinion(
    "BG34_925",
    "full-hand-seabed",
    { attack: 1, health: 5 },
  );
  const hooktail = definitionMinion(
    "BG27_005",
    "full-hand-seabed-hooktail",
    { attack: 0, health: 1000 },
  );
  human.board = [
    recruiter,
    definitionMinion("BG32_330", "full-hand-seabed-right", {
      attack: 1000,
      health: 1000,
    }),
    hooktail,
  ];
  keepOnlyOneOpponent(state, [
    definitionMinion("BG29_611", "full-hand-seabed-enemy", {
      attack: 10,
      health: 1000,
      taunt: true,
      reborn: false,
    }),
  ]);
  human.hand = Array.from({ length: 10 }, (_, index) =>
    definitionMinion(
      "BG29_611",
      `full-hand-seabed-card-${index}`,
    ),
  );
  const candidateId = "BG33_140";
  keepOnlyPoolDefinition(state, candidateId, 1);

  const combat = gameReducer(state, { type: "END_TURN" });
  assert.equal(humanPlayer(combat).hand.length, 10);
  assert.equal(combat.pool[candidateId], 1);
  assert.ok(
    combat.lastBattle?.events.some(
      (event) =>
        event.type === "cardGain" &&
        event.actorInstanceId === recruiter.instanceId &&
        event.cardGainResult === "handFull",
    ),
  );
  assert.ok(
    combat.lastBattle?.events.some(
      (event) =>
        event.type === "buff" &&
        event.actorInstanceId === hooktail.instanceId &&
        event.targetInstanceId === recruiter.instanceId,
    ),
  );
});

test("Seabed Recruiter grants a consolation Coin when Chef's Choice has no candidate", () => {
  const state = createGame(5234);
  enableMurlocLobby(state);
  const human = humanPlayer(state);
  human.tavernTier = 6;
  const recruiter = definitionMinion(
    "BG34_925",
    "empty-pool-seabed",
    { attack: 1, health: 5 },
  );
  human.board = [
    recruiter,
    definitionMinion("BG32_330", "empty-pool-seabed-right", {
      attack: 1000,
      health: 1000,
    }),
  ];
  keepOnlyOneOpponent(state, [
    definitionMinion("BG29_611", "empty-pool-seabed-enemy", {
      attack: 10,
      health: 1000,
      taunt: true,
      reborn: false,
    }),
  ]);
  human.hand = [];
  keepOnlyPoolDefinition(state, "BG33_140", 0);

  const combat = gameReducer(state, { type: "END_TURN" });
  assert.equal(humanPlayer(combat).hand.length, 1);
  assert.equal(humanPlayer(combat).hand[0]?.kind, "consolationCoin");
  assert.ok(
    combat.lastBattle?.events.some(
      (event) =>
        event.type === "cardGain" &&
        event.actorInstanceId === recruiter.instanceId &&
        event.cardGainResult === "noCandidate",
    ),
  );
});

test("Seabed Recruiter's Chef's Choice triple waits for Recruit", () => {
  const state = createGame(5235);
  enableMurlocLobby(state);
  const human = humanPlayer(state);
  human.tavernTier = 6;
  const recruiter = definitionMinion(
    "BG34_925",
    "triple-seabed",
    { attack: 1, health: 5 },
  );
  human.board = [
    recruiter,
    definitionMinion("BG32_330", "triple-seabed-right", {
      attack: 1000,
      health: 1000,
    }),
  ];
  keepOnlyOneOpponent(state, [
    definitionMinion("BG29_611", "triple-seabed-enemy", {
      attack: 10,
      health: 1000,
      taunt: true,
      reborn: false,
    }),
  ]);
  const candidateId = "BG33_140";
  human.hand = [
    definitionMinion(candidateId, "triple-seabed-held-a", {
      poolCopies: 1,
    }),
    definitionMinion(candidateId, "triple-seabed-held-b", {
      poolCopies: 1,
    }),
  ];
  keepOnlyPoolDefinition(state, candidateId, 1);

  const combat = gameReducer(state, { type: "END_TURN" });
  const matching = humanPlayer(combat).hand.filter(
    (card): card is BoardMinionInstance =>
      card.kind === "minion" &&
      card.definitionId === candidateId,
  );
  assert.equal(matching.length, 3);
  assert.equal(matching.some((minion) => minion.golden), false);
  assert.equal(combat.pool[candidateId], 0);

  const recruit = gameReducer(combat, { type: "CONTINUE" });
  const combined = humanPlayer(recruit).hand.filter(
    (card): card is BoardMinionInstance =>
      card.kind === "minion" && card.definitionId === candidateId,
  );
  assert.equal(combined.length, 1);
  assert.equal(combined[0].golden, true);
  assert.equal(combined[0].poolCopies, 3);
});

test("AI Seabed Recruiter gains the card without leaking its hidden identity into combat events", () => {
  const state = createGame(5236);
  enableMurlocLobby(state);
  const recruiter = definitionMinion(
    "BG34_925",
    "ai-seabed",
    { attack: 1, health: 5 },
  );
  const enemy = keepOnlyOneOpponent(state, [
    recruiter,
    definitionMinion("BG32_330", "ai-seabed-right", {
      attack: 0,
      health: 1000,
    }),
  ]);
  humanPlayer(state).board = [
    definitionMinion("BG29_611", "ai-seabed-human-target", {
      attack: 10,
      health: 1000,
      taunt: true,
      reborn: false,
    }),
  ];
  enemy.tavernTier = 6;
  enemy.hand = [];
  const candidateId = "BG33_140";
  keepOnlyPoolDefinition(state, candidateId, 1);

  const combat = gameReducer(state, { type: "END_TURN" });
  const aiOwner = combat.players.find((player) => player.id === enemy.id);
  assert.equal(
    aiOwner?.hand.filter(
      (card) =>
        card.kind === "minion" &&
        card.definitionId === candidateId,
    ).length,
    1,
  );
  const gain = combat.lastBattle?.events.find(
    (event) =>
      event.type === "cardGain" &&
      event.actorInstanceId === recruiter.instanceId &&
      event.cardGainResult === "added",
  );
  assert.ok(gain);
  assert.equal(gain.cardName, undefined);
  assert.equal(gain.targetInstanceId, undefined);
  assert.equal(gain.minion, undefined);
  assert.equal(gain.message.includes("江河弹跳鱼"), false);
});

test("Bile Spitter Murloc grants Venomous to one or two distinct other Murlocs only for combat", () => {
  for (const [caseIndex, golden] of [false, true].entries()) {
    const state = createGame(5240 + caseIndex);
    const human = humanPlayer(state);
    const spitter = definitionMinion(
      "BG33_318",
      `bile-spitter-${caseIndex}`,
      { golden, attack: 1, health: 100 },
    );
    const candidates = Array.from({ length: 3 }, (_, index) =>
      definitionMinion(
        "BG32_330",
        `bile-candidate-${caseIndex}-${index}`,
        { attack: 0, health: 1000, venomous: false },
      ),
    );
    human.board = [spitter, ...candidates];
    keepOnlyOneOpponent(state, [
      definitionMinion("BG24_009", `bile-enemy-${caseIndex}`, {
        attack: 0,
        health: 1000,
        taunt: true,
        divineShield: false,
        reborn: false,
      }),
    ]);

    const combat = gameReducer(state, { type: "END_TURN" });
    const grants =
      combat.lastBattle?.events.filter(
        (event) =>
          event.type === "buff" &&
          event.actorInstanceId === spitter.instanceId &&
          event.minion?.venomous === true,
      ) ?? [];
    const expected = golden ? 2 : 1;
    assert.equal(grants.length, expected);
    assert.equal(
      new Set(
        grants.map((event) => event.targetInstanceId),
      ).size,
      expected,
    );
    assert.ok(
      grants.every(
        (event) =>
          event.targetInstanceId !== spitter.instanceId,
      ),
    );
    assert.ok(
      candidates.every(
        (candidate) =>
          humanPlayer(combat).board.find(
            (minion) =>
              minion.instanceId === candidate.instanceId,
          )?.venomous === false,
      ),
    );
  }
});

test("Blood Gem Refiner permanently improves Gems with normal, Golden, and Windfury Rally counts", () => {
  const cases = [
    {
      golden: false,
      windfury: false,
      enemyAttack: 200,
      expectedAttack: 2,
      expectedHealth: 3,
    },
    {
      golden: true,
      windfury: false,
      enemyAttack: 200,
      expectedAttack: 3,
      expectedHealth: 5,
    },
    {
      golden: false,
      windfury: true,
      enemyAttack: 60,
      expectedAttack: 3,
      expectedHealth: 5,
    },
  ] as const;

  for (const [caseIndex, scenario] of cases.entries()) {
    const state = createGame(5250 + caseIndex);
    const human = humanPlayer(state);
    const refiner = definitionMinion(
      "BG33_885",
      `blood-refiner-${caseIndex}`,
      {
        golden: scenario.golden,
        windfury: scenario.windfury,
        attack: 1,
        health: 100,
      },
    );
    const recipient = definitionMinion(
      "BG29_611",
      `blood-refiner-recipient-${caseIndex}`,
      { attack: 1, health: 1 },
    );
    human.board = [refiner, recipient];
    keepOnlyOneOpponent(state, [
      definitionMinion("BG29_611", `blood-refiner-enemy-${caseIndex}`, {
        attack: scenario.enemyAttack,
        health: 5000,
        taunt: true,
        reborn: false,
      }),
    ]);
    const gem = bloodGem(`blood-refiner-gem-${caseIndex}`);
    human.hand = [gem];

    const combat = gameReducer(state, { type: "END_TURN" });
    assert.equal(
      humanPlayer(combat).bloodGemAttack,
      scenario.expectedAttack,
    );
    assert.equal(
      humanPlayer(combat).bloodGemHealth,
      scenario.expectedHealth,
    );

    const recruit = gameReducer(combat, { type: "CONTINUE" });
    const cast = gameReducer(recruit, {
      type: "CAST_BLOOD_GEM",
      cardInstanceId: gem.instanceId,
      targetInstanceId: recipient.instanceId,
    });
    const buffed = humanPlayer(cast).board.find(
      (minion) => minion.instanceId === recipient.instanceId,
    );
    assert.equal(
      buffed?.attack,
      recipient.attack + scenario.expectedAttack,
    );
    assert.equal(
      buffed?.health,
      recipient.health + scenario.expectedHealth,
    );
  }
});

test("Dead Sea Ravager selects at most four distinct allies per pulse and Golden repeats the pulse despite Brann, Titus, and Drakkari", () => {
  for (const [caseIndex, golden] of [false, true].entries()) {
    const state = createGame(5260 + caseIndex);
    const human = humanPlayer(state);
    const ravager = definitionMinion(
      "BG34_765",
      `dead-sea-ravager-${caseIndex}`,
      {
        golden,
        attack: 7,
        health: 5,
      },
    );
    const candidates = [
      definitionMinion(
        "BG_LOE_077",
        `dead-sea-brann-${caseIndex}`,
        { attack: 0, health: 1000 },
      ),
      definitionMinion(
        "BG25_354",
        `dead-sea-titus-${caseIndex}`,
        { attack: 0, health: 1000 },
      ),
      definitionMinion(
        "BG26_ICC_901",
        `dead-sea-drakkari-${caseIndex}`,
        { attack: 0, health: 1000 },
      ),
      ...Array.from({ length: 3 }, (_, index) =>
        definitionMinion(
          "BG29_611",
          `dead-sea-filler-${caseIndex}-${index}`,
          { attack: 0, health: 1000 },
        ),
      ),
    ];
    human.board = [ravager, ...candidates];
    keepOnlyOneOpponent(state, [
      definitionMinion("BG29_611", `dead-sea-enemy-${caseIndex}`, {
        attack: 10,
        health: 1000,
        taunt: true,
        reborn: false,
      }),
    ]);

    const combat = gameReducer(state, { type: "END_TURN" });
    const buffs =
      combat.lastBattle?.events.filter(
        (event) =>
          event.type === "buff" &&
          event.actorInstanceId === ravager.instanceId &&
          event.targetInstanceId !== ravager.instanceId,
      ) ?? [];
    const repetitions = golden ? 2 : 1;
    assert.equal(buffs.length, 4 * repetitions);
    assert.ok(
      buffs.every((event) => event.attackDelta === 7),
    );
    const counts = new Map<string, number>();
    for (const event of buffs) {
      assert.ok(event.targetInstanceId);
      counts.set(
        event.targetInstanceId,
        (counts.get(event.targetInstanceId) ?? 0) + 1,
      );
    }
    assert.ok(
      [...counts.values()].every(
        (count) => count <= repetitions,
      ),
    );
    assert.ok(
      candidates.every(
        (candidate) =>
          humanPlayer(combat).board.find(
            (minion) =>
              minion.instanceId === candidate.instanceId,
          )?.attack === 0,
      ),
    );
  }
});

test("Merciless Queen's Guard Battlecry combines Brann and Golden repetitions while each Queen's Command pulse gets Tavern Spell bonuses", () => {
  for (const [caseIndex, golden] of [false, true].entries()) {
    const state = createGame(5280 + caseIndex);
    const human = humanPlayer(state);
    const brann = definitionMinion(
      "BG_LOE_077",
      `queen-guard-brann-${caseIndex}`,
      { attack: 10, health: 10 },
    );
    const spellResponder = definitionMinion(
      "BG28_741",
      `queen-guard-responder-${caseIndex}`,
      {
        tribe: "neutral",
        tribes: [],
        attack: 10,
        health: 10,
        divineShield: true,
      },
    );
    const guard = definitionMinion(
      "BG34_926",
      `queen-guard-battlecry-${caseIndex}`,
      { golden, attack: 3, health: 3 },
    );
    human.board = [brann, spellResponder];
    human.hand = [guard];
    human.tavernSpellAttackBonus = 1;
    human.tavernSpellHealthBonus = 2;

    const next = gameReducer(state, {
      type: "PLAY_MINION",
      handIndex: 0,
    });
    const nextHuman = humanPlayer(next);
    const castCount = golden ? 4 : 2;
    const nextGuard = nextHuman.board.find(
      (minion) => minion.instanceId === guard.instanceId,
    );
    const nextBrann = nextHuman.board.find(
      (minion) => minion.instanceId === brann.instanceId,
    );
    const nextResponder = nextHuman.board.find(
      (minion) => minion.instanceId === spellResponder.instanceId,
    );

    assert.equal(nextHuman.tavernSpellsCastThisTurn, castCount);
    assert.equal(
      nextHuman.cardsPlayedThisTurn,
      1,
      "synthetic Tavern Spell casts must not count as extra played cards",
    );
    assert.equal(
      nextHuman.lastTavernSpellDefinitionId,
      "tavern-spell-queens-command",
    );
    assert.deepEqual(
      [nextGuard?.attack, nextGuard?.health],
      [guard.attack + 6 * castCount, guard.health + 8 * castCount],
      "the Naga Guard must receive both +2/+2 pulses and both per-pulse Tavern Spell bonuses",
    );
    assert.deepEqual(
      [nextBrann?.attack, nextBrann?.health],
      [brann.attack + 3 * castCount, brann.health + 4 * castCount],
    );
    assert.deepEqual(
      [nextResponder?.attack, nextResponder?.health],
      [
        spellResponder.attack + 7 * castCount,
        spellResponder.health + 4 * castCount,
      ],
      "the Shield responder must trigger once after every complete synthetic cast",
    );
  }
});

test("Windfury Queen's Guard casts before each strike, responds to each spell, and can fire its Deathrattle from the same lethal attack", () => {
  for (const [caseIndex, golden] of [false, true].entries()) {
    const state = createGame(5290 + caseIndex);
    const human = humanPlayer(state);
    const guard = definitionMinion(
      "BG34_926",
      `queen-guard-windfury-${caseIndex}`,
      {
        golden,
        attack: 1,
        health: 100,
        taunt: true,
        windfury: true,
      },
    );
    const spellResponder = definitionMinion(
      "BG28_741",
      `queen-guard-combat-responder-${caseIndex}`,
      {
        tribe: "neutral",
        tribes: [],
        attack: 0,
        health: 1000,
        divineShield: true,
      },
    );
    human.board = [guard, spellResponder];
    human.tavernSpellAttackBonus = 1;
    human.tavernSpellHealthBonus = 2;
    const permanentBoard = structuredClone(human.board);
    keepOnlyOneOpponent(state, [
      definitionMinion(
        "BG29_611",
        `queen-guard-windfury-enemy-${caseIndex}`,
        {
          attack: 60,
          health: 5000,
          taunt: true,
          reborn: false,
        },
      ),
    ]);

    const combat = gameReducer(state, { type: "END_TURN" });
    const events = combat.lastBattle?.events ?? [];
    const rallyCasts = events.filter(
      (event) =>
        event.type === "tavernSpellCast" &&
        event.actorInstanceId === guard.instanceId &&
        event.message.includes("进击"),
    );
    const deathrattleCasts = events.filter(
      (event) =>
        event.type === "tavernSpellCast" &&
        event.actorInstanceId === guard.instanceId &&
        event.message.includes("亡语"),
    );
    const responseBuffs = events.filter(
      (event) =>
        event.type === "buff" &&
        event.actorInstanceId === spellResponder.instanceId &&
        event.targetInstanceId === spellResponder.instanceId &&
        event.attackDelta === 4,
    );
    const expectedRallyCasts = golden ? 4 : 2;
    const expectedDeathrattleCasts = golden ? 2 : 1;

    assert.equal(rallyCasts.length, expectedRallyCasts);
    assert.equal(deathrattleCasts.length, expectedDeathrattleCasts);
    assert.equal(
      responseBuffs.length,
      expectedRallyCasts + expectedDeathrattleCasts,
    );
    assert.deepEqual(humanPlayer(combat).board, permanentBoard);

    if (!golden) {
      const guardAttacks = events.filter(
        (event) =>
          event.type === "attack" &&
          event.actorInstanceId === guard.instanceId,
      );
      const guardDeath = events.find(
        (event) =>
          event.type === "death" &&
          event.actorInstanceId === guard.instanceId,
      );
      assert.equal(guardAttacks.length, 2);
      assert.ok(guardDeath);
      assert.ok(guardAttacks[1].index < rallyCasts[1].index);
      assert.ok(rallyCasts[1].index < guardDeath.index);
      assert.ok(guardDeath.index < deathrattleCasts[0].index);
    }
  }
});

test("Queen's Guard Deathrattle composes with ordinary and Golden Titus without persisting combat buffs", () => {
  const cases = [
    { guardGolden: false, titusGolden: false, expectedCasts: 2 },
    { guardGolden: true, titusGolden: true, expectedCasts: 6 },
  ] as const;

  for (const [caseIndex, scenario] of cases.entries()) {
    const state = createGame(5300 + caseIndex);
    const human = humanPlayer(state);
    const guard = definitionMinion(
      "BG34_926",
      `queen-guard-deathrattle-${caseIndex}`,
      {
        golden: scenario.guardGolden,
        attack: 0,
        health: 1,
        taunt: true,
      },
    );
    const titus = definitionMinion(
      "BG25_354",
      `queen-guard-titus-${caseIndex}`,
      {
        golden: scenario.titusGolden,
        attack: 0,
        health: 1000,
      },
    );
    const survivor = definitionMinion(
      "BG29_611",
      `queen-guard-survivor-${caseIndex}`,
      { attack: 0, health: 1000 },
    );
    human.board = [guard, titus, survivor];
    const permanentBoard = structuredClone(human.board);
    keepOnlyOneOpponent(state, [
      definitionMinion(
        "BG29_611",
        `queen-guard-deathrattle-enemy-${caseIndex}`,
        {
          attack: 100,
          health: 5000,
          taunt: true,
          reborn: false,
        },
      ),
    ]);

    const combat = gameReducer(state, { type: "END_TURN" });
    const deathrattleCasts =
      combat.lastBattle?.events.filter(
        (event) =>
          event.type === "tavernSpellCast" &&
          event.actorInstanceId === guard.instanceId &&
          event.message.includes("亡语"),
      ) ?? [];
    assert.equal(deathrattleCasts.length, scenario.expectedCasts);
    assert.deepEqual(humanPlayer(combat).board, permanentBoard);
  }
});

test("AI Queen's Guard uses combat-only Rally and Deathrattle state", () => {
  const state = createGame(5310);
  const guard = definitionMinion("BG34_926", "ai-queen-guard", {
    attack: 1,
    health: 20,
    taunt: true,
  });
  const ally = definitionMinion("BG29_611", "ai-queen-guard-ally", {
    attack: 0,
    health: 1000,
  });
  const enemy = keepOnlyOneOpponent(state, [guard, ally]);
  humanPlayer(state).board = [
    definitionMinion("BG29_611", "ai-queen-guard-human-target", {
      attack: 100,
      health: 5000,
      taunt: true,
      reborn: false,
    }),
  ];
  const permanentBoard = structuredClone(enemy.board);

  const combat = gameReducer(state, { type: "END_TURN" });
  const nextEnemy = combat.players.find(
    (player) => player.id === enemy.id,
  );
  assert.ok(nextEnemy);
  assert.deepEqual(
    [...nextEnemy.board].sort((left, right) =>
      left.instanceId.localeCompare(right.instanceId),
    ),
    [...permanentBoard].sort((left, right) =>
      left.instanceId.localeCompare(right.instanceId),
    ),
  );
  const casts =
    combat.lastBattle?.events.filter(
      (event) =>
        event.type === "tavernSpellCast" &&
        event.actorPlayerId === enemy.id &&
        event.actorInstanceId === guard.instanceId,
    ) ?? [];
  assert.equal(casts.length, 2);
});

test("ghost Rally effects animate in combat without mutating the eliminated owner's hand, pool, or persistent bonuses", () => {
  const state = createGame(5270);
  for (const player of state.players) {
    player.alive = false;
    player.health = 0;
    player.gold = 0;
    player.hand = [];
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
    player.health = 100;
    player.board = [
      definitionMinion("BG29_611", `ghost-rally-live-${index}`, {
        attack: 0,
        health: 10000,
        reborn: false,
      }),
    ];
  }
  const ghost = state.players[3];
  ghost.eliminatedRound = 1;
  const queenGuard = definitionMinion(
    "BG34_926",
    "ghost-rally-queen-guard",
    { attack: 10, health: 1000 },
  );
  const dustbone = definitionMinion(
    "BG33_323",
    "ghost-rally-dustbone",
    { attack: 10, health: 1000 },
  );
  const refiner = definitionMinion(
    "BG33_885",
    "ghost-rally-refiner",
    { attack: 10, health: 1000 },
  );
  const recruiter = definitionMinion(
    "BG34_925",
    "ghost-rally-recruiter",
    { attack: 10, health: 1000 },
  );
  const rightMurloc = definitionMinion(
    "BG32_330",
    "ghost-rally-right",
    { attack: 10, health: 1000 },
  );
  ghost.board = [
    queenGuard,
    dustbone,
    refiner,
    recruiter,
    rightMurloc,
  ];
  ghost.hand = [
    definitionMinion("BG25_008", "ghost-rally-hand", {
      poolCopies: 1,
    }),
  ];
  ghost.undeadArmyAttackBonus = 3;
  ghost.undeadArmyHealthBonus = 2;
  ghost.bloodGemAttack = 5;
  ghost.bloodGemHealth = 7;
  const ghostBefore = JSON.parse(
    JSON.stringify(ghost),
  ) as PlayerState;
  keepOnlyPoolDefinition(state, "BG33_140", 3);
  const poolBefore = JSON.parse(
    JSON.stringify(state.pool),
  ) as GameState["pool"];
  const pairing = getScheduledPairings(state).find(
    (candidate) => candidate.isGhost,
  );
  assert.equal(pairing?.playerBId, ghost.id);

  const combat = gameReducer(state, { type: "END_TURN" });
  const nextGhost = combat.players.find(
    (player) => player.id === ghost.id,
  );
  assert.ok(nextGhost);
  assert.deepEqual(nextGhost.board, ghostBefore.board);
  assert.deepEqual(nextGhost.hand, ghostBefore.hand);
  assert.equal(
    nextGhost.undeadArmyAttackBonus,
    ghostBefore.undeadArmyAttackBonus,
  );
  assert.equal(
    nextGhost.undeadArmyHealthBonus,
    ghostBefore.undeadArmyHealthBonus,
  );
  assert.equal(nextGhost.bloodGemAttack, ghostBefore.bloodGemAttack);
  assert.equal(nextGhost.bloodGemHealth, ghostBefore.bloodGemHealth);
  assert.deepEqual(combat.pool, poolBefore);

  const ghostBattle = combat.lastRoundBattles.find(
    (battle) =>
      battle.isGhost &&
      (battle.playerAId === ghost.id ||
        battle.playerBId === ghost.id),
  );
  assert.ok(ghostBattle);
  assert.ok(
    ghostBattle.events.some(
      (event) =>
        event.type === "buff" &&
        event.actorInstanceId === dustbone.instanceId,
    ),
  );
  assert.ok(
    ghostBattle.events.some(
      (event) =>
        event.type === "tavernSpellCast" &&
        event.actorInstanceId === queenGuard.instanceId,
    ),
  );
  assert.equal(
    ghostBattle.events.some(
      (event) =>
        event.type === "cardGain" &&
        event.actorInstanceId === recruiter.instanceId,
    ),
    false,
  );
});

test("Maelstrom Emergent multiplies every printed combat Tavern Spell cast", () => {
  const cases = [
    {
      ringGolden: false,
      auraGoldens: [false],
      expectedCasts: 2,
    },
    {
      ringGolden: false,
      auraGoldens: [true],
      expectedCasts: 3,
    },
    {
      ringGolden: false,
      auraGoldens: [false, true],
      expectedCasts: 4,
    },
    {
      ringGolden: true,
      auraGoldens: [false],
      expectedCasts: 4,
    },
  ] as const;

  for (const [caseIndex, scenario] of cases.entries()) {
    const state = createGame(0xd34b0 + caseIndex);
    const human = humanPlayer(state);
    const attacker = definitionMinion(
      "BG29_611",
      `maelstrom-attacker-${caseIndex}`,
      { attack: 1000, health: 1000 },
    );
    const ringWarden = definitionMinion(
      "BG34_921",
      `maelstrom-ring-${caseIndex}`,
      {
        golden: scenario.ringGolden,
        attack: 0,
        health: 1000,
      },
    );
    const auras = scenario.auraGoldens.map((golden, auraIndex) =>
      definitionMinion(
        "BG34_922",
        `maelstrom-aura-${caseIndex}-${auraIndex}`,
        { golden, attack: 0, health: 1000 },
      ),
    );
    human.board = [attacker, ringWarden, ...auras];
    keepOnlyOneOpponent(state, [
      definitionMinion(
        "BG24_018",
        `maelstrom-target-${caseIndex}`,
        {
          attack: 0,
          health: 1,
          taunt: true,
          reborn: false,
        },
      ),
    ]);

    const combat = gameReducer(state, { type: "END_TURN" });
    const casts =
      combat.lastBattle?.events.filter(
        (event) =>
          event.type === "tavernSpellCast" &&
          event.actorInstanceId === ringWarden.instanceId,
      ) ?? [];
    assert.equal(casts.length, scenario.expectedCasts);
    assert.ok(
      casts.every((event) => event.cardName === "闪亮的戒指"),
    );
  }
});

test("Maelstrom Emergent repeats each Chef's Choice with independent events and gains", () => {
  const state = createGame(0xd34c0);
  enableMurlocLobby(state);
  const human = humanPlayer(state);
  human.tavernTier = 6;
  const recruiter = definitionMinion(
    "BG34_925",
    "maelstrom-seabed-recruiter",
    { attack: 1000, health: 1000 },
  );
  const rightMurloc = definitionMinion(
    "BG32_330",
    "maelstrom-seabed-right",
    { attack: 0, health: 1000 },
  );
  const aura = definitionMinion(
    "BG34_922",
    "maelstrom-seabed-aura",
    { attack: 0, health: 1000 },
  );
  human.board = [recruiter, rightMurloc, aura];
  human.hand = [];
  keepOnlyOneOpponent(state, [
    definitionMinion("BG24_018", "maelstrom-seabed-target", {
      attack: 0,
      health: 1,
      taunt: true,
      reborn: false,
    }),
  ]);
  const candidateId = "BG33_140";
  keepOnlyPoolDefinition(state, candidateId, 2);

  const combat = gameReducer(state, { type: "END_TURN" });
  const casts =
    combat.lastBattle?.events.filter(
      (event) =>
        event.type === "tavernSpellCast" &&
        event.actorInstanceId === recruiter.instanceId,
    ) ?? [];
  const gains =
    combat.lastBattle?.events.filter(
      (event) =>
        event.type === "cardGain" &&
        event.actorInstanceId === recruiter.instanceId &&
        event.cardGainResult === "added",
    ) ?? [];
  assert.equal(casts.length, 2);
  assert.equal(gains.length, 2);
  assert.equal(casts[0]?.cardName, "主厨甄选");
  assert.ok(casts[0].index < gains[0].index);
  assert.ok(gains[0].index < casts[1].index);
  assert.ok(casts[1].index < gains[1].index);
  assert.equal(
    humanPlayer(combat).hand.filter(
      (card) =>
        card.kind === "minion" &&
        card.definitionId === candidateId,
    ).length,
    2,
  );
});

test("a same-wave dead Maelstrom no longer repeats Queen's Guard Deathrattle", () => {
  const cases = [
    { auraHealth: 1, expectedCasts: 1 },
    { auraHealth: 1000, expectedCasts: 2 },
  ] as const;

  for (const [caseIndex, scenario] of cases.entries()) {
    const state = createGame(0xd34d0 + caseIndex);
    const human = humanPlayer(state);
    const aura = definitionMinion(
      "BG34_922",
      `death-wave-maelstrom-${caseIndex}`,
      { attack: 0, health: scenario.auraHealth },
    );
    const guard = definitionMinion(
      "BG34_926",
      `death-wave-guard-${caseIndex}`,
      {
        attack: 0,
        health: 1,
        taunt: true,
        reborn: false,
      },
    );
    human.board = [aura, guard];
    keepOnlyOneOpponent(state, [
      definitionMinion(
        "BG29_611",
        `death-wave-cleave-${caseIndex}`,
        {
          attack: 100,
          health: 1000,
          cleave: true,
          reborn: false,
        },
      ),
      definitionMinion(
        "BG29_611",
        `death-wave-filler-a-${caseIndex}`,
        { attack: 0, health: 1000, reborn: false },
      ),
      definitionMinion(
        "BG29_611",
        `death-wave-filler-b-${caseIndex}`,
        { attack: 0, health: 1000, reborn: false },
      ),
    ]);

    const combat = gameReducer(state, { type: "END_TURN" });
    const deathrattleCasts =
      combat.lastBattle?.events.filter(
        (event) =>
          event.type === "tavernSpellCast" &&
          event.actorInstanceId === guard.instanceId &&
          event.message.includes("亡语"),
      ) ?? [];
    assert.equal(
      deathrattleCasts.length,
      scenario.expectedCasts,
    );
  }
});

test("AI values Maelstrom only when a combat Tavern Spell source is present", () => {
  const state = createGame(0xd34e0);
  const player = state.players[1];
  const aura = definitionMinion(
    "BG34_922",
    "scored-maelstrom",
  );
  player.board = [
    definitionMinion("BG23_008", "non-casting-naga"),
  ];
  const scoreWithoutCaster = scoreMinionForAi(player, aura);
  player.board = [
    definitionMinion("BG34_921", "casting-ring-warden"),
  ];
  const scoreWithCaster = scoreMinionForAi(player, aura);
  assert.ok(scoreWithCaster > scoreWithoutCaster);
});


test("S15 Hardy Felhound has verified identities and is excluded from pinned legacy and Frostlamp", () => {
  const dog = getMinionDefinition("s15-BG37_005");
  assert.deepEqual([dog.cardId, dog.goldenCardId, dog.tier, dog.attack, dog.health, dog.resilient],
    ["BG37_005", "BG37_005_G", 2, 2, 4, true]);
  assert.equal(dog.collectible, true);
  const tech = getMinionDefinition("s15-BG25_016");
  const old = getMinionDefinition("BG25_016");
  assert.notEqual(tech.id, old.id);
  assert.deepEqual(old.rally, [{ kind: "removeTargetKeywords", keywords: ["reborn", "taunt"] }]);
  for (const season of [undefined, FROSTLAMP_SEASON_ID]) {
    const game = createGame(98_131_001, undefined, season);
    assert.ok(!Object.hasOwn(game.pool, dog.id));
    assert.ok(!Object.hasOwn(game.pool, tech.id));
    assert.ok(normalizePersistedGameState(structuredClone(game)));
    const stagedBoard = structuredClone(game);
    humanPlayer(stagedBoard).board = [definitionMinion(dog.id, "staged-save")];
    assert.equal(normalizePersistedGameState(stagedBoard), null);
    const editedLegacy = structuredClone(game);
    humanPlayer(editedLegacy).board = [definitionMinion("BG20_100", "bad-keyword", { resilient: true })];
    assert.equal(normalizePersistedGameState(editedLegacy), null);
    game.pool[dog.id] = 1;
    assert.equal(normalizePersistedGameState(structuredClone(game)), null);
  }
});

function s15Fixture(seed: number, humanBoard: BoardMinionInstance[], enemyBoard: BoardMinionInstance[]): BattleEvent[] {
  const state = createGame(seed);
  humanPlayer(state).board = humanBoard;
  keepOnlyOneOpponent(state, enemyBoard);
  const snapshot = JSON.stringify(state);
  const combat = gameReducer(state, { type: "END_TURN" });
  assert.equal(JSON.stringify(state), snapshot);
  assert.ok(combat.lastBattle);
  return combat.lastBattle.events;
}

const idleBody = (id: string) => definitionMinion("BG20_100", id, { attack: 0, health: 2 });

test("S15 Resilient halves odd direct damage but does not halve the attacker's retaliation", () => {
  const attacker = definitionMinion("BG20_100", "attacker", { attack: 5, health: 20 });
  const defender = definitionMinion("s15-BG37_005", "defender");
  const events = s15Fixture(98_131_002, [attacker, idleBody("filler")], [defender]);
  const first = events.find((e) => e.type === "damage" && e.actorInstanceId === "attacker" && e.targetInstanceId === "defender");
  assert.ok(first);
  assert.equal(first.amount, 3);
  assert.equal(first.minion?.health, 1);

  const attackingDog = definitionMinion("s15-BG37_005", "attacking-dog");
  const wall = definitionMinion("BG20_100", "wall", { attack: 5, health: 30 });
  const opposite = s15Fixture(98_131_003, [attackingDog, idleBody("other-filler")], [wall]);
  const retaliation = opposite.find((e) => e.type === "damage" && e.actorInstanceId === "wall" && e.targetInstanceId === "attacking-dog");
  assert.ok(retaliation);
  assert.equal(retaliation.amount, 5);
  assert.equal(retaliation.minion?.health, 0);
});

test("S15 Resilient does not prevent Venomous or consume a Divine Shield differently", () => {
  const attacker = definitionMinion("BG20_100", "venom", { attack: 1, health: 20, venomous: true });
  const dog = definitionMinion("s15-BG37_005", "shielded", { divineShield: true });
  const events = s15Fixture(98_131_004, [attacker, idleBody("temp")], [dog]);
  const shield = events.find((e) => e.type === "shieldBroken" && e.targetInstanceId === "shielded");
  assert.ok(shield);
  assert.equal(shield.minion?.health, 4);
  assert.ok(shield.minion?.resilient);
  const hit = events.find((e) => e.type === "damage" && e.actorInstanceId === "venom" && e.targetInstanceId === "shielded");
  assert.ok(hit);
  assert.equal(hit.amount, 1);
  assert.equal(hit.minion?.health, 0);
});

test("S15 Straight Shot removes only the official three keywords before the attack", () => {
  const shooter = definitionMinion("s15-BG25_016", "shooter");
  const dog = definitionMinion("s15-BG37_005", "dog-tech", { taunt: true, reborn: true, divineShield: true, venomous: true, windfury: true, health: 50 });
  const events = s15Fixture(98_131_005, [shooter, idleBody("side")], [dog]);
  const removal = events.find((e) => e.type === "keywordRemoved" && e.actorInstanceId === "shooter");
  assert.ok(removal);
  assert.deepEqual(removal.removedKeywords, ["taunt", "reborn", "resilient"]);
  assert.equal(removal.minion?.resilient, false);
  assert.equal(removal.minion?.taunt, false);
  assert.equal(removal.minion?.reborn, false);
  assert.equal(removal.minion?.divineShield, true);
  assert.equal(removal.minion?.venomous, true);
  assert.equal(removal.minion?.windfury, true);
});

test("S15 golden Resilient is a Boolean, not a stacked damage divisor", () => {
  const attacker = definitionMinion("BG20_100", "nine", { attack: 9, health: 20 });
  const dog = definitionMinion("s15-BG37_005", "golden-dog", { golden: true, attack: 4, health: 8 });
  const events = s15Fixture(98_131_006, [attacker, idleBody("filler")], [dog]);
  const damage = events.find((e) => e.type === "damage" && e.actorInstanceId === "nine" && e.targetInstanceId === "golden-dog");
  assert.ok(damage);
  assert.equal(damage.amount, 5);
  assert.equal(damage.minion?.health, 3);
});

test("S15 staged interpretation distinguishes adjacent Cleave and Deathrattle damage from being attacked", () => {
  const cleaver = definitionMinion("BG20_100", "cleaver", { attack: 5, health: 20, cleave: true });
  const taunt = definitionMinion("BG20_100", "main-target", { taunt: true, attack: 1, health: 20 });
  const dog = definitionMinion("s15-BG37_005", "adjacent-dog", { health: 20 });
  const events = s15Fixture(98_131_007, [cleaver, idleBody("filler-a"), idleBody("filler-b")], [taunt, dog]);
  const adjacent = events.find((e) => e.type === "damage" && e.actorInstanceId === "cleaver" && e.targetInstanceId === "adjacent-dog");
  assert.ok(adjacent);
  assert.equal(adjacent.amount, 5);

  const bomb = definitionMinion("kaboom-bot", "bomb", { attack: 1, health: 1 });
  const wall = definitionMinion("s15-BG37_005", "bomb-target", { attack: 5, health: 30 });
  const bombEvents = s15Fixture(98_131_008, [bomb, idleBody("filler-c")], [wall]);
  const explosion = bombEvents.find((e) => e.type === "damage" && e.actorInstanceId === "bomb" &&
    e.targetInstanceId === "bomb-target" && e.amount === 4);
  assert.ok(explosion);
});

test("S15 AI delays a plain Resilient defender in the attack queue", () => {
  const state = createGame(98_131_009);
  const human = humanPlayer(state);
  human.board = [definitionMinion("BG20_100", "human", { attack: 1, health: 100 })];
  const resilient = definitionMinion("s15-BG37_005", "defender", { attack: 20, health: 20 });
  const normal = definitionMinion("BG20_100", "ordinary", { attack: 1, health: 15 });
  const enemy = keepOnlyOneOpponent(state, [resilient, normal]);
  const combat = gameReducer(state, { type: "END_TURN" });
  assert.ok(combat.lastBattle);
  const order = combat.lastBattle.initialBoards[enemy.id].map((minion) => minion.instanceId);
  assert.ok(order.indexOf("ordinary") < order.indexOf("defender"));
});

test("v70 Sanguine Refiner permanently improves Gems +1/+1 with normal, Golden and Windfury Rally counts", () => {
  const cases = [
    {
      golden: false,
      windfury: false,
      enemyAttack: 200,
      expectedAttack: 2,
      expectedHealth: 2,
    },
    {
      golden: true,
      windfury: false,
      enemyAttack: 200,
      expectedAttack: 3,
      expectedHealth: 3,
    },
    {
      golden: false,
      windfury: true,
      enemyAttack: 60,
      expectedAttack: 3,
      expectedHealth: 3,
    },
  ] as const;

  for (const [caseIndex, scenario] of cases.entries()) {
    const state = createGame(5250 + caseIndex,undefined,undefined,S15_V70_ROSTER_VERSION);
    const human = humanPlayer(state);
    const refiner = definitionMinion(
      S15_REFINER_ID,
      `blood-refiner-${caseIndex}`,
      {
        golden: scenario.golden,
        windfury: scenario.windfury,
        attack: 1,
        health: 100,
      },
    );
    const recipient = definitionMinion(
      "BG29_611",
      `blood-refiner-recipient-${caseIndex}`,
      { attack: 1, health: 1 },
    );
    human.board = [refiner, recipient];
    keepOnlyOneOpponent(state, [
      definitionMinion("BG29_611", `blood-refiner-enemy-${caseIndex}`, {
        attack: scenario.enemyAttack,
        health: 5000,
        taunt: true,
        reborn: false,
      }),
    ]);
    const gem = bloodGem(`blood-refiner-gem-${caseIndex}`);
    human.hand = [gem];

    const combat = gameReducer(state, { type: "END_TURN" });
    assert.equal(
      humanPlayer(combat).bloodGemAttack,
      scenario.expectedAttack,
    );
    assert.equal(
      humanPlayer(combat).bloodGemHealth,
      scenario.expectedHealth,
    );

    const recruit = gameReducer(combat, { type: "CONTINUE" });
    const cast = gameReducer(recruit, {
      type: "CAST_BLOOD_GEM",
      cardInstanceId: gem.instanceId,
      targetInstanceId: recipient.instanceId,
    });
    const buffed = humanPlayer(cast).board.find(
      (minion) => minion.instanceId === recipient.instanceId,
    );
    assert.equal(
      buffed?.attack,
      recipient.attack + scenario.expectedAttack,
    );
    assert.equal(
      buffed?.health,
      recipient.health + scenario.expectedHealth,
    );
  }
});

test("v91 Great Direwolf generates one or two real blessings per Rally, independent of shop stock and hand cap",()=>{
  for(const golden of [false,true])for(const full of [false,true]){
    const state=createGame(5311,undefined,FROSTLAMP_SEASON_ID,"battlegrounds-36.0.3-247416-s15-mix-v91");
    state.activeTribes=["beast","undead","mech","dragon","naga"];
    const human=humanPlayer(state),id="s15-BG37_327";
    human.board=[definitionMinion(id,"wolf",{golden,attack:1,health:1}),definitionMinion("BG29_611","wall",{attack:2,health:10})];
    keepOnlyOneOpponent(state,[definitionMinion("BG29_611","enemy",{attack:100,health:1000,taunt:true,reborn:false})]);
    if(full)human.hand=Array.from({length:10},(_,i)=>definitionMinion("BG29_611","full-"+i));
    // Rally generation is not a draw from shop inventory.
    state.spellPool["s15-BG37_320"]=0;
    const next=gameReducer(state,{type:"END_TURN"});
    const gains=next.lastBattle?.events.filter(e=>e.actorInstanceId==="wolf"&&e.type==="cardGain")??[];
    assert.equal(gains.length,golden?2:1);
    assert.ok(gains.every(e=>e.cardGainResult===(full?"handFull":"added")));
    const owner=humanPlayer(next);
    const cards=owner.hand.filter(c=>c.definitionId==="s15-BG37_320");
    assert.equal(cards.length,full?0:golden?2:1);
    assert.equal(next.spellPool["s15-BG37_320"],0);
    if(!full){
      const restored=normalizePersistedGameState(JSON.parse(JSON.stringify(next)));
      assert.ok(restored);
      assert.equal(humanPlayer(restored as GameState).hand.filter(c=>c.definitionId==="s15-BG37_320").length,cards.length);
    }
  }
});

test("v91 ghost Direwolf Rally cannot grant spells to any persistent hand",()=>{
  const state=createGame(5270,undefined,FROSTLAMP_SEASON_ID,"battlegrounds-36.0.3-247416-s15-mix-v91");
  state.activeTribes=["beast","undead","mech","dragon","naga"];
  for(const [i,p] of state.players.entries()){
    p.alive=i<3;p.health=i<3?100:0;p.gold=0;p.hand=[];p.board=i<3?[definitionMinion("BG29_611","wall-"+i,{attack:0,health:10000,reborn:false})]:[];
    p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.frozen=false;p.eliminatedRound=undefined;
  }
  const ghost=state.players[3];ghost.eliminatedRound=1;
  ghost.board=[definitionMinion("s15-BG37_327","ghost-wolf",{attack:10,health:1000}),definitionMinion("BG29_611","ghost-body",{attack:10,health:1000})];
  assert.equal(getScheduledPairings(state).find(p=>p.isGhost)?.playerBId,ghost.id);
  const next=gameReducer(state,{type:"END_TURN"}),battle=next.lastRoundBattles.find(b=>b.isGhost)!;
  assert.ok(battle.events.some(e=>e.type==="attack"&&e.actorInstanceId==="ghost-wolf"));
  assert.ok(!battle.events.some(e=>e.type==="cardGain"&&e.actorInstanceId==="ghost-wolf"));
  assert.ok(next.players.every(p=>!p.hand.some(c=>c.definitionId==="s15-BG37_320")));
});

test("poison-shield diagnostic distinguishes actual blocked lethal attack, death, and prior-only visibility",async()=>{
  const {summarizePoisonShieldSide}=await import("../scripts/diagnose-ai-poison-shield.ts");
  const original=createGame(5323,undefined,FROSTLAMP_SEASON_ID,"battlegrounds-36.0.3-247416-s15-mix-v91");
  const p=humanPlayer(original);
  p.board=[definitionMinion("tabbycat-token","venom",{venomous:true,attack:1,health:1}),definitionMinion("tabbycat-token","ordinary",{attack:1,health:2})];
  const opponent=keepOnlyOneOpponent(original,[definitionMinion("tabbycat-token","shield",{attack:100,health:1000,taunt:true,divineShield:true})]);
  const before=JSON.stringify(original);
  const combat=gameReducer(original,{type:"END_TURN"});
  const battle=combat.lastBattle!;
  assert.ok(battle);
  // Same snapshot is a controlled prior-fixture only; production CLI uses actual preceding round.
  const visible=summarizePoisonShieldSide(battle,[battle],p.id,opponent.id,4);
  assert.equal(visible.firstIsLethal,true);
  assert.equal(visible.shieldBroken,true);
  assert.equal(visible.diedInAttackSegment,true);
  assert.equal(visible.opportunity,true);
  assert.equal(visible.priorVisibleOpportunity,true);
  const unknown=summarizePoisonShieldSide(battle,[],p.id,undefined,4);
  assert.equal(unknown.opportunity,true);
  assert.equal(unknown.priorVisibleOpportunity,false);
  assert.equal(JSON.stringify(original),before);
});

test("scouting history never shares another seat's report or a ghost, and expires old observations",async()=>{
  const {rememberOwnEncounter,previousOwnEncounter}=await import("../scripts/diagnose-ai-scouting-history.ts");
  const state=createGame(5324),p=humanPlayer(state);
  p.board=[definitionMinion("tabbycat-token","own",{attack:1,health:1})];
  const rival=keepOnlyOneOpponent(state,[definitionMinion("tabbycat-token","rival",{attack:2,health:3,taunt:true,divineShield:true})]);
  const next=gameReducer(state,{type:"END_TURN"}),battle=next.lastBattle!;
  const history=new Map();
  assert.equal(previousOwnEncounter(history,p.id,rival.id,battle.round+1),null);
  rememberOwnEncounter(history,battle);
  assert.equal(previousOwnEncounter(history,p.id,rival.id,battle.round),null);
  assert.ok(previousOwnEncounter(history,p.id,rival.id,battle.round+4)?.shieldTaunt);
  assert.equal(previousOwnEncounter(history,"player-2",rival.id,battle.round+1),null);
  assert.equal(previousOwnEncounter(history,p.id,rival.id,battle.round+5),null);
  const ghost=new Map();
  rememberOwnEncounter(ghost,{...battle,isGhost:true});
  assert.equal(ghost.size,0);
});

test("v92 Moonbeast actual combat targeted Blood Gem grows living, owned and future Beasts once",()=>{
  for(const golden of [false,true]){
    const state=createGame(5330,undefined,FROSTLAMP_SEASON_ID,"battlegrounds-36.0.3-247416-s15-mix-v92");
    state.activeTribes=["beast","quilboar","undead","mech","dragon"];
    const p=humanPlayer(state);
    p.board=[definitionMinion("s15-BG20_104","bonker",{attack:1,health:1}),definitionMinion("s15-BG37_328","moon",{golden,attack:1,health:100}),definitionMinion("tabbycat-token","cat",{attack:1,health:100})];
    keepOnlyOneOpponent(state,[definitionMinion("BG29_611","enemy",{attack:1000,health:1000,taunt:true,reborn:false})]);
    p.hand=[definitionMinion("tabbycat-token","held")];
    const next=gameReducer(state,{type:"END_TURN"}),b=next.lastBattle!;
    const amount=golden?6:3;
    assert.ok(b.events.some(e=>e.type==="buff"&&e.actorInstanceId==="bonker"&&e.targetInstanceId==="moon"));
    assert.equal(humanPlayer(next).beastArmyAttackBonus,amount);
    assert.equal(humanPlayer(next).beastArmyHealthBonus,amount);
    assert.equal(humanPlayer(next).hand.find(c=>c.instanceId==="held"&&c.kind==="minion")?.kind,"minion");
    const held=humanPlayer(next).hand.find(c=>c.instanceId==="held");assert.ok(held?.kind==="minion");
    assert.deepEqual([held.attack,held.health],[1+amount,1+amount]);
    assert.ok(b.events.some(e=>e.type==="buff"&&e.actorInstanceId==="moon"&&e.targetInstanceId==="cat"&&e.attackDelta===amount&&e.retained));
  }
});

test("v92 ghost Moonbeast's real targeted combat Gem changes only ghost combat copies",()=>{
  const state=createGame(5270,undefined,FROSTLAMP_SEASON_ID,"battlegrounds-36.0.3-247416-s15-mix-v92");
  state.activeTribes=["beast","quilboar","undead","mech","dragon"];
  for(const [i,p] of state.players.entries()){
    p.alive=i<3;p.health=i<3?100:0;p.gold=0;p.hand=[];p.board=i<3?[definitionMinion("BG29_611","wall-"+i,{attack:0,health:10000,reborn:false})]:[];
    p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.frozen=false;p.eliminatedRound=undefined;
  }
  const ghost=state.players[3];ghost.eliminatedRound=1;
  ghost.board=[definitionMinion("s15-BG20_104","ghost-bonker",{attack:10,health:1000}),definitionMinion("s15-BG37_328","ghost-moon",{attack:10,health:1000})];
  const previous=structuredClone(ghost.board);
  const next=gameReducer(state,{type:"END_TURN"}),battle=next.lastRoundBattles.find(b=>b.isGhost)!;
  assert.ok(battle.events.some(e=>e.type==="buff"&&e.actorInstanceId==="ghost-bonker"&&e.targetInstanceId==="ghost-moon"));
  assert.ok(battle.events.some(e=>e.type==="buff"&&e.actorInstanceId==="ghost-moon"&&e.attackDelta===3&&!e.retained));
  assert.deepEqual(next.players[3].board,previous);
  assert.ok(next.players.every(p=>(p.beastArmyAttackBonus??0)===0));
});

test("v99 Devilish Distractor actual combat targeted Gem grows persistent Tavern once, not owned board",()=>{
  for(const golden of [false,true]){
    const state=createGame(5330,undefined,FROSTLAMP_SEASON_ID,"battlegrounds-36.0.3-247416-s15-mix-v99");
    state.activeTribes=["demon","quilboar","undead","mech","dragon"];
    const p=humanPlayer(state);
    p.board=[definitionMinion("s15-BG20_104","bonker",{attack:1,health:1}),definitionMinion("s15-BG36_762","distractor",{golden,attack:1,health:100}),definitionMinion("tabbycat-token","cat",{attack:1,health:100})];
    keepOnlyOneOpponent(state,[definitionMinion("BG29_611","enemy",{attack:1000,health:1000,taunt:true,reborn:false})]);
    const next=gameReducer(state,{type:"END_TURN"}),b=next.lastBattle!;
    const amount=golden?2:1;
    assert.ok(b.events.some(e=>e.type==="buff"&&e.actorInstanceId==="bonker"&&e.targetInstanceId==="distractor"));
    assert.equal(humanPlayer(next).tavernMinionAttackBonus,amount);
    assert.equal(humanPlayer(next).tavernMinionHealthBonus,amount*2);
    assert.ok(b.events.some(e=>e.type==="trigger"&&e.actorInstanceId==="distractor"&&e.attackDelta===amount&&e.healthDelta===2*amount&&e.permanentEffectImprovement));
  }
});
test("v99 ghost Devilish Distractor cannot write persistent Tavern buffs to eliminated owner",()=>{
  const state=createGame(5270,undefined,FROSTLAMP_SEASON_ID,"battlegrounds-36.0.3-247416-s15-mix-v99");
  state.activeTribes=["demon","quilboar","undead","mech","dragon"];
  for(const [i,p] of state.players.entries()){
    p.alive=i<3;p.health=i<3?100:0;p.gold=0;p.hand=[];p.board=i<3?[definitionMinion("BG29_611","wall-"+i,{attack:0,health:10000,reborn:false})]:[];
    p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.frozen=false;p.eliminatedRound=undefined;
  }
  const ghost=state.players[3];ghost.eliminatedRound=1;
  ghost.board=[definitionMinion("s15-BG20_104","ghost-bonker",{attack:10,health:1000}),definitionMinion("s15-BG36_762","ghost-distractor",{attack:10,health:1000})];
  const previous=structuredClone(ghost.board);
  const next=gameReducer(state,{type:"END_TURN"}),battle=next.lastRoundBattles.find(b=>b.isGhost)!;
  assert.ok(battle.events.some(e=>e.type==="buff"&&e.actorInstanceId==="ghost-bonker"&&e.targetInstanceId==="ghost-distractor"));
  assert.deepEqual(next.players[3].board,previous);
  assert.ok(next.players.every(p=>p.tavernMinionAttackBonus===0&&p.tavernMinionHealthBonus===0));
});

function observedResilientFight(left:BoardMinionInstance[],right:BoardMinionInstance[]):AiResilientExchangeReceipt[]{
  const state=createGame(0x1310);
  humanPlayer(state).board=left;keepOnlyOneOpponent(state,right);
  state.round=10;
  for(const p of state.players){
    p.isHuman=false;p.heroPowerId=null;p.trinketIds=[];p.spellShop=null;p.additionalSpellShop=[];p.freeRefreshes=0;
  }
  const rows:AiResilientExchangeReceipt[]=[];
  const observed=advanceHeadlessGameWithResilientExchangeDiagnostics(state,r=>rows.push(r));
  assert.deepEqual(observed,advanceHeadlessGame(state));
  return rows;
}
test("R131 actual Resilient recipient records first odd direct hit and immediate survival, not retaliation reduction",()=>{
  const attacker=definitionMinion("BG20_100","r131-attacker",{attack:5,health:30});
  const dog=definitionMinion("s15-BG37_005","r131-dog",{taunt:true});
  const rows=observedResilientFight([attacker,idleBody("r131-filler")],[dog]);
  const direct=rows.find(r=>r.role==="defender"&&r.recipientId===dog.instanceId);
  assert.ok(direct);
  assert.deepEqual([direct.rawDamage,direct.scheduledDamage,direct.appliedDamage,direct.healthBefore,direct.healthAfter],
    [5,3,3,4,1]);
  assert.ok(direct.taunt&&direct.originalRecipient&&!direct.ghost&&!direct.poisonLethal&&!direct.shieldBlocked);
  const active=definitionMinion("s15-BG37_005","r131-attacking-dog",{attack:9,health:4});
  const wall=definitionMinion("BG20_100","r131-wall",{attack:5,health:30});
  const opposite=observedResilientFight([active,idleBody("r131-other")],[wall]);
  const back=opposite.find(r=>r.role==="retaliation"&&r.recipientId===active.instanceId);
  assert.ok(back);
  assert.deepEqual([back.rawDamage,back.scheduledDamage,back.appliedDamage,back.healthBefore,back.healthAfter],[5,5,5,4,-1]);
});
test("R131 shielded, venomous, and Cleave exchanges record distinct actual paths",()=>{
  const venom=definitionMinion("BG20_100","r131-venom",{attack:3,health:30,venomous:true});
  const shield=definitionMinion("s15-BG37_005","r131-shield",{taunt:true,divineShield:true});
  const rows=observedResilientFight([venom,idleBody("r131-filler")],[shield]);
  assert.ok(rows.some(r=>r.recipientId===shield.instanceId&&r.role==="defender"&&r.shieldBlocked&&r.appliedDamage===0));
  assert.ok(rows.some(r=>r.recipientId===shield.instanceId&&r.role==="defender"&&r.poisonLethal&&r.appliedDamage===2&&r.healthAfter<=0));
  const cleaver=definitionMinion("BG20_100","r131-cleave",{attack:5,health:30,cleave:true});
  const taunt=definitionMinion("BG20_100","r131-main",{attack:1,health:20,taunt:true});
  const adjacent=definitionMinion("s15-BG37_005","r131-adjacent",{health:20});
  const c=observedResilientFight([cleaver,idleBody("r131-side1"),idleBody("r131-side2")],[taunt,adjacent]);
  const side=c.find(r=>r.recipientId===adjacent.instanceId&&r.role==="cleave");
  assert.ok(side);assert.deepEqual([side.rawDamage,side.scheduledDamage,side.appliedDamage],[5,5,5]);
});

test("R131 exchange gate counts physical initial bodies and deduplicated windows; no poison/shield/retaliation inflation",async()=>{
  const {summarizeResilientExchange}=await import("../scripts/diagnose-ai-resilient-exchange-v1.ts");
  const base:AiResilientExchangeReceipt={seat:"player-1",round:10,recipientId:"original",recipientDefinitionId:"s15-BG37_005",
    sourceId:"attacker",role:"defender",rawDamage:5,scheduledDamage:3,appliedDamage:3,healthBefore:4,healthAfter:1,taunt:true,
    shieldBefore:false,shieldBlocked:false,poisonousOrVenomous:false,poisonLethal:false,originalRecipient:true,ghost:false,position:0,livingBoardSize:1,livingTaunts:1};
  const a={seed:1,phases:1,trajectorySha256:"controlled",allSides:1,sides:[{seat:"player-1",profile:"balanced",round:10,
    initial:[{id:"original",definitionId:base.recipientDefinitionId,health:4,taunt:true,shield:false,position:0},
      {id:"never-hit",definitionId:base.recipientDefinitionId,health:8,taunt:false,shield:false,position:1}],
    receipts:[base,{...base,healthBefore:1,healthAfter:-2},
      {...base,shieldBefore:true,shieldBlocked:true,appliedDamage:0,healthAfter:4},
      {...base,poisonousOrVenomous:true,poisonLethal:true,healthAfter:0},
      {...base,role:"retaliation" as const,scheduledDamage:5,appliedDamage:5,healthAfter:-1},
      {...base,taunt:false},
      {...base,recipientId:"generated",originalRecipient:false}]}]};
  const r=summarizeResilientExchange([a]);
  assert.equal(r.totals.taunt.effectiveSaved,1);assert.equal(r.totals.taunt.criticalSurvival,1);
  assert.equal(r.totals.taunt.retaliation,1);assert.equal(r.totals.taunt.shieldBlocks,1);assert.equal(r.totals.taunt.poisonLethal,1);
  assert.equal(r.totals.taunt.changedTaunt,1);assert.equal(r.totals.plain.bodies,1);assert.equal(r.totals.plain.effectiveSaved,0);
  assert.equal(r.acquiredOrNonOriginal,1);assert.equal(r.gate.coverage.taunt.positiveWindows,1);assert.equal(r.gate.passed,false);
  assert.throws(()=>summarizeResilientExchange([a,a]),/duplicate seed/);
});
