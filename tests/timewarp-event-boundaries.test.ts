import { LIVE_ROSTER_VERSION } from "../lib/game/content.ts";
import { gameTransition, gameTransitionWithPermanentDeathrattleDiagnostics, inspectPermanentDeathrattlePrints, type AiPermanentDeathrattleReceipt } from "../lib/game/engine.ts";
import { summarizeOpeningBattleSide } from "../scripts/diagnose-ai-opening-pressure.ts";
import assert from "node:assert/strict";
import test from "node:test";
import {S15_V73_ROSTER_VERSION,S15_GOLDRINN_ID} from "../lib/game/s15-rotation-v73.ts";

import { S15_V77_ROSTER_VERSION, S15_V78_ROSTER_VERSION, S15_V79_ROSTER_VERSION, S15_V80_ROSTER_VERSION, S15_V81_ROSTER_VERSION, S15_V82_ROSTER_VERSION, S15_V83_ROSTER_VERSION, S15_V84_ROSTER_VERSION, S15_V85_ROSTER_VERSION, S15_V86_ROSTER_VERSION, type PlayableRosterVersion, getMinionDefinition } from "../lib/game/content.ts";
import { createGame, gameReducer, getScheduledPairings, getTavernSpellDefinition, getMinionPurchaseQuote, getTavernSpellPurchaseQuote } from "../lib/game/engine.ts";
import { normalizePersistedGameState } from "../lib/game/save.ts";
import type { BattleSummary, BoardMinionInstance, GameState, MinionInstance, PlayerState, TavernSpellInstance } from "../lib/game/types.ts";

function minion(definitionId: string, instanceId: string, overrides: Partial<BoardMinionInstance> = {}): BoardMinionInstance {
  const definition = getMinionDefinition(definitionId);
  const golden = overrides.golden === true;
  return {
    kind: "minion", instanceId, definitionId,
    cardId: golden ? definition.goldenCardId ?? definition.cardId : definition.cardId,
    name: definition.name, tier: definition.tier, tribe: definition.tribe,
    tribes: [...(definition.tribes ?? (definition.tribe === "neutral" ? [] : [definition.tribe]))],
    associatedTribes: [...(definition.associatedTribes ?? [])], effectSupport: definition.effectSupport ?? "complete",
    sellValue: definition.sellValue ?? 1,
    attack: definition.attack * (golden ? 2 : 1), health: definition.health * (golden ? 2 : 1), golden,
    taunt: !!definition.taunt, divineShield: !!definition.divineShield, reborn: !!definition.reborn,
    stealth: !!definition.stealth, poisonous: !!definition.poisonous, venomous: !!definition.venomous,
    windfury: !!definition.windfury, cleave: !!definition.cleave, alwaysAttacksLowestAttack: !!definition.alwaysAttacksLowestAttack,
    description: golden ? definition.goldenDescription ?? definition.description : definition.description,
    grantsTripleReward: false, poolCopies: 0, attachments: [], effectCounters: {},
    bloodGemAttack: 0, bloodGemHealth: 0, temporaryAttack: 0, temporaryHealth: 0,
    temporaryTaunt: false, temporaryDivineShield: false, temporaryCrabDeathrattles: 0,
    ...overrides,
  };
}

function wall(instanceId: string, overrides: Partial<BoardMinionInstance> = {}): BoardMinionInstance {
  return minion("annihilan-battlemaster", instanceId, { attack: 0, health: 1_000_000, ...overrides });
}

function setup(seed = 0x34e0,version?:PlayableRosterVersion): GameState {
  const state = createGame(seed,undefined,undefined,version);
  state.lobbySystemsEnabled = false;
  state.pendingInteraction = null;
  state.activeTribes = ["beast", "undead", "mech", "dragon", "naga"];
  for (const [index, player] of state.players.entries()) {
    player.alive = index < 2; player.health = index < 2 ? 10_000 : 0; player.armor = 0;
    player.gold = 0; player.hand = []; player.ghostHand = []; player.board = []; player.shop = [];
    player.spellShop = null; player.additionalSpellShop = []; player.frozen = false;
    player.heroPowerId = null; player.eliminatedRound = undefined;
  }
  state.players[1].board = [wall("enemy", { attack: 1_000 })];
  return state;
}

function human(state: GameState): PlayerState { return state.players[0]; }
function battle(state: GameState): BattleSummary { assert.ok(state.lastBattle); return state.lastBattle; }
function owned(state: GameState, instanceId: string): BoardMinionInstance {
  const found = human(state).board.find((card) => card.instanceId === instanceId);
  assert.ok(found, instanceId); return found;
}
function restored(state: GameState): GameState {
  const next = normalizePersistedGameState(JSON.parse(JSON.stringify(state)));
  assert.ok(next); return next as GameState;
}
function coin(instanceId: string): TavernSpellInstance {
  const definition = getTavernSpellDefinition("tavern-spell-tavern-coin");
  return { kind: "tavernSpell", definitionId: definition.id, instanceId, cardId: definition.cardId,
    name: definition.name, tier: definition.tier, cost: definition.cost, description: definition.description,
    spellFamily: "tavern", target: definition.target };
}
function creationSnapshot(card: MinionInstance) {
  return {
    definitionId: card.definitionId, cardId: card.cardId, attack: card.attack, health: card.health,
    golden: card.golden, taunt: card.taunt, reborn: card.reborn, divineShield: card.divineShield,
    windfury: card.windfury, poolCopies: card.poolCopies,
    components: card.attachments.map((part) => [part.definitionId, part.golden, part.attackGranted, part.healthGranted]),
  };
}

for (const full of [false, true]) {
  test(`Timewarp Jelly counts a granted Reborn only when its summon succeeds (${full ? "full board" : "one spare slot"})`, () => {
    let state = setup();
    const jelly = minion("BG34_Giant_024", "jelly", { attack: 0, health: 1_000_000 });
    human(state).board = [minion("BG34_Giant_332", "embalmer", { attack: 0, health: 1_000_000 }), jelly];
    human(state).hand = [minion("harvest-golem", "golem", { attack: 0, health: 1, taunt: true })];
    state = gameReducer(state, { type: "PLAY_MINION", handIndex: 0 });
    assert.equal(owned(state, "golem").reborn, true, "Embalmer grants the real summon its Reborn");
    human(state).board.push(...Array.from({ length: full ? 4 : 3 }, (_, index) => wall(`filler-${index}`)));
    state = gameReducer(restored(state), { type: "END_TURN" });
    const reborns = battle(state).events.filter((event) => event.type === "summon" && event.summonReason === "reborn");
    assert.equal(reborns.length, full ? 0 : 1, "the Golem Deathrattle uses its free slot before Reborn");
    assert.deepEqual([owned(state, "jelly").attack, owned(state, "jelly").health], [full ? 0 : 2, jelly.health + (full ? 0 : 2)]);
  });
}

for (const golden of [false, true]) {
  test(`Timewarp Goldrinn carries its Beast bonus through hand, purchase, generation and reload (${golden ? "golden" : "normal"})`, () => {
    let state = setup();
    const amount = golden ? 8 : 4;
    const beast = minion("tabbycat-token", "owned-beast", { attack: 0, health: 1_000_000 });
    const unowned = minion("cave-hydra", "shop-beast");
    human(state).board = [minion("BG34_Giant_362", "goldrinn", { golden, attack: 0, health: 1, taunt: true }), beast];
    human(state).hand = [minion("alleycat", "hand-beast"), minion("harvest-golem", "hand-mech")];
    human(state).shop = [unowned]; human(state).frozen = true;
    state = gameReducer(state, { type: "END_TURN" });
    assert.deepEqual([owned(state, "owned-beast").attack, owned(state, "owned-beast").health], [amount, beast.health + amount]);
    assert.deepEqual(human(state).hand.map((card) => card.kind === "minion" ? [card.attack, card.health] : null), [[1 + amount, 1 + amount], [2, 3]]);
    assert.deepEqual(human(state).shop[0], unowned, "unowned shop minions do not receive the persistent bonus");
    state = gameReducer(restored(state), { type: "CONTINUE" });
    human(state).gold = 10;
    state = gameReducer(state, { type: "BUY_MINION", shopIndex: 0 });
    const purchased = human(state).hand.find((card) => card.instanceId === "shop-beast");
    assert.ok(purchased?.kind === "minion");
    assert.deepEqual([purchased.attack, purchased.health], [unowned.attack + amount, unowned.health + amount]);
    state = gameReducer(state, { type: "PLAY_HAND_CARD", cardInstanceId: "hand-beast" });
    const generated = human(state).board.find((card) => card.definitionId === "tabbycat-token" && card.instanceId !== "owned-beast");
    assert.ok(generated);
    assert.deepEqual([generated.attack, generated.health, generated.poolCopies], [1 + amount, 1 + amount, 0]);
  });
}

test("active golden Hawkstrider and Titus produce four observed Deathrattles without killing their source", () => {
  const state = setup();
  state.players[1].board = [wall("enemy")];
  human(state).board = [
    minion("BG34_Giant_370", "hawk", { golden: true, attack: 0, health: 1_000_000 }),
    minion("BG34_Giant_609", "observer", { attack: 0, health: 1_000_000 }),
    minion("BG34_Giant_306", "jazzer", { attack: 0, health: 1_000_000 }),
    minion("BG25_354", "titus", { attack: 0, health: 1_000_000 }),
  ];
  const next = gameReducer(state, { type: "END_TURN" });
  assert.equal(human(next).deathrattlesTriggered, 4);
  assert.equal(human(next).bloodGemHealth, 9);
  assert.equal(battle(next).events.filter((event) => event.type === "death").length, 0);
  for (const card of human(state).board) assert.deepEqual([owned(restored(next), card.instanceId).attack, owned(next, card.instanceId).health], [12, card.health + 8]);
});

for (const golden of [false, true]) {
  test(`Sneed preserves two same-source Frog stacks when copying them (${golden ? "golden" : "normal"})`, () => {
    const state = setup();
    human(state).board = [
      minion("tabbycat-token", "receiver", { attack: 0, health: 1_000_000 }),
      minion("BG34_Giant_370", "hawk", { attack: 0, health: 1_000_000 }),
      minion("BG25_354", "titus", { attack: 0, health: 1_000_000 }),
      minion("BG34_Giant_031", "frog", { attack: 0, health: 1 }),
      minion("BG34_Giant_599", "sneed", { golden, attack: 0, health: 1, taunt: true }),
    ];
    state.players[1].board = [minion("cave-hydra", "enemy", { attack: 1_000, health: 1_000_000 })];
    const next = gameReducer(state, { type: "END_TURN" });
    const expectedCopies = golden ? 8 : 4;
    const copied = battle(next).events.filter((event) => event.type === "buff" && event.actorInstanceId === "sneed" && event.attackDelta === 1);
    assert.equal(copied.length, expectedCopies, "two learned copies, golden multiplier, and Titus all remain multiplicative");
    const sameSourceStacks = battle(next).finalBoards[human(next).id].flatMap((card) => card.learnedDeathrattles ?? [])
      .filter((source) => source.sourceInstanceId === "frog").reduce((sum, source) => sum + (source.count ?? 1), 0);
    assert.equal(sameSourceStacks, 4 + expectedCopies, "aggregate every actual Beast target; the Frog's Reborn is a different source");
    assert.ok(human(next).board.every((card) => (card.learnedDeathrattles?.length ?? 0) === 0), "inherited combat Deathrattles expire");
  });
}

