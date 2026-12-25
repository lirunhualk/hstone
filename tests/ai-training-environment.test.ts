import assert from "node:assert/strict";
import test from "node:test";

import {
  createHeadlessGame, scoreMinionForAi, visibleAiRecruitChoiceIndex,
  type GameState, type TavernSpellInstance,
} from "../lib/game/engine.ts";
import { getTavernSpellDefinition } from "../lib/game/tavern-spells.ts";

import {
  AiTrainingEnvironment,
  type AiTrainingLegalAction,
} from "../lib/game/ai-training-environment.ts";

function actionByType(
  environment: AiTrainingEnvironment,
  type: AiTrainingLegalAction["type"],
): Readonly<AiTrainingLegalAction> {
  const action = environment
    .legalActions()
    .find((candidate) => candidate.type === type);
  assert.ok(action, `expected legal ${type} action`);
  return action;
}

test("training environment exposes deterministic opaque legal actions", () => {
  const first = new AiTrainingEnvironment(0x8a01, 3);
  const second = new AiTrainingEnvironment(0x8a01, 3);

  assert.deepEqual(first.observe(), second.observe());
  assert.deepEqual(first.legalActions(), second.legalActions());
  assert.equal(first.observe().controlledSeat, 3);
  assert.equal(first.observe().own.isHuman, true);

  const actions = first.legalActions();
  assert.ok(actions.length > 0);
  assert.equal(Object.isFrozen(actions), true);
  actions.forEach((action, index) => {
    assert.equal(action.token, `0:${index}`);
    assert.equal(Object.isFrozen(action), true);
    if (action.cost) assert.equal(Object.isFrozen(action.cost), true);
  });
  const serialized = JSON.stringify(actions);
  for (const forbidden of [
    "instanceId",
    "interactionId",
    "playerId",
    "player-",
    "rngState",
    "spellPool",
  ]) {
    assert.equal(serialized.includes(forbidden), false, forbidden);
  }
  assert.throws(() => {
    (actions as AiTrainingLegalAction[]).pop();
  }, TypeError);
});

test("training environments can exercise and observe active Hero Powers", () => {
  const environment = new AiTrainingEnvironment(0x8a11, 0, 40, {
    heroPowerId: "hero-power-tb_baconshop_hp_047",
  });
  const action = actionByType(environment, "ACTIVATE_HERO_POWER");
  assert.deepEqual(action.cost, { currency: "gold", amount: 1 });

  const result = environment.step(action.token);

  assert.equal(result.accepted, true);
  assert.equal(result.environmentVersion, 4);
  assert.equal(result.observation.own.gold, 2);
  assert.equal(result.observation.own.heroPowerActiveThisTurn, true);
  assert.equal(result.observation.own.heroPowerCounters.eliseUses, 1);
  assert.equal(
    result.observation.own.pendingInteraction?.kind,
    "discover",
  );
  assert.equal(
    result.legalActions.some(
      (candidate) => candidate.type === "ACTIVATE_HERO_POWER",
    ),
    false,
  );

  const reset = environment.reset(0x8a11);
  assert.equal(
    reset.own.heroPowerId,
    "hero-power-tb_baconshop_hp_047",
  );
  assert.equal(reset.own.heroPowerActiveThisTurn, false);
});

test("training configuration rejects explicitly unsupported Hero Powers", () => {
  assert.throws(
    () =>
      new AiTrainingEnvironment(0x8a12, 0, 40, {
        heroPowerId: "hero-power-tb_baconshop_hp_043",
      }),
    /Unsupported training Hero Power/u,
  );
});

test("every advertised initial action is accepted by the real reducer", () => {
  const seed = 0x8a02;
  const baseline = new AiTrainingEnvironment(seed, 5);
  const advertised = baseline.legalActions();
  assert.ok(advertised.some((action) => action.type === "BUY_MINION"));
  assert.ok(advertised.some((action) => action.type === "END_TURN"));

  for (const expected of advertised) {
    const environment = new AiTrainingEnvironment(seed, 5);
    assert.deepEqual(
      environment
        .legalActions()
        .find((action) => action.token === expected.token),
      expected,
    );
    const result = environment.step(expected.token);
    assert.equal(result.accepted, true, JSON.stringify(expected));
    assert.deepEqual(result.action, expected);
  }
});

