import {S15_V241_ROSTER_VERSION} from "../lib/game/s15-rotation-v241.ts";
import {S15_V163_ROSTER_VERSION} from "../lib/game/s15-rotation-v163.ts";
import {advanceHeadlessGameWithBonusKeywordGainDiagnostics} from "../lib/game/engine.ts";
import * as targetedBuffClassifier from "../scripts/diagnose-ai-targeted-buff-retention.ts";
import {classifyPaidCycle,extractPaidCycles} from "../scripts/diagnose-ai-paid-cycle-value.ts";
import {summarizePaidMinionJourney,verifyPaidMinionJourneyArchive} from "../scripts/diagnose-ai-paid-minion-journey.ts";
import assert from "node:assert/strict";
import test from "node:test";
import { createHash } from "node:crypto";
import {traceRecruitCombatSide,summarizeCombatLineage,verifyCombatLineageArchive} from "../scripts/diagnose-ai-recruit-combat-lineage.ts";
import { summarizeSpellEngineSequences } from "../scripts/ai-spell-engine-sequence-summary.ts";

import { getSpellcraftDefinition } from "../lib/game/spellcraft.ts";
import { getTavernSpellDefinition } from "../lib/game/tavern-spells.ts";
import { S15_AUTO_ASSEMBLER_ID, S15_AUTOMATON_ID } from "../lib/game/s15-rotation-v63.ts";
import { S15_PERFECT_VISION_ID } from "../lib/game/s15-rotation-v62.ts";
import {S15_GOLDRINN_ID,S15_V73_ROSTER_VERSION} from "../lib/game/s15-rotation-v73.ts";
import { S15_BOTANIST_ID } from "../lib/game/s15-rotation-v71.ts";
import { getMinionDefinition, CURRENT_ROSTER_VERSION, LIVE_ROSTER_VERSION, S15_V95_ROSTER_VERSION, S15_V96_ROSTER_VERSION, S15_V97_ROSTER_VERSION, S15_V98_ROSTER_VERSION, S15_V99_ROSTER_VERSION, S15_V111_ROSTER_VERSION, S15_V112_ROSTER_VERSION, S15_V129_ROSTER_VERSION } from "../lib/game/content.ts";
import {
  AI_LIVE_POLICY_GENERATION,
  getAiPolicyGeneration,
  getAiStrategyProfile,
  shouldAiUpgrade,
  usesLateGameAiPolicy,
  withAiPolicyGenerationOverrides,
  type AiPolicyGeneration,
} from "../lib/game/ai.ts";
import {
  createGame,
  diagnoseAiHeldBattlecryCycle,
  diagnoseAiChromadrakeReplacement,
  advanceHeadlessGameWithChromadrakeReplacementDiagnostics,
  advanceHeadlessGameWithHeldBattlecryCycleDiagnostics,
  advanceHeadlessGame,
  advanceHeadlessGameWithRecruitFlowDiagnostics,
  advanceHeadlessGameWithEndTurnSourceDiagnostics,
  advanceHeadlessGameWithHandCapacityDiagnostics,
  advanceHeadlessGameWithRecruitStopDiagnostics,
  advanceHeadlessGameWithHandSaleSettlementDiagnostics,
  createAiFreezeSettlementSession,
  advanceHeadlessGameWithSpellcraftTargetDiagnostics,
  advanceHeadlessGameWithBlessingTargetDiagnostics,
  advanceHeadlessGameWithTavernConversionDiagnostics,
  advanceHeadlessGameWithSpellEngineSequenceDiagnostics,
  advanceHeadlessGameWithAssemblerDiagnostics,
  advanceHeadlessGameWithOpenSlotGrowthDiagnostics,
  advanceHeadlessGameWithGrowthReplacementDiagnostics,
  advanceHeadlessGameWithUpgradePressureDiagnostics,
  advanceHeadlessGameWithRefreshConversionDiagnostics,
  advanceHeadlessGameWithResourceSpellDiagnostics,
  advanceHeadlessGameWithMinionResourceDiagnostics,
  createAiMinionJourneySession,
  createAiPaidMinionJourneySession,
  advanceHeadlessGameWithVisibleTripleBundleDiagnostics,
  advanceHeadlessGameWithTwoReplacementDiagnostics,
  type AiTwoReplacementDiagnostic,
  type AiVisibleTripleBundleDiagnostic,
  type AiMinionJourneyDiagnostic,
  type AiMinionResourceDiagnostic,
  type AiResourceSpellDiagnostic,
  type AiRefreshConversionDiagnostic,
  gameTransition,
  scoreMinionForAi,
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
    tribes: [...(definition.tribes ?? [])],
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
    alwaysAttacksLowestAttack: definition.alwaysAttacksLowestAttack === true,
    description: definition.description,
    effectCounters: {},
    bloodGemAttack: 0,
    bloodGemHealth: 0,
    suppressedBloodGemAttack: 0,
    suppressedBloodGemHealth: 0,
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

function playerById(state: GameState, playerId = "player-1"): PlayerState {
  const player = state.players.find((candidate) => candidate.id === playerId);
  assert.ok(player);
  return player;
}

/** One living Tavern 6 AI (player-1, balanced) against the idle human seat. */
function lateRecruit(seed: number, rosterVersion: import("../lib/game/content.ts").PlayableRosterVersion = CURRENT_ROSTER_VERSION): { state: GameState; player: PlayerState } {
  const state = createGame(seed,undefined,undefined,rosterVersion);
  state.round = 12;
  state.lobbySystemsEnabled = false;
  state.systemEventId = null;
  state.pendingInteraction = null;
  for (const player of state.players) {
    player.alive = player.isHuman || player.id === "player-1";
    player.health = player.alive ? 40 : 0;
    player.armor = 0;
    player.gold = 0;
    player.board = [];
    player.hand = [];
    player.shop = [];
    player.spellShop = null;
    player.additionalSpellShop = [];
    player.frozen = false;
    player.lastOpponentId = undefined;
  }
  for (const definitionId of Object.keys(state.pool)) {
    state.pool[definitionId] = 0;
  }
  const player = playerById(state);
  player.tavernTier = 6;
  return { state, player };
}

// Spent Battlecries and distinct tribes keep these fixtures free of pair,
// synergy and growth credit, so each test isolates one late-game rule.
const PLAIN_BODY_DEFINITIONS = [
  "BG24_009",
  "BG26_135",
  "BG31_815",
  "BG35_801",
  "BG32_330",
  "BG20_100",
  "BG27_002",
] as const;

function plainBodies(
  count: number,
  stats: number,
  excludedDefinitionId?: string,
): BoardMinionInstance[] {
  return PLAIN_BODY_DEFINITIONS.filter(
    (definitionId) => definitionId !== excludedDefinitionId,
  )
    .slice(0, count)
    .map((definitionId, index) =>
      minion(definitionId, `plain-${index}`, { attack: stats, health: stats }),
    );
}

function recruitWith(
  state: GameState,
  generation: AiPolicyGeneration,
): PlayerState {
  const transition = withAiPolicyGenerationOverrides(
    new Map([["player-1", generation]]),
    () => gameTransition(state, { type: "END_TURN" }),
  );
  assert.equal(transition.accepted, true);
  return playerById(transition.state);
}

test("policy generation overrides are scoped, validated and restored", () => {
  assert.equal(AI_LIVE_POLICY_GENERATION, "late-game-v6");
  assert.equal(getAiPolicyGeneration("player-3"), "late-game-v6");
  assert.equal(usesLateGameAiPolicy("player-3"), true);

  const observed = withAiPolicyGenerationOverrides(
    new Map([["player-3", "composition-v5"]]),
    () => {
      assert.equal(getAiPolicyGeneration("player-4"), "late-game-v6");
      assert.throws(
        () => withAiPolicyGenerationOverrides(new Map(), () => undefined),
        /cannot be nested/,
      );
      return getAiPolicyGeneration("player-3");
    },
  );
  assert.equal(observed, "composition-v5");
  assert.equal(getAiPolicyGeneration("player-3"), "late-game-v6");

  assert.throws(
    () =>
      withAiPolicyGenerationOverrides(
        new Map([["seat-9", "composition-v5"]]),
        () => undefined,
      ),
    /unknown seat/,
  );
  assert.throws(
    () =>
      withAiPolicyGenerationOverrides(
        new Map([["player-1", "video-v4" as AiPolicyGeneration]]),
        () => undefined,
      ),
    /unknown AI policy generation/,
  );
  assert.throws(
    () => withAiPolicyGenerationOverrides(new Map(), async () => undefined),
    /must be synchronous/,
  );
  assert.throws(
    () =>
      withAiPolicyGenerationOverrides(
        new Map([["player-1", "composition-v5"]]),
        () => {
          throw new Error("candidate failed");
        },
      ),
    /candidate failed/,
  );
  assert.equal(getAiPolicyGeneration("player-1"), "late-game-v6");
});

test("late AI values an undead offer at the army stats it receives on purchase", () => {
  const setup = (armyBonus: number) => {
    const { state, player } = lateRecruit(0xac300);
    player.gold = 3;
    player.undeadArmyAttackBonus = armyBonus;
    player.undeadArmyHealthBonus = armyBonus;
    player.board = plainBodies(7, 14);
    player.shop = [minion("BG28_309", "offered-undead")];
    return { state, player };
  };

  const { state, player } = setup(20);
  const offer = player.shop[0];
  const v5Score = withAiPolicyGenerationOverrides(
    new Map([["player-1", "composition-v5"]]),
    () => scoreMinionForAi(player, offer),
  );
  assert.ok(
    scoreMinionForAi(player, offer) - v5Score >= 40,
    "the +20/+20 army bonus is part of the offer's value",
  );
  const before = structuredClone(state);

  const late = recruitWith(state, "late-game-v6");
  const bought = late.board.find((card) => card.instanceId === "offered-undead");
  assert.ok(bought, "the undead offer replaces a smaller plain body");
  assert.deepEqual([bought.attack, bought.health], [25, 22]);
  assert.equal(late.board.length, 7);
  assert.deepEqual(state, before, "the transition must not mutate its input");

  const legacy = recruitWith(setup(20).state, "composition-v5");
  assert.equal(
    legacy.board.some((card) => card.instanceId === "offered-undead"),
    false,
    "the previous generation judged the offer by its bare shop stats",
  );
  const noArmy = recruitWith(setup(0).state, "late-game-v6");
  assert.equal(
    noArmy.board.some((card) => card.instanceId === "offered-undead"),
    false,
    "without an army bonus the small offer stays in the Tavern",
  );
});

test("late AI swaps in a slightly better held minion without a purchase margin", () => {
  const setup = () => {
    const { state, player } = lateRecruit(0xac301);
    const held = minion("BG26_805", "held-beast", { attack: 16, health: 16 });
    player.board = plainBodies(7, 15);
    player.hand = [held];
    return { state, player, held };
  };
  const { player, held } = setup();
  const weakest = Math.min(
    ...player.board.map((card) => scoreMinionForAi(player, card)),
  );
  const advantage = scoreMinionForAi(player, held) - weakest;
  assert.ok(
    advantage > 0 &&
      advantage < getAiStrategyProfile("player-1").replacementMargin,
    "fixture keeps the held card inside the old purchase margin",
  );

  const late = recruitWith(setup().state, "late-game-v6");
  assert.equal(late.hand.length, 0);
  assert.ok(late.board.some((card) => card.instanceId === "held-beast"));
  assert.equal(late.board.length, 7);

  const legacy = recruitWith(setup().state, "composition-v5");
  assert.deepEqual(legacy.hand.map((card) => card.instanceId), ["held-beast"]);
});

test("late AI replaces spent tier-one filler with a current-tier card of similar score", () => {
  const setup = () => {
    const { state, player } = lateRecruit(0xac302);
    player.gold = 3;
    player.board = [
      minion("BG26_135", "spent-filler", { attack: 9, health: 9 }),
      ...plainBodies(6, 20, "BG26_135"),
    ];
    player.shop = [minion("BG35_123", "tier-five-offer")];
    return { state, player };
  };
  const { player } = setup();
  assert.ok(
    scoreMinionForAi(player, player.shop[0]) <
      scoreMinionForAi(player, player.board[0]),
    "the offer is not better by raw per-card score",
  );

  const late = recruitWith(setup().state, "late-game-v6");
  assert.ok(late.board.some((card) => card.instanceId === "tier-five-offer"));
  assert.equal(late.board.some((card) => card.instanceId === "spent-filler"), false);
  assert.equal(late.board.length, 7);

  const legacy = recruitWith(setup().state, "composition-v5");
  assert.ok(legacy.board.some((card) => card.instanceId === "spent-filler"));
  assert.equal(
    legacy.board.some((card) => card.instanceId === "tier-five-offer"),
    false,
  );
});

test("late AI fills an open slot with the current-tier card", () => {
  const setup = () => {
    const { state, player } = lateRecruit(0xac303);
    player.gold = 3;
    player.board = plainBodies(6, 20);
    player.shop = [
      minion("BG21_018", "tier-two-body", { attack: 10, health: 9 }),
      minion("BG35_123", "tier-five-offer"),
    ];
    return { state, player };
  };
  const { player } = setup();
  assert.ok(
    scoreMinionForAi(player, player.shop[0]) >
      scoreMinionForAi(player, player.shop[1]),
    "the tier-two body has the higher raw score",
  );

  const late = recruitWith(setup().state, "late-game-v6");
  assert.ok(late.board.some((card) => card.instanceId === "tier-five-offer"));
  assert.equal(late.board.some((card) => card.instanceId === "tier-two-body"), false);

  const legacy = recruitWith(setup().state, "composition-v5");
  assert.ok(legacy.board.some((card) => card.instanceId === "tier-two-body"));
});

test("early-leveling profiles stop rushing Tavern 5 while slower profiles keep their delay", () => {
  const context = (profileId: string, round: number, tavernTier: 3 | 4) => ({
    profile: getAiStrategyProfile(profileId),
    round,
    tavernTier,
    health: 30,
    armor: 0,
    gold: 10,
    upgradeCost: 7,
    boardSize: 7,
    bestShopScore: 10,
    weakestBoardScore: 20,
  });
  const powerLevel = "player-5";
  assert.equal(getAiStrategyProfile(powerLevel).upgradeRoundOffset, -1);
  assert.equal(shouldAiUpgrade(context(powerLevel, 8, 4)), true);
  assert.equal(
    shouldAiUpgrade({ ...context(powerLevel, 8, 4), standardTopTierCurve: true }),
    false,
  );
  assert.equal(
    shouldAiUpgrade({ ...context(powerLevel, 9, 4), standardTopTierCurve: true }),
    true,
  );
  // Tavern 4 keeps the profile's early tempo.
  assert.equal(
    shouldAiUpgrade({ ...context(powerLevel, 5, 3), standardTopTierCurve: true }),
    true,
  );
  const deathrattle = "player-7";
  assert.equal(getAiStrategyProfile(deathrattle).upgradeRoundOffset, 1);
  for (const standardTopTierCurve of [false, true]) {
    assert.equal(
      shouldAiUpgrade({ ...context(deathrattle, 9, 4), standardTopTierCurve }),
      false,
    );
    assert.equal(
      shouldAiUpgrade({ ...context(deathrattle, 10, 4), standardTopTierCurve }),
      true,
    );
  }
});

test("actual recruit stop diagnostic identifies free and rewound refresh but leaves the phase unchanged",()=>{
  for(const expected of ["free","rewind"] as const){
    const {state,player}=lateRecruit(0x6603,LIVE_ROSTER_VERSION);
    for(const seat of state.players)seat.isHuman=false;
    const ids=["BG24_009","BG24_715","s15-BG31_815","BG35_801","BG32_330","BG20_100","BG27_002"];
    const bodies=ids.map((id,i)=>minion(id,"costless-body-"+i,{attack:100,health:100}));
    player.board=expected==="free"?bodies:[...bodies.slice(0,5),minion("s15-BG26_524","dancer"),minion("s15-BG32_873","rewinder")];
    player.gold=1;player.health=20;player.freeRefreshes=expected==="free"?2:0;
    player.heroPowerId=null;player.trinketIds=[];
    for(const id of Object.keys(state.spellPool))state.spellPool[id]=0;
    const input=JSON.stringify(state);let seen=false;
    const measured=advanceHeadlessGameWithRecruitStopDiagnostics(state,obs=>{
      if(obs.profile!==getAiStrategyProfile(player.id).id||obs.boardSize!==7)return;
      assert.equal(obs.costlessSpellWindow,expected);
      assert.equal(obs.gold,1);assert.equal(obs.frozen,false);
      seen=true;
    });
    assert.ok(seen,expected);
    assert.deepEqual(measured,advanceHeadlessGame(state));
    assert.equal(JSON.stringify(state),input);
  }
});

function spellcraftSickRiffFixture(): GameState{
  const {state,player}=lateRecruit(0x6711,LIVE_ROSTER_VERSION);
  player.board=[
    minion("BG23_009","spellcraft-lurker"),
    minion("BG26_505","spellcraft-shaker"),
    minion("BG24_715","largest-body",{attack:100,health:100}),
  ];
  const definition=getSpellcraftDefinition("spellcraft-sick-riffs");
  player.hand=[{kind:"spellcraft",instanceId:"spellcraft-riff",definitionId:definition.id,
    cardId:definition.cardId,name:definition.name,description:definition.description,
    spellFamily:"spellcraft",target:definition.target,effectMultiplier:1}];
  player.gold=0;player.health=30;player.heroPowerId=null;player.trinketIds=[];
  return state;
}

test("actual Spellcraft target observer sees ready copy and permanence and keeps normal game identical",()=>{
  const state=spellcraftSickRiffFixture();
  for(const player of state.players)player.isHuman=false;
  const before=JSON.stringify(state);let count=0;
  const measured=advanceHeadlessGameWithSpellcraftTargetDiagnostics(state,obs=>{
    if(obs.effect!=="sickRiffs")return;
    assert.ok(Object.isFrozen(obs));
    assert.deepEqual([obs.readyPermanent,obs.readyCopies,obs.chosenPermanent,obs.chosenCopy],[1,1,false,false]);
    count++;
  });
  assert.equal(count,1);
  assert.deepEqual(measured,advanceHeadlessGame(state));
  assert.equal(JSON.stringify(state),before);
});

test("v62 AI uses cheap Perfect Vision on a positive friendly target, never a stronger body",()=>{
  for(const safe of [true,false]){
    const {state,player}=lateRecruit(0x6202,LIVE_ROSTER_VERSION);
    player.board=[minion("BG24_715","vision-strong",{attack:100,health:100}),
      minion("BG20_100","vision-other",{attack:safe?4:25,health:safe?4:25})];
    const definition=getTavernSpellDefinition(S15_PERFECT_VISION_ID);
    player.hand=[{kind:"tavernSpell",instanceId:"new-vision-card",definitionId:definition.id,
      cardId:definition.cardId,name:definition.name,description:definition.description,
      tier:definition.tier,cost:definition.cost,target:definition.target,spellFamily:"tavern"}];
    player.gold=0;player.heroPowerId=null;player.trinketIds=[];
    const after=recruitWith(state,"late-game-v6");
    const strong=after.board.find(m=>m.instanceId==="vision-strong")!;
    assert.deepEqual([strong.attack,strong.health],[100,100]);
    const other=after.board.find(m=>m.instanceId==="vision-other")!;
    assert.deepEqual([other.attack,other.health],safe?[20,20]:[25,25]);
    assert.equal(after.hand.some(c=>c.instanceId==="new-vision-card"),!safe);
  }
});

function naturalBlessingFixture():GameState{
  const {state,player}=lateRecruit(0x6204,LIVE_ROSTER_VERSION);
  for(const seat of state.players)seat.isHuman=false;
  player.board=[
    minion("BG24_715","blessing-neutral",{attack:100,health:100}),
    minion("s15-BG34_175","blessing-mech-1"),
    minion("s15-BG33_809","blessing-mech-2"),
  ];
  const definition=getTavernSpellDefinition("s15-tavern-spell-natural-blessing");
  player.hand=[{kind:"tavernSpell",instanceId:"natural-blessing",definitionId:definition.id,
    cardId:definition.cardId,name:definition.name,description:definition.description,
    tier:definition.tier,cost:definition.cost,target:definition.target,spellFamily:"tavern"}];
  player.gold=0;player.heroPowerId=null;player.trinketIds=[];
  return state;
}
test("actual Natural Blessing observer records missed friendly group and leaves actual game identical",()=>{
  const state=naturalBlessingFixture();
  const before=JSON.stringify(state);let count=0;
  const measured=advanceHeadlessGameWithBlessingTargetDiagnostics(state,obs=>{
    assert.ok(Object.isFrozen(obs));
    assert.deepEqual([obs.chosenBoard,obs.bestBoard,obs.chosenHand,obs.chosenNeutral],[0,2,0,true]);
    count++;
  });
  assert.equal(count,1);
  assert.deepEqual(measured,advanceHeadlessGame(state));
  assert.equal(JSON.stringify(state),before);
});

function assemblerAttachmentFixture():GameState{
  const {state,player}=lateRecruit(0x6304,LIVE_ROSTER_VERSION);
  for(const seat of state.players)seat.isHuman=false;
  player.board=[
    minion(S15_AUTOMATON_ID,"assembler-automaton",{attack:100,health:100}),
    minion("s15-BG_BOT_911","assembler-taunt",{taunt:true,divineShield:false,attack:4,health:6}),
    ...plainBodies(5,20),
  ];
  player.hand=[minion(S15_AUTO_ASSEMBLER_ID,"assembler-source")];
  player.gold=0;player.heroPowerId=null;player.trinketIds=[];
  return state;
}

test("actual Auto Assembler observer sees alternative trigger host and keeps normal game identical",()=>{
  const state=assemblerAttachmentFixture(),before=JSON.stringify(state);let count=0;
  const measured=advanceHeadlessGameWithAssemblerDiagnostics(state,obs=>{
    assert.ok(Object.isFrozen(obs));
    assert.deepEqual([obs.automatonCount,obs.chosenAutomaton,obs.alternativeSafeTaunt,obs.alternativeHealth],[1,true,true,6]);
    count++;
  });
  assert.equal(count,1);
  assert.deepEqual(measured,advanceHeadlessGame(state));
  assert.equal(JSON.stringify(state),before);
});

test("actual open-slot growth observer records a held Brann before an observed Battlecry and is noninvasive",()=>{
  const {state,player}=lateRecruit(0x6305,LIVE_ROSTER_VERSION);
  for(const seat of state.players)seat.isHuman=false;
  player.board=plainBodies(4,20);
  player.hand=[minion("BG20_100","growth-battlecry",{attack:100,health:100}),minion("BG_LOE_077","growth-brann")];
  player.gold=0;player.heroPowerId=null;player.trinketIds=[];
  let seen=0;
  const before=JSON.stringify(state);
  const measured=advanceHeadlessGameWithOpenSlotGrowthDiagnostics(state,obs=>{
    assert.ok(Object.isFrozen(obs));
    if(obs.missedBattlecryMultiplier){assert.equal(obs.safeHeld,2);seen++;}
  });
  assert.equal(seen,1);
  assert.deepEqual(measured,advanceHeadlessGame(state));
  assert.equal(JSON.stringify(state),before);
});

test("actual owned full-board replacement observer measures a recurring engine sale without changing play",()=>{
  const {state,player}=lateRecruit(0x6405,LIVE_ROSTER_VERSION);
  for(const seat of state.players)seat.isHuman=false;
  player.board=[minion("s15-BG25_032","sold-peggy"),...plainBodies(6,100)];
  player.hand=[minion("BG26_805","replacement-body",{attack:80,health:80})];
  player.gold=0;player.heroPowerId=null;player.trinketIds=[];
  const before=JSON.stringify(state);let seen=0;
  const measured=advanceHeadlessGameWithGrowthReplacementDiagnostics(state,obs=>{
    assert.ok(Object.isFrozen(obs));
    assert.equal(obs.sourceHasRecurringEngine,true);
    assert.equal(obs.sourceTier,3);
    assert.ok(obs.gain>=0&&Number.isFinite(obs.growthLoss));seen++;
  });
  assert.equal(seen,1);
  assert.deepEqual(measured,advanceHeadlessGame(state));
  assert.equal(JSON.stringify(state),before);
});

test("actual upgrade observer uses own previous completed battle damage and leaves game unchanged",()=>{
  const {state,player}=lateRecruit(0x6504,LIVE_ROSTER_VERSION);
  for(const seat of state.players)seat.isHuman=false;
  player.tavernTier=4;player.gold=18;player.health=30;player.armor=0;
  player.board=plainBodies(7,40);player.heroPowerId=null;player.trinketIds=[];
  const opponent=state.players[0];
  state.lastRoundBattles=[{
    round:state.round-1,playerAId:opponent.id,playerBId:player.id,
    playerAName:opponent.name,playerBName:player.name,isGhost:false,winnerId:opponent.id,
    damageToPlayerA:0,damageToPlayerB:9,playerAHealthBefore:40,playerBHealthBefore:39,
    playerAHealthAfter:40,playerBHealthAfter:30,playerAArmorBefore:0,playerBArmorBefore:0,
    playerAArmorAfter:0,playerBArmorAfter:0,initialBoards:{},finalBoards:{},events:[],
  }];
  const before=JSON.stringify(state);let seen=0;
  const measured=advanceHeadlessGameWithUpgradePressureDiagnostics(state,obs=>{
    if(obs.profile!==getAiStrategyProfile(player.id).id)return;
    assert.ok(Object.isFrozen(obs));assert.equal(obs.previousDamage,9);assert.equal(obs.oldTier,4);seen++;
  });
  assert.equal(seen,1);
  assert.deepEqual(measured,advanceHeadlessGame(state));
  assert.equal(JSON.stringify(state),before);
});

test("actual AI manual refresh pulses close into paid purchases or left-visible outcomes without changing play",()=>{
  const setup=(strong:boolean,version:typeof S15_V241_ROSTER_VERSION|typeof S15_V95_ROSTER_VERSION|typeof S15_V96_ROSTER_VERSION|typeof S15_V97_ROSTER_VERSION|typeof S15_V98_ROSTER_VERSION|typeof S15_V99_ROSTER_VERSION)=>{
    const {state,player}=lateRecruit(0xac818,version);
    for(const seat of state.players)seat.isHuman=false;
    player.heroPowerId=null;player.trinketIds=[];
    player.gold=strong?5:4;
    player.board=plainBodies(strong?7:6,strong?200:4);
    player.rideTheWindBuffs=[{attack:10,health:10}];
    // Preserve the historical random fixture at its original roster. A new
    // roster changes the random draw; isolate the intended offer for v96.
    if(version!==S15_V95_ROSTER_VERSION){
      for(const id of Object.keys(state.pool))state.pool[id]=0;
      for(const id of Object.keys(state.spellPool))state.spellPool[id]=0;
    }
    state.pool["BG35_123"]=30;
    return state;
  };
  for(const version of [S15_V95_ROSTER_VERSION,S15_V96_ROSTER_VERSION,S15_V97_ROSTER_VERSION,S15_V98_ROSTER_VERSION,S15_V99_ROSTER_VERSION,S15_V241_ROSTER_VERSION] as const)for(const strong of [false,true]){
    const state=setup(strong,version);
    const rows:AiRefreshConversionDiagnostic[]=[];
    const observed=advanceHeadlessGameWithRefreshConversionDiagnostics(state,row=>rows.push(row));
    assert.deepEqual(observed,advanceHeadlessGame(state));
    assert.ok(rows.length>0);
    assert.ok(rows.every(row=>row.pulseAttack===row.pulses*10&&row.pulseHealth===row.pulses*10));
    if(strong){
      assert.ok(rows.some(row=>row.outcome==="refreshed-away"||row.outcome==="unfrozen-end"||row.outcome==="frozen-end"));
      assert.ok(rows.every(row=>row.outcome!=="bought"));
    }else{
      assert.ok(rows.some(row=>row.outcome==="bought"&&row.affordableSafe&&row.certifiedImmediate));
      assert.ok(observed.players[1].board.some(card=>card.definitionId==="BG35_123"&&card.attack>=16));
    }
  }
});

test("actual competing purchase closes a previously affordable refresh-pulse offer at unchanged quote",()=>{
  // Tiny deterministic fixture, not a benchmark seed or strength test.
  const {state,player}=lateRecruit(0xac819,S15_V241_ROSTER_VERSION);
  for(const seat of state.players)seat.isHuman=false;
  player.heroPowerId=null;player.trinketIds=[];
  player.gold=4;player.board=plainBodies(6,4);
  player.rideTheWindBuffs=[{attack:1,health:1}];
  state.pool["BG35_123"]=1;state.pool["BG24_715"]=1;
  const rows:AiRefreshConversionDiagnostic[]=[];
  const measured=advanceHeadlessGameWithRefreshConversionDiagnostics(state,obs=>rows.push(obs));
  assert.deepEqual(measured,advanceHeadlessGame(state));
  assert.ok(rows.some(row=>row.firstBudgetBlockBy==="other-minion"&&row.everCertifiedAffordable&&!row.affordableSafe&&row.purchaseCost===3));
});

test("resource-spell diagnostics record only actual purchased and cast physical spells without changing state",()=>{
  for(const definitionId of ["tavern-spell-hasty-excavation","tavern-spell-leaf-through-the-pages"]){
    const {state,player}=lateRecruit(0xac820,LIVE_ROSTER_VERSION);
    for(const seat of state.players)seat.isHuman=false;
    player.heroPowerId=null;player.trinketIds=[];
    player.gold=2;player.board=plainBodies(7,100);
    const definition=getTavernSpellDefinition(definitionId);
    player.spellShop={kind:"tavernSpell",instanceId:"visible-resource",definitionId:definition.id,
      cardId:definition.cardId,name:definition.name,description:definition.description,
      tier:definition.tier,cost:definition.cost,target:definition.target,spellFamily:"tavern"};
    for(const id of Object.keys(state.spellPool))state.spellPool[id]=0;
    // The purchased spell returns to the pool. Do not assume later offers are
    // the same physical card, or attribute later fungible spending causally.
    const rows:AiResourceSpellDiagnostic[]=[];
    const measured=advanceHeadlessGameWithResourceSpellDiagnostics(state,row=>rows.push(row));
    assert.deepEqual(measured,advanceHeadlessGame(state));
    const first=rows.find(row=>row.definitionId===definitionId)!;
    assert.ok(first?.cast);assert.equal(first.stillInHand,false);
    assert.equal(first.goldBeforeBuy,2);assert.equal(first.cost,definition.cost);
    if(definitionId.includes("hasty")){
      assert.equal(first.currency,"health");
      assert.equal(first.primaryGoldGranted,1);
      assert.equal(first.netGoldAtCast,1);
    }else{
      assert.equal(first.currency,"gold");
      assert.equal(first.primaryRefreshesGranted,2);
      assert.equal(first.netRefreshesAtCast,2);
      assert.ok(first.subsequentFreeRefreshesUsed>=1);
    }
    assert.ok(rows.every(row=>row.subsequentGoldSpent>=0&&row.subsequentFreeRefreshesUsed>=0));
  }
});

test("minion resource diagnostics track true hand acquisitions, play and blocked board without changing game",()=>{
  for(const [spellId,origin] of [["tavern-spell-new-sprout","discover"],["tavern-spell-recruit-a-trainee","effect-draw"]] as const){
    for(const full of [false,true]){
      const {state,player}=lateRecruit(0xac900,LIVE_ROSTER_VERSION);
      for(const seat of state.players)seat.isHuman=false;
      player.heroPowerId=null;player.trinketIds=[];player.gold=0;
      player.board=plainBodies(full?7:5,100).filter(card=>card.definitionId!=="BG35_801");
      if(full)player.board.push(minion("BG29_611","extra-body",{attack:100,health:100}));
      assert.equal(player.board.length,full?7:4);
      state.pool["BG35_801"]=1;
      const definition=getTavernSpellDefinition(spellId);
      player.hand=[{kind:"tavernSpell",instanceId:"resource-minion-spell",definitionId:definition.id,
        cardId:definition.cardId,name:definition.name,description:definition.description,
        tier:definition.tier,cost:definition.cost,target:definition.target,spellFamily:"tavern"}];
      const rows:AiMinionResourceDiagnostic[]=[];
      const observed=advanceHeadlessGameWithMinionResourceDiagnostics(state,row=>rows.push(row));
      assert.deepEqual(observed,advanceHeadlessGame(state));
      const row=rows.find(r=>r.origin===origin&&r.definitionId==="BG35_801");
      assert.ok(row);
      if(full){assert.equal(row.outcome,"hand");assert.equal(row.heldImmediateAction,null);}
      else{assert.equal(row.played,true);assert.equal(row.outcome,"board");}
      assert.equal(row.boardBefore,full?7:4);assert.equal(row.delayed,false);
    }
  }
});

test("minion resource diagnostics record a discovered physical card consumed by a real triple",()=>{
  const {state,player}=lateRecruit(0xac901,LIVE_ROSTER_VERSION);
  for(const seat of state.players)seat.isHuman=false;
  player.heroPowerId=null;player.trinketIds=[];player.gold=0;
  player.board=[minion("BG35_801","copy-one"),minion("BG35_801","copy-two")];
  state.pool["BG35_801"]=1;
  const definition=getTavernSpellDefinition("tavern-spell-new-sprout");
  player.hand=[{kind:"tavernSpell",instanceId:"resource-triple-spell",definitionId:definition.id,
    cardId:definition.cardId,name:definition.name,description:definition.description,
    tier:definition.tier,cost:definition.cost,target:definition.target,spellFamily:"tavern"}];
  const rows:AiMinionResourceDiagnostic[]=[];
  const observed=advanceHeadlessGameWithMinionResourceDiagnostics(state,row=>rows.push(row));
  assert.deepEqual(observed,advanceHeadlessGame(state));
  const row=rows.find(r=>r.origin==="discover"&&r.definitionId==="BG35_801");
  assert.ok(row?.tripled);assert.equal(row.outcome,"triple");
});

test("paid minion-resource quote is matched once to the physical spell cast, not to an already-held spell",()=>{
  const {state,player}=lateRecruit(0xac902,LIVE_ROSTER_VERSION);
  for(const seat of state.players)seat.isHuman=false;
  player.heroPowerId=null;player.trinketIds=[];player.gold=2;
  player.board=plainBodies(7,100).filter(card=>card.definitionId!=="BG35_801");
  player.board.push(minion("BG29_611","extra-body-paid",{attack:100,health:100}));
  state.pool["BG35_801"]=1;
  for(const id of Object.keys(state.spellPool))state.spellPool[id]=0;
  const definition=getTavernSpellDefinition("tavern-spell-recruit-a-trainee");
  const spell={kind:"tavernSpell" as const,instanceId:"paid-minion-spell",definitionId:definition.id,
      cardId:definition.cardId,name:definition.name,description:definition.description,
      tier:definition.tier,cost:definition.cost,target:definition.target,spellFamily:"tavern" as const};
  player.spellShop=spell;
  const rows:AiMinionResourceDiagnostic[]=[];
  const observed=advanceHeadlessGameWithMinionResourceDiagnostics(state,row=>rows.push(row));
  assert.deepEqual(observed,advanceHeadlessGame(state));
  const row=rows.find(r=>r.origin==="effect-draw"&&r.definitionId==="BG35_801");
  assert.ok(row?.paidSpell);assert.equal(row.paidSpell.instanceId,spell.instanceId);
  assert.equal(row.paidSpell.cost,definition.cost);assert.equal(row.paidSpell.boardBefore,7);
  assert.equal(row.outcome,"hand");
  const held=structuredClone(state);
  held.players[1].spellShop=null;held.players[1].hand=[spell];
  const heldRows:AiMinionResourceDiagnostic[]=[];
  const heldObserved=advanceHeadlessGameWithMinionResourceDiagnostics(held,row=>heldRows.push(row));
  assert.deepEqual(heldObserved,advanceHeadlessGame(held));
  assert.ok(heldRows.some(r=>r.origin==="effect-draw"&&r.paidSpell===null));
});

test("v71 AI resolves Botanist's actual new Choose One with no human interaction",()=>{
  for(const golden of [false,true]){
    const {state,player}=lateRecruit(0xac910,LIVE_ROSTER_VERSION);
    player.heroPowerId=null;player.trinketIds=[];
    const botanist=minion(S15_BOTANIST_ID,"new-botanist-ai",{
      golden,attack:golden?8:4,health:golden?10:5,
    });
    player.hand=[botanist];player.gold=0;
    const after=recruitWith(state,"late-game-v6");
    assert.ok(after.board.some(c=>c.instanceId===botanist.instanceId));
    assert.equal(after.tavernSpellAttackBonus+after.tavernSpellHealthBonus,golden?4:2);
  }
});

test("cross-round journey tracks a previously held physical minion until actual later play",()=>{
  let {state,player}=lateRecruit(0xac920,LIVE_ROSTER_VERSION);
  for(const seat of state.players)seat.isHuman=false;
  player.heroPowerId=null;player.trinketIds=[];player.gold=0;
  player.board=plainBodies(7,100).filter(card=>card.definitionId!=="BG35_801");
  player.board.push(minion("BG29_611","journey-body",{attack:100,health:100}));
  state.pool["BG35_801"]=1;
  const spell=getTavernSpellDefinition("tavern-spell-new-sprout");
  player.hand=[{kind:"tavernSpell",instanceId:"journey-sprout",definitionId:spell.id,cardId:spell.cardId,name:spell.name,
    description:spell.description,tier:spell.tier,cost:spell.cost,target:spell.target,spellFamily:"tavern"}];
  const rows:AiMinionJourneyDiagnostic[]=[];
  const journey=createAiMinionJourneySession(row=>rows.push(row));
  const step=()=>{
    const measured=journey.advance(state);assert.deepEqual(measured,advanceHeadlessGame(state));state=measured;
  };
  step();assert.equal(rows.length,0);assert.equal(state.phase,"combat");
  step();assert.equal(state.phase,"recruit");
  player=playerById(state);player.board.pop();player.gold=0;player.shop=[];player.spellShop=null;player.additionalSpellShop=[];
  step();
  const row=rows.find(r=>r.definitionId==="BG35_801");
  assert.ok(row);assert.equal(row.outcome,"played");assert.equal(row.resolvedRound,row.acquiredRound+1);
  journey.close(state.round);
});

test("cross-round journey marks actual combat hand summon, not merely a reserved hand card",()=>{
  for(const full of [false,true]){
    const {state,player}=lateRecruit(0xac921,LIVE_ROSTER_VERSION);
    for(const seat of state.players)seat.isHuman=false;
    player.heroPowerId=null;player.trinketIds=[];player.gold=0;
    player.board=plainBodies(full?7:5,100).filter(card=>card.definitionId!=="BG32_330");
    if(full)player.board.push(minion("BG29_611","journey-summon-body",{attack:100,health:100}));
    state.pool["BG32_330"]=1;
    const spell=getTavernSpellDefinition("tavern-spell-new-sprout");
    player.hand=[{kind:"tavernSpell",instanceId:"combat-journey-sprout",definitionId:spell.id,cardId:spell.cardId,name:spell.name,
      description:spell.description,tier:spell.tier,cost:spell.cost,target:spell.target,spellFamily:"tavern"}];
    const rows:AiMinionJourneyDiagnostic[]=[];
    const journey=createAiMinionJourneySession(row=>rows.push(row));
    const measured=journey.advance(state);
    assert.deepEqual(measured,advanceHeadlessGame(state));
    if(!full){
      const row=rows.find(r=>r.definitionId==="BG32_330");
      assert.ok(row);assert.equal(row.outcome,"combat-hand-summon");assert.equal(row.resolvedRound,row.acquiredRound);
    }else assert.equal(rows.length,0);
    journey.close(measured.round);
    if(full)assert.ok(rows.some(r=>r.definitionId==="BG32_330"&&r.outcome==="censored"));
  }
});

test("visible two-buy triple diagnostic observes real baseline purchases and preserves the full game",()=>{
  const {state,player}=lateRecruit(0x7201,LIVE_ROSTER_VERSION);
  for(const seat of state.players)seat.isHuman=false;
  player.heroPowerId=null;player.trinketIds=[];player.gold=6;
  player.board=[...plainBodies(6,40,"BG27_002"),minion("BG27_002","owned-bundle",{attack:40,health:40})];
  player.shop=[minion("BG27_002","bundle-a"),minion("BG27_002","bundle-b")];
  for(const id of Object.keys(state.spellPool))state.spellPool[id]=0;
  const rows:AiVisibleTripleBundleDiagnostic[]=[];
  const next=advanceHeadlessGameWithVisibleTripleBundleDiagnostics(state,row=>rows.push(row));
  assert.deepEqual(next,advanceHeadlessGame(state));
  const row=rows.find(r=>r.definitionId==="BG27_002");
  assert.ok(row);assert.equal(row.cost,6);assert.equal(row.bought,0);
});

test("v73 AI legally purchases and plays Goldrinn for an existing Beast board",()=>{
  const {state,player}=lateRecruit(0x7301,S15_V73_ROSTER_VERSION);
  player.heroPowerId=null;player.trinketIds=[];player.gold=3;
  player.board=["BG32_204","BG35_604","BG31_809"].map((id,i)=>minion(id,"v73-beast-"+i,{attack:12,health:12}));
  player.shop=[minion(S15_GOLDRINN_ID,"v73-goldrinn-shop")];
  const next=recruitWith(state,"late-game-v6");
  const goldrinn=next.board.find(c=>c.definitionId===S15_GOLDRINN_ID);
  assert.ok(goldrinn);assert.equal(goldrinn.instanceId,"v73-goldrinn-shop");
  assert.equal(next.gold,0);
});

function twoReplacementFixture(gold=6){
  const {state,player}=lateRecruit(0x7302,LIVE_ROSTER_VERSION);
  player.heroPowerId=null;player.trinketIds=[];player.gold=gold;
  player.board=plainBodies(6,1,"BG27_002");
  player.board.push(minion("BG29_611","extra",{attack:1,health:1}));
  player.bloodGemAttack=1;player.bloodGemHealth=1;
  player.shop=[minion("BG26_ICC_901","a"),minion("s15-BG35_431","b",{taunt:true,divineShield:true,reborn:true}),minion("BG27_002","c",{attack:40,health:40}),minion("BG26_135","d",{attack:39,health:39})];
  return state;
}
test("static two replacement observer records a different visible pair without altering the actual baseline",()=>{
  const state=twoReplacementFixture();
  for(const seat of state.players)seat.isHuman=false;
  const rows:AiTwoReplacementDiagnostic[]=[];
  const actual=advanceHeadlessGameWithTwoReplacementDiagnostics(state,row=>rows.push(row));
  assert.deepEqual(actual,advanceHeadlessGame(state));
  const row=rows.find(r=>r.profile==="balanced");
  assert.ok(row);assert.ok(row.alternativeGain>row.baselineGain);
  assert.equal(row.baselineFirstPurchased,true);
});

test("mature Scout sale can discover a third copy and remove two earlier board entities without stale-index crashes",()=>{
  const {state,player}=lateRecruit(0x7303,LIVE_ROSTER_VERSION);
  player.heroPowerId=null;player.trinketIds=[];player.gold=0;
  state.activeTribes=["quilboar","beast","mech","dragon","pirate"];
  player.board=[minion("s15-BG33_885","owned-a"),minion("s15-BG33_885","owned-b"),minion("BG24_715","scout",{effectCounters:{patientScoutDiscoverTier:5}})];
  state.pool["s15-BG33_885"]=1;
  const actual=recruitWith(state,"late-game-v6");
  const golden=[...actual.board,...actual.hand].find(card=>card.kind==="minion"&&card.definitionId==="s15-BG33_885"&&card.golden);
  assert.ok(golden);assert.ok(!actual.board.some(card=>card.instanceId==="scout"));
});

test("loss-sale automation keeps the original physical order when a sale triggers a Flurgl triple",()=>{
  // The historical Aviator left the new pool; test the same physical
  // triple settlement with a legal current Murloc too.
  for (const [version,id] of [[S15_V129_ROSTER_VERSION,"BG34_140"],[LIVE_ROSTER_VERSION,"BG26_137"]] as const) {
    const {state,player}=lateRecruit(0x7304,version);
    player.heroPowerId="hero-power-tb_baconshop_hp_056";player.heroPowerCounters={flurglSells:1};player.trinketIds=[];player.gold=0;
    state.activeTribes=["murloc","beast","mech","dragon","pirate"];
    player.board=[minion(id,"murloc-a"),minion(id,"murloc-b"),minion("BG24_018","loss-sale")];
    state.pool[id]=1;
    const opponent=state.players[0];
    state.lastRoundBattles=[{round:state.round-1,playerAId:opponent.id,playerBId:player.id,playerAName:opponent.name,playerBName:player.name,isGhost:false,winnerId:opponent.id,damageToPlayerA:0,damageToPlayerB:5,playerAHealthBefore:40,playerBHealthBefore:40,playerAHealthAfter:40,playerBHealthAfter:35,playerAArmorBefore:0,playerBArmorBefore:0,playerAArmorAfter:0,playerBArmorAfter:0,initialBoards:{},finalBoards:{},events:[]}];
    const actual=recruitWith(state,"late-game-v6");
    assert.ok(!actual.board.some(card=>card.instanceId==="loss-sale"));
    assert.ok([...actual.board,...actual.hand].some(card=>card.kind==="minion"&&card.definitionId===id&&card.golden));
  }
});

test("v74 actual AI legally buys and plays each returned recruit",()=>{
  for(const id of ["s15-BG19_010","s15-BG26_800"]){
    const {state,player}=lateRecruit(0x7401,LIVE_ROSTER_VERSION);
    player.heroPowerId=null;player.trinketIds=[];player.gold=3;player.board=[];
    player.shop=[minion(id,"returning-minion")];
    const next=recruitWith(state,"late-game-v6");
    assert.ok(next.board.some(c=>c.definitionId===id&&c.instanceId==="returning-minion"),id);
    assert.equal(next.gold,0);
  }
});

test("v75 AI legally buys and uses each returning spell generator",()=>{
  for(const id of ["s15-BG27_000","s15-BG32_820"]){
    const {state,player}=lateRecruit(0x7501,LIVE_ROSTER_VERSION);
    player.heroPowerId=null;player.trinketIds=[];player.gold=3;player.board=[];
    player.shop=[minion(id,"resource-return")];
    const next=recruitWith(state,"late-game-v6");
    assert.ok(next.board.some(c=>c.definitionId===id&&c.instanceId==="resource-return"),id);
    assert.equal(next.gold,0);
    assert.ok(next.board.some(c=>c.health>getMinionDefinition(id).health),id);
  }
});

test("v76 actual AI buys the returning early recruits",()=>{
  for(const id of ["s15-BG32_860","s15-BG35_432"]){
    const {state,player}=lateRecruit(0x7601,LIVE_ROSTER_VERSION);
    player.heroPowerId=null;player.trinketIds=[];player.gold=3;player.board=[];
    player.shop=[minion(id,"resource-return")];
    const next=recruitWith(state,"late-game-v6");
    assert.ok(next.board.some(c=>c.definitionId===id&&c.instanceId==="resource-return"),id);
    assert.equal(next.gold,0);
  }
});

test("v77 actual AI buys keyword recruits and Bubble Gunner gains one actual keyword",()=>{
  for(const id of ["s15-BG31_149","s15-BG32_332"]){
    const {state,player}=lateRecruit(0x7701,LIVE_ROSTER_VERSION);
    player.heroPowerId=null;player.trinketIds=[];player.gold=3;player.board=[];
    player.shop=[minion(id,"keyword-return")];
    const next=recruitWith(state,"late-game-v6");
    const target=next.board.find(c=>c.definitionId===id&&c.instanceId==="keyword-return");assert.ok(target,id);
    assert.equal(next.gold,0);
    assert.equal([target.taunt,target.divineShield,target.reborn,target.resilient,target.venomous,target.windfury].filter(Boolean).length,1);
  }
});

test("held-card sale settlement diagnostic accounts real next play without altering actual state",()=>{
  const {state,player}=lateRecruit(0x7714,LIVE_ROSTER_VERSION);
  player.gold=0;player.heroPowerId=null;player.trinketIds=[];
  player.board=plainBodies(7,20);
  player.hand=[minion("BG27_002","held-a",{attack:40,health:40}),minion("BG26_135","held-b",{attack:45,health:45})];
  for(const p of state.players)p.isHuman=false;
  for(const id of Object.keys(state.spellPool))state.spellPool[id]=0;
  const rows: import("../lib/game/engine.ts").AiHandSaleSettlementDiagnostic[]=[];
  const observed=advanceHeadlessGameWithHandSaleSettlementDiagnostics(state,row=>rows.push(row));
  assert.deepEqual(observed,advanceHeadlessGame(state));
  assert.ok(rows.length>0);
  assert.ok(rows.every(row=>Number.isFinite(row.plannedGain)));
  assert.ok(rows.some(row=>row.result==="planned"||row.result==="differentOriginal"));
});

test("v78 live AI legally purchases and plays both new six-star recruits when there is room",()=>{
  for(const id of ["s15-BG22_402","s15-BG33_826"]){
    const {state,player}=lateRecruit(1,LIVE_ROSTER_VERSION);
    player.heroPowerId=null;player.trinketIds=[];player.gold=3;
    player.board=[];
    player.shop=[minion(id,"v78-offer")];
    const after=recruitWith(state,"late-game-v6");
    assert.ok(after.board.some(c=>c.instanceId==="v78-offer"&&c.definitionId===id));
    assert.ok(!after.shop.some(c=>c.instanceId==="v78-offer"));
  }
});

test("freeze observer follows real frozen physical shop offers to next recruit, without changing decisions",()=>{
  // Controlled freeze: a high-quality current shop offer unaffordable at turn end.
  const {state,player}=lateRecruit(1,LIVE_ROSTER_VERSION);
  player.heroPowerId=null;player.trinketIds=[];player.gold=0;
  player.board=plainBodies(7,3);
  player.shop=[minion("s15-BG22_402","carry",{attack:45,health:45})];
  for(const p of state.players)p.isHuman=false;
  // Keep both seats alive through both rounds for the next recruit.
  state.players[0].health=100000;player.health=100000;
  state.players[0].heroPowerId=null;state.players[0].board=plainBodies(3,1);
  state.players[0].board.forEach((c,i)=>c.instanceId="human-"+i);
  for(const id of Object.keys(state.spellPool))state.spellPool[id]=0;
  const rows:import("../lib/game/engine.ts").AiFreezeSettlementDiagnostic[]=[];
  const session=createAiFreezeSettlementSession(row=>rows.push(row));
  let next=session.advance(state);assert.deepEqual(next,advanceHeadlessGame(state));
  assert.equal(playerById(next).frozen,true);
  const recruit=session.advance(next);assert.deepEqual(recruit,advanceHeadlessGame(next));
  assert.ok(playerById(recruit).shop.some(c=>c.instanceId==="carry"));
  next=session.advance(recruit);assert.deepEqual(next,advanceHeadlessGame(recruit));
  const row=rows.find(r=>r.round===12&&r.reason==="minion"&&r.profile==="balanced");
  assert.ok(row);assert.equal(row.preservedAtStart,1);assert.equal(row.purchased,1);assert.equal(row.boughtMinionTarget,true);
  session.close();
});

test("v79 live AI legally buys both new keyword-scaling allies, not merely registering them",()=>{
  for(const id of ["s15-BG31_148","s15-BG37_883"]){
    const {state,player}=lateRecruit(2,LIVE_ROSTER_VERSION);
    player.heroPowerId=null;player.trinketIds=[];player.gold=3;
    player.board=plainBodies(3,1);
    player.shop=[minion(id,"v79-offer")];
    const next=recruitWith(state,"late-game-v6");
    assert.ok(next.board.some(c=>c.instanceId==="v79-offer"&&c.definitionId===id));
  }
});

test("v80 actual AI recruits all three Rally Gem cards at appropriate stages",()=>{
  for(const id of ["s15-BG33_886","s15-BG20_104","s15-BG33_883"]){
    const {state,player}=lateRecruit(2,LIVE_ROSTER_VERSION);
    player.heroPowerId=null;player.trinketIds=[];player.gold=3;
    player.board=id==="s15-BG33_886"?[]:plainBodies(3,1);
    if(id==="s15-BG33_886"){state.round=1;player.tavernTier=1;}
    player.shop=[minion(id,"v80-offer")];
    const next=recruitWith(state,"late-game-v6");
    assert.ok(next.board.some(c=>c.instanceId==="v80-offer"&&c.definitionId===id));
  }
});

test("v81 both opening cards are legally bought by baseline AI on a survivable board",()=>{
  for(const id of ["s15-BG36_245","s15-BG36_620"]){
    const {state,player}=lateRecruit(2,LIVE_ROSTER_VERSION);
    player.heroPowerId=null;player.trinketIds=[];player.gold=3;
    player.board=plainBodies(3,1).map(c=>({...c,health:10}));
    player.shop=[minion(id,"v81-offer")];
    const next=recruitWith(state,"late-game-v6");
    assert.ok(next.board.some(c=>c.instanceId==="v81-offer"&&c.definitionId===id));
  }
});

test("v82 actual AI recruits Murk-Eye and sets up both adjacent Battlecries before end turn",()=>{
  const {state,player}=lateRecruit(2,LIVE_ROSTER_VERSION);
  player.heroPowerId=null;player.trinketIds=[];player.gold=3;
  player.board=[minion("BGS_116","refresh"), minion("BG20_100","gems"),minion("BG35_801","filler")];
  player.shop=[minion("s15-BG22_403","murk-offer")];
  const next=recruitWith(state,"late-game-v6");
  assert.ok(next.board.some(c=>c.instanceId==="murk-offer"));
  assert.equal(next.battlecriesTriggered,2);
});

test("v82 AI avoids setting up an automatic hero-damage Battlecry when safe alternatives are present",()=>{
  const {state,player}=lateRecruit(2,LIVE_ROSTER_VERSION);
  player.heroPowerId=null;player.trinketIds=[];player.gold=0;player.health=3;
  player.board=[minion("vulgar-homunculus","harm"),minion("s15-BG22_403","murk"),
    minion("BGS_116","refresh"),minion("BG20_100","gems")];
  const next=recruitWith(state,"late-game-v6");
  assert.equal(next.health,3);
  assert.equal(next.battlecriesTriggered,2);
  assert.equal(next.freeRefreshes,2);
  assert.equal(next.hand.filter(c=>c.kind==="bloodGem").length,2);
});

test("v83 actual AI buys both mechanical observers on a suitable board",()=>{
  for(const id of ["s15-BG31_177","s15-BG37_182"]){
    const {state,player}=lateRecruit(2,LIVE_ROSTER_VERSION);
    player.heroPowerId=null;player.trinketIds=[];player.gold=3;
    player.board=plainBodies(3,1);
    player.shop=[minion(id,"v83-offer")];
    const next=recruitWith(state,"late-game-v6");
    assert.ok(next.board.some(c=>c.instanceId==="v83-offer"&&c.definitionId===id));
  }
});

test("v84 baseline AI buys each Tavern spell growth engine on a viable board",()=>{
  for(const id of ["s15-BG33_924","s15-BG37_178","s15-BG37_323"]){
    const {state,player}=lateRecruit(2,LIVE_ROSTER_VERSION);
    player.heroPowerId=null;player.trinketIds=[];player.gold=3;
    player.board=plainBodies(3,1).map(c=>({...c,divineShield:true}));
    player.shop=[minion(id,"v84-offer")];
    const next=recruitWith(state,"late-game-v6");
    assert.ok(next.board.some(c=>c.instanceId==="v84-offer"&&c.definitionId===id));
  }
});

test("v85 AI recruits the new Elemental and Beast economy engines on a viable board",()=>{
  for(const id of ["s15-BG28_707","s15-BG36_204"]){
    const {state,player}=lateRecruit(2,LIVE_ROSTER_VERSION);
    player.heroPowerId=null;player.trinketIds=[];player.gold=3;
    player.board=plainBodies(3,1);player.shop=[minion(id,"v85-offer")];
    const next=recruitWith(state,"late-game-v6");
    assert.ok(next.board.some(c=>c.instanceId==="v85-offer"&&c.definitionId===id));
  }
});

test("offline resource Rally lead advances one slot only when resources can be useful",async()=>{
  const {resourceRallyAdvanceIndex}=await import("../lib/game/ai-resource-rally-order.ts");
  const card=minion("s15-BG36_204","rally");
  const bodies=Array.from({length:5},(_,i)=>minion("annihilan-battlemaster","ordinary-"+i,{attack:20,health:20,taunt:false}));
  const own={board:[bodies[0],bodies[1],card,...bodies.slice(2)],hand:[],health:30,armor:0};
  assert.equal(resourceRallyAdvanceIndex(own,8),2);
  assert.equal(resourceRallyAdvanceIndex({...own,health:19},8),null);
  assert.equal(resourceRallyAdvanceIndex({...own,hand:plainBodies(5,2).concat(plainBodies(4,3))},8),null);
  assert.equal(resourceRallyAdvanceIndex({...own,board:[bodies[0],{...bodies[1],taunt:true},card,...bodies.slice(2)]},8),null);
  assert.equal(resourceRallyAdvanceIndex({...own,board:[bodies[0],bodies[1],card,minion("s15-BG36_245","opening"),...bodies.slice(3)]},8),null);
  assert.equal(resourceRallyAdvanceIndex({...own,board:[card,...bodies]},8),null);
  const growth=minion("s15-BG33_924","growth");
  assert.equal(resourceRallyAdvanceIndex({...own,hand:plainBodies(5,2).concat(plainBodies(4,3)),board:[bodies[0],bodies[1],growth,...bodies.slice(2)]},8),2);
});

test("offline resource Rally lead with empty candidate seats exactly matches normal headless play",async()=>{
  const {createAiLateGameBenchmarkGame}=await import("../scripts/benchmark-ai-late-game.ts");
  const {advanceHeadlessGameWithResourceRallyLead}=await import("../lib/game/engine.ts");
  let state=createAiLateGameBenchmarkGame("frostlamp",0x8531,LIVE_ROSTER_VERSION);
  for(let i=0;i<6;i++){
    const expected=advanceHeadlessGame(state),actual=advanceHeadlessGameWithResourceRallyLead(state,new Set(),()=>assert.fail("no candidate"));
    assert.deepEqual(actual,expected);state=expected;
  }
});

test("v86 AI recruits Freebooter and converts actual low-price spell into Pirate stats",()=>{
  const {state,player}=lateRecruit(2,LIVE_ROSTER_VERSION);
  player.heroPowerId=null;player.trinketIds=[];player.gold=3;player.board=plainBodies(3,1);
  player.shop=[minion("s15-BG37_033","v86-offer")];
  const purchased=recruitWith(state,"late-game-v6");
  assert.ok(purchased.board.some(c=>c.instanceId==="v86-offer"));
  const other=lateRecruit(2,LIVE_ROSTER_VERSION);
  other.player.heroPowerId=null;other.player.trinketIds=[];other.player.gold=1;other.player.shop=[];
  other.player.board=[minion("s15-BG37_033","freebooter"),minion("scallywag","pirate"),...plainBodies(3,1)];
  const d=getTavernSpellDefinition("tavern-spell-tavern-coin");
  other.player.spellShop={kind:"tavernSpell",definitionId:d.id,instanceId:"cheap-coin",cardId:d.cardId,
    name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target};
  const next=recruitWith(other.state,"late-game-v6");
  assert.ok((next.board.find(c=>c.instanceId==="freebooter")?.attack??0)>=11);
});

test("v87 AI recruits Napper from a legal visible five-star offer",()=>{
  const {state,player}=lateRecruit(2,LIVE_ROSTER_VERSION);
  player.heroPowerId=null;player.trinketIds=[];player.gold=3;player.board=plainBodies(3,1);
  player.shop=[minion("s15-BG37_006","v87-offer")];
  const purchased=recruitWith(state,"late-game-v6");
  assert.ok(purchased.board.some(c=>c.instanceId==="v87-offer"));
});

test("v88 baseline AI recruits Shackled Shade from legal visible five-star offer",()=>{
  const {state,player}=lateRecruit(2,LIVE_ROSTER_VERSION);
  player.heroPowerId=null;player.trinketIds=[];player.gold=3;player.board=[minion("BG25_001","undead"),minion("BG26_360","deathrattle"),...plainBodies(2,1)];
  player.shop=[minion("s15-BG37_876","v88-offer")];
  const purchased=recruitWith(state,"late-game-v6");
  assert.ok(purchased.board.some(c=>c.instanceId==="v88-offer"));
});

test("v89 baseline AI legally recruits Saronite Colossus for a summon warband",()=>{
  const {state,player}=lateRecruit(2,LIVE_ROSTER_VERSION);
  player.heroPowerId=null;player.trinketIds=[];player.gold=3;player.board=[minion("BG30_125","summoner"),...plainBodies(2,1)];
  player.shop=[minion("s15-BG37_039","v89-offer")];
  const purchased=recruitWith(state,"late-game-v6");
  assert.ok(purchased.board.some(c=>c.instanceId==="v89-offer"));
});

test("v90 baseline AI recruits the cub and actually casts its generated blessing",()=>{
  const {state,player}=lateRecruit(2,LIVE_ROSTER_VERSION);
  player.heroPowerId=null;player.trinketIds=[];player.gold=3;player.board=plainBodies(3,1);
  player.shop=[minion("s15-BG37_322","v90-offer")];
  const purchased=recruitWith(state,"late-game-v6");
  assert.ok(purchased.board.some(c=>c.instanceId==="v90-offer"));
  assert.equal(purchased.beastArmyAttackBonus,2);
  assert.equal(purchased.beastArmyHealthBonus,2);
});

test("offline prefix label records only actual public decisions and same-state baseline outcomes",async()=>{
  const {measurePrefixLabel}=await import("../scripts/diagnose-ai-prefix-labels.ts");
  const {state,player}=lateRecruit(0x8941,LIVE_ROSTER_VERSION);
  for(const p of state.players)p.isHuman=false;
  player.heroPowerId=null;player.trinketIds=[];player.gold=5;player.board=plainBodies(3,2);
  player.shop=[minion("BG26_805","prefix-buy",{attack:2,health:2})];
  const d=getTavernSpellDefinition("tavern-spell-might-of-stormwind");
  player.spellShop={kind:"tavernSpell",definitionId:d.id,instanceId:"spell",cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target};
  const before=JSON.stringify(state),base=advanceHeadlessGame(state);
  const row=measurePrefixLabel(state,1,base,0x8941);
  assert.equal(row.status,"complete");
  assert.ok("baseline" in row&&"steps" in row);
  assert.deepEqual(row.steps.map(s=>s.chosen.type),["BUY_MINION","PLAY_HAND_CARD"]);
  assert.ok(row.changed&&row.baseline.snapshots.length<=3&&row.candidate.snapshots.length<=3);
  assert.ok(row.steps[0].features.every(Number.isFinite));
  for(const s of row.steps)assert.equal("token" in s.chosen,false);
  assert.equal(JSON.stringify(state),before);
});
test("offline prefix no action never invents an outcome or decision exposure",async()=>{
  const {measurePrefixLabel}=await import("../scripts/diagnose-ai-prefix-labels.ts");
  const {state,player}=lateRecruit(0x8942,LIVE_ROSTER_VERSION);
  for(const p of state.players)p.isHuman=false;
  player.heroPowerId=null;player.trinketIds=[];player.gold=0;player.board=plainBodies(7,30);
  const row=measurePrefixLabel(state,1,advanceHeadlessGame(state),0x8942);
  assert.equal(row.status,"no-action");
  assert.equal("steps" in row,false);
});

test("v91 baseline AI buys the visible Rally wolf for its Beast warband",()=>{
  const {state,player}=lateRecruit(2,LIVE_ROSTER_VERSION);
  player.heroPowerId=null;player.trinketIds=[];player.gold=3;player.board=[minion("s15-BG37_322","cub"),...plainBodies(2,1)];
  player.shop=[minion("s15-BG37_327","direwolf")];
  const result=recruitWith(state,"late-game-v6");
  assert.ok(result.board.some(c=>c.instanceId==="direwolf"));
});

test("v92 baseline AI optionally buys the Moonbeast then uses a legal targeted buff to grow army",()=>{
  const {state,player}=lateRecruit(0x29,LIVE_ROSTER_VERSION);
  player.heroPowerId=null;player.trinketIds=[];player.gold=3;player.board=[minion("s15-BG37_327","wolf"),...plainBodies(2,1)];
  player.shop=[minion("s15-BG37_328","moonbeast")];
  const recruited=recruitWith(state,"late-game-v6");
  assert.ok(recruited.board.some(c=>c.instanceId==="moonbeast"));
  const next=lateRecruit(0x29,LIVE_ROSTER_VERSION);next.player.heroPowerId=null;next.player.trinketIds=[];next.player.gold=0;
  next.player.board=[minion("s15-BG37_328","moonbeast"),minion("s15-BG37_327","wolf")];
  const d=getTavernSpellDefinition("tavern-spell-fortify");
  next.player.hand=[{kind:"tavernSpell",definitionId:d.id,instanceId:"buff",cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target}];
  const buffed=recruitWith(next.state,"late-game-v6");
  assert.equal(buffed.beastArmyAttackBonus,3);
});

test("v93 baseline AI legally recruits Gorloc Gardener and plays three minions for a tier-three reward",()=>{
  const id="s15-BG37_022";
  const {state,player}=lateRecruit(0x914,LIVE_ROSTER_VERSION);
  player.heroPowerId=null;player.trinketIds=[];player.gold=3;player.board=plainBodies(2,1);
  player.shop=[minion(id,"gardener")];
  const recruited=recruitWith(state,"late-game-v6");
  assert.ok(recruited.board.some(c=>c.instanceId==="gardener"));
  const next=lateRecruit(0x914,LIVE_ROSTER_VERSION);
  next.player.heroPowerId=null;next.player.trinketIds=[];next.player.gold=0;
  next.player.board=[minion(id,"gardener")];
  next.player.hand=plainBodies(3,8).map((c,i)=>({...c,instanceId:`cycle-${i}`}));
  const result=recruitWith(next.state,"late-game-v6");
  assert.equal(result.board.filter(c=>c.instanceId.startsWith("cycle-")).length,3);
  const watcher=result.board.find(c=>c.instanceId==="gardener")!;
  assert.equal(watcher.effectCounters?.cardPlayedProgress,0);
  assert.ok(result.hand.some(c=>c.kind==="tavernSpell"&&c.tier===3)||result.tavernSpellsCast>0);
});

test("v94 baseline AI recruits Haggler and uses a discounted actual minion quote with only one gold",()=>{
  const {state,player}=lateRecruit(0x941,LIVE_ROSTER_VERSION);
  player.heroPowerId=null;player.trinketIds=[];player.gold=3;player.board=plainBodies(2,1);
  player.shop=[minion("s15-BG37_031","haggler")];
  const recruited=recruitWith(state,"late-game-v6");
  assert.ok(recruited.board.some(c=>c.instanceId==="haggler"));
  const next=lateRecruit(0x941,LIVE_ROSTER_VERSION);
  next.player.heroPowerId=null;next.player.trinketIds=[];next.player.gold=1;next.player.board=plainBodies(2,1);
  next.player.shop=[minion("s15-BG37_031","discounted",{shopPriceReduction:2})];
  const result=recruitWith(next.state,"late-game-v6");
  const bought=result.board.find(c=>c.instanceId==="discounted");
  assert.ok(bought);assert.equal(bought.shopPriceReduction,undefined);
});

test("v95 baseline AI recruits Gargoyle and legally casts its generated ritual on Undead",()=>{
  const {state,player}=lateRecruit(0x951,LIVE_ROSTER_VERSION);
  player.heroPowerId=null;player.trinketIds=[];player.gold=3;player.board=plainBodies(2,1);
  player.shop=[minion("s15-BG37_041","gargoyle")];
  const recruited=recruitWith(state,"late-game-v6");
  const body=recruited.board.find(c=>c.instanceId==="gargoyle");
  assert.ok(body?.learnedDeathrattles?.some(r=>r.definitionId==="s15-BG37_900e"));
});

test("v96 baseline AI recruits Rescue Bot and casts Repair Job on its owned board",()=>{
  const {state,player}=lateRecruit(0x961,LIVE_ROSTER_VERSION);
  player.heroPowerId=null;player.trinketIds=[];player.gold=3;player.board=plainBodies(2,1);
  player.shop=[minion("s15-BG36_854","rescue")];
  const result=recruitWith(state,"late-game-v6");
  assert.ok(result.board.some(c=>c.instanceId==="rescue"));
  assert.ok(!result.hand.some(c=>c.definitionId==="s15-BG36_624"));
  assert.ok(result.board.some(c=>c.attack>=6&&c.health>=9));
});

test("v97 baseline AI recruits Gourmet and uses generated Seafood Stew on its own warband",()=>{
  const {state,player}=lateRecruit(0x971,LIVE_ROSTER_VERSION);
  player.heroPowerId=null;player.trinketIds=[];player.gold=3;player.board=plainBodies(2,1);
  player.shop=[minion("s15-BG32_336","gourmet")];
  const result=recruitWith(state,"late-game-v6");
  assert.ok(result.board.some(c=>c.instanceId==="gourmet"));
  assert.ok(!result.hand.some(c=>c.definitionId==="s15-BG32_337"));
  assert.ok(result.board.some(c=>c.attack>=4&&c.health>=4));
});

test("recruit flow captures physical paid actions and detached snapshots without changing real gameplay",()=>{
  const {state,player}=lateRecruit(0x980,S15_V96_ROSTER_VERSION);
  for(const p of state.players)p.isHuman=false;
  player.heroPowerId=null;player.trinketIds=[];player.gold=3;player.board=plainBodies(2,1);
  player.shop=[minion("s15-BG36_854","flow-rescue")];
  const input=JSON.stringify(state),rows:import("../lib/game/engine.ts").AiRecruitFlowRow[]=[];
  const observed=advanceHeadlessGameWithRecruitFlowDiagnostics(state,r=>rows.push(r));
  assert.deepEqual(observed,advanceHeadlessGame(state));assert.equal(JSON.stringify(state),input);
  const own=rows.find(r=>r.seat===player.id)!;
  assert.ok(own);assert.equal(own.before.gold,3);assert.equal(own.goldSpend.minion,3);
  assert.ok(own.purchases.some(p=>p.instanceId==="flow-rescue"&&p.cost===3&&p.currency==="gold"));
  assert.ok(own.afterEndTurn.board.some(c=>c.instanceId==="flow-rescue"));
  assert.ok(own.afterEndTurn.board.reduce((s,c)=>s+c.stats,0)>own.before.board.reduce((s,c)=>s+c.stats,0));
  // Mutation of diagnostic output cannot mutate the game or original input.
  own.afterEndTurn.board[0].stats=999999;
  own.purchases[0].cost=999999;
  assert.deepEqual(observed,advanceHeadlessGame(state));assert.equal(JSON.stringify(state),input);
  const next=advanceHeadlessGameWithRecruitFlowDiagnostics(observed,()=>assert.fail("combat phase emitted recruit"));
  assert.deepEqual(next,advanceHeadlessGame(observed));
});

test("v98 baseline AI uses Methodical Madness on an actual friendly Demon and consumes two shop bodies",()=>{
  const {state,player}=lateRecruit(0x981,LIVE_ROSTER_VERSION);
  player.heroPowerId=null;player.trinketIds=[];player.gold=0;player.board=[minion("s15-BG36_731","imp")];
  player.shop=[minion("BG35_801","food1",{attack:8,health:10,divineShield:true}),minion("BG35_801","food2",{attack:12,health:14,taunt:true})];
  const d=getTavernSpellDefinition("s15-BG36_880");
  player.hand=[{kind:"tavernSpell",instanceId:"madness",definitionId:d.id,cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target}];
  const result=recruitWith(state,"late-game-v6");
  const body=result.board.find(c=>c.instanceId==="imp")!;
  assert.deepEqual([body.attack,body.health,body.divineShield,body.taunt],[24,26,true,true]);
  assert.ok(!result.hand.some(c=>c.instanceId==="madness"));
});

test("v98 baseline AI buys and plays a real Imp-lusionist offer when developing its occupied board",()=>{
  const {state,player}=lateRecruit(0x982,LIVE_ROSTER_VERSION);
  player.heroPowerId=null;player.trinketIds=[];player.gold=3;player.board=plainBodies(2,1);
  player.shop=[minion("s15-BG36_731","new-imp")];
  const result=recruitWith(state,"late-game-v6");
  assert.ok(result.board.some(c=>c.instanceId==="new-imp"));
});

test("v99 baseline AI buys Devilish Distractor and casts a real targeted spell to improve the Tavern",()=>{
  const {state,player}=lateRecruit(0x991,LIVE_ROSTER_VERSION);
  for(const p of state.players)p.isHuman=false;
  player.heroPowerId=null;player.trinketIds=[];player.gold=3;player.board=plainBodies(2,1);
  player.shop=[minion("s15-BG36_762","distractor")];
  assert.ok(recruitWith(state,"late-game-v6").board.some(c=>c.instanceId==="distractor"));
  const next=lateRecruit(0x992,LIVE_ROSTER_VERSION);
  next.player.heroPowerId=null;next.player.trinketIds=[];next.player.gold=0;
  next.player.board=[minion("s15-BG36_762","distractor"),...plainBodies(2,1)];
  const d=getTavernSpellDefinition("tavern-spell-fortify");
  next.player.hand=[{kind:"tavernSpell",definitionId:d.id,instanceId:"buff",cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target}];
  const out=recruitWith(next.state,"late-game-v6");
  assert.equal(out.tavernMinionAttackBonus,1);assert.equal(out.tavernMinionHealthBonus,2);
});


test("real end-turn source observer attributes self growth separately and cannot change gameplay",()=>{
  const {state,player}=lateRecruit(0x991,LIVE_ROSTER_VERSION);
  for(const p of state.players)p.isHuman=false;
  player.heroPowerId=null;player.trinketIds=[];player.gold=0;
  player.board=[minion("s15-BG28_590","whelp"),minion("s15-BG28_590","gold-whelp",{golden:true,health:6})];
  const input=JSON.stringify(state),rows:import("../lib/game/engine.ts").AiEndTurnSourceRow[]=[];
  const observed=advanceHeadlessGameWithEndTurnSourceDiagnostics(state,row=>rows.push(row));
  assert.deepEqual(observed,advanceHeadlessGame(state));assert.equal(JSON.stringify(state),input);
  const own=rows.find(r=>r.seat===player.id)!;
  const ordinary=own.events.find(e=>e.hostId==="whelp"&&e.mechanic==="buff")!;
  const golden=own.events.find(e=>e.hostId==="gold-whelp"&&e.mechanic==="buff")!;
  assert.equal(ordinary.stats,2);assert.equal(golden.stats,4);
  assert.deepEqual(ordinary.retained,[{id:"whelp",definitionId:"s15-BG28_590",delta:2}]);
  assert.deepEqual(golden.retained,[{id:"gold-whelp",definitionId:"s15-BG28_590",delta:4}]);
  assert.equal(own.events.reduce((sum,e)=>sum+e.stats,0),6);
  ordinary.retained[0].delta=999999;own.before.board[0].stats=999999;
  assert.deepEqual(observed,advanceHeadlessGame(state));assert.equal(JSON.stringify(state),input);
  assert.deepEqual(advanceHeadlessGameWithEndTurnSourceDiagnostics(observed,()=>assert.fail("combat emitted recruit")),advanceHeadlessGame(observed));
});

test("v100 seven-seat baseline AI buys Trapped Clapper and real combat deathrattle queues Fodder",()=>{
  const {state,player}=lateRecruit(0x994,LIVE_ROSTER_VERSION);
  player.heroPowerId=null;player.trinketIds=[];player.gold=3;player.board=[];
  player.shop=[minion("s15-BG36_730","clapper")];
  state.players[0].board=[minion("BG35_801","opponent",{attack:100,health:1000})];
  const result=recruitWith(state,"late-game-v6");
  assert.ok(result.board.some(c=>c.instanceId==="clapper"));
  assert.deepEqual(result.demonFodderRefreshQueue,[1,1,1]);
});
test("visible growth inputs observe actual keyword set and food selection without affecting live recruit",()=>{
  const {state,player}=lateRecruit(0x995,LIVE_ROSTER_VERSION);
  for(const p of state.players)p.isHuman=false;
  player.heroPowerId=null;player.trinketIds=[];player.gold=0;
  player.board=[minion("s15-BG37_883","watcher"),minion("BG34_500","eater"),minion("BG35_801","keyword",{taunt:true,divineShield:true})];
  player.shop=[minion("BG35_801","high-health",{attack:3,health:20}),minion("BG35_801","high-attack",{attack:30,health:1})];
  const rows:import("../lib/game/engine.ts").AiEndTurnSourceRow[]=[];
  const observed=advanceHeadlessGameWithEndTurnSourceDiagnostics(state,row=>rows.push(row),true);
  assert.deepEqual(observed,advanceHeadlessGame(state));
  const own=rows.find(r=>r.seat===player.id)!;
  assert.ok(own.growth);assert.equal(own.growth.afterActions.gold,0);assert.deepEqual(own.growth.afterActions.keywords,["divineShield","taunt"]);
  const eater=own.events.find(e=>e.hostId==="eater")!;
  assert.ok(eater.visible);assert.equal(eater.stats,23);
  assert.deepEqual(eater.visible.before.shop.map(c=>c.id),["high-health","high-attack"]);
  assert.deepEqual(eater.visible.after.shop.map(c=>c.id),["high-attack"]);
  const watcher=own.events.find(e=>e.hostId==="watcher")!;
  assert.ok(watcher.visible);assert.equal(watcher.visible.before.elementalCount,2);assert.equal(watcher.stats,42);
  watcher.visible.before.keywords.splice(0);eater.visible.after.shop[0].health=999999;
  assert.deepEqual(observed,advanceHeadlessGame(state));
});

test("actual full-hand Golden Rescue Bot loses one guaranteed Repair Job; cast-first real sequence keeps both; nine-card control",()=>{
  const repair="s15-BG36_624",rescue="s15-BG36_854";
  function setup(n:number){
    const {state,player}=lateRecruit(0x995,LIVE_ROSTER_VERSION);
    player.board=plainBodies(6,200);player.heroPowerId=null;player.trinketIds=[];player.gold=0;
    const d=getTavernSpellDefinition(repair);
    player.hand=[minion(rescue,"golden-rescue",{golden:true,attack:8,health:2}),
      {kind:"tavernSpell",instanceId:"existing-repair",definitionId:d.id,cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target},
      ...Array.from({length:n-2},(_,i)=>minion("BG35_801","delayed-"+i,{golden:true,playableFromRound:state.round+1}))];
    return {state,player};
  }
  for(const n of [10,9]){
    const {state,player}=setup(n);
    for(const p of state.players)p.isHuman=false;
    const rows:import("../lib/game/engine.ts").AiHandCapacityRow[]=[];
    const original=JSON.stringify(state);
    const observed=advanceHeadlessGameWithHandCapacityDiagnostics(state,row=>rows.push(row));
    assert.deepEqual(observed,advanceHeadlessGame(state));assert.equal(JSON.stringify(state),original);
    const row=rows.find(r=>r.seat===player.id)!;
    const blocked=row.grants.filter(g=>g.stage==="actions"&&g.path==="fixed-recruit-spell"&&g.definitionId===repair).reduce((s,g)=>s+g.count,0);
    assert.equal(blocked,n===10?1:0);
    assert.equal(row.grants.filter(g=>g.stage==="actions"&&g.result==="added"&&g.definitionId===repair).length,n===10?1:2);
    assert.ok(row.choices.some(c=>c.action==="play"&&c.definitionId===rescue&&c.handSize===n));
    assert.equal(row.before.hand.filter(c=>c.state==="delayed").length,n-2);
  }
  const negative=setup(10);
  for(const p of negative.state.players)p.isHuman=false;
  const held=negative.player.hand.find(c=>c.instanceId==="golden-rescue")!;
  assert.ok(held.kind==="minion");held.playableFromRound=negative.state.round+1;
  const controlRows:import("../lib/game/engine.ts").AiHandCapacityRow[]=[];
  const control=advanceHeadlessGameWithHandCapacityDiagnostics(negative.state,row=>controlRows.push(row));
  assert.deepEqual(control,advanceHeadlessGame(negative.state));
  assert.ok(!controlRows.find(r=>r.seat===negative.player.id)!.grants.some(g=>g.path==="fixed-recruit-spell"&&g.result==="blocked"));
  assert.ok(controlRows.find(r=>r.seat===negative.player.id)!.afterActions!.hand.some(c=>c.id==="golden-rescue"&&c.state==="delayed"));
  // Exercise exactly the legal cast-first sequence in the real human engine,
  // without replacing the AI policy or copying a hypothetical reward.
  const {state,player}=setup(10);
  const human=state.players[0];human.board=player.board;human.hand=player.hand;human.heroPowerId=null;human.trinketIds=[];
  player.board=[];player.hand=[];
  let t=gameTransition(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:"existing-repair",targetInstanceId:human.board[0].instanceId});
  assert.equal(t.accepted,true);
  t=gameTransition(t.state,{type:"PLAY_HAND_CARD",cardInstanceId:"golden-rescue"});
  assert.equal(t.accepted,true);assert.equal(t.state.players[0].hand.filter(c=>c.definitionId===repair).length,2);
});