test("golden Sneed ignores an earlier golden Sneed's already copied Deathrattles", () => {
  const state = setup();
  human(state).board = [
    minion("BG34_Giant_599", "other-sneed", { golden: true, attack: 0, health: 1_000_000 }),
    minion("BG34_Giant_306", "jazzer", { attack: 0, health: 1_000_000 }),
    minion("BG34_Giant_034", "hag", { attack: 0, health: 1_000_000 }),
    minion("BG34_Giant_599", "sneed", { golden: true, attack: 0, health: 1, taunt: true }),
  ];
  const next = gameReducer(state, { type: "END_TURN" });
  assert.equal(human(next).bloodGemHealth, 5, "copy Jazzer twice, rather than copying the other Sneed's two Jazzer stacks twice");
  assert.equal(human(next).tavernSpellAttackBonus, 4, "Hag remains the second distinct leftmost Deathrattle");
});

test("golden Festergut still gets both creations when an active Deathrattle has no board space", () => {
  const state = setup(); state.players[1].board = [wall("enemy")];
  human(state).board = [minion("BG34_Giant_370", "hawk", { attack: 0, health: 1_000_000 }),
    minion("BG34_Giant_590", "festergut", { golden: true, attack: 0, health: 1_000_000 }),
    ...Array.from({ length: 5 }, (_, index) => wall(`filler-${index}`))];
  const pool = structuredClone(state.pool);
  const next = gameReducer(state, { type: "END_TURN" });
  assert.equal(battle(next).events.filter((event) => event.type === "summon" && event.actorInstanceId === "festergut").length, 0);
  assert.equal(human(next).hand.length, 2);
  assert.ok(human(next).hand.every((card) => card.kind === "minion" && card.attachments.length === 2 && card.poolCopies === 0));
  assert.deepEqual(next.pool, pool);
});

test("Festergut gives and summons one identical creation snapshot with separate generated ownership", () => {
  const state = setup(); state.players[1].board = [wall("enemy")];
  human(state).board = [minion("BG34_Giant_370", "hawk", { attack: 0, health: 1_000_000 }), minion("BG34_Giant_590", "festergut", { attack: 0, health: 1_000_000 })];
  const pool = structuredClone(state.pool);
  const next = gameReducer(state, { type: "END_TURN" });
  const summons = battle(next).events.filter((event) => event.type === "summon" && event.actorInstanceId === "festergut");
  assert.equal(summons.length, 1);
  const card = human(next).hand[0]; assert.ok(card?.kind === "minion");
  const summoned = summons[0].minion; assert.ok(summoned);
  assert.deepEqual(creationSnapshot(summoned), creationSnapshot(card));
  assert.notEqual(summoned.instanceId, card.instanceId);
  assert.equal(card.poolCopies, 0); assert.deepEqual(next.pool, pool);
});

test("Forager's full hand burns its reward while still summoning the exact opponent clone without pool copies", () => {
  const state = setup();
  human(state).board = [minion("BG34_Giant_619", "forager", { attack: 0, health: 1, taunt: true })];
  human(state).hand = Array.from({ length: 10 }, (_, index) => coin(`full-${index}`));
  const donor = minion("cave-hydra", "actual-opponent", { attack: 77, health: 91, poolCopies: 1 });
  state.players[1].board = [donor];
  const pool = structuredClone(state.pool);
  const next = gameReducer(state, { type: "END_TURN" });
  const summons = battle(next).events.filter((event) => event.type === "summon" && event.actorInstanceId === "forager");
  assert.equal(summons.length, 1); const clone = summons[0].minion; assert.ok(clone);
  assert.deepEqual([clone.definitionId, clone.attack, clone.health, clone.cleave, clone.poolCopies], [donor.definitionId, 77, 91, true, 0]);
  assert.equal(human(next).hand.length, 10);
  assert.equal(battle(next).events.find((event) => event.type === "cardGain" && event.actorInstanceId === "forager")?.cardGainResult, "handFull");
  assert.deepEqual(next.pool, pool);
});

test("ghost Timewarp active Deathrattles and damage observers cannot write any player's ledgers or hand", () => {
  const state = setup();
  for (const [index, player] of state.players.entries()) {
    player.alive = index < 3; player.health = index < 3 ? 10_000 : 0;
    player.board = index < 3 ? [wall(`living-${index}`, { attack: 1_000 })] : [];
  }
  const ghost = state.players[3]; ghost.eliminatedRound = 0;
  ghost.board = [
    minion("BG34_Giant_370", "ghost-hawk", { attack: 0, health: 1_000_000 }),
    minion("BG34_Giant_590", "ghost-festergut", { attack: 0, health: 1_000_000 }),
    minion("BG34_Giant_619", "ghost-forager", { attack: 0, health: 1_000_000 }),
    minion("BG34_Giant_362", "ghost-goldrinn", { attack: 0, health: 1_000_000 }),
    minion("BG34_Giant_609", "ghost-observer", { attack: 0, health: 1_000_000 }),
    minion("BG34_Giant_069", "ghost-piper", { attack: 0, health: 1_000_000 }),
    minion("BG34_Giant_332", "ghost-embalmer", { attack: 0, health: 1_000_000 }),
  ];
  assert.equal(getScheduledPairings(state).find((pair) => pair.isGhost)?.playerBId, ghost.id);
  const ledgers = (player: PlayerState) => ({ hand: player.hand, deathrattles: player.deathrattlesTriggered,
    gems: [player.bloodGemAttack, player.bloodGemHealth], beasts: [player.beastArmyAttackBonus, player.beastArmyHealthBonus],
    undead: [player.undeadArmyAttackBonus, player.undeadArmyHealthBonus],
    counters: player.board.map((card) => [card.instanceId, card.effectCounters]) });
  const before = structuredClone(state.players.map(ledgers));
  const ghostBoard = structuredClone(ghost.board); const pool = structuredClone(state.pool);
  const next = gameReducer(state, { type: "END_TURN" });
  const ghostBattle = next.lastRoundBattles.find((summary) => summary.isGhost && summary.playerBId === ghost.id);
  assert.ok(ghostBattle?.events.some((event) => event.type === "buff" && event.actorInstanceId === "ghost-observer"), "the ghost's active Deathrattles really triggered its observer");
  assert.deepEqual(next.players.map(ledgers), before);
  assert.deepEqual(next.players[3].board, ghostBoard);
  assert.deepEqual(next.pool, pool);
});
for (const version of [S15_V73_ROSTER_VERSION, S15_V77_ROSTER_VERSION, S15_V78_ROSTER_VERSION, S15_V79_ROSTER_VERSION, S15_V80_ROSTER_VERSION, S15_V81_ROSTER_VERSION, S15_V82_ROSTER_VERSION, S15_V83_ROSTER_VERSION, S15_V84_ROSTER_VERSION] as const) {
for (const golden of [false, true]) {
  test(`${version} Goldrinn carries its Beast bonus through hand, purchase, generation and reload (${golden ? "golden" : "normal"})`, () => {
    let state = setup(0x34e0,version);
    const amount = golden ? 12 : 6;
    const beast = minion("tabbycat-token", "owned-beast", { attack: 0, health: 1_000_000 });
    const unowned = minion("cave-hydra", "shop-beast");
    human(state).board = [minion(S15_GOLDRINN_ID, "goldrinn", { golden, attack: 0, health: 1, taunt: true }), beast];
    human(state).hand = [minion("alleycat", "hand-beast"), minion("harvest-golem", "hand-mech")];
    human(state).shop = [unowned]; human(state).frozen = true;
    state = gameReducer(state, { type: "END_TURN" });
    assert.deepEqual([owned(state, "owned-beast").attack, owned(state, "owned-beast").health], [amount, beast.health + amount]);
    assert.deepEqual(human(state).hand.map((card) => card.kind === "minion" ? [card.attack, card.health] : null), [[1 + amount, 1 + amount], [2, 3]]);
    assert.deepEqual(human(state).shop[0], unowned, "unowned shop minions do not receive the persistent bonus");
    state = gameReducer(restored(state), { type: "CONTINUE" });
    human(state).gold = 10;
    state = gameReducer(state, { type: "BUY_MINION", shopIndex: 0 });
    const purchased = human(state).hand.find((card) => card.instanceId === "shop-beast");
    assert.ok(purchased?.kind === "minion");
    assert.deepEqual([purchased.attack, purchased.health], [unowned.attack + amount, unowned.health + amount]);
    state = gameReducer(state, { type: "PLAY_HAND_CARD", cardInstanceId: "hand-beast" });
    const generated = human(state).board.find((card) => card.definitionId === "tabbycat-token" && card.instanceId !== "owned-beast");
    assert.ok(generated);
    assert.deepEqual([generated.attack, generated.health, generated.poolCopies], [1 + amount, 1 + amount, 0]);
  });
}


test(`${version} Goldrinn grants one army bonus to future combat summons and one to a real triple after reload`,()=>{
  let state=setup(0x34e0,version);
  human(state).board=[minion(S15_GOLDRINN_ID,"goldrinn-v73",{attack:1,health:1,taunt:true}),minion("BG32_204","summon-after",{attack:1,health:1}),wall("durable",{attack:10,health:100_000})];
  state.players[1].board=[wall("enemy",{attack:1000,health:50})];
  state=gameReducer(state,{type:"END_TURN"});
  const battleLog=battle(state);
  const gain=battleLog.events.find(e=>e.type==="buff"&&e.actorInstanceId==="goldrinn-v73"&&e.targetInstanceId==="summon-after");
  const summon=battleLog.events.find(e=>e.type==="summon"&&e.actorInstanceId==="summon-after"&&e.minion?.definitionId==="live-beetle-token");
  assert.ok(gain&&summon&&summon.minion);assert.ok(gain.index<summon.index);
  const base=getMinionDefinition("live-beetle-token");
  assert.deepEqual([summon.minion.attack,summon.minion.health],[base.attack+6+2,base.health+6+2]);
  assert.equal(human(state).beetleAttackBonus,2);
  assert.equal(human(state).beastArmyAttackBonus,6);
  state=gameReducer(restored(state),{type:"CONTINUE"});
  const player=human(state);player.board=[];player.hand=[];player.shop=[];
  player.gold=30;player.tavernTier=6;player.heroPowerId=null;player.trinketIds=[];
  state.activeTribes=["beast"];for(const id of Object.keys(state.pool))state.pool[id]=0;
  state.pool["BG32_204"]=3;
  state=gameReducer(state,{type:"REFRESH_SHOP"});
  assert.equal(human(state).shop.length,3);
  for(let i=0;i<3;i++)state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
  const card=human(state).hand.find(c=>c.definitionId==="BG32_204");
  assert.ok(card?.kind==="minion"&&card.golden);
  const d=getMinionDefinition(card.definitionId);
  assert.deepEqual([card.attack,card.health],[d.attack*2+6,d.health*2+6]);
  const restoredCard=restored(state).players[0].hand.find(c=>c.definitionId==="BG32_204");
  assert.ok(restoredCard?.kind==="minion");assert.deepEqual([restoredCard.attack,restoredCard.health,restoredCard.golden,restoredCard.poolCopies],[card.attack,card.health,true,3]);
});
test(`${version} ghost Goldrinn active Deathrattles and damage observers cannot write any player's ledgers or hand`, () => {
  const state = setup(0x34e0,version);
  for (const [index, player] of state.players.entries()) {
    player.alive = index < 3; player.health = index < 3 ? 10_000 : 0;
    player.board = index < 3 ? [wall(`living-${index}`, { attack: 1_000 })] : [];
  }
  const ghost = state.players[3]; ghost.eliminatedRound = 0;
  ghost.board = [
    minion("BG34_Giant_370", "ghost-hawk", { attack: 0, health: 1_000_000 }),
    minion("BG34_Giant_590", "ghost-festergut", { attack: 0, health: 1_000_000 }),
    minion("BG34_Giant_619", "ghost-forager", { attack: 0, health: 1_000_000 }),
    minion(S15_GOLDRINN_ID, "ghost-goldrinn", { attack: 0, health: 1_000_000 }),
    minion("BG34_Giant_609", "ghost-observer", { attack: 0, health: 1_000_000 }),
    minion("BG34_Giant_069", "ghost-piper", { attack: 0, health: 1_000_000 }),
    minion("tabbycat-token", "ghost-beast", { attack: 0, health: 1_000_000 }),
  ];
  assert.equal(getScheduledPairings(state).find((pair) => pair.isGhost)?.playerBId, ghost.id);
  const ledgers = (player: PlayerState) => ({ hand: player.hand, deathrattles: player.deathrattlesTriggered,
    gems: [player.bloodGemAttack, player.bloodGemHealth], beasts: [player.beastArmyAttackBonus, player.beastArmyHealthBonus],
    undead: [player.undeadArmyAttackBonus, player.undeadArmyHealthBonus],
    counters: player.board.map((card) => [card.instanceId, card.effectCounters]) });
  const before = structuredClone(state.players.map(ledgers));
  const ghostBoard = structuredClone(ghost.board); const pool = structuredClone(state.pool);
  const next = gameReducer(state, { type: "END_TURN" });
  const ghostBattle = next.lastRoundBattles.find((summary) => summary.isGhost && summary.playerBId === ghost.id);
  assert.ok(ghostBattle?.events.some((event) => event.type === "buff" && event.actorInstanceId === "ghost-observer"), "the ghost's active Deathrattles really triggered its observer");
  assert.ok(ghostBattle?.events.some(e=>e.type==="buff"&&e.actorInstanceId==="ghost-goldrinn"&&e.attackDelta===6&&e.retained===false));
  assert.deepEqual(next.players.map(ledgers), before);
  assert.deepEqual(next.players[3].board, ghostBoard);
  assert.deepEqual(next.pool, pool);
});
}

