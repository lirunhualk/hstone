import assert from "node:assert/strict";
import test from "node:test";

import { getAiStrategyProfile } from "../lib/game/ai.ts";
import { getMinionDefinition } from "../lib/game/content.ts";
import { FROSTLAMP_SEASON_ID } from "../lib/game/frostlamp-season.ts";
import { S15_V132_ROSTER_VERSION } from "../lib/game/s15-rotation-v132.ts";
import {
  advanceHeadlessGame,
  advanceHeadlessGameWithDiscoverRouteDevelopment,
  selectAiDiscoverRouteAlternative,
  advanceHeadlessGameWithAiRecruitSafetyModes,
  createHeadlessGame,
  createHeadlessLobbyGame,
  type AiDiscoverRouteDevelopmentRow,
  createLobbyGame,
  type AiRecruitSafetyMode,
  type AiRecruitSafetyPlayerDiagnostics,
  type BoardMinionInstance,
  type GameState,
  type PlayerState,
} from "../lib/game/engine.ts";

function playerById(state: GameState, playerId: string): PlayerState {
  const player = state.players.find((candidate) => candidate.id === playerId);
  assert.ok(player, `expected ${playerId}`);
  return player;
}

function clonedMinion(
  template: BoardMinionInstance,
  instanceId: string,
  overrides: Partial<BoardMinionInstance> = {},
): BoardMinionInstance {
  return {
    ...template,
    instanceId,
    poolCopies: 0,
    golden: false,
    ...overrides,
  };
}

function safetyModes(
  state: GameState,
  mode: AiRecruitSafetyMode,
): Record<string, AiRecruitSafetyMode> {
  return Object.fromEntries(
    state.players.map((player) => [player.id, mode]),
  );
}

function prepareSelfDamageRecruit(
  seed: number,
  options: { rewinder?: boolean; health?: number } = {},
): { state: GameState; playerId: string; cardId: string } {
  const state = createHeadlessGame(seed);
  const playerId = "player-1";
  const focal = playerById(state, playerId);
  const template = focal.shop[0];
  assert.ok(template, "the focal AI must start with a shop minion template");

  state.phase = "recruit";
  state.round = 12;
  state.pendingInteraction = null;
  state.lastBattle = null;
  state.lastRoundBattles = [];
  state.winnerId = null;
  for (const player of state.players) {
    const remainsAlive = player.id === "player-0" || player.id === playerId;
    player.isHuman = false;
    player.alive = remainsAlive;
    player.health = remainsAlive ? 40 : 0;
    player.armor = 0;
    player.gold = 0;
    player.heroPowerId = null;
    player.board = [];
    player.hand = [];
    player.shop = [];
    player.spellShop = null;
    player.additionalSpellShop = [];
  }

  focal.health =
    options.health ?? getAiStrategyProfile(playerId).healthSpendFloor + 1;
  if (options.rewinder) {
    focal.board = [
      clonedMinion(template, "headless-safety-soul-rewinder", {
        definitionId: "BG26_174",
        tribe: "demon",
        tribes: ["demon"],
        attack: 3,
        health: 6,
      }),
    ];
  }
  const cardId = "headless-safety-vulgar-homunculus";
  focal.hand = [
    clonedMinion(template, cardId, {
      definitionId: "vulgar-homunculus",
      tribe: "demon",
      tribes: ["demon"],
      attack: 2,
      health: 4,
    }),
  ];
  return { state, playerId, cardId };
}

function assertSelfDamageCardLocation(
  state: GameState,
  playerId: string,
  cardId: string,
  location: "board" | "hand",
): void {
  const player = playerById(state, playerId);
  assert.equal(
    player.board.some((minion) => minion.instanceId === cardId),
    location === "board",
  );
  assert.equal(
    player.hand.some((card) => card.instanceId === cardId),
    location === "hand",
  );
}