test("v101 baseline AI uses visible Rally composition to buy Bloodsnout",()=>{
  const {state,player}=lateRecruit(0x57103,LIVE_ROSTER_VERSION);
  player.heroPowerId=null;player.trinketIds=[];player.gold=3;player.tavernTier=6;
  player.board=[minion("s15-BG20_104","bonker"),minion("s15-BG33_883","vine")];
  player.shop=[minion("s15-BG33_884","bloodsnout")];
  const next=recruitWith(state,"late-game-v6");
  assert.ok(next.board.some(c=>c.instanceId==="bloodsnout"));
});

test("v102 baseline AI recruits Gatekeeper and uses held targeted spell on a legal Gatekeeper target",()=>{
  const {state,player}=lateRecruit(0x59103,LIVE_ROSTER_VERSION);
  player.heroPowerId=null;player.trinketIds=[];player.gold=3;player.tavernTier=6;
  player.board=[minion("BG24_009","demon"),minion("BG32_330","murloc")];
  player.shop=[minion("s15-BG36_640","gatekeeper")];
  let recruited=recruitWith(state,"late-game-v6");
  assert.ok(recruited.board.some(c=>c.instanceId==="gatekeeper"));
  const next=lateRecruit(0x59104,LIVE_ROSTER_VERSION);
  next.player.heroPowerId=null;next.player.trinketIds=[];next.player.gold=0;
  next.player.board=[minion("BG24_009","demon"),minion("BG32_330","murloc"),minion("s15-BG36_640","gatekeeper")];
  const d=getTavernSpellDefinition("tavern-spell-fortify");
  next.player.hand=[{kind:"tavernSpell",instanceId:"fortify",definitionId:d.id,cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target}];
  recruited=recruitWith(next.state,"late-game-v6");
  assert.equal(recruited.tavernSpellsCast,2);
  assert.equal(recruited.hand.filter(c=>c.instanceId==="fortify").length,0);
  const gate=recruited.board.find(c=>c.instanceId==="gatekeeper")!;
  assert.deepEqual([gate.attack,gate.health],[9,12]);
});