test("v78 Mantid Queen counts distinct physical types, not duplicated types or neutral, and keywords are combat-only",()=>{
  for(const golden of [false,true])for(const full of [false,true]){
    const state=setup(0x7812,S15_V78_ROSTER_VERSION);
    const queen=minion("s15-BG22_402","queen",{golden});
    if(full)Object.assign(queen,{divineShield:true,reborn:true,resilient:true,taunt:true,windfury:true});
    human(state).board=[queen,
      minion("tabbycat-token","beast-1",{attack:0,health:10000}),
      minion("tabbycat-token","beast-2",{attack:0,health:10000}),
      minion("harvest-golem","mech",{attack:0,health:10000}),
      // One physical dual-type or All-type body cannot represent several at once.
      minion("BG32_204","dual",{tribe:"beast",tribes:["beast","dragon"],attack:0,health:10000}),
      minion("annihilan-battlemaster","neutral",{tribe:"neutral",tribes:[],attack:0,health:10000}),
    ];
    const before=structuredClone(queen);
    const next=gameReducer(state,{type:"END_TURN"});
    const buffs=battle(next).events.filter(e=>e.type==="buff"&&e.actorInstanceId==="queen"&&e.targetInstanceId==="queen");
    assert.equal(buffs.length,golden?6:3);
    assert.ok(buffs.every(e=>e.attackDelta===5&&e.healthDelta===5&&e.retained===false));
    const final=buffs.at(-1)!.minion!;
    assert.deepEqual([final.attack,final.health],[before.attack+buffs.length*5,before.health+buffs.length*5]);
    const keywords=["divineShield","reborn","resilient","taunt","venomous","windfury"] as const;
    assert.equal(keywords.filter(k=>final[k]).length,full?6:golden?6:4);
    const saved=owned(next,"queen");
    assert.deepEqual([saved.attack,saved.health,...keywords.map(k=>!!saved[k])],[before.attack,before.health,...keywords.map(k=>!!before[k])]);
  }
});
test("v78 Mantid Queen without any represented type does not gain stats or keywords",()=>{
  const state=setup(0x7813,S15_V78_ROSTER_VERSION);
  human(state).board=[minion("s15-BG22_402","queen"),minion("annihilan-battlemaster","neutral",{tribe:"neutral",tribes:[]})];
  const next=gameReducer(state,{type:"END_TURN"});
  assert.ok(battle(next).events.some(e=>e.type==="startOfCombat"&&e.actorInstanceId==="queen"));
  assert.ok(!battle(next).events.some(e=>e.type==="buff"&&e.actorInstanceId==="queen"));
});

test("v78 golden Captain responds twice to a real combat Tavern spell only for friendly Pirates",()=>{
  const state=setup(0x7814,S15_V78_ROSTER_VERSION);
  const captain=minion("s15-BG33_826","captain",{golden:true,attack:1,health:100000});
  const ringCaster=minion("BG34_921","caster",{attack:1,health:100000});
  human(state).board=[captain,ringCaster];
  state.players[1].board=[wall("enemy",{attack:1000,health:1})];
  const next=gameReducer(state,{type:"END_TURN"});
  const events=battle(next).events;
  assert.ok(events.some(e=>e.type==="tavernSpellCast"&&e.actorInstanceId==="caster"));
  const buffs=events.filter(e=>e.type==="buff"&&e.actorInstanceId==="captain"&&e.attackDelta===3&&e.healthDelta===2);
  assert.equal(buffs.length,2);assert.ok(buffs.every(e=>e.targetInstanceId==="captain"&&e.retained===false));
  assert.deepEqual([owned(next,"captain").attack,owned(next,"captain").health],[captain.attack,captain.health]);
});

test("v79 Hackerfin's actual combat Battlecry repeats on distinct living keyword kinds, not dead or neutral-zone cards",()=>{
  const state=setup(0x7911,S15_V79_ROSTER_VERSION);
  const hacker=minion("s15-BG31_148","hacker",{golden:true,attack:1,health:100000,venomous:true});
  const rylak=minion("BG26_801","rylak",{attack:1,health:1,taunt:true});
  const ally=minion("harvest-golem","ally",{attack:1,health:100000,windfury:true,venomous:true});
  human(state).board=[rylak,hacker,ally];
  state.players[1].board=[wall("enemy",{attack:1000,health:20,alwaysAttacksLowestAttack:true})];
  const next=gameReducer(state,{type:"END_TURN"});
  const buffs=battle(next).events.filter(e=>e.type==="buff"&&e.actorInstanceId==="hacker"&&e.targetInstanceId==="ally");
  // Venomous and Windfury are two distinct keywords; Rylak is already dead.
  assert.equal(buffs.length,3);
  assert.ok(buffs.every(e=>e.attackDelta===6&&e.healthDelta===4&&e.retained===false));
  assert.deepEqual([owned(next,"ally").attack,owned(next,"ally").health],[ally.attack,ally.health]);
});

test("v80 Bonker Windfury plays temporary upgraded gems on other friendly units in each real attack",()=>{
  for(const golden of [false,true]){
    const state=setup(0x8011,S15_V80_ROSTER_VERSION);
    const source=minion("s15-BG20_104","bonker",{golden,attack:2,health:40});
    const nonQuilboar=minion("harvest-golem","ally",{attack:0,health:10000});
    const second=minion("s15-BG33_886","camp",{attack:0,health:10000});
    human(state).board=[source,nonQuilboar,second];human(state).bloodGemAttack=2;human(state).bloodGemHealth=3;
    state.players[1].board=[wall("enemy",{attack:0,health:3})];
    const next=gameReducer(state,{type:"END_TURN"}),events=battle(next).events;
    const buffs=events.filter(e=>e.type==="buff"&&e.actorInstanceId==="bonker");
    assert.equal(buffs.length,2*2*(golden?2:1));
    assert.ok(buffs.every(e=>e.targetInstanceId==="ally"||e.targetInstanceId==="camp"));
    assert.ok(buffs.every(e=>e.attackDelta===2&&e.healthDelta===3&&e.retained===false));
    for(const c of [source,nonQuilboar,second])assert.deepEqual([owned(next,c.instanceId).attack,owned(next,c.instanceId).health,owned(next,c.instanceId).bloodGemAttack],[c.attack,c.health,0]);
  }
});

test("v80 Camper and Razorfen use temporary versus permanent actual normal/golden self Gem pulses",()=>{
  for(const golden of [false,true])for(const permanent of [false,true]){
    const state=setup(0x8012,S15_V80_ROSTER_VERSION);
    const source=minion(permanent?"s15-BG33_883":"s15-BG33_886","gem-rally",{golden,attack:1,health:40});
    human(state).board=[source,wall("filler",{attack:0,health:100000})];
    human(state).bloodGemAttack=2;human(state).bloodGemHealth=3;
    state.players[1].board=[wall("enemy",{attack:0,health:1})];
    const next=gameReducer(state,{type:"END_TURN"});
    const gems=battle(next).events.filter(e=>e.type==="buff"&&e.actorInstanceId==="gem-rally");
    const count=(permanent?4:1)*(golden?2:1);
    assert.equal(gems.length,count);assert.ok(gems.every(e=>e.targetInstanceId==="gem-rally"&&e.attackDelta===2&&e.healthDelta===3&&e.retained===permanent));
    const saved=owned(restored(next),"gem-rally");
    assert.deepEqual([saved.attack,saved.health,saved.bloodGemAttack,saved.bloodGemHealth],
      [source.attack+(permanent?count*2:0),source.health+(permanent?count*3:0),permanent?count*2:0,permanent?count*3:0]);
  }
});