test("headless recruit-safety modes reject human and pending-input states", () => {
  const human = createHeadlessGame(90_040_101);
  human.players[0]!.isHuman = true;
  const humanSnapshot = JSON.stringify(human);
  assert.throws(
    () =>
      advanceHeadlessGameWithAiRecruitSafetyModes(
        human,
        safetyModes(human, "safe-v4"),
      ),
    /headless games cannot contain a human player/,
  );
  assert.equal(JSON.stringify(human), humanSnapshot);

  const pending = createLobbyGame(90_040_102);
  for (const player of pending.players) {
    player.isHuman = false;
  }
  const pendingSnapshot = JSON.stringify(pending);
  assert.throws(
    () =>
      advanceHeadlessGameWithAiRecruitSafetyModes(
        pending,
        safetyModes(pending, "safe-v4"),
      ),
    /headless games cannot pause for an interaction/,
  );
  assert.equal(JSON.stringify(pending), pendingSnapshot);
});

test("headless recruit-safety modes require one valid entry per player", () => {
  const state = createHeadlessGame(90_040_103);
  const snapshot = JSON.stringify(state);

  const missing = safetyModes(state, "safe-v4");
  delete missing["player-7"];
  assert.throws(
    () => advanceHeadlessGameWithAiRecruitSafetyModes(state, missing),
    /must contain exactly the game players/,
  );

  const extra = safetyModes(state, "safe-v4");
  extra["not-a-player"] = "safe-v4";
  assert.throws(
    () => advanceHeadlessGameWithAiRecruitSafetyModes(state, extra),
    /must contain exactly the game players/,
  );

  const invalid = safetyModes(state, "safe-v4");
  invalid["player-1"] = "unsafe-v5" as AiRecruitSafetyMode;
  assert.throws(
    () => advanceHeadlessGameWithAiRecruitSafetyModes(state, invalid),
    /invalid headless recruit-safety mode for player-1: unsafe-v5/,
  );
  assert.equal(JSON.stringify(state), snapshot);
});

test("headless recruit-safety modes reject a non-canonical player roster", () => {
  const state = createHeadlessGame(90_040_108);
  state.players[7]!.id = "player-8";
  const snapshot = JSON.stringify(state);

  assert.throws(
    () =>
      advanceHeadlessGameWithAiRecruitSafetyModes(
        state,
        safetyModes(state, "safe-v4"),
      ),
    /requires canonical player-0\.\.player-7/,
  );
  assert.equal(JSON.stringify(state), snapshot);
});

test("single-seat safe-v4 blocks a floor-crossing minion that legacy-v3 plays", () => {
  const { state, playerId, cardId } = prepareSelfDamageRecruit(90_040_104);
  const floor = getAiStrategyProfile(playerId).healthSpendFloor;
  const snapshot = JSON.stringify(state);
  const legacyModes = safetyModes(state, "legacy-v3");
  const safeModes = { ...legacyModes, [playerId]: "safe-v4" } as const;

  const legacy = advanceHeadlessGameWithAiRecruitSafetyModes(
    state,
    legacyModes,
  );
  const safe = advanceHeadlessGameWithAiRecruitSafetyModes(state, safeModes);

  assert.equal(JSON.stringify(state), snapshot);
  assertSelfDamageCardLocation(legacy.state, playerId, cardId, "board");
  assert.equal(playerById(legacy.state, playerId).health, floor - 1);
  assertSelfDamageCardLocation(safe.state, playerId, cardId, "hand");
  assert.equal(playerById(safe.state, playerId).health, floor + 1);

  const legacyDiagnostics: AiRecruitSafetyPlayerDiagnostics = {
    minionDamageOpportunities: 1,
    minionBlocks: 0,
    heroPowerDamageOpportunities: 0,
    heroPowerBlocks: 0,
    decisionDivergences: 0,
    rewinderExemptions: 0,
    floorCrossings: 1,
    lethalRisks: 0,
  };
  assert.deepEqual(legacy.diagnostics.byPlayer[playerId], legacyDiagnostics);
  assert.deepEqual(safe.diagnostics.byPlayer[playerId], {
    ...legacyDiagnostics,
    minionBlocks: 1,
    decisionDivergences: 1,
  });
});

