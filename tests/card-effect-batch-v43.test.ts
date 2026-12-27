import {S15_V163_ROSTER_VERSION,S15_DESERT_DUELIST_ID} from "../lib/game/s15-rotation-v163.ts";
import {S15_V162_ROSTER_VERSION,S15_DRIFTAWAY_DJINNI_ID} from "../lib/game/s15-rotation-v162.ts";
import assert from "node:assert/strict";
import test from "node:test";

import {
  createGame,
  gameTransition,
  gameTransitionWithBonusKeywordGainDiagnostics,
  gameReducer,
  getSpellcraftDefinition,
  getTavernSpellDefinition,
  scoreMinionForAi,
  type BattleSummary,
  type BloodGemSpellInstance,
  type BoardMinionInstance,
  type GameState,
  type PlayerState,
  type SpellcraftSpellInstance,
  type TavernSpellInstance,
} from "../lib/game/engine.ts";
import {
  CURRENT_ROSTER_VERSION,
  getMinionDefinition,
} from "../lib/game/content.ts";
import { normalizePersistedGameState } from "../lib/game/save.ts";

const COMPLETED_CARD_IDS = [
  "BG23_318",
  "BG25_039",
  "BG33_825",
  "BG34_321",
] as const;

const BOUNTY_IDS = [
  "tavern-spell-friendly-bounty",
  "tavern-spell-healthy-bounty",
  "tavern-spell-hostile-bounty",
  "tavern-spell-selfish-bounty",
  "tavern-spell-wealthy-bounty",
] as const;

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
  return definitionMinion(definitionId, instanceId, {
    golden: true,
    cardId: definition.goldenCardId,
    description: definition.goldenDescription,
    attack: definition.attack * 2,
    health: definition.health * 2,
    ...overrides,
  });
}

function tavernSpell(
  definitionId: string,
  instanceId: string,
): TavernSpellInstance {
  const definition = getTavernSpellDefinition(definitionId);
  return {
    kind: "tavernSpell",
    instanceId,
    definitionId,
    cardId: definition.cardId,
    name: definition.name,
    tier: definition.tier,
    cost: definition.cost,
    description: definition.description,
    spellFamily: "tavern",
    target: definition.target,
  };
}

function spellcraft(
  definitionId: string,
  instanceId: string,
): SpellcraftSpellInstance {
  const definition = getSpellcraftDefinition(definitionId);
  return {
    kind: "spellcraft",
    instanceId,
    definitionId,
    cardId: definition.cardId,
    name: definition.name,
    description: definition.description,
    spellFamily: definition.spellFamily ?? "spellcraft",
    target: definition.target,
    effectMultiplier: 1,
  };
}

function bloodGem(instanceId: string): BloodGemSpellInstance {
  return {
    kind: "bloodGem",
    instanceId,
    definitionId: "blood-gem",
    cardId: "BG20_GEM",
    name: "鲜血宝石",
    description: "使一个友方随从获得+1/+1。",
    spellFamily: "bloodGem",
  };
}

function boardMinion(
  state: GameState,
  instanceId: string,
): BoardMinionInstance {
  const minion = humanPlayer(state).board.find(
    (candidate) => candidate.instanceId === instanceId,
  );
  assert.ok(minion);
  return minion;
}

function keepOnlyOneOpponent(state: GameState): PlayerState {
  const opponent = state.players.find((player) => !player.isHuman);
  assert.ok(opponent);
  for (const player of state.players) {
    player.gold = 0;
    player.hand = [];
    player.ghostHand = [];
    player.shop = [];
    player.spellShop = null;
    player.additionalSpellShop = [];
    player.spellOnlyRefreshActive = false;
    player.frozen = false;
    if (player.isHuman || player.id === opponent.id) {
      player.alive = true;
      player.health = 1_000;
    } else {
      player.alive = false;
      player.health = 0;
      player.board = [];
      player.eliminatedRound = 0;
    }
  }
  return opponent;
}

function advanceTurn(state: GameState): GameState {
  const opponent = keepOnlyOneOpponent(state);
  opponent.board = [];
  const combat = gameReducer(state, { type: "END_TURN" });
  assert.equal(combat.phase, "combat");
  const recruit = gameReducer(combat, { type: "CONTINUE" });
  assert.equal(recruit.phase, "recruit");
  return recruit;
}

function runCombat(
  seed: number,
  humanBoard: BoardMinionInstance[],
  enemyBoard: BoardMinionInstance[],
): { state: GameState; battle: BattleSummary } {
  const state = createGame(seed);
  const human = humanPlayer(state);
  const enemy = keepOnlyOneOpponent(state);
  human.board = humanBoard;
  human.hand = [];
  enemy.board = enemyBoard;
  enemy.hand = [];
  const combat = gameReducer(state, { type: "END_TURN" });
  assert.equal(combat.phase, "combat");
  assert.ok(combat.lastBattle);
  return { state: combat, battle: combat.lastBattle };
}

test("v43 exposes complete ordinary and Golden rules for the four-card batch", () => {
  assert.equal(CURRENT_ROSTER_VERSION, "battlegrounds-36.0.3-247416-v52");
  for (const definitionId of COMPLETED_CARD_IDS) {
    const definition = getMinionDefinition(definitionId);
    assert.equal(definition.effectSupport, "complete", definitionId);
    assert.equal(definition.goldenCardId, `${definitionId}_G`);
    assert.ok(definition.goldenDescription);
  }
  assert.deepEqual(getMinionDefinition("BG23_318").deathrattle, [
    { kind: "destroyKiller" },
  ]);
  assert.deepEqual(
    getMinionDefinition("BG25_039").afterTargetedSpellCast,
    { kind: "gainVenomous", goldenMode: "permanent" },
  );
  assert.equal(getMinionDefinition("BG33_825").bountyExtraCasts, 1);
  assert.deepEqual(getMinionDefinition("BG34_321").afterCardPlayed, {
    filter: { tribe: "beast" },
    effects: [
      {
        kind: "buffThenDamageFriendly",
        tribes: ["beast"],
        attack: 3,
        health: 3,
        damage: 1,
        goldenMode: "repeat",
      },
    ],
  });
});