test("v80 ghost Razorfen can fire permanent Gem Rally in combat but cannot write its former owner's board",()=>{
  const state=setup(0x8013,S15_V80_ROSTER_VERSION);
  for(const [i,p] of state.players.entries()){
    p.alive=i<3;p.health=i<3?10000:0;p.board=i<3?[wall(`alive-${i}`,{attack:0,health:1})]:[];
  }
  const ghost=state.players[3];ghost.eliminatedRound=0;ghost.bloodGemAttack=2;ghost.bloodGemHealth=3;
  ghost.board=[minion("s15-BG33_883","ghost-vine",{attack:1,health:100000}),wall("ghost-filler",{attack:0,health:100000})];
  assert.equal(getScheduledPairings(state).find(p=>p.isGhost)?.playerBId,ghost.id);
  const before=structuredClone(ghost.board);
  const next=gameReducer(state,{type:"END_TURN"});
  const result=next.lastRoundBattles.find(b=>b.isGhost&&b.playerBId===ghost.id);
  const buffs=result?.events.filter(e=>e.type==="buff"&&e.actorInstanceId==="ghost-vine");
  assert.equal(buffs?.length,4);assert.ok(buffs?.every(e=>e.retained===false));
  assert.deepEqual(next.players[3].board,before);
});

test("opening-pressure diagnostic attributes only actual pre-attack unretained own opening stat events",()=>{
  const state=setup(0x8033,S15_V80_ROSTER_VERSION);
  human(state).board=[minion("BG21_014","opening",{tribe:"dragon",tribes:["dragon"],attack:2,health:3}),
    minion("harvest-golem","dragon-target",{tribe:"dragon",tribes:["dragon"],attack:1,health:4}),
    wall("neutral",{tribe:"neutral",tribes:[]})];
  state.players[1].board=[wall("enemy",{attack:1000,health:1})];
  const next=gameReducer(state,{type:"END_TURN"});
  const row=summarizeOpeningBattleSide(battle(next),human(state).id,4);
  assert.deepEqual([row.eligibleSources,row.openedSources,row.events,row.attackGain,row.healthGain],[1,1,2,8,8]);
  // Adversarial mutations of recorded events: retained and unrelated/non-opening events never count.
  const source=battle(next),changed=structuredClone(source);
  const first=changed.events.find(e=>e.type==="buff"&&e.actorInstanceId==="opening")!;
  first.retained=true;
  assert.equal(summarizeOpeningBattleSide(changed,human(state).id,4).statGain,8);
});

test("v81 Runic Arcanist actually casts two or four upgraded Shiny Rings before attacks",()=>{
  for(const golden of [false,true]){
    const state=setup(0x8111,S15_V81_ROSTER_VERSION);
    const source=minion("s15-BG36_245","runic",{golden});
    const ally=wall("ring-ally",{attack:0,health:100});
    human(state).board=[source,ally];
    human(state).tavernSpellAttackBonus=2;human(state).tavernSpellHealthBonus=3;
    state.players[1].board=[wall("enemy",{attack:0,health:1})];
    const next=gameReducer(state,{type:"END_TURN"}),events=battle(next).events;
    const opening=events.slice(0,events.findIndex(e=>e.type==="attack"));
    const casts=opening.filter(e=>e.type==="tavernSpellCast"&&e.actorInstanceId==="runic");
    assert.equal(casts.length,golden?4:2);
    const buffs=opening.filter(e=>e.type==="buff"&&e.actorInstanceId==="runic");
    assert.equal(buffs.length,2*casts.length);
    assert.ok(buffs.every(e=>e.attackDelta===3&&e.healthDelta===4&&e.retained===false));
    for(const c of [source,ally])assert.deepEqual([owned(next,c.instanceId).attack,owned(next,c.instanceId).health],[c.attack,c.health]);
  }
});

test("v81 Boom-in-a-Box deals independent three-damage pulses to both sides, never self or venomous",()=>{
  for(const golden of [false,true]){
    const state=setup(0x8112,S15_V81_ROSTER_VERSION);
    const boom=minion("s15-BG36_620","boom",{golden,venomous:true});
    const ally=wall("boom-ally",{health:20,attack:0});
    const shield=wall("shield",{health:20,attack:0,divineShield:true});
    const enemy=wall("enemy",{health:20,attack:0});
    // A dead initial opening source must not cast a spell after its death.
    const dead=minion("s15-BG36_245","dead-runic",{health:3});
    human(state).board=[boom,ally,shield];state.players[1].board=[enemy,dead];
    const next=gameReducer(state,{type:"END_TURN"}),events=battle(next).events;
    const opening=events.slice(0,events.findIndex(e=>e.type==="attack"));
    const damage=opening.filter(e=>e.type==="damage"&&e.actorInstanceId==="boom");
    assert.equal(damage.filter(e=>e.targetInstanceId==="boom").length,0);
    for(const id of ["boom-ally","enemy"])assert.equal(damage.filter(e=>e.targetInstanceId===id).length,golden?2:1);
    assert.equal(damage.filter(e=>e.targetInstanceId==="shield").length,golden?1:0);
    assert.equal(opening.filter(e=>e.type==="shieldBroken"&&e.targetInstanceId==="shield").length,1);
    assert.ok(damage.every(e=>e.amount===3));
    assert.equal(opening.filter(e=>e.type==="tavernSpellCast"&&e.actorInstanceId==="dead-runic").length,0);
    assert.ok(opening.some(e=>e.type==="death"&&e.targetInstanceId==="dead-runic"||e.type==="death"&&e.actorInstanceId==="dead-runic"));
    assert.equal(owned(next,"boom").health,boom.health);
    assert.equal(owned(next,"boom-ally").health,ally.health);
    assert.equal(owned(next,"shield").divineShield,true);
  }
});

test("v81 golden Boom resolves a real deathrattle summon between separate opening damage pulses",()=>{
  const state=setup(0x8113,S15_V81_ROSTER_VERSION);
  human(state).board=[minion("s15-BG36_620","boom",{golden:true}),wall("ally")];
  state.players[1].board=[minion("harvest-golem","golem",{health:3}),wall("enemy")];
  const next=gameReducer(state,{type:"END_TURN"}),events=battle(next).events;
  const opening=events.slice(0,events.findIndex(e=>e.type==="attack"));
  const death=opening.findIndex(e=>e.type==="death"&&e.actorInstanceId==="golem");
  const summon=opening.findIndex(e=>e.type==="summon"&&e.actorInstanceId==="golem");
  assert.ok(death>=0&&summon>death);
  const generated=opening[summon].minion!.instanceId;
  assert.ok(opening.slice(summon+1).some(e=>e.type==="damage"&&e.actorInstanceId==="boom"&&e.targetInstanceId===generated&&e.amount===3));
});

test("v82 Murk-Eye retriggers actual neighboring Battlecries with separate golden, Brann and Drakkari pulses",()=>{
  for(const golden of [false,true])for(const multipliers of [false,true]){
    const state=setup(0x8211,S15_V82_ROSTER_VERSION);
    state.activeTribes=["murloc","quilboar","elemental","dragon","beast"];
    const source=minion("s15-BG22_403","murk",{golden});
    const right=minion("BG20_100","gems");
    const left=minion("BGS_116","refresh");
    human(state).board=[minion("BGS_116","outside"),left,source,right];
    if(multipliers)human(state).board.push(minion("BG_LOE_077","brann"),minion("BG26_ICC_901","drakkari"));
    human(state).freeRefreshes=0;
    state.players[1].board=[wall("enemy",{attack:0,health:1})];
    const next=gameReducer(state,{type:"END_TURN"});
    const perTarget=(golden?2:1)*(multipliers?4:1);
    assert.equal(human(next).freeRefreshes,2*perTarget);
    assert.equal(human(next).hand.filter(c=>c.kind==="bloodGem").length,Math.min(10,2*perTarget));
    assert.equal(human(next).battlecriesTriggered,2*perTarget);
  }
});

test("v82 edge Murk-Eye triggers one physical neighbor, and no missing neighbor or non-Battlecry",()=>{
  const state=setup(0x8212,S15_V82_ROSTER_VERSION);
  human(state).board=[minion("s15-BG22_403","murk"),minion("BGS_116","refresh"),minion("BGS_116","outside")];
  human(state).freeRefreshes=0;
  const next=gameReducer(state,{type:"END_TURN"});
  assert.equal(human(next).freeRefreshes,2);
  assert.equal(human(next).battlecriesTriggered,1);
});

test("v83 Interpreter buffs the actual played Mech or host once, with normal/golden values",()=>{
  for(const golden of [false,true]){
    let state=setup(0x8311,S15_V83_ROSTER_VERSION);
    const source=minion("s15-BG31_177","interpreter",{golden});
    const played=minion("BG29_611","new-mech");
    const other=minion("BG20_100","boar");
    human(state).board=[source];
    human(state).hand=[played,other];
    state=gameReducer(state,{type:"PLAY_MINION",handIndex:0});
    const scale=golden?2:1;
    assert.deepEqual([owned(state,"new-mech").attack,owned(state,"new-mech").health],[played.attack+3*scale,played.health+scale]);
    assert.deepEqual([owned(state,"interpreter").attack,owned(state,"interpreter").health],[source.attack,source.health]);
    state=gameReducer(state,{type:"PLAY_MINION",handIndex:0});
    assert.deepEqual([owned(state,"boar").attack,owned(state,"boar").health],[other.attack,other.health]);
    const magnetic=minion("BG26_146","magnetic-part");
    human(state).hand=[magnetic];
    state=gameReducer(state,{type:"MAGNETIZE_MINION",cardInstanceId:magnetic.instanceId,targetInstanceId:"new-mech"});
    assert.deepEqual([owned(state,"new-mech").attack,owned(state,"new-mech").health],
      [played.attack+magnetic.attack+6*scale,played.health+magnetic.health+2*scale]);
    assert.equal(owned(restored(state),"new-mech").attachments.length,1);
    human(state).hand=[minion("BG26_146","self-magnetic")];
    state=gameReducer(state,{type:"MAGNETIZE_MINION",cardInstanceId:"self-magnetic",targetInstanceId:"interpreter"});
    assert.deepEqual([owned(state,"interpreter").attack,owned(state,"interpreter").health],[source.attack+magnetic.attack+3*scale,source.health+magnetic.health+scale]);
  }
});

test("v83 a first Interpreter does not buff itself on play; Elemental-only host is not a Magnetized Mech",()=>{
  let state=setup(0x8312,S15_V83_ROSTER_VERSION);
  const source=minion("s15-BG31_177","interpreter"),host=minion("BGS_119","elemental");
  human(state).board=[host];human(state).hand=[source];
  state=gameReducer(state,{type:"PLAY_MINION",handIndex:0});
  assert.deepEqual([owned(state,"interpreter").attack,owned(state,"interpreter").health],[3,1]);
  const attachment=minion("BG31_859","dual");
  human(state).hand=[attachment];
  state=gameReducer(state,{type:"MAGNETIZE_MINION",cardInstanceId:"dual",targetInstanceId:"elemental"});
  assert.deepEqual([owned(state,"elemental").attack,owned(state,"elemental").health],
    [host.attack+attachment.attack,host.health+attachment.health]);
});