test("actual Tavern conversion observer counts printed Tea Set recipients without changing any game state",()=>{
  for(const golden of [false,true]){
    const {state,player}=lateRecruit(0x10260,LIVE_ROSTER_VERSION);
    for(const p of state.players)p.isHuman=false;
    player.gold=0;player.heroPowerId=null;player.trinketIds=[];
    player.board=[minion("BG24_715","strong",{attack:1000,health:1000}),
      minion("s15-BG36_640","gate",{golden}),minion("s15-BG34_175","mech"),minion("s15-BG33_809","mech2")];
    const d=getTavernSpellDefinition("tavern-spell-pointy-arrow");
    player.hand=[{kind:"tavernSpell",instanceId:"arrow",definitionId:d.id,cardId:d.cardId,name:d.name,
      description:d.description,tier:d.tier,cost:d.cost,target:d.target,spellFamily:"tavern"}];
    const input=JSON.stringify(state),rows:import("../lib/game/engine.ts").AiTavernConversionDiagnostic[]=[];
    const observed=advanceHeadlessGameWithTavernConversionDiagnostics(state,row=>rows.push(row));
    assert.deepEqual(observed,advanceHeadlessGame(state));assert.equal(JSON.stringify(state),input);
    const row=rows.find(x=>x.seat===player.id&&x.effect==="pointyArrow")!;
    assert.ok(row);assert.equal(row.chosen.instanceId,"strong");assert.equal(row.chosen.floor,4);
    const gate=row.options.find(c=>c.instanceId==="gate")!;
    assert.equal(gate.floor,4+12*(golden?2:1));assert.equal(row.actualBoardDelta,4);
    assert.equal(row.structuralWindow,true);assert.equal(row.gap,gate.floor-4);
    gate.floor=99999;assert.deepEqual(observed,advanceHeadlessGame(state));
  }
});