test("invalid tokens are inert and one controlled seat can play full phases", () => {
  const environment = new AiTrainingEnvironment(0x8a03, 4);
  const initial = environment.observe();
  const rejected = environment.step("invalid");
  assert.equal(rejected.accepted, false);
  assert.equal(rejected.randomnessConsumed, false);
  assert.equal(rejected.action, null);
  assert.equal(rejected.done, false);
  assert.deepEqual(rejected.observation, initial);
  assert.deepEqual(rejected.rewardSignals, {
    healthDelta: 0,
    armorDelta: 0,
    goldDelta: 0,
    boardSizeDelta: 0,
    handSizeDelta: 0,
    tavernTierDelta: 0,
    battleResult: null,
    damageDealt: 0,
    damageTaken: 0,
    placement: null,
    terminalPlacementReward: null,
  });

  const buy = actionByType(environment, "BUY_MINION");
  const staleEndTurn = actionByType(environment, "END_TURN");
  const afterBuy = environment.step(buy.token);
  assert.equal(afterBuy.accepted, true);
  assert.equal(afterBuy.observation.own.gold, 0);
  assert.equal(afterBuy.observation.own.hand.length, 1);
  assert.equal(afterBuy.rewardSignals.goldDelta, -3);
  assert.equal(afterBuy.rewardSignals.handSizeDelta, 1);
  const rejectedStaleAction = environment.step(staleEndTurn.token);
  assert.equal(rejectedStaleAction.accepted, false);
  assert.equal(rejectedStaleAction.action, null);

  const endTurn = actionByType(environment, "END_TURN");
  const afterCombat = environment.step(endTurn.token);
  assert.equal(afterCombat.accepted, true);
  assert.equal(afterCombat.observation.public.phase, "combat");
  assert.ok(afterCombat.ownBattle);
  assert.equal(afterCombat.ownBattle.round, 1);
  assert.equal(afterCombat.rewardSignals.battleResult, afterCombat.ownBattle.result);
  assert.deepEqual(
    afterCombat.legalActions.map((action) => action.type),
    afterCombat.done ? [] : ["CONTINUE"],
  );

  if (!afterCombat.done) {
    const afterContinue = environment.step(afterCombat.legalActions[0].token);
    assert.equal(afterContinue.accepted, true);
    assert.equal(afterContinue.observation.public.phase, "recruit");
    assert.equal(afterContinue.observation.public.round, 2);
    assert.equal(afterContinue.ownBattle, null);
  }

  const reset = environment.reset(0x8a03, 4);
  assert.deepEqual(reset, initial);
  assert.throws(() => environment.reset(1, -1), RangeError);
  assert.deepEqual(environment.observe(), initial);
});

test("legal-action probing does not consume RNG or alter the next transition", () => {
  const inspected = new AiTrainingEnvironment(0x8a04, 2);
  const untouched = new AiTrainingEnvironment(0x8a04, 2);
  inspected.legalActions();
  inspected.legalActions();

  const inspectedBuy = actionByType(inspected, "BUY_MINION");
  const untouchedBuy = actionByType(untouched, "BUY_MINION");
  assert.deepEqual(inspectedBuy, untouchedBuy);
  const inspectedResult = inspected.step(inspectedBuy.token);
  const untouchedResult = untouched.step(untouchedBuy.token);
  assert.deepEqual(inspectedResult, untouchedResult);
});

test("steps report stochastic boundaries without exposing RNG state", () => {
  const environment = new AiTrainingEnvironment(0x8a07, 1);
  const refresh = actionByType(environment, "REFRESH_SHOP");
  const result = environment.step(refresh.token);
  assert.equal(result.accepted, true);
  assert.equal(result.randomnessConsumed, true);
  const serialized = JSON.stringify(result);
  assert.equal(serialized.includes("rngState"), false);
});

