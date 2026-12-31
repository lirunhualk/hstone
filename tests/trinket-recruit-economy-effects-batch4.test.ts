import assert from "node:assert/strict";
import test from "node:test";

import {
  ACTIVE_TRINKET_DEFINITIONS,
  createGame,
  gameReducer,
  getMinionPurchaseCost,
  getTavernRefreshQuote,
  getTavernSpellPurchaseQuote,
  type BoardMinionInstance,
  type GameState,
  type PlayerState,
  type TavernSpellInstance,
  type Tribe,
} from "../lib/game/engine.ts";
import {
  LIVE_MINION_DEFINITIONS,
  getMinionDefinition,
} from "../lib/game/content.ts";
import { getTavernSpellDefinition } from "../lib/game/tavern-spells.ts";

function humanPlayer(state: GameState): PlayerState {
  const player = state.players.find(
    (candidate) => candidate.id === state.humanPlayerId,
  );
  assert.ok(player);
  return player;
}

function trinketForCard(cardId: string) {
  const trinket = ACTIVE_TRINKET_DEFINITIONS.find(
    (candidate) => candidate.cardId === cardId,
  );
  assert.ok(trinket, `${cardId} must be active`);
  return trinket;
}

function installTrinket(state: GameState, cardId: string): void {
  const player = humanPlayer(state);
  const trinket = trinketForCard(cardId);
  player.trinketIds = [trinket.id];
  player.trinketCounters = { [trinket.id]: 0 };
}

function acquireTrinket(state: GameState, cardId: string): GameState {
  const player = humanPlayer(state);
  const trinket = trinketForCard(cardId);
  player.gold = 100;
  state.pendingInteraction = {
    kind: "trinketChoice",
    interactionId: `acquire-${cardId}`,
    playerId: player.id,
    sourceInstanceId: `source-${cardId}`,
    trinketTier: trinket.tier,
    optionIds: [trinket.id],
  };
  return gameReducer(state, {
    type: "RESOLVE_INTERACTION",
    interactionId: state.pendingInteraction.interactionId,
    optionInstanceId: trinket.id,
  });
}

function definitionMinion(
  state: GameState,
  definitionId: string,
  instanceId: string,
): BoardMinionInstance {
  const template = humanPlayer(state).shop[0];
  assert.ok(template);
  const definition = getMinionDefinition(definitionId);
  return {
    ...template,
    instanceId,
    definitionId: definition.id,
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
    effectCounters: {},
    poolCopies: 0,
    attachments: [],
  };
}

function tavernSpell(
  definitionId: string,
  instanceId: string,
): TavernSpellInstance {
  const definition = getTavernSpellDefinition(definitionId);
  return {
    kind: "tavernSpell",
    instanceId,
    definitionId: definition.id,
    cardId: definition.cardId,
    name: definition.name,
    tier: definition.tier,
    cost: definition.cost,
    description: definition.description,
    spellFamily: "tavern",
    target: definition.target,
  };
}

function activeTribeDefinition(
  state: GameState,
  tribe: Tribe,
  predicate: (definition: (typeof LIVE_MINION_DEFINITIONS)[number]) => boolean =
    () => true,
) {
  const definition = LIVE_MINION_DEFINITIONS.find((candidate) => {
    const tribes =
      candidate.tribes ??
      (candidate.tribe === "neutral" ? [] : [candidate.tribe]);
    return (
      candidate.collectible !== false &&
      candidate.tier <= 6 &&
      (state.pool[candidate.id] ?? 0) > 0 &&
      (tribes.includes("all") || tribes.includes(tribe)) &&
      predicate(candidate)
    );
  });
  assert.ok(definition, `an active ${tribe} definition must exist`);
  return definition;
}

function anyTribeDefinition(
  tribe: Tribe,
  predicate: (definition: (typeof LIVE_MINION_DEFINITIONS)[number]) => boolean =
    () => true,
) {
  const definition = LIVE_MINION_DEFINITIONS.find((candidate) => {
    const tribes =
      candidate.tribes ??
      (candidate.tribe === "neutral" ? [] : [candidate.tribe]);
    return (
      candidate.collectible !== false &&
      (tribes.includes("all") || tribes.includes(tribe)) &&
      predicate(candidate)
    );
  });
  assert.ok(definition, `a ${tribe} definition must exist`);
  return definition;
}

function gameWithActiveTribe(tribe: Tribe, firstSeed: number): GameState {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const seed = (firstSeed + attempt * 0x9e37_79b9) >>> 0;
    const state = createGame(seed);
    if (state.activeTribes.includes(tribe)) {
      return state;
    }
  }
  throw new Error(`could not seed an active ${tribe} lobby`);
}

function tavernOffers(player: PlayerState) {
  return [
    ...player.shop,
    ...(player.spellShop ? [player.spellShop] : []),
    ...player.additionalSpellShop,
  ];
}

test("Radiant Gauntlets refill repeated frozen purchases without changing retained offers", () => {
  let state = acquireTrinket(createGame(9450), "BG30_MagicItem_841");
  humanPlayer(state).hand = [];
  state = gameReducer(state, { type: "TOGGLE_FREEZE" });

  for (let purchase = 0; purchase < 2; purchase += 1) {
    const before = humanPlayer(state);
    const bought = before.shop[0];
    assert.ok(bought);
    const retained = structuredClone(tavernOffers(before).filter(
      (offer) => offer.instanceId !== bought.instanceId,
    ));
    const poolBefore = { ...state.pool };
    const goldBefore = before.gold;

    state = gameReducer(state, { type: "BUY_MINION", shopIndex: 0 });
    const after = humanPlayer(state);
    const offers = tavernOffers(after);
    assert.equal(offers.length, 7);
    assert.equal(after.frozen, true);
    assert.equal(after.gold, goldBefore - 3);
    assert.ok(after.hand.some((card) => card.instanceId === bought.instanceId));
    for (const offer of retained) {
      assert.deepEqual(
        offers.find((candidate) => candidate.instanceId === offer.instanceId),
        offer,
      );
    }
    const added = after.shop.filter(
      (minion) => !retained.some((offer) => offer.instanceId === minion.instanceId),
    );
    assert.equal(added.length, 1);
    const replacement = added[0]!;
    const definition = getMinionDefinition(replacement.definitionId);
    assert.equal(replacement.attack, definition.attack + 3);
    assert.equal(replacement.health, definition.health + 3);
    assert.equal(replacement.poolCopies, 1);
    assert.equal(state.pool[definition.id], poolBefore[definition.id]! - 1);
  }
});