test("v103 baseline AI legally recruits Sanctifier and uses a held target spell",()=>{
  const {state,player}=lateRecruit(0x62105,LIVE_ROSTER_VERSION);
  player.heroPowerId=null;player.trinketIds=[];player.gold=3;player.board=[minion("s15-BG33_809","shield")];
  player.shop=[minion("s15-BG37_173","sanctifier")];
  assert.ok(recruitWith(state,"late-game-v6").board.some(c=>c.instanceId==="sanctifier"));
  const next=lateRecruit(0x62106,LIVE_ROSTER_VERSION);next.player.heroPowerId=null;next.player.trinketIds=[];next.player.gold=0;
  next.player.board=[minion("s15-BG33_809","shield"),minion("s15-BG37_173","sanctifier")];
  const d=getTavernSpellDefinition("tavern-spell-pointy-arrow");
  next.player.hand=[{kind:"tavernSpell",instanceId:"arrow",definitionId:d.id,cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target}];
  const recruited=recruitWith(next.state,"late-game-v6");
  assert.equal(recruited.tavernSpellsCast,2);assert.equal(recruited.hand.some(c=>c.instanceId==="arrow"),false);
  const after=recruited.board.find(c=>c.instanceId==="sanctifier")!;
  assert.deepEqual([after.attack,after.health],[12,10]);
});