test("planner transitions structurally hide replan outcomes", () => {
  const environment = new AiTrainingEnvironment(0x8a08, 1);
  const before = environment.observe();
  const refresh = environment
    .plannerLegalActions()
    .find((action) => action.type === "REFRESH_SHOP");
  assert.ok(refresh);
  assert.equal(refresh.plannerDisposition, "replan");
  const boundary = environment.plannerTransition(refresh.token);
  assert.deepEqual(boundary, {
    kind: "replanBoundary",
    action: refresh,
  });
  assert.deepEqual(environment.observe(), before);
  const serialized = JSON.stringify(boundary);
  for (const forbidden of ["observation", "environment", "rngState"]) {
    assert.equal(serialized.includes(forbidden), false, forbidden);
  }

  const toggle = environment
    .plannerLegalActions()
    .find((action) => action.type === "TOGGLE_FREEZE");
  assert.ok(toggle);
  assert.equal(toggle.plannerDisposition, "deterministic");
  const deterministic = environment.plannerTransition(toggle.token);
  assert.equal(deterministic.kind, "deterministic");
  if (deterministic.kind === "deterministic") {
    assert.equal(deterministic.observation.own.frozen, true);
  }
  assert.deepEqual(environment.observe(), before);
});

test("deterministic planner actions never cross actual RNG boundaries", () => {
  for (const seed of [0x8a09, 0x8a0a, 0x8a0b]) {
    const baseline = new AiTrainingEnvironment(seed, seed % 8);
    for (const action of baseline.plannerLegalActions()) {
      const branch = baseline.fork();
      const result = branch.step(action.token, {
        includeLegalActions: false,
      });
      assert.equal(result.accepted, true, JSON.stringify(action));
      if (action.plannerDisposition === "deterministic") {
        assert.equal(
          result.randomnessConsumed,
          false,
          JSON.stringify(action),
        );
      }
    }
  }
});

test("fast planner mask stays identical to the reducer-backed mask", () => {
  const describe = (action: Readonly<AiTrainingLegalAction>) => {
    return {
      type: action.type,
      source: action.source,
      target: action.target,
      boardIndex: action.boardIndex,
      choiceIndex: action.choiceIndex,
      cost: action.cost,
      plannerDisposition: action.plannerDisposition,
    };
  };
  for (const seed of [0x8a0c, 0x8a0d]) {
    const environment = new AiTrainingEnvironment(seed, seed % 8);
    let recruitActions = 0;
    let observedRound = 1;
    for (let transition = 0; transition < 24; transition += 1) {
      const observation = environment.observe();
      if (observation.public.phase === "gameOver") break;
      if (observation.public.round !== observedRound) {
        observedRound = observation.public.round;
        recruitActions = 0;
      }
      const planner = environment.plannerLegalActions();
      const exhaustive = environment.legalActions();
      assert.deepEqual(
        planner.map(describe),
        exhaustive
          .filter((action) => action.type !== "MOVE_MINION")
          .map(describe),
      );
      planner.forEach((action, index) => {
        assert.equal(
          action.token,
          `${transition}:planner:${index}`,
        );
      });
      const priorities =
        observation.public.phase === "combat"
          ? ["CONTINUE"]
          : recruitActions >= 5
            ? ["RESOLVE_INTERACTION", "END_TURN"]
            : [
                "RESOLVE_INTERACTION",
                "PLAY_HAND_CARD",
                "MAGNETIZE_MINION",
                "CAST_BLOOD_GEM",
                "CAST_TAVERN_SPELL",
                "CAST_SPELLCRAFT",
                "BUY_MINION",
                "BUY_TAVERN_SPELL",
                "UPGRADE_TAVERN",
                "END_TURN",
              ];
      const chosen = priorities
        .map((type) => planner.find((action) => action.type === type))
        .find((action) => action !== undefined);
      assert.ok(chosen);
      const result = environment.step(chosen.token, {
        includeLegalActions: false,
      });
      assert.equal(result.accepted, true, JSON.stringify(chosen));
      if (
        observation.public.phase === "recruit" &&
        chosen.type !== "END_TURN"
      ) {
        recruitActions += 1;
      }
      if (result.observation.public.round > 2) break;
    }
    assert.ok(environment.observe().public.round >= 2);
  }
});