test("filtering an unchosen unsafe minion is not treatment exposure", () => {
  const { state, playerId, cardId } = prepareSelfDamageRecruit(90_040_111);
  const player = playerById(state, playerId);
  const unsafe = player.hand.find(
    (card): card is BoardMinionInstance =>
      card.kind === "minion" && card.instanceId === cardId,
  );
  assert.ok(unsafe);
  player.board = Array.from({ length: 6 }, (_, index) =>
    clonedMinion(unsafe, `strong-existing-board-${index}`, {
      attack: 200,
      health: 200,
      golden: true,
    }),
  );
  const preferredSafeCardId = "preferred-safe-soul-rewinder";
  player.hand = [
    unsafe,
    clonedMinion(unsafe, preferredSafeCardId, {
      definitionId: "BG26_174",
      attack: 500,
      health: 500,
    }),
  ];

  const result = advanceHeadlessGameWithAiRecruitSafetyModes(
    state,
    safetyModes(state, "safe-v4"),
  );
  const nextPlayer = playerById(result.state, playerId);

  assert.ok(
    nextPlayer.board.some(
      (minion) => minion.instanceId === preferredSafeCardId,
    ),
  );
  assert.ok(nextPlayer.hand.some((card) => card.instanceId === cardId));
  assert.ok(result.diagnostics.byPlayer[playerId]!.minionBlocks > 0);
  assert.equal(
    result.diagnostics.byPlayer[playerId]!.decisionDivergences,
    0,
  );
});

test("single-seat safe-v4 blocks the floor-crossing tavern-steal Hero Power", () => {
  const { state, playerId } = prepareSelfDamageRecruit(90_040_107);
  const player = playerById(state, playerId);
  const template = player.hand.find(
    (card): card is BoardMinionInstance => card.kind === "minion",
  );
  assert.ok(template, "the focal AI must have a minion template");
  const floor = getAiStrategyProfile(playerId).healthSpendFloor;
  player.heroPowerId = "hero-power-tb_baconshop_hp_049";
  player.heroPowerActiveThisTurn = false;
  player.health = floor + 1;
  player.gold = 2;
  player.hand = [];
  player.board = Array.from({ length: 7 }, (_, index) =>
    clonedMinion(template, `headless-hero-power-board-${index}`, {
      definitionId: "scallywag",
      tribe: "pirate",
      tribes: ["pirate"],
      attack: 100,
      health: 100,
      golden: true,
    }),
  );
  player.shop = [
    clonedMinion(template, "headless-hero-power-offer", {
      definitionId: "scallywag",
      tribe: "pirate",
      tribes: ["pirate"],
      attack: 1,
      health: 1,
    }),
  ];
  const snapshot = JSON.stringify(state);
  const legacyModes = safetyModes(state, "legacy-v3");
  const safeModes = { ...legacyModes, [playerId]: "safe-v4" } as const;

  const legacy = advanceHeadlessGameWithAiRecruitSafetyModes(
    state,
    legacyModes,
  );
  const safe = advanceHeadlessGameWithAiRecruitSafetyModes(state, safeModes);

  assert.equal(JSON.stringify(state), snapshot);
  assert.equal(playerById(legacy.state, playerId).heroPowerActiveThisTurn, true);
  assert.equal(playerById(legacy.state, playerId).health, floor - 1);
  assert.equal(playerById(safe.state, playerId).heroPowerActiveThisTurn, false);
  assert.equal(playerById(safe.state, playerId).health, floor + 1);
  assert.deepEqual(legacy.diagnostics.byPlayer[playerId], {
    minionDamageOpportunities: 0,
    minionBlocks: 0,
    heroPowerDamageOpportunities: 1,
    heroPowerBlocks: 0,
    decisionDivergences: 0,
    rewinderExemptions: 0,
    floorCrossings: 1,
    lethalRisks: 0,
  });
  assert.deepEqual(safe.diagnostics.byPlayer[playerId], {
    minionDamageOpportunities: 0,
    minionBlocks: 0,
    heroPowerDamageOpportunities: 1,
    heroPowerBlocks: 1,
    decisionDivergences: 1,
    rewinderExemptions: 0,
    floorCrossings: 1,
    lethalRisks: 0,
  });
});