test("v104 baseline AI legally recruits Tidecaller and realizes actual friendly spell growth",()=>{
  const {state,player}=lateRecruit(0x62110,LIVE_ROSTER_VERSION);
  player.heroPowerId=null;player.trinketIds=[];player.gold=3;player.board=[minion("s15-BG32_336","fish")];
  player.shop=[minion("s15-BG36_704","tidecaller")];
  assert.ok(recruitWith(state,"late-game-v6").board.some(c=>c.instanceId==="tidecaller"));
  const next=lateRecruit(0x62111,LIVE_ROSTER_VERSION);next.player.heroPowerId=null;next.player.trinketIds=[];next.player.gold=0;
  next.player.board=[minion("s15-BG36_704","tidecaller"),minion("s15-BG32_336","fish"),minion("BG24_715","big",{attack:100,health:100})];
  const d=getTavernSpellDefinition("tavern-spell-pointy-arrow");
  next.player.hand=[{kind:"tavernSpell",instanceId:"arrow",definitionId:d.id,cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target}];
  const recruited=recruitWith(next.state,"late-game-v6");
  assert.equal(recruited.tavernSpellsCast,1);assert.equal(recruited.hand.some(c=>c.instanceId==="arrow"),false);
  const after=recruited.board.find(c=>c.instanceId==="tidecaller")!;
  assert.equal(after.health,13);assert.ok(after.attack>=9);
  assert.deepEqual(recruited.board.filter(c=>c.instanceId==="big").map(c=>[c.attack,c.health]),[[100,100]]);
});


test("actual spell/engine sequence observes an existing affordable offer before buying and playing it",()=>{
  for(const gold of [3,2]){
    const {state,player}=lateRecruit(0x62115,LIVE_ROSTER_VERSION);
    for(const p of state.players)p.isHuman=false;
    player.heroPowerId=null;player.trinketIds=[];player.gold=gold;player.tavernTier=6;
    player.board=[minion("s15-BG32_336","fish",{attack:100,health:100})];
    player.shop=[minion("s15-BG36_704","tidecaller")];
    const d=getTavernSpellDefinition("tavern-spell-pointy-arrow");
    player.hand=[{kind:"tavernSpell",instanceId:"arrow",definitionId:d.id,cardId:d.cardId,name:d.name,
      description:d.description,tier:d.tier,cost:d.cost,target:d.target,spellFamily:"tavern"}];
    const input=JSON.stringify(state),rows:import("../lib/game/engine.ts").AiSpellEngineSequenceRow[]=[];
    const observed=advanceHeadlessGameWithSpellEngineSequenceDiagnostics(state,row=>rows.push(row));
    assert.deepEqual(observed,advanceHeadlessGame(state));assert.equal(JSON.stringify(state),input);
    const row=rows.find(r=>r.seat===player.id)!;
    const cast=row.actions.find(a=>a.kind==="cast"&&a.instanceId==="arrow");
    assert.ok(cast&&cast.kind==="cast",JSON.stringify(row));assert.equal(cast.origin,"held");
    assert.equal(cast.targetId,"fish");assert.equal(cast.gold,gold);assert.equal(cast.boardTribeCounts.murloc,1);
    if(gold===3){
      assert.deepEqual(cast.offers.map(o=>[o.instanceId,o.cost,o.mechanisms]),[["tidecaller",3,["tribe:murloc"]]]);
      const buy=row.actions.findIndex(a=>a.kind==="buy"&&a.instanceId==="tidecaller");
      const play=row.actions.findIndex(a=>a.kind==="play"&&a.instanceId==="tidecaller");
      assert.ok(buy>row.actions.indexOf(cast)&&play>buy);
      const summary=summarizeSpellEngineSequences([{...row,seed:0x62115}]);
      assert.equal(summary.strongPairs,1,JSON.stringify({row,summary}));assert.equal(summary.windows,1);assert.equal(summary.gate,false);
      const reversed={...row,actions:[...row.actions].reverse(),seed:0x62115};
      assert.equal(summarizeSpellEngineSequences([reversed]).purchasedAndPlayedPairs,0);
      const wrongOffer=structuredClone(row);
      const wrongCast=wrongOffer.actions.find(a=>a.kind==="cast")!;
      if(wrongCast.kind!=="cast")throw Error("cast missing");
      wrongCast.offers[0].instanceId="different-original";
      assert.equal(summarizeSpellEngineSequences([{...wrongOffer,seed:0x62115}]).purchasedAndPlayedPairs,0);
      cast.offers[0].mechanisms.push("mutated");assert.deepEqual(observed,advanceHeadlessGame(state));
    }else assert.equal(cast.offers.length,0);
  }
});

test("v105 baseline AI recruits Batty Terrorguard with a visible Demon and spends a real spell to feed it",()=>{
  let fixture=lateRecruit(0x62130,LIVE_ROSTER_VERSION);
  fixture.player.heroPowerId=null;fixture.player.trinketIds=[];fixture.player.gold=3;
  fixture.player.board=[minion("s15-BG36_762","recipient")];
  fixture.player.shop=[minion("s15-BG31_871","batty"),minion("BG24_009","food",{attack:2,health:2})];
  assert.ok(recruitWith(fixture.state,"late-game-v6").board.some(c=>c.instanceId==="batty"));
  fixture=lateRecruit(0x62131,LIVE_ROSTER_VERSION);
  fixture.player.heroPowerId=null;fixture.player.trinketIds=[];fixture.player.gold=0;
  fixture.player.board=[minion("s15-BG36_762","recipient"),minion("s15-BG31_871","batty")];
  fixture.player.shop=[minion("BG24_009","food",{attack:9,health:12})];
  const d=getTavernSpellDefinition("tavern-spell-tavern-coin");
  fixture.player.hand=[{kind:"tavernSpell",instanceId:"coin",definitionId:d.id,cardId:d.cardId,name:d.name,
    description:d.description,tier:d.tier,cost:d.cost,target:d.target,spellFamily:"tavern"}];
  const before=fixture.player.board[0];
  const recruited=recruitWith(fixture.state,"late-game-v6");
  assert.ok(!recruited.hand.some(c=>c.instanceId==="coin"));assert.ok(!recruited.shop.some(c=>c.instanceId==="food"));
  const after=recruited.board.find(c=>c.instanceId==="recipient")!;
  assert.deepEqual([after.attack,after.health],[before.attack+9,before.health+12]);
});