test("fork creates an isolated deterministic branch", () => {
  const original = new AiTrainingEnvironment(0x8a06, 6);
  const before = original.observe();
  const fork = original.fork();
  assert.deepEqual(fork.observe(), before);
  assert.deepEqual(fork.legalActions(), original.legalActions());

  const forkBuy = actionByType(fork, "BUY_MINION");
  const forkResult = fork.step(forkBuy.token);
  assert.equal(forkResult.accepted, true);
  assert.deepEqual(original.observe(), before);

  const originalBuy = actionByType(original, "BUY_MINION");
  const originalResult = original.step(originalBuy.token);
  assert.deepEqual(originalResult, forkResult);
});

test("terminal placement reward is emitted only when placement first appears", () => {
  const environment = new AiTrainingEnvironment(0x8a05, 0, 1);
  const endTurn = actionByType(environment, "END_TURN");
  const terminal = environment.step(endTurn.token);
  assert.equal(terminal.done, true);
  assert.ok(terminal.rewardSignals.placement);
  assert.notEqual(terminal.rewardSignals.terminalPlacementReward, null);

  const repeated = environment.step("invalid");
  assert.equal(repeated.accepted, false);
  assert.equal(repeated.done, true);
  assert.equal(repeated.rewardSignals.placement, terminal.rewardSignals.placement);
  assert.equal(repeated.rewardSignals.terminalPlacementReward, null);
});

// These fixtures test committed public-choice boundaries, not AI strength.

function choiceFixture(definitionId: string, health: number, fullBoard = false) {
  const state = createHeadlessGame(0x8aa1);
  state.round = 12;
  const player = state.players[1];
  const template = player.shop[0];
  assert.ok(template);
  player.board = Array.from({ length: fullBoard ? 7 : 1 }, (_, index) =>
    ({ ...structuredClone(template), instanceId: `choice-fixture-board-${index}`, poolCopies: 0, attack: 4, health: 5 }));
  const def = getTavernSpellDefinition(definitionId);
  const card: TavernSpellInstance = {
    kind: "tavernSpell", instanceId: "choice-fixture-spell", definitionId: def.id,
    cardId: def.cardId, name: def.name, tier: def.tier, cost: def.cost,
    description: def.description, spellFamily: "tavern", target: def.target,
  };
  player.hand = [card];
  player.health = health;
  player.armor = 0;
  player.heroPowerId = null;
  player.gold = 0;
  const env = AiTrainingEnvironment.fromHeadlessState(state, 1);
  assert.equal(env.resolveVisibleRecruitChoice(), null);
  const cast = env.plannerLegalActions().find(a => a.type === "CAST_TAVERN_SPELL" && a.source?.index === 0);
  assert.ok(cast);
  assert.equal(env.step(cast.token, {includeLegalActions: false}).accepted, true);
  return env;
}

function assertChoiceMatchesReducer(env: AiTrainingEnvironment, index: number): GameState {
  const before = env.snapshotForBenchmark();
  const manual = env.fork();
  const action = manual.plannerLegalActions().find(a => a.type === "RESOLVE_INTERACTION" && a.choiceIndex === index);
  assert.ok(action);
  const expected = manual.step(action.token, {includeLegalActions: false});
  const actual = env.resolveVisibleRecruitChoice();
  assert.ok(actual?.accepted);
  assert.deepEqual(actual.action, expected.action);
  assert.equal(actual.randomnessConsumed, expected.randomnessConsumed);
  assert.deepEqual(env.snapshotForBenchmark(), manual.snapshotForBenchmark());
  assert.notDeepEqual(before, env.snapshotForBenchmark());
  return env.snapshotForBenchmark();
}