test("Crazed Panther resolves complete buff-then-damage pulses and breaks Divine Shield", () => {
  for (const golden of [false, true]) {
    let state = createGame(0xf430 + Number(golden));
    const player = humanPlayer(state);
    const panther = golden
      ? goldenMinion("BG34_321", `panther-${golden}`)
      : definitionMinion("BG34_321", `panther-${golden}`);
    const shieldedBeast = definitionMinion(
      "BG31_803",
      `shielded-beast-${golden}`,
      { attack: 1, health: 20, divineShield: true },
    );
    const nonBeast = definitionMinion(
      "BG23_318",
      `non-beast-${golden}`,
      { attack: 2, health: 20 },
    );
    const played = definitionMinion(
      "BG31_803",
      `played-beast-${golden}`,
    );
    const playedBefore = { attack: played.attack, health: played.health };
    player.board = [panther, shieldedBeast, nonBeast];
    player.hand = [played];

    state = gameReducer(state, {
      type: "PLAY_MINION",
      handIndex: 0,
      boardIndex: 3,
    });

    const pulses = golden ? 2 : 1;
    const currentPanther = boardMinion(state, panther.instanceId);
    const currentShielded = boardMinion(state, shieldedBeast.instanceId);
    const currentNonBeast = boardMinion(state, nonBeast.instanceId);
    const currentPlayed = boardMinion(state, played.instanceId);
    assert.deepEqual(
      [currentPanther.attack, currentPanther.health],
      [panther.attack + 3 * pulses, panther.health + 2 * pulses],
    );
    assert.deepEqual(
      [currentShielded.attack, currentShielded.health],
      [1 + 3 * pulses, 20 + 3 * pulses - Math.max(0, pulses - 1)],
    );
    assert.equal(currentShielded.divineShield, false);
    assert.deepEqual(
      [currentPlayed.attack, currentPlayed.health],
      [playedBefore.attack + 3 * pulses, playedBefore.health + 2 * pulses],
    );
    assert.deepEqual(
      [currentNonBeast.attack, currentNonBeast.health],
      [2, 20],
    );
  }
});

test("Pufferquil observes Tavern Spells, Spellcraft, and Blood Gems", () => {
  const casts = [
    {
      card: () => tavernSpell("tavern-spell-fortify", "puffer-tavern"),
      action: (targetInstanceId: string) => ({
        type: "CAST_TAVERN_SPELL" as const,
        cardInstanceId: "puffer-tavern",
        targetInstanceId,
      }),
    },
    {
      card: () => spellcraft("spellcraft-deep-blue-blues", "puffer-craft"),
      action: (targetInstanceId: string) => ({
        type: "CAST_SPELLCRAFT" as const,
        cardInstanceId: "puffer-craft",
        targetInstanceId,
      }),
    },
    {
      card: () => bloodGem("puffer-gem"),
      action: (targetInstanceId: string) => ({
        type: "CAST_BLOOD_GEM" as const,
        cardInstanceId: "puffer-gem",
        targetInstanceId,
      }),
    },
  ];

  for (const [index, cast] of casts.entries()) {
    let state = createGame(0xf440 + index);
    const player = humanPlayer(state);
    const puffer = definitionMinion("BG25_039", `puffer-${index}`);
    player.board = [puffer];
    player.hand = [cast.card()];
    state = gameReducer(state, cast.action(puffer.instanceId));
    const current = boardMinion(state, puffer.instanceId);
    assert.equal(current.venomous, true);
    assert.equal(current.temporaryVenomous, true);
  }
});

test("ordinary Pufferquil loses temporary Venomous next turn while Golden keeps it", () => {
  for (const golden of [false, true]) {
    let state = createGame(0xf450 + Number(golden));
    const player = humanPlayer(state);
    const puffer = golden
      ? goldenMinion("BG25_039", `duration-puffer-${golden}`)
      : definitionMinion("BG25_039", `duration-puffer-${golden}`);
    player.board = [puffer];
    player.hand = [bloodGem(`duration-gem-${golden}`)];
    state = gameReducer(state, {
      type: "CAST_BLOOD_GEM",
      cardInstanceId: `duration-gem-${golden}`,
      targetInstanceId: puffer.instanceId,
    });
    assert.equal(boardMinion(state, puffer.instanceId).venomous, true);
    assert.equal(
      boardMinion(state, puffer.instanceId).temporaryVenomous,
      !golden,
    );

    state = advanceTurn(state);
    const nextTurnPuffer = boardMinion(state, puffer.instanceId);
    assert.equal(nextTurnPuffer.venomous, golden);
    assert.equal(nextTurnPuffer.temporaryVenomous, false);
  }
});

test("Proud Privateer uses only the strongest Aura and every Bounty copy is a real cast", () => {
  for (const [golden, expectedCasts] of [
    [false, 2],
    [true, 3],
  ] as const) {
    for (const [index, bountyId] of BOUNTY_IDS.entries()) {
      let state = createGame(0xf460 + index + Number(golden) * 10);
      const player = humanPlayer(state);
      const privateer = golden
        ? goldenMinion("BG33_825", `privateer-${golden}-${index}`)
        : definitionMinion("BG33_825", `privateer-${golden}-${index}`);
      const secondOrdinary = definitionMinion(
        "BG33_825",
        `second-privateer-${golden}-${index}`,
      );
      const target = definitionMinion(
        "BG23_318",
        `bounty-target-${golden}-${index}`,
        { health: 100 },
      );
      player.board = [privateer, secondOrdinary, target];
      player.hand = [tavernSpell(bountyId, `bounty-${golden}-${index}`)];

      state = gameReducer(state, {
        type: "CAST_TAVERN_SPELL",
        cardInstanceId: `bounty-${golden}-${index}`,
      });
      const current = humanPlayer(state);
      assert.equal(current.tavernSpellsCastThisTurn, expectedCasts);
      assert.equal(current.tavernSpellsCast, expectedCasts);
      assert.equal(current.cardsPlayedThisTurn, 1);
      if (bountyId === "tavern-spell-healthy-bounty") {
        assert.equal(
          boardMinion(state, target.instanceId).health,
          100 + expectedCasts * 4,
        );
      }
    }
  }
});