test("v106 baseline AI plays the updated Balladist and assigns its actual spent-gold health buff",()=>{
  const fixture=lateRecruit(0x62231,LIVE_ROSTER_VERSION);
  fixture.player.heroPowerId=null;fixture.player.trinketIds=[];fixture.player.gold=0;
  fixture.player.goldSpentThisTurn=8;
  fixture.player.board=[minion("BG26_135","target",{attack:100,health:100})];
  fixture.player.shop=[];
  fixture.player.hand=[minion("s15-BG26_814","balladist")];
  const recruited=recruitWith(fixture.state,"late-game-v6");
  assert.ok(recruited.board.some(c=>c.instanceId==="balladist"));
  assert.equal(recruited.board.find(c=>c.instanceId==="target")?.health,110);
});

test("v107 AI can buy and play Humming Bird with a visible mixed warband",()=>{
  const fixture=lateRecruit(0x62340,LIVE_ROSTER_VERSION);
  fixture.player.heroPowerId=null;fixture.player.trinketIds=[];fixture.player.gold=3;
  fixture.player.board=[minion("BG26_135","pirate"),minion("BG29_611","mixed")];
  fixture.player.shop=[minion("s15-BG26_805","bird")];
  const recruited=recruitWith(fixture.state,"late-game-v6");
  assert.ok(recruited.board.some(c=>c.instanceId==="bird"));
});

test("held battlecry cycle diagnostic settles four real actions, without editing live state",()=>{
  const {state,player}=lateRecruit(0x62401,LIVE_ROSTER_VERSION);
  player.heroPowerId=null;player.trinketIds=[];
  player.board=plainBodies(7,200);
  player.hand=[minion("BG35_702","cycle"),minion("BG29_611","replacement",{attack:100,health:100})];
  player.tavernSpellsCastThisTurn=150;
  const before=JSON.stringify(state);
  const row=diagnoseAiHeldBattlecryCycle(state,player,"budget");
  assert.equal(row.status,"confirmed",JSON.stringify(row));
  assert.equal(row.settled!.statGain,404);
  assert.equal(row.settled!.retainedStatGain,604);
  assert.equal(row.settled!.handReduction,2);
  assert.equal(row.settled!.goldGain,2);
  assert.equal(JSON.stringify(state),before);
  const changed=structuredClone(state);
  const p=playerById(changed);
  p.frozen=true;
  assert.equal(diagnoseAiHeldBattlecryCycle(changed,p,"budget").status,"protected");
  p.frozen=false;
  p.hand=p.hand.slice(0,1);
  assert.equal(diagnoseAiHeldBattlecryCycle(changed,p,"budget").status,"outside");
  assert.equal(diagnoseAiHeldBattlecryCycle(state,player,"action-limit").status,"protected");
  // Deryl's real sale consumes RNG; the diagnostic must discard the trial
  // without recording any alternative stats or mutating its input.
  const random=structuredClone(state),randomPlayer=playerById(random);
  randomPlayer.heroPowerId="hero-power-tb_baconshop_hp_042";
  for(const card of randomPlayer.board)(card.effectCounters??={}).derylHat=1;
  const randomBefore=JSON.stringify(random);
  const rejected=diagnoseAiHeldBattlecryCycle(random,randomPlayer,"budget");
  assert.equal(rejected.status,"rng-or-interaction",JSON.stringify(rejected));
  assert.equal(rejected.settled,undefined);
  assert.equal(JSON.stringify(random),randomBefore);
  const obvious=structuredClone(state),obviousPlayer=playerById(obvious);
  obviousPlayer.hand=[minion("BG35_702","cycle"),minion("BG29_611","huge",{attack:999,health:999})];
  assert.equal(diagnoseAiHeldBattlecryCycle(obvious,obviousPlayer,"budget").status,"direct-action");
});

test("held battlecry observer does not alter actual headless transition and detaches report",()=>{
  const fixture=lateRecruit(0x62402,LIVE_ROSTER_VERSION);
  const {state,player}=fixture;
  for(const p of state.players)p.isHuman=false;
  player.heroPowerId=null;player.trinketIds=[];
  player.board=plainBodies(7,200);
  player.hand=[minion("BG35_702","cycle"),minion("BG29_611","replacement",{attack:100,health:100})];
  player.tavernSpellsCastThisTurn=150;
  const rows:ReturnType<typeof diagnoseAiHeldBattlecryCycle>[]=[];
  const expected=advanceHeadlessGame(state);
  const actual=advanceHeadlessGameWithHeldBattlecryCycleDiagnostics(state,row=>rows.push(row));
  assert.deepEqual(actual,expected);
  assert.ok(rows.some(row=>row.seat===player.id));
  rows[0].gold=-999;
  assert.deepEqual(actual,expected);
});

test("v108 AI can buy and play Twilight Traverser to build its midgame economy",()=>{
  const fixture=lateRecruit(0x62510,LIVE_ROSTER_VERSION);
  fixture.player.heroPowerId=null;fixture.player.trinketIds=[];fixture.player.gold=3;
  fixture.player.board=[minion("BG29_611","mixed")];
  fixture.player.shop=[minion("s15-BG37_012","traverser")];
  const recruited=recruitWith(fixture.state,"late-game-v6");
  assert.ok(recruited.board.some(c=>c.instanceId==="traverser"));
});

test("recruit-combat lineage joins a real paid physical card to that recruit's actual fight",()=>{
  const {state,player}=lateRecruit(0x1760,LIVE_ROSTER_VERSION);
  for(const p of state.players)p.isHuman=false;
  player.heroPowerId=null;player.trinketIds=[];player.gold=3;player.board=plainBodies(2,1);
  player.shop=[minion("s15-BG36_854","lineage-rescue")];
  const rows:import("../lib/game/engine.ts").AiRecruitFlowRow[]=[];
  const observed=advanceHeadlessGameWithRecruitFlowDiagnostics(state,row=>rows.push(row));
  assert.deepEqual(observed,advanceHeadlessGame(state));
  const own=rows.find(r=>r.seat===player.id)!;
  const battle=observed.lastRoundBattles.find(b=>b.playerAId===player.id||(!b.isGhost&&b.playerBId===player.id))!;
  const snapshot=JSON.stringify([own,battle]);
  const side=traceRecruitCombatSide(own,battle);
  assert.equal(JSON.stringify([own,battle]),snapshot);
  assert.ok(own.purchases.some(p=>p.instanceId==="lineage-rescue"&&p.cost===3));
  const body=side.bodies.find(b=>b.id==="lineage-rescue")!;
  assert.equal(body.origin,"paidGold");assert.equal(body.cost,3);
  assert.equal(body.attackEvents,battle.events.filter(e=>e.type==="attack"&&e.actorInstanceId===body.id&&e.actorPlayerId===player.id).length);
  assert.throws(()=>traceRecruitCombatSide({...own,round:own.round+1},battle),/mismatch/);
});

test("lineage separates shield breaks and retaliation from a genuine no-observed-event fragile paid replacement",()=>{
  const {state,player}=lateRecruit(0x1761,S15_V111_ROSTER_VERSION);
  for(const p of state.players)p.isHuman=false;
  const rows:import("../lib/game/engine.ts").AiRecruitFlowRow[]=[];
  const observed=advanceHeadlessGameWithRecruitFlowDiagnostics(state,row=>rows.push(row));
  const row=structuredClone(rows.find(r=>r.seat===player.id)!);
  const fight=structuredClone(observed.lastRoundBattles.find(b=>b.playerAId===player.id||(!b.isGhost&&b.playerBId===player.id))!);
  const seat=player.id;
  const enemy=fight.playerAId===seat?fight.playerBId:fight.playerAId;
  row.round=9;row.afterEndTurn.tier=4;fight.round=9;fight.isGhost=false;fight.playerAId=seat;fight.playerBId=enemy;fight.winnerId=enemy;
  const make=(id:string,attack:number,health:number)=>minion("dragonspawn-lieutenant",id,{attack,health,taunt:false});
  const bodies=[make("front",4,4),make("fragile",20,5),make("retaliates",20,5),make("shield-break",20,5),make("source-effect",20,5),make("held-copy",20,5),make("same-id-survivor",20,5)];
  // The template is a conservative synthetic plain body (printed Taunt removed).
  const snapshot=(c:BoardMinionInstance)=>({instanceId:c.instanceId,definitionId:c.definitionId,golden:false,stats:c.attack+c.health,recurring:false});
  row.before.board=[bodies[0],bodies[6]].map(snapshot);
  row.afterActions.board=bodies.map(snapshot);row.afterEndTurn.board=bodies.map(snapshot);
  row.purchases=bodies.slice(1,5).map(c=>({kind:"minion",definitionId:c.definitionId,instanceId:c.instanceId,currency:"gold",cost:3}));
  row.sales=[];
  fight.initialBoards[seat]=bodies;fight.finalBoards[seat]=[bodies[6]];
  const event=(type:import("../lib/game/types.ts").BattleEventType,actor:string,id:string,target?:string,amount?:number)=>({type,index:0,message:"synthetic",actorPlayerId:actor,actorInstanceId:id,targetPlayerId:target,amount});
  fight.events=[event("attack",seat,"front",enemy),
    event("death",seat,"fragile"),event("damage",seat,"retaliates",enemy,20),event("death",seat,"retaliates"),
    event("shieldBroken",seat,"shield-break",enemy),event("death",seat,"shield-break"),
    event("cardGain",seat,"source-effect",seat,1),event("death",seat,"source-effect"),
    event("death",seat,"held-copy")].map((e,index)=>({...e,index}));
  const side=traceRecruitCombatSide(row,fight),by=Object.fromEntries(side.bodies.map(b=>[b.id,b]));
  assert.equal(by.fragile.structuralWindow,true);assert.equal(by.retaliates.structuralWindow,false);
  assert.equal(by.retaliates.grossEnemyDamage,20);assert.equal(by.retaliates.attackEvents,0);
  assert.equal(by["shield-break"].enemyShieldsBroken,1);assert.equal(by["shield-break"].structuralWindow,false);
  assert.equal(by["source-effect"].sourceSignals,1);assert.equal(by["source-effect"].structuralWindow,false);
  assert.equal(by["held-copy"].origin,"otherActionAddition");assert.equal(by["held-copy"].structuralWindow,false);
  assert.equal(by["same-id-survivor"].survivedSameId,true);
  const game={seed:1,phaseCount:20,trajectorySha256:"a".repeat(64),sides:[side]};
  const sum=summarizeCombatLineage([game]);
  assert.equal(sum.structuralWindows.sides,1);assert.equal(sum.lateNonGhost.paidMinionQuotesMatchedInitial,4);assert.equal(sum.candidateGate,false);
  assert.throws(()=>summarizeCombatLineage([game,game]),/duplicate seed/);
  const altered=structuredClone(game);altered.sides[0].bodies[1].origin="retained";
  assert.throws(()=>summarizeCombatLineage([altered]),/invalid body lineage/);
  const duplicates=structuredClone(game);duplicates.sides.push(duplicates.sides[0]);assert.throws(()=>summarizeCombatLineage([duplicates]),/duplicate same-seat-round/);
  const rules={rosterVersion:S15_V111_ROSTER_VERSION};
  const manifest=JSON.stringify({protocol:"hstone-initial-tribe-v1",playedGames:0,onlyInitialPublicTribes:true,rules,selected:[{seed:1}]});
  const manifestSha=createHash("sha256").update(manifest).digest("hex");
  const report={kind:"summary",protocol:"actual-recruit-combat-lineage-v1",rules,manifestSha256:manifestSha,summary:sum};
  const archive=(g:typeof game,r:typeof report)=>Buffer.from(JSON.stringify({kind:"complete",game:g})+"\n"+JSON.stringify(r)+"\n");
  assert.deepEqual(verifyCombatLineageArchive(archive(game,report),manifest,manifestSha),report);
  assert.throws(()=>verifyCombatLineageArchive(archive({...game,seed:2},report),manifest,manifestSha),/schedule mismatch/);
  assert.throws(()=>verifyCombatLineageArchive(archive(game,{...report,summary:{...sum,candidateGate:true}}),manifest,manifestSha),/summary mismatch/);
});

test("paid minion journey follows actual physical direct purchase and natural Triple, without changing state",()=>{
  for(const triple of [false,true]){
    const {state,player}=lateRecruit(0x1762,LIVE_ROSTER_VERSION);
    for(const p of state.players)p.isHuman=false;
    player.heroPowerId=null;player.trinketIds=[];player.gold=3;
    player.board=triple?[minion("BG27_002","paid-own-a"),minion("BG27_002","paid-own-b")]:plainBodies(2,1);
    player.shop=[minion(triple?"BG27_002":"s15-BG36_854","paid-origin")];
    const rows:import("../lib/game/engine.ts").AiPaidMinionJourneyDiagnostic[]=[];
    const journey=createAiPaidMinionJourneySession(row=>rows.push(row));
    const next=journey.advance(state);assert.deepEqual(next,advanceHeadlessGame(state));
    const r=rows.find(r=>r.instanceId==="paid-origin");assert.ok(r);
    assert.equal(r.cost,3);assert.equal(r.currency,"gold");assert.equal(r.handBefore,0);assert.equal(r.boardBefore,2);
    assert.equal(r.firstRecruitFate,triple?"triple":"board");
    assert.equal(r.firstCombat,triple?"absent":"same-id");
    assert.equal(r.outcome,triple?"triple":"played");assert.equal(r.resolvedRound,r.acquiredRound);
    assert.equal(r.firstRecruitPlayed,!triple);
    journey.close(next.round);assert.equal(rows.filter(r=>r.instanceId==="paid-origin").length,1);
    assert.throws(()=>journey.advance(next),/already ended/);
  }
});

test("paid journey distinguishes a real magnetic host from unobserved disappearance and never records rejected quotes",()=>{
  const {state,player}=lateRecruit(0x1763,LIVE_ROSTER_VERSION);
  for(const p of state.players)p.isHuman=false;
  player.heroPowerId=null;player.trinketIds=[];player.gold=3;
  player.board=[...plainBodies(6,50),minion("s15-BG36_854","paid-host",{attack:80,health:80})];
  // Full warband, magnetic attachment, no open board slot.
  player.shop=[minion("BG26_146","paid-magnetic"),minion("BG27_002","not-affordable")];
  const rows:import("../lib/game/engine.ts").AiPaidMinionJourneyDiagnostic[]=[];
  const journey=createAiPaidMinionJourneySession(row=>rows.push(row));
  const next=journey.advance(state);assert.deepEqual(next,advanceHeadlessGame(state));
  const hit=rows.find(r=>r.instanceId==="paid-magnetic");assert.ok(hit);assert.equal(hit.firstRecruitFate,"magnetic");
  assert.equal(hit.outcome,"magnetic");assert.equal(hit.firstCombat,"absent");assert.equal(hit.firstRecruitPlayed,false);
  assert.ok(!rows.some(r=>r.instanceId==="not-affordable"));
  journey.close(next.round);
});

test("paid minion journey keeps a genuinely held physical shop card until later successful play",()=>{
  let {state,player}=lateRecruit(0x1764,LIVE_ROSTER_VERSION);
  for(const p of state.players)p.isHuman=false;
  player.heroPowerId=null;player.trinketIds=[];player.gold=3;player.board=plainBodies(2,5);
  player.shop=[minion("s15-BG36_854","paid-delayed",{attack:120,health:120,playableFromRound:state.round+1})];
  const rows:import("../lib/game/engine.ts").AiPaidMinionJourneyDiagnostic[]=[];
  const journey=createAiPaidMinionJourneySession(row=>rows.push(row));
  const step=()=>{const measured=journey.advance(state);assert.deepEqual(measured,advanceHeadlessGame(state));state=measured;};
  step();
  assert.ok(playerById(state).hand.some(c=>c.instanceId==="paid-delayed"));
  assert.ok(!rows.some(r=>r.instanceId==="paid-delayed"));
  step();assert.equal(state.phase,"recruit");
  player=playerById(state);player.gold=0;player.shop=[];player.spellShop=null;player.additionalSpellShop=[];
  step();
  const r=rows.find(r=>r.instanceId==="paid-delayed");assert.ok(r);
  assert.equal(r.firstRecruitFate,"hand");assert.equal(r.firstCombat,"absent");assert.equal(r.outcome,"played");
  assert.equal(r.resolvedRound,r.acquiredRound+1);
  journey.close(state.round);
});

test("paid journey archive independently verifies exact quotes, actual battle join, and frozen summary",()=>{
  const rows:import("../lib/game/engine.ts").AiPaidMinionJourneyDiagnostic[]=[];
  const {state,player}=lateRecruit(0x1765,S15_V112_ROSTER_VERSION);
  for(const p of state.players)p.isHuman=false;
  player.heroPowerId=null;player.trinketIds=[];player.gold=3;player.board=plainBodies(2,1);
  player.shop=[minion("s15-BG36_854","archive-paid")];
  const journey=createAiPaidMinionJourneySession(r=>rows.push(r));
  const next=journey.advance(state);assert.deepEqual(next,advanceHeadlessGame(state));journey.close(next.round);
  const r=rows.find(r=>r.instanceId==="archive-paid")!;assert.ok(r);
  const q={seat:r.seat,round:r.acquiredRound,id:r.instanceId,definitionId:r.definitionId,currency:r.currency,cost:r.cost,finalBoard:true,actualCombat:"same-id" as const,ghost:false,sold:false};
  const game={seed:10,phases:1,trajectorySha256:"a".repeat(64),quotes:[q],journeys:[r]};
  const sum=summarizePaidMinionJourney([game]);assert.equal(sum.total.count,1);assert.equal(sum.latePaidGold.count,1);
  assert.throws(()=>summarizePaidMinionJourney([{...game,quotes:[{...q,cost:2}]}]),/identity\/fate mismatch/);
  assert.throws(()=>summarizePaidMinionJourney([{...game,journeys:[]}]),/coverage mismatch/);
  assert.throws(()=>summarizePaidMinionJourney([{...game,quotes:[{...q,actualCombat:"absent"}]}]),/identity\/fate mismatch/);
  const rules={rosterVersion:S15_V112_ROSTER_VERSION};
  const manifest=JSON.stringify({protocol:"hstone-initial-tribe-v1",playedGames:0,onlyInitialPublicTribes:true,rules,selected:[{seed:10}]});
  const hash=createHash("sha256").update(manifest).digest("hex");
  const report={kind:"summary",protocol:"actual-paid-minion-journey-v1",rules,manifestSha256:hash,summary:sum};
  const raw=(g:typeof game,rep:typeof report)=>Buffer.from(JSON.stringify({kind:"complete",game:g})+"\n"+JSON.stringify(rep)+"\n");
  assert.deepEqual(verifyPaidMinionJourneyArchive(raw(game,report),manifest,hash),report);
  assert.throws(()=>verifyPaidMinionJourneyArchive(raw({...game,seed:9},report),manifest,hash),/schedule mismatch/);
  assert.throws(()=>verifyPaidMinionJourneyArchive(raw(game,{...report,summary:{...sum,phases:2}}),manifest,hash),/summary mismatch/);
});