test("v83 Defense Mechanism shields distinct allies before the same real incoming cleave, no self or writeback",()=>{
  for(const golden of [false,true]){
    const state=setup(0x8313,S15_V83_ROSTER_VERSION);
    const source=minion("s15-BG37_182","defense",{golden});
    human(state).board=[wall("left"),source,wall("right")];
    state.players[1].board=[wall("cleave",{attack:100,health:10000,cleave:true}),
      wall("filler-1"),wall("filler-2"),wall("filler-3")];
    const next=gameReducer(state,{type:"END_TURN"}),events=battle(next).events;
    const hit=events.findIndex(e=>e.type==="attack"&&e.targetInstanceId==="defense");
    assert.ok(hit>=0);
    const damage=events.findIndex((e,i)=>i>hit&&e.type==="damage"&&e.targetInstanceId==="defense");
    assert.ok(damage>hit);
    const shields=events.slice(hit,damage).filter(e=>e.type==="buff"&&e.actorInstanceId==="defense");
    assert.equal(shields.length,golden?2:1);
    assert.equal(new Set(shields.map(e=>e.targetInstanceId)).size,shields.length);
    assert.ok(shields.every(e=>["left","right"].includes(e.targetInstanceId!)&&e.minion?.divineShield===true&&e.retained===false));
    assert.equal(events.filter(e=>e.type==="shieldBroken"&&["left","right"].includes(e.targetInstanceId!)).length,golden?2:1);
    assert.equal(owned(next,"left").divineShield,false);assert.equal(owned(next,"right").divineShield,false);
  }
});

test("v83 a Beatboxer copy is not a second physical Magnetization for Interpreter",()=>{
  let state=setup(0x8314,S15_V83_ROSTER_VERSION);
  const source=minion("s15-BG31_177","interpreter");
  const host=minion("BG29_611","host"),copy=minion("BG26_149","beatboxer");
  const part=minion("BG26_146","part");
  human(state).board=[source,host,copy];human(state).hand=[part];
  state=gameReducer(state,{type:"MAGNETIZE_MINION",cardInstanceId:"part",targetInstanceId:"host"});
  assert.deepEqual([owned(state,"host").attack,owned(state,"host").health],[host.attack+part.attack+3,host.health+part.health+1]);
  assert.deepEqual([owned(state,"beatboxer").attack,owned(state,"beatboxer").health],[copy.attack+part.attack,copy.health+part.health]);
  assert.equal(owned(state,"beatboxer").attachments.length,1);
});

test("v83 Defense Mechanism can shield a different eligible ally on each real Windfury attack",()=>{
  const state=setup(0x8315,S15_V83_ROSTER_VERSION);
  human(state).board=[wall("left"),minion("s15-BG37_182","defense",{health:100,attack:0}),wall("right")];
  state.players[1].board=[wall("windfury",{attack:1,health:100,windfury:true}),wall("f1"),wall("f2"),wall("f3")];
  const next=gameReducer(state,{type:"END_TURN"}),events=battle(next).events;
  const firstTwo=events.filter(e=>e.type==="attack"&&e.actorInstanceId==="windfury").slice(0,2);
  assert.equal(firstTwo.length,2);assert.ok(firstTwo.every(e=>e.targetInstanceId==="defense"));
  const shields=events.filter(e=>e.type==="buff"&&e.actorInstanceId==="defense");
  assert.equal(shields.length,2);assert.equal(new Set(shields.map(e=>e.targetInstanceId)).size,2);
  assert.ok(shields.every(e=>e.targetInstanceId!=="defense"));
});

test("v84 Blue Whelp improves the actual persistent spell ledger on each Windfury attack",()=>{
  for(const golden of [false,true]){
    const state=setup(0x8411,S15_V84_ROSTER_VERSION);
    human(state).board=[minion("s15-BG33_924","blue",{golden,attack:1,health:40,windfury:true}),wall("ally")];
    human(state).tavernSpellHealthBonus=3;human(state).tavernSpellAttackBonus=5;
    state.players[1].board=[wall("enemy",{attack:0,health:2})];
    const next=gameReducer(state,{type:"END_TURN"});
    const pulses=battle(next).events.filter(e=>e.permanentEffectImprovement&&e.actorInstanceId==="blue");
    assert.equal(pulses.length,2);
    assert.equal(human(restored(next)).tavernSpellHealthBonus,3+2*(golden?2:1));
    assert.equal(human(next).tavernSpellAttackBonus,5);
  }
});

test("v84 Light Generator observes each shield truly broken in the same incoming cleave",()=>{
  for(const golden of [false,true]){
    const state=setup(0x8412,S15_V84_ROSTER_VERSION);
    human(state).board=[wall("left",{divineShield:true}),
      minion("s15-BG37_178","generator",{golden,taunt:true,divineShield:true,health:1000,attack:0}),
      wall("right",{divineShield:true})];
    human(state).tavernSpellAttackBonus=3;human(state).tavernSpellHealthBonus=5;
    state.players[1].board=[wall("cleave",{attack:50,health:10000,cleave:true}),
      wall("f1"),wall("f2"),wall("f3")];
    const next=gameReducer(state,{type:"END_TURN"});
    const events=battle(next).events.filter(e=>e.permanentEffectImprovement&&e.actorInstanceId==="generator");
    assert.equal(events.length,3);
    assert.equal(human(restored(next)).tavernSpellAttackBonus,3+3*2*(golden?2:1));
    assert.equal(human(next).tavernSpellHealthBonus,5);
  }
});

test("v84 Ribbiting Magician improves spells on real Avenge (3), ordinary and golden",()=>{
  for(const golden of [false,true]){
    const state=setup(0x8413,S15_V84_ROSTER_VERSION);
    human(state).board=[...["BG31_815","BG24_009","BG20_100","BG35_801","BG27_002","s15-BG37_238"].map((id,i)=>minion(id,`fragile-${i}`,{attack:1,health:1})),
      minion("s15-BG37_323","magician",{golden,attack:20,health:1000})];
    human(state).tavernSpellAttackBonus=1;human(state).tavernSpellHealthBonus=2;
    state.players[1].board=[wall("enemy",{attack:1000,health:20,alwaysAttacksLowestAttack:true})];
    const next=gameReducer(state,{type:"END_TURN"});
    const events=battle(next).events;
    assert.equal(events.filter(e=>e.type==="avenge"&&e.actorInstanceId==="magician").length,2);
    assert.equal(events.filter(e=>e.permanentEffectImprovement&&e.actorInstanceId==="magician").length,2);
    assert.deepEqual([human(next).tavernSpellAttackBonus,human(next).tavernSpellHealthBonus],
      [1+4*(golden?2:1),2+2*(golden?2:1)]);
  }
});

test("v84 spell growth persists through Continue and a later real Shiny Ring",()=>{
  let state=setup(0x8414,S15_V84_ROSTER_VERSION);
  human(state).board=[minion("s15-BG33_924","blue",{attack:1,health:40}),wall("ally")];
  human(state).tavernSpellHealthBonus=1;
  state.players[1].board=[wall("enemy",{attack:0,health:1})];
  state=restored(gameReducer(state,{type:"END_TURN"}));
  assert.equal(human(state).tavernSpellHealthBonus,2);
  state=gameReducer(state,{type:"CONTINUE"});
  assert.equal(state.phase,"recruit");
  const d=getTavernSpellDefinition("tavern-spell-shiny-ring");
  human(state).hand=[{kind:"tavernSpell",definitionId:d.id,instanceId:"ring",cardId:d.cardId,
    name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target}];
  const before=owned(state,"ally");
  state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:"ring"});
  assert.deepEqual([owned(state,"ally").attack,owned(state,"ally").health],[before.attack+1,before.health+3]);
});

test("v84 a ghost Blue Whelp attacks without changing its spell ledger",()=>{
  const state=setup(0x8415,S15_V84_ROSTER_VERSION);
  for(const [i,p] of state.players.entries()){
    p.alive=i<3;p.health=i<3?10000:0;p.board=i<3?[wall(`alive-${i}`,{attack:0,health:1})]:[];
  }
  const ghost=state.players[3];ghost.eliminatedRound=0;
  ghost.board=[minion("s15-BG33_924","ghost-blue",{attack:1,health:100}),wall("ghost-ally")];
  ghost.tavernSpellAttackBonus=3;ghost.tavernSpellHealthBonus=4;
  assert.equal(getScheduledPairings(state).find(p=>p.isGhost)?.playerBId,ghost.id);
  const next=gameReducer(state,{type:"END_TURN"});
  const report=next.lastRoundBattles.find(b=>b.isGhost&&b.playerBId===ghost.id);
  assert.ok(report?.events.some(e=>e.type==="attack"&&e.actorInstanceId==="ghost-blue"));
  assert.deepEqual([next.players[3].tavernSpellAttackBonus,next.players[3].tavernSpellHealthBonus],[3,4]);
});

test("v85 Azerite grows only the Elemental shop and durable tribe ledger for each real Tavern spell",()=>{
  for(const golden of [false,true]){
    let state=setup(0x8511,S15_V85_ROSTER_VERSION);
    state.activeTribes=["elemental","beast","undead","mech","dragon"];
    const source=minion("s15-BG28_707","azerite",{golden}),elemental=minion("BGS_119","elemental");
    const beast=minion("BG24_009","beast");
    human(state).board=[source];human(state).shop=[elemental,beast];human(state).hand=[coin("coin-1"),coin("coin-2")];
    state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:"coin-1"});
    state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:"coin-2"});
    const amount=6*(golden?2:1);
    assert.deepEqual(human(state).tavernTypeBuffs,[{tribes:["elemental"],attack:amount,health:amount}]);
    assert.deepEqual(human(state).shop.map(c=>[c.attack,c.health]),
      [[elemental.attack+amount,elemental.health+amount],[beast.attack,beast.health]]);
    assert.deepEqual([owned(state,"azerite").attack,owned(state,"azerite").health],[source.attack,source.health]);
    const next=restored(state);
    assert.deepEqual(human(next).tavernTypeBuffs,human(state).tavernTypeBuffs);
  }
});

test("v85 combat Rune Arcanist casts actually grow Azerite's persistent shop, not its warband",()=>{
  for(const golden of [false,true]){
    const state=setup(0x8512,S15_V85_ROSTER_VERSION);
    const source=minion("s15-BG28_707","azerite",{golden,attack:1,health:50});
    human(state).board=[minion("s15-BG36_245","rune",{attack:1,health:50}),source];
    state.players[1].board=[wall("enemy",{attack:0,health:1})];
    const next=gameReducer(state,{type:"END_TURN"});
    const amount=6*(golden?2:1);
    assert.deepEqual(human(next).tavernTypeBuffs,[{tribes:["elemental"],attack:amount,health:amount}]);
  }
});