test("Radiant Gauntlets refill a purchased Tavern Spell while preserving minions", () => {
  let state = acquireTrinket(createGame(9451), "BG30_MagicItem_841");
  const before = humanPlayer(state);
  before.hand = [];
  const bought = before.spellShop;
  assert.ok(bought);
  const retained = structuredClone(before.shop);

  state = gameReducer(state, {
    type: "BUY_TAVERN_SPELL",
    spellInstanceId: bought.instanceId,
  });
  const after = humanPlayer(state);
  assert.equal(tavernOffers(after).length, 7);
  assert.ok(after.hand.some((card) => card.instanceId === bought.instanceId));
  for (const minion of retained) {
    assert.deepEqual(
      after.shop.find((candidate) => candidate.instanceId === minion.instanceId),
      minion,
    );
  }
});

test("Radiant Gauntlets count all retained spells when refilling a spell-only Tavern", () => {
  let state = acquireTrinket(createGame(9452), "BG30_MagicItem_841");
  humanPlayer(state).hand = [
    tavernSpell("tavern-spell-saloons-finest", "radiant-saloons-finest"),
  ];
  state = gameReducer(state, {
    type: "CAST_TAVERN_SPELL",
    cardInstanceId: "radiant-saloons-finest",
  });
  let player = humanPlayer(state);
  assert.equal(player.shop.length, 0);
  assert.equal(tavernOffers(player).length, 7);
  const bought = player.additionalSpellShop.at(-1);
  assert.ok(bought);
  const retained = structuredClone(tavernOffers(player).filter(
    (offer) => offer.instanceId !== bought.instanceId,
  ));

  state = gameReducer(state, {
    type: "BUY_TAVERN_SPELL",
    spellInstanceId: bought.instanceId,
  });
  player = humanPlayer(state);
  assert.equal(tavernOffers(player).length, 7);
  assert.equal(player.shop.length, 1);
  for (const spell of retained) {
    assert.deepEqual(
      tavernOffers(player).find((offer) => offer.instanceId === spell.instanceId),
      spell,
    );
  }

  state = gameReducer(state, { type: "BUY_MINION", shopIndex: 0 });
  player = humanPlayer(state);
  assert.equal(tavernOffers(player).length, 7);
  assert.equal(player.shop.length, 1);
});

test("Radiant Gauntlets refill a consumed Tavern minion", () => {
  let state = acquireTrinket(createGame(9453), "BG30_MagicItem_841");
  const before = humanPlayer(state);
  const offersBefore = structuredClone(tavernOffers(before));
  before.hand = [definitionMinion(state, "BG24_009", "radiant-consumer")];

  state = gameReducer(state, { type: "PLAY_MINION", handIndex: 0 });
  const after = humanPlayer(state);
  const offersAfter = tavernOffers(after);
  assert.equal(after.board[0]?.instanceId, "radiant-consumer");
  assert.equal(offersAfter.length, 7);
  assert.equal(
    offersBefore.filter((offer) =>
      !offersAfter.some((candidate) => candidate.instanceId === offer.instanceId),
    ).length,
    1,
  );
  for (const offer of offersBefore) {
    const retained = offersAfter.find(
      (candidate) => candidate.instanceId === offer.instanceId,
    );
    if (retained) {
      assert.deepEqual(retained, offer);
    }
  }
});

test("Radiant Gauntlets refill a stolen Tavern minion without replacing other offers", () => {
  let state = acquireTrinket(createGame(9455), "BG30_MagicItem_841");
  const before = humanPlayer(state);
  const offersBefore = structuredClone(tavernOffers(before));
  before.hand = [tavernSpell("tavern-spell-enchanted-lasso", "radiant-lasso")];

  state = gameReducer(state, {
    type: "CAST_TAVERN_SPELL",
    cardInstanceId: "radiant-lasso",
  });
  const after = humanPlayer(state);
  const stolen = after.hand[0];
  assert.ok(stolen?.kind === "minion");
  assert.deepEqual(
    stolen,
    offersBefore.find((offer) => offer.instanceId === stolen.instanceId),
  );
  const offersAfter = tavernOffers(after);
  assert.equal(offersAfter.length, 7);
  for (const offer of offersBefore.filter(
    (candidate) => candidate.instanceId !== stolen.instanceId,
  )) {
    assert.deepEqual(
      offersAfter.find((candidate) => candidate.instanceId === offer.instanceId),
      offer,
    );
  }
});

test("Radiant Gauntlets leave failed purchases and exhausted pools unchanged", () => {
  let state = acquireTrinket(createGame(9454), "BG30_MagicItem_841");
  let player = humanPlayer(state);
  player.hand = [];
  player.gold = 0;
  const spell = tavernSpell("tavern-spell-might-of-stormwind", "radiant-costly-spell");
  player.spellShop = spell;
  assert.deepEqual(gameReducer(state, { type: "BUY_MINION", shopIndex: 0 }), state);
  assert.deepEqual(gameReducer(state, {
    type: "BUY_TAVERN_SPELL",
    spellInstanceId: spell.instanceId,
  }), state);

  player.gold = 100;
  player.hand = Array.from({ length: 10 }, (_, index) =>
    tavernSpell("tavern-spell-tavern-coin", `radiant-full-hand-${index}`),
  );
  assert.deepEqual(gameReducer(state, { type: "BUY_MINION", shopIndex: 0 }), state);
  assert.deepEqual(gameReducer(state, {
    type: "BUY_TAVERN_SPELL",
    spellInstanceId: spell.instanceId,
  }), state);

  player.hand = [];
  state.pool = Object.fromEntries(Object.keys(state.pool).map((id) => [id, 0]));
  const bought = player.shop[0];
  assert.ok(bought);
  const retained = structuredClone(tavernOffers(player).filter(
    (offer) => offer.instanceId !== bought.instanceId,
  ));
  state = gameReducer(state, { type: "BUY_MINION", shopIndex: 0 });
  player = humanPlayer(state);
  assert.deepEqual(tavernOffers(player), retained);
  assert.ok(Object.values(state.pool).every((copies) => copies === 0));
  assert.equal(player.hand[0]?.instanceId, bought.instanceId);
});

