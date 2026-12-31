import { S15_V77_ROSTER_VERSION, S15_V78_ROSTER_VERSION, S15_V79_ROSTER_VERSION, S15_V80_ROSTER_VERSION, S15_V81_ROSTER_VERSION, S15_V82_ROSTER_VERSION, S15_V83_ROSTER_VERSION, S15_V84_ROSTER_VERSION, S15_V85_ROSTER_VERSION, S15_V86_ROSTER_VERSION, S15_V87_ROSTER_VERSION, S15_V88_ROSTER_VERSION, S15_V89_ROSTER_VERSION } from "../lib/game/content.ts";
import assert from "node:assert/strict";
import test from "node:test";

import { getMinionDefinition, S15_V63_ROSTER_VERSION, S15_V64_ROSTER_VERSION, S15_V65_ROSTER_VERSION, S15_V66_ROSTER_VERSION, S15_V67_ROSTER_VERSION, S15_V68_ROSTER_VERSION, S15_V69_ROSTER_VERSION, S15_V70_ROSTER_VERSION, S15_V71_ROSTER_VERSION, S15_V72_ROSTER_VERSION, S15_V73_ROSTER_VERSION } from "../lib/game/content.ts";
import { S15_AUTOMATON_ID } from "../lib/game/s15-rotation-v63.ts";
import {
  createGame,
  gameReducer,
  trinketsForTier,
  type BattleSummary,
  type BoardMinionInstance,
  type GameState,
  type PlayerState,
} from "../lib/game/engine.ts";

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
    temporaryCrabDeathrattles: 0,
    temporaryGoldenCrabDeathrattles: 0,
    grantsTripleReward: false,
    poolCopies: 0,
    attachments: [],
    ...overrides,
  };
}

function preparePlayers(state: GameState): [PlayerState, PlayerState] {
  state.lobbySystemsEnabled = false;
  for (const [index, player] of state.players.entries()) {
    player.gold = 0;
    player.hand = [];
    player.ghostHand = [];
    player.shop = [];
    player.spellShop = null;
    player.additionalSpellShop = [];
    player.board = [];
    player.trinketIds = [];
    player.trinketCounters = {};
    player.eliminatedRound = undefined;
    if (index > 1) {
      player.alive = false;
      player.health = 0;
    }
  }
  const human = state.players[0];
  const enemy = state.players[1];
  human.alive = true;
  human.health = 100;
  enemy.alive = true;
  enemy.health = 100;
  return [human, enemy];
}

function equipTrinket(player: PlayerState, cardId: string): string {
  const trinket = [
    ...trinketsForTier("lesser"),
    ...trinketsForTier("greater"),
  ].find(
    (candidate) => candidate.cardId === cardId,
  );
  assert.ok(trinket, `missing Trinket ${cardId}`);
  player.trinketIds = [trinket.id];
  player.trinketCounters[trinket.id] = 0;
  return trinket.id;
}

function acquireTrinket(state: GameState, cardId: string): GameState {
  const player = state.players[0];
  const trinket = [
    ...trinketsForTier("lesser"),
    ...trinketsForTier("greater"),
  ].find((candidate) => candidate.cardId === cardId);
  assert.ok(trinket, `missing Trinket ${cardId}`);
  const options = [
    trinket,
    ...trinketsForTier(trinket.tier).filter(
      (candidate) => candidate.id !== trinket.id,
    ),
  ].slice(0, 4);
  player.gold = 20;
  state.pendingInteraction = {
    kind: "trinketChoice",
    interactionId: `test-${trinket.id}`,
    playerId: player.id,
    sourceInstanceId: `test-source-${trinket.id}`,
    trinketTier: trinket.tier,
    optionIds: options.map((candidate) => candidate.id),
  };
  return gameReducer(state, {
    type: "RESOLVE_INTERACTION",
    interactionId: state.pendingInteraction.interactionId,
    optionInstanceId: trinket.id,
  });
}

function fight(state: GameState): { state: GameState; battle: BattleSummary } {
  const combat = gameReducer(state, { type: "END_TURN" });
  assert.equal(combat.phase, "combat");
  assert.ok(combat.lastBattle);
  return { state: combat, battle: combat.lastBattle };
}

function passiveWall(
  instanceId: string,
  overrides: Partial<BoardMinionInstance> = {},
): BoardMinionInstance {
  return minion("BG29_611", instanceId, {
    attack: 0,
    health: 1_000,
    taunt: true,
    divineShield: false,
    ...overrides,
  });
}

function sacrificialMinions(
  count: number,
  prefix: string,
): BoardMinionInstance[] {
  return Array.from({ length: count }, (_, index) =>
    minion("murloc-tidehunter", `${prefix}-${index}`, {
      tribe: "neutral",
      tribes: [],
      attack: 0,
      health: 1,
      taunt: true,
      divineShield: false,
    }),
  );
}

function scallywagDeathChain(prefix: string): BoardMinionInstance[] {
  return Array.from({ length: 7 }, (_, index) =>
    minion("scallywag", `${prefix}-${index}`, {
      attack: 3,
      health: 1,
      taunt: true,
      divineShield: false,
    }),
  );
}

test("Ironforge Anvil triples only truly typeless minions at start of combat", () => {
  const state = createGame(401);
  const [human, enemy] = preparePlayers(state);
  const trinketId = equipTrinket(human, "BG30_MagicItem_403");
  human.board = [
    minion("murloc-tidehunter", "typeless", {
      tribe: "neutral",
      tribes: [],
      attack: 2,
      health: 3,
    }),
    minion("murloc-tidehunter", "dual-typed", {
      tribe: "murloc",
      tribes: ["murloc", "dragon"],
      attack: 2,
      health: 3,
    }),
  ];
  enemy.board = [passiveWall("anvil-wall", { attack: 100 })];

  const { battle } = fight(state);
  const buffs = battle.events.filter(
    (event) => event.type === "buff" && event.actorInstanceId === trinketId,
  );
  assert.equal(buffs.length, 1);
  assert.equal(buffs[0].targetInstanceId, "typeless");
  assert.equal(buffs[0].minion?.attack, 6);
  assert.equal(buffs[0].minion?.health, 9);
});

test("Bronze Timepiece grants half Attack rounded up as Health", () => {
  const state = createGame(402);
  const [human, enemy] = preparePlayers(state);
  const trinketId = equipTrinket(human, "BG30_MagicItem_995");
  human.board = [
    minion("murloc-tidehunter", "odd-attack", {
      tribe: "neutral",
      tribes: [],
      attack: 5,
      health: 2,
    }),
    minion("murloc-warleader", "even-attack", {
      tribe: "neutral",
      tribes: [],
      attack: 4,
      health: 3,
    }),
  ];
  enemy.board = [passiveWall("timepiece-wall", { attack: 100 })];

  const { battle } = fight(state);
  const buffs = battle.events.filter(
    (event) => event.type === "buff" && event.actorInstanceId === trinketId,
  );
  assert.deepEqual(
    buffs.map((event) => [event.targetInstanceId, event.healthDelta]),
    [
      ["odd-attack", 3],
      ["even-attack", 2],
    ],
  );
});

test("All-Purpose Kibble recognizes dual-type Beasts and grows across combats", () => {
  let state = createGame(403);
  let [human, enemy] = preparePlayers(state);
  const trinketId = equipTrinket(human, "BG32_MagicItem_200");
  human.board = [
    minion("murloc-tidehunter", "dual-beast", {
      tribe: "beast",
      tribes: ["beast", "dragon"],
      attack: 1,
      health: 10,
    }),
    passiveWall("kibble-dummy", { taunt: false }),
  ];
  enemy.board = [
    minion("murloc-tidehunter", "kibble-target-1", {
      attack: 0,
      health: 3,
      divineShield: false,
    }),
  ];

  let result = fight(state);
  state = result.state;
  human = state.players[0];
  assert.equal(human.trinketCounters[trinketId], 2);
  assert.equal(
    result.battle.events.find(
      (event) =>
        event.type === "buff" && event.actorInstanceId === trinketId,
    )?.attackDelta,
    2,
  );

  state = gameReducer(state, { type: "CONTINUE" });
  assert.equal(state.phase, "recruit");
  [human, enemy] = [state.players[0], state.players[1]];
  human.gold = 0;
  enemy.gold = 0;
  human.shop = [];
  enemy.shop = [];
  human.board = [
    minion("murloc-tidehunter", "dual-beast-next", {
      tribe: "beast",
      tribes: ["beast", "dragon"],
      attack: 1,
      health: 10,
    }),
    passiveWall("kibble-dummy-next", { taunt: false }),
  ];
  enemy.board = [
    minion("murloc-tidehunter", "kibble-target-2", {
      attack: 0,
      health: 5,
      divineShield: false,
    }),
  ];

  result = fight(state);
  assert.equal(result.state.players[0].trinketCounters[trinketId], 4);
  assert.equal(
    result.battle.events.find(
      (event) =>
        event.type === "buff" && event.actorInstanceId === trinketId,
    )?.attackDelta,
    4,
  );
});

test("a ghost Kibble grows only its combat-local copy", () => {
  const state = createGame(404);
  state.lobbySystemsEnabled = false;
  for (const player of state.players) {
    player.gold = 0;
    player.hand = [];
    player.ghostHand = [];
    player.shop = [];
    player.spellShop = null;
    player.additionalSpellShop = [];
    player.board = [];
    player.trinketIds = [];
    player.trinketCounters = {};
    player.alive = false;
    player.health = 0;
    player.eliminatedRound = undefined;
  }
  for (const player of state.players.slice(0, 3)) {
    player.alive = true;
    player.health = 100;
    player.board = [passiveWall(`live-wall-${player.id}`, { health: 7 })];
  }
  const ghost = state.players[3];
  ghost.eliminatedRound = 0;
  const trinketId = equipTrinket(ghost, "BG32_MagicItem_200");
  ghost.trinketCounters[trinketId] = 4;
  ghost.board = [
    minion("murloc-tidehunter", "ghost-dual-beast", {
      tribe: "beast",
      tribes: ["beast", "dragon"],
      attack: 1,
      health: 10,
    }),
    passiveWall("ghost-dummy", { taunt: false }),
  ];

  const combat = gameReducer(state, { type: "END_TURN" });
  const ghostBattle = combat.lastRoundBattles.find(
    (battle) => battle.isGhost && battle.playerBId === ghost.id,
  );
  assert.ok(ghostBattle);
  const kibbleBuff = ghostBattle.events.find(
    (event) => event.type === "buff" && event.actorInstanceId === trinketId,
  );
  assert.equal(kibbleBuff?.attackDelta, 6);
  assert.notEqual(kibbleBuff?.permanentEffectImprovement, true);
  assert.equal(combat.players[3].trinketCounters[trinketId], 4);
});