test("v85 Head Hunter Griffon gains one or two legal shared-pool Beasts per real attack, respecting hand capacity",()=>{
  for(const golden of [false,true]){
    const state=setup(0x8513,S15_V85_ROSTER_VERSION);
    const player=human(state);
    player.tavernTier=4;
    state.pool=Object.fromEntries(Object.keys(state.pool).map(id=>[id,id==="BG26_805"?7:0]));
    player.board=[minion("s15-BG36_204","gryphon",{golden,attack:1,health:40,windfury:true}),wall("ally")];
    // Golden has only two remaining hand slots. Second attack must burn no shared pool card.
    if(golden)player.hand=Array.from({length:8},(_,i)=>coin("existing-"+i));
    state.players[1].board=[wall("enemy",{attack:0,health:2})];
    const next=gameReducer(state,{type:"END_TURN"});
    const report=battle(next);
    assert.equal(report.events.filter(e=>e.type==="attack"&&e.actorInstanceId==="gryphon").length,2);
    const gains=report.events.filter(e=>e.type==="cardGain"&&e.actorInstanceId==="gryphon");
    assert.equal(gains.filter(e=>e.cardGainResult==="added").length,2);
    assert.equal(gains.filter(e=>e.cardGainResult==="handFull").length,golden?2:0);
    assert.equal(next.pool["BG26_805"],7-(2));
    assert.ok(human(next).hand.filter(c=>c.kind==="minion").every(c=>c.definitionId==="BG26_805"));
  }
});

test("v85 ghost Azerite and Griffon do not mutate the eliminated owner's shop ledger or resources",()=>{
  const state=setup(0x8514,S15_V85_ROSTER_VERSION);
  for(const [i,p] of state.players.entries()){
    p.alive=i<3;p.health=i<3?10000:0;p.board=i<3?[wall("alive-"+i,{attack:0,health:10})]:[];
  }
  const ghost=state.players[3];ghost.eliminatedRound=0;
  ghost.board=[minion("s15-BG36_204","ghost-gryphon",{attack:3,health:50}),
    minion("s15-BG36_245","ghost-rune",{attack:0,health:50}),
    minion("s15-BG28_707","ghost-azerite",{attack:0,health:50})];
  ghost.tavernTypeBuffs=[{tribes:["elemental"],attack:2,health:3}];
  assert.equal(getScheduledPairings(state).find(p=>p.isGhost)?.playerBId,ghost.id);
  const next=gameReducer(state,{type:"END_TURN"});
  const report=next.lastRoundBattles.find(b=>b.isGhost&&b.playerBId===ghost.id);
  assert.ok(report?.events.some(e=>e.type==="attack"&&e.actorInstanceId==="ghost-gryphon"));
  assert.deepEqual(next.players[3].tavernTypeBuffs,[{tribes:["elemental"],attack:2,health:3}]);
  assert.deepEqual(next.players[3].hand,[]);
});

test("v86 Freebooter uses actual successful <=2-Gold purchases, not Health or generated cards",()=>{
  for(const golden of [false,true]){
    let state=setup(0x8611,S15_V86_ROSTER_VERSION);
    const source=minion("s15-BG37_033","freebooter",{golden});
    const pirate=minion("scallywag","pirate");
    const beast=minion("BG26_805","beast");
    human(state).board=[source,pirate,beast];human(state).gold=20;
    const assertBuff=(pulses:number)=>{
      const amount=pulses*5*(golden?2:1);
      assert.deepEqual([owned(state,"freebooter").attack,owned(state,"freebooter").health],[source.attack+amount,source.health+amount]);
      assert.deepEqual([owned(state,"pirate").attack,owned(state,"pirate").health],[pirate.attack+amount,pirate.health+amount]);
      assert.deepEqual([owned(state,"beast").attack,owned(state,"beast").health],[beast.attack,beast.health]);
    };
    const cheap=minion("s15-BG37_238","cheap");human(state).shop=[cheap,minion("BG26_805","costly")];
    assert.equal(getMinionPurchaseQuote(state,human(state).id,0)?.cost,2);
    state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});assertBuff(1);
    assert.deepEqual(human(state).hand.filter(c=>c.kind==="minion").map(c=>[c.attack,c.health]),[[cheap.attack,cheap.health]]);
    assert.equal(getMinionPurchaseQuote(state,human(state).id,0)?.cost,3);
    state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});assertBuff(1);
    const spell=(id:string,instanceId:string):TavernSpellInstance=>{
      const d=getTavernSpellDefinition(id);return {kind:"tavernSpell",definitionId:d.id,instanceId,cardId:d.cardId,
        name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target};
    };
    human(state).spellShop=coin("buy-coin");
    const coinQuote=getTavernSpellPurchaseQuote(state,human(state).id);
    assert.ok(coinQuote && coinQuote.cost<=2);
    state=gameReducer(state,{type:"BUY_TAVERN_SPELL"});assertBuff(2);
    state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:"buy-coin"});assertBuff(2);
    human(state).spellShop=spell("tavern-spell-strike-oil","discounted");
    human(state).nextTavernSpellDiscount=3;
    assert.equal(getTavernSpellPurchaseQuote(state,human(state).id)?.cost,0);
    state=gameReducer(state,{type:"BUY_TAVERN_SPELL"});assertBuff(3);
    human(state).spellShop=spell("tavern-spell-hasty-excavation","health-quote");
    assert.equal(getTavernSpellPurchaseQuote(state,human(state).id)?.currency,"health");
    state=gameReducer(state,{type:"BUY_TAVERN_SPELL"});assertBuff(3);
    human(state).gold=0;human(state).spellShop=coin("not-bought");
    const before=structuredClone(state);
    state=gameReducer(state,{type:"BUY_TAVERN_SPELL"});assertBuff(3);
    assert.equal(state.players[0].hand.length,before.players[0].hand.length);
    assertBuff(3);
  }
});

test("v90 purchased Goldrinn's Blessing survives reload and applies exactly once to a combat token and triple",()=>{
  const state0=setup(0x34e0,"battlegrounds-36.0.3-247416-s15-mix-v90");
  let state=state0;
  const d=getTavernSpellDefinition("s15-BG37_320");
  human(state).hand=[{kind:"tavernSpell",definitionId:d.id,cardId:d.cardId,instanceId:"army-spell",name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target}];
  human(state).board=[minion("BG32_204","summon-after",{attack:1,health:1,taunt:true}),wall("durable",{attack:10,health:100_000})];
  state.players[1].board=[wall("enemy",{attack:1000,health:50})];
  state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:"army-spell"});
  assert.equal(human(state).beastArmyAttackBonus,2);
  state=gameReducer(restored(state),{type:"END_TURN"});
  const summon=battle(state).events.find(e=>e.type==="summon"&&e.actorInstanceId==="summon-after"&&e.minion?.definitionId==="live-beetle-token");
  assert.ok(summon?.minion);
  const base=getMinionDefinition("live-beetle-token");
  assert.deepEqual([summon.minion.attack,summon.minion.health],[base.attack+4,base.health+4]);
  assert.equal(human(state).beastArmyAttackBonus,2);
  state=gameReducer(restored(state),{type:"CONTINUE"});
  const player=human(state);player.board=[];player.hand=[];player.shop=[];player.gold=30;player.tavernTier=6;player.heroPowerId=null;player.trinketIds=[];
  state.activeTribes=["beast"];for(const id of Object.keys(state.pool))state.pool[id]=0;
  state.pool["BG32_204"]=3;
  state=gameReducer(state,{type:"REFRESH_SHOP"});
  for(let i=0;i<3;i++)state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
  const triple=human(state).hand.find(c=>c.definitionId==="BG32_204");assert.ok(triple?.kind==="minion"&&triple.golden);
  const definition=getMinionDefinition(triple.definitionId);
  assert.deepEqual([triple.attack,triple.health],[definition.attack*2+2,definition.health*2+2]);
});

test("v101 Bloodsnout observes each actual Rally attack, not extra Rally repetitions, with normal/golden temporary Gems",()=>{
  for(const golden of [false,true]) for(const extra of [false,true]){
    const state=setup(0x57101,"battlegrounds-36.0.3-247416-s15-mix-v101");
    const p=human(state);
    const attacker=minion("s15-BG20_104","rally-attacker",{attack:2,health:40});
    const watcher=minion("s15-BG33_884","bloodsnout",{golden,attack:0,health:1000});
    const other=extra?minion("BG34_Giant_376","other",{attack:0,health:1000}):wall("other",{attack:0,health:1000});
    p.board=[attacker,watcher,other];p.bloodGemAttack=2;p.bloodGemHealth=3;
    state.players[1].board=[wall("enemy",{attack:0,health:20})];
    const next=gameReducer(state,{type:"END_TURN"});
    const events=battle(next).events;
    const count=(golden?6:3);
    const pulses=events.filter(e=>e.type==="buff"&&e.actorInstanceId==="bloodsnout");
    assert.equal(pulses.length,2*3*count);
    for(const c of p.board){
      assert.equal(pulses.filter(e=>e.targetInstanceId===c.instanceId).length,2*count);
      assert.deepEqual([owned(next,c.instanceId).attack,owned(next,c.instanceId).health,owned(next,c.instanceId).bloodGemAttack],[c.attack,c.health,0]);
    }
    assert.ok(pulses.every(e=>e.attackDelta===2&&e.healthDelta===3&&e.retained===false));
    assert.equal(events.filter(e=>e.type==="attack"&&e.actorInstanceId==="rally-attacker").length,2);
  }
});

test("v101 Bloodsnout does not respond to a non-Rally attack",()=>{
  const state=setup(0x57102,"battlegrounds-36.0.3-247416-s15-mix-v101");
  human(state).board=[wall("ordinary",{attack:2,health:10}),minion("s15-BG33_884","bloodsnout",{attack:0,health:10})];
  state.players[1].board=[wall("enemy",{attack:0,health:1})];
  const next=gameReducer(state,{type:"END_TURN"});
  assert.equal(battle(next).events.filter(e=>e.actorInstanceId==="bloodsnout"&&e.type==="buff").length,0);
});

test("v101 enemy Rally attacks do not trigger a friendly Bloodsnout, and ghost pulses never persist",()=>{
  const state=setup(0x57104,"battlegrounds-36.0.3-247416-s15-mix-v101");
  human(state).board=[wall("ordinary",{attack:1,health:3}),minion("s15-BG33_884","bloodsnout",{attack:0,health:6})];
  state.players[1].board=[minion("s15-BG33_886","enemy-rally",{attack:20,health:20})];
  const next=gameReducer(state,{type:"END_TURN"});
  assert.ok(battle(next).events.some(e=>e.type==="attack"&&e.actorInstanceId==="enemy-rally"));
  assert.equal(battle(next).events.filter(e=>e.actorInstanceId==="bloodsnout"&&e.type==="buff").length,0);
  const ghostState=setup(0x57105,"battlegrounds-36.0.3-247416-s15-mix-v101");
  for(const [i,p] of ghostState.players.entries()){
    p.alive=i<3;p.health=i<3?10000:0;p.board=i<3?[wall("alive-"+i,{attack:0,health:1})]:[];
  }
  const ghost=ghostState.players[3];ghost.eliminatedRound=0;
  ghost.board=[minion("s15-BG33_886","ghost-rally",{attack:2,health:1000}),minion("s15-BG33_884","ghost-warlord",{attack:0,health:1000})];
  ghost.bloodGemAttack=2;ghost.bloodGemHealth=3;
  const before=structuredClone(ghost.board);
  const ghostNext=gameReducer(ghostState,{type:"END_TURN"});
  const ghostBattle=ghostNext.lastRoundBattles.find(b=>b.isGhost&&b.playerBId===ghost.id)!;
  const pulses=ghostBattle.events.filter(e=>e.type==="buff"&&e.actorInstanceId==="ghost-warlord");
  assert.equal(pulses.length,6);assert.ok(pulses.every(e=>!e.retained));
  assert.deepEqual(ghostNext.players[3].board,before);
});