test("batch4 acquisition Trinkets install exact Tavern, economy, and one-shot rewards", () => {
  let fanState = createGame(9401);
  const fanBefore = new Map(
    humanPlayer(fanState).shop.map((minion) => [
      minion.instanceId,
      { attack: minion.attack, health: minion.health },
    ]),
  );
  fanState = acquireTrinket(fanState, "BG30_MagicItem_841");
  const fanPlayer = humanPlayer(fanState);
  assert.equal(
    fanPlayer.shop.length +
      (fanPlayer.spellShop ? 1 : 0) +
      fanPlayer.additionalSpellShop.length,
    7,
  );
  for (const [instanceId, stats] of fanBefore) {
    const minion = fanPlayer.shop.find(
      (candidate) => candidate.instanceId === instanceId,
    );
    assert.ok(minion);
    assert.equal(minion.attack, stats.attack + 3);
    assert.equal(minion.health, stats.health + 3);
  }

  let walletState = createGame(9402);
  const wallet = trinketForCard("BG30_MagicItem_998");
  walletState = acquireTrinket(walletState, wallet.cardId);
  assert.equal(humanPlayer(walletState).gold, 102 - wallet.cost);

  let thresholdState = createGame(9403);
  humanPlayer(thresholdState).hand = [];
  thresholdState = acquireTrinket(
    thresholdState,
    "BG32_MagicItem_350",
  );
  const thresholdReward = humanPlayer(thresholdState).hand[0];
  assert.ok(thresholdReward?.kind === "minion");
  assert.equal(thresholdReward.tier, 5);
  assert.equal(thresholdReward.golden, true);

  for (const [cardId, expectedBonus] of [
    ["BG30_MagicItem_541", 2],
    ["BG30_MagicItem_879t", 2],
  ] as const) {
    let state = createGame(cardId.length * 211);
    state = acquireTrinket(state, cardId);
    assert.equal(humanPlayer(state).tavernMinionAttackBonus, expectedBonus);
    assert.equal(humanPlayer(state).tavernMinionHealthBonus, expectedBonus);
  }

  let goldenPurchaseState = createGame(9404);
  goldenPurchaseState = acquireTrinket(
    goldenPurchaseState,
    "BG32_MagicItem_901",
  );
  assert.equal(humanPlayer(goldenPurchaseState).freeRefreshes, 5);
  assert.equal(
    humanPlayer(goldenPurchaseState).trinketCounters[
      trinketForCard("BG32_MagicItem_901").id
    ],
    1,
  );
});

test("batch4 refresh Trinkets add higher-Tier, typed, and Magnetic offers and remove low Tiers", () => {
  let ticketState = createGame(9410);
  installTrinket(ticketState, "BG30_MagicItem_423");
  const ticketPlayer = humanPlayer(ticketState);
  ticketPlayer.tavernTier = 2;
  ticketPlayer.gold = 20;
  ticketState = gameReducer(ticketState, { type: "REFRESH_SHOP" });
  assert.ok(humanPlayer(ticketState).shop.some((minion) => minion.tier === 3));
  assert.equal(humanPlayer(ticketState).shop.length, 5);

  let typedState = createGame(9411);
  const typedPlayer = humanPlayer(typedState);
  const typedTribe = typedState.activeTribes[0];
  assert.ok(typedTribe);
  const typedDefinition = activeTribeDefinition(typedState, typedTribe);
  typedPlayer.board = [
    definitionMinion(typedState, typedDefinition.id, "typed-warband"),
  ];
  typedPlayer.tavernTier = 6;
  typedPlayer.gold = 20;
  installTrinket(typedState, "BG30_MagicItem_973");
  typedState = gameReducer(typedState, { type: "REFRESH_SHOP" });
  assert.equal(humanPlayer(typedState).shop.length, 8);

  let magneticState = gameWithActiveTribe("mech", 9412);
  const magneticPlayer = humanPlayer(magneticState);
  magneticPlayer.tavernTier = 6;
  magneticPlayer.gold = 20;
  installTrinket(magneticState, "BG35_MagicItem_743");
  magneticState = gameReducer(magneticState, { type: "REFRESH_SHOP" });
  assert.equal(humanPlayer(magneticState).shop.length, 7);
  assert.ok(
    humanPlayer(magneticState).shop.some(
      (minion) => getMinionDefinition(minion.definitionId).magnetic,
    ),
  );

  let walletState = createGame(9413);
  const walletPlayer = humanPlayer(walletState);
  walletPlayer.tavernTier = 4;
  walletPlayer.gold = 20;
  installTrinket(walletState, "BG30_MagicItem_998");
  walletState = gameReducer(walletState, { type: "REFRESH_SHOP" });
  assert.ok(humanPlayer(walletState).shop.length > 0);
  assert.ok(
    humanPlayer(walletState).shop.every((minion) => minion.tier >= 3),
  );
});

test("batch4 growing Tavern Trinkets advance on damage, spells, and manual Refreshes", () => {
  let pendantState = createGame(9420);
  pendantState = acquireTrinket(pendantState, "BG30_MagicItem_541");
  const pendantPlayer = humanPlayer(pendantState);
  pendantPlayer.board = [
    definitionMinion(pendantState, "BG26_524", "malchezaar-a"),
    definitionMinion(pendantState, "BG26_524", "malchezaar-b"),
  ];
  pendantPlayer.health = 50;
  const pendantBonus = pendantPlayer.tavernMinionAttackBonus;
  for (let refresh = 0; refresh < 3; refresh += 1) {
    pendantState = gameReducer(pendantState, { type: "REFRESH_SHOP" });
  }
  assert.equal(
    humanPlayer(pendantState).tavernMinionAttackBonus,
    pendantBonus + 1,
  );

  let wheelState = createGame(9421);
  wheelState = acquireTrinket(wheelState, "BG30_MagicItem_879t");
  humanPlayer(wheelState).gold = 20;
  const wheelBonus = humanPlayer(wheelState).tavernMinionAttackBonus;
  for (let refresh = 0; refresh < 4; refresh += 1) {
    wheelState = gameReducer(wheelState, { type: "REFRESH_SHOP" });
  }
  assert.equal(
    humanPlayer(wheelState).tavernMinionAttackBonus,
    wheelBonus + 1,
  );

  let panpipesState = createGame(9422);
  installTrinket(panpipesState, "BG32_MagicItem_922");
  const panpipesPlayer = humanPlayer(panpipesState);
  const target = definitionMinion(
    panpipesState,
    panpipesPlayer.shop[0]!.definitionId,
    "panpipes-target",
  );
  panpipesPlayer.board = [target];
  const spell = tavernSpell(
    "tavern-spell-tavern-coin",
    "panpipes-spell",
  );
  panpipesPlayer.hand = [spell];
  panpipesState = gameReducer(panpipesState, {
    type: "CAST_TAVERN_SPELL",
    cardInstanceId: spell.instanceId,
  });
  panpipesState = gameReducer(panpipesState, { type: "END_TURN" });
  assert.equal(humanPlayer(panpipesState).board[0]?.attack, target.attack + 4);
  assert.equal(humanPlayer(panpipesState).board[0]?.health, target.health + 4);
});