test("Faerie Dragon Scale grants at most three new shields per combat", () => {
  const state = createGame(405);
  const [human, enemy] = preparePlayers(state);
  const trinketId = equipTrinket(human, "BG32_MagicItem_363");
  human.board = [
    minion("murloc-tidehunter", "scale-dragon", {
      tribe: "dragon",
      tribes: ["dragon", "beast"],
      attack: 1,
      health: 100,
      windfury: true,
    }),
    passiveWall("scale-dummy", { taunt: false }),
  ];
  enemy.board = [passiveWall("scale-target", { attack: 1, health: 20 })];

  const { battle } = fight(state);
  const shieldBuffs = battle.events.filter(
    (event) => event.type === "buff" && event.actorInstanceId === trinketId,
  );
  assert.equal(shieldBuffs.length, 3);
  assert.ok(shieldBuffs.every((event) => event.minion?.divineShield));
});

test("Jar o' Gems triggers every second attack and buffs dual-type Quilboar", () => {
  const state = createGame(406);
  const [human, enemy] = preparePlayers(state);
  const trinketId = equipTrinket(human, "BG30_MagicItem_546");
  human.bloodGemAttack = 2;
  human.bloodGemHealth = 3;
  human.board = [
    minion("murloc-tidehunter", "jar-attacker", {
      tribe: "neutral",
      tribes: [],
      attack: 4,
      health: 20,
      windfury: true,
    }),
    minion("murloc-warleader", "jar-quilboar", {
      tribe: "quilboar",
      tribes: ["quilboar"],
      attack: 0,
      health: 4,
    }),
    minion("murloc-warleader", "jar-dual-quilboar", {
      tribe: "quilboar",
      tribes: ["quilboar", "dragon"],
      attack: 0,
      health: 5,
    }),
  ];
  enemy.board = [passiveWall("jar-target", { health: 7 })];

  const { battle } = fight(state);
  const trigger = battle.events.filter(
    (event) => event.type === "trigger" && event.actorInstanceId === trinketId,
  );
  const gemBuffs = battle.events.filter(
    (event) => event.type === "buff" && event.actorInstanceId === trinketId,
  );
  assert.equal(trigger.length, 1);
  assert.deepEqual(
    gemBuffs.map((event) => event.targetInstanceId).sort(),
    ["jar-dual-quilboar", "jar-quilboar"],
  );
  assert.ok(
    gemBuffs.every(
      (event) => event.attackDelta === 2 && event.healthDelta === 3,
    ),
  );
});

test("Slamma Sticker doubles the Attack of Beasts summoned in combat", () => {
  const state = createGame(407);
  const [human, enemy] = preparePlayers(state);
  const trinketId = equipTrinket(human, "BG30_MagicItem_540");
  human.board = [
    minion("rat-pack", "slamma-rat-pack", { attack: 3, health: 1 }),
  ];
  enemy.board = [
    passiveWall("slamma-killer", { attack: 100 }),
    passiveWall("slamma-backup"),
  ];

  const { battle } = fight(state);
  const buffs = battle.events.filter(
    (event) => event.type === "buff" && event.actorInstanceId === trinketId,
  );
  assert.equal(buffs.length, 3);
  assert.ok(
    buffs.every(
      (event) => event.attackDelta === 1 && event.minion?.attack === 2,
    ),
  );
});

test("Reinforced Shield consumes charges only for five newly granted shields", () => {
  const state = createGame(408);
  const [human, enemy] = preparePlayers(state);
  const trinketId = equipTrinket(human, "BG30_MagicItem_886");
  human.board = [
    minion("rat-pack", "shield-rat-pack", { attack: 7, health: 1 }),
  ];
  enemy.board = [
    passiveWall("shield-killer", { attack: 100 }),
    passiveWall("shield-backup"),
  ];

  const { battle } = fight(state);
  const shieldBuffs = battle.events.filter(
    (event) => event.type === "buff" && event.actorInstanceId === trinketId,
  );
  assert.equal(shieldBuffs.length, 5);
  assert.ok(shieldBuffs.every((event) => event.minion?.divineShield));
});

test("Bassgill Portrait shields a Murloc summoned from hand by Rally", () => {
  const state = createGame(409);
  const [human, enemy] = preparePlayers(state);
  const trinketId = equipTrinket(human, "BG32_MagicItem_301");
  human.board = [
    minion("BG34_140", "bassgill-rally", { attack: 3, health: 20 }),
    passiveWall("bassgill-dummy", { taunt: false }),
  ];
  human.hand = [
    minion("murloc-tidehunter", "bassgill-hand-murloc", {
      attack: 10,
      health: 10,
    }),
  ];
  enemy.board = [passiveWall("bassgill-target", { health: 3 })];

  const { battle } = fight(state);
  const rallySummon = battle.events.find(
    (event) =>
      event.type === "summon" && event.summonReason === "rallyFromHand",
  );
  assert.ok(rallySummon?.targetInstanceId);
  const shield = battle.events.find(
    (event) => event.type === "buff" && event.actorInstanceId === trinketId,
  );
  assert.equal(shield?.targetInstanceId, rallySummon.targetInstanceId);
  assert.equal(shield?.minion?.divineShield, true);
});

test("Eternal Portrait grants its Knight on acquire and Taunt plus Reborn in combat", () => {
  let state = createGame(410);
  preparePlayers(state);
  state = acquireTrinket(state, "BG30_MagicItem_301");
  const human = state.players[0];
  const enemy = state.players[1];
  const trinketId = human.trinketIds[0];
  const knight = human.hand.find(
    (card): card is BoardMinionInstance =>
      card.kind === "minion" && card.definitionId === "BG25_008",
  );
  assert.ok(knight);
  human.hand = [];
  human.board = [knight];
  enemy.board = [passiveWall("eternal-portrait-wall", { attack: 100 })];

  const { battle } = fight(state);
  const buff = battle.events.find(
    (event) => event.type === "buff" && event.actorInstanceId === trinketId,
  );
  assert.equal(buff?.targetInstanceId, knight.instanceId);
  assert.equal(buff?.minion?.taunt, true);
  assert.equal(buff?.minion?.reborn, true);
});

test("Automaton Portrait waits on a full board and summons into the first opening", () => {
  const state = createGame(411);
  const [human, enemy] = preparePlayers(state);
  const trinketId = equipTrinket(human, "BG30_MagicItem_303");
  human.board = [
    minion("murloc-tidehunter", "automaton-opening", {
      tribe: "neutral",
      tribes: [],
      attack: 0,
      health: 1,
      taunt: true,
    }),
    ...Array.from({ length: 6 }, (_, index) =>
      minion("murloc-tidehunter", `automaton-filler-${index}`, {
        tribe: "neutral",
        tribes: [],
        attack: 0,
        health: 100,
        taunt: false,
      }),
    ),
  ];
  enemy.board = [passiveWall("automaton-killer", { attack: 100 })];

  const { battle } = fight(state);
  const trigger = battle.events.find(
    (event) => event.type === "trigger" && event.actorInstanceId === trinketId,
  );
  const summon = battle.events.find(
    (event) =>
      event.type === "summon" &&
      event.minion?.definitionId === "BG_TTN_401",
  );
  assert.ok(trigger);
  assert.ok(summon);
  assert.ok(
    (summon.index ?? 0) >
      battle.events.find(
        (event) =>
          event.type === "death" &&
          event.actorInstanceId === "automaton-opening",
      )!.index,
  );
});

test("v63 Automaton Portrait waits on a full board and summons only the current print", () => {
  const state = createGame(411,undefined,undefined,S15_V63_ROSTER_VERSION);
  const [human, enemy] = preparePlayers(state);
  const trinketId = equipTrinket(human, "BG30_MagicItem_303");
  human.board = [
    minion("murloc-tidehunter", "automaton-opening", {
      tribe: "neutral",
      tribes: [],
      attack: 0,
      health: 1,
      taunt: true,
    }),
    ...Array.from({ length: 6 }, (_, index) =>
      minion("murloc-tidehunter", `automaton-filler-${index}`, {
        tribe: "neutral",
        tribes: [],
        attack: 0,
        health: 100,
        taunt: false,
      }),
    ),
  ];
  enemy.board = [passiveWall("automaton-killer", { attack: 100 })];

  const { battle } = fight(state);
  const trigger = battle.events.find(
    (event) => event.type === "trigger" && event.actorInstanceId === trinketId,
  );
  const summon = battle.events.find(
    (event) =>
      event.type === "summon" &&
      event.minion?.definitionId === S15_AUTOMATON_ID,
  );
  assert.ok(trigger);
  assert.ok(summon);
  assert.ok(
    (summon.index ?? 0) >
      battle.events.find(
        (event) =>
          event.type === "death" &&
          event.actorInstanceId === "automaton-opening",
      )!.index,
  );
});