test("Leeroy destroys its surviving killer but does not target an already-dead killer", () => {
  for (const golden of [false, true]) {
    const leeroy = golden
      ? goldenMinion("BG23_318", `leeroy-${golden}`)
      : definitionMinion("BG23_318", `leeroy-${golden}`);
    const killer = definitionMinion(
      "BG35_801",
      `killer-${golden}`,
      { attack: 100, health: 1_000, divineShield: true },
    );
    const { battle } = runCombat(
      0xf470 + Number(golden),
      [leeroy],
      [killer],
    );
    assert.ok(
      battle.events.some(
        (event) =>
          event.type === "trigger" &&
          event.actorInstanceId === leeroy.instanceId &&
          event.targetInstanceId === killer.instanceId,
      ),
    );
    assert.ok(
      battle.events.some(
        (event) =>
          event.type === "death" &&
          event.actorInstanceId === killer.instanceId,
      ),
    );
  }

  const leeroy = definitionMinion("BG23_318", "simultaneous-leeroy");
  const dyingKiller = definitionMinion(
    "BG35_801",
    "simultaneous-killer",
    { attack: 100, health: 1 },
  );
  const { battle } = runCombat(0xf472, [leeroy], [dyingKiller]);
  assert.equal(
    battle.events.some(
      (event) =>
        event.type === "trigger" &&
        event.actorInstanceId === leeroy.instanceId &&
        event.targetInstanceId === dyingKiller.instanceId,
    ),
    false,
  );
});

test("combat Blood Gems visibly grant Pufferquil Venomous", () => {
  const gemCaster = definitionMinion("BG26_867", "combat-gem-caster", {
    attack: 0,
    health: 1,
    taunt: true,
  });
  const puffer = definitionMinion("BG25_039", "combat-puffer", {
    attack: 0,
    health: 100,
  });
  const attacker = definitionMinion("BG35_801", "combat-gem-attacker", {
    attack: 10,
    health: 100,
  });
  const { battle } = runCombat(
    0xf480,
    [gemCaster, puffer],
    [attacker],
  );
  assert.ok(
    battle.events.some(
      (event) =>
        event.type === "buff" &&
        event.targetInstanceId === puffer.instanceId &&
        event.minion?.venomous === true &&
        event.message.includes("烈毒"),
    ),
  );
});

test("v42 saves migrate the targeted-spell keyword layer safely", () => {
  const state = createGame(0xf490);
  const puffer = definitionMinion("BG25_039", "migrated-puffer");
  humanPlayer(state).board = [puffer];
  const legacy = structuredClone(state) as GameState;
  legacy.contentVersion = "battlegrounds-36.0.3-247416-v42";
  delete legacy.players.find((player) => player.isHuman)?.board[0]
    .temporaryVenomous;

  const normalized = normalizePersistedGameState(legacy) as GameState | null;
  assert.ok(normalized);
  assert.equal(normalized.contentVersion, CURRENT_ROSTER_VERSION);
  assert.equal(
    humanPlayer(normalized).board[0].temporaryVenomous,
    false,
  );
});

test("AI valuation recognizes targeted-spell and Bounty payoff", () => {
  const state = createGame(0xf4a0);
  const player = humanPlayer(state);
  const puffer = definitionMinion("BG25_039", "ai-puffer");
  const privateer = definitionMinion("BG33_825", "ai-privateer");
  player.board = [];
  player.hand = [];
  const pufferWithoutSpell = scoreMinionForAi(player, puffer);
  const privateerWithoutBounty = scoreMinionForAi(player, privateer);
  player.hand = [
    bloodGem("ai-gem"),
    tavernSpell("tavern-spell-healthy-bounty", "ai-bounty"),
  ];
  assert.ok(scoreMinionForAi(player, puffer) > pufferWithoutSpell);
  assert.ok(
    scoreMinionForAi(player, privateer) > privateerWithoutBounty,
  );
});

/** Controlled combat fixture. Native reducer, same state/trace as baseline;
 * synthetic boards are not evidence of ordinary-pool exposure. */