test("batch4 purchase Trinkets discount, forge two Pirates, and Golden the next matching minion", () => {
  let pirateState = createGame(9430);
  installTrinket(pirateState, "BG30_MagicItem_439");
  const piratePlayer = humanPlayer(pirateState);
  const pirateDefinition = anyTribeDefinition("pirate");
  piratePlayer.hand = [
    definitionMinion(pirateState, pirateDefinition.id, "pirate-hand"),
  ];
  piratePlayer.shop = [
    definitionMinion(pirateState, pirateDefinition.id, "pirate-shop"),
  ];
  piratePlayer.gold = 3;
  pirateState = gameReducer(pirateState, {
    type: "BUY_MINION",
    shopIndex: 0,
  });
  assert.ok(
    humanPlayer(pirateState).hand.some(
      (card) =>
        card.kind === "minion" &&
        card.definitionId === pirateDefinition.id &&
        card.golden,
    ),
  );

  let magneticState = createGame(9431);
  installTrinket(magneticState, "BG35_MagicItem_743");
  const magneticPlayer = humanPlayer(magneticState);
  const magneticDefinition = anyTribeDefinition(
    "mech",
    (definition) => definition.magnetic !== undefined,
  );
  magneticPlayer.shop = [
    definitionMinion(
      magneticState,
      magneticDefinition.id,
      "magnetic-offer",
    ),
  ];
  magneticPlayer.hand = [];
  magneticPlayer.gold = 2;
  assert.equal(getMinionPurchaseCost(magneticState, magneticPlayer.id, 0), 2);
  magneticState = gameReducer(magneticState, {
    type: "BUY_MINION",
    shopIndex: 0,
  });
  assert.equal(humanPlayer(magneticState).gold, 0);
  assert.equal(humanPlayer(magneticState).hand.length, 1);

  let goldenState = createGame(9432);
  goldenState = acquireTrinket(goldenState, "BG32_MagicItem_901");
  const goldenPlayer = humanPlayer(goldenState);
  const matchingTribe = goldenState.activeTribes[0];
  assert.ok(matchingTribe);
  const beastDefinition = activeTribeDefinition(
    goldenState,
    matchingTribe,
  );
  goldenPlayer.board = [
    definitionMinion(goldenState, beastDefinition.id, "beast-warband"),
  ];
  goldenPlayer.shop = [
    definitionMinion(goldenState, beastDefinition.id, "beast-offer"),
  ];
  goldenPlayer.hand = [];
  goldenPlayer.gold = 3;
  goldenState = gameReducer(goldenState, {
    type: "BUY_MINION",
    shopIndex: 0,
  });
  const goldenBought = humanPlayer(goldenState).hand[0];
  assert.ok(goldenBought?.kind === "minion");
  assert.equal(goldenBought.golden, true);
  assert.equal(
    humanPlayer(goldenState).trinketCounters[
      trinketForCard("BG32_MagicItem_901").id
    ],
    0,
  );

  const spellState = createGame(9433);
  installTrinket(spellState, "BG35_MagicItem_921");
  const spellPlayer = humanPlayer(spellState);
  const statSpell = tavernSpell(
    "tavern-spell-might-of-stormwind",
    "discounted-stat-spell",
  );
  spellPlayer.spellShop = statSpell;
  spellPlayer.additionalSpellShop = [];
  spellPlayer.hand = [];
  spellPlayer.gold = 0;
  assert.deepEqual(
    getTavernSpellPurchaseQuote(spellState, spellPlayer.id),
    { currency: "gold", cost: 0, affordable: true },
  );
});

test("BG35_MagicItem_930 queues one free Warband-copy Refresh", () => {
  let state = createGame(9440);
  const player = humanPlayer(state);
  const source = definitionMinion(
    state,
    player.shop[0]!.definitionId,
    "copy-refresh-source",
  );
  player.board = [source];
  state = acquireTrinket(state, "BG35_MagicItem_930");
  const acquired = humanPlayer(state);
  const goldBefore = acquired.gold;
  assert.equal(getTavernRefreshQuote(state, acquired.id)?.cost, 0);

  state = gameReducer(state, { type: "REFRESH_SHOP" });
  const refreshed = humanPlayer(state);
  assert.equal(refreshed.gold, goldBefore);
  assert.equal(refreshed.lastHelpfulRefreshKind, "warbandCopies");
  assert.ok(
    refreshed.shop.some(
      (minion) => minion.definitionId === source.definitionId,
    ),
  );
  assert.equal(
    refreshed.trinketCounters[trinketForCard("BG35_MagicItem_930").id],
    0,
  );
});