test("v64 Automaton Portrait still waits on a full board and summons only the current print", () => {
  const state = createGame(411,undefined,undefined,S15_V64_ROSTER_VERSION);
  const [human, enemy] = preparePlayers(state);
  const trinketId = equipTrinket(human, "BG30_MagicItem_303");
  human.board = [
    minion("murloc-tidehunter", "automaton-opening", {
      tribe: "neutral",
      tribes: [],
      attack: 0,
      health: 1,
      taunt: true,
    }),
    ...Array.from({ length: 6 }, (_, index) =>
      minion("murloc-tidehunter", `automaton-filler-${index}`, {
        tribe: "neutral",
        tribes: [],
        attack: 0,
        health: 100,
        taunt: false,
      }),
    ),
  ];
  enemy.board = [passiveWall("automaton-killer", { attack: 100 })];

  const { battle } = fight(state);
  const trigger = battle.events.find(
    (event) => event.type === "trigger" && event.actorInstanceId === trinketId,
  );
  const summon = battle.events.find(
    (event) =>
      event.type === "summon" &&
      event.minion?.definitionId === S15_AUTOMATON_ID,
  );
  assert.ok(trigger);
  assert.ok(summon);
  assert.ok(
    (summon.index ?? 0) >
      battle.events.find(
        (event) =>
          event.type === "death" &&
          event.actorInstanceId === "automaton-opening",
      )!.index,
  );
});

test("v65 Automaton Portrait still waits on a full board and summons only the current print", () => {
  const state = createGame(411,undefined,undefined,S15_V65_ROSTER_VERSION);
  const [human, enemy] = preparePlayers(state);
  const trinketId = equipTrinket(human, "BG30_MagicItem_303");
  human.board = [
    minion("murloc-tidehunter", "automaton-opening", {
      tribe: "neutral",
      tribes: [],
      attack: 0,
      health: 1,
      taunt: true,
    }),
    ...Array.from({ length: 6 }, (_, index) =>
      minion("murloc-tidehunter", `automaton-filler-${index}`, {
        tribe: "neutral",
        tribes: [],
        attack: 0,
        health: 100,
        taunt: false,
      }),
    ),
  ];
  enemy.board = [passiveWall("automaton-killer", { attack: 100 })];

  const { battle } = fight(state);
  const trigger = battle.events.find(
    (event) => event.type === "trigger" && event.actorInstanceId === trinketId,
  );
  const summon = battle.events.find(
    (event) =>
      event.type === "summon" &&
      event.minion?.definitionId === S15_AUTOMATON_ID,
  );
  assert.ok(trigger);
  assert.ok(summon);
  assert.ok(
    (summon.index ?? 0) >
      battle.events.find(
        (event) =>
          event.type === "death" &&
          event.actorInstanceId === "automaton-opening",
      )!.index,
  );
});

test("Hoggy Bank grants exactly two persistent Blood Gems per enchanted Quilboar Deathrattle", () => {
  const state = createGame(412);
  const [human, enemy] = preparePlayers(state);
  const trinketId = equipTrinket(human, "BG30_MagicItem_411");
  human.board = [
    minion("murloc-tidehunter", "hoggy-quilboar", {
      tribe: "quilboar",
      tribes: ["quilboar", "naga"],
      attack: 0,
      health: 1,
      taunt: true,
    }),
    passiveWall("hoggy-dummy", { taunt: false }),
  ];
  enemy.board = [passiveWall("hoggy-killer", { attack: 100 })];

  const result = fight(state);
  const gems = result.state.players[0].hand.filter(
    (card) => card.kind === "bloodGem",
  );
  assert.equal(gems.length, 2);
  assert.equal(
    result.battle.events.filter(
      (event) =>
        event.type === "cardGain" && event.actorInstanceId === trinketId,
    ).length,
    2,
  );
});

test("Staff of the Scourge grants Reborn after exactly five friendly deaths", () => {
  const state = createGame(413);
  const [human, enemy] = preparePlayers(state);
  const trinketId = equipTrinket(human, "BG30_MagicItem_437");
  const victims = Array.from({ length: 5 }, (_, index) =>
    minion("murloc-tidehunter", `staff-victim-${index}`, {
      tribe: "neutral",
      tribes: [],
      attack: 0,
      health: 1,
      taunt: true,
    }),
  );
  human.board = [
    ...victims,
    minion("BG25_008", "staff-undead", {
      attack: 0,
      health: 100,
      taunt: false,
      reborn: false,
    }),
  ];
  enemy.board = [passiveWall("staff-killer", { attack: 100 })];

  const { battle } = fight(state);
  const avenge = battle.events.filter(
    (event) => event.type === "avenge" && event.actorInstanceId === trinketId,
  );
  const buff = battle.events.find(
    (event) => event.type === "buff" && event.actorInstanceId === trinketId,
  );
  assert.equal(avenge.length, 1);
  assert.equal(buff?.targetInstanceId, "staff-undead");
  assert.equal(buff?.minion?.reborn, true);
});

test("Deathly Phylactery opens a Deathrattle Discover on acquire", () => {
  let state = createGame(414);
  preparePlayers(state);
  state = acquireTrinket(state, "BG30_MagicItem_700");
  const pending = state.pendingInteraction;
  assert.ok(pending?.kind === "discover");
  assert.equal(pending.filter.ability, "deathrattle");
  assert.equal(pending.options.length, 3);
  assert.ok(state.players[0].trinketIds.includes(pending.sourceInstanceId));
});

test("Deathly Phylactery repeats only the first friendly Deathrattle each combat", () => {
  const state = createGame(415);
  const [human, enemy] = preparePlayers(state);
  const trinketId = equipTrinket(human, "BG30_MagicItem_700");
  human.board = [
    minion("rat-pack", "phylactery-rat-pack", {
      attack: 2,
      health: 1,
      taunt: true,
    }),
  ];
  enemy.board = [
    passiveWall("phylactery-killer", { attack: 100 }),
    passiveWall("phylactery-backup"),
  ];

  const { battle } = fight(state);
  assert.equal(
    battle.events.filter(
      (event) =>
        event.type === "trigger" && event.actorInstanceId === trinketId,
    ).length,
    1,
  );
  assert.equal(
    battle.events.filter(
      (event) =>
        event.type === "summon" && event.minion?.definitionId === "rat-token",
    ).length,
    4,
  );
});

test("Holy Mallet shields only the physical leftmost and rightmost minions", () => {
  const state = createGame(416);
  const [human, enemy] = preparePlayers(state);
  const trinketId = equipTrinket(human, "BG30_MagicItem_902");
  human.board = [
    minion("murloc-tidehunter", "mallet-left", { divineShield: false }),
    minion("murloc-tidehunter", "mallet-middle", { divineShield: false }),
    minion("murloc-tidehunter", "mallet-right", { divineShield: false }),
  ];
  enemy.board = [passiveWall("mallet-wall", { attack: 100 })];

  const { battle } = fight(state);
  assert.deepEqual(
    battle.events
      .filter(
        (event) => event.type === "buff" && event.actorInstanceId === trinketId,
      )
      .map((event) => event.targetInstanceId)
      .sort(),
    ["mallet-left", "mallet-right"],
  );
});

test("Rusty Trident grants a random supported Spellcraft card on Naga death", () => {
  const state = createGame(417);
  const [human, enemy] = preparePlayers(state);
  const trinketId = equipTrinket(human, "BG30_MagicItem_917");
  human.tavernTier = 6;
  human.board = [
    minion("murloc-tidehunter", "trident-naga", {
      tribe: "naga",
      tribes: ["naga", "quilboar"],
      attack: 0,
      health: 1,
      taunt: true,
    }),
    passiveWall("trident-dummy", { taunt: false }),
  ];
  enemy.board = [passiveWall("trident-killer", { attack: 100 })];

  const result = fight(state);
  assert.equal(
    result.state.players[0].hand.filter((card) => card.kind === "spellcraft")
      .length,
    1,
  );
  assert.equal(
    result.battle.events.filter(
      (event) =>
        event.type === "cardGain" && event.actorInstanceId === trinketId,
    ).length,
    1,
  );
});

test("Baleful Incense targets the leftmost and rightmost Undead, even if one already has Reborn", () => {
  const state = createGame(418);
  const [human, enemy] = preparePlayers(state);
  const trinketId = equipTrinket(human, "BG32_MagicItem_360");
  human.board = [
    minion("BG25_008", "incense-left", { reborn: true }),
    minion("BG25_008", "incense-middle", { reborn: false }),
    minion("murloc-tidehunter", "incense-neutral", {
      tribe: "neutral",
      tribes: [],
    }),
    minion("BG25_008", "incense-right", { reborn: false }),
  ];
  enemy.board = [passiveWall("incense-wall", { attack: 100 })];

  const { battle } = fight(state);
  const buffs = battle.events.filter(
    (event) => event.type === "buff" && event.actorInstanceId === trinketId,
  );
  assert.deepEqual(
    buffs.map((event) => event.targetInstanceId).sort(),
    ["incense-left", "incense-right"],
  );
  assert.ok(buffs.every((event) => event.minion?.reborn));
});

test("both Quilligraphy Sets use their exact repeating Avenge thresholds", () => {
  const cases = [
    {
      seed: 419,
      cardId: "BG30_MagicItem_410",
      expectedTriggers: 2,
      attackGrowth: 0,
      healthGrowth: 2,
    },
    {
      seed: 420,
      cardId: "BG30_MagicItem_410t2",
      expectedTriggers: 1,
      attackGrowth: 1,
      healthGrowth: 1,
    },
  ] as const;

  for (const scenario of cases) {
    const state = createGame(scenario.seed);
    const [human, enemy] = preparePlayers(state);
    const trinketId = equipTrinket(human, scenario.cardId);
    const attackBefore = human.bloodGemAttack;
    const healthBefore = human.bloodGemHealth;
    human.board = sacrificialMinions(7, `quill-${scenario.seed}`);
    enemy.board = [
      passiveWall(`quill-wall-${scenario.seed}`, {
        attack: 100,
        health: 10_000,
      }),
    ];

    const result = fight(state);
    assert.equal(
      result.battle.events.filter(
        (event) =>
          event.type === "avenge" &&
          event.actorInstanceId === trinketId,
      ).length,
      scenario.expectedTriggers,
    );
    assert.equal(
      result.state.players[0].bloodGemAttack,
      attackBefore + scenario.attackGrowth,
    );
    assert.equal(
      result.state.players[0].bloodGemHealth,
      healthBefore + scenario.healthGrowth,
    );
  }
});