test("safe-v4 records Soul Rewinder as an exemption and still plays", () => {
  const { state, playerId, cardId } = prepareSelfDamageRecruit(90_040_105, {
    rewinder: true,
    health: 1,
  });
  const snapshot = JSON.stringify(state);
  const result = advanceHeadlessGameWithAiRecruitSafetyModes(
    state,
    safetyModes(state, "safe-v4"),
  );

  assert.equal(JSON.stringify(state), snapshot);
  assertSelfDamageCardLocation(result.state, playerId, cardId, "board");
  assert.equal(playerById(result.state, playerId).health, 1);
  assert.deepEqual(result.diagnostics.byPlayer[playerId], {
    minionDamageOpportunities: 1,
    minionBlocks: 0,
    heroPowerDamageOpportunities: 0,
    heroPowerBlocks: 0,
    decisionDivergences: 0,
    rewinderExemptions: 1,
    floorCrossings: 0,
    lethalRisks: 0,
  });
});

test("safe-v4 counts a Soul Rewinder being played as its own exemption", () => {
  const { state, playerId, cardId } = prepareSelfDamageRecruit(90_040_109, {
    health: 1,
  });
  const player = playerById(state, playerId);
  const template = player.hand.find(
    (card): card is BoardMinionInstance => card.kind === "minion",
  );
  assert.ok(template, "the focal AI must have a minion template");
  player.board = [
    clonedMinion(template, "headless-self-rewind-wrath-weaver", {
      definitionId: "wrath-weaver",
      tribe: "demon",
      tribes: ["demon"],
      attack: 1,
      health: 3,
    }),
  ];
  player.hand = [
    clonedMinion(template, cardId, {
      definitionId: "BG26_174",
      tribe: "demon",
      tribes: ["demon"],
      attack: 3,
      health: 6,
    }),
  ];
  const snapshot = JSON.stringify(state);

  const result = advanceHeadlessGameWithAiRecruitSafetyModes(
    state,
    safetyModes(state, "safe-v4"),
  );

  assert.equal(JSON.stringify(state), snapshot);
  assertSelfDamageCardLocation(result.state, playerId, cardId, "board");
  assert.equal(playerById(result.state, playerId).health, 1);
  assert.deepEqual(result.diagnostics.byPlayer[playerId], {
    minionDamageOpportunities: 1,
    minionBlocks: 0,
    heroPowerDamageOpportunities: 0,
    heroPowerBlocks: 0,
    decisionDivergences: 0,
    rewinderExemptions: 1,
    floorCrossings: 0,
    lethalRisks: 0,
  });
});

test("safe-v4 does not project an already-used War Drum a second time", () => {
  const { state, playerId, cardId } = prepareSelfDamageRecruit(90_040_110);
  const player = playerById(state, playerId);
  const floor = getAiStrategyProfile(playerId).healthSpendFloor;
  const warDrumId = "lesser-trinket-bg32-magicitem-416";
  const usedThisRound = state.round * 2 + 1;
  player.health = floor + 2;
  player.trinketIds = [warDrumId];
  player.trinketCounters = { [warDrumId]: usedThisRound };
  const snapshot = JSON.stringify(state);

  const result = advanceHeadlessGameWithAiRecruitSafetyModes(
    state,
    safetyModes(state, "safe-v4"),
  );

  assert.equal(JSON.stringify(state), snapshot);
  assertSelfDamageCardLocation(result.state, playerId, cardId, "board");
  assert.equal(playerById(result.state, playerId).health, floor);
  assert.equal(
    playerById(result.state, playerId).trinketCounters[warDrumId],
    usedThisRound,
  );
  assert.deepEqual(result.diagnostics.byPlayer[playerId], {
    minionDamageOpportunities: 1,
    minionBlocks: 0,
    heroPowerDamageOpportunities: 0,
    heroPowerBlocks: 0,
    decisionDivergences: 0,
    rewinderExemptions: 0,
    floorCrossings: 0,
    lethalRisks: 0,
  });
});