function stage4Combat(
  seed:number,
  humanBoard:BoardMinionInstance[],
  enemyBoard:BoardMinionInstance[],
  configure?:(state:GameState,human:PlayerState,enemy:PlayerState)=>void,
  version:import("../lib/game/content.ts").PlayableRosterVersion="battlegrounds-36.0.3-247416-s15-mix-v146",
){
  const state=createGame(seed,undefined,undefined,version);
  state.lobbySystemsEnabled=false;state.systemEventId=null;state.round=10;
  const human=humanPlayer(state),enemy=keepOnlyOneOpponent(state);
  for(const p of state.players){p.heroPowerId=null;p.trinketIds=[];p.freeRefreshes=0;}
  human.board=humanBoard;enemy.board=enemyBoard;
  configure?.(state,human,enemy);
  const before=JSON.stringify(state);
  const action={type:"END_TURN"} as const;
  const rows:import("../lib/game/engine.ts").AiBonusKeywordGainReceipt[]=[];
  const next=gameTransitionWithBonusKeywordGainDiagnostics(state,action,r=>rows.push(r));
  assert.deepEqual(next,gameTransition(state,action));assert.equal(JSON.stringify(state),before);
  assert.ok(next.accepted&&next.state.lastBattle);
  return {state:next.state,battle:next.state.lastBattle,rows,humanId:human.id,enemyId:enemy.id};
}
function stage4Wall(id="stage4-wall"){
  return definitionMinion("BG35_801",id,{attack:1,health:1000,taunt:true,divineShield:false,reborn:false});
}
function stage4Survivor(id:string,attack:number,overrides:Partial<BoardMinionInstance>={}){
  return definitionMinion("BG35_814",id,{attack,health:100,divineShield:false,...overrides});
}
test("stage4 genuine combat Blood Gem targeting grants newly acquired Venomous once; no temporary-to-permanent duplicate",()=>{
  for(const [golden,already] of [[false,false],[true,false],[true,true]] as const){
    const caster=definitionMinion("BG26_867","stage4-gem-caster",{attack:0,health:1,taunt:true});
    const puffer=(golden?goldenMinion:definitionMinion)("BG25_039","stage4-puffer",{
      attack:0,health:100,venomous:already,temporaryVenomous:already,
    });
    const {rows,battle}=stage4Combat(0xf480,[caster,puffer],[stage4Wall()]);
    const gains=rows.filter(r=>r.origin==="combat-targeted-venomous"&&r.targetId===puffer.instanceId);
    assert.ok(battle.events.some(e=>e.type==="buff"&&e.targetInstanceId===puffer.instanceId&&e.minion?.venomous));
    assert.equal(gains.length,already?0:1);
    if(!already)assert.deepEqual([gains[0].keyword,gains[0].temporary,gains[0].sourceId,gains[0].retentionMultiplier,gains[0].originalRecipient],
      ["venomous",!golden,caster.instanceId,0,true]);
  }
});
test("stage4 Humming Bird actual global combat attack triggers one live conditional shield, not initial card or consumed threshold",()=>{
  for(const [golden,attack] of [[false,5],[true,4]] as const){
    const bird=(golden?goldenMinion:definitionMinion)("s15-BG26_805","stage4-humming-bird");
    const target=stage4Survivor("stage4-bird-survivor",attack);
    const consumed=stage4Survivor("stage4-consumed",attack,{effectCounters:{conditionalKeywordTriggered:1}});
    const initiallyHigh=stage4Survivor("stage4-initial-high",6);
    const {rows,state,battle,humanId}=stage4Combat(0xfa101,[bird,target,consumed,initiallyHigh],[stage4Wall()]);
    const gains=rows.filter(r=>r.origin==="combat-wide-attack-threshold");
    assert.equal(gains.length,1);assert.deepEqual([gains[0].targetId,gains[0].sourceId,gains[0].keyword,gains[0].retentionMultiplier,gains[0].originalRecipient],
      [target.instanceId,bird.instanceId,"divineShield",0,true]);
    assert.equal(battle.initialBoards[humanId].find(c=>c.instanceId===target.instanceId)?.divineShield,false);
    assert.ok(battle.events.some(e=>e.actorInstanceId===bird.instanceId&&e.targetInstanceId===target.instanceId&&e.minion?.divineShield===true));
    assert.equal(humanPlayer(state).board.find(c=>c.instanceId===target.instanceId)?.divineShield,false);
  }
});
test("stage4 start-of-combat Deathwing grants conditional shields to both actual combat sides and records only their own mirror writeback",()=>{
  const a=stage4Survivor("stage4-deathwing-own",4),b=stage4Survivor("stage4-deathwing-opponent",4,{health:1000});
  const {rows,state,battle,humanId,enemyId}=stage4Combat(0xfa102,[a],[b],(_s,h)=>{h.heroPowerId="hero-power-all-will-burn";});
  const gains=rows.filter(r=>r.origin==="combat-hero-all-threshold");
  assert.deepEqual(gains.map(r=>[r.seat,r.targetId,r.sourceId,r.retentionMultiplier]),
    [battle.playerAId,battle.playerBId].map(seat=>[seat,seat===humanId?a.instanceId:b.instanceId,"hero-power-all-will-burn",1]));
  for(const [seat,id] of [[humanId,a.instanceId],[enemyId,b.instanceId]])assert.equal(state.players.find(p=>p.id===seat)?.board.find(c=>c.instanceId===id)?.divineShield,true);
});
test("stage4 native flanks and per-tribe hero stat gains have separate actual source receipts and no mirror duplicate",()=>{
  for(const [hero,origin] of [["hero-power-tb_baconshop_hp_069","combat-hero-flanks-threshold"],["hero-power-tb_baconshop_hp_037a","combat-hero-menagerie-threshold"]] as const){
    const target=stage4Survivor("stage4-hero-target",4);
    const {rows,state}=stage4Combat(0xfa103,[target],[stage4Wall()],(_s,h)=>{h.heroPowerId=hero;h.goldSpentThisTurn=10;});
    const gains=rows.filter(r=>r.origin===origin);
    assert.equal(gains.length,1);
    assert.deepEqual([gains[0].targetId,gains[0].sourceId,gains[0].retentionMultiplier], [target.instanceId,hero,1]);
    assert.equal(humanPlayer(state).board.find(c=>c.instanceId===target.instanceId)?.divineShield,true);
  }
});
test("stage4 controlled conditional aura threshold excludes naked initialization; merged aura has no fictitious single source",()=>{
  // Synthetic dual tribe exercises generic native aura paths, not normal BG35_814 print.
  const target=stage4Survivor("stage4-aura-target",4,{tribes:["dragon","murloc"]});
  const stale=stage4Survivor("stage4-aura-stale",6,{tribes:["dragon","murloc"]});
  const aura=definitionMinion("murloc-warleader","stage4-aura-source");
  const {rows,state,battle,humanId}=stage4Combat(0xfa104,[aura,target,stale],[stage4Wall()]);
  const gains=rows.filter(r=>r.origin==="combat-initial-aura-threshold");
  assert.equal(gains.length,1);assert.deepEqual([gains[0].targetId,gains[0].sourceId,gains[0].retentionMultiplier],[target.instanceId,null,0]);
  assert.equal(battle.initialBoards[humanId].find(c=>c.instanceId===target.instanceId)?.divineShield,true);
  assert.equal(humanPlayer(state).board.find(c=>c.instanceId===target.instanceId)?.divineShield,false);
});
test("stage4 controlled after-insertion aura grants a real conditional shield to an existing living ally, not the incoming body's initial flags",()=>{
  // Synthetic dual tribe tests generic aura effects, while the real Forager
  // summons the original held Warleader in the native combat path.
  const target=stage4Survivor("stage4-new-aura-target",4,{tribes:["dragon","murloc"]});
  const source=definitionMinion("s15-BG27_556","stage4-forager");
  const held=definitionMinion("murloc-warleader","stage4-held-aura");
  const {rows,battle}=stage4Combat(0xfa105,[source,target],[stage4Wall()],(_s,h)=>{h.hand=[held];});
  const gain=rows.find(r=>r.origin==="combat-new-aura-threshold"&&r.targetId===target.instanceId);
  assert.ok(gain);
  assert.equal(gain.retentionMultiplier,0);
  assert.ok(battle.events.some(e=>e.type==="summon"&&e.targetInstanceId===gain.sourceId&&e.minion?.definitionId==="murloc-warleader"));
});
test("stage4 controlled Naga health watcher creates threshold shield at its actual additional Attack pulse, not at mere health gain",()=>{
  const target=stage4Survivor("stage4-health-target",4,{tribes:["dragon","naga"]});
  const watcher=definitionMinion("BG33_920","stage4-health-watcher");
  const caster=definitionMinion("s15-BG36_245","stage4-health-spell-source");
  const {rows,battle}=stage4Combat(0xfa106,[caster,watcher,target],[stage4Wall()]);
  const gain=rows.filter(r=>r.origin==="combat-health-trigger-threshold"&&r.targetId===target.instanceId);
  assert.equal(gain.length,1);
  assert.deepEqual([gain[0].sourceId,gain[0].keyword,gain[0].retentionMultiplier],[watcher.instanceId,"divineShield",0]);
  assert.ok(battle.events.some(e=>e.type==="buff"&&e.actorInstanceId===watcher.instanceId&&e.targetInstanceId===target.instanceId&&e.minion?.divineShield));
});