test("Fridge Magnet generates a Magnetic minion within the owner's Tavern Tier", () => {
  const state = createGame(421);
  state.activeTribes = ["mech"];
  const [human, enemy] = preparePlayers(state);
  human.tavernTier = 3;
  const trinketId = equipTrinket(human, "BG30_MagicItem_545");
  human.board = sacrificialMinions(3, "fridge-victim");
  enemy.board = [passiveWall("fridge-wall", { attack: 100 })];
  const poolBefore = { ...state.pool };

  const result = fight(state);
  const gained = result.state.players[0].hand.filter(
    (card): card is BoardMinionInstance => card.kind === "minion",
  );
  assert.equal(gained.length, 1);
  const definition = getMinionDefinition(gained[0].definitionId);
  assert.ok(definition.magnetic);
  assert.ok(definition.tier <= human.tavernTier);
  assert.equal(
    result.state.pool[gained[0].definitionId],
    poolBefore[gained[0].definitionId],
  );
  assert.equal(
    result.battle.events.filter(
      (event) =>
        event.type === "cardGain" && event.actorInstanceId === trinketId,
    ).length,
    1,
  );
});

test("Bleeding Heart and Stormcoil Sticker generate the exact typed, tier-capped rewards", () => {
  const cases = [
    {
      seed: 422,
      cardId: "BG30_MagicItem_713",
      tribe: "undead" as const,
    },
    {
      seed: 423,
      cardId: "BG35_MagicItem_302",
      tribe: "mech" as const,
    },
  ];

  for (const scenario of cases) {
    const state = createGame(scenario.seed);
    state.activeTribes = [scenario.tribe];
    const [human, enemy] = preparePlayers(state);
    human.tavernTier = 3;
    const trinketId = equipTrinket(human, scenario.cardId);
    human.board = scallywagDeathChain(`typed-reward-${scenario.seed}`);
    enemy.board = [
      passiveWall(`typed-reward-wall-${scenario.seed}`, {
        attack: 100,
        health: 10_000,
      }),
    ];

    const result = fight(state);
    const gained = result.state.players[0].hand.filter(
      (card): card is BoardMinionInstance => card.kind === "minion",
    );
    assert.equal(gained.length, 1);
    assert.ok(
      gained[0].tribes.includes(scenario.tribe) ||
        gained[0].tribes.includes("all"),
    );
    assert.ok(gained[0].tier <= human.tavernTier);
    assert.equal(
      result.battle.events.filter(
        (event) =>
          event.type === "cardGain" &&
          event.actorInstanceId === trinketId,
      ).length,
      1,
    );
  }
});

test("eight-death generators reset after each trigger even when every reward is burned", () => {
  const state = createGame(431);
  const [human, enemy] = preparePlayers(state);
  const trinketId = equipTrinket(human, "BG35_MagicItem_302");
  human.hand = Array.from({ length: 10 }, (_, index) =>
    minion("murloc-tidehunter", `stormcoil-hand-${index}`),
  );
  human.board = Array.from({ length: 7 }, (_, index) =>
    minion("BG35_604", `stormcoil-chain-${index}`, {
      attack: 0,
      health: 1,
      taunt: true,
    }),
  );
  enemy.board = [
    passiveWall("stormcoil-chain-wall", {
      attack: 100,
      health: 10_000,
    }),
  ];

  const result = fight(state);
  const friendlyDeaths = result.battle.events.filter(
    (event) =>
      event.type === "death" && event.actorPlayerId === human.id,
  ).length;
  const expectedTriggers = Math.floor(friendlyDeaths / 8);
  assert.ok(expectedTriggers >= 2);
  assert.equal(
    result.battle.events.filter(
      (event) =>
        event.type === "trigger" && event.actorInstanceId === trinketId,
    ).length,
    expectedTriggers,
  );
  const gains = result.battle.events.filter(
    (event) =>
      event.type === "cardGain" && event.actorInstanceId === trinketId,
  );
  assert.equal(gains.length, expectedTriggers);
  assert.ok(
    gains.every((event) => event.cardGainResult === "handFull"),
  );
});

test("Gilnean Thorned Rose writes +4/+5 permanently, then deals combat-only damage", () => {
  const state = createGame(424);
  const [human, enemy] = preparePlayers(state);
  const trinketId = equipTrinket(human, "BG30_MagicItem_864");
  human.board = [
    ...sacrificialMinions(3, "rose-victim"),
    passiveWall("rose-survivor", {
      attack: 0,
      health: 1_000,
      taunt: false,
    }),
  ];
  enemy.board = [
    passiveWall("rose-wall", { attack: 100, health: 10_000 }),
  ];

  const result = fight(state);
  const persistent = result.state.players[0].board.find(
    (candidate) => candidate.instanceId === "rose-survivor",
  );
  assert.equal(persistent?.attack, 4);
  assert.equal(persistent?.health, 1_005);
  assert.ok(
    result.battle.events.some(
      (event) =>
        event.type === "buff" &&
        event.actorInstanceId === trinketId &&
        event.targetInstanceId === "rose-survivor" &&
        event.attackDelta === 4 &&
        event.healthDelta === 5 &&
        event.retained,
    ),
  );
  assert.ok(
    result.battle.events.some(
      (event) =>
        event.type === "damage" &&
        event.actorInstanceId === trinketId &&
        event.targetInstanceId === "rose-survivor" &&
        event.amount === 1,
    ),
  );
});

test("Lucky Tabby resets and triggers twice through an exact 14-death chain", () => {
  const state = createGame(425);
  state.activeTribes = ["beast"];
  const [human, enemy] = preparePlayers(state);
  const trinketId = equipTrinket(human, "BG30_MagicItem_931");
  human.board = scallywagDeathChain("tabby-chain");
  enemy.board = [
    passiveWall("tabby-wall", { attack: 100, health: 10_000 }),
  ];

  const result = fight(state);
  const gained = result.state.players[0].hand.filter(
    (card): card is BoardMinionInstance => card.kind === "minion",
  );
  assert.equal(gained.length, 2);
  assert.ok(
    gained.every(
      (card) =>
        card.tribes.includes("beast") || card.tribes.includes("all"),
    ),
  );
  assert.equal(
    result.battle.events.filter(
      (event) =>
        event.type === "trigger" && event.actorInstanceId === trinketId,
    ).length,
    2,
  );
  assert.equal(
    result.battle.events.filter(
      (event) =>
        event.type === "cardGain" && event.actorInstanceId === trinketId,
    ).length,
    2,
  );
});

test("Eye of Dalaran excludes typed deaths, generates a spell, then reports full-hand overflow", () => {
  const state = createGame(426);
  const [human, enemy] = preparePlayers(state);
  const trinketId = equipTrinket(human, "BG30_MagicItem_981");
  human.hand = Array.from({ length: 9 }, (_, index) =>
    minion("murloc-tidehunter", `eye-hand-${index}`),
  );
  human.board = [
    minion("murloc-tidehunter", "eye-typed", {
      attack: 0,
      health: 1,
      taunt: true,
    }),
    minion("murloc-tidehunter", "eye-typeless-a", {
      tribe: "neutral",
      tribes: [],
      attack: 0,
      health: 1,
      taunt: true,
    }),
    minion("murloc-tidehunter", "eye-typeless-b", {
      tribe: "neutral",
      tribes: [],
      attack: 0,
      health: 1,
      taunt: true,
    }),
  ];
  enemy.board = [passiveWall("eye-wall", { attack: 100 })];

  const result = fight(state);
  assert.equal(result.state.players[0].hand.length, 10);
  assert.equal(
    result.state.players[0].hand.filter(
      (card) => card.kind === "tavernSpell",
    ).length,
    1,
  );
  const gains = result.battle.events.filter(
    (event) =>
      event.type === "cardGain" && event.actorInstanceId === trinketId,
  );
  assert.equal(gains.length, 2);
  assert.ok(gains.every((event) => event.cardKind === "tavernSpell"));
  assert.deepEqual(
    gains.map((event) => event.cardGainResult).sort(),
    ["added", "handFull"],
  );
});

test("both Beetle Bands use exact thresholds and summon 2/2 Taunt Beetles", () => {
  const cases = [
    {
      seed: 427,
      cardId: "BG32_MagicItem_860",
      deaths: 5,
      summons: 1,
    },
    {
      seed: 428,
      cardId: "BG32_MagicItem_860t",
      deaths: 7,
      summons: 2,
    },
  ] as const;

  for (const scenario of cases) {
    const state = createGame(scenario.seed);
    const [human, enemy] = preparePlayers(state);
    const trinketId = equipTrinket(human, scenario.cardId);
    human.board = sacrificialMinions(
      scenario.deaths,
      `band-${scenario.seed}`,
    );
    enemy.board = [
      passiveWall(`band-wall-${scenario.seed}`, {
        attack: 100,
        health: 10_000,
      }),
    ];

    const result = fight(state);
    assert.equal(
      result.battle.events.filter(
        (event) =>
          event.type === "avenge" &&
          event.actorInstanceId === trinketId,
      ).length,
      1,
    );
    const summons = result.battle.events.filter(
      (event) =>
        event.type === "summon" &&
        event.minion?.definitionId === "live-beetle-token",
    );
    assert.equal(summons.length, scenario.summons);
    assert.ok(
      summons.every(
        (event) =>
          event.minion?.attack === 2 &&
          event.minion.health === 2 &&
          event.minion.taunt,
      ),
    );
  }
});

test("deathrattle multipliers never multiply Trinket death counters", () => {
  const state = createGame(429);
  const [human, enemy] = preparePlayers(state);
  const trinketId = equipTrinket(human, "BG30_MagicItem_410");
  const bloodGemHealthBefore = human.bloodGemHealth;
  human.board = [
    minion("kaboom-bot", "counter-kaboom", {
      health: 1,
      taunt: true,
    }),
    minion("titus-rivendare", "counter-titus", {
      attack: 0,
      health: 1,
      taunt: true,
    }),
  ];
  enemy.board = [
    passiveWall("counter-wall", { attack: 100, health: 10_000 }),
  ];

  const result = fight(state);
  assert.equal(
    result.battle.events.filter(
      (event) =>
        event.type === "avenge" && event.actorInstanceId === trinketId,
    ).length,
    0,
  );
  assert.equal(
    result.state.players[0].bloodGemHealth,
    bloodGemHealthBefore,
  );
  const deathIndex = result.battle.events.find(
    (event) =>
      event.type === "death" &&
      event.actorInstanceId === "counter-kaboom",
  )?.index;
  assert.notEqual(deathIndex, undefined);
  assert.equal(
    result.battle.events.filter(
      (event) =>
        event.type === "damage" &&
        event.actorInstanceId === "counter-kaboom" &&
        event.index > (deathIndex ?? Number.MAX_SAFE_INTEGER),
    ).length,
    2,
  );
});