import {FROSTLAMP_SEASON_ID as REFRESH_F} from "../lib/game/frostlamp-season.ts";
import {S15_V213_ROSTER_VERSION as REFRESH_OLD} from "../lib/game/s15-rotation-v213.ts";
import {S15_V214_ROSTER_VERSION as REFRESH_NEW,S15_STEIN_ID as STEIN,S15_CHEESE_WHEEL_ID as WHEEL,S15_CURSED_CRYSTAL_ID as CRYSTAL,refreshEconomyPrice,cursedCrystalValue} from "../lib/game/s15-rotation-v214.ts";
import {getTrinketDefinition} from "../lib/game/engine.ts";
import {getTrinketAliasKind} from "../lib/game/lobby-systems.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
function refreshEconomyGame(v:typeof REFRESH_NEW|typeof REFRESH_OLD):GameState{
 const s=createGame(1,1000,REFRESH_F,v);s.round=6;s.lobbySystemsEnabled=false;s.systemEventId=null;
 for(const p of s.players){p.heroPowerId=null;p.heroPowerCounters={};p.freeRefreshes=0;p.trinketIds=[];p.trinketCounters={};p.board=[];p.hand=[];}
 return s;
}
function buyRefreshEconomy(s:GameState,cardId:string,gold:number):GameState{
 const t=trinketForCard(cardId),p=humanPlayer(s);p.gold=gold;
 s.pendingInteraction={kind:"trinketChoice",interactionId:"v214-"+cardId,playerId:p.id,sourceInstanceId:"v214",trinketTier:t.tier,optionIds:[t.id]};
 return gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:t.id});
}
function reloadRefreshEconomy(s:GameState):GameState{const n=normalizePersistedGameState(JSON.parse(JSON.stringify(s)));assert.ok(n);return n as GameState;}
function nextRefreshEconomyTurn(s:GameState):GameState{s=gameReducer(s,{type:"END_TURN"});assert.equal(s.phase,"combat");s=gameReducer(s,{type:"CONTINUE"});assert.equal(s.phase,"recruit");return s;}
test("v214 actual Crystal old/new fee, two paid and one free refresh, temporary stack cleared when frozen and one fresh automatic pulse",()=>{
 for(const v of [REFRESH_NEW,REFRESH_OLD] as const){
  const fee=refreshEconomyPrice(CRYSTAL,v),n=cursedCrystalValue(v),d=trinketForCard(CRYSTAL);
  let s=refreshEconomyGame(v);if(fee){const bad=buyRefreshEconomy(structuredClone(s),CRYSTAL,fee-1);assert.ok(!humanPlayer(bad).trinketIds.includes(d.id));}
  s=buyRefreshEconomy(s,CRYSTAL,fee);let p=humanPlayer(s);assert.equal(p.gold,0);assert.equal(p.goldSpentThisTurn,fee);assert.equal(getTrinketDefinition(d.id,v).cost,fee);assert.ok(getTrinketDefinition(d.id,v).description.includes("+"+n+"/+"+n));
  s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(humanPlayer(s).tavernMinionAttackBonusThisTurn,0);
  p=humanPlayer(s);p.gold=2;
  for(let i=1;i<=2;i++){s=gameReducer(s,{type:"REFRESH_SHOP"});p=humanPlayer(s);assert.equal(p.tavernMinionAttackBonusThisTurn,n*i);assert.equal(p.tavernMinionHealthBonusThisTurn,n*i);assert.ok(p.shop.every(m=>m.temporaryAttack===n*i&&m.temporaryHealth===n*i));}
  p.freeRefreshes=1;s=gameReducer(s,{type:"REFRESH_SHOP"});p=humanPlayer(s);assert.equal(p.gold,0);assert.equal(p.tavernMinionAttackBonusThisTurn,3*n);assert.equal(p.tavernMinionAttackBonus,0);
  const first=p.shop[0];assert.ok(first);s=reloadRefreshEconomy(s);s=gameReducer(s,{type:"TOGGLE_FREEZE"});s=nextRefreshEconomyTurn(s);p=humanPlayer(s);
  assert.equal(p.tavernMinionAttackBonusThisTurn,0);assert.equal(p.shop.find(x=>x.instanceId===first.instanceId)?.temporaryAttack,0);
  s=nextRefreshEconomyTurn(s);p=humanPlayer(s);assert.equal(p.tavernMinionAttackBonusThisTurn,n);assert.equal(p.tavernMinionHealthBonusThisTurn,n);assert.ok(p.shop.every(x=>x.temporaryAttack===n&&x.temporaryHealth===n));reloadRefreshEconomy(s);
 }
});
test("v214 actual Stein purchase, pooled next-tier claim plus no extra when empty",()=>{
 for(const v of [REFRESH_NEW,REFRESH_OLD] as const){
  const fee=refreshEconomyPrice(STEIN,v),d=trinketForCard(STEIN);let s=refreshEconomyGame(v);
  if(fee){const bad=buyRefreshEconomy(structuredClone(s),STEIN,fee-1);assert.ok(!humanPlayer(bad).trinketIds.includes(d.id));}
  s=buyRefreshEconomy(s,STEIN,fee);let p=humanPlayer(s);assert.equal(p.gold,0);assert.equal(p.goldSpentThisTurn,fee);assert.equal(getTrinketDefinition(d.id,v).cost,fee);
  p.tavernTier=2;p.freeRefreshes=1;const before=structuredClone(s.pool);s=gameReducer(s,{type:"REFRESH_SHOP"});p=humanPlayer(s);const extra=p.shop.filter(m=>m.tier===3);
  assert.equal(extra.length,1);assert.equal(extra[0].poolCopies,1);assert.equal(before[extra[0].definitionId]-s.pool[extra[0].definitionId],1);assert.equal(p.gold,0);
  s=reloadRefreshEconomy(s);for(const id of Object.keys(s.pool))if(getMinionDefinition(id).tier===3)s.pool[id]=0;
  // Return the actual prior pooled extra by buying it, then set its ordinary stock empty.
  p=humanPlayer(s);p.gold=3;const target=p.shop.find(x=>x.tier===3);assert.ok(target);s=gameReducer(s,{type:"BUY_MINION",shopIndex:p.shop.indexOf(target)});assert.ok(humanPlayer(s).hand.some(x=>x.kind==="minion"&&x.definitionId===target.definitionId));
  p=humanPlayer(s);p.freeRefreshes=1;s=gameReducer(s,{type:"REFRESH_SHOP"});assert.ok(humanPlayer(s).shop.every(x=>x.tier<=2));reloadRefreshEconomy(s);
 }
});
test("v214 actual Cheese Wheel price, four manual refreshes including a free one, no automatic progress, permanent growth",()=>{
 for(const v of [REFRESH_NEW,REFRESH_OLD] as const){
  const fee=refreshEconomyPrice(WHEEL,v),d=trinketForCard(WHEEL);let s=refreshEconomyGame(v);s.round=9;
  if(fee){const bad=buyRefreshEconomy(structuredClone(s),WHEEL,fee-1);assert.ok(!humanPlayer(bad).trinketIds.includes(d.id));}
  s=buyRefreshEconomy(s,WHEEL,fee);let p=humanPlayer(s);assert.equal(p.gold,0);assert.equal(p.goldSpentThisTurn,fee);assert.equal(p.tavernMinionAttackBonus,2);assert.equal(getTrinketDefinition(d.id,v).cost,fee);
  p.gold=1;p.freeRefreshes=1;s=gameReducer(s,{type:"REFRESH_SHOP"});s=gameReducer(s,{type:"REFRESH_SHOP"});p=humanPlayer(s);assert.equal(p.trinketCounters[d.id],2);assert.equal(p.gold,0);
  s=reloadRefreshEconomy(s);s=nextRefreshEconomyTurn(s);p=humanPlayer(s);assert.equal(p.trinketCounters[d.id],2);assert.equal(p.tavernMinionAttackBonus,2);
  p.gold=2;s=gameReducer(s,{type:"REFRESH_SHOP"});s=gameReducer(s,{type:"REFRESH_SHOP"});p=humanPlayer(s);assert.equal(p.trinketCounters[d.id],0);assert.equal(p.tavernMinionAttackBonus,3);assert.equal(p.tavernMinionHealthBonus,3);assert.equal(p.tavernMinionAttackBonusThisTurn,0);reloadRefreshEconomy(s);
 }
});
test("v214 actual Souvenir copied Wheel separate four-refresh counters and cumulative permanent aura",()=>{
 for(const v of [REFRESH_NEW,REFRESH_OLD] as const){
  let s=acquireTrinket(refreshEconomyGame(v),"BG30_MagicItem_888");s.round=9;s=buyRefreshEconomy(s,WHEEL,10);
  let p=humanPlayer(s);const ids=p.trinketIds.filter(x=>getTrinketDefinition(x,v).cardId===WHEEL);assert.equal(ids.length,2);assert.equal(ids.filter(x=>getTrinketAliasKind(x)==="souvenirCopy").length,1);assert.equal(p.tavernMinionAttackBonus,4);
  p.gold=4;for(let i=0;i<4;i++)s=gameReducer(s,{type:"REFRESH_SHOP"});p=humanPlayer(s);assert.deepEqual(ids.map(id=>p.trinketCounters[id]),[0,0]);assert.equal(p.tavernMinionAttackBonus,6);assert.equal(p.tavernMinionHealthBonus,6);reloadRefreshEconomy(s);
 }
});
test("v214 actual Mystery Cube replacement exposes both eligible Lesser refresh identities old/new",()=>{
 for(const v of [REFRESH_NEW,REFRESH_OLD] as const)for(const card of [STEIN,CRYSTAL]){
  const d=trinketForCard(card);let found:GameState|undefined;
  for(let i=1;i<=256;i++){const q=refreshEconomyGame(v);q.rngState=Math.imul(i,0x9e3779b1)>>>0;q.lobbySystemsEnabled=true;q.systemEventId="system-event-sandglass";
   assert.ok(q.activeTribes.includes("demon"));const demon=activeTribeDefinition(q,"demon");humanPlayer(q).board=[definitionMinion(q,demon.id,"v214-cube-demon-a"),definitionMinion(q,demon.id,"v214-cube-demon-b")];
   const n=acquireTrinket(q,"BG30_MagicItem_703");if(n.pendingInteraction?.kind==="trinketChoice"&&n.pendingInteraction.optionIds.includes(d.id)){found=n;break;}}
  assert.ok(found?.pendingInteraction?.kind==="trinketChoice",card);const gold=humanPlayer(found).gold;
  let s=gameReducer(found,{type:"RESOLVE_INTERACTION",interactionId:found.pendingInteraction.interactionId,optionInstanceId:d.id});let p=humanPlayer(s);const alias=p.trinketIds.find(x=>getTrinketAliasKind(x)==="mysteryCubeReplacement");assert.ok(alias);assert.equal(getTrinketDefinition(alias,v).cardId,card);assert.equal(p.gold,gold);
  p.freeRefreshes=1;p.tavernTier=2;s=gameReducer(s,{type:"REFRESH_SHOP"});p=humanPlayer(s);if(card===STEIN)assert.ok(p.shop.some(x=>x.tier===3));else assert.equal(p.tavernMinionAttackBonusThisTurn,cursedCrystalValue(v));reloadRefreshEconomy(s);
 }
});
test("v214 controlled native legal zero-gold acquisition and refresh on each of seven formal seats, no policy promotion",()=>{
 for(let seat=1;seat<=7;seat++){
  let s=refreshEconomyGame(REFRESH_NEW);for(const p of s.players)p.isHuman=false;s.humanPlayerId=s.players[seat].id;
  const card=[STEIN,CRYSTAL,WHEEL][seat%3],d=trinketForCard(card);if(card===WHEEL)s.round=9;
  s=buyRefreshEconomy(s,card,0);let p=humanPlayer(s);assert.ok(p.trinketIds.includes(d.id));assert.equal(p.gold,0);
  p.tavernTier=2;p.freeRefreshes=1;s=gameReducer(s,{type:"REFRESH_SHOP"});p=humanPlayer(s);
  if(card===STEIN)assert.ok(p.shop.some(x=>x.tier===3));else if(card===CRYSTAL)assert.equal(p.tavernMinionAttackBonusThisTurn,2);else assert.equal(p.trinketCounters[d.id],1);
  reloadRefreshEconomy(s);
 }
});