// Controlled future effect only: no production card currently consumes this
// event layer. Every fixture calls the actual native combat reducer.
const growthMessage = "因友方获得额外关键词";
test("native combat keyword growth after opening aura: normal/golden pulses, owner isolation and non-retention",()=>{
  const def=getMinionDefinition("BG35_801"),prior=def.afterFriendlyGainsBonusKeyword;
  try{
    def.afterFriendlyGainsBonusKeyword={attack:3,health:4};
    for(const golden of [false,true]){
      const grower=(golden?goldenMinion:definitionMinion)("BG35_801","native-grower",{attack:5,health:200});
      const target=stage4Survivor("native-aura-target",4,{tribes:["dragon","murloc"]});
      const stale=stage4Survivor("native-stale-target",6,{tribes:["dragon","murloc"]});
      const aura=definitionMinion("murloc-warleader","native-aura");
      const {battle,state,rows,humanId}=stage4Combat(0xfa104,[aura,target,stale,grower],[stage4Wall()]);
      assert.equal(rows.filter(r=>r.origin==="combat-initial-aura-threshold").length,1);
      const growth=battle.events.filter(e=>e.message.includes(growthMessage));
      assert.equal(growth.length,golden?2:1);
      assert.deepEqual(growth.map(e=>[e.actorPlayerId,e.targetInstanceId,e.attackDelta,e.healthDelta,e.retained]),
        Array.from({length:golden?2:1},()=>[humanId,grower.instanceId,3,4,false]));
      assert.ok(growth.every(e=>e.index>battle.events.find(x=>x.type==="battleStart")!.index));
      assert.equal(battle.initialBoards[humanId].find(c=>c.instanceId===grower.instanceId)?.attack,grower.attack);
      assert.equal(growth.at(-1)?.minion?.attack,grower.attack+3*(golden?2:1));
      assert.equal(humanPlayer(state).board.find(c=>c.instanceId===grower.instanceId)?.attack,grower.attack);
    }
  }finally{if(prior)def.afterFriendlyGainsBonusKeyword=prior;else delete def.afterFriendlyGainsBonusKeyword;}
});

test("native combat keyword growth follows actual enchantment retention for an original normal/golden Tarecgosa",()=>{
  const def=getMinionDefinition("BG21_015"),prior=def.afterFriendlyGainsBonusKeyword;
  try{
    def.afterFriendlyGainsBonusKeyword={attack:3,health:4};
    for(const golden of [false,true]){
      const grower=(golden?goldenMinion:definitionMinion)("BG21_015","native-retaining",{attack:4,health:300});
      const target=stage4Survivor("native-retention-target",4,{tribes:["dragon","murloc"]});
      const aura=definitionMinion("murloc-warleader","native-retention-aura");
      const {battle,state}=stage4Combat(0xfa104,[aura,target,grower],[stage4Wall()]);
      const growth=battle.events.filter(e=>e.message.includes(growthMessage));
      const factor=golden?2:1;
      assert.equal(growth.length,factor);
      assert.ok(growth.every(e=>e.retained&&e.retentionMultiplier===factor&&e.attackDelta===3&&e.healthDelta===4));
      const saved=humanPlayer(state).board.find(c=>c.instanceId===grower.instanceId)!;
      assert.deepEqual([saved.attack,saved.health],[grower.attack+3*factor*factor,grower.health+4*factor*factor]);
    }
  }finally{if(prior)def.afterFriendlyGainsBonusKeyword=prior;else delete def.afterFriendlyGainsBonusKeyword;}
});

test("native combat nested keyword growth queues newly crossed shield once during a pulse",()=>{
  const def=getMinionDefinition("BG35_814"),prior=def.afterFriendlyGainsBonusKeyword;
  try{
    def.afterFriendlyGainsBonusKeyword={attack:3,health:4};
    const target=stage4Survivor("native-nested-first",4,{tribes:["dragon","murloc"]});
    const second=stage4Survivor("native-nested-second",3);
    const aura=definitionMinion("murloc-warleader","native-nested-aura");
    const {battle,rows,state}=stage4Combat(0xfa104,[aura,target,second],[stage4Wall()]);
    assert.equal(rows.filter(r=>r.origin==="combat-initial-aura-threshold").length,1);
    assert.equal(rows.filter(r=>r.origin==="conditional"&&r.targetId===second.instanceId).length,1);
    const growth=battle.events.filter(e=>e.message.includes(growthMessage));
    assert.deepEqual(growth.map(e=>e.targetInstanceId),[target.instanceId,second.instanceId,target.instanceId,second.instanceId]);
    assert.equal(growth[1].minion?.divineShield,true);
    assert.equal(growth[3].minion?.attack,9);
    assert.equal(humanPlayer(state).board.find(c=>c.instanceId===second.instanceId)?.attack,3);
  }finally{if(prior)def.afterFriendlyGainsBonusKeyword=prior;else delete def.afterFriendlyGainsBonusKeyword;}
});