test("a ghost Quilligraphy Set can trigger visually but never writes permanent Blood Gem growth", () => {
  const state = createGame(430);
  state.lobbySystemsEnabled = false;
  for (const player of state.players) {
    player.gold = 0;
    player.hand = [];
    player.ghostHand = [];
    player.shop = [];
    player.spellShop = null;
    player.additionalSpellShop = [];
    player.board = [];
    player.trinketIds = [];
    player.trinketCounters = {};
    player.alive = false;
    player.health = 0;
    player.eliminatedRound = undefined;
  }
  for (const player of state.players.slice(0, 3)) {
    player.alive = true;
    player.health = 100;
    player.board = [
      passiveWall(`quill-live-${player.id}`, {
        attack: 100,
        health: 10_000,
      }),
    ];
  }
  const ghost = state.players[3];
  ghost.eliminatedRound = 0;
  const trinketId = equipTrinket(ghost, "BG30_MagicItem_410");
  const bloodGemHealthBefore = ghost.bloodGemHealth;
  ghost.board = sacrificialMinions(7, "quill-ghost");

  const combat = gameReducer(state, { type: "END_TURN" });
  const ghostBattle = combat.lastRoundBattles.find(
    (battle) => battle.isGhost && battle.playerBId === ghost.id,
  );
  assert.ok(ghostBattle);
  assert.equal(
    ghostBattle.events.filter(
      (event) =>
        event.type === "avenge" && event.actorInstanceId === trinketId,
    ).length,
    2,
  );
  assert.equal(combat.players[3].bloodGemHealth, bloodGemHealthBefore);
  assert.equal(
    ghostBattle.events.filter(
      (event) =>
        event.type === "buff" && event.actorInstanceId === trinketId,
    ).length,
    0,
  );
});

test("v66 Automaton Portrait still waits on a full board and summons only the current print", () => {
  const state = createGame(411,undefined,undefined,S15_V66_ROSTER_VERSION);
  const [human, enemy] = preparePlayers(state);
  const trinketId = equipTrinket(human, "BG30_MagicItem_303");
  human.board = [
    minion("murloc-tidehunter", "automaton-opening", {
      tribe: "neutral",
      tribes: [],
      attack: 0,
      health: 1,
      taunt: true,
    }),
    ...Array.from({ length: 6 }, (_, index) =>
      minion("murloc-tidehunter", `automaton-filler-${index}`, {
        tribe: "neutral",
        tribes: [],
        attack: 0,
        health: 100,
        taunt: false,
      }),
    ),
  ];
  enemy.board = [passiveWall("automaton-killer", { attack: 100 })];

  const { battle } = fight(state);
  const trigger = battle.events.find(
    (event) => event.type === "trigger" && event.actorInstanceId === trinketId,
  );
  const summon = battle.events.find(
    (event) =>
      event.type === "summon" &&
      event.minion?.definitionId === S15_AUTOMATON_ID,
  );
  assert.ok(trigger);
  assert.ok(summon);
  assert.ok(
    (summon.index ?? 0) >
      battle.events.find(
        (event) =>
          event.type === "death" &&
          event.actorInstanceId === "automaton-opening",
      )!.index,
  );
});

test("v67 Automaton Portrait still waits on a full board and summons only the current print", () => {
  const state = createGame(411,undefined,undefined,S15_V67_ROSTER_VERSION);
  const [human, enemy] = preparePlayers(state);
  const trinketId = equipTrinket(human, "BG30_MagicItem_303");
  human.board = [
    minion("murloc-tidehunter", "automaton-opening", {
      tribe: "neutral",
      tribes: [],
      attack: 0,
      health: 1,
      taunt: true,
    }),
    ...Array.from({ length: 6 }, (_, index) =>
      minion("murloc-tidehunter", `automaton-filler-${index}`, {
        tribe: "neutral",
        tribes: [],
        attack: 0,
        health: 100,
        taunt: false,
      }),
    ),
  ];
  enemy.board = [passiveWall("automaton-killer", { attack: 100 })];

  const { battle } = fight(state);
  const trigger = battle.events.find(
    (event) => event.type === "trigger" && event.actorInstanceId === trinketId,
  );
  const summon = battle.events.find(
    (event) =>
      event.type === "summon" &&
      event.minion?.definitionId === S15_AUTOMATON_ID,
  );
  assert.ok(trigger);
  assert.ok(summon);
  assert.ok(
    (summon.index ?? 0) >
      battle.events.find(
        (event) =>
          event.type === "death" &&
          event.actorInstanceId === "automaton-opening",
      )!.index,
  );
});

test("v68 Automaton Portrait still waits on a full board and summons only the current print", () => {
  const state = createGame(411,undefined,undefined,S15_V68_ROSTER_VERSION);
  const [human, enemy] = preparePlayers(state);
  const trinketId = equipTrinket(human, "BG30_MagicItem_303");
  human.board = [
    minion("murloc-tidehunter", "automaton-opening", {
      tribe: "neutral",
      tribes: [],
      attack: 0,
      health: 1,
      taunt: true,
    }),
    ...Array.from({ length: 6 }, (_, index) =>
      minion("murloc-tidehunter", `automaton-filler-${index}`, {
        tribe: "neutral",
        tribes: [],
        attack: 0,
        health: 100,
        taunt: false,
      }),
    ),
  ];
  enemy.board = [passiveWall("automaton-killer", { attack: 100 })];

  const { battle } = fight(state);
  const trigger = battle.events.find(
    (event) => event.type === "trigger" && event.actorInstanceId === trinketId,
  );
  const summon = battle.events.find(
    (event) =>
      event.type === "summon" &&
      event.minion?.definitionId === S15_AUTOMATON_ID,
  );
  assert.ok(trigger);
  assert.ok(summon);
  assert.ok(
    (summon.index ?? 0) >
      battle.events.find(
        (event) =>
          event.type === "death" &&
          event.actorInstanceId === "automaton-opening",
      )!.index,
  );
});

test("v69 Automaton Portrait still waits on a full board and summons only the current print", () => {
  const state = createGame(411,undefined,undefined,S15_V69_ROSTER_VERSION);
  const [human, enemy] = preparePlayers(state);
  const trinketId = equipTrinket(human, "BG30_MagicItem_303");
  human.board = [
    minion("murloc-tidehunter", "automaton-opening", {
      tribe: "neutral",
      tribes: [],
      attack: 0,
      health: 1,
      taunt: true,
    }),
    ...Array.from({ length: 6 }, (_, index) =>
      minion("murloc-tidehunter", `automaton-filler-${index}`, {
        tribe: "neutral",
        tribes: [],
        attack: 0,
        health: 100,
        taunt: false,
      }),
    ),
  ];
  enemy.board = [passiveWall("automaton-killer", { attack: 100 })];

  const { battle } = fight(state);
  const trigger = battle.events.find(
    (event) => event.type === "trigger" && event.actorInstanceId === trinketId,
  );
  const summon = battle.events.find(
    (event) =>
      event.type === "summon" &&
      event.minion?.definitionId === S15_AUTOMATON_ID,
  );
  assert.ok(trigger);
  assert.ok(summon);
  assert.ok(
    (summon.index ?? 0) >
      battle.events.find(
        (event) =>
          event.type === "death" &&
          event.actorInstanceId === "automaton-opening",
      )!.index,
  );
});

test("v70 Automaton Portrait still waits on a full board and summons only the current print", () => {
  const state = createGame(411,undefined,undefined,S15_V70_ROSTER_VERSION);
  const [human, enemy] = preparePlayers(state);
  const trinketId = equipTrinket(human, "BG30_MagicItem_303");
  human.board = [
    minion("murloc-tidehunter", "automaton-opening", {
      tribe: "neutral",
      tribes: [],
      attack: 0,
      health: 1,
      taunt: true,
    }),
    ...Array.from({ length: 6 }, (_, index) =>
      minion("murloc-tidehunter", `automaton-filler-${index}`, {
        tribe: "neutral",
        tribes: [],
        attack: 0,
        health: 100,
        taunt: false,
      }),
    ),
  ];
  enemy.board = [passiveWall("automaton-killer", { attack: 100 })];

  const { battle } = fight(state);
  const trigger = battle.events.find(
    (event) => event.type === "trigger" && event.actorInstanceId === trinketId,
  );
  const summon = battle.events.find(
    (event) =>
      event.type === "summon" &&
      event.minion?.definitionId === S15_AUTOMATON_ID,
  );
  assert.ok(trigger);
  assert.ok(summon);
  assert.ok(
    (summon.index ?? 0) >
      battle.events.find(
        (event) =>
          event.type === "death" &&
          event.actorInstanceId === "automaton-opening",
      )!.index,
  );
});