test("v102 actual combat targeted Gem pulses on Gatekeeper trigger normal/golden Tea Set, no neutral buff or recruit stat leak",()=>{
  for(const golden of [false,true]){
    const state=setup(0x59102,"battlegrounds-36.0.3-247416-s15-mix-v102");
    const p=human(state);
    p.board=[minion("s15-BG33_886","rally",{attack:2,health:100}),minion("s15-BG33_884","warlord",{attack:0,health:100}),minion("s15-BG36_640","gatekeeper",{golden,attack:0,health:100}),minion("BG35_801","neutral",{attack:0,health:100})];
    p.bloodGemAttack=1;p.bloodGemHealth=1;
    state.players[1].board=[wall("enemy",{attack:0,health:3})];
    const original=structuredClone(p.board);
    const next=gameReducer(state,{type:"END_TURN"});
    const events=battle(next).events;
    const gems=events.filter(e=>e.type==="buff"&&e.actorInstanceId==="warlord"&&e.targetInstanceId==="gatekeeper");
    assert.equal(gems.length,3);
    const tea=events.filter(e=>e.type==="tavernSpellCast"&&e.actorInstanceId==="gatekeeper");
    assert.equal(tea.length,3*(golden?2:1));
    const buffs=events.filter(e=>e.type==="buff"&&e.actorInstanceId==="gatekeeper");
    // Two Quilboars compete for one type; the All minion can represent a second.
    assert.equal(buffs.length,2*tea.length);
    assert.ok(buffs.every(e=>e.attackDelta===3&&e.healthDelta===3&&!e.retained&&e.targetInstanceId!=="neutral"));
    assert.deepEqual(human(next).board.map(c=>[c.attack,c.health]),original.map(c=>[c.attack,c.health]));
    assert.equal(human(next).tavernSpellsCast,p.tavernSpellsCast+tea.length);
  }
});

test("v102 Gatekeeper ghost response casts local Tea Set without writing back to eliminated owner",()=>{
  const state=setup(0x59105,"battlegrounds-36.0.3-247416-s15-mix-v102");
  for(const [i,p] of state.players.entries()){
    p.alive=i<3;p.health=i<3?10000:0;p.board=i<3?[wall("alive-"+i,{attack:0,health:1})]:[];
  }
  const ghost=state.players[3];ghost.eliminatedRound=0;
  ghost.board=[minion("s15-BG33_886","ghost-rally",{attack:2,health:100}),minion("s15-BG33_884","ghost-warlord",{attack:0,health:100}),minion("s15-BG36_640","ghost-gatekeeper",{attack:0,health:100})];
  ghost.bloodGemAttack=1;ghost.bloodGemHealth=1;
  const before=structuredClone(ghost.board),prior=ghost.tavernSpellsCast;
  const next=gameReducer(state,{type:"END_TURN"});
  const log=next.lastRoundBattles.find(b=>b.isGhost&&b.playerBId===ghost.id)!;
  assert.equal(log.events.filter(e=>e.type==="tavernSpellCast"&&e.actorInstanceId==="ghost-gatekeeper").length,3);
  assert.deepEqual(next.players[3].board,before);assert.equal(next.players[3].tavernSpellsCast,prior);
});

test("v103 combat Gems trigger Sanctify once/twice on living shield allies without recruit stat leak",()=>{
  for(const golden of [false,true]){
    const state=setup(0x62103,"battlegrounds-36.0.3-247416-s15-mix-v103");
    const p=human(state);
    p.board=[minion("s15-BG33_886","rally",{attack:2,health:100}),minion("s15-BG33_884","warlord",{attack:0,health:100}),
      minion("s15-BG37_173","sanctifier",{golden,attack:0,health:100}),minion("BG35_801","shield",{attack:0,health:100,divineShield:true}),
      minion("BG27_002","plain",{attack:0,health:100})];
    p.bloodGemAttack=1;p.bloodGemHealth=1;
    state.players[1].board=[wall("enemy",{attack:0,health:3})];
    const original=structuredClone(p.board),next=gameReducer(state,{type:"END_TURN"}),events=battle(next).events;
    const gems=events.filter(e=>e.type==="buff"&&e.actorInstanceId==="warlord"&&e.targetInstanceId==="sanctifier");
    assert.equal(gems.length,3);
    const sanctify=events.filter(e=>e.type==="tavernSpellCast"&&e.actorInstanceId==="sanctifier");
    assert.equal(sanctify.length,3*(golden?2:1));
    const buffs=events.filter(e=>e.type==="buff"&&e.actorInstanceId==="sanctifier");
    assert.equal(buffs.length,2*sanctify.length);
    assert.ok(buffs.every(e=>e.attackDelta===4&&e.healthDelta===2&&!e.retained&&["sanctifier","shield"].includes(e.targetInstanceId!)));
    assert.deepEqual(human(next).board.map(c=>[c.attack,c.health]),original.map(c=>[c.attack,c.health]));
    assert.equal(human(next).tavernSpellsCast,p.tavernSpellsCast+sanctify.length);
  }
});

test("v103 combat Sanctifier still triggers after a real shield break but does not buff itself without shield",()=>{
  const state=setup(0x62104,"battlegrounds-36.0.3-247416-s15-mix-v103");
  const p=human(state);
  p.board=[minion("s15-BG33_886","rally",{attack:2,health:100}),minion("s15-BG33_884","warlord",{attack:0,health:100}),
    minion("s15-BG37_173","sanctifier",{taunt:true,attack:0,health:100}),minion("BG35_801","shield",{attack:0,health:100,divineShield:true})];
  p.bloodGemAttack=1;p.bloodGemHealth=1;
  state.players[1].board=Array.from({length:5},(_,i)=>wall("enemy-"+i,{attack:1,health:1}));
  const next=gameReducer(state,{type:"END_TURN"}),events=battle(next).events;
  const broken=events.findIndex(e=>e.type==="shieldBroken"&&e.targetInstanceId==="sanctifier");
  assert.ok(broken>=0);
  const first=events.findIndex(e=>e.type==="tavernSpellCast"&&e.actorInstanceId==="sanctifier");
  assert.ok(first>broken);
  const buffs=events.filter(e=>e.type==="buff"&&e.actorInstanceId==="sanctifier");
  assert.ok(buffs.some(e=>e.targetInstanceId==="shield"&&e.attackDelta===4&&e.healthDelta===2));
  assert.ok(buffs.every(e=>e.targetInstanceId!=="sanctifier"));
});

test("v103 ghost Sanctifier triggers local Sanctify without mutating eliminated owner",()=>{
  const state=setup(0x62107,"battlegrounds-36.0.3-247416-s15-mix-v103");
  for(const [i,p] of state.players.entries()){
    p.alive=i<3;p.health=i<3?10000:0;p.board=i<3?[wall("alive-"+i,{attack:0,health:1})]:[];
  }
  const ghost=state.players[3];ghost.eliminatedRound=0;
  ghost.board=[minion("s15-BG33_886","ghost-rally",{attack:2,health:100}),minion("s15-BG33_884","ghost-warlord",{attack:0,health:100}),
    minion("s15-BG37_173","ghost-sanctifier",{attack:0,health:100})];
  ghost.bloodGemAttack=1;ghost.bloodGemHealth=1;
  const before=structuredClone(ghost.board),prior=ghost.tavernSpellsCast;
  const next=gameReducer(state,{type:"END_TURN"});
  const log=next.lastRoundBattles.find(b=>b.isGhost&&b.playerBId===ghost.id)!;
  assert.equal(log.events.filter(e=>e.type==="tavernSpellCast"&&e.actorInstanceId==="ghost-sanctifier").length,3);
  assert.ok(log.events.some(e=>e.type==="buff"&&e.actorInstanceId==="ghost-sanctifier"&&e.attackDelta===4&&e.healthDelta===2&&!e.retained));
  assert.deepEqual(next.players[3].board,before);assert.equal(next.players[3].tavernSpellsCast,prior);
});

test("v104 combat Tidecaller uses each real friendly Murloc-targeted gem; hand persists, combat board is temporary",()=>{
  for(const golden of [false,true]){
    const state=setup(0x62109,"battlegrounds-36.0.3-247416-s15-mix-v104");
    const p=human(state);
    p.board=[minion("s15-BG33_886","rally",{attack:2,health:100}),minion("s15-BG33_884","warlord",{attack:0,health:100}),
      minion("s15-BG36_704","tidecaller",{golden,attack:0,health:100}),minion("s15-BG32_336","murloc",{attack:0,health:100})];
    p.hand=[minion("s15-BG32_336","held-fish"),minion("BG27_002","held-other")];
    p.bloodGemAttack=1;p.bloodGemHealth=1;
    state.players[1].board=[wall("enemy",{attack:0,health:3})];
    const original=structuredClone(p),next=gameReducer(state,{type:"END_TURN"}),events=battle(next).events;
    const gems=events.filter(e=>e.type==="buff"&&e.actorInstanceId==="warlord"&&e.targetInstanceId==="tidecaller");
    assert.equal(gems.length,3);
    const scale=golden?2:1;
    const buffs=events.filter(e=>e.type==="buff"&&e.actorInstanceId==="tidecaller");
    assert.equal(events.filter(e=>e.type==="buff"&&e.actorInstanceId==="warlord"&&e.targetInstanceId==="murloc").length,3);
    assert.equal(buffs.length,12);
    assert.ok(buffs.every(e=>e.attackDelta===3*scale&&e.healthDelta===4*scale&&!e.retained));
    const handBuffs=events.filter(e=>e.type==="handBuff"&&e.actorInstanceId==="tidecaller");
    assert.equal(handBuffs.length,6);assert.ok(handBuffs.every(e=>e.targetInstanceId==="held-fish"));
    assert.deepEqual(human(next).board.map(c=>[c.attack,c.health]),original.board.map(c=>[c.attack,c.health]));
    const hand=human(next).hand.find(c=>c.instanceId==="held-fish") as BoardMinionInstance;
    const before=original.hand[0] as BoardMinionInstance;
    assert.deepEqual([hand.attack,hand.health],[before.attack+18*scale,before.health+24*scale]);
  }
});
test("v104 eliminated Tidecaller ghost buffs locally without leaking hand or board mutations",()=>{
  const state=setup(0x62107,"battlegrounds-36.0.3-247416-s15-mix-v104");
  for(const [i,p] of state.players.entries()){
    p.alive=i<3;p.health=i<3?10000:0;p.board=i<3?[wall("alive-"+i,{attack:0,health:1})]:[];
  }
  const ghost=state.players[3];ghost.eliminatedRound=0;
  ghost.board=[minion("s15-BG33_886","ghost-rally",{attack:2,health:100}),minion("s15-BG33_884","ghost-warlord",{attack:0,health:100}),
    minion("s15-BG36_704","ghost-tidecaller",{attack:0,health:100})];
  ghost.hand=[minion("s15-BG32_336","secret-fish")];ghost.bloodGemAttack=1;ghost.bloodGemHealth=1;
  const before=structuredClone(ghost),next=gameReducer(state,{type:"END_TURN"});
  const log=next.lastRoundBattles.find(b=>b.isGhost&&b.playerBId===ghost.id)!;
  assert.ok(log.events.some(e=>e.type==="buff"&&e.actorInstanceId==="ghost-tidecaller"&&e.attackDelta===3&&e.healthDelta===4&&!e.retained));
  assert.ok(!log.events.some(e=>e.type==="handBuff"&&e.actorInstanceId==="ghost-tidecaller"));
  assert.deepEqual(next.players[3].board,before.board);assert.deepEqual(next.players[3].hand,before.hand);
});