import {S15_V215_ROSTER_VERSION as MAG_NEW,magneticEconomyPrice,S15_ELECTRODE_ID as ELECTRODE,S15_ACCORD_PORTRAIT_ID as ACCORD,S15_SCRAPER_STICKER_ID as SCRAPER} from "../lib/game/s15-rotation-v215.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
function magneticGame(v:typeof MAG_NEW|typeof REFRESH_NEW):GameState{
 const seed=gameWithActiveTribe("mech",9412).seed;
 const s=createGame(seed,1000,REFRESH_F,v);assert.ok(s.activeTribes.includes("mech"));
 s.round=6;s.lobbySystemsEnabled=false;s.systemEventId=null;
 for(const p of s.players){p.heroPowerId=null;p.heroPowerCounters={};p.freeRefreshes=0;p.trinketIds=[];p.trinketCounters={};p.board=[];p.hand=[];}
 const p=humanPlayer(s);p.tavernTier=6;return s;
}
function buyMagnetic(s:GameState,card:string,gold:number):GameState{
 const d=trinketForCard(card);assert.ok(isV170TrinketAvailable(s.contentVersion,card));
 s.round=d.tier==="greater"?9:6;return buyRefreshEconomy(s,card,gold);
}
test("v215 quoted and settled three fees, insufficient gold rejected, old save frozen; real seven seat acquisitions",()=>{
 for(const v of [MAG_NEW,REFRESH_NEW] as const)for(const card of [ELECTRODE,ACCORD,SCRAPER]){
  const fee=magneticEconomyPrice(card,v),d=trinketForCard(card);const s=magneticGame(v);
  assert.equal(getTrinketDefinition(d.id,v).cost,fee);
  const rejected=buyMagnetic(structuredClone(s),card,fee-1);assert.ok(!humanPlayer(rejected).trinketIds.includes(d.id));
  const paid=buyMagnetic(s,card,fee);assert.equal(humanPlayer(paid).gold,0);assert.equal(humanPlayer(paid).goldSpentThisTurn,fee);assert.ok(humanPlayer(paid).trinketIds.includes(d.id));reloadRefreshEconomy(paid);
 }
 for(let seat=1;seat<8;seat++){
  const s=magneticGame(MAG_NEW);for(const p of s.players)p.isHuman=false;s.humanPlayerId=s.players[seat].id;s.players[seat].tavernTier=6;
  const card=[SCRAPER,ELECTRODE,ACCORD][seat%3],fee=magneticEconomyPrice(card,MAG_NEW),paid=buyMagnetic(s,card,fee);
  assert.ok(humanPlayer(paid).trinketIds.includes(trinketForCard(card).id));assert.equal(humanPlayer(paid).goldSpentThisTurn,fee);reloadRefreshEconomy(paid);
 }
});
test("v215 actual Electrode refresh extra true pooled magnetic Mech and 2g purchase; old behavior retained",()=>{
 for(const v of [MAG_NEW,REFRESH_NEW] as const){
  let s=buyMagnetic(magneticGame(v),ELECTRODE,magneticEconomyPrice(ELECTRODE,v));let p=humanPlayer(s);p.gold=3;
  s=gameReducer(s,{type:"REFRESH_SHOP"});p=humanPlayer(s);const i=p.shop.length-1,m=p.shop[i];assert.equal(p.shop.length,7);assert.ok(getMinionDefinition(m.definitionId).magnetic);assert.equal(m.poolCopies,1);assert.equal(getMinionPurchaseCost(s,p.id,i),2);
  s=gameReducer(s,{type:"BUY_MINION",shopIndex:i});p=humanPlayer(s);assert.equal(p.gold,0);assert.ok(p.hand.some(c=>c.instanceId===m.instanceId));reloadRefreshEconomy(s);
 }
});
test("v215 actual Scraper initial and next turn pooled Magnetic reward, paid/free hand behavior",()=>{
 for(const v of [MAG_NEW,REFRESH_NEW] as const){
  let s=magneticGame(v);const before={...s.pool};s=buyMagnetic(s,SCRAPER,magneticEconomyPrice(SCRAPER,v));let p=humanPlayer(s);const m=p.hand[0];assert.ok(m?.kind==="minion"&&getMinionDefinition(m.definitionId).magnetic);assert.equal(m.poolCopies,1);assert.equal(before[m.definitionId]-s.pool[m.definitionId],1);
  s=nextRefreshEconomyTurn(reloadRefreshEconomy(s));p=humanPlayer(s);const minions=p.hand.filter(x=>x.kind==="minion");assert.equal(minions.length,2);assert.ok(minions.every(x=>getMinionDefinition(x.definitionId).magnetic));assert.deepEqual(p.hand.filter(x=>x.kind!=="minion").map(x=>x.definitionId),["frostlamp-kindling"]);reloadRefreshEconomy(s);
 }
});
test("v215 actual portrait pays only once for distinct edge Mechs; legitimate Souvenir copy repeats",()=>{
 for(const v of [MAG_NEW,REFRESH_NEW] as const)for(const copy of [false,true]){
  let s=magneticGame(v);if(copy){s=acquireTrinket(s,"BG30_MagicItem_888");humanPlayer(s).goldSpentThisTurn=0;}
  s=buyMagnetic(s,ACCORD,magneticEconomyPrice(ACCORD,v));const p=humanPlayer(s),d=activeTribeDefinition(s,"mech",x=>x.tribe==="mech"&&!x.magnetic);
  const one=definitionMinion(s,d.id,"r247-left"),two=definitionMinion(s,d.id,"r247-right");p.board=[one,two];assert.equal(p.gold,0);assert.equal(p.trinketIds.filter(id=>getTrinketDefinition(id,v).cardId===ACCORD).length,copy?2:1);
  s=gameReducer(reloadRefreshEconomy(s),{type:"END_TURN"});assert.equal(s.phase,"combat");
  for(const m of humanPlayer(s).board){assert.equal(m.attachments.filter(a=>a.definitionId==="BG26_147").length,copy?2:1);}
  reloadRefreshEconomy(s);
 }
});