test("v71 Automaton Portrait still waits on a full board and summons only the current print", () => {
  const state = createGame(411,undefined,undefined,S15_V71_ROSTER_VERSION);
  const [human, enemy] = preparePlayers(state);
  const trinketId = equipTrinket(human, "BG30_MagicItem_303");
  human.board = [
    minion("murloc-tidehunter", "automaton-opening", {
      tribe: "neutral",
      tribes: [],
      attack: 0,
      health: 1,
      taunt: true,
    }),
    ...Array.from({ length: 6 }, (_, index) =>
      minion("murloc-tidehunter", `automaton-filler-${index}`, {
        tribe: "neutral",
        tribes: [],
        attack: 0,
        health: 100,
        taunt: false,
      }),
    ),
  ];
  enemy.board = [passiveWall("automaton-killer", { attack: 100 })];

  const { battle } = fight(state);
  const trigger = battle.events.find(
    (event) => event.type === "trigger" && event.actorInstanceId === trinketId,
  );
  const summon = battle.events.find(
    (event) =>
      event.type === "summon" &&
      event.minion?.definitionId === S15_AUTOMATON_ID,
  );
  assert.ok(trigger);
  assert.ok(summon);
  assert.ok(
    (summon.index ?? 0) >
      battle.events.find(
        (event) =>
          event.type === "death" &&
          event.actorInstanceId === "automaton-opening",
      )!.index,
  );
});
test("v72 Automaton Portrait still waits on a full board and summons only the current print", () => {
  const state = createGame(411,undefined,undefined,S15_V72_ROSTER_VERSION);
  const [human, enemy] = preparePlayers(state);
  const trinketId = equipTrinket(human, "BG30_MagicItem_303");
  human.board = [
    minion("murloc-tidehunter", "automaton-opening", {
      tribe: "neutral",
      tribes: [],
      attack: 0,
      health: 1,
      taunt: true,
    }),
    ...Array.from({ length: 6 }, (_, index) =>
      minion("murloc-tidehunter", `automaton-filler-${index}`, {
        tribe: "neutral",
        tribes: [],
        attack: 0,
        health: 100,
        taunt: false,
      }),
    ),
  ];
  enemy.board = [passiveWall("automaton-killer", { attack: 100 })];

  const { battle } = fight(state);
  const trigger = battle.events.find(
    (event) => event.type === "trigger" && event.actorInstanceId === trinketId,
  );
  const summon = battle.events.find(
    (event) =>
      event.type === "summon" &&
      event.minion?.definitionId === S15_AUTOMATON_ID,
  );
  assert.ok(trigger);
  assert.ok(summon);
  assert.ok(
    (summon.index ?? 0) >
      battle.events.find(
        (event) =>
          event.type === "death" &&
          event.actorInstanceId === "automaton-opening",
      )!.index,
  );
});
for (const version of [S15_V73_ROSTER_VERSION, S15_V77_ROSTER_VERSION, S15_V78_ROSTER_VERSION, S15_V79_ROSTER_VERSION, S15_V80_ROSTER_VERSION, S15_V81_ROSTER_VERSION, S15_V82_ROSTER_VERSION, S15_V83_ROSTER_VERSION, S15_V84_ROSTER_VERSION,S15_V85_ROSTER_VERSION,S15_V86_ROSTER_VERSION,S15_V87_ROSTER_VERSION,S15_V88_ROSTER_VERSION,S15_V89_ROSTER_VERSION] as const) {
test(`${version} Automaton Portrait still waits on a full board and summons only the current print`, () => {
  const state = createGame(411,undefined,undefined,version);
  const [human, enemy] = preparePlayers(state);
  const trinketId = equipTrinket(human, "BG30_MagicItem_303");
  human.board = [
    minion("murloc-tidehunter", "automaton-opening", {
      tribe: "neutral",
      tribes: [],
      attack: 0,
      health: 1,
      taunt: true,
    }),
    ...Array.from({ length: 6 }, (_, index) =>
      minion("murloc-tidehunter", `automaton-filler-${index}`, {
        tribe: "neutral",
        tribes: [],
        attack: 0,
        health: 100,
        taunt: false,
      }),
    ),
  ];
  enemy.board = [passiveWall("automaton-killer", { attack: 100 })];

  const { battle } = fight(state);
  const trigger = battle.events.find(
    (event) => event.type === "trigger" && event.actorInstanceId === trinketId,
  );
  const summon = battle.events.find(
    (event) =>
      event.type === "summon" &&
      event.minion?.definitionId === S15_AUTOMATON_ID,
  );
  assert.ok(trigger);
  assert.ok(summon);
  assert.ok(
    (summon.index ?? 0) >
      battle.events.find(
        (event) =>
          event.type === "death" &&
          event.actorInstanceId === "automaton-opening",
      )!.index,
  );
});
}

test("native direct Anvil threshold creates one temporary growth pulse after the actual combat buff",()=>{
  const definition=getMinionDefinition("BG35_801"),prior=definition.afterFriendlyGainsBonusKeyword;
  try{
    definition.afterFriendlyGainsBonusKeyword={attack:3,health:4};
    const state=createGame(401),[human,enemy]=preparePlayers(state);
    human.heroPowerId=null;enemy.heroPowerId=null;
    const trinketId=equipTrinket(human,"BG30_MagicItem_403");
    // Synthetic typeless conditional card isolates the real Anvil stat path.
    human.board=[minion("BG35_814","native-anvil-target",{tribe:"neutral",tribes:[],attack:2,health:10,divineShield:false}),
      minion("BG35_801","native-anvil-grower",{tribe:"dragon",tribes:["dragon"],attack:1,health:100})];
    enemy.board=[passiveWall("native-anvil-wall",{attack:100})];
    const {battle}=fight(state);
    const cause=battle.events.find(e=>e.actorInstanceId===trinketId&&e.type==="buff");
    assert.ok(cause?.minion?.divineShield);
    const growth=battle.events.filter(e=>e.message.includes("因友方获得额外关键词"));
    assert.deepEqual(growth.map(e=>[e.targetInstanceId,e.attackDelta,e.healthDelta,e.retained]),[["native-anvil-grower",3,4,false]]);
    assert.ok(growth[0].index>cause.index);
  }finally{if(prior)definition.afterFriendlyGainsBonusKeyword=prior;else delete definition.afterFriendlyGainsBonusKeyword;}
});

import {S15_V209_ROSTER_VERSION as DEATH_OLD} from "../lib/game/s15-rotation-v209.ts";
import {S15_V210_ROSTER_VERSION as DEATH_NEW,deathRewardTrinketRules,S15_LUCKY_TABBY_ID,S15_STORMCOIL_STICKER_ID} from "../lib/game/s15-rotation-v210.ts";
import {FROSTLAMP_SEASON_ID as DEATH_SEASON} from "../lib/game/frostlamp-season.ts";
import {getTrinketDefinition,getTrinketProgressText} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";

function deathRewardGame(version:typeof DEATH_OLD|typeof DEATH_NEW){
 for(let i=0;i<128;i++){
  const state=createGame((0x242000+Math.imul(i,0x9e3779b1))>>>0,1000,DEATH_SEASON,version);
  if(!state.activeTribes.includes("beast")||!state.activeTribes.includes("mech"))continue;
  preparePlayers(state);
  for(const p of state.players){p.heroPowerId=null;p.heroPowerCounters={};p.heroId=null;p.armor=0;p.health=p.alive?1000:0;}
  state.systemEventId=null;state.round=10;return state;
 }
 throw Error("no fixed eligible lobby");
}
function deathRewardChoice(state:GameState,cardId:string,gold:number,additionalTrinketSourceId?:string){
 const human=state.players[0],d=trinketsForTier("lesser").find(x=>x.cardId===cardId);assert.ok(d);
 human.gold=gold;state.pendingInteraction={kind:"trinketChoice",interactionId:"r242-"+d.id,playerId:human.id,sourceInstanceId:"r242-choice",trinketTier:"lesser",optionIds:[d.id],...(additionalTrinketSourceId?{additionalTrinketSourceId}:{})};
 const n=gameReducer(state,{type:"RESOLVE_INTERACTION",interactionId:state.pendingInteraction.interactionId,optionInstanceId:d.id});
 return {n,id:d.id};
}
function deathRewardBoard(s:GameState,count:number,prefix:string){
 const [h,e]=s.players;h.board=sacrificialMinions(count,prefix);e.board=[passiveWall(prefix+"-wall",{attack:100,health:10000})];
}
function deathRewardRestore(s:GameState):GameState{
 const n=normalizePersistedGameState(JSON.parse(JSON.stringify(s)));assert.ok(n);return n as GameState;
}
test("v210 actual fees, dynamic remaining, two separate battle death windows and real generated typed reward; v209 preserves reset",()=>{
 for(const v of [DEATH_OLD,DEATH_NEW] as const)for(const cardId of [S15_LUCKY_TABBY_ID,S15_STORMCOIL_STICKER_ID]){
  const rule=deathRewardTrinketRules(cardId,v);let s=deathRewardGame(v);const d=trinketsForTier("lesser").find(x=>x.cardId===cardId)!;
  assert.equal(getTrinketDefinition(d.id,v).cost,rule.cost);assert.match(getTrinketDefinition(d.id,v).description,new RegExp(String(rule.threshold)));
  if(rule.cost){const blocked=deathRewardChoice(s,cardId,rule.cost-1);assert.equal(blocked.n,s);assert.equal(s.players[0].trinketIds.length,0);}
  const spent=s.players[0].goldSpentThisTurn,c=deathRewardChoice(s,cardId,rule.cost);s=c.n;const id=c.id;
  assert.equal(s.players[0].gold,0);assert.equal(s.players[0].goldSpentThisTurn-spent,rule.cost);assert.equal(s.players[0].trinketCounters[id],0);assert.equal(s.pendingInteraction,null);
  s.players[0].tavernTier=3;
  deathRewardBoard(s,3,"r242-window-one");let f=fight(s);assert.equal(f.battle.events.filter(x=>x.type==="death"&&x.actorPlayerId===s.players[0].id).length,3);
  assert.equal(f.battle.events.filter(x=>x.type==="cardGain"&&x.actorInstanceId===id).length,0);assert.equal(f.state.players[0].trinketCounters[id],v===DEATH_NEW?3:0);
  if(v===DEATH_NEW)assert.match(getTrinketProgressText(f.state.players[0],id,v)!,new RegExp(String(rule.threshold-3)));else assert.equal(getTrinketProgressText(f.state.players[0],id,v),null);
  s=deathRewardRestore(f.state);s=gameReducer(s,{type:"CONTINUE"});assert.equal(s.phase,"recruit");assert.equal(s.players[0].trinketCounters[id],v===DEATH_NEW?3:0);
  deathRewardBoard(s,rule.threshold-3,"r242-window-two");const pool={...s.pool};f=fight(s);
  const rewards=f.battle.events.filter(x=>x.type==="cardGain"&&x.actorInstanceId===id);
  assert.equal(rewards.length,v===DEATH_NEW?1:0);assert.equal(f.state.players[0].trinketCounters[id],0);
  if(v===DEATH_NEW){const m=rewards[0].minion;assert.ok(m?.tribes.includes(rule.tribe)||m?.tribes.includes("all"));assert.equal(m?.poolCopies,0);assert.equal(f.state.pool[m!.definitionId],pool[m!.definitionId]);if(rule.tribe==="mech")assert.ok(m!.tier<=3);}
  deathRewardRestore(f.state);
 }
});
test("v210 exact partial carry, full-hand burns each threshold, then legacy/new persistence stays separate",()=>{
 for(const cardId of [S15_LUCKY_TABBY_ID,S15_STORMCOIL_STICKER_ID]){
  const s=deathRewardChoice(deathRewardGame(DEATH_NEW),cardId,0).n;
  const id=s.players[0].trinketIds[0],rule=deathRewardTrinketRules(cardId,DEATH_NEW);
  s.players[0].hand=Array.from({length:10},(_,i)=>minion("murloc-tidehunter","r242-burn-"+i));
  s.players[0].board=scallywagDeathChain("r242-burn-death");s.players[1].board=[passiveWall("r242-burn-wall",{attack:100,health:10000})];
  const f=fight(s),deaths=f.battle.events.filter(x=>x.type==="death"&&x.actorPlayerId===s.players[0].id).length,rewards=f.battle.events.filter(x=>x.type==="cardGain"&&x.actorInstanceId===id);
  assert.ok(deaths>=rule.threshold*2);assert.equal(rewards.length,Math.floor(deaths/rule.threshold));assert.ok(rewards.every(x=>x.cardGainResult==="handFull"&&x.amount===0));assert.equal(f.state.players[0].trinketCounters[id],deaths%rule.threshold);
  deathRewardRestore(f.state);
 }
});
test("v210 malformed persisted death progress rejects out-of-range, negative, fractional and absent values; old normalization unchanged",()=>{
 for(const cardId of [S15_LUCKY_TABBY_ID,S15_STORMCOIL_STICKER_ID]){
  const c=deathRewardChoice(deathRewardGame(DEATH_NEW),cardId,0),id=c.id,rule=deathRewardTrinketRules(cardId,DEATH_NEW);
  for(const bad of [rule.threshold,-1,1.5,undefined]){
   const x=structuredClone(c.n);if(bad===undefined)delete x.players[0].trinketCounters[id];else x.players[0].trinketCounters[id]=bad;
   assert.equal(normalizePersistedGameState(x),null);
  }
  const good=structuredClone(c.n);good.players[0].trinketCounters[id]=rule.threshold-1;assert.equal(deathRewardRestore(good).players[0].trinketCounters[id],rule.threshold-1);
 }
});