test("paid cycle observer records actual low-level buy, play, and sale with independent quote/refund coverage and unchanged state",()=>{
  const {state,player}=lateRecruit(0x18101,LIVE_ROSTER_VERSION);
  for(const p of state.players)p.isHuman=false;
  player.heroPowerId=null;player.trinketIds=[];player.gold=3;
  player.board=plainBodies(7,1);
  assert.equal(player.board.length,7);
  player.shop=[minion("s15-BG36_854","cycle-purchase",{attack:120,health:120})];
  const rows:import("../lib/game/engine.ts").AiRecruitFlowRow[]=[];
  const next=advanceHeadlessGameWithRecruitFlowDiagnostics(state,r=>rows.push(r),true);
  assert.deepEqual(next,advanceHeadlessGame(state));
  const row=rows.find(r=>r.seat===player.id)!;
  const actions=row.cycleTransactions!;
  assert.ok(actions);
  const bought=actions.find(a=>a.kind==="buy"&&a.id==="cycle-purchase")!;
  const played=actions.find(a=>a.kind==="play"&&a.id==="cycle-purchase")!;
  const sold=actions.find(a=>a.kind==="sell")!;
  assert.ok(bought&&played&&sold);assert.equal(bought.cost,3);assert.equal(bought.currency,"gold");
  assert.ok(bought.visibleQuotes.some(q=>q.id===bought.id&&q.affordable));
  assert.equal(played.before.hand.some(c=>c.id===played.id),true);
  assert.equal(played.after.board.some(c=>c.id===played.id),true);
  assert.equal(sold.before.board.some(c=>c.id===sold.id),true);
  assert.equal(sold.after.board.some(c=>c.id===sold.id),false);
  assert.equal(row.sales.find(s=>s.instanceId===sold.id)?.refund,sold.refund);
  const battle=next.lastRoundBattles.find(b=>b.playerAId===player.id||b.playerBId===player.id)!;
  const extracted=extractPaidCycles(row,battle.initialBoards[player.id].map(c=>c.instanceId),battle.isGhost);
  assert.equal(extracted.buyCount,row.purchases.filter(p=>p.kind==="minion").length);
  assert.equal(extracted.saleCount,row.sales.length);
  const corrupted=structuredClone(row);corrupted.cycleTransactions!.find(a=>a.kind==="sell")!.refund+=1;
  assert.throws(()=>extractPaidCycles(corrupted,[],false),/coverage mismatch/);
  const ordinary:import("../lib/game/engine.ts").AiRecruitFlowRow[]=[];
  advanceHeadlessGameWithRecruitFlowDiagnostics(state,r=>ordinary.push(r));
  assert.equal(ordinary[0].cycleTransactions,undefined);
});
test("paid cycle classification keeps three action deltas separate from interleaved actions and does not turn missing signals into waste",()=>{
  type Tx=import("../lib/game/engine.ts").AiPaidCycleTransaction;
  const src={id:"cycled",definitionId:"body",kind:"minion" as const,stats:6,keywords:"",golden:false,attachments:0,counterState:"[]"};
  const ally={...src,id:"ally",definitionId:"other"};
  const generated={...src,id:"generated",kind:"tavernSpell" as const,stats:0};
  const snap=(gold:number,board:Tx["before"]["board"],hand:Tx["before"]["hand"]):Tx["before"]=>({gold,maxGold:10,nextGold:0,freeRefreshes:0,health:40,armor:0,battlecries:0,pending:false,board,hand,persistent:{gems:1}});
  const base={id:src.id,definitionId:src.definitionId,tier:4,origin:"direct" as const,parent:null,visibleQuotes:[],currency:null,cost:0,refund:0};
  const buy:Tx={...base,index:0,kind:"buy",currency:"gold",cost:3,before:snap(10,[ally],[]),after:snap(7,[ally],[src])};
  const play:Tx={...base,index:3,kind:"play",before:snap(4,[ally],[src]),after:snap(6,[{...ally,stats:9},src],[generated])};
  const sell:Tx={...base,index:8,kind:"sell",refund:1,before:snap(1,[{...ally,stats:9},src],[generated]),after:snap(2,[{...ally,stats:9}],[generated])};
  const c={id:src.id,seat:"player-1",profile:"balanced",round:9,buy,play,sell,nested:false,endBoardIds:["ally"],endHandIds:["generated"],combatInitialIds:["ally"],ghost:false};
  const r=classifyPaidCycle(c);
  assert.equal(r.status,"direct");if(r.status!=="direct")throw Error("direct");
  assert.deepEqual([r.netGold,r.otherGold,r.addedIds,r.newAtEnd,r.boardRetainedDelta,r.positiveSignal],[0,2,1,1,3,true]);
  const nothing=structuredClone(c);nothing.play.after=snap(4,[ally,src],[]);nothing.sell.before=snap(1,[ally,src],[]);nothing.sell.after=snap(2,[ally],[]);
  const n=classifyPaidCycle(nothing);assert.equal(n.status,"direct");if(n.status!=="direct")throw Error("direct");
  assert.deepEqual([n.netGold,n.positiveSignal,n.unvaluedSignal],[-2,false,false]);
  assert.equal(classifyPaidCycle({...c,sell:{...sell,origin:"spell"}}).status,"spell-sale");
  assert.equal(classifyPaidCycle({...c,nested:true}).status,"nested-or-pending");
  assert.equal(classifyPaidCycle({...c,play:null}).status,"no-play");
  assert.throws(()=>classifyPaidCycle({...c,combatInitialIds:[src.id]}),/invalid physical cycle/);
});

test("battlecry discount observer reconciles actual buys, grant and charge without changing state",async()=>{
  const {advanceHeadlessGameWithBattlecryDiscountDiagnostics}=await import("../lib/game/engine.ts");
  const {verifyDiscountRow}=await import("../scripts/diagnose-ai-battlecry-discounts.ts");
  const {state,player}=lateRecruit(0x18401,LIVE_ROSTER_VERSION);
  for(const p of state.players)p.isHuman=false;
  player.heroPowerId=null;player.trinketIds=[];player.gold=2;
  player.board=[minion("s15-BG37_009","discount-source")];
  player.nextBattlecryMinionDiscounts=1;
  player.shop=[minion("s15-BG37_041","discount-recruit",{attack:75,health:75})];
  const original=JSON.stringify(state);
  const rows:import("../lib/game/engine.ts").AiBattlecryDiscountRow[]=[];
  const next=advanceHeadlessGameWithBattlecryDiscountDiagnostics(state,r=>rows.push(r));
  assert.equal(JSON.stringify(state),original);
  assert.deepEqual(next,advanceHeadlessGame(state));
  const r=rows.find(r=>r.seat===player.id)!;
  assert.equal(r.start,1);assert.equal(r.afterActions,0);assert.equal(r.end,1);
  const buy=r.events.find(e=>e.kind==="buy");
  assert.ok(buy?.kind==="buy");assert.deepEqual([buy.id,buy.cost,buy.withoutCost,buy.withoutAffordable,buy.chargedGold,buy.before,buy.after],["discount-recruit",2,3,false,2,1,0]);
  assert.deepEqual(verifyDiscountRow(r),{earned:1,spent:1,quotedSaving:1,actualSaving:1,unpriced:0,unlocked:1});
  const broken=structuredClone(r);broken.events[0].after+=1;assert.throws(()=>verifyDiscountRow(broken),/debit mismatch/);
});
test("battlecry discount diagnostic distinguishes zero-price debit and actual one-Gold saving, rejects fabricated continuity",async()=>{
  const {verifyDiscountRow,summarizeDiscountGames}=await import("../scripts/diagnose-ai-battlecry-discounts.ts");
  const {state,player}=lateRecruit(0x18402,LIVE_ROSTER_VERSION);
  for(const p of state.players)p.isHuman=false;
  player.heroPowerId=null;player.trinketIds=[];player.gold=1;player.board=[minion("s15-BG37_009","discount-source")];
  player.nextBattlecryMinionDiscounts=2;
  player.shop=[minion("s15-BG37_041","zero-discount",{attack:75,health:75,shopPriceReduction:3})];
  const {advanceHeadlessGameWithBattlecryDiscountDiagnostics}=await import("../lib/game/engine.ts");
  const rows:import("../lib/game/engine.ts").AiBattlecryDiscountRow[]=[];
  const next=advanceHeadlessGameWithBattlecryDiscountDiagnostics(state,r=>rows.push(r));
  assert.deepEqual(next,advanceHeadlessGame(state));
  const r=rows.find(x=>x.seat===player.id)!;
  assert.ok(r.events.some(e=>e.kind==="buy"&&e.id==="zero-discount"&&e.cost===0&&e.withoutCost===0));
  const totals=verifyDiscountRow(r);assert.equal(totals.spent,1);assert.equal(totals.actualSaving,0);
  const bad=structuredClone(r);bad.start++ ;assert.throws(()=>verifyDiscountRow(bad),/continuity mismatch/);
  // The observation's actual game began from a hand-crafted nonzero balance;
  // the complete-game aggregator must reject it as a natural trajectory.
  assert.throws(()=>summarizeDiscountGames([{seed:1,phases:1,trajectorySha256:"a".repeat(64),rounds:[r],
    final:next.players.map(p=>({seat:p.id,credit:p.nextBattlecryMinionDiscounts??0,alive:p.alive}))}]),/cross-turn credit mismatch/);
});

test("beast spell diagnostic records actual late friendly target and doubled army bonus without changing game",async()=>{
  const {advanceHeadlessGameWithBeastSpellDiagnostics}=await import("../lib/game/engine.ts");
  const {state,player}=lateRecruit(0x62129,LIVE_ROSTER_VERSION);
  for(const p of state.players)p.isHuman=false;
  state.round=12;player.tavernTier=6;player.heroPowerId=null;player.trinketIds=[];player.gold=0;
  player.board=[minion("s15-BG37_328","moonkin"),minion("BG35_883","balinda")];
  player.shop=[];
  const d=getTavernSpellDefinition("tavern-spell-tavern-dish-banana");
  player.hand=[{kind:"tavernSpell",instanceId:"banana",definitionId:d.id,cardId:d.cardId,name:d.name,
    description:d.description,tier:d.tier,cost:d.cost,target:d.target,spellFamily:"tavern"}];
  const input=JSON.stringify(state),rows:import("../lib/game/engine.ts").AiBeastSpellRound[]=[];
  const next=advanceHeadlessGameWithBeastSpellDiagnostics(state,r=>rows.push(r));
  assert.equal(JSON.stringify(state),input);assert.deepEqual(next,advanceHeadlessGame(state));
  const row=rows.find(r=>r.seat===player.id)!;
  assert.deepEqual([row.round,row.startTier,row.startMoonkins,row.startBalinda,row.startBananas],[12,6,1,true,1]);
  const cast=row.casts.find(c=>c.definitionId===d.id)!;assert.ok(cast,JSON.stringify(row));
  assert.equal(cast.targetId,"moonkin");assert.deepEqual(cast.moonkinTargets,[{id:"moonkin",amount:3}]);
  assert.equal(cast.balindaMultiplier,2);assert.equal(cast.castCount,2);
  assert.equal(cast.attackBonusAfter-cast.attackBonusBefore,6);assert.equal(cast.healthBonusAfter-cast.healthBonusBefore,6);
  cast.moonkinTargets[0].amount=999;assert.deepEqual(next,advanceHeadlessGame(state));
});

test("targeted buff observer records the same actual cast and its owned combat entity without changing the game",()=>{
  const {state,player}=lateRecruit(0x97001,LIVE_ROSTER_VERSION);
  for(const p of state.players)p.isHuman=false;
  player.heroPowerId=null;player.trinketIds=[];player.gold=2;player.board=plainBodies(2,20);
  const definition=getTavernSpellDefinition("tavern-spell-pointy-arrow");
  player.spellShop={kind:"tavernSpell",instanceId:"buff-paid-arrow",definitionId:definition.id,cardId:definition.cardId,
    name:definition.name,description:definition.description,tier:definition.tier,cost:definition.cost,target:definition.target,spellFamily:"tavern"};
  player.hand=[{kind:"bloodGem",instanceId:"buff-held-gem",definitionId:"blood-gem",cardId:"BG20_GEM",name:"鲜血宝石",description:"鲜血宝石",spellFamily:"bloodGem"}];
  const input=JSON.stringify(state),rows:import("../lib/game/engine.ts").AiRecruitFlowRow[]=[];
  const measured=advanceHeadlessGameWithRecruitFlowDiagnostics(state,r=>rows.push(r),false,true);
  assert.equal(JSON.stringify(state),input);assert.deepEqual(measured,advanceHeadlessGame(state));
  const row=rows.find(r=>r.seat===player.id)!;
  const arrow=row.targetedBuffs!.find(c=>c.spellId==="buff-paid-arrow");
  const gem=row.targetedBuffs!.find(c=>c.spellId==="buff-held-gem");
  assert.ok(arrow&&gem);assert.equal(arrow.effect,"pointyArrow");assert.equal(gem.effect,"plainBloodGem");
  assert.equal(arrow.targetAfter!.stats-arrow.targetBefore.stats,4);
  assert.ok(arrow.legalBoardTargetIds.includes(arrow.targetId));
  assert.equal(row.purchases.slice(0,arrow.purchaseCount).find(p=>p.instanceId===arrow.spellId)?.cost,definition.cost);
  const combat=measured.lastRoundBattles.find(b=>b.playerAId===player.id||b.playerBId===player.id)!;
  assert.ok(combat.initialBoards[player.id].some(c=>c.instanceId===arrow.targetId));
  const untracked:import("../lib/game/engine.ts").AiRecruitFlowRow[]=[];
  advanceHeadlessGameWithRecruitFlowDiagnostics(state,r=>untracked.push(r));
  assert.equal(untracked.find(r=>r.seat===player.id)?.targetedBuffs,undefined);
});

test("targeted cast classifier requires real later sale, exact eligible alternative and same-phase actual purchase",()=>{
  const {classifyCast}=targetedBuffClassifier;
  type Cast=import("../lib/game/engine.ts").AiTargetedBuffCast;
  const cast:Cast={spellId:"spell",definitionId:"tavern-spell-pointy-arrow",family:"tavernSpell",effect:"pointyArrow",
    targetId:"sold",targetDefinitionId:"a",boardBefore:[{id:"sold",definitionId:"a",stats:20},{id:"ally",definitionId:"b",stats:15}],
    legalBoardTargetIds:["sold","ally"],targetBefore:{attack:10,health:10,stats:20},targetAfter:{attack:14,health:10,stats:24},
    salesBefore:0,salesAfter:0,purchaseCount:1,trackedOtherChange:false,targetStructureChanged:false};
  const turn:import("../scripts/diagnose-ai-targeted-buff-retention.ts").Turn={seat:"player-1",profile:"balanced",round:12,casts:[cast],
    sales:[{definitionId:"a",instanceId:"sold",stats:24,recurring:false,refund:1}],
    purchases:[{kind:"tavernSpell",definitionId:cast.definitionId,instanceId:"spell",currency:"gold",cost:1}],
    endBoard:[{id:"ally",definitionId:"b"}],endHand:[],combatBoard:[{id:"ally",definitionId:"b"}],ghost:false};
  const yes=classifyCast(turn,cast);
  assert.deepEqual(yes,{delta:4,destination:"soldLater",paidCurrency:"gold",paidCost:1,survivingAlternative:true,cleanWindow:true});
  assert.equal(classifyCast({...turn,sales:[]},cast).destination,"other");
  assert.equal(classifyCast(turn,{...cast,purchaseCount:0}).paidCurrency,null);
  assert.equal(classifyCast(turn,{...cast,salesAfter:1}).destination,"soldDuring");
  assert.equal(classifyCast(turn,{...cast,trackedOtherChange:true}).cleanWindow,false);
  assert.equal(classifyCast({...turn,combatBoard:[{id:"ally",definitionId:"other"}]},cast).cleanWindow,false);
  assert.throws(()=>classifyCast(turn,{...cast,legalBoardTargetIds:["ally"]}),/illegal recorded target/);
});

test("single held Chromadrake replacement observes real retained stats without changing the game",()=>{
  const {state,player}=lateRecruit(0x624fe,LIVE_ROSTER_VERSION);
  player.heroPowerId=null;player.trinketIds=[];
  player.board=[...["BG34_634t","BG34_635t","BG34_636t","BG34_638t","BG34_630","BG35_814"].map((id,i)=>minion(id,"dragon-"+i,{attack:100,health:100})),
    minion("BG26_135","filler",{attack:14,health:14})];
  player.hand=[minion("BG34_637t","bronze")];
  const before=JSON.stringify(state);
  const row=diagnoseAiChromadrakeReplacement(state,player,"budget");
  assert.equal(row.status,"confirmed",JSON.stringify(row));
  assert.equal(row.settlement?.retainedStats,24);
  assert.equal(row.settlement?.netStats,4);
  assert.equal(row.settlement?.goldGain,1);
  assert.equal(JSON.stringify(state),before);
  const random=structuredClone(state),randomPlayer=playerById(random);
  randomPlayer.heroPowerId="hero-power-tb_baconshop_hp_042";
  for(const card of randomPlayer.board)(card.effectCounters??={}).derylHat=1;
  const randomBefore=JSON.stringify(random);
  const rejected=diagnoseAiChromadrakeReplacement(random,randomPlayer,"budget");
  assert.equal(rejected.status,"rng-or-interaction",JSON.stringify(rejected));
  assert.equal(rejected.settlement,undefined);
  assert.equal(JSON.stringify(random),randomBefore);
  player.board[6].divineShield=true;
  assert.equal(diagnoseAiChromadrakeReplacement(state,player,"budget").status,"no-plan");
  player.frozen=true;
  assert.equal(diagnoseAiChromadrakeReplacement(state,player,"budget").status,"protected");
  player.frozen=false;
  player.hand=[minion("BG34_635t","black")];
  const deferred=diagnoseAiChromadrakeReplacement(state,player,"budget");
  assert.equal(deferred.held,1);assert.equal(deferred.immediateBuffHeld,0);
  assert.equal(deferred.status,"outside");
});

test("Chromadrake observer is private, detached, and preserves actual recruit state",()=>{
  const {state,player}=lateRecruit(0x624ff,LIVE_ROSTER_VERSION);
  for(const p of state.players)p.isHuman=false;
  player.heroPowerId=null;player.trinketIds=[];
  player.board=plainBodies(7,200);
  player.hand=[minion("BG34_637t","bronze")];
  const rows:ReturnType<typeof diagnoseAiChromadrakeReplacement>[]=[];
  const observed=advanceHeadlessGameWithChromadrakeReplacementDiagnostics(state,row=>rows.push(row));
  const actual=advanceHeadlessGame(state);
  assert.deepEqual(observed,actual);assert.ok(rows.some(r=>r.seat===player.id));
  rows[0].held=999;assert.deepEqual(observed,actual);
});