test("production headless advancement remains safe-v4 without a game-state switch", () => {
  const { state, playerId, cardId } = prepareSelfDamageRecruit(90_040_106);
  assert.equal("aiRecruitSafetyModes" in state, false);

  const forged = structuredClone(state) as GameState & {
    aiRecruitSafetyModes: Record<string, AiRecruitSafetyMode>;
  };
  forged.aiRecruitSafetyModes = safetyModes(forged, "legacy-v3");
  const next = advanceHeadlessGame(forged);

  assertSelfDamageCardLocation(next, playerId, cardId, "hand");
  assert.equal(
    playerById(next, playerId).health,
    getAiStrategyProfile(playerId).healthSpendFloor + 1,
  );
});


test("late Discover route screen chooses safe native formation upgrade over dangerous stat leader",()=>{
  const state=createHeadlessGame(901031),player=state.players[1],template=player.shop[0]!;
  state.phase="recruit";state.round=10;player.tavernTier=5;
  player.health=getAiStrategyProfile(player.id).healthSpendFloor;player.armor=0;
  player.board=Array.from({length:7},(_,i)=>clonedMinion(template,"route-filler-"+i,{
    definitionId:"dragonspawn-lieutenant",tribe:"dragon",tribes:["dragon"],attack:1,health:1}));
  player.hand=[];player.trinketIds=[];
  const unsafe=clonedMinion(template,"route-unsafe",{definitionId:"vulgar-homunculus",tribe:"demon",tribes:["demon"],attack:100,health:100});
  const safe=clonedMinion(template,"route-safe",{definitionId:"alleycat",tribe:"beast",tribes:["beast"],attack:40,health:40});
  const before=JSON.stringify(state);
  const result=selectAiDiscoverRouteAlternative(state,player,[unsafe,safe],unsafe);
  assert.equal(result?.card.instanceId,safe.instanceId);assert.equal(result?.baselineReason,"unsafe");
  assert.ok(result.gain>=Math.max(1,getAiStrategyProfile(player.id).replacementMargin));
  assert.equal(JSON.stringify(state),before);
  player.hand=[clonedMinion(unsafe,"route-owned")];
  assert.equal(selectAiDiscoverRouteAlternative(state,player,[unsafe,safe],unsafe),null,"protect actual pair");
  player.hand=[];player.health=40;
  assert.equal(selectAiDiscoverRouteAlternative(state,player,[unsafe,safe],unsafe),null,"protect realizable high-value baseline");
  player.health=1;state.round=8;
  assert.equal(selectAiDiscoverRouteAlternative(state,player,[unsafe,safe],unsafe),null,"not an early-game rewrite");
});
test("late Discover route screen rejects an unsafe alternative and preserves ordinary headless baseline",()=>{
  const state=createHeadlessGame(901032),player=state.players[1],template=player.shop[0]!;
  state.round=12;player.tavernTier=5;player.health=1;player.armor=0;
  player.board=Array.from({length:7},(_,i)=>clonedMinion(template,"route-no-fit-"+i,{
    definitionId:"dragonspawn-lieutenant",tribe:"dragon",tribes:["dragon"],attack:40,health:40}));
  player.hand=[];
  const poor=clonedMinion(template,"route-poor",{definitionId:"alleycat",tribe:"beast",tribes:["beast"],attack:1,health:1});
  const dangerous=clonedMinion(template,"route-danger",{definitionId:"vulgar-homunculus",tribe:"demon",tribes:["demon"],attack:100,health:100});
  assert.equal(selectAiDiscoverRouteAlternative(state,player,[poor,dangerous],poor),null);
  const ordinary=createHeadlessGame(901033),before=JSON.stringify(ordinary),rows:unknown[]=[];
  assert.deepEqual(advanceHeadlessGameWithDiscoverRouteDevelopment(ordinary,"player-1",false,row=>rows.push(row)),advanceHeadlessGame(ordinary));
  assert.equal(JSON.stringify(ordinary),before);
  assert.equal(rows.length,0);
});