import {advanceHeadlessGame,advanceHeadlessGameWithDeathRewardDiagnostics,type DeathRewardReceipt} from "../lib/game/engine.ts";
import {getTrinketAliasKind} from "../lib/game/lobby-systems.ts";
test("v210 legal Mysterious Orb and Mystery Cube aliases independently preserve real progress",()=>{
 for(const cardId of [S15_LUCKY_TABBY_ID,S15_STORMCOIL_STICKER_ID]){
  const orb=deathRewardChoice(deathRewardGame(DEATH_NEW),"BG35_MagicItem_818",0),c=deathRewardChoice(orb.n,cardId,0,orb.id);
  assert.ok(c.n.players[0].trinketIds.includes(c.id));assert.equal(c.n.players[0].trinketCounters[orb.id],2);
  deathRewardBoard(c.n,3,"r242-orb-death");const f=fight(c.n);assert.equal(f.state.players[0].trinketCounters[c.id],3);assert.equal(f.state.players[0].trinketCounters[orb.id],2);deathRewardRestore(f.state);
  let found:GameState|undefined;
  const base=deathRewardGame(DEATH_NEW);
  const type=deathRewardTrinketRules(cardId,DEATH_NEW).tribe;
  base.players[0].board=Array.from({length:3},(_,i)=>minion(type==="beast"?"BG35_604":"BG29_611","r242-cube-typed-"+i,{tribe:type,tribes:[type]}));
  for(let i=1;i<=256;i++){
   const q=structuredClone(base);q.rngState=Math.imul(i,0x9e3779b1)>>>0;q.lobbySystemsEnabled=true;q.systemEventId="system-event-sandglass";
   const n=deathRewardChoice(q,"BG30_MagicItem_703",10).n;
   if(n.pendingInteraction?.kind==="trinketChoice"&&n.pendingInteraction.optionIds.includes(c.id)){found=n;break;}
  }
  assert.ok(found?.pendingInteraction?.kind==="trinketChoice");const before=found.players[0].gold;
  const n=gameReducer(found,{type:"RESOLVE_INTERACTION",interactionId:found.pendingInteraction.interactionId,optionInstanceId:c.id});
  assert.equal(n.players[0].gold,before);const alias=n.players[0].trinketIds.find(x=>getTrinketAliasKind(x)==="mysteryCubeReplacement");assert.ok(alias);assert.equal(getTrinketDefinition(alias,DEATH_NEW).cardId,cardId);assert.equal(n.players[0].trinketCounters[alias],0);
  n.lobbySystemsEnabled=false;n.systemEventId=null;deathRewardBoard(n,3,"r242-cube-death");const battle=fight(n);assert.equal(battle.state.players[0].trinketCounters[alias],3);assert.equal(battle.state.players[0].trinketCounters[c.id],undefined);deathRewardRestore(battle.state);
 }
});
test("v210 all seven formal seats perform native death reward; observer parity",()=>{
 for(let i=1;i<=7;i++){
  const cardId=i%2?S15_LUCKY_TABBY_ID:S15_STORMCOIL_STICKER_ID,rule=deathRewardTrinketRules(cardId,DEATH_NEW);
  let s=deathRewardGame(DEATH_NEW);
  for(const [j,p] of s.players.entries()){p.isHuman=false;p.alive=j===0||i===j;p.health=p.alive?1000:0;p.eliminatedRound=p.alive?undefined:1;p.gold=0;p.freeRefreshes=0;}
  const ai=s.players[i];s.humanPlayerId=ai.id;s.pendingInteraction={kind:"trinketChoice",interactionId:"r242-ai-"+i,playerId:ai.id,sourceInstanceId:"r242-ai",trinketTier:"lesser",optionIds:[trinketsForTier("lesser").find(x=>x.cardId===cardId)!.id]};
  s=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:s.pendingInteraction.optionIds[0]});
  assert.equal(s.pendingInteraction,null);s.humanPlayerId=s.players[0].id;
  const a=s.players[i];assert.ok(a.trinketIds.some(x=>getTrinketDefinition(x).cardId===cardId));a.tavernTier=3;a.board=sacrificialMinions(rule.threshold,"r242-ai-death-"+i);
  s.players[0].board=[passiveWall("r242-ai-wall-"+i,{attack:100,health:10000})];
  const rows:DeathRewardReceipt[]=[],n=advanceHeadlessGameWithDeathRewardDiagnostics(s,r=>rows.push(r));assert.deepEqual(n,advanceHeadlessGame(s));assert.equal(n.phase,"combat");
  const dr=rows.filter(r=>r.kind==="death"&&r.seat===a.id),r=rows.find(r=>r.kind==="reward"&&r.seat===a.id);
  assert.equal(dr.length,rule.threshold);assert.ok(r?.kind==="reward"&&r.result==="added"&&r.minion,String(i));assert.ok(r.minion.tribes.includes(rule.tribe)||r.minion.tribes.includes("all"));assert.equal(r.minion.poolCopies,0);assert.equal(r.minion.poolBefore,r.minion.poolAfter);assert.equal(n.players[i].trinketCounters[a.trinketIds[0]],0);assert.ok(n.players[i].hand.some(x=>x.instanceId===r.minion?.id));
 }
});
test("v210 ghost combat never writes dead owner progress or generates reward",()=>{
 const s=deathRewardGame(DEATH_NEW);
 for(const p of s.players)p.isHuman=false;
 for(let i=0;i<3;i++){s.players[i].alive=true;s.players[i].health=1000;s.players[i].eliminatedRound=undefined;s.players[i].board=[passiveWall("r242-live-wall-"+i,{attack:100,health:10000})];}
 const ghost=s.players[3];ghost.eliminatedRound=9;ghost.board=scallywagDeathChain("r242-ghost-death");const id=trinketsForTier("lesser").find(d=>d.cardId===S15_STORMCOIL_STICKER_ID)!.id;
 ghost.trinketIds=[id];ghost.trinketCounters={[id]:2};const before=structuredClone(ghost);
 const rows:DeathRewardReceipt[]=[],n=advanceHeadlessGameWithDeathRewardDiagnostics(s,r=>rows.push(r));assert.deepEqual(n,advanceHeadlessGame(s));assert.equal(n.phase,"combat");
 const death=rows.filter(r=>r.kind==="death"&&r.seat===ghost.id);assert.ok(death.length>=5);assert.ok(death.every(r=>r.kind==="death"&&r.ghost&&!r.persistent));const reward=rows.filter(r=>r.kind==="reward"&&r.seat===ghost.id);assert.ok(reward.length>0&&reward.every(r=>r.kind==="reward"&&r.ghost&&r.result==="noOwner"&&r.minion===null));assert.deepEqual(n.players[3].trinketCounters,before.trinketCounters);assert.deepEqual(n.players[3].hand,before.hand);
});