test("v137 cheap purchase pulse records real discounted quote, physical targets and golden double trigger without changing play",()=>{
  const {state,player}=lateRecruit(2,LIVE_ROSTER_VERSION);
  player.heroPowerId=null;player.trinketIds=[];player.gold=2;
  const source=minion("s15-BG37_033","cheap-source",{golden:true,attack:12,health:12});
  const pirate=minion("scallywag","cheap-recipient",{attack:20,health:20});
  const nonPirate=minion("BG24_009","not-a-pirate");
  player.board=[source,pirate,nonPirate];
  player.shop=[minion("scallywag","cheap-offer",{attack:40,health:40,shopGoldPriceReduction:1})];
  for(const p of state.players)p.isHuman=false;
  const snapshot=structuredClone(state);
  const rows:import("../lib/game/engine.ts").AiRecruitFlowRow[]=[];
  const result=advanceHeadlessGameWithRecruitFlowDiagnostics(state,r=>rows.push(r),false,false,
    undefined,undefined,undefined,undefined,undefined,true);
  assert.deepEqual(result,advanceHeadlessGame(state));
  assert.deepEqual(state,snapshot);
  const row=rows.find(r=>r.seat==="player-1")!;
  const receipt=row.purchases.find(p=>p.instanceId==="cheap-offer")!;
  assert.deepEqual(receipt,{kind:"minion",definitionId:"scallywag",instanceId:"cheap-offer",currency:"gold",cost:2,bankerGoldSaved:1});
  const pulses=row.cheapPurchasePulses!.filter(p=>p.purchase.instanceId==="cheap-offer");
  assert.equal(pulses.length,2);
  assert.deepEqual(pulses.map(p=>p.pulse),[0,1]);
  for(const p of pulses){
    assert.equal(p.sourceId,"cheap-source");assert.equal(p.sourceGolden,true);assert.equal(p.maximumCost,2);
    assert.deepEqual(p.recipients.map(c=>c.id).sort(),["cheap-recipient","cheap-source"]);
    for(const target of p.recipients){
      assert.equal(target.afterAttack-target.beforeAttack,5);assert.equal(target.afterHealth-target.beforeHealth,5);
    }
  }
  const battle=result.lastRoundBattles.find(b=>b.playerAId==="player-1"||b.playerBId==="player-1")!;
  assert.ok(battle.initialBoards["player-1"].some(c=>c.instanceId==="cheap-recipient"));
  const plainRows:import("../lib/game/engine.ts").AiRecruitFlowRow[]=[];
  assert.deepEqual(advanceHeadlessGameWithRecruitFlowDiagnostics(state,r=>plainRows.push(r)),result);
  assert.ok(plainRows.every(r=>r.cheapPurchasePulses===undefined));
});

test("cheap-purchase archive summarizer counts only actual threshold crossings, once per seat-turn, and distinguishes next combat IDs",async()=>{
  const {summarizeCheapGrowth}=await import("../scripts/diagnose-ai-cheap-purchase-growth.ts");
  const p={kind:"minion" as const,definitionId:"scallywag",instanceId:"offer",currency:"gold" as const,cost:2,bankerGoldSaved:1 as number|undefined};
  const targets=["a","b"].map(id=>({id,definitionId:"scallywag",beforeAttack:1,beforeHealth:1,afterAttack:6,afterHealth:6}));
  const pulse={purchase:p,purchaseIndex:0,sourceId:"a",componentDefinitionId:"s15-BG37_033",sourceGolden:false,maximumCost:2,pulse:0,recipients:targets};
  const rows=[{seat:"player-1",profile:"balanced",round:9,pirates:true,purchases:[p],pulses:[pulse],combatIds:["a","b"]},
    {seat:"player-1",profile:"balanced",round:10,pirates:true,purchases:[],pulses:[],combatIds:["a"]}];
  const game={seed:42,phases:2,trajectorySha256:"fixture",rows};
  const summary=summarizeCheapGrowth([game]);
  assert.equal(summary.total.bankerCrossings,1);assert.equal(summary.total.inducedPulseBuys,1);
  assert.equal(summary.total.positiveStats,20);assert.equal(summary.total.statsToCurrentCombatIds,20);
  assert.equal(summary.total.statsToNextCombatIds,10);assert.equal(summary.gate.windows,1);assert.equal(summary.gate.passed,false);
  const bad=structuredClone(game);bad.rows[0].purchases[0]={...bad.rows[0].purchases[0],cost:3};
  assert.throws(()=>summarizeCheapGrowth([bad]),/unmatched actual purchase/);
  assert.throws(()=>summarizeCheapGrowth([game,game]),/duplicate seed/);
  const noCross=structuredClone(game);noCross.rows[0].purchases[0].bankerGoldSaved=undefined;
  noCross.rows[0].pulses[0].purchase=noCross.rows[0].purchases[0];
  const neverInduced=summarizeCheapGrowth([noCross]);
  assert.equal(neverInduced.total.pulseBuys,1);assert.equal(neverInduced.total.inducedPulseBuys,0);
});

test("audited Bonus Keyword grants: Methodical Madness only counts a fresh donor keyword, not temporary-to-permanent promotion",()=>{
  const {state,player}=lateRecruit(0x981,LIVE_ROSTER_VERSION);
  for(const p of state.players)p.isHuman=false;
  player.heroPowerId=null;player.trinketIds=[];player.gold=0;
  player.board=[minion("s15-BG36_731","imp",{taunt:true,temporaryTaunt:true,divineShield:false})];
  player.shop=[minion("BG35_801","food1",{attack:8,health:10,divineShield:true}),minion("BG35_801","food2",{attack:12,health:14,taunt:true})];
  const d=getTavernSpellDefinition("s15-BG36_880");
  player.hand=[{kind:"tavernSpell",instanceId:"madness",definitionId:d.id,cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target}];
  const rows:import("../lib/game/engine.ts").AiBonusKeywordGainReceipt[]=[];
  const observed=advanceHeadlessGameWithBonusKeywordGainDiagnostics(state,r=>rows.push(r));
  assert.deepEqual(observed,advanceHeadlessGame(state));
  const body=observed.players[1].board.find(c=>c.instanceId==="imp")!;
  assert.deepEqual([body.taunt,body.temporaryTaunt,body.divineShield],[true,false,true]);
  assert.deepEqual(rows.filter(r=>r.phase==="recruit"&&r.origin==="methodical-madness").map(r=>[r.targetId,r.keyword,r.temporary]),[["imp","divineShield",false]]);
});

test("audited Bonus Keyword grants: two genuine targeted spells give one Taunt and one Venomous, no duplicate event",()=>{
  const {state,player}=lateRecruit(0x4481,LIVE_ROSTER_VERSION);
  for(const p of state.players)p.isHuman=false;
  player.heroPowerId=null;player.trinketIds=[];player.gold=0;
  const body=minion("BG25_039","observed-venomous",{taunt:false,venomous:false,temporaryVenomous:false});
  player.board=[body];player.shop=[];player.spellShop=null;
  const d=getSpellcraftDefinition("generated-slimy-shield");
  player.hand=[1,2].map(i=>({kind:"spellcraft",instanceId:"observed-shield-"+i,definitionId:d.id,cardId:d.cardId,name:d.name,description:d.description,spellFamily:d.spellFamily??"spellcraft",target:d.target}));
  const rows:import("../lib/game/engine.ts").AiBonusKeywordGainReceipt[]=[];
  const observed=advanceHeadlessGameWithBonusKeywordGainDiagnostics(state,r=>rows.push(r));
  assert.deepEqual(observed,advanceHeadlessGame(state));
  const p=observed.players[1],target=p.board.find(c=>c.instanceId===body.instanceId)!;
  assert.equal(p.hand.length,0);
  assert.deepEqual([target.taunt,target.venomous],[true,true]);
  const gains=rows.filter(r=>r.phase==="recruit"&&r.targetId===body.instanceId);
  assert.deepEqual(gains.map(r=>[r.origin,r.keyword,r.temporary]),[["spellcraft","taunt",false],["targeted-spell-trigger","venomous",true]]);
});

test("offline multi-strike lead protects baseline weak breaker, special bodies, defense and positioning",async()=>{
  const {multiStrikeAdvanceIndex}=await import("../lib/game/ai-multistrike-order.ts");
  // Controlled mechanics fixture: actual existing ordinary definitions with
  // dynamically obtainable keyword flags, not an independent strength sample.
  const bodies=Array.from({length:5},(_,i)=>minion("annihilan-battlemaster","strike-"+i,{attack:20-i*2,health:20,taunt:false}));
  const right={...bodies[1],windfury:true,divineShield:true};
  const own={board:[bodies[0],right,...bodies.slice(2)],tavernTier:6 as const,heroPowerId:null,trinketIds:[],nextCombatDoubleLeftmostAttack:[]};
  const before=JSON.stringify(own);
  assert.equal(multiStrikeAdvanceIndex(own,12),1);
  assert.equal(JSON.stringify(own),before);
  assert.equal(multiStrikeAdvanceIndex({...own,board:[bodies[0],{...right,windfury:false,cleave:true},...bodies.slice(2)]},9),1);
  assert.equal(multiStrikeAdvanceIndex(own,8),null);
  assert.equal(multiStrikeAdvanceIndex({...own,tavernTier:3},12),null);
  assert.equal(multiStrikeAdvanceIndex({...own,board:[{...bodies[0],attack:1},right,...bodies.slice(2)]},12),null);
  assert.equal(multiStrikeAdvanceIndex({...own,board:[{...bodies[0],attack:40},right,...bodies.slice(2)]},12),null);
  assert.equal(multiStrikeAdvanceIndex({...own,board:[bodies[0],{...right,divineShield:false,health:1},...bodies.slice(2)]},12),null);
  assert.equal(multiStrikeAdvanceIndex({...own,board:[bodies[0],right,{...bodies[2],taunt:true},...bodies.slice(3)]},12),null);
  assert.equal(multiStrikeAdvanceIndex({...own,board:[bodies[0],{...right,taunt:true},...bodies.slice(2)]},12),null);
  assert.equal(multiStrikeAdvanceIndex({...own,board:[bodies[0],{...right,venomous:true},...bodies.slice(2)]},12),null);
  assert.equal(multiStrikeAdvanceIndex({...own,board:[bodies[0],right,minion("BG26_801","rylak"),...bodies.slice(3)]},12),null);
  assert.equal(multiStrikeAdvanceIndex({...own,heroPowerId:"hero-power-tb_baconshop_hp_069"},12),null);
});
test("offline multi-strike order uses the actual final combat board: disabled parity and exact adjacent swap",async()=>{
  const {advanceHeadlessGameWithMultiStrikeOrderDevelopment}=await import("../lib/game/engine.ts");
  const {state,player}=lateRecruit(0x143ab,LIVE_ROSTER_VERSION);
  for(const p of state.players){p.isHuman=false;p.heroPowerId=null;p.trinketIds=[];p.freeRefreshes=0;}
  // Distinct spent Battlecry sources avoid false triple/role interactions.
  player.board=[
    minion("annihilan-battlemaster","left",{attack:20,health:20}),
    minion("BG26_135","right",{attack:18,health:20,windfury:true,divineShield:true}),
    minion("BG31_815","third",{attack:14,health:20}),
    minion("BG20_100","fourth",{attack:10,health:20}),
    minion("BG27_002","fifth",{attack:8,health:20}),
  ];
  state.players[0].board=[minion("annihilan-battlemaster","enemy",{attack:5,health:100})];
  const before=JSON.stringify(state),b:import("../lib/game/engine.ts").AiMultiStrikeOrderReceipt[]=[],c:typeof b=[];
  const base=advanceHeadlessGameWithMultiStrikeOrderDevelopment(state,player.id,false,r=>b.push(r));
  assert.deepEqual(base,advanceHeadlessGame(state));assert.equal(b.length,1);assert.equal(b[0].changed,false);
  const cand=advanceHeadlessGameWithMultiStrikeOrderDevelopment(state,player.id,true,r=>c.push(r));
  assert.equal(c.length,1);assert.equal(c[0].changed,true);assert.equal(JSON.stringify(state),before);
  const old=base.lastRoundBattles.find(battle=>battle.playerAId===player.id||battle.playerBId===player.id)!;
  const now=cand.lastRoundBattles.find(battle=>battle.playerAId===player.id||battle.playerBId===player.id)!;
  const baseIds=old.initialBoards[player.id].map(x=>x.instanceId),candidateIds=now.initialBoards[player.id].map(x=>x.instanceId);
  assert.deepEqual(baseIds.slice(0,2),["left","right"]);assert.deepEqual(candidateIds.slice(0,2),["right","left"]);
  assert.deepEqual(baseIds.slice(2),candidateIds.slice(2));
  assert.ok(now.events.some(e=>e.type==="attack"&&e.actorInstanceId==="right"));
});

test("offline marginal spell compares actual full-board purchases and preserves disabled native play",async()=>{
  const {advanceHeadlessGameWithMarginalSpellDevelopment}=await import("../lib/game/engine.ts");
  const fixture=()=>{
    const {state,player}=lateRecruit(0x175001,S15_V163_ROSTER_VERSION);
    for(const p of state.players)p.isHuman=false;
    player.heroPowerId=null;player.trinketIds=[];player.gold=3;
    player.board=plainBodies(7,32);
    player.shop=[minion("BG35_123","marginal-replacement",{attack:32,health:32})];
    const d=getTavernSpellDefinition("tavern-spell-queens-command");
    player.spellShop={kind:"tavernSpell",instanceId:"marginal-spell",definitionId:d.id,
      cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target};
    return {state,player};
  };
  const {state}=fixture();
  const original=JSON.stringify(state);
  const baseline:import("../lib/game/engine.ts").AiMarginalSpellReceipt[]=[],candidate:typeof baseline=[];
  const base=advanceHeadlessGameWithMarginalSpellDevelopment(state,null,false,row=>baseline.push(row));
  assert.deepEqual(base,advanceHeadlessGame(state));assert.equal(JSON.stringify(state),original);
  const changed=advanceHeadlessGameWithMarginalSpellDevelopment(state,"player-1",true,row=>candidate.push(row));
  assert.equal(baseline.length,1,JSON.stringify(baseline));
  assert.equal(candidate.length,1,JSON.stringify(candidate));
  assert.equal(baseline[0].purchased,"minion");assert.equal(baseline[0].minionRetained,true);
  assert.equal(candidate[0].purchased,"spell");assert.equal(candidate[0].spellCast,true);
  assert.equal(candidate[0].minionRetained,false);
  assert.ok(candidate[0].spellEfficiency>=1.15*candidate[0].marginalEfficiency);
  assert.ok(playerById(changed).board.every(c=>c.instanceId.startsWith("plain-")));
  assert.equal(playerById(changed).board.length,7);
  for(const kind of ["early","budget","pair","open-slot"]){
    const {state:s,player}=fixture();
    if(kind==="early")s.round=8;
    if(kind==="budget")player.gold=5;
    if(kind==="pair")player.board[0]=minion("BG35_123","already-owned",{attack:32,health:32});
    if(kind==="open-slot")player.board.pop();
    const rows:typeof baseline=[];
    const next=advanceHeadlessGameWithMarginalSpellDevelopment(s,"player-1",true,row=>rows.push(row));
    assert.deepEqual(next,advanceHeadlessGame(s),kind);assert.deepEqual(rows,[],kind);
  }
  assert.throws(()=>advanceHeadlessGameWithMarginalSpellDevelopment(state,"player-0",true,()=>{}),/invalid/);
});

test("offline marginal replacement acts only at native refresh/budget boundary and settles physical purchase",async()=>{
  const {advanceHeadlessGameWithMarginalReplacementDevelopment}=await import("../lib/game/engine.ts");
  const {S15_V165_ROSTER_VERSION}=await import("../lib/game/s15-rotation-v165.ts");
  const fixture=()=>{
    const {state,player}=lateRecruit(0x179001,S15_V165_ROSTER_VERSION);
    for(const p of state.players)p.isHuman=false;
    player.heroPowerId=null;player.trinketIds=[];player.gold=3;
    player.board=plainBodies(7,32);
    player.shop=[minion("BG25_013","marginal-positive",{attack:33,health:32})];
    return {state,player};
  };
  const {state}=fixture(),original=JSON.stringify(state);
  const baseline:import("../lib/game/engine.ts").AiMarginalReplacementReceipt[]=[],candidate:typeof baseline=[];
  const base=advanceHeadlessGameWithMarginalReplacementDevelopment(state,null,false,r=>baseline.push(r));
  assert.deepEqual(base,advanceHeadlessGame(state));assert.equal(JSON.stringify(state),original);
  const changed=advanceHeadlessGameWithMarginalReplacementDevelopment(state,"player-1",true,r=>candidate.push(r));
  assert.equal(baseline.length,1,JSON.stringify(baseline));assert.equal(candidate.length,1,JSON.stringify(candidate));
  assert.equal(baseline[0].nativeAction,"budget-stop");assert.equal(baseline[0].purchased,false);
  assert.equal(candidate[0].purchased,true);assert.equal(candidate[0].deployed,true);assert.equal(candidate[0].plannedSaleRemoved,true);
  assert.ok(candidate[0].gain>0&&candidate[0].gain<candidate[0].margin&&candidate[0].growthLoss<=1e-6&&candidate[0].statsDelta>0);
  assert.ok(playerById(changed).board.some(c=>c.instanceId==="marginal-positive"));
  assert.ok(!playerById(base).board.some(c=>c.instanceId==="marginal-positive"));
  assert.equal(playerById(changed).board.length,7);
  for(const kind of ["early","negative","pair","open-slot","other-rank","golden","spell"]){
    const {state:s,player}=fixture();
    if(kind==="early")s.round=8;
    if(kind==="negative")player.shop[0].attack=1;
    if(kind==="pair")player.board[0]=minion("BG25_013","already-owned",{attack:32,health:32});
    if(kind==="open-slot")player.board.pop();
    if(kind==="other-rank")player.shop.push(minion("BG26_148","actual-rank",{attack:100,health:100}));
    if(kind==="golden")player.shop[0].golden=true;
    if(kind==="spell"){
      const d=getTavernSpellDefinition("tavern-spell-queens-command");
      player.spellShop={kind:"tavernSpell",instanceId:"native-spell",definitionId:d.id,cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target};
    }
    const rows:typeof baseline=[];
    assert.deepEqual(advanceHeadlessGameWithMarginalReplacementDevelopment(s,"player-1",true,r=>rows.push(r)),advanceHeadlessGame(s),kind);
    assert.deepEqual(rows,[],kind);
  }
  assert.throws(()=>advanceHeadlessGameWithMarginalReplacementDevelopment(state,"player-0",true,()=>{}),/invalid/);
});