test("native combat returned aura and Health-gain cause events precede their keyword growth",()=>{
  const def=getMinionDefinition("BG35_801"),prior=def.afterFriendlyGainsBonusKeyword;
  try{
    def.afterFriendlyGainsBonusKeyword={attack:3,health:4};
    for(const kind of ["aura","health"] as const){
      const grower=definitionMinion("BG35_801","native-cause-grower",{attack:0,health:1000});
      const target=stage4Survivor("native-cause-target",4,{tribes:["dragon",kind==="aura"?"murloc":"naga"]});
      const source=kind==="aura"?definitionMinion("s15-BG27_556","native-forager"):definitionMinion("s15-BG36_245","native-caster");
      const extras=kind==="aura"?[]:[definitionMinion("BG33_920","native-health-watcher")];
      const {battle,rows}=stage4Combat(0xfa105,[source,...extras,target,grower],[stage4Wall()],(_s,h)=>{
        if(kind==="aura")h.hand=[definitionMinion("murloc-warleader","native-held-aura")];
      });
      const row=rows.find(r=>r.origin===(kind==="aura"?"combat-new-aura-threshold":"combat-health-trigger-threshold")&&r.targetId===target.instanceId);
      assert.ok(row,kind);
      const cause=battle.events.find(e=>e.type==="buff"&&e.actorInstanceId===row.sourceId&&e.targetInstanceId===target.instanceId&&e.minion?.divineShield);
      assert.ok(cause,kind);
      const growth=battle.events.filter(e=>e.message.includes(growthMessage)&&e.targetInstanceId===grower.instanceId);
      assert.ok(growth.length>=1,kind);
      assert.ok(growth[0].index>cause.index,kind);
    }
  }finally{if(prior)def.afterFriendlyGainsBonusKeyword=prior;else delete def.afterFriendlyGainsBonusKeyword;}
});

test("native targeted Venomous growth ignores temporary-to-permanent and follows visible grant",()=>{
  const def=getMinionDefinition("BG35_801"),prior=def.afterFriendlyGainsBonusKeyword;
  try{
    def.afterFriendlyGainsBonusKeyword={attack:3,health:4};
    for(const already of [false,true]){
      const caster=definitionMinion("BG26_867","native-gem-caster",{attack:0,health:1,taunt:true});
      const puffer=goldenMinion("BG25_039","native-puffer",{attack:0,health:100,venomous:already,temporaryVenomous:already});
      const grower=definitionMinion("BG35_801","native-venom-grower",{attack:0,health:1000});
      const {battle,rows}=stage4Combat(0xf480,[caster,puffer,grower],[stage4Wall()]);
      const actual=rows.filter(r=>r.origin==="combat-targeted-venomous"&&r.targetId===puffer.instanceId);
      assert.equal(actual.length,already?0:1);
      const growth=battle.events.filter(e=>e.message.includes(growthMessage)&&e.targetInstanceId===grower.instanceId);
      assert.equal(growth.length,already?0:1);
      if(!already){
        const cause=battle.events.find(e=>e.targetInstanceId===puffer.instanceId&&e.message.includes("因法术施放获得了烈毒"));
        assert.ok(cause&&growth[0].index>cause.index);
      }
    }
  }finally{if(prior)def.afterFriendlyGainsBonusKeyword=prior;else delete def.afterFriendlyGainsBonusKeyword;}
});

test("native golden combat keyword growth preserves two separate downstream Attack gain observers",()=>{
  const def=getMinionDefinition("BG35_801"),listenerDef=getMinionDefinition("cave-hydra");
  const prior=def.afterFriendlyGainsBonusKeyword,priorListener=listenerDef.afterFriendlyGainsAttack;
  try{
    def.afterFriendlyGainsBonusKeyword={attack:3,health:4};
    listenerDef.afterFriendlyGainsAttack={tribe:"pirate",otherOnly:true,health:5,goldenMode:"doubleStats"};
    const grower=goldenMinion("BG35_801","native-pirate-grower",{tribes:["pirate"],tribe:"pirate",attack:0,health:300});
    const listener=definitionMinion("cave-hydra","native-pirate-listener",{attack:0,health:300});
    const target=stage4Survivor("native-pirate-target",4,{tribes:["dragon","murloc"]});
    const aura=definitionMinion("murloc-warleader","native-pirate-aura");
    const {battle}=stage4Combat(0xfa104,[aura,target,grower,listener],[stage4Wall()]);
    const growth=battle.events.filter(e=>e.message.includes(growthMessage));
    const downstream=battle.events.filter(e=>e.targetInstanceId===listener.instanceId&&e.healthDelta===5&&e.message.includes("点攻击力"));
    assert.equal(growth.length,2);assert.equal(downstream.length,2);
    assert.ok(growth[0].index<downstream[0].index&&downstream[0].index<growth[1].index&&growth[1].index<downstream[1].index);
  }finally{
    if(prior)def.afterFriendlyGainsBonusKeyword=prior;else delete def.afterFriendlyGainsBonusKeyword;
    if(priorListener)listenerDef.afterFriendlyGainsAttack=priorListener;else delete listenerDef.afterFriendlyGainsAttack;
  }
});


test("v162 printed Djinni normal/golden combat growth follows a Dragon shield, with temporary stats and no enemy growth",()=>{
  for(const golden of [false,true]){
    const grower=(golden?goldenMinion:definitionMinion)(S15_DRIFTAWAY_DJINNI_ID,"real-djinni",{health:200});
    const bird=definitionMinion("s15-BG26_805","real-djinni-bird");
    const dragon=stage4Survivor("real-djinni-dragon",5);
    const foe=definitionMinion(S15_DRIFTAWAY_DJINNI_ID,"enemy-djinni",{health:1000,taunt:true});
    const {battle,rows,state,humanId}=stage4Combat(0xfa101,[bird,dragon,grower],[foe],undefined,S15_V162_ROSTER_VERSION);
    assert.equal(rows.filter(r=>r.origin==="combat-wide-attack-threshold"&&r.targetId===dragon.instanceId).length,1);
    const growth=battle.events.filter(e=>e.message.includes(growthMessage));
    assert.deepEqual(growth.map(e=>[e.actorPlayerId,e.targetInstanceId,e.attackDelta,e.healthDelta,e.retained]),
      Array.from({length:golden?2:1},()=>[humanId,grower.instanceId,3,4,false]));
    const cause=battle.events.find(e=>e.targetInstanceId===dragon.instanceId&&e.minion?.divineShield);
    assert.ok(cause&&growth[0].index>cause.index);
    assert.equal(humanPlayer(state).board.find(c=>c.instanceId===grower.instanceId)?.attack,grower.attack);
  }
});