test("native triple reward visibly switches an unsafe Demon to a safe physical board replacement only in the opted-in seat",()=>{
  // A controlled rules fixture, not a sample of benchmark performance.
  const state=createHeadlessLobbyGame(1,40,FROSTLAMP_SEASON_ID,S15_V132_ROSTER_VERSION);
  const focal=state.players[1],template=focal.shop[0]!;
  state.round=12;state.phase="recruit";state.pendingInteraction=null;state.lobbySystemsEnabled=false;state.systemEventId=null;
  for(const p of state.players){
    p.health=40;p.armor=0;p.gold=0;p.heroPowerId=null;p.trinketIds=[];p.board=[];p.hand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];
  }
  focal.health=2;focal.tavernTier=4;
  focal.board=["BGS_004","BG24_009","BG31_330","BG35_150","BG34_781","s15-BG37_005","s15-BG36_730"].map((definitionId,i)=>{
    const d=getMinionDefinition(definitionId);
    return clonedMinion(template,"route-physical-"+i,{definitionId,cardId:d.cardId,name:d.name,tier:d.tier,
      tribe:d.tribe,tribes:[...(d.tribes??[d.tribe])],attack:d.attack,health:d.health,taunt:!!d.taunt,
      divineShield:!!d.divineShield,reborn:!!d.reborn,windfury:!!d.windfury,cleave:!!d.cleave});
  });
  focal.hand=[{...template,kind:"tripleReward",instanceId:"route-fixture-reward",definitionId:"triple-reward",
    cardId:"TB_BaconShop_Triples_01",name:"三连奖励",tier:5,tribe:"neutral",tribes:[],attack:0,health:0,
    poolCopies:0,golden:false,grantsTripleReward:false,attachments:[]}];
  for(const id of Object.keys(state.pool))state.pool[id]=0;
  state.pool.BG21_005=1;state.pool.BG26_148=1;
  const before=JSON.stringify(state),observed:AiDiscoverRouteDevelopmentRow[]=[],changed:AiDiscoverRouteDevelopmentRow[]=[];
  const baseline=advanceHeadlessGameWithDiscoverRouteDevelopment(state,focal.id,false,r=>observed.push(r));
  const candidate=advanceHeadlessGameWithDiscoverRouteDevelopment(state,focal.id,true,r=>changed.push(r));
  assert.deepEqual(baseline,advanceHeadlessGame(state));assert.equal(JSON.stringify(state),before);
  assert.equal(observed.length,1);assert.equal(changed.length,1);
  assert.deepEqual(changed[0],{...observed[0],changed:true});
  const row=changed[0];assert.equal(row.baselineDefinitionId,"BG21_005");assert.equal(row.alternativeDefinitionId,"BG26_148");
  assert.equal(row.baselineReason,"unsafe");assert.equal(row.seat,focal.id);
  assert.ok(baseline.players[1].hand.some(c=>c.instanceId===row.baselineId));
  assert.ok(candidate.players[1].board.some(c=>c.instanceId===row.alternativeId));
  assert.equal(candidate.players[1].board.length,7);assert.equal(candidate.players[1].health,2);
  const untouched:AiDiscoverRouteDevelopmentRow[]=[];
  assert.deepEqual(advanceHeadlessGameWithDiscoverRouteDevelopment(state,"player-2",true,r=>untouched.push(r)),baseline);
  assert.equal(untouched.length,0);
});