test("v105 combat Batty reacts to actual Tavern spell, consumes own shop card once and buffs only other Demon",()=>{
  for(const golden of [false,true]){
    const state=setup(0x62103,"battlegrounds-36.0.3-247416-s15-mix-v105");
    const p=human(state);
    p.board=[minion("s15-BG33_886","rally",{attack:2,health:100}),minion("s15-BG33_884","warlord",{attack:0,health:100}),
      minion("s15-BG37_173","sanctifier",{attack:0,health:100}),minion("s15-BG31_871","batty",{golden,attack:0,health:100}),
      minion("s15-BG36_762","recipient",{attack:0,health:100})];
    p.shop=[minion("BG24_009","food",{attack:7,health:9,poolCopies:1})];
    state.pool["BG24_009"]=0;
    p.bloodGemAttack=1;p.bloodGemHealth=1;
    state.players[1].board=[wall("enemy",{attack:0,health:3})];
    const before=structuredClone(p.board),next=gameReducer(state,{type:"END_TURN"}),events=battle(next).events;
    const cast=events.findIndex(e=>e.type==="tavernSpellCast"&&e.actorInstanceId==="sanctifier");
    const buffs=events.filter(e=>e.type==="buff"&&e.actorInstanceId==="batty");
    assert.ok(cast>=0);assert.equal(buffs.length,1);
    assert.ok(events.indexOf(buffs[0])>cast);
    assert.deepEqual([buffs[0].targetInstanceId,buffs[0].attackDelta,buffs[0].healthDelta,buffs[0].retained],
      ["recipient",golden?14:7,golden?18:9,false]);
    assert.equal(human(next).shop.length,0);assert.equal(next.pool["BG24_009"],1);
    assert.deepEqual(human(next).board.map(c=>[c.attack,c.health]),before.map(c=>[c.attack,c.health]));
  }
});
test("v105 eliminated Batty ghost cannot consume a shop or mutate eliminated player",()=>{
  const state=setup(0x62107,"battlegrounds-36.0.3-247416-s15-mix-v105");
  for(const [i,p] of state.players.entries()){
    p.alive=i<3;p.health=i<3?10000:0;p.board=i<3?[wall("alive-"+i,{attack:0,health:1})]:[];
  }
  const ghost=state.players[3];ghost.eliminatedRound=0;
  ghost.board=[minion("s15-BG33_886","ghost-rally",{attack:2,health:100}),minion("s15-BG33_884","ghost-warlord",{attack:0,health:100}),
    minion("s15-BG37_173","ghost-sanctifier",{attack:0,health:100}),minion("s15-BG31_871","ghost-batty",{attack:0,health:100}),
    minion("s15-BG36_762","ghost-demon",{attack:0,health:100})];
  ghost.shop=[minion("BG24_009","ghost-food",{attack:7,health:9})];
  ghost.bloodGemAttack=1;ghost.bloodGemHealth=1;
  const before=structuredClone(ghost),next=gameReducer(state,{type:"END_TURN"});
  const log=next.lastRoundBattles.find(b=>b.isGhost&&b.playerBId===ghost.id)!;
  assert.ok(log.events.some(e=>e.type==="tavernSpellCast"&&e.actorInstanceId==="ghost-sanctifier"));
  assert.ok(!log.events.some(e=>e.type==="buff"&&e.actorInstanceId==="ghost-batty"));
  assert.deepEqual(next.players[3].board,before.board);assert.deepEqual(next.players[3].shop,before.shop);
});

test("native permanent Deathrattle receipts identify actual source, ordinary/golden ledger pulses and zero-target permanence",()=>{
  for(const golden of [false,true]){
    const state=setup(0x34e0,LIVE_ROSTER_VERSION);
    const source=minion(S15_GOLDRINN_ID,"observed-wolf",{golden,attack:0,health:1,taunt:true});
    human(state).board=[source,wall("non-beast-wall")];
    const prints=inspectPermanentDeathrattlePrints(source);
    assert.equal(prints.length,1);assert.equal(prints[0].kind,"beastArmy");
    const rows:AiPermanentDeathrattleReceipt[]=[];
    const result=gameTransitionWithPermanentDeathrattleDiagnostics(state,{type:"END_TURN"},r=>rows.push(r));
    assert.deepEqual(result,gameTransition(state,{type:"END_TURN"}));
    const matches=rows.filter(r=>r.sourceId===source.instanceId);
    assert.equal(matches.length,1);const [r]=matches,amount=golden?12:6;
    assert.equal(r.componentInstanceId,prints[0].componentInstanceId);
    assert.equal(r.originalHost,true);assert.equal(r.sourceAlive,false);assert.equal(r.matchingLiving,0);
    assert.deepEqual(r.before,{attack:0,health:0});assert.deepEqual(r.after,{attack:amount,health:amount});
    assert.equal(human(result.state).beastArmyAttackBonus,amount);
    assert.equal(human(state).beastArmyAttackBonus??0,0);
  }
});
test("native permanent Deathrattle receipts retain repeated physical executions without altering the match",()=>{
  const state=setup(0x34e0,LIVE_ROSTER_VERSION);
  human(state).board=[minion(S15_GOLDRINN_ID,"observed-wolf",{attack:1,health:1,taunt:true}),minion("BG25_354","double-deaths",{attack:0,health:1_000_000}),wall("survivor")];
  const rows:AiPermanentDeathrattleReceipt[]=[];
  const result=gameTransitionWithPermanentDeathrattleDiagnostics(state,{type:"END_TURN"},r=>rows.push(r));
  assert.deepEqual(result,gameTransition(state,{type:"END_TURN"}));
  const matches=rows.filter(r=>r.sourceId==="observed-wolf");
  assert.deepEqual(matches.map(r=>[r.repetition,r.before?.attack,r.after?.attack]),[[0,0,6],[1,6,12]]);
});
test("ghost Deathrattle receipt has explicit absent persistent ledger, not a false zero-growth owner",()=>{
  const state=setup(0x34e0,LIVE_ROSTER_VERSION);
  for(const [i,p] of state.players.entries()){
    p.alive=i<3;p.health=i<3?10000:0;p.eliminatedRound=i<3?undefined:0;
    p.board=i<3?[wall("living-"+i,{attack:1000})]:[];
  }
  for(const id of Object.keys(state.pool))state.pool[id]=0;
  const ghost=state.players[3];ghost.board=[minion(S15_GOLDRINN_ID,"ghost-observed-wolf",{attack:0,health:1,taunt:true}),wall("ghost-survivor")];
  assert.equal(getScheduledPairings(state).find(p=>p.isGhost)?.playerBId,ghost.id);
  const rows:AiPermanentDeathrattleReceipt[]=[];
  const result=gameTransitionWithPermanentDeathrattleDiagnostics(state,{type:"END_TURN"},r=>rows.push(r));
  assert.deepEqual(result,gameTransition(state,{type:"END_TURN"}));
  const matches=rows.filter(r=>r.sourceId==="ghost-observed-wolf");
  assert.equal(matches.length,1);assert.equal(matches[0].ghost,true);assert.equal(matches[0].before,null);assert.equal(matches[0].after,null);
});

test("spell-ledger audit reads physical ordinary/golden persistent receipts, excludes ghost and rejects fabricated amounts",async()=>{
  const {spellLedgerReceipts}=await import("../scripts/diagnose-ai-spell-ledger-cashout-v1.ts");
  for(const golden of [false,true]){
    const scale=golden?2:1;
    const state=setup(0x8411,LIVE_ROSTER_VERSION);
    human(state).board=[minion("s15-BG33_924","blue",{golden,attack:1,health:40,windfury:true}),wall("ally")];
    human(state).tavernSpellHealthBonus=3;human(state).tavernSpellAttackBonus=5;
    state.players[1].board=[wall("enemy",{attack:0,health:2})];
    const next=gameReducer(state,{type:"END_TURN"}),log=battle(next),owner=human(state).id;
    const receipts=spellLedgerReceipts(log,owner);
    assert.equal(receipts.length,2);assert.deepEqual(receipts.map(r=>[r.source,r.attack,r.health]),[["blue",0,scale],["blue",0,scale]]);
    assert.equal(human(next).tavernSpellHealthBonus,3+receipts.reduce((n,r)=>n+r.health,0));
    assert.deepEqual(spellLedgerReceipts({...log,isGhost:true,playerBId:owner},owner),[]);
    const forged=structuredClone(log),e=forged.events.find(e=>e.index===receipts[0].index)!;e.message=e.message.replace(/\+\d+。$/u,"+999。");
    assert.throws(()=>spellLedgerReceipts(forged,owner),/unexpected printed gain/);
  }
  const cases=[
    {id:"s15-BG37_178",name:"generator",board:[wall("left",{divineShield:true}),minion("s15-BG37_178","generator",{taunt:true,divineShield:true,health:1000,attack:0}),wall("right",{divineShield:true})],enemy:[wall("cleave",{attack:50,health:10000,cleave:true}),wall("f1"),wall("f2"),wall("f3")],amount:[2,0],expected:3},
    {id:"s15-BG37_323",name:"magician",board:[...Array.from({length:6},(_,i)=>wall("fragile-"+i,{attack:1,health:1})),minion("s15-BG37_323","magician",{attack:20,health:1000})],enemy:[wall("enemy",{attack:1000,health:20,alwaysAttacksLowestAttack:true})],amount:[2,1],expected:2},
  ];
  for(const c of cases){
    const state=setup(0x8412,LIVE_ROSTER_VERSION);human(state).board=c.board;state.players[1].board=c.enemy;
    const next=gameReducer(state,{type:"END_TURN"}),rows=spellLedgerReceipts(battle(next),human(state).id);
    assert.equal(rows.length,c.expected);assert.ok(rows.every(r=>r.definitionId===c.id&&r.source===c.name&&r.attack===c.amount[0]&&r.health===c.amount[1]));
    assert.equal(human(next).tavernSpellAttackBonus,rows.reduce((n,r)=>n+r.attack,0));assert.equal(human(next).tavernSpellHealthBonus,rows.reduce((n,r)=>n+r.health,0));
  }
});