import {S15_V216_ROSTER_VERSION as JAR_NEW,S15_JAR_O_GEMS_ID,jarOGemsPrice} from "../lib/game/s15-rotation-v216.ts";
import {S15_V215_ROSTER_VERSION as JAR_OLD} from "../lib/game/s15-rotation-v215.ts";
import {advanceHeadlessGameWithJarDiagnostics,type JarReceipt} from "../lib/game/engine.ts";
function jarGame(v:typeof JAR_NEW|typeof JAR_OLD):GameState{
 const s=createGame(406,1000,DEATH_SEASON,v);
 preparePlayers(s);s.round=9;s.pendingInteraction=null;s.systemEventId=null;
 for(const p of s.players){p.heroPowerId=null;p.heroPowerCounters={};p.isHuman=p.id===s.humanPlayerId;}
 return s;
}
function jarBuy(s:GameState,seat:number,gold:number):GameState{
 const p=s.players[seat],d=trinketsForTier("greater").find(x=>x.cardId===S15_JAR_O_GEMS_ID)!;
 s.humanPlayerId=p.id;p.gold=gold;
 s.pendingInteraction={kind:"trinketChoice",interactionId:"r248-jar-"+seat,playerId:p.id,sourceInstanceId:"r248-jar",trinketTier:"greater",optionIds:[d.id]};
 return gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:d.id});
}
function jarBoard():BoardMinionInstance[]{
 return [
  minion("murloc-tidehunter","r248-non-quil",{tribe:"neutral",tribes:[],attack:1,health:100,windfury:true}),
  minion("murloc-tidehunter","r248-quil",{tribe:"quilboar",tribes:["quilboar"],attack:1,health:100,windfury:true}),
  minion("murloc-tidehunter","r248-dual",{tribe:"quilboar",tribes:["quilboar","dragon"],attack:1,health:100,golden:true}),
  minion("murloc-tidehunter","r248-all",{tribe:"all",tribes:["all"],attack:1,health:100}),
  passiveWall("r248-neutral-target",{attack:0,health:100,taunt:false}),
 ];
}
function jarFight(v:typeof JAR_NEW|typeof JAR_OLD,copy=false){
 let s=jarGame(v);
 if(copy){s=acquireTrinket(s,"BG30_MagicItem_888");s.players[0].goldSpentThisTurn=0;}
 s=jarBuy(s,0,jarOGemsPrice(v));const p=s.players[0];p.bloodGemAttack=2;p.bloodGemHealth=3;p.board=jarBoard();
 s.players[1].board=[passiveWall("r248-enemy",{attack:1,health:240,tribe:"quilboar",tribes:["quilboar"]})];
 return {s,p,ids:p.trinketIds.filter(id=>getTrinketDefinition(id,v).cardId===S15_JAR_O_GEMS_ID)};
}
test("v216 real paid Jar, price/description, insufficient gold, legacy and seven native legal seats",()=>{
 for(const v of [JAR_NEW,JAR_OLD] as const){
  const fee=jarOGemsPrice(v),s=jarGame(v),d=trinketsForTier("greater").find(x=>x.cardId===S15_JAR_O_GEMS_ID)!;
  assert.equal(getTrinketDefinition(d.id,v).cost,fee);
  assert.ok(getTrinketDefinition(d.id,v).description.includes(v===JAR_NEW?"一个友方野猪人":"2个友方随从"));
  if(fee){const rejected=jarBuy(structuredClone(s),0,fee-1);assert.equal(rejected.players[0].trinketIds.length,0);}
  const n=jarBuy(s,0,fee);assert.equal(n.players[0].gold,0);assert.equal(n.players[0].goldSpentThisTurn,fee);assert.ok(n.players[0].trinketIds.includes(d.id));assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(n))));
 }
 for(let i=1;i<8;i++){const s=jarGame(JAR_NEW);s.players[i].alive=true;s.players[i].health=100;const n=jarBuy(s,i,3);assert.equal(n.players[i].goldSpentThisTurn,3);assert.ok(n.players[i].trinketIds.some(id=>getTrinketDefinition(id).cardId===S15_JAR_O_GEMS_ID));}
});
test("v216 Jar actual windfury strikes trigger only friendly single/dual/all Quilboar; each live target one gem, no permanent ordinary gain",()=>{
 for(const v of [JAR_NEW,JAR_OLD] as const){
  const {s,p,ids}=jarFight(v);const id=ids[0],before=structuredClone(p.board);const {state,battle}=fight(s);
  const own=battle.events.filter(e=>e.type==="attack"&&e.actorPlayerId===p.id),trigger=battle.events.filter(e=>e.type==="trigger"&&e.actorInstanceId===id);
  assert.ok(own.filter(e=>e.actorInstanceId==="r248-non-quil").length>=2);assert.ok(own.filter(e=>e.actorInstanceId==="r248-quil").length>=2);
  const qualifying=own.filter(e=>e.actorMinion?.tribes.some(t=>t==="quilboar"||t==="all"));assert.ok(qualifying.some(e=>e.actorInstanceId==="r248-dual"));assert.ok(qualifying.some(e=>e.actorInstanceId==="r248-all"));
  assert.equal(trigger.length,v===JAR_NEW?qualifying.length:Math.floor(own.length/2));
  for(const e of trigger){const attack=battle.events.slice(0,e.index).findLast(x=>x.type==="attack");assert.ok(attack);assert.equal(attack.actorPlayerId,p.id);if(v===JAR_NEW)assert.ok(attack.actorMinion?.tribes.some(t=>t==="quilboar"||t==="all"));}
  const buffs=battle.events.filter(e=>e.type==="buff"&&e.actorInstanceId===id);
  assert.equal(buffs.length,3*trigger.length);assert.ok(buffs.every(e=>e.attackDelta===2&&e.healthDelta===3&&e.targetInstanceId&&["r248-quil","r248-dual","r248-all"].includes(e.targetInstanceId)&&!e.retained));
  assert.deepEqual(state.players[0].board.map(x=>[x.instanceId,x.attack,x.health,x.bloodGemAttack,x.bloodGemHealth]),before.map(x=>[x.instanceId,x.attack,x.health,x.bloodGemAttack,x.bloodGemHealth]));
 }
});
test("v216 legitimate Souvenir duplicate Jar independently pulses twice, only live Quilboars",()=>{
 for(const v of [JAR_NEW,JAR_OLD] as const){const {s,p,ids}=jarFight(v,true);assert.equal(ids.length,2);const {battle}=fight(s);
  const attacks=battle.events.filter(e=>e.type==="attack"&&e.actorPlayerId===p.id),qual=attacks.filter(e=>e.actorMinion?.tribes.some(t=>t==="quilboar"||t==="all"));
  for(const id of ids){const trigger=battle.events.filter(e=>e.type==="trigger"&&e.actorInstanceId===id);assert.equal(trigger.length,v===JAR_NEW?qual.length:Math.floor(attacks.length/2));assert.ok(trigger.length>0);assert.equal(battle.events.filter(e=>e.type==="buff"&&e.actorInstanceId===id).length,3*trigger.length);}
 }
});
test("v216 ghost native attack/pulse does not mutate dead owner board or counters",()=>{
 const s=jarGame(JAR_NEW);for(const p of s.players){p.isHuman=false;p.alive=false;p.health=0;p.eliminatedRound=1;}
 for(let i=0;i<3;i++){const p=s.players[i];p.alive=true;p.health=1000;p.eliminatedRound=undefined;p.board=[passiveWall("r248-live-wall-"+i,{attack:1,health:80})];}
 const g=s.players[3];g.eliminatedRound=8;g.board=jarBoard();g.bloodGemAttack=2;g.bloodGemHealth=3;equipTrinket(g,S15_JAR_O_GEMS_ID);const before=structuredClone(g);
 const rows:JarReceipt[]=[],n=advanceHeadlessGameWithJarDiagnostics(s,r=>rows.push(r));assert.deepEqual(n,advanceHeadlessGame(s));
 const attacks=rows.filter(r=>r.kind==="attack"&&r.seat===g.id);assert.ok(attacks.length>0);assert.ok(attacks.every(r=>r.kind==="attack"&&r.ghost&&r.pulses.every(p=>p.retentionMultiplier===0)));assert.ok(attacks.some(r=>r.kind==="attack"&&r.triggered));
 assert.deepEqual(n.players[3].board,before.board);assert.deepEqual(n.players[3].trinketCounters,before.trinketCounters);
});
test("v216 Jar uses only surviving targets after native death; Golden Poet retains actual dual Dragon gems twice",()=>{
 for(const v of [JAR_NEW,JAR_OLD] as const){
  let s=jarGame(v);s=jarBuy(s,0,jarOGemsPrice(v));const p=s.players[0];p.bloodGemAttack=2;p.bloodGemHealth=3;
  p.board=[
   minion("murloc-tidehunter","r248-doomed",{tribe:"quilboar",tribes:["quilboar"],health:1,attack:1,taunt:true}),
   minion("BG29_813","r248-golden-poet",{golden:true,attack:0,health:10000,divineShield:false}),
   minion("murloc-tidehunter","r248-retained-dual",{tribe:"quilboar",tribes:["quilboar","dragon"],attack:3,health:100,windfury:true}),
   minion("murloc-tidehunter","r248-ordinary-quil",{tribe:"quilboar",tribes:["quilboar"],attack:3,health:100}),
  ];
  s.players[1].board=[passiveWall("r248-killer",{attack:25,health:160})];
  const id=p.trinketIds[0],{state,battle}=fight(s),death=battle.events.find(e=>e.type==="death"&&e.actorInstanceId==="r248-doomed");assert.ok(death);
  const buffs=battle.events.filter(e=>e.type==="buff"&&e.actorInstanceId===id),retained=buffs.filter(e=>e.targetInstanceId==="r248-retained-dual");
  assert.ok(retained.length>0);
  assert.ok(buffs.filter(e=>e.index>death.index).every(e=>e.targetInstanceId!=="r248-doomed"));
  assert.ok(retained.every(e=>e.retentionMultiplier===2));
  const end=state.players[0].board.find(m=>m.instanceId==="r248-retained-dual");assert.ok(end);assert.equal(end.attack,3+retained.length*4);assert.equal(end.health,100+retained.length*6);assert.equal(end.bloodGemAttack,retained.length*4);assert.equal(end.bloodGemHealth,retained.length*6);
  const ordinary=state.players[0].board.find(m=>m.instanceId==="r248-ordinary-quil");assert.ok(ordinary);assert.equal(ordinary.attack,3);assert.equal(ordinary.health,100);
 }
});