test("v165 shop funnel traces actual full-board offers, native rank, purchase and final identity without altering play",async()=>{
  const {advanceHeadlessGameWithShopFunnelDiagnostics}=await import("../lib/game/engine.ts");
  const {S15_V165_ROSTER_VERSION}=await import("../lib/game/s15-rotation-v165.ts");
  const state=createHeadlessLobbyGame(0x17801,40,FROSTLAMP_SEASON_ID,S15_V165_ROSTER_VERSION);
  const focal=state.players[1],template=focal.shop[0]!;
  state.round=12;state.phase="recruit";state.pendingInteraction=null;state.lobbySystemsEnabled=false;state.systemEventId=null;
  for(const p of state.players){p.health=40;p.armor=0;p.gold=0;p.heroPowerId=null;p.trinketIds=[];p.board=[];p.hand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];}
  const body=(definitionId:string,id:string,stats:number)=>{
    const d=getMinionDefinition(definitionId);
    return clonedMinion(template,id,{definitionId,cardId:d.cardId,name:d.name,tier:d.tier,tribe:d.tribe,tribes:[...(d.tribes??[d.tribe])],
      attack:stats,health:stats,taunt:!!d.taunt,divineShield:!!d.divineShield,reborn:!!d.reborn,windfury:!!d.windfury,
      cleave:!!d.cleave,temporaryAttack:0,temporaryHealth:0,attachments:[],effectCounters:{}});
  };
  focal.board=["BGS_004","BG24_009","BG31_330","BG35_150","BG34_781","s15-BG37_005","s15-BG36_730"].map((id,i)=>body(id,"funnel-board-"+i,20));
  focal.shop=[body("alleycat","funnel-rejected",1),body("BG26_148","funnel-chosen",100)];
  focal.tavernTier=5;focal.gold=3;
  const before=JSON.stringify(state),rows:import("../lib/game/engine.ts").AiShopFunnelRow[]=[];
  const result=advanceHeadlessGameWithShopFunnelDiagnostics(state,row=>rows.push(row));
  assert.deepEqual(result,advanceHeadlessGame(state));assert.equal(JSON.stringify(state),before);
  assert.deepEqual(rows.map(row=>row.seat).sort(),state.players.slice(1).map(p=>p.id).sort());
  const row=rows.find(row=>row.seat===focal.id)!;
  const first=row.windows.find(w=>w.offers.some(c=>c.id==="funnel-chosen"))!;
  assert.equal(first.boardSize,7);assert.equal(first.bestMinionId,"funnel-chosen");
  const rejected=first.offers.find(c=>c.id==="funnel-rejected")!,chosen=first.offers.find(c=>c.id==="funnel-chosen")!;
  assert.ok(rejected.canBuy&&rejected.affordable&&!rejected.certifiedReplacement&&rejected.rankScore===null);
  assert.ok(chosen.canBuy&&chosen.certifiedReplacement&&chosen.bestReplacement&&chosen.rankScore!==null);
  assert.equal(chosen.bestReplacement.statsDelta,160);
  assert.ok(row.purchases.some(p=>p.instanceId===chosen.id&&p.cost===3));
  assert.ok(row.afterActions.board.some(c=>c.instanceId===chosen.id));assert.ok(!row.purchases.some(p=>p.instanceId===rejected.id));
  const {summarizeShopFunnel}=await import("../scripts/diagnose-ai-shop-funnel-v1.ts");
  const game={seed:1,steps:2,trajectorySha256:"controlled",rows:[{...row,windows:[first,first],battle:null}]};
  const summary=summarizeShopFunnel([game]);
  assert.equal(summary.lateFull.windows,2);assert.equal(summary.lateFull.episodes,2);
  assert.equal(summary.lateFull.certifiedOrdinary.episodes,1);
  assert.equal(summary.lateFull.certifiedOrdinary.bought,1);
  assert.deepEqual(summary.lateFull.certifiedOrdinary.fates,{"bought-board-same-print":1});
  assert.throws(()=>summarizeShopFunnel([game,game]),/duplicate seed/);
  assert.throws(()=>summarizeShopFunnel([{...game,rows:[...game.rows,...game.rows]}]),/duplicate seat-turn/);

  // Callback mutation cannot mutate the physical input, state or next combat.
  const mutated=advanceHeadlessGameWithShopFunnelDiagnostics(state,r=>{
    if(r.windows[0]?.offers[0])r.windows[0].offers[0].stats=-999;
    r.afterEndTurn.board.length=0;r.afterEndTurnHandIds.push("synthetic");
  });
  assert.deepEqual(mutated,result);
});

test("shop funnel never samples early turns or the anchor seat and does not change a combat transition",async()=>{
  const {advanceHeadlessGameWithShopFunnelDiagnostics}=await import("../lib/game/engine.ts");
  const {S15_V165_ROSTER_VERSION}=await import("../lib/game/s15-rotation-v165.ts");
  let s=createHeadlessLobbyGame(0x17802,40,FROSTLAMP_SEASON_ID,S15_V165_ROSTER_VERSION);
  for(let i=0;i<4;i++){
    const rows:unknown[]=[];
    const next=advanceHeadlessGameWithShopFunnelDiagnostics(s,r=>rows.push(r));
    assert.deepEqual(next,advanceHeadlessGame(s));assert.equal(rows.length,0);s=next;
  }
});