test("v163 printed Duelist normal/golden combat pulses cover a living board and nested Dragon shield exactly once",()=>{
  for(const golden of [false,true]){
    const duel=(golden?goldenMinion:definitionMinion)(S15_DESERT_DUELIST_ID,"duel-source",{health:200});
    const bird=definitionMinion("s15-BG26_805","duel-bird",{health:100});
    const a=stage4Survivor("duel-dragon-a",5),b=stage4Survivor("duel-dragon-b",3);
    const enemy=definitionMinion(S15_DESERT_DUELIST_ID,"duel-enemy",{health:1000,taunt:true});
    const own=[bird,a,b,duel];
    const {battle,state,humanId}=stage4Combat(0xfa101,own,[enemy],undefined,S15_V163_ROSTER_VERSION);
    const growth=battle.events.filter(e=>e.message.includes("因友方获得额外关键词")&&e.actorInstanceId===duel.instanceId);
    assert.equal(growth.length,own.length*(golden?4:2));
    assert.deepEqual(growth.map(e=>e.targetInstanceId),Array.from({length:golden?4:2},()=>own.map(c=>c.instanceId)).flat());
    assert.ok(growth.every(e=>e.actorPlayerId===humanId&&e.targetPlayerId===humanId&&e.attackDelta===6&&e.healthDelta===6&&!e.retained));
    assert.equal(battle.events.filter(e=>e.message.includes("因友方获得额外关键词")&&e.actorInstanceId===enemy.instanceId).length,0);
    assert.equal(humanPlayer(state).board.find(c=>c.instanceId===duel.instanceId)?.attack,duel.attack);
  }
});
test("v163 Duelist combat growth applies retention separately to normal and golden Tarecgosa",()=>{
  for(const golden of [false,true]){
    const duel=definitionMinion(S15_DESERT_DUELIST_ID,"duel-retention-source",{health:200});
    const bird=definitionMinion("s15-BG26_805","duel-retention-bird",{health:100});
    const a=stage4Survivor("duel-retention-dragon",5);
    const keeper=(golden?goldenMinion:definitionMinion)("BG21_015","duel-retention-keeper",{health:200});
    const {battle,state}=stage4Combat(0xfa101,[bird,a,duel,keeper],[stage4Wall()],undefined,S15_V163_ROSTER_VERSION);
    const own=battle.events.filter(e=>e.message.includes("因友方获得额外关键词")&&e.actorInstanceId===duel.instanceId);
    assert.equal(own.length,4);
    assert.equal(own.filter(e=>e.retained).length,1);
    const retained=own.find(e=>e.targetInstanceId===keeper.instanceId)!;
    assert.deepEqual([retained.attackDelta,retained.healthDelta,retained.retentionMultiplier],[6,6,golden?2:1]);
    assert.deepEqual([humanPlayer(state).board.find(c=>c.instanceId===keeper.instanceId)?.attack,humanPlayer(state).board.find(c=>c.instanceId===keeper.instanceId)?.health],
      [keeper.attack+(golden?12:6),keeper.health+(golden?12:6)]);
  }
});