test("committed Time Management fallback chooses visible immediate or delayed option and resumes legacy", () => {
  for (const [health, full, index] of [[5, false, 0], [40, true, 1]] as const) {
    const env = choiceFixture("tavern-spell-time-management", health, full);
    assert.equal(env.observe().own.pendingInteraction?.kind, "tavernSpellChoice");
    const before = env.snapshotForBenchmark().players[1];
    const after = assertChoiceMatchesReducer(env, index).players[1];
    assert.equal(after.tavernSpellsCastThisTurn, before.tavernSpellsCastThisTurn + 1);
    assert.equal(env.observe().own.pendingInteraction, null);
    if (index === 0) assert.equal(after.board[0].attack, before.board[0].attack + 2);
    else assert.equal(after.nextTurnBoardBuffPulses, before.nextTurnBoardBuffPulses + 2);
    assert.equal(env.completeLegacyRecruitTurn().accepted, true);
  }
});

test("committed hand Discover uses existing acquisition score and stable visible order without simulating other outcomes", () => {
  const env = choiceFixture("tavern-spell-search-the-past", 40);
  const state = env.snapshotForBenchmark();
  const pending = state.pendingInteraction;
  assert.ok(pending?.kind === "discover");
  assert.ok(pending.options.length > 0);
  const scores = pending.options.map(option => scoreMinionForAi(state.players[1], option));
  const index = scores.indexOf(Math.max(...scores));
  const after = assertChoiceMatchesReducer(env, index);
  assert.equal(after.pendingInteraction, null);
  assert.ok(after.players[1].hand.some(card => card.definitionId === pending.options[index].definitionId));
  assert.equal(env.completeLegacyRecruitTurn().accepted, true);
});

test("visible fallback refuses selection-dependent damage, transforms, other players and nonbenchmark training", () => {
  const env = choiceFixture("tavern-spell-search-the-past", 40);
  const snapshot = env.snapshotForBenchmark();
  const pending = snapshot.pendingInteraction;
  assert.ok(pending?.kind === "discover");
  assert.equal(visibleAiRecruitChoiceIndex(snapshot.players[1], {
    ...pending, selectionEffect: {kind: "damageHeroBySelectedTier"},
  }, snapshot.round), null);
  assert.equal(visibleAiRecruitChoiceIndex(snapshot.players[0], pending, snapshot.round), null);
  assert.equal(visibleAiRecruitChoiceIndex(snapshot.players[1], {
    ...pending, destination: {kind: "transform", targetInstanceId: "fixture"},
  }, snapshot.round), null);
  const training = new AiTrainingEnvironment(0x8aa2, 0, 40, {
    heroPowerId: "hero-power-tb_baconshop_hp_047",
  });
  const hero = actionByType(training, "ACTIVATE_HERO_POWER");
  assert.equal(training.step(hero.token).accepted, true);
  const before = training.observe();
  assert.equal(training.resolveVisibleRecruitChoice(), null);
  assert.deepEqual(training.observe(), before);
});

test("visible Discover ties are invariant to hidden generated instance IDs and selection itself is inert", () => {
  const env = choiceFixture("tavern-spell-search-the-past", 40);
  const snapshot = env.snapshotForBenchmark();
  const pending = snapshot.pendingInteraction;
  assert.ok(pending?.kind === "discover");
  const option = pending.options[0];
  const tied = {
    ...pending, options: [
      {...structuredClone(option), instanceId: "z-choice"},
      {...structuredClone(option), instanceId: "a-choice"},
    ],
  };
  const unchanged = JSON.stringify(snapshot);
  assert.equal(visibleAiRecruitChoiceIndex(snapshot.players[1], tied, snapshot.round), 0);
  assert.equal(visibleAiRecruitChoiceIndex(snapshot.players[1], {...tied, options: [...tied.options].reverse()}, snapshot.round), 0);
  assert.equal(JSON.stringify(snapshot), unchanged);
});