import {S15_V217_ROSTER_VERSION as RECRUIT_NEW,recruitEconomyPrice,bobBleheadGold,S15_BOB_BLEHEAD_ID as BOB,S15_MUSIC_BOX_ID as MUSIC,S15_REFLECTIVE_PENDANT_ID as PENDANT} from "../lib/game/s15-rotation-v217.ts";
import {S15_V216_ROSTER_VERSION as RECRUIT_OLD} from "../lib/game/s15-rotation-v216.ts";
function recruitGame(v:typeof RECRUIT_NEW|typeof RECRUIT_OLD):GameState{
 const s=createGame(2027817896,1000,REFRESH_F,v);
 s.round=6;s.lobbySystemsEnabled=false;s.systemEventId=null;
 for(const p of s.players){p.heroPowerId=null;p.heroPowerCounters={};p.freeRefreshes=0;p.trinketIds=[];p.trinketCounters={};p.board=[];p.hand=[];}
 humanPlayer(s).tavernTier=4;return s;
}
test("v217 actual three recruitment fees, Bob reward and insufficient funds, historical and seven legal seats",()=>{
 for(const v of [RECRUIT_NEW,RECRUIT_OLD] as const)for(const card of [BOB,MUSIC,PENDANT]){
  const fee=recruitEconomyPrice(card,v),d=trinketForCard(card),s=recruitGame(v);
  assert.ok(isV170TrinketAvailable(v,card));assert.equal(getTrinketDefinition(d.id,v).cost,fee);
  if(fee){const rejected=buyRefreshEconomy(structuredClone(s),card,fee-1);assert.ok(!humanPlayer(rejected).trinketIds.includes(d.id));}
  const paid=buyRefreshEconomy(s,card,fee);assert.equal(humanPlayer(paid).gold,card===BOB?bobBleheadGold(v):0);assert.equal(humanPlayer(paid).goldSpentThisTurn,fee);assert.ok(humanPlayer(paid).trinketIds.includes(d.id));reloadRefreshEconomy(paid);
 }
 for(let i=1;i<8;i++){const s=recruitGame(RECRUIT_NEW);for(const p of s.players)p.isHuman=false;s.humanPlayerId=s.players[i].id;
  const card=[BOB,MUSIC,PENDANT][i%3],cost=recruitEconomyPrice(card,RECRUIT_NEW),n=buyRefreshEconomy(s,card,cost);assert.equal(humanPlayer(n).goldSpentThisTurn,cost);assert.equal(humanPlayer(n).gold,card===BOB?3:0);assert.ok(humanPlayer(n).trinketIds.includes(trinketForCard(card).id));reloadRefreshEconomy(n);}
});
test("v217 Bob actual reward once and pooled ordinary Tier3+ filter; custom tier-match exception unchanged",()=>{
 for(const v of [RECRUIT_NEW,RECRUIT_OLD] as const){
  let s=buyRefreshEconomy(recruitGame(v),BOB,0);let p=humanPlayer(s);assert.equal(p.gold,bobBleheadGold(v));assert.equal(p.goldSpentThisTurn,0);
  s=gameReducer(s,{type:"REFRESH_SHOP"});p=humanPlayer(s);assert.ok(p.shop.length>0&&p.shop.every(m=>m.tier>=3&&m.tier<=4&&m.poolCopies===1));assert.equal(p.gold,bobBleheadGold(v)-1);
  s=reloadRefreshEconomy(s);p=humanPlayer(s);p.tavernTier=2;p.freeRefreshes=1;s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(humanPlayer(s).shop.length,0);
  p=humanPlayer(s);p.systemEventCounters.tierMatchOnly=1;p.freeRefreshes=1;s=gameReducer(s,{type:"REFRESH_SHOP"});assert.ok(humanPlayer(s).shop.length>0&&humanPlayer(s).shop.every(m=>m.tier===2));
  reloadRefreshEconomy(s);
 }
});
test("v217 Music Box actual pooled Battlecry initial/next turn and no phantom full hand or empty pool",()=>{
 for(const v of [RECRUIT_NEW,RECRUIT_OLD] as const){
  let s=recruitGame(v);const fee=recruitEconomyPrice(MUSIC,v),before={...s.pool};s=buyRefreshEconomy(s,MUSIC,fee);const m=humanPlayer(s).hand[0];assert.ok(m?.kind==="minion"&&m.poolCopies===1);assert.equal(before[m.definitionId]-s.pool[m.definitionId],1);
  const d=getMinionDefinition(m.definitionId);assert.ok(d.battlecry||d.interactiveBattlecry||d.printedMechanics?.includes("BATTLECRY"));
  s=nextRefreshEconomyTurn(reloadRefreshEconomy(s));const ms=humanPlayer(s).hand.filter(x=>x.kind==="minion");assert.equal(ms.length,2);assert.ok(ms.every(x=>x.poolCopies===1));reloadRefreshEconomy(s);
  for(const full of [true,false]){const q=recruitGame(v),p=humanPlayer(q);if(full)p.hand=Array.from({length:10},(_,i)=>tavernSpell("tavern-spell-tavern-coin","r249-full"+i));else for(const id of Object.keys(q.pool))q.pool[id]=0;
   const pool={...q.pool},hand=structuredClone(p.hand),n=buyRefreshEconomy(q,MUSIC,fee);assert.deepEqual(humanPlayer(n).hand,hand);assert.deepEqual(n.pool,pool);}
 }
});
test("v217 actual Reflective Pendant plain generated copy, golden buffed source and no board/full hand",()=>{
 for(const v of [RECRUIT_NEW,RECRUIT_OLD] as const){
  const fee=recruitEconomyPrice(PENDANT,v);let s=recruitGame(v),p=humanPlayer(s);const d=activeTribeDefinition(s,"quilboar",x=>x.id==="BG20_100");
  const source=definitionMinion(s,d.id,"r249-gold-source");source.golden=true;source.attack=99;source.health=88;source.bloodGemAttack=20;source.bloodGemHealth=30;p.board=[source];const pool={...s.pool};
  s=buyRefreshEconomy(s,PENDANT,fee);p=humanPlayer(s);const m=p.hand[0];assert.ok(m?.kind==="minion");assert.equal(m.definitionId,source.definitionId);assert.equal(m.golden,false);assert.equal(m.attack,d.attack);assert.equal(m.health,d.health);assert.equal(m.poolCopies,0);assert.equal(m.bloodGemAttack,0);assert.equal(m.bloodGemHealth,0);assert.deepEqual(s.pool,pool);
  s=nextRefreshEconomyTurn(reloadRefreshEconomy(s));const copies=humanPlayer(s).hand.filter(x=>x.kind==="minion");assert.equal(copies.length,2);assert.ok(copies.every(x=>x.definitionId===d.id&&!x.golden&&x.poolCopies===0&&x.attack===d.attack&&x.health===d.health));reloadRefreshEconomy(s);
  for(const full of [true,false]){const q=recruitGame(v),p=humanPlayer(q);if(full){p.board=[definitionMinion(q,d.id,"r249-block-source")];p.hand=Array.from({length:10},(_,i)=>tavernSpell("tavern-spell-tavern-coin","r249-block"+i));}
   const hand=structuredClone(p.hand),pool={...q.pool},n=buyRefreshEconomy(q,PENDANT,fee);assert.deepEqual(humanPlayer(n).hand,hand);assert.deepEqual(n.pool,pool);}
 }
});
test("v217 actually offered Mystery Cube replacements acquire new/old recruitment economy effects for no additional fee",()=>{
 for(const v of [RECRUIT_NEW,RECRUIT_OLD] as const)for(const card of [BOB,MUSIC,PENDANT]){
  const d=trinketForCard(card);let found:GameState|undefined;
  for(let i=1;i<=256;i++){const q=recruitGame(v);q.rngState=Math.imul(i,0x9e3779b1)>>>0;q.lobbySystemsEnabled=true;q.systemEventId="system-event-sandglass";humanPlayer(q).board=[definitionMinion(q,"BG20_100","r249-cube-source")];const n=acquireTrinket(q,"BG30_MagicItem_703");if(n.pendingInteraction?.kind==="trinketChoice"&&n.pendingInteraction.optionIds.includes(d.id)){found=n;break;}}
  assert.ok(found?.pendingInteraction?.kind==="trinketChoice",card);const gold=humanPlayer(found).gold,spent=humanPlayer(found).goldSpentThisTurn;
  const n=gameReducer(found,{type:"RESOLVE_INTERACTION",interactionId:found.pendingInteraction.interactionId,optionInstanceId:d.id}),p=humanPlayer(n);const alias=p.trinketIds.find(x=>getTrinketAliasKind(x)==="mysteryCubeReplacement");assert.ok(alias);assert.equal(getTrinketDefinition(alias,v).cardId,card);assert.equal(p.gold,gold+(card===BOB?bobBleheadGold(v):0));assert.equal(p.goldSpentThisTurn,spent);if(card!==BOB)assert.ok(p.hand.some(x=>x.kind==="minion"&&x.poolCopies===(card===MUSIC?1:0)));reloadRefreshEconomy(n);
 }
});