test("v164 Cookfire real combat keyword completion settles one/two generated cards and same-source mission writeback",async()=>{
  const {S15_V164_ROSTER_VERSION,S15_CRAFTY_COOKFIRE_ID,COOKFIRE_REWARD_ID,COOKFIRE_KEYWORD_GAINS_COUNTER}=await import("../lib/game/s15-rotation-v164.ts");
  for(const golden of [false,true]){
    const cook=(golden?goldenMinion:definitionMinion)(S15_CRAFTY_COOKFIRE_ID,"combat-cook",{health:200,effectCounters:{[COOKFIRE_KEYWORD_GAINS_COUNTER]:7}});
    const bird=definitionMinion("s15-BG26_805","combat-cook-bird",{health:100});
    const dragon=stage4Survivor("combat-cook-dragon",5);
    const {battle,state,rows,humanId}=stage4Combat(0xfa101,[bird,dragon,cook],[stage4Wall()],undefined,S15_V164_ROSTER_VERSION);
    assert.equal(rows.filter(r=>r.targetId===dragon.instanceId&&r.origin==="combat-wide-attack-threshold").length,1);
    const grants=battle.events.filter(e=>e.actorInstanceId===cook.instanceId&&e.type==="cardGain");
    assert.equal(grants.length,golden?2:1);
    assert.ok(grants.every(e=>e.targetPlayerId===humanId&&e.cardGainResult==="added"&&e.minion?.definitionId===COOKFIRE_REWARD_ID));
    const owner=humanPlayer(state),persisted=owner.board.find(c=>c.instanceId===cook.instanceId)!;
    assert.equal(persisted.effectCounters![COOKFIRE_KEYWORD_GAINS_COUNTER],8);
    assert.equal(persisted.effectCounters!.missionCompleted,1);
    assert.match(persisted.description,/使命已完成/);
    assert.equal(owner.hand.filter(c=>c.definitionId===COOKFIRE_REWARD_ID).length,golden?2:1);
    assert.equal(battle.events.filter(e=>e.actorInstanceId===cook.instanceId&&e.type==="trigger"&&e.message.includes("使命进度8/8")).length,1);
  }
});
test("v164 Cookfire actual combat partial gain persists, overflow completes without deferred reward, enemy/ghost isolation",async()=>{
  const {S15_V164_ROSTER_VERSION,S15_CRAFTY_COOKFIRE_ID,COOKFIRE_REWARD_ID,COOKFIRE_KEYWORD_GAINS_COUNTER}=await import("../lib/game/s15-rotation-v164.ts");
  for(const start of [5,7]){
    const cook=definitionMinion(S15_CRAFTY_COOKFIRE_ID,"combat-cook-2",{health:200,effectCounters:{[COOKFIRE_KEYWORD_GAINS_COUNTER]:start}});
    const enemyCook=definitionMinion(S15_CRAFTY_COOKFIRE_ID,"enemy-cook",{health:200,effectCounters:{[COOKFIRE_KEYWORD_GAINS_COUNTER]:7}});
    const bird=definitionMinion("s15-BG26_805","combat-cook-bird-2",{health:100});
    const dragon=stage4Survivor("combat-cook-dragon-2",5);
    const {battle,state,enemyId}=stage4Combat(0xfa101,[bird,dragon,cook],[stage4Wall(),enemyCook],(s,p)=>{
      if(start===7)for(let i=0;i<10;i++)p.hand.push(definitionMinion("BG35_801","overflow-"+i,{golden:true}));
    },S15_V164_ROSTER_VERSION);
    const owner=humanPlayer(state),saved=owner.board.find(c=>c.instanceId===cook.instanceId)!;
    assert.equal(saved.effectCounters![COOKFIRE_KEYWORD_GAINS_COUNTER],start+1);
    assert.equal(saved.effectCounters!.missionCompleted??0,start===7?1:0);
    assert.equal(owner.hand.filter(c=>c.definitionId===COOKFIRE_REWARD_ID).length,0);
    assert.equal(battle.events.filter(e=>e.actorInstanceId===cook.instanceId&&e.type==="cardGain"&&e.cardGainResult==="handFull").length,start===7?1:0);
    assert.equal(state.players.find(p=>p.id===enemyId)!.board.find(c=>c.instanceId===enemyCook.instanceId)?.effectCounters![COOKFIRE_KEYWORD_GAINS_COUNTER],7);
  }
  const ghostCook=definitionMinion(S15_CRAFTY_COOKFIRE_ID,"ghost-cook",{health:200,effectCounters:{[COOKFIRE_KEYWORD_GAINS_COUNTER]:7}});
  const ghostBird=definitionMinion("s15-BG26_805","ghost-cook-bird",{health:100});
  const ghostDragon=stage4Survivor("ghost-cook-dragon",5);
  const {state}=stage4Combat(0xfa101,[stage4Wall("human-wall")],[stage4Wall("enemy-wall")],(s)=>{
    const ghost=s.players[3],p=s.players[2];
    ghost.alive=false;ghost.health=0;ghost.eliminatedRound=7;ghost.board=[ghostBird,ghostDragon,ghostCook];ghost.hand=[];ghost.ghostHand=[];
    p.alive=true;p.health=40;p.gold=0;p.shop=[];p.hand=[];p.spellShop=null;p.additionalSpellShop=[];p.board=[stage4Wall("third-wall")];
  },S15_V164_ROSTER_VERSION);
  const ghost=state.players[3],battle=state.lastRoundBattles.find(b=>b.isGhost&&b.playerBId===ghost.id)!;
  assert.ok(battle);
  assert.equal(battle.events.filter(e=>e.actorInstanceId===ghostCook.instanceId&&e.type==="trigger"&&e.message.includes("使命进度8/8")).length,1);
  assert.equal(battle.events.filter(e=>e.actorInstanceId===ghostCook.instanceId&&e.type==="cardGain").length,0);
  assert.equal(ghost.board.find(c=>c.instanceId===ghostCook.instanceId)?.effectCounters![COOKFIRE_KEYWORD_GAINS_COUNTER],7);
  assert.equal(ghost.hand.length,0);
});

test("v166 Geopriestess combat actual individual gems, excludes watcher, owner isolation and Tarecgosa retention",async()=>{
  const {S15_V166_ROSTER_VERSION,S15_VOIDTOUCHED_GEOPRIESTESS_ID}=await import("../lib/game/s15-rotation-v166.ts");
  for(const golden of [false,true]){
    const priest=(golden?goldenMinion:definitionMinion)(S15_VOIDTOUCHED_GEOPRIESTESS_ID,"native-priest",{health:200});
    const target=stage4Survivor("native-priest-target",4,{tribes:["dragon","murloc"]});
    const aura=definitionMinion("murloc-warleader","native-priest-aura",{health:100});
    const tari=definitionMinion("BG21_015","native-priest-tari",{health:100});
    const enemy=definitionMinion(S15_VOIDTOUCHED_GEOPRIESTESS_ID,"enemy-priest",{health:100});
    const {battle,state,rows,humanId,enemyId}=stage4Combat(0xfa104,[aura,target,tari,priest],[stage4Wall(),enemy],(_s,p)=>{p.bloodGemAttack=2;p.bloodGemHealth=3;},S15_V166_ROSTER_VERSION);
    assert.equal(rows.filter(r=>r.origin==="combat-initial-aura-threshold"&&r.targetId===target.instanceId).length,1);
    const gems=battle.events.filter(e=>e.actorInstanceId===priest.instanceId&&e.type==="buff"&&e.message.includes("使用了一张鲜血宝石"));
    const n=golden?4:2;
    assert.equal(gems.length,3*n);assert.ok(gems.every(e=>e.actorPlayerId===humanId&&e.targetPlayerId===humanId&&e.targetInstanceId!==priest.instanceId&&e.attackDelta===2&&e.healthDelta===3));
    for(const c of [aura,target,tari]){
      const applied=gems.filter(e=>e.targetInstanceId===c.instanceId);assert.equal(applied.length,n);assert.equal(applied.at(-1)?.minion?.bloodGemAttack,c.bloodGemAttack+2*n);
    }
    const retained=state.players.find(p=>p.id===humanId)!.board.find(c=>c.instanceId===tari.instanceId)!;
    assert.deepEqual([retained.attack-tari.attack,retained.health-tari.health,retained.bloodGemAttack-tari.bloodGemAttack,retained.bloodGemHealth-tari.bloodGemHealth],[2*n,3*n,2*n,3*n]);
    const after=state.players.find(p=>p.id===humanId)!.board.find(c=>c.instanceId===priest.instanceId)!;
    assert.deepEqual([after.attack,after.health],[priest.attack,priest.health]);
    assert.ok(!battle.events.some(e=>e.actorPlayerId===enemyId&&e.actorInstanceId===enemy.instanceId&&e.message.includes("使用了一张鲜血宝石")));
  }
});
