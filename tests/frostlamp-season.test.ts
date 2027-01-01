import {S15_V234_ROSTER_VERSION} from "../lib/game/s15-rotation-v234.ts";
import {advanceHeadlessGameWithV193SpellRetirementDiagnostics,type AiV193SpellRetirementReceipt} from "../lib/game/engine.ts";
import {S15_V193_ROSTER_VERSION,S15_V193_RETIRED_TAVERN_SPELL_IDS,isV193RetiredTavernSpell} from "../lib/game/s15-rotation-v193.ts";
import {S15_V192_ROSTER_VERSION,S15_V192_RETIRED_MINION_IDS,isV192RetiredMinion} from "../lib/game/s15-rotation-v192.ts";
import {S15_V191_ROSTER_VERSION,S15_V191_RETIRED_MINION_IDS,isV191RetiredMinion} from "../lib/game/s15-rotation-v191.ts";
import {advanceHeadlessGameWithForestBountyChoiceObservation,type AiForestBountyChoiceObservation} from "../lib/game/engine.ts";
import {advanceHeadlessGameWithTumultuousDiagnostics,gameTransitionWithTumultuousDiagnostics,type AiTumultuousReceipt} from "../lib/game/engine.ts";
import {S15_V190_ROSTER_VERSION,S15_TUMULTUOUS_GROWTH_ID} from "../lib/game/s15-rotation-v190.ts";
import {advanceHeadlessGameWithForestBountyDiagnostics} from "../lib/game/engine.ts";
import {S15_V189_ROSTER_VERSION,S15_FOREST_BOUNTY_ID,FOREST_BOUNTY_ALL,forestBountyTargetOption} from "../lib/game/s15-rotation-v189.ts";
import {S15_V188_ROSTER_VERSION} from "../lib/game/s15-rotation-v188.ts";
import {S15_V187_ROSTER_VERSION,S15_V187_RETIRED_MINION_IDS,isV187RetiredMinion} from "../lib/game/s15-rotation-v187.ts";
import {S15_V186_ROSTER_VERSION,S15_V186_RETIRED_MINION_IDS,isV186RetiredMinion} from "../lib/game/s15-rotation-v186.ts";
import {S15_V185_ROSTER_VERSION} from "../lib/game/s15-rotation-v185.ts";
import {S15_V181_ROSTER_VERSION,S15_V181_RETIRED_MINION_IDS,isV181RetiredMinion,S15_V181_RETIRED_TRINKET_CARD_ID,isV181TrinketAvailable} from "../lib/game/s15-rotation-v181.ts";
import {S15_V180_ROSTER_VERSION,S15_V180_GEM_CONFISCATION_ID,S15_V180_GEM_CONFISCATION_OLD_ID} from "../lib/game/s15-rotation-v180.ts";
import {S15_SCARLET_SURVIVOR_ID} from "../lib/game/s15-rotation-v177.ts";
import {S15_V179_ROSTER_VERSION,S15_V179_EASTERLY_WINDS_ID,S15_V179_EASTERLY_WINDS_OLD_ID,S15_V179_WAVE_OF_GOLD_ID,S15_V179_WAVE_OF_GOLD_OLD_ID} from "../lib/game/s15-rotation-v179.ts";
import {tavernSpellIdForRoster} from "../lib/game/tavern-spells.ts";
import {S15_V177_ROSTER_VERSION} from "../lib/game/s15-rotation-v177.ts";
import {S15_V178_ROSTER_VERSION,S15_V178_RETIRED_MINION_IDS,isV178RetiredMinion} from "../lib/game/s15-rotation-v178.ts";
import {aiCompositionValue} from "../lib/game/ai-composition.ts";
import {FROSTLAMP_V174_GUIDE_ID,FROSTLAMP_V174_NAVIGATOR_ID,isFrostlampTypeless,frostlampNeutralQuadraticGain} from "../lib/game/frostlamp-season.ts";
import {S15_V174_ROSTER_VERSION} from "../lib/game/s15-rotation-v174.ts";
import {S15_V173_ROSTER_VERSION,S15_V173_RETIRED_MINION_IDS,isV173RetiredMinion} from "../lib/game/s15-rotation-v173.ts";
import {S15_V172_ROSTER_VERSION,S15_V172_RETIRED_MINION_IDS,isV172RetiredMinion} from "../lib/game/s15-rotation-v172.ts";
import {S15_V171_ROSTER_VERSION,S15_V171_RETIRED_MINION_IDS,isV171RetiredMinion} from "../lib/game/s15-rotation-v171.ts";
import {S15_V170_ROSTER_VERSION,S15_V170_RETIRED_MINION_IDS,isV170RetiredMinion} from "../lib/game/s15-rotation-v170.ts";
import {S15_V169_ROSTER_VERSION,S15_KODO_ID} from "../lib/game/s15-rotation-v169.ts";
import {S15_V168_ROSTER_VERSION,S15_CHAMPION_ID,S15_RAVAGER_ID} from "../lib/game/s15-rotation-v168.ts";
import {S15_V167_ROSTER_VERSION} from "../lib/game/s15-rotation-v167.ts";
import {S15_V166_ROSTER_VERSION,S15_VOIDTOUCHED_GEOPRIESTESS_ID} from "../lib/game/s15-rotation-v166.ts";
import {S15_V165_ROSTER_VERSION,S15_GENERATED_SURPRISE_ID} from "../lib/game/s15-rotation-v165.ts";
import {S15_V164_ROSTER_VERSION,S15_CRAFTY_COOKFIRE_ID,COOKFIRE_KEYWORD_GAINS_COUNTER,COOKFIRE_REWARD_ID} from "../lib/game/s15-rotation-v164.ts";
import {S15_V163_ROSTER_VERSION,S15_DESERT_DUELIST_ID} from "../lib/game/s15-rotation-v163.ts";
import {S15_V162_ROSTER_VERSION,S15_DRIFTAWAY_DJINNI_ID} from "../lib/game/s15-rotation-v162.ts";
import {S15_V161_ROSTER_VERSION,S15_WINNERS_BREAD_ID} from "../lib/game/s15-rotation-v161.ts";
import {pendingWinnersBread,WINNERS_BREAD_ATTACK_COUNTER,WINNERS_BREAD_HEALTH_COUNTER,WINNERS_BREAD_ROUND_COUNTER} from "../lib/game/winners-bread.ts";
import {minionDetailRules as breadDetailRules} from "../lib/game/minion-presentation.ts";
import {getLegalTavernSpellTargetIds as breadLegalTargets} from "../lib/game/engine.ts";
import {S15_V160_ROSTER_VERSION,S15_V160_RETIRED_MINION_IDS} from "../lib/game/s15-rotation-v160.ts";
import {advanceHeadlessGameWithCoinDiscardDiagnostics,type AiCoinDiscardSeatRound} from "../lib/game/engine.ts";
import {S15_CORRUPTED_COIN_ID,S15_V159_ROSTER_VERSION} from "../lib/game/s15-rotation-v159.ts";
import {S15_V158_ROSTER_VERSION,S15_MANGLED_BANDIT_ID} from "../lib/game/s15-rotation-v158.ts";
import {S15_V157_ROSTER_VERSION,S15_SQUIRKY_ID,squirkyCanImproveSpell} from "../lib/game/s15-rotation-v157.ts";
import {S15_V156_ROSTER_VERSION,S15_PAIN_PROMOTER_ID} from "../lib/game/s15-rotation-v156.ts";
import {S15_V155_ROSTER_VERSION} from "../lib/game/s15-rotation-v155.ts";
import {S15_V154_ROSTER_VERSION,S15_DREAM_INQUISITOR_ID} from "../lib/game/s15-rotation-v154.ts";
import { S15_V153_ROSTER_VERSION } from "../lib/game/s15-rotation-v153.ts";
import { S15_V152_ROSTER_VERSION, S15_PATRON_GATHERER_ID } from "../lib/game/s15-rotation-v152.ts";
import { S15_V151_ROSTER_VERSION, S15_V151_RETIRED_MINION_IDS } from "../lib/game/s15-rotation-v151.ts";
import { S15_V150_ROSTER_VERSION, S15_BUTCHERING_ID, S15_BLOOD_GEM_BARRAGE_ID } from "../lib/game/s15-rotation-v150.ts";
import { S15_V149_ROSTER_VERSION, S15_V149_RETIRED_TAVERN_SPELL_IDS } from "../lib/game/s15-rotation-v149.ts";
import { S15_V148_ROSTER_VERSION, S15_PROTOTYPE_BUILDER_ID } from "../lib/game/s15-rotation-v148.ts";
import { S15_V147_ROSTER_VERSION, S15_REEF_EXPLORER_ID } from "../lib/game/s15-rotation-v147.ts";
import {S15_V146_ROSTER_VERSION,S15_MAW_CASTER_ID} from "../lib/game/s15-rotation-v146.ts";
import {S15_V145_ROSTER_VERSION,S15_DECOY_CONJURER_ID} from "../lib/game/s15-rotation-v145.ts";
import {S15_V144_ROSTER_VERSION} from "../lib/game/s15-rotation-v144.ts";
import {advanceHeadlessGameWithBonusKeywordGainDiagnostics,gameTransitionWithBonusKeywordGainDiagnostics} from "../lib/game/engine.ts";
import {S15_V143_ROSTER_VERSION,S15_UNBOUND_TEMPEST_ID} from "../lib/game/s15-rotation-v143.ts";
import {S15_V142_ROSTER_VERSION,S15_GRAVEYARD_SKULKER_ID} from "../lib/game/s15-rotation-v142.ts";
import {S15_V141_ROSTER_VERSION,S15_SCARETAKER_ID} from "../lib/game/s15-rotation-v141.ts";
import {S15_V140_ROSTER_VERSION,S15_THUNDERING_ABOMINATION_ID} from "../lib/game/s15-rotation-v140.ts";
import {S15_V139_ROSTER_VERSION,S15_OSSIFIER_ID,OSSIFIER_CASTS_COUNTER} from "../lib/game/s15-rotation-v139.ts";
import {advanceHeadlessGameWithEndTurnSourceDiagnostics} from "../lib/game/engine.ts";
import {S15_V138_ROSTER_VERSION,S15_TEMPLE_KEEPER_ID} from "../lib/game/s15-rotation-v138.ts";
import {S15_V137_ROSTER_VERSION,S15_CROOKED_BANKER_ID} from "../lib/game/s15-rotation-v137.ts";
import {S15_V136_ROSTER_VERSION,S15_REVERBER_DRAKE_ID} from "../lib/game/s15-rotation-v136.ts";
import {S15_V135_ROSTER_VERSION,S15_EFFICIENT_ENGINEER_ID} from "../lib/game/s15-rotation-v135.ts";
import {AiTrainingEnvironment} from "../lib/game/ai-training-environment.ts";
import {S15_V134_ROSTER_VERSION,S15_SCALED_SOVEREIGN_ID,S15_ACTIVATION_USED_ROUND_COUNTER} from "../lib/game/s15-rotation-v134.ts";
import {getMinionActivationQuote} from "../lib/game/engine.ts";
import { ACTIVE_TRINKET_DEFINITIONS } from "../lib/game/engine.ts";
import { S15_V133_ROSTER_VERSION,S15_TIMELESS_MOUNT_ID,S15_ECHOING_ROAR_ID,S15_DRAGONSTORM_ID } from "../lib/game/s15-rotation-v133.ts";
import { recurringGrowthStats, RECURRING_GROWTH_ATTACK_COUNTER, RECURRING_GROWTH_HEALTH_COUNTER } from "../lib/game/recurring-growth.ts";
import { S15_V132_ROSTER_VERSION,S15_AUREATE_LAUREATE_ID } from "../lib/game/s15-rotation-v132.ts";
import { S15_V131_ROSTER_VERSION, S15_BLOODFIN_SCHOLAR_ID } from "../lib/game/s15-rotation-v131.ts";
import { S15_V130_ROSTER_VERSION, S15_FUTUREFIN_ID } from "../lib/game/s15-rotation-v130.ts";
import { S15_V129_ROSTER_VERSION, S15_GREYMIST_ID, GREYMIST_DAMAGE_COUNTER, S15_BIG_BRANN_PLAY_ID } from "../lib/game/s15-rotation-v129.ts";
import {advanceHeadlessGameWithRecruitFlowDiagnostics,type AiGoldenTouchObservation,type AiGoldenTouchTimingObservation,type AiFuturefinGrant,type AiBloodfinCopy} from "../lib/game/engine.ts";
import {S15_V128_ROSTER_VERSION,S15_TREASURE_PARROT_ID,PARROT_DAMAGE_COUNTER} from "../lib/game/s15-rotation-v128.ts";
import {S15_V127_ROSTER_VERSION,S15_LOTI_ID,LOTI_DAMAGE_COUNTER} from "../lib/game/s15-rotation-v127.ts";
import {S15_V126_ROSTER_VERSION,S15_RUTHLESS_PURSUER_ID} from "../lib/game/s15-rotation-v126.ts";
import {S15_V125_ROSTER_VERSION,S15_BOT_LAUNCHER_ID,BOT_LAUNCHER_SHIELD_LOSSES_COUNTER} from "../lib/game/s15-rotation-v125.ts";
import {S15_V124_ROSTER_VERSION,S15_THORN_WITCH_ID,THORN_WITCH_SPELLS_COUNTER} from "../lib/game/s15-rotation-v124.ts";
import {S15_V123_ROSTER_VERSION,S15_IMPERIAL_ID,IMPERIAL_ATTACKS_COUNTER} from "../lib/game/s15-rotation-v123.ts";
import {S15_V122_ROSTER_VERSION,S15_CRYPT_CRAWLER_ID,CRAWLER_DEATHS_COUNTER} from "../lib/game/s15-rotation-v122.ts";
import {S15_V121_ROSTER_VERSION,S15_AIR_BALLER_ID} from "../lib/game/s15-rotation-v121.ts";
import { S15_V120_ROSTER_VERSION, S15_OBSESSIVE_ARTISAN_ID, ARTISAN_PURCHASES_COUNTER } from "../lib/game/s15-rotation-v120.ts";
import { S15_V119_ROSTER_VERSION, S15_SANGUINE_CHAMPION_ID } from "../lib/game/s15-rotation-v119.ts";
import { tierSevenDefinitionsForRosterVersion } from "../lib/game/content.ts";
import { S15_V118_ROSTER_VERSION, S15_GHASTCOILER_ID } from "../lib/game/s15-rotation-v118.ts";
import { S15_V117_ROSTER_VERSION, S15_BRUTAL_BRISTLETHORN_ID } from "../lib/game/s15-rotation-v117.ts";
import {S15_V116_ROSTER_VERSION,S15_V115_ROSTER_VERSION,S15_V114_ROSTER_VERSION,S15_V113_ROSTER_VERSION,S15_V112_ROSTER_VERSION,S15_V111_ROSTER_VERSION,S15_V110_ROSTER_VERSION,S15_V109_ROSTER_VERSION,S15_V108_ROSTER_VERSION,S15_V107_ROSTER_VERSION,S15_V106_ROSTER_VERSION,S15_V105_ROSTER_VERSION,S15_V104_ROSTER_VERSION,S15_V103_ROSTER_VERSION,S15_V102_ROSTER_VERSION,S15_V101_ROSTER_VERSION,S15_V100_ROSTER_VERSION,S15_V99_ROSTER_VERSION,S15_V98_ROSTER_VERSION,S15_V97_ROSTER_VERSION,S15_V96_ROSTER_VERSION,S15_V95_ROSTER_VERSION,S15_V94_ROSTER_VERSION,S15_V93_ROSTER_VERSION,S15_V92_ROSTER_VERSION,S15_V91_ROSTER_VERSION,S15_V90_ROSTER_VERSION,S15_V81_ROSTER_VERSION, S15_V82_ROSTER_VERSION, S15_V83_ROSTER_VERSION, S15_V84_ROSTER_VERSION, S15_V85_ROSTER_VERSION, S15_V86_ROSTER_VERSION, S15_V87_ROSTER_VERSION, S15_V88_ROSTER_VERSION, S15_V89_ROSTER_VERSION, type PlayableRosterVersion} from "../lib/game/content.ts";
import { TRINKET_DEFINITIONS, getTrinketDefinition } from "../lib/game/lobby-systems.ts";
import { isS15MigrationCandidateAvailable, S15_SERVICE_AVAILABILITY } from "../lib/game/s15-availability.ts";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { CURRENT_ROSTER_VERSION, LIVE_ROSTER_VERSION, S15_V53_ROSTER_VERSION, S15_V54_ROSTER_VERSION, S15_V55_ROSTER_VERSION, S15_V56_ROSTER_VERSION, S15_V57_ROSTER_VERSION, S15_V58_ROSTER_VERSION, S15_V59_ROSTER_VERSION, S15_V60_ROSTER_VERSION, S15_V61_ROSTER_VERSION, S15_V62_ROSTER_VERSION, S15_V63_ROSTER_VERSION, S15_V64_ROSTER_VERSION, S15_V65_ROSTER_VERSION, S15_V66_ROSTER_VERSION, S15_V67_ROSTER_VERSION, S15_V68_ROSTER_VERSION, S15_V69_ROSTER_VERSION, S15_V70_ROSTER_VERSION, S15_V71_ROSTER_VERSION, S15_V72_ROSTER_VERSION, S15_V73_ROSTER_VERSION, S15_V74_ROSTER_VERSION, S15_V75_ROSTER_VERSION, S15_V76_ROSTER_VERSION, S15_V77_ROSTER_VERSION, S15_V78_ROSTER_VERSION, S15_V79_ROSTER_VERSION, S15_V80_ROSTER_VERSION, rosterRotationEligibility, getMinionDefinition, minionDefinitionsForSeason } from "../lib/game/content.ts";
import { createAiTrainingObservation } from "../lib/game/ai-training.ts";
import { advanceHeadlessGame,advanceHeadlessGameWithCombatGeneratedDiagnostics,type AiCombatGeneratedGrant,type AiCombatGeneratedSettlement,gameTransition,advanceHeadlessGameWithMissionEconomyDiagnostics,type AiMissionEconomyRow,createGame, createLobbyGame, gameReducer, getMinionPurchaseCost, getMinionPurchaseQuote, getTavernRefreshQuote, getTavernSpellPurchaseQuote,planAiBoardOrder } from "../lib/game/engine.ts";
import {
  FROSTLAMP_MINION_DEFINITIONS,
  FROSTLAMP_KINDLING_SPELL_ID,
  FROSTLAMP_SEASON_ID,
  FROSTLAMP_V1_SEASON_ID,
} from "../lib/game/frostlamp-season.ts";
import { getTavernSpellDefinition, tavernSpellDefinitionsForSeason, tavernSpellIsAvailable, tavernSpellGrantsStats } from "../lib/game/tavern-spells.ts";
import { S15_SANCTIFY_ID, S15_EYES_OF_EARTH_MOTHER_ID } from "../lib/game/s15-rotation-v61.ts";
import { S15_PERFECT_VISION_ID, S15_NATURAL_BLESSING_ID } from "../lib/game/s15-rotation-v62.ts";
import { S15_AUTOMATON_ID, S15_AUTO_ASSEMBLER_ID } from "../lib/game/s15-rotation-v63.ts";
import { S15_PEGGY_ID, S15_PAINTER_ID } from "../lib/game/s15-rotation-v64.ts";
import { S15_KALECGOS_ID, S15_WEAVER_ID } from "../lib/game/s15-rotation-v65.ts";
import { S15_WAVELING_ID, S15_DJINN_ID } from "../lib/game/s15-rotation-v66.ts";
import { S15_VOID_PUP_TRAINER_ID, S15_PLAGUERUNNER_ID } from "../lib/game/s15-rotation-v67.ts";
import { S15_TOMB_RAIDER_ID, S15_GOLDRINN_ID } from "../lib/game/s15-rotation-v73.ts";
import { S15_REWINDER_ID, S15_FORAGER_ID } from "../lib/game/s15-rotation-v72.ts";
import { S15_SYLVAR_ID, S15_BOTANIST_ID } from "../lib/game/s15-rotation-v71.ts";
import { S15_SHAMAN_ID, S15_REFINER_ID } from "../lib/game/s15-rotation-v70.ts";
import { S15_COURIER_ID, S15_ROGERS_ID } from "../lib/game/s15-rotation-v69.ts";
import { S15_LEVIATHAN_ID, S15_EVOKER_ID } from "../lib/game/s15-rotation-v68.ts";
import { normalizePersistedGameState } from "../lib/game/save.ts";
import { recruitGoldCapacity } from "../lib/game/gold.ts";
import type { GameState, SpellcraftSpellInstance,BoardMinionInstance } from "../lib/game/types.ts";
import { summarizeMissionEconomy,type MissionGameRecord } from "../scripts/diagnose-ai-mission-economy.ts";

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
    const live = createGame(0x5130d, undefined, season, S15_V53_ROSTER_VERSION);
    assert.equal(old.contentVersion, CURRENT_ROSTER_VERSION);
    assert.equal(live.contentVersion, S15_V53_ROSTER_VERSION);
    assert.deepEqual(live.activeTribes, old.activeTribes);
    assert.deepEqual(Object.keys(old.pool).filter((id) => !Object.hasOwn(live.pool, id)), [OLD_TECH]);
    assert.deepEqual(Object.keys(live.pool).filter((id) => !Object.hasOwn(old.pool, id)), [S15_DOG, S15_TECH]);
    assert.ok(live.pool[S15_TECH] > 0);
    assert.equal(live.pool[S15_DOG] > 0, live.activeTribes.includes("demon"));
    assert.equal(minionDefinitionsForSeason(season, S15_V53_ROSTER_VERSION).filter((d) => d.cardId === OLD_TECH).length, 1);
    assert.equal(minionDefinitionsForSeason(season, S15_V53_ROSTER_VERSION).find((d) => d.cardId === OLD_TECH)?.id, S15_TECH);
    assert.deepEqual(getMinionDefinition(OLD_TECH).rally, [{ kind: "removeTargetKeywords", keywords: ["reborn", "taunt"] }]);
    assert.deepEqual(restoreSave(old).pool, old.pool);
    assert.deepEqual(restoreSave(live).pool, live.pool);
    const invalid = structuredClone(live);
    invalid.pool[OLD_TECH] = 1;
    assert.equal(normalizePersistedGameState(invalid), null);
  }
});

test("v53 shop, triple and Discover yield actual new cards and preserve them on save/reload", () => {
  let state = createGame(0x5130d, undefined, FROSTLAMP_SEASON_ID, S15_V53_ROSTER_VERSION);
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
  assert.equal(restored.contentVersion, S15_V53_ROSTER_VERSION);
  // The existing normalizer removes empty learnedDeathrattles arrays.
  const identity = (game: GameState) => game.players[0].board.map(({ instanceId, definitionId, cardId, golden, attack, health, resilient, divineShield, windfury, poolCopies }) =>
    ({ instanceId, definitionId, cardId, golden, attack, health, resilient, divineShield, windfury, poolCopies }));
  assert.deepEqual(identity(restored), identity(state));
  assert.deepEqual(restoreSave(restored), restored);
  assert.equal(createAiTrainingObservation(restored, 0).own.board[0].resilient, true);
  assert.equal(createAiTrainingObservation(restored, 0).public.contentVersion, S15_V53_ROSTER_VERSION);
  assert.equal(createAiTrainingObservation(restored, 0).schemaVersion, 6);
  state = gameReducer(restored, { type: "SELL_MINION", boardIndex: 0 });
  assert.equal(state.pool[S15_DOG], 3);
});

test("v53 new recruit offers never contain the superseded print", () => {
  let state = createGame(0x5130e, undefined, FROSTLAMP_SEASON_ID, S15_V53_ROSTER_VERSION);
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


const V54_BATCH = [
  ["BG31_815", 1, 3, 3, "BG31_815_G"],
  ["BG29_300", 2, 2, 6, "BG29_300_G"],
  ["BG28_595", 5, 8, 8, "BG28_595_G"],
  ["BG_BOT_911", 2, 2, 4, "TB_BaconUps_099"],
  ["BG_DEEP_015", 3, 3, 1, "BG_DEEP_015_G"],
  ["BG34_175", 5, 5, 5, "BG34_175_G"],
  ["BG32_821", 6, 8, 7, "BG32_821_G"],
] as const;

function eligibleRotationState(id: string, version: PlayableRosterVersion = LIVE_ROSTER_VERSION): GameState {
  for (let seed = 0x54a00; seed < 0x54b00; seed += 1) {
    const state = createGame(seed, undefined, FROSTLAMP_SEASON_ID, version);
    if (state.pool[id] > 0) return state;
  }
  throw new Error(`No eligible fixture for ${id}`);
}

function refreshOnly(state: GameState, id: string, copies: number, tier: number): GameState {
  const human = state.players[0];
  human.shop = [];
  human.gold = 30;
  human.tavernTier = tier as typeof human.tavernTier;
  for (const key of Object.keys(state.pool)) state.pool[key] = 0;
  state.pool[id] = copies;
  return gameReducer(state, { type: "REFRESH_SHOP" });
}

function buyCopies(state: GameState, id: string, copies = 1): GameState {
  state = refreshOnly(state, id, copies, 6);
  assert.ok(state.players[0].shop.every((card) => card.definitionId === id));
  assert.equal(state.players[0].shop.length, copies);
  for (let i = 0; i < copies; i += 1) state = gameReducer(state, { type: "BUY_MINION", shopIndex: 0 });
  return state;
}

test("v54 replaces seven stat/tier prints while the exact v53 and v52 rosters stay eligible for restoration", () => {
  assert.equal(LIVE_ROSTER_VERSION, S15_V234_ROSTER_VERSION);
  const replaced = V54_BATCH.map(([id]) => id);
  const activated = replaced.map((id) => `s15-${id}`);
  for (const season of [undefined, FROSTLAMP_V1_SEASON_ID, FROSTLAMP_SEASON_ID]) {
    const v53 = createGame(0x541, undefined, season, S15_V53_ROSTER_VERSION);
    const v54 = createGame(0x541, undefined, season, S15_V54_ROSTER_VERSION);
    assert.deepEqual(Object.keys(v53.pool).filter((id) => !Object.hasOwn(v54.pool, id)).sort(), [...replaced].sort());
    assert.deepEqual(Object.keys(v54.pool).filter((id) => !Object.hasOwn(v53.pool, id)).sort(), [...activated].sort());
    assert.deepEqual(restoreSave(v53).pool, v53.pool);
    assert.deepEqual(restoreSave(v54).pool, v54.pool);
    const invalidV53 = structuredClone(v53);
    invalidV53.pool[activated[0]] = 1;
    assert.equal(normalizePersistedGameState(invalidV53), null);
    const invalidV54 = structuredClone(v54);
    invalidV54.pool[replaced[0]] = 1;
    assert.equal(normalizePersistedGameState(invalidV54), null);
    const absentV54 = structuredClone(v54);
    delete absentV54.pool[activated[0]];
    assert.equal(normalizePersistedGameState(absentV54), null);
    assert.deepEqual(rosterRotationEligibility(S15_V53_ROSTER_VERSION).required, [S15_DOG,S15_TECH]);
  }
  for (const [id,tier,attack,health,goldenId] of V54_BATCH) {
    const versioned = `s15-${id}`;
    const old = getMinionDefinition(id), next = getMinionDefinition(versioned);
    assert.deepEqual([next.cardId,next.goldenCardId,next.tier,next.attack,next.health,next.collectible], [old.cardId,goldenId,tier,attack,health,true]);
    // After removing print metadata, the implemented runtime effect is exactly the old tested definition.
    const effectOnly = ({ id, tier, attack, health, goldenCardId, goldenDescription, ...rest }: typeof old) => {
      void id; void tier; void attack; void health; void goldenCardId; void goldenDescription;
      return rest;
    };
    assert.deepEqual(effectOnly(next), effectOnly(old));
    assert.equal(minionDefinitionsForSeason(FROSTLAMP_SEASON_ID, S15_V54_ROSTER_VERSION).filter((card) => card.cardId === old.cardId).length, 1);
    assert.equal(minionDefinitionsForSeason(FROSTLAMP_SEASON_ID, S15_V53_ROSTER_VERSION).find((card) => card.cardId === old.cardId)?.id, id);
  }
});

test("all v54 prints recruit at verified tiers and triple into verified golden attributes and CardIDs", () => {
  for (const [id,tier,attack,health,goldenId] of V54_BATCH) {
    const versioned = `s15-${id}`;
    let state = eligibleRotationState(versioned);
    if (tier > 1) {
      state = refreshOnly(state, versioned, 3, tier - 1);
      assert.equal(state.players[0].shop.length, 0, versioned);
      assert.equal(state.pool[versioned], 3);
    }
    state = refreshOnly(state, versioned, 3, tier);
    assert.equal(state.players[0].shop.length, 3, versioned);
    assert.ok(state.players[0].shop.every((card) => card.definitionId === versioned && card.tier === tier && card.attack === attack && card.health === health));
    for (let i = 0; i < 3; i += 1) state = gameReducer(state, { type: "BUY_MINION", shopIndex: 0 });
    const golden = state.players[0].hand[0];
    assert.ok(golden?.kind === "minion", versioned);
    assert.deepEqual([golden.definitionId,golden.cardId,golden.golden,golden.tier,golden.attack,golden.health,golden.poolCopies],
      [versioned,goldenId,true,tier,attack*2,health*2,3], versioned);
    const restored = restoreSave(state);
    assert.equal(restored.players[0].hand[0].definitionId, versioned);
    assert.equal(restored.players[0].hand[0].cardId, goldenId);
    assert.equal(restored.contentVersion, LIVE_ROSTER_VERSION);
    assert.ok(!Object.hasOwn(restored.pool, id));
  }
});

test("v54 golden Sand Dune and the two Dragon engines still execute their printed effects", () => {
  let elemental = buyCopies(eligibleRotationState("s15-BG31_815"), "s15-BG31_815", 3);
  elemental = playMinion(elemental, "s15-BG31_815");
  const buff = elemental.players[0].tavernTypeBuffs.find((value) => value.tribes.includes("elemental"));
  assert.ok(buff);
  assert.deepEqual([buff.attack,buff.health], [2,2]);

  let dragons = buyCopies(eligibleRotationState("s15-BG28_595"), "s15-BG28_595", 3);
  dragons = playMinion(dragons, "s15-BG28_595");
  dragons = buyCopies(dragons, "s15-BG32_821", 3);
  dragons = playMinion(dragons, "s15-BG32_821");
  const before = dragons.players[0];
  const spellsBefore = before.hand.filter((card) => card.kind === "tavernSpell").length;
  const after = gameReducer(dragons, { type: "END_TURN" }).players[0];
  assert.equal(after.hand.filter((card) => card.kind === "tavernSpell").length - spellsBefore, 4);
  assert.equal(after.tavernSpellAttackBonus - before.tavernSpellAttackBonus, 2);
  assert.equal(after.tavernSpellHealthBonus - before.tavernSpellHealthBonus, 2);
});

test("v54 new Magnetic prints attach with their real keywords and trigger the updated Lancer", () => {
  let state = buyCopies(eligibleRotationState("s15-BG34_175",S15_V62_ROSTER_VERSION), "s15-BG34_175");
  state = playMinion(state, "s15-BG34_175");
  state = buyCopies(state, "BG32_172");
  state = playMinion(state, "BG32_172");
  const hostId = state.players[0].board.find((card) => card.definitionId === "BG32_172")!.instanceId;
  for (const id of ["s15-BG_BOT_911","s15-BG_DEEP_015"]) {
    state = buyCopies(state, id);
    const card = state.players[0].hand.find((entry) => entry.definitionId === id);
    assert.ok(card?.kind === "minion");
    state = gameReducer(state, { type: "MAGNETIZE_MINION", cardInstanceId: card.instanceId, targetInstanceId: hostId });
  }
  const host = state.players[0].board.find((card) => card.instanceId === hostId);
  const lancer = state.players[0].board.find((card) => card.definitionId === "s15-BG34_175");
  assert.ok(host && lancer);
  assert.deepEqual([host.divineShield,host.taunt,host.reborn], [true,true,true]);
  assert.deepEqual(host.attachments.map((card) => card.definitionId), ["s15-BG_BOT_911","s15-BG_DEEP_015"]);
  assert.deepEqual([lancer.attack,lancer.health], [15,15]);
  assert.deepEqual([host.attack,host.health], [17,17]);
  assert.equal(restoreSave(state).players[0].board[1].attachments.length, 2);
});

test("a real v53 old-print purchase is restored without switching its stats or pool", () => {
  let state = buyCopies(eligibleRotationState("BG29_300", S15_V53_ROSTER_VERSION), "BG29_300");
  state = playMinion(state, "BG29_300");
  state = refreshOnly(state, "BG29_300", 2, 2);
  state = gameReducer(state, {type:"TOGGLE_FREEZE"});
  const old = restoreSave(state);
  assert.equal(old.contentVersion, S15_V53_ROSTER_VERSION);
  assert.deepEqual([old.players[0].board[0].definitionId,old.players[0].board[0].health], ["BG29_300",5]);
  assert.equal(old.players[0].shop[0].definitionId, "BG29_300");
  assert.ok(old.players[0].frozen);
  assert.ok(!Object.hasOwn(old.pool, "s15-BG29_300"));
});

test("v54 Winterfin retains its damage-triggered hand growth", () => {
  let state = buyCopies(eligibleRotationState("s15-BG29_300"), "s15-BG29_300");
  state = playMinion(state, "s15-BG29_300");
  state = buyCopies(state, S15_TECH);
  const human = state.players[0], winterfin = human.board[0];
  const target = human.hand.find((card) => card.definitionId === S15_TECH);
  assert.ok(target?.kind === "minion");
  winterfin.attack = 10;
  winterfin.health = 100;
  const opponent = state.players[1];
  opponent.board = [{ ...winterfin, definitionId: "BG25_013", cardId: "BG25_013",
    instanceId: "one-hit-enemy", attack: 1, health: 1, taunt: false }];
  for (const [index, player] of state.players.entries()) {
    player.gold = 0;
    player.shop = [];
    if (index > 1) { player.alive = false; player.health = 0; player.board = []; }
  }
  const settled = gameReducer(state, {type:"END_TURN"});
  const retained = settled.players[0].hand.find((card) => card.instanceId === target.instanceId);
  assert.ok(retained?.kind === "minion");
  assert.deepEqual([retained.attack-target.attack,retained.health-target.health], [2,1]);
  assert.equal(settled.lastBattle?.events.filter((event) => event.type === "handBuff" &&
    event.actorInstanceId === winterfin.instanceId).length, 1);
});

test("S15 server bans are separate from client flags and old print identities", () => {
  const ordinary = minionDefinitionsForSeason(FROSTLAMP_SEASON_ID, LIVE_ROSTER_VERSION);
  for (const card of ordinary) {
    assert.equal(isS15MigrationCandidateAvailable(card.cardId, "ordinary"), true);
    assert.ok(!S15_SERVICE_AVAILABILITY.bans.some(ban => ban.cardId === card.cardId));
  }
  assert.equal(isS15MigrationCandidateAvailable("BG37_321", "ordinary"), false);
  assert.equal(isS15MigrationCandidateAvailable("BG37_321_G", "ordinary"), false);
  assert.equal(isS15MigrationCandidateAvailable("BG37_Giant_233", "timewarp"), false);
  assert.equal(isS15MigrationCandidateAvailable("BG37_Giant_233_G", "timewarp"), false);
  assert.equal(isS15MigrationCandidateAvailable("BG33_820", "ordinary"), true);
});

const V55_ALLEYCAT = "s15-BG_CFM_315";
const V55_TABBYCAT = "s15-BG_CFM_315t";
const V55_MUKLA = "s15-BG37_325";
const V55_RETIRED = ["BG31_803", "BG31_801"];
function eligibleBeastRotationState(id: string, version: typeof S15_V55_ROSTER_VERSION | typeof S15_V54_ROSTER_VERSION = S15_V55_ROSTER_VERSION): GameState {
  for(let seed=0x55a00;seed<0x55b00;seed++) {
    const state = createGame(seed,undefined,FROSTLAMP_SEASON_ID,version);
    if(state.activeTribes.includes("beast") && state.pool[id]>0) return state;
  }
  throw new Error("beast fixture not found");
}

test("v55 rotates the two verified early Beasts, not the generated token or old save pools", () => {
  for (const season of [undefined, FROSTLAMP_V1_SEASON_ID, FROSTLAMP_SEASON_ID]) {
    const prior = createGame(0x541, undefined, season, S15_V54_ROSTER_VERSION);
    const current = createGame(0x541, undefined, season, S15_V55_ROSTER_VERSION);
    assert.deepEqual(Object.keys(prior.pool).filter(id => !Object.hasOwn(current.pool, id)).sort(), [...V55_RETIRED].sort());
    assert.deepEqual(Object.keys(current.pool).filter(id => !Object.hasOwn(prior.pool, id)).sort(), [V55_ALLEYCAT,V55_MUKLA].sort());
    assert.deepEqual(restoreSave(prior).pool, prior.pool);
    assert.deepEqual(restoreSave(current).pool, current.pool);
    assert.ok(!Object.hasOwn(current.pool, V55_TABBYCAT));
    for (const id of [...V55_RETIRED,V55_TABBYCAT]) {
      const invalid = structuredClone(current);
      invalid.pool[id] = 1;
      assert.equal(normalizePersistedGameState(invalid), null);
    }
    const oldInvalid = structuredClone(prior);
    oldInvalid.pool[V55_ALLEYCAT] = 1;
    assert.equal(normalizePersistedGameState(oldInvalid), null);
  }
});

test("v55 Alleycat summons the exact normal or golden Tabbycat without adding it to the pool", () => {
  for (const n of [1,3]) {
    let state = buyCopies(eligibleBeastRotationState(V55_ALLEYCAT), V55_ALLEYCAT, n);
    const tiger = state.players[0].hand[0];
    assert.ok(tiger.kind === "minion");
    assert.equal(tiger.cardId, n===3 ? "TB_BaconUps_093" : "BG_CFM_315");
    state = playMinion(state, V55_ALLEYCAT);
    const tokens = state.players[0].board.filter(card => card.definitionId === V55_TABBYCAT);
    assert.equal(tokens.length,1);
    assert.deepEqual([tokens[0].attack,tokens[0].health,tokens[0].golden,tokens[0].cardId,tokens[0].poolCopies],
      n===3 ? [2,2,true,"TB_BaconUps_093t",0] : [1,1,false,"BG_CFM_315t",0]);
    assert.ok(!Object.hasOwn(state.pool,V55_TABBYCAT));
    const reloaded = restoreSave(state);
    const identity = (board: typeof state.players[0]["board"]) => board.map(card =>
      [card.instanceId,card.definitionId,card.cardId,card.attack,card.health,card.golden,card.poolCopies]);
    assert.deepEqual(identity(reloaded.players[0].board), identity(state.players[0].board));
    // Earlier saves may still use the old token identity, but not a future print.
    const invalid = eligibleBeastRotationState(V55_RETIRED[0], S15_V54_ROSTER_VERSION);
    invalid.players[0].board.push(structuredClone(tokens[0]));
    assert.equal(normalizePersistedGameState(invalid), null);
  }
});

test("v55 young Mukla only recruits at two stars and produces exact bananas", () => {
  let state = refreshOnly(eligibleBeastRotationState(V55_MUKLA), V55_MUKLA, 3, 1);
  assert.equal(state.players[0].shop.length,0);
  for (const n of [1,3]) {
    state = buyCopies(eligibleBeastRotationState(V55_MUKLA), V55_MUKLA, n);
    const mukla = state.players[0].hand[0];
    assert.ok(mukla.kind === "minion");
    assert.deepEqual([mukla.cardId,mukla.attack,mukla.health,mukla.tier],
      n===3 ? ["BG37_325_G",2,2,2] : ["BG37_325",1,1,2]);
    state = playMinion(state, V55_MUKLA);
    const bananas = state.players[0].hand.filter(card => card.definitionId === "tavern-spell-tavern-dish-banana");
    assert.equal(bananas.length,n===3?4:2);
    const target = state.players[0].board.find(card => card.definitionId === V55_MUKLA)!;
    state = gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:bananas[0].instanceId,targetInstanceId:target.instanceId});
    const buffed = state.players[0].board.find(card => card.definitionId === V55_MUKLA)!;
    assert.deepEqual([buffed.attack,buffed.health],[target.attack+2,target.health+2]);
    assert.equal(restoreSave(state).contentVersion,S15_V55_ROSTER_VERSION);
  }
});

test("v54 retired Beast may still appear on board and frozen shop", () => {
  let state = buyCopies(eligibleBeastRotationState(V55_RETIRED[0],S15_V54_ROSTER_VERSION),V55_RETIRED[0]);
  state = playMinion(state,V55_RETIRED[0]);
  state = refreshOnly(state,V55_RETIRED[1],2,2);
  state = gameReducer(state,{type:"TOGGLE_FREEZE"});
  const restored = restoreSave(state);
  assert.equal(restored.contentVersion,S15_V54_ROSTER_VERSION);
  assert.equal(restored.players[0].board[0].definitionId,V55_RETIRED[0]);
  assert.equal(restored.players[0].shop[0].definitionId,V55_RETIRED[1]);
  assert.equal(restored.players[0].frozen,true);
});

const V56_CREW="s15-BG37_238";
const V56_MONKEY="s15-BG37_326";
const V56_RETIRED=["BG26_135","BG25_806"];

function eligibleV56State(tribes: ("beast"|"pirate")[],version: typeof S15_V56_ROSTER_VERSION | typeof S15_V55_ROSTER_VERSION=S15_V56_ROSTER_VERSION): GameState {
  for(let i=1;i<200;i++){
    const state=createGame(0x560000+i*0x9e3779,undefined,FROSTLAMP_SEASON_ID,version);
    if(tribes.every(tribe=>state.activeTribes.includes(tribe)))return state;
  }
  throw new Error("eligible v56 fixture not found");
}

test("v56 adds the two exact prints and retires only their specified old pool entries",()=>{
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const previous=createGame(0x561,undefined,season,S15_V55_ROSTER_VERSION);
    const current=createGame(0x561,undefined,season,S15_V56_ROSTER_VERSION);
    assert.deepEqual(Object.keys(previous.pool).filter(id=>!Object.hasOwn(current.pool,id)).sort(),[...V56_RETIRED].sort());
    assert.deepEqual(Object.keys(current.pool).filter(id=>!Object.hasOwn(previous.pool,id)).sort(),[V56_CREW,V56_MONKEY].sort());
    assert.deepEqual(restoreSave(previous).pool,previous.pool);
    assert.deepEqual(restoreSave(current).pool,current.pool);
    assert.ok(!Object.hasOwn(current.pool,"s15-BG_CFM_315t"));
    for(const id of V56_RETIRED) {
      const bad=structuredClone(current);bad.pool[id]=1;
      assert.equal(normalizePersistedGameState(bad),null);
    }
  }
});

test("v56 Cheap Crew purchases cost exactly two gold; old prints and generic quote do not change",()=>{
  let state=refreshOnly(eligibleV56State(["pirate"]),V56_CREW,3,1);
  let human=state.players[0];human.gold=1;
  assert.equal(getMinionPurchaseCost(state,human.id),3);
  assert.deepEqual(getMinionPurchaseQuote(state,human.id,0),{currency:"gold",cost:2,affordable:false});
  state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
  assert.equal(state.players[0].hand.length,0);
  human=state.players[0];human.gold=6;
  for(let i=0;i<3;i++)state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
  human=state.players[0];
  assert.equal(human.gold,0);
  const golden=human.hand[0];assert.ok(golden.kind==="minion");
  assert.deepEqual([golden.cardId,golden.attack,golden.health,golden.taunt,golden.golden],["BG37_238_G",4,4,true,true]);
  // Golden offers from existing card mechanics keep exactly the same printed price.
  human.shop=[{...structuredClone(golden),instanceId:"golden-cheap-offer"}];human.hand=[];human.gold=2;
  assert.deepEqual(getMinionPurchaseQuote(state,human.id,0),{currency:"gold",cost:2,affordable:true});
  state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
  assert.equal(state.players[0].gold,0);
  const previous=refreshOnly(eligibleV56State(["pirate"],S15_V55_ROSTER_VERSION),V56_RETIRED[0],3,1);
  assert.equal(getMinionPurchaseCost(previous,previous.players[0].id,0),3);
});

test("v56 cheap crew preserves free, one-gold and health-priced purchase rules",()=>{
  let state=refreshOnly(eligibleV56State(["pirate"]),V56_CREW,3,1);
  state.lobbySystemsEnabled=true;state.systemEventId="system-event-titan-grip";
  let human=state.players[0];human.heroPowerId=null;human.gold=0;
  assert.deepEqual(getMinionPurchaseQuote(state,human.id,0),{currency:"gold",cost:0,affordable:true});
  state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});human=state.players[0];
  assert.deepEqual(getMinionPurchaseQuote(state,human.id,0),{currency:"gold",cost:2,affordable:false});
  state=refreshOnly(eligibleV56State(["pirate"]),V56_CREW,1,1);
  state.lobbySystemsEnabled=true;state.systemEventId="system-event-refund-trick";human=state.players[0];human.gold=1;
  assert.deepEqual(getMinionPurchaseQuote(state,human.id,0),{currency:"gold",cost:1,affordable:true});
  state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
  assert.equal(state.players[0].gold,0);
  state=refreshOnly(eligibleV56State(["pirate"]),V56_CREW,3,1);human=state.players[0];
  const eye=TRINKET_DEFINITIONS.find(def=>def.cardId==="BG30_MagicItem_701")!;
  human.trinketIds=[eye.id];human.trinketCounters[eye.id]=3;human.health=2;human.armor=0;human.gold=0;
  assert.deepEqual(getMinionPurchaseQuote(state,human.id,0),{currency:"health",cost:2,affordable:false});
  human.health=3;assert.equal(getMinionPurchaseQuote(state,human.id,0)?.affordable,true);
  state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});human=state.players[0];
  assert.equal(human.health,1);assert.equal(human.gold,0);
  assert.deepEqual(getMinionPurchaseQuote(state,human.id,0),{currency:"gold",cost:2,affordable:false});
});

test("v56 Flying Monkey actually dies in combat and grants normal or golden bananas",()=>{
  for(const n of [1,3]){
    let state=buyCopies(eligibleV56State(["beast"]),V56_MONKEY,n);
    const monkey=state.players[0].hand[0];assert.ok(monkey.kind==="minion");
    assert.deepEqual([monkey.cardId,monkey.attack,monkey.health,monkey.tier],
      n===3?["BG37_326_G",8,8,3]:["BG37_326",4,4,3]);
    state=playMinion(state,V56_MONKEY);
    const human=state.players[0],enemy=state.players[1];
    human.hand=[];human.heroPowerId=null;human.trinketIds=[];human.health=40;
    const available=enemy.shop.find(card=>card.attack>0)!;assert.ok(available);
    enemy.board=[{...structuredClone(available),attack:200,health:200,taunt:true,divineShield:false,reborn:false}];
    enemy.shop=[];enemy.hand=[];enemy.gold=0;enemy.heroPowerId=null;enemy.trinketIds=[];enemy.health=40;
    for(const p of state.players.slice(2)){p.alive=false;p.health=0;p.board=[];p.hand=[];p.shop=[];p.gold=0;}
    state=gameReducer(state,{type:"END_TURN"});
    const bananas=state.players[0].hand.filter(card=>card.definitionId==="tavern-spell-tavern-dish-banana");
    assert.equal(bananas.length,n===3?4:2);
    assert.equal(restoreSave(state).players[0].hand.filter(card=>card.definitionId==="tavern-spell-tavern-dish-banana").length,bananas.length);
  }
});

test("v55 retired cards still survive a board and frozen shop restore",()=>{
  let state=buyCopies(eligibleV56State(["pirate","beast"],S15_V55_ROSTER_VERSION),V56_RETIRED[0]);
  state=playMinion(state,V56_RETIRED[0]);
  state=refreshOnly(state,V56_RETIRED[1],2,3);state=gameReducer(state,{type:"TOGGLE_FREEZE"});
  const loaded=restoreSave(state);
  assert.equal(loaded.contentVersion,S15_V55_ROSTER_VERSION);
  assert.equal(loaded.players[0].board[0].definitionId,V56_RETIRED[0]);
  assert.equal(loaded.players[0].shop[0].definitionId,V56_RETIRED[1]);
  assert.equal(loaded.players[0].frozen,true);
});

const V57_WHELP="s15-BG28_590";
const V57_DJINNI="s15-BGS_121";
const V57_RETIRED=["BG26_529","BG35_882"];

test("v57 reintroduces two exact new prints; every legacy version retains its pool",()=>{
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const previous=createGame(0x571,undefined,season,S15_V56_ROSTER_VERSION);
    const current=createGame(0x571,undefined,season,S15_V57_ROSTER_VERSION);
    assert.deepEqual(Object.keys(previous.pool).filter(id=>!Object.hasOwn(current.pool,id)).sort(),[...V57_RETIRED].sort());
    assert.deepEqual(Object.keys(current.pool).filter(id=>!Object.hasOwn(previous.pool,id)).sort(),[V57_WHELP,V57_DJINNI].sort());
    assert.deepEqual(restoreSave(previous).pool,previous.pool);
    assert.deepEqual(restoreSave(current).pool,current.pool);
    for(const id of V57_RETIRED) {
      const invalid=structuredClone(current);invalid.pool[id]=1;
      assert.equal(normalizePersistedGameState(invalid),null);
    }
    for(const id of [V57_WHELP,V57_DJINNI]) {
      const invalid=structuredClone(previous);invalid.pool[id]=1;
      assert.equal(normalizePersistedGameState(invalid),null);
    }
  }
});

function isolateV57Fight(state:GameState):void {
  const human=state.players[0],enemy=state.players[1];
  human.heroPowerId=null;human.trinketIds=[];human.health=40;human.hand=[];
  const available=enemy.shop.find(card=>card.attack>0)!;assert.ok(available);
  enemy.board=[{...structuredClone(available),attack:200,health:200,taunt:true,divineShield:false,reborn:false}];
  enemy.shop=[];enemy.hand=[];enemy.gold=0;enemy.heroPowerId=null;enemy.trinketIds=[];enemy.health=40;
  for(const p of state.players.slice(2)){p.alive=false;p.health=0;p.board=[];p.hand=[];p.shop=[];p.gold=0;}
  state.lobbySystemsEnabled=false;state.systemEventId=null;
}

test("v57 Emerald Proto-Whelp trades zero attack for real permanent normal and Golden growth",()=>{
  for(const n of [1,3]){
    let state=buyCopies(eligibleRotationState(V57_WHELP),V57_WHELP,n);
    const whelp=state.players[0].hand[0];assert.ok(whelp.kind==="minion");
    assert.deepEqual([whelp.cardId,whelp.attack,whelp.health,whelp.tier],n===3?["BG28_590_G",0,6,1]:["BG28_590",0,3,1]);
    state=playMinion(state,V57_WHELP);
    isolateV57Fight(state);
    state=gameReducer(state,{type:"END_TURN"});
    const grown=state.players[0].board.find(card=>card.definitionId===V57_WHELP)!;
    assert.deepEqual([grown.attack,grown.health],n===3?[2,8]:[1,4]);
    const loaded=restoreSave(state).players[0].board.find(card=>card.definitionId===V57_WHELP)!;
    assert.deepEqual([loaded.instanceId,loaded.cardId,loaded.attack,loaded.health,loaded.golden],[grown.instanceId,grown.cardId,grown.attack,grown.health,grown.golden]);
  }
});

test("v57 Gentle Djinni unlocks at five and dies to draw one or two eligible Elementals",()=>{
  for(const n of [1,3]){
    let state=refreshOnly(eligibleRotationState(V57_DJINNI,S15_V159_ROSTER_VERSION),V57_DJINNI,n,4);
    assert.equal(state.players[0].shop.length,0);
    state=refreshOnly(state,V57_DJINNI,n,5);
    assert.equal(state.players[0].shop.length,n);
    for(let i=0;i<n;i++)state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
    const djinni=state.players[0].hand[0];assert.ok(djinni.kind==="minion");
    assert.deepEqual([djinni.cardId,djinni.attack,djinni.health,djinni.taunt,djinni.tier],
      n===3?["TB_BaconUps_165",10,12,true,5]:["BGS_121",5,6,true,5]);
    state=playMinion(state,V57_DJINNI);
    isolateV57Fight(state);
    state.pool.BGS_115=3;state.pool.BG32_846=3;
    state=gameReducer(state,{type:"END_TURN"});
    const gained=state.players[0].hand;
    assert.equal(gained.length,n===3?2:1);
    assert.ok(gained.every(card=>card.definitionId==="BGS_115"));
    assert.equal(state.pool.BG32_846,3);
    assert.equal(state.pool.BGS_115,3-gained.length);
    assert.deepEqual(restoreSave(state).players[0].hand.map(card=>[card.instanceId,card.definitionId]),gained.map(card=>[card.instanceId,card.definitionId]));
  }
});

test("v57 Djinni is not a Battlecry and generates nothing if the legal Elemental pool is exhausted",()=>{
  let state=buyCopies(eligibleRotationState(V57_DJINNI,S15_V159_ROSTER_VERSION),V57_DJINNI);
  state=playMinion(state,V57_DJINNI);
  assert.equal(state.players[0].hand.length,0);
  isolateV57Fight(state);
  state.players[0].tavernTier=5;
  state.pool.BG32_846=3;
  state=gameReducer(state,{type:"END_TURN"});
  assert.deepEqual(state.players[0].hand,[]);
  assert.equal(state.pool.BG32_846,3);
});

test("v57 Golden Djinni respects the single remaining hand slot without draining the extra copy",()=>{
  let state=buyCopies(eligibleRotationState(V57_DJINNI,S15_V159_ROSTER_VERSION),V57_DJINNI,3);
  state=playMinion(state,V57_DJINNI);isolateV57Fight(state);
  const human=state.players[0],fillCard=human.spellShop;
  assert.ok(fillCard);
  human.hand=Array.from({length:9},(_,i)=>({...structuredClone(fillCard),instanceId:"fixture-djinni-hand-"+i}));
  state.pool.BGS_115=3;state.pool.BG32_846=3;state.pool.BG35_801=3;
  human.tavernTier=5;
  state=gameReducer(state,{type:"END_TURN"});
  assert.equal(state.players[0].hand.length,10);
  assert.equal(state.players[0].hand.filter(c=>c.definitionId==="BGS_115").length,1);
  assert.equal(state.pool.BGS_115,2);assert.equal(state.pool.BG32_846,3);assert.equal(state.pool.BG35_801,3);
});

test("v56 retired prints keep real board and frozen shop on save recovery",()=>{
  const oldVersion=S15_V56_ROSTER_VERSION;
  let state=eligibleRotationState(V57_RETIRED[0],oldVersion);
  if(!state.activeTribes.includes("elemental")){
    for(let i=1;i<200;i++){
      const candidate=createGame(0x570000+i*0x9e3779,undefined,FROSTLAMP_SEASON_ID,oldVersion);
      if(candidate.activeTribes.includes("dragon")&&candidate.activeTribes.includes("elemental")){state=candidate;break;}
    }
  }
  state=buyCopies(state,V57_RETIRED[0]);state=playMinion(state,V57_RETIRED[0]);
  state=refreshOnly(state,V57_RETIRED[1],2,5);state=gameReducer(state,{type:"TOGGLE_FREEZE"});
  const loaded=restoreSave(state);
  assert.equal(loaded.contentVersion,oldVersion);
  assert.equal(loaded.players[0].board[0].definitionId,V57_RETIRED[0]);
  assert.equal(loaded.players[0].shop[0].definitionId,V57_RETIRED[1]);
  assert.equal(loaded.players[0].frozen,true);
});

const V58_SYNTH="s15-BG26_963";
const V58_ROADBOAR="s15-BG20_101";
const V58_RETIRED=["BG33_241","BG20_203"];

test("v58 rotates two new prints and retains exact v57 pool and historical identities",()=>{
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const previous=createGame(0x581,undefined,season,S15_V57_ROSTER_VERSION);
    const current=createGame(0x581,undefined,season,S15_V58_ROSTER_VERSION);
    assert.deepEqual(Object.keys(previous.pool).filter(id=>!Object.hasOwn(current.pool,id)).sort(),[...V58_RETIRED].sort());
    assert.deepEqual(Object.keys(current.pool).filter(id=>!Object.hasOwn(previous.pool,id)).sort(),[V58_SYNTH,V58_ROADBOAR].sort());
    assert.deepEqual(restoreSave(previous).pool,previous.pool);
    assert.deepEqual(restoreSave(current).pool,current.pool);
    for(const id of V58_RETIRED){
      const invalid=structuredClone(current);invalid.pool[id]=1;
      assert.equal(normalizePersistedGameState(invalid),null);
    }
    for(const id of [V58_SYNTH,V58_ROADBOAR]){
      const invalid=structuredClone(previous);invalid.pool[id]=1;
      assert.equal(normalizePersistedGameState(invalid),null);
    }
  }
});

test("v58 Electric Synthesizer has separate real recruitment and combat buffs only for other Dragons",()=>{
  for(const n of [1,3]){
    let state=eligibleRotationState(V58_SYNTH);
    state=buyCopies(state,"s15-BG28_590");state=playMinion(state,"s15-BG28_590");
    state=buyCopies(state,"BG24_715");state=playMinion(state,"BG24_715");
    const humanBefore=state.players[0];
    const plain=humanBefore.board.find(card=>card.definitionId==="BG24_715")!;
    const neutralStats=[plain.attack,plain.health];
    state=refreshOnly(state,V58_SYNTH,n,1);
    assert.equal(state.players[0].shop.length,0);
    state=refreshOnly(state,V58_SYNTH,n,2);
    assert.equal(state.players[0].shop.length,n);
    for(let i=0;i<n;i++)state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
    const synthesis=state.players[0].hand[0];assert.ok(synthesis.kind==="minion");
    assert.deepEqual([synthesis.cardId,synthesis.attack,synthesis.health,synthesis.tier],n===3?["BG26_963_G",6,8,2]:["BG26_963",3,4,2]);
    state=playMinion(state,V58_SYNTH);
    const whelp=state.players[0].board.find(card=>card.definitionId==="s15-BG28_590")!;
    const synth=state.players[0].board.find(card=>card.definitionId===V58_SYNTH)!;
    const untouched=state.players[0].board.find(card=>card.definitionId==="BG24_715")!;
    const delta=n===3?2:1;
    assert.deepEqual([whelp.attack,whelp.health],[delta,3+delta]);
    assert.deepEqual([synth.attack,synth.health],n===3?[6,8]:[3,4]);
    assert.deepEqual([untouched.attack,untouched.health],neutralStats);
    isolateV57Fight(state);
    state=gameReducer(state,{type:"END_TURN"});
    const battle=state.lastRoundBattles.find(b=>b.playerAId==="player-0"||b.playerBId==="player-0")!;
    const buffs=battle.events.filter(event=>event.type==="buff"&&event.actorInstanceId===synth.instanceId);
    assert.equal(buffs.length,1);assert.equal(buffs[0].targetInstanceId,whelp.instanceId);
    assert.deepEqual([buffs[0].attackDelta,buffs[0].healthDelta,buffs[0].retained],[delta,delta,false]);
    const stored=restoreSave(state).players[0].board.find(card=>card.definitionId==="s15-BG28_590")!;
    assert.deepEqual([stored.attack,stored.health],[delta+1,4+delta]);
  }
});

test("v58 Roadboar gets normal or golden gems by attacking, never from playing",()=>{
  for(const n of [1,3]){
    let state=eligibleRotationState(V58_ROADBOAR);
    state=refreshOnly(state,V58_ROADBOAR,n,1);
    assert.equal(state.players[0].shop.length,0);
    state=refreshOnly(state,V58_ROADBOAR,n,2);
    assert.equal(state.players[0].shop.length,n);
    for(let i=0;i<n;i++)state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
    const boar=state.players[0].hand[0];assert.ok(boar.kind==="minion");
    assert.deepEqual([boar.cardId,boar.attack,boar.health,boar.tier],n===3?["BG20_101_G",4,10,2]:["BG20_101",2,5,2]);
    state=playMinion(state,V58_ROADBOAR);
    assert.equal(state.players[0].hand.filter(card=>card.kind==="bloodGem").length,0);
    state=buyCopies(state,"BG24_715");state=playMinion(state,"BG24_715");
    isolateV57Fight(state);
    // Two minions versus one gives the player first attack; Roadboar is leftmost.
    state=gameReducer(state,{type:"END_TURN"});
    const gems=state.players[0].hand.filter(card=>card.kind==="bloodGem");
    assert.equal(gems.length,n===3?2:1);
    assert.equal(restoreSave(state).players[0].hand.filter(card=>card.kind==="bloodGem").length,gems.length);
  }
});

test("v58 Golden Roadboar respects actual hand capacity and cannot create a second blocked gem",()=>{
  let state=buyCopies(eligibleRotationState(V58_ROADBOAR),V58_ROADBOAR,3);
  state=playMinion(state,V58_ROADBOAR);
  state=buyCopies(state,"BG24_715");state=playMinion(state,"BG24_715");
  isolateV57Fight(state);
  const human=state.players[0],fill=human.spellShop;assert.ok(fill);
  human.hand=Array.from({length:9},(_,i)=>({...structuredClone(fill),instanceId:"fixture-roadboar-hand-"+i}));
  state=gameReducer(state,{type:"END_TURN"});
  assert.equal(state.players[0].hand.length,10);
  assert.equal(state.players[0].hand.filter(card=>card.kind==="bloodGem").length,1);
});

test("v57 retains both newly retired v58 prints, including a frozen shop",()=>{
  let state=eligibleRotationState(V58_RETIRED[0],S15_V57_ROSTER_VERSION);
  if(!state.activeTribes.includes("quilboar")){
    for(let i=1;i<200;i++){
      const candidate=createGame(0x580000+i*0x9e3779,undefined,FROSTLAMP_SEASON_ID,S15_V57_ROSTER_VERSION);
      if(candidate.activeTribes.includes("dragon")&&candidate.activeTribes.includes("quilboar")){state=candidate;break;}
    }
  }
  state=buyCopies(state,V58_RETIRED[0]);state=playMinion(state,V58_RETIRED[0]);
  state=refreshOnly(state,V58_RETIRED[1],2,2);state=gameReducer(state,{type:"TOGGLE_FREEZE"});
  const loaded=restoreSave(state);
  assert.equal(loaded.contentVersion,S15_V57_ROSTER_VERSION);
  assert.equal(loaded.players[0].board[0].definitionId,V58_RETIRED[0]);
  assert.equal(loaded.players[0].shop[0].definitionId,V58_RETIRED[1]);
  assert.equal(loaded.players[0].frozen,true);
});

const V59_BATCH = [
  ["BG32_873", 8, 8, "BG32_873_G"],
  ["BG32_891", 4, 3, "BG32_891_G"],
] as const;

test("v59 only replaces two Demon prints and preserves v58 saves", () => {
  for (const season of [undefined, FROSTLAMP_V1_SEASON_ID, FROSTLAMP_SEASON_ID]) {
    const previous = createGame(0x591, undefined, season, S15_V58_ROSTER_VERSION);
    const current = createGame(0x591, undefined, season, S15_V59_ROSTER_VERSION);
    assert.deepEqual(Object.keys(previous.pool).filter(id => !Object.hasOwn(current.pool,id)).sort(), V59_BATCH.map(([id])=>id).sort());
    assert.deepEqual(Object.keys(current.pool).filter(id => !Object.hasOwn(previous.pool,id)).sort(), V59_BATCH.map(([id])=>`s15-${id}`).sort());
    assert.deepEqual(restoreSave(previous).pool, previous.pool);
    assert.deepEqual(restoreSave(current).pool, current.pool);
    for (const [id] of V59_BATCH) {
      const oldInvalid=structuredClone(previous);oldInvalid.pool[`s15-${id}`]=1;
      const newInvalid=structuredClone(current);newInvalid.pool[id]=1;
      assert.equal(normalizePersistedGameState(oldInvalid),null);
      assert.equal(normalizePersistedGameState(newInvalid),null);
      const oldDefinition=getMinionDefinition(id), next=getMinionDefinition(`s15-${id}`);
      assert.equal(oldDefinition.tier,5);
      assert.deepEqual({...next,id,tier:oldDefinition.tier,attack:oldDefinition.attack,health:oldDefinition.health},oldDefinition);
      assert.equal(minionDefinitionsForSeason(season,S15_V59_ROSTER_VERSION).filter(card=>card.cardId===id).length,1);
    }
  }
  let prior=buyCopies(eligibleRotationState("BG32_873",S15_V58_ROSTER_VERSION),"BG32_873");
  prior=playMinion(prior,"BG32_873");
  prior=refreshOnly(prior,"BG32_891",2,5);prior=gameReducer(prior,{type:"TOGGLE_FREEZE"});
  const loaded=restoreSave(prior);
  assert.deepEqual([loaded.players[0].board[0].tier,loaded.players[0].board[0].attack,loaded.players[0].board[0].health],[5,6,6]);
  assert.deepEqual([loaded.players[0].shop[0].tier,loaded.players[0].shop[0].attack,loaded.players[0].shop[0].health],[5,5,3]);
  assert.equal(loaded.players[0].frozen,true);
});

test("v59 four-star normal and golden prints recruit and triple normally", () => {
  for (const [id,attack,health,goldenId] of V59_BATCH) {
    for (const n of [1,3]) {
      const key=`s15-${id}`;
      let state=eligibleRotationState(key);
      state=refreshOnly(state,key,n,3);
      assert.equal(state.players[0].shop.length,0);
      state=refreshOnly(state,key,n,4);
      assert.equal(state.players[0].shop.length,n);
      for(let i=0;i<n;i++) state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
      const card=state.players[0].hand[0];assert.ok(card.kind==="minion");
      const multiplier=n===3?2:1;
      assert.deepEqual([card.definitionId,card.cardId,card.tier,card.attack,card.health,card.poolCopies],
        [key,n===3?goldenId:id,4,attack*multiplier,health*multiplier,n]);
      assert.equal(restoreSave(state).players[0].hand[0].definitionId,key);
    }
  }
});

test("v59 Shadowdancer deathrattle produces a real normal or golden Staff of Enrichment",()=>{
  for(const n of [1,3]){
    let state=buyCopies(eligibleRotationState("s15-BG32_891"),"s15-BG32_891",n);
    state=playMinion(state,"s15-BG32_891");
    isolateV57Fight(state);
    state=gameReducer(state,{type:"END_TURN"});
    const staffs=state.players[0].hand.filter(card=>card.definitionId==="tavern-spell-staff-of-enrichment");
    assert.equal(staffs.length,n===3?2:1);
    assert.equal(restoreSave(state).players[0].hand.filter(card=>card.definitionId==="tavern-spell-staff-of-enrichment").length,staffs.length);
  }
});

test("v59 Ashen Corruptor actually rewinds hero damage and buffs the Tavern this turn",()=>{
  for(const n of [1,3]){
    let state=buyCopies(eligibleRotationState("s15-BG32_873",S15_V59_ROSTER_VERSION),"s15-BG32_873",n);
    state=playMinion(state,"s15-BG32_873");
    state=buyCopies(state,"BG26_525");
    state=refreshOnly(state,"BG26_174",2,4);
    const player=state.players[0];player.heroPowerId=null;player.trinketIds=[];player.health=20;player.armor=0;
    const prior=[player.shop[0].attack,player.shop[0].health];
    state.pool.BG26_174=3;
    state=playMinion(state,"BG26_525");
    const pending=state.pendingInteraction;assert.ok(pending?.kind==="discover");
    const option=pending.options.find(card=>card.definitionId==="BG26_174");assert.ok(option);
    state=gameReducer(state,{type:"RESOLVE_INTERACTION",interactionId:pending.interactionId,optionInstanceId:option.instanceId});
    assert.equal(state.players[0].health,20);
    const delta=n===3?2:1;
    assert.deepEqual([state.players[0].shop[0].attack,state.players[0].shop[0].health],[prior[0]+delta,prior[1]+delta]);
    assert.equal(state.players[0].tavernMinionAttackBonusThisTurn,delta);
  }
});

const V60_BATCH = [
  ["BG26_524",3,4,3,"BG26_524_G"],
  ["BGS_078",4,4,3,"TB_BaconUps_135"],
] as const;
test("v60 rotates Malchezaar and Macaw without altering any v59 saved roster",()=>{
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(0x601,undefined,season,S15_V59_ROSTER_VERSION);
    const current=createGame(0x601,undefined,season,S15_V60_ROSTER_VERSION);
    assert.deepEqual(Object.keys(old.pool).filter(id=>!Object.hasOwn(current.pool,id)).sort(),V60_BATCH.map(([id])=>id).sort());
    assert.deepEqual(Object.keys(current.pool).filter(id=>!Object.hasOwn(old.pool,id)).sort(),V60_BATCH.map(([id])=>`s15-${id}`).sort());
    assert.deepEqual(restoreSave(old).pool,old.pool);
    assert.deepEqual(restoreSave(current).pool,current.pool);
    for(const [id] of V60_BATCH){
      const oldInvalid=structuredClone(old);oldInvalid.pool[`s15-${id}`]=1;
      const newInvalid=structuredClone(current);newInvalid.pool[id]=1;
      assert.equal(normalizePersistedGameState(oldInvalid),null);assert.equal(normalizePersistedGameState(newInvalid),null);
      const prior=getMinionDefinition(id), next=getMinionDefinition(`s15-${id}`);
      assert.deepEqual({...next,id,attack:prior.attack,health:prior.health},prior);
      assert.equal(minionDefinitionsForSeason(season,S15_V60_ROSTER_VERSION).filter(card=>card.cardId===id).length,1);
    }
  }
  let old=eligibleRotationState("BG26_524",S15_V59_ROSTER_VERSION);
  for(let i=0;!old.activeTribes.includes("beast")&&i<200;i++){
    const trial=createGame(0x600000+i*0x9e3779,undefined,FROSTLAMP_SEASON_ID,S15_V59_ROSTER_VERSION);
    if(trial.activeTribes.includes("demon")&&trial.activeTribes.includes("beast"))old=trial;
  }
  old=buyCopies(old,"BG26_524");old=playMinion(old,"BG26_524");
  old=refreshOnly(old,"BGS_078",2,4);old=gameReducer(old,{type:"TOGGLE_FREEZE"});
  const loaded=restoreSave(old);
  assert.deepEqual([loaded.players[0].board[0].attack,loaded.players[0].board[0].health],[2,1]);
  assert.deepEqual([loaded.players[0].shop[0].attack,loaded.players[0].shop[0].health],[5,4]);
  assert.equal(loaded.players[0].frozen,true);
});

test("v60 recruits both exact normal/golden prints only at their verified tiers",()=>{
  for(const [id,tier,attack,health,goldenId] of V60_BATCH){
    for(const n of [1,3]){
      const key=`s15-${id}`;
      let state=eligibleRotationState(key);
      state=refreshOnly(state,key,n,tier-1);
      assert.equal(state.players[0].shop.length,0);
      state=refreshOnly(state,key,n,tier);
      assert.equal(state.players[0].shop.length,n);
      for(let i=0;i<n;i++)state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
      const card=state.players[0].hand[0];assert.ok(card.kind==="minion");
      const multiplier=n===3?2:1;
      assert.deepEqual([card.definitionId,card.cardId,card.tier,card.attack,card.health,card.poolCopies],
        [key,n===3?goldenId:id,tier,attack*multiplier,health*multiplier,n]);
      assert.equal(restoreSave(state).players[0].hand[0].definitionId,key);
    }
  }
});

test("v60 Malchezaar charges two or four health refreshes, cannot be lethal, and resets",()=>{
  for(const n of [1,3]){
    const id="s15-BG26_524";
    let state=buyCopies(eligibleRotationState(id),id,n);
    state=playMinion(state,id);
    const player=state.players[0];player.heroPowerId=null;player.trinketIds=[];player.gold=0;
    player.armor=0;const count=n===3?4:2;player.health=count+1;player.freeRefreshes=0;
    assert.equal(player.board[0].effectCounters?.healthRefreshesUsedThisTurn,0);
    for(let i=0;i<count;i++){
      const quote=getTavernRefreshQuote(state,player.id);
      assert.equal(quote?.currency,"health");assert.equal(quote?.cost,1);assert.equal(quote?.affordable,true);
      state=gameReducer(state,{type:"REFRESH_SHOP"});
    }
    assert.equal(state.players[0].health,1);
    assert.equal(state.players[0].board[0].effectCounters?.healthRefreshesUsedThisTurn,count);
    assert.equal(getTavernRefreshQuote(state,player.id)?.affordable,false);
    // No health charge will carry into the next recruitment.
    const saved=restoreSave(state);
    assert.equal(saved.players[0].board[0].effectCounters?.healthRefreshesUsedThisTurn,count);
    state=beforeRecruit(saved,8);state.players[0].health=20;state.lobbySystemsEnabled=false;
    state=gameReducer(state,{type:"CONTINUE"});
    assert.equal(state.players[0].board[0].effectCounters?.healthRefreshesUsedThisTurn,0);
  }
});

const V61_BOT="s15-BG33_809";
const OLD_SANCTIFY="tavern-spell-sanctify", OLD_EYES="tavern-spell-eyes-of-earth-mother";

function spellOnly(state:GameState,id:string,tier:number):GameState{
  const player=state.players[0];player.shop=[];player.spellShop=null;player.additionalSpellShop=[];
  player.gold=10;player.heroPowerId=null;player.trinketIds=[];player.tavernTier=tier as typeof player.tavernTier;
  for(const key of Object.keys(state.spellPool))state.spellPool[key]=0;
  state.spellPool[id]=3;
  return gameReducer(state,{type:"REFRESH_SHOP"});
}

test("v61 rotates only one minion and two spell pools, rejecting retired and future spell identities",()=>{
  const replaced=[OLD_EYES,OLD_SANCTIFY].sort(),updated=[S15_EYES_OF_EARTH_MOTHER_ID,S15_SANCTIFY_ID].sort();
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(0x611,undefined,season,S15_V60_ROSTER_VERSION);
    const current=createGame(0x611,undefined,season,S15_V61_ROSTER_VERSION);
    assert.deepEqual(Object.keys(old.pool).filter(id=>!Object.hasOwn(current.pool,id)),["BG33_809"]);
    assert.deepEqual(Object.keys(current.pool).filter(id=>!Object.hasOwn(old.pool,id)),[V61_BOT]);
    assert.deepEqual(Object.keys(old.spellPool).filter(id=>!Object.hasOwn(current.spellPool,id)).sort(),replaced);
    assert.deepEqual(Object.keys(current.spellPool).filter(id=>!Object.hasOwn(old.spellPool,id)).sort(),updated);
    assert.deepEqual(restoreSave(old).spellPool,old.spellPool);assert.deepEqual(restoreSave(current).spellPool,current.spellPool);
    for(const id of replaced){const invalid=structuredClone(current);invalid.spellPool[id]=1;assert.equal(normalizePersistedGameState(invalid),null);}
    for(const id of updated){
      const future=structuredClone(old);future.spellPool[id]=1;assert.equal(normalizePersistedGameState(future),null);
      const missing=structuredClone(current);delete missing.spellPool[id];assert.equal(normalizePersistedGameState(missing),null);
    }
    assert.equal(tavernSpellDefinitionsForSeason(season,S15_V61_ROSTER_VERSION).filter(def=>def.cardId==="BG33_817").length,1);
  }
  const old=spellOnly(eligibleRotationState("BG33_809",S15_V60_ROSTER_VERSION),OLD_SANCTIFY,5);
  const newGame=spellOnly(eligibleRotationState(V61_BOT),S15_SANCTIFY_ID,4);
  const future=structuredClone(old);future.players[0].spellShop=newGame.players[0].spellShop;
  assert.equal(normalizePersistedGameState(future),null);
  const retired=structuredClone(newGame);retired.players[0].spellShop=old.players[0].spellShop;
  assert.equal(normalizePersistedGameState(retired),null);
  const frozen=gameReducer(old,{type:"TOGGLE_FREEZE"});
  assert.equal(restoreSave(frozen).players[0].spellShop?.definitionId,OLD_SANCTIFY);
  assert.equal(restoreSave(frozen).players[0].frozen,true);
});

test("v61 Sanctify shops at four stars and truly buffs only Divine Shield units +4/+2; old remains +6/0",()=>{
  for(const [version,botId,spellId,tier,deltaAttack,deltaHealth] of [
    [S15_V60_ROSTER_VERSION,"BG33_809",OLD_SANCTIFY,5,6,0],
    [S15_V61_ROSTER_VERSION,V61_BOT,S15_SANCTIFY_ID,4,4,2],
  ] as const){
    let state=eligibleRotationState(botId,version);
    state=buyCopies(state,botId);state=playMinion(state,botId);
    state=buyCopies(state,"BG24_715");state=playMinion(state,"BG24_715");
    state=spellOnly(state,spellId,tier-1);assert.equal(state.players[0].spellShop,null);
    state=spellOnly(state,spellId,tier);
    const offer=state.players[0].spellShop;assert.ok(offer);
    assert.deepEqual([offer.definitionId,offer.cardId,offer.tier,offer.cost],[spellId,"BG33_817",tier,1]);
    assert.equal(getTavernSpellPurchaseQuote(state,"player-0",offer.instanceId)?.cost,1);
    state=gameReducer(state,{type:"BUY_TAVERN_SPELL",spellInstanceId:offer.instanceId});
    const card=state.players[0].hand.find(c=>c.definitionId===spellId)!;assert.ok(card);
    const before=state.players[0].board.map(c=>[c.instanceId,c.attack,c.health,c.divineShield] as const);
    state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:card.instanceId});
    for(const [instance,a,h,shield] of before){
      const next=state.players[0].board.find(c=>c.instanceId===instance)!;
      assert.deepEqual([next.attack,next.health],[a+(shield?deltaAttack:0),h+(shield?deltaHealth:0)]);
    }
  }
});

test("v61 Sparkbot enters at four stars and dies to generate the match's new Sanctify print",()=>{
  for(const n of [1,3]){
    let state=eligibleRotationState(V61_BOT);
    state=refreshOnly(state,V61_BOT,n,3);assert.equal(state.players[0].shop.length,0);
    state=refreshOnly(state,V61_BOT,n,4);assert.equal(state.players[0].shop.length,n);
    for(let i=0;i<n;i++)state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
    const bot=state.players[0].hand[0];assert.ok(bot.kind==="minion");
    assert.deepEqual([bot.cardId,bot.attack,bot.health,bot.tier,bot.divineShield,bot.taunt],n===3?["BG33_809_G",8,2,4,true,true]:["BG33_809",4,1,4,true,true]);
    state=playMinion(state,V61_BOT);
    isolateV57Fight(state);state=gameReducer(state,{type:"END_TURN"});
    const rewards=state.players[0].hand.filter(card=>card.definitionId===S15_SANCTIFY_ID);
    assert.equal(rewards.length,n===3?2:1);
    assert.ok(rewards.every(card=>card.kind==="tavernSpell"&&card.tier===4&&card.cost===1));
    assert.equal(restoreSave(state).players[0].hand.filter(card=>card.definitionId===S15_SANCTIFY_ID).length,rewards.length);
  }
});

test("v61 Earth Mother costs five Gold, retains tier-four target and actual Golden transformation",()=>{
  for(const [version,id,cost] of [[S15_V60_ROSTER_VERSION,OLD_EYES,4],[S15_V61_ROSTER_VERSION,S15_EYES_OF_EARTH_MOTHER_ID,5]] as const){
    let state=eligibleRotationState("s15-BG32_873",version);
    state=buyCopies(state,"s15-BG32_873");state=playMinion(state,"s15-BG32_873");
    state=spellOnly(state,id,5);assert.equal(state.players[0].spellShop,null);
    state=spellOnly(state,id,6);
    const offer=state.players[0].spellShop;assert.ok(offer);
    assert.deepEqual([offer.definitionId,offer.cardId,offer.tier,offer.cost],[id,"EBG_Spell_017",6,cost]);
    state.players[0].gold=cost-1;
    assert.equal(getTavernSpellPurchaseQuote(state,"player-0",offer.instanceId)?.cost,cost);
    assert.deepEqual(gameReducer(state,{type:"BUY_TAVERN_SPELL",spellInstanceId:offer.instanceId}).players[0].hand,state.players[0].hand);
    state.players[0].gold=cost;
    state=gameReducer(state,{type:"BUY_TAVERN_SPELL",spellInstanceId:offer.instanceId});
    assert.equal(state.players[0].gold,0);
    const card=state.players[0].hand.find(c=>c.definitionId===id)!;assert.ok(card);
    const target=state.players[0].board[0];assert.equal(target.tier,4);
    state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:card.instanceId,targetInstanceId:target.instanceId});
    assert.equal(state.players[0].board[0].golden,true);
    assert.deepEqual([state.players[0].board[0].attack,state.players[0].board[0].health],[16,16]);
    assert.equal(getTavernSpellDefinition(id).cost,cost);
  }
});

const OLD_VISION="tavern-spell-perfect-vision";
const OLD_BLESSING="tavern-spell-natural-blessing";

test("v62 rotates only two more spells and preserves v61, minion pools and spell eligibility",()=>{
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(0x621,undefined,season,S15_V61_ROSTER_VERSION);
    const current=createGame(0x621,undefined,season,S15_V62_ROSTER_VERSION);
    assert.deepEqual(current.pool,old.pool);
    assert.deepEqual(Object.keys(old.spellPool).filter(id=>!Object.hasOwn(current.spellPool,id)).sort(),[OLD_VISION,OLD_BLESSING].sort());
    assert.deepEqual(Object.keys(current.spellPool).filter(id=>!Object.hasOwn(old.spellPool,id)).sort(),[S15_PERFECT_VISION_ID,S15_NATURAL_BLESSING_ID].sort());
    assert.ok(Object.hasOwn(current.spellPool,S15_SANCTIFY_ID)&&Object.hasOwn(current.spellPool,S15_EYES_OF_EARTH_MOTHER_ID));
    assert.deepEqual(restoreSave(old).spellPool,old.spellPool);
    assert.deepEqual(restoreSave(current).spellPool,current.spellPool);
    for(const id of [OLD_VISION,OLD_BLESSING]){const invalid=structuredClone(current);invalid.spellPool[id]=1;assert.equal(normalizePersistedGameState(invalid),null);}
    for(const id of [S15_PERFECT_VISION_ID,S15_NATURAL_BLESSING_ID]){
      const future=structuredClone(old);future.spellPool[id]=1;assert.equal(normalizePersistedGameState(future),null);
      const missing=structuredClone(current);delete missing.spellPool[id];assert.equal(normalizePersistedGameState(missing),null);
    }
  }
});

test("v62 Natural Blessing costs two and gives only matching tribe +2/+2, v61 still four and +3/+3",()=>{
  for(const [version,id,cost,amount] of [[S15_V61_ROSTER_VERSION,OLD_BLESSING,4,3],[S15_V62_ROSTER_VERSION,S15_NATURAL_BLESSING_ID,2,2],[S15_V77_ROSTER_VERSION,S15_NATURAL_BLESSING_ID,2,2],[S15_V78_ROSTER_VERSION,S15_NATURAL_BLESSING_ID,2,2],[S15_V79_ROSTER_VERSION,S15_NATURAL_BLESSING_ID,2,2],[S15_V80_ROSTER_VERSION,S15_NATURAL_BLESSING_ID,2,2],[S15_V81_ROSTER_VERSION,S15_NATURAL_BLESSING_ID,2,2],[S15_V82_ROSTER_VERSION,S15_NATURAL_BLESSING_ID,2,2],[S15_V83_ROSTER_VERSION,S15_NATURAL_BLESSING_ID,2,2],[S15_V84_ROSTER_VERSION,S15_NATURAL_BLESSING_ID,2,2],[S15_V85_ROSTER_VERSION,S15_NATURAL_BLESSING_ID,2,2],[S15_V86_ROSTER_VERSION,S15_NATURAL_BLESSING_ID,2,2]] as const){
    let state=eligibleRotationState("s15-BG33_809",version);
    for(const minion of ["s15-BG33_809","s15-BG34_175","BG24_715"]){
      state=buyCopies(state,minion);state=playMinion(state,minion);
    }
    state=spellOnly(state,id,3);assert.equal(state.players[0].spellShop,null);
    state=spellOnly(state,id,4);
    const offer=state.players[0].spellShop!;assert.ok(offer);
    assert.deepEqual([offer.definitionId,offer.cardId,offer.cost,offer.tier],[id,"BG28_845",cost,4]);
    state.players[0].gold=cost-1;
    assert.deepEqual(gameReducer(state,{type:"BUY_TAVERN_SPELL",spellInstanceId:offer.instanceId}).players[0].hand,state.players[0].hand);
    state.players[0].gold=cost;
    state=gameReducer(state,{type:"BUY_TAVERN_SPELL",spellInstanceId:offer.instanceId});
    assert.equal(state.players[0].gold,0);
    const card=state.players[0].hand.find(c=>c.definitionId===id)!;
    const target=state.players[0].board.find(c=>c.definitionId==="s15-BG33_809")!;
    const before=state.players[0].board.map(c=>[c.instanceId,c.attack,c.health,c.tribes.includes("mech")] as const);
    state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:card.instanceId,targetInstanceId:target.instanceId});
    for(const [instance,a,h,matching] of before){
      const next=state.players[0].board.find(c=>c.instanceId===instance)!;
      assert.deepEqual([next.attack,next.health],[a+(matching?amount:0),h+(matching?amount:0)]);
    }
  }
});

test("v62 Perfect Vision costs a single Gold at six stars and really sets stats, including downward for human choice",()=>{
  for(const [version,id,cost] of [[S15_V61_ROSTER_VERSION,OLD_VISION,2],[S15_V62_ROSTER_VERSION,S15_PERFECT_VISION_ID,1],[S15_V77_ROSTER_VERSION,S15_PERFECT_VISION_ID,1],[S15_V78_ROSTER_VERSION,S15_PERFECT_VISION_ID,1],[S15_V79_ROSTER_VERSION,S15_PERFECT_VISION_ID,1],[S15_V80_ROSTER_VERSION,S15_PERFECT_VISION_ID,1],[S15_V81_ROSTER_VERSION,S15_PERFECT_VISION_ID,1],[S15_V82_ROSTER_VERSION,S15_PERFECT_VISION_ID,1],[S15_V83_ROSTER_VERSION,S15_PERFECT_VISION_ID,1],[S15_V84_ROSTER_VERSION,S15_PERFECT_VISION_ID,1],[S15_V85_ROSTER_VERSION,S15_PERFECT_VISION_ID,1],[S15_V86_ROSTER_VERSION,S15_PERFECT_VISION_ID,1]] as const){
    let state=eligibleRotationState("s15-BG33_809",version);
    state=buyCopies(state,"s15-BG33_809");state=playMinion(state,"s15-BG33_809");
    state=spellOnly(state,id,5);assert.equal(state.players[0].spellShop,null);
    state=spellOnly(state,id,6);
    const offer=state.players[0].spellShop!;assert.ok(offer);
    assert.deepEqual([offer.definitionId,offer.cardId,offer.cost,offer.tier],[id,"BG28_838",cost,6]);
    state.players[0].gold=cost-1;
    assert.deepEqual(gameReducer(state,{type:"BUY_TAVERN_SPELL",spellInstanceId:offer.instanceId}).players[0].hand,state.players[0].hand);
    state.players[0].gold=cost;
    state=gameReducer(state,{type:"BUY_TAVERN_SPELL",spellInstanceId:offer.instanceId});
    assert.equal(state.players[0].gold,0);
    const card=state.players[0].hand.find(c=>c.definitionId===id)!;
    const target=state.players[0].board[0];target.attack=50;target.health=4;
    state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:card.instanceId,targetInstanceId:target.instanceId});
    assert.deepEqual([state.players[0].board[0].attack,state.players[0].board[0].health],[20,20]);
  }
});

test("v63 rotates exactly the coupled Mechs, preserves v62 spells and rejects cross-version prints",()=>{
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(0x631,undefined,season,S15_V62_ROSTER_VERSION);
    const current=createGame(0x631,undefined,season,S15_V63_ROSTER_VERSION);
    assert.deepEqual(Object.keys(old.pool).filter(id=>!Object.hasOwn(current.pool,id)).sort(),["BG32_172","BG_TTN_401"]);
    assert.deepEqual(Object.keys(current.pool).filter(id=>!Object.hasOwn(old.pool,id)).sort(),[S15_AUTO_ASSEMBLER_ID,S15_AUTOMATON_ID].sort());
    assert.deepEqual(old.spellPool,current.spellPool);
    for(const id of [S15_AUTO_ASSEMBLER_ID,S15_AUTOMATON_ID]){const future=structuredClone(old);future.pool[id]=1;assert.equal(normalizePersistedGameState(future),null);}
    for(const id of ["BG32_172","BG_TTN_401"]){const retired=structuredClone(current);retired.pool[id]=1;assert.equal(normalizePersistedGameState(retired),null);}
    assert.deepEqual(restoreSave(old).pool,old.pool);assert.deepEqual(restoreSave(current).pool,current.pool);
  }
});

test("v63 normal Automaton increases each other's actual recruit growth +4/+2, v62 retains +3/+2",()=>{
  for(const [version,id,attack] of [[S15_V62_ROSTER_VERSION,"BG_TTN_401",3],[S15_V63_ROSTER_VERSION,S15_AUTOMATON_ID,4]] as const){
    let state=eligibleRotationState(id,version);
    state=refreshOnly(state,id,1,1);assert.equal(state.players[0].shop.length,0);
    for(let i=0;i<2;i++){
      state=buyCopies(state,id);
      state=playMinion(state,id);
    }
    assert.equal(state.players[0].astralAutomatonsSummoned,2);
    for(const card of state.players[0].board){
      assert.deepEqual([card.attack,card.health,card.astralAutomatonSummoned],[3+attack,6,true]);
    }
    const loaded=restoreSave(state);
    assert.deepEqual(loaded.players[0].board.map(c=>[c.attack,c.health]),state.players[0].board.map(c=>[c.attack,c.health]));
  }
});

test("v63 Auto Assembler at three stars attaches and produces the right normal/Golden Automaton, permanent growth persists",()=>{
  for(const [version,assembler,automaton,tier,delta] of [
    [S15_V62_ROSTER_VERSION,"BG32_172","BG_TTN_401",4,3],
    [S15_V63_ROSTER_VERSION,S15_AUTO_ASSEMBLER_ID,S15_AUTOMATON_ID,3,4],
  ] as const){
    for(const n of [1,3]){
      let state=eligibleRotationState(assembler,version);
      state=buyCopies(state,automaton);state=playMinion(state,automaton);
      state=refreshOnly(state,assembler,n,tier-1);assert.equal(state.players[0].shop.length,0);
      state=refreshOnly(state,assembler,n,tier);assert.equal(state.players[0].shop.length,n);
      for(let i=0;i<n;i++)state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
      const source=state.players[0].hand.find(c=>c.definitionId===assembler)!;assert.ok(source.kind==="minion");
      assert.deepEqual([source.attack,source.health,source.golden],[n===3?4:2,n===3?4:2,n===3]);
      const hostId=state.players[0].board[0].instanceId;
      state=gameReducer(state,{type:"MAGNETIZE_MINION",cardInstanceId:source.instanceId,targetInstanceId:hostId});
      let host=state.players[0].board[0];assert.equal(host.attachments[0]?.definitionId,assembler);
      const original=[host.attack,host.health];
      assert.equal(restoreSave(state).players[0].board[0].attachments[0]?.definitionId,assembler);
      isolateV57Fight(state);state=gameReducer(state,{type:"END_TURN"});
      const summoned=state.lastBattle?.events.find(event=>event.type==="summon"&&event.minion?.definitionId===automaton);
      assert.ok(summoned?.minion);
      assert.equal(summoned.minion.golden,n===3);
      assert.equal(summoned.minion.poolCopies,0);
      assert.equal(state.players[0].astralAutomatonsSummoned,2);
      host=state.players[0].board.find(c=>c.instanceId===hostId)!;
      assert.deepEqual([host.attack,host.health],[original[0]+delta,original[1]+2]);
      const restored=restoreSave(state);assert.equal(restored.players[0].astralAutomatonsSummoned,2);
    }
  }
});

test("v63 actual Golden Automaton grows by +8/+4 per other summon, and v62 by +6/+4",()=>{
  for(const [version,id,delta] of [[S15_V62_ROSTER_VERSION,"BG_TTN_401",6],[S15_V63_ROSTER_VERSION,S15_AUTOMATON_ID,8]] as const){
    let state=buyCopies(eligibleRotationState(id,version),id,3);
    const golden=state.players[0].hand.find(c=>c.definitionId===id);
    assert.ok(golden?.kind==="minion"&&golden.golden);
    assert.deepEqual([golden.attack,golden.health],[6,8]);
    state=playMinion(state,id);
    state=buyCopies(state,id);
    state=playMinion(state,id);
    assert.equal(state.players[0].astralAutomatonsSummoned,2);
    const upgraded=state.players[0].board.find(c=>c.golden)!;
    assert.deepEqual([upgraded.attack,upgraded.health],[6+delta,12]);
  }
});

test("v64 rotates only two growth minions and retains v63 spells and older prints",()=>{
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(0x641,undefined,season,S15_V63_ROSTER_VERSION);
    const current=createGame(0x641,undefined,season,S15_V64_ROSTER_VERSION);
    assert.deepEqual(Object.keys(old.pool).filter(id=>!Object.hasOwn(current.pool,id)).sort(),["BG25_032","BG33_893"]);
    assert.deepEqual(Object.keys(current.pool).filter(id=>!Object.hasOwn(old.pool,id)).sort(),[S15_PEGGY_ID,S15_PAINTER_ID].sort());
    assert.deepEqual(old.spellPool,current.spellPool);
    for(const id of [S15_PEGGY_ID,S15_PAINTER_ID]){const future=structuredClone(old);future.pool[id]=1;assert.equal(normalizePersistedGameState(future),null);}
    for(const id of ["BG25_032","BG33_893"]){const retired=structuredClone(current);retired.pool[id]=1;assert.equal(normalizePersistedGameState(retired),null);}
    assert.deepEqual(restoreSave(old).pool,old.pool);assert.deepEqual(restoreSave(current).pool,current.pool);
  }
});

test("v64 Peggy real hand insertion buffs another Pirate +2/+2, Golden twice; v63 health growth remains +1",()=>{
  for(const [version,id,baseHealth,health] of [
    [S15_V63_ROSTER_VERSION,"BG25_032",1,1],[S15_V64_ROSTER_VERSION,S15_PEGGY_ID,2,2],
  ] as const){
    for(const n of [1,3]){
      let state=createGame(0x56a00,undefined,FROSTLAMP_SEASON_ID,version);
      assert.ok(state.pool[id]>0);
      state=buyCopies(state,"s15-BG37_238");state=playMinion(state,"s15-BG37_238");
      state=refreshOnly(state,id,n,2);assert.equal(state.players[0].shop.length,0);
      state=refreshOnly(state,id,n,3);assert.equal(state.players[0].shop.length,n);
      for(let i=0;i<n;i++)state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
      const peggy=state.players[0].hand.find(c=>c.definitionId===id)!;assert.ok(peggy.kind==="minion");
      const scale=n===3?2:1;
      assert.deepEqual([peggy.attack,peggy.health,peggy.golden],[2*scale,baseHealth*scale,n===3]);
      state=playMinion(state,id);
      const pirate=state.players[0].board.find(c=>c.definitionId==="s15-BG37_238")!;
      const before=[pirate.attack,pirate.health];
      state=buyCopies(state,"BG24_715");
      const after=state.players[0].board.find(c=>c.instanceId===pirate.instanceId)!;
      const source=state.players[0].board.find(c=>c.definitionId===id)!;
      assert.deepEqual([after.attack,after.health],[before[0]+2*scale,before[1]+health*scale]);
      assert.deepEqual([source.attack,source.health],[2*scale,baseHealth*scale]);
      assert.deepEqual(restoreSave(state).players[0].board.map(c=>[c.attack,c.health]),state.players[0].board.map(c=>[c.attack,c.health]));
    }
  }
});

test("v64 Painter grants +4/+4 to each Murloc on actual low-tier play, Golden scales; v63 stays +2/+2",()=>{
  for(const [version,id,attack,amount] of [
    [S15_V63_ROSTER_VERSION,"BG33_893",2,2],[S15_V64_ROSTER_VERSION,S15_PAINTER_ID,3,4],
  ] as const){
    for(const n of [1,3]){
      let state=eligibleRotationState(id,version);
      state=buyCopies(state,"BG32_330");state=playMinion(state,"BG32_330");
      state=refreshOnly(state,id,n,5);assert.equal(state.players[0].shop.length,0);
      state=refreshOnly(state,id,n,6);assert.equal(state.players[0].shop.length,n);
      for(let i=0;i<n;i++)state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
      const painter=state.players[0].hand.find(c=>c.definitionId===id)!;assert.ok(painter.kind==="minion");
      const scale=n===3?2:1;
      assert.deepEqual([painter.attack,painter.health,painter.golden],[attack*scale,7*scale,n===3]);
      state=playMinion(state,id);
      const targetId=state.players[0].board.find(c=>c.definitionId==="BG32_330")!.instanceId;
      let before=state.players[0].board.map(c=>[c.instanceId,c.attack,c.health,c.tribes.includes("murloc")] as const);
      state=buyCopies(state,"BG32_341");state=playMinion(state,"BG32_341");
      for(const [instance,a,h] of before){const card=state.players[0].board.find(c=>c.instanceId===instance)!;assert.deepEqual([card.attack,card.health],[a,h]);}
      before=state.players[0].board.map(c=>[c.instanceId,c.attack,c.health,c.tribes.includes("murloc")] as const);
      state=spellOnly(state,"tavern-spell-careful-investment",3);
      const offer=state.players[0].spellShop!;assert.ok(offer);
      state=gameReducer(state,{type:"BUY_TAVERN_SPELL",spellInstanceId:offer.instanceId});
      const spell=state.players[0].hand.find(c=>c.definitionId==="tavern-spell-careful-investment")!;
      state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:spell.instanceId});
      for(const [instance,a,h,matching] of before){
        const card=state.players[0].board.find(c=>c.instanceId===instance)!;
        assert.deepEqual([card.attack,card.health],[a+(matching?amount*scale:0),h+(matching?amount*scale:0)]);
      }
      assert.ok(restoreSave(state).players[0].board.some(c=>c.instanceId===targetId));
    }
  }
});

test("v65 rotates only the two growth prints with previous minion/spell pools and save eligibility intact",()=>{
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(0x651,undefined,season,S15_V64_ROSTER_VERSION);
    const current=createGame(0x651,undefined,season,S15_V65_ROSTER_VERSION);
    assert.deepEqual(Object.keys(old.pool).filter(id=>!Object.hasOwn(current.pool,id)).sort(),["BG34_692","BGS_041"]);
    assert.deepEqual(Object.keys(current.pool).filter(id=>!Object.hasOwn(old.pool,id)).sort(),[S15_KALECGOS_ID,S15_WEAVER_ID].sort());
    assert.deepEqual(old.spellPool,current.spellPool);
    for(const id of [S15_KALECGOS_ID,S15_WEAVER_ID]){const future=structuredClone(old);future.pool[id]=1;assert.equal(normalizePersistedGameState(future),null);}
    for(const id of ["BGS_041","BG34_692"]){const retired=structuredClone(current);retired.pool[id]=1;assert.equal(normalizePersistedGameState(retired),null);}
    assert.deepEqual(restoreSave(old).pool,old.pool);assert.deepEqual(restoreSave(current).pool,current.pool);
  }
});

test("v65 Kalecgos at Tier 5 grows Dragons +3/+3 per actual Brann Battlecry, Golden +6/+6",()=>{
  for(const [version,id,amount] of [[S15_V64_ROSTER_VERSION,"BGS_041",2],[S15_V65_ROSTER_VERSION,S15_KALECGOS_ID,3]] as const){
    for(const n of [1,3]){
      let state=eligibleRotationState(id,version);
      state=buyCopies(state,"s15-BG28_590");state=playMinion(state,"s15-BG28_590");
      state=refreshOnly(state,id,n,4);assert.equal(state.players[0].shop.length,0);
      state=refreshOnly(state,id,n,5);assert.equal(state.players[0].shop.length,n);
      for(let i=0;i<n;i++)state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
      const source=state.players[0].hand.find(c=>c.definitionId===id)!;assert.ok(source.kind==="minion");
      const scale=n===3?2:1;
      assert.deepEqual([source.attack,source.health,source.golden],[4*scale,12*scale,n===3]);
      state=playMinion(state,id);
      state=buyCopies(state,"BG_LOE_077");state=playMinion(state,"BG_LOE_077");
      const before=state.players[0].board.map(c=>[c.instanceId,c.attack,c.health,c.tribes.includes("dragon")] as const);
      state=buyCopies(state,"BG27_002");state=playMinion(state,"BG27_002");
      for(const [instance,a,h,dragon] of before){
        const after=state.players[0].board.find(c=>c.instanceId===instance)!;
        assert.deepEqual([after.attack,after.health],[a+(dragon?amount*scale*2:0),h+(dragon?amount*scale*2:0)]);
      }
      assert.deepEqual(restoreSave(state).players[0].board.map(c=>[c.attack,c.health]),state.players[0].board.map(c=>[c.attack,c.health]));
    }
  }
});

test("v65 Weaver really grows the global Undead army by +3 per spell, Golden +6; v64 unchanged",()=>{
  for(const [version,id,health,amount] of [[S15_V64_ROSTER_VERSION,"BG34_692",10,2],[S15_V65_ROSTER_VERSION,S15_WEAVER_ID,8,3]] as const){
    for(const n of [1,3]){
      let state=createGame(0x56a00,undefined,FROSTLAMP_SEASON_ID,version);
      assert.ok(state.pool[id]>0);
      state=buyCopies(state,"BG25_001");state=playMinion(state,"BG25_001");
      state=refreshOnly(state,id,n,5);assert.equal(state.players[0].shop.length,0);
      state=refreshOnly(state,id,n,6);assert.equal(state.players[0].shop.length,n);
      for(let i=0;i<n;i++)state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
      const source=state.players[0].hand.find(c=>c.definitionId===id)!;assert.ok(source.kind==="minion");
      const scale=n===3?2:1;
      assert.deepEqual([source.attack,source.health,source.golden],[3*scale,health*scale,n===3]);
      state=playMinion(state,id);
      state=buyCopies(state,"BG25_013"); // keep a second Undead in hand
      const hand=state.players[0].hand.find(c=>c.definitionId==="BG25_013")!;assert.ok(hand.kind==="minion");
      const before=state.players[0].board.map(c=>[c.instanceId,c.attack,c.health,c.tribes.includes("undead")] as const);
      const prior=state.players[0].undeadArmyAttackBonus;
      state=spellOnly(state,"tavern-spell-careful-investment",3);
      const offer=state.players[0].spellShop!;assert.ok(offer);
      state=gameReducer(state,{type:"BUY_TAVERN_SPELL",spellInstanceId:offer.instanceId});
      const spell=state.players[0].hand.find(c=>c.definitionId==="tavern-spell-careful-investment")!;
      state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:spell.instanceId});
      assert.equal(state.players[0].undeadArmyAttackBonus,prior+amount*scale);
      for(const [instance,a,h,undead] of before){
        const after=state.players[0].board.find(c=>c.instanceId===instance)!;
        assert.deepEqual([after.attack,after.health],[a+(undead?amount*scale:0),h]);
      }
      const after=state.players[0].hand.find(c=>c.instanceId===hand.instanceId)!;assert.ok(after.kind==="minion");
      assert.deepEqual([after.attack,after.health],[hand.attack+amount*scale,hand.health]);
      state=buyCopies(state,"BG25_022");
      const added=state.players[0].hand.find(c=>c.definitionId==="BG25_022")!;assert.ok(added.kind==="minion");
      assert.equal(added.attack,getMinionDefinition("BG25_022").attack+prior+amount*scale);
      assert.equal(restoreSave(state).players[0].undeadArmyAttackBonus,prior+amount*scale);
    }
  }
});

test("v66 rotates only the two growth prints with previous minion/spell pools and save eligibility intact",()=>{
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(0x651,undefined,season,S15_V65_ROSTER_VERSION);
    const current=createGame(0x651,undefined,season,S15_V66_ROSTER_VERSION);
    assert.deepEqual(Object.keys(old.pool).filter(id=>!Object.hasOwn(current.pool,id)).sort(),["BG34_856","BG34_865"]);
    assert.deepEqual(Object.keys(current.pool).filter(id=>!Object.hasOwn(old.pool,id)).sort(),[S15_WAVELING_ID,S15_DJINN_ID].sort());
    assert.deepEqual(old.spellPool,current.spellPool);
    for(const id of [S15_WAVELING_ID,S15_DJINN_ID]){const future=structuredClone(old);future.pool[id]=1;assert.equal(normalizePersistedGameState(future),null);}
    for(const id of ["BG34_856","BG34_865"]){const retired=structuredClone(current);retired.pool[id]=1;assert.equal(normalizePersistedGameState(retired),null);}
    assert.deepEqual(restoreSave(old).pool,old.pool);assert.deepEqual(restoreSave(current).pool,current.pool);
  }
});


test("v66 Elementals have legal tier and true golden acquisition; Djinn installs only future refresh pulses",()=>{
  for(const [version,id,tier,attack,health,amount] of [
    [S15_V65_ROSTER_VERSION,"BG34_856",3,6,1,3],
    [S15_V66_ROSTER_VERSION,S15_WAVELING_ID,3,3,1,6],
    [S15_V65_ROSTER_VERSION,"BG34_865",4,4,4,7],
    [S15_V66_ROSTER_VERSION,S15_DJINN_ID,4,5,5,10],
  ] as const){
    for(const n of [1,3]){
      let state=eligibleRotationState(id,version);
      state=refreshOnly(state,id,n,tier-1);assert.equal(state.players[0].shop.length,0);
      state=refreshOnly(state,id,n,tier);assert.equal(state.players[0].shop.length,n);
      for(let i=0;i<n;i++)state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
      const card=state.players[0].hand.find(c=>c.definitionId===id)!;
      assert.ok(card.kind==="minion");const scale=n===3?2:1;
      assert.deepEqual([card.attack,card.health,card.golden],[attack*scale,health*scale,n===3]);
      const prior=structuredClone(state.players[0].rideTheWindBuffs);
      state=playMinion(state,id);
      const expected=tier===4?[...prior,...Array.from({length:scale},()=>({attack:amount,health:amount}))]:prior;
      assert.deepEqual(state.players[0].rideTheWindBuffs,expected);
      assert.deepEqual(restoreSave(state).players[0].rideTheWindBuffs,expected);
    }
  }
});

test("v67 rotates only the two growth prints with previous minion/spell pools and save eligibility intact",()=>{
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(0x651,undefined,season,S15_V66_ROSTER_VERSION);
    const current=createGame(0x651,undefined,season,S15_V67_ROSTER_VERSION);
    assert.deepEqual(Object.keys(old.pool).filter(id=>!Object.hasOwn(current.pool,id)).sort(),["BG34_690","BG35_152"]);
    assert.deepEqual(Object.keys(current.pool).filter(id=>!Object.hasOwn(old.pool,id)).sort(),[S15_VOID_PUP_TRAINER_ID,S15_PLAGUERUNNER_ID].sort());
    assert.deepEqual(old.spellPool,current.spellPool);
    for(const id of [S15_VOID_PUP_TRAINER_ID,S15_PLAGUERUNNER_ID]){const future=structuredClone(old);future.pool[id]=1;assert.equal(normalizePersistedGameState(future),null);}
    for(const id of ["BG34_690","BG35_152"]){const retired=structuredClone(current);retired.pool[id]=1;assert.equal(normalizePersistedGameState(retired),null);}
    assert.deepEqual(restoreSave(old).pool,old.pool);assert.deepEqual(restoreSave(current).pool,current.pool);
  }
});



test("v67 Demon and Undead are recruited at exact tiers, reach printed golden stats and retain actual growth",()=>{
  for(const [version,id,tier,attack,health,amount] of [
    [S15_V66_ROSTER_VERSION,"BG35_152",5,7,7,3],
    [S15_V67_ROSTER_VERSION,S15_VOID_PUP_TRAINER_ID,5,5,5,5],
    [S15_V66_ROSTER_VERSION,"BG34_690",4,4,2,2],
    [S15_V67_ROSTER_VERSION,S15_PLAGUERUNNER_ID,4,6,3,3],
  ] as const){
    for(const n of [1,3]){
      let state=eligibleRotationState(id,version);
      state=refreshOnly(state,id,n,tier-1);assert.equal(state.players[0].shop.length,0);
      state=refreshOnly(state,id,n,tier);assert.equal(state.players[0].shop.length,n);
      for(let i=0;i<n;i++)state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
      const card=state.players[0].hand.find(c=>c.definitionId===id)!;
      assert.ok(card.kind==="minion");const scale=n===3?2:1;
      assert.deepEqual([card.attack,card.health,card.golden],[attack*scale,health*scale,n===3]);
      const prior=structuredClone(state.players[0].tavernTierBuffs);
      state=playMinion(state,id);
      const expected=tier===5?[...prior,{maximumTier:3,attack:amount*scale,health:amount*scale}]:prior;
      assert.deepEqual(state.players[0].tavernTierBuffs,expected);
      assert.deepEqual(restoreSave(state).players[0].tavernTierBuffs,expected);
    }
  }
});

test("v68 rotates only the two growth prints with previous minion/spell pools and save eligibility intact",()=>{
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(0x651,undefined,season,S15_V67_ROSTER_VERSION);
    const current=createGame(0x651,undefined,season,S15_V68_ROSTER_VERSION);
    assert.deepEqual(Object.keys(old.pool).filter(id=>!Object.hasOwn(current.pool,id)).sort(),["BG32_822","BG35_602"]);
    assert.deepEqual(Object.keys(current.pool).filter(id=>!Object.hasOwn(old.pool,id)).sort(),[S15_LEVIATHAN_ID,S15_EVOKER_ID].sort());
    assert.deepEqual(old.spellPool,current.spellPool);
    for(const id of [S15_LEVIATHAN_ID,S15_EVOKER_ID]){const future=structuredClone(old);future.pool[id]=1;assert.equal(normalizePersistedGameState(future),null);}
    for(const id of ["BG32_822","BG35_602"]){const retired=structuredClone(current);retired.pool[id]=1;assert.equal(normalizePersistedGameState(retired),null);}
    assert.deepEqual(restoreSave(old).pool,old.pool);assert.deepEqual(restoreSave(current).pool,current.pool);
  }
});




test("v68 Beast and Dragon new prints have exact real shop tier, golden acquisition and save values",()=>{
  for(const [version,id,tier,attack,health] of [
    [S15_V67_ROSTER_VERSION,"BG35_602",5,3,8],
    [S15_V68_ROSTER_VERSION,S15_LEVIATHAN_ID,5,3,9],
    [S15_V67_ROSTER_VERSION,"BG32_822",6,8,5],
    [S15_V68_ROSTER_VERSION,S15_EVOKER_ID,6,8,6],
  ] as const){
    for(const n of [1,3]){
      let state=eligibleRotationState(id,version);
      state=refreshOnly(state,id,n,tier-1);assert.equal(state.players[0].shop.length,0);
      state=refreshOnly(state,id,n,tier);assert.equal(state.players[0].shop.length,n);
      for(let i=0;i<n;i++)state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
      const card=state.players[0].hand.find(c=>c.definitionId===id)!;
      assert.ok(card.kind==="minion");const scale=n===3?2:1;
      assert.deepEqual([card.attack,card.health,card.golden],[attack*scale,health*scale,n===3]);
      state=playMinion(state,id);
      const after=restoreSave(state).players[0].board.find(c=>c.definitionId===id)!;
      assert.deepEqual([after.attack,after.health,after.golden],[attack*scale,health*scale,n===3]);
    }
  }
});

test("v69 rotates only the two gold-spending prints with previous minion/spell pools and save eligibility intact",()=>{
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(0x651,undefined,season,S15_V68_ROSTER_VERSION);
    const current=createGame(0x651,undefined,season,S15_V69_ROSTER_VERSION);
    assert.deepEqual(Object.keys(old.pool).filter(id=>!Object.hasOwn(current.pool,id)).sort(),["BG26_810","BG33_823"]);
    assert.deepEqual(Object.keys(current.pool).filter(id=>!Object.hasOwn(old.pool,id)).sort(),[S15_COURIER_ID,S15_ROGERS_ID].sort());
    assert.deepEqual(old.spellPool,current.spellPool);
    for(const id of [S15_COURIER_ID,S15_ROGERS_ID]){const future=structuredClone(old);future.pool[id]=1;assert.equal(normalizePersistedGameState(future),null);}
    for(const id of ["BG26_810","BG33_823"]){const retired=structuredClone(current);retired.pool[id]=1;assert.equal(normalizePersistedGameState(retired),null);}
    assert.deepEqual(restoreSave(old).pool,old.pool);assert.deepEqual(restoreSave(current).pool,current.pool);
  }
});




test("v69 Pirate new prints have exact real shop tier, golden acquisition and save values",()=>{
  for(const [version,id,tier,attack,health] of [
    [S15_V68_ROSTER_VERSION,"BG26_810",3,3,6],
    [S15_V69_ROSTER_VERSION,S15_COURIER_ID,4,2,5],
    [S15_V68_ROSTER_VERSION,"BG33_823",6,4,5],
    [S15_V69_ROSTER_VERSION,S15_ROGERS_ID,6,6,10],
  ] as const){
    for(const n of [1,3]){
      let state=createGame(123,undefined,FROSTLAMP_SEASON_ID,version);
      assert.ok(state.pool[id]>0);
      state=refreshOnly(state,id,n,tier-1);assert.equal(state.players[0].shop.length,0);
      state=refreshOnly(state,id,n,tier);assert.equal(state.players[0].shop.length,n);
      for(let i=0;i<n;i++)state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
      const card=state.players[0].hand.find(c=>c.definitionId===id)!;
      assert.ok(card.kind==="minion");const scale=n===3?2:1;
      assert.deepEqual([card.attack,card.health,card.golden],[attack*scale,health*scale,n===3]);
      state=playMinion(state,id);
      const after=restoreSave(state).players[0].board.find(c=>c.definitionId===id)!;
      assert.deepEqual([after.attack,after.health,after.golden],[attack*scale,health*scale,n===3]);
    }
  }
});

test("v70 rotates only the two gem-growth prints with previous minion/spell pools and save eligibility intact",()=>{
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(0x651,undefined,season,S15_V69_ROSTER_VERSION);
    const current=createGame(0x651,undefined,season,S15_V70_ROSTER_VERSION);
    assert.deepEqual(Object.keys(old.pool).filter(id=>!Object.hasOwn(current.pool,id)).sort(),["BG33_885","BG35_431"]);
    assert.deepEqual(Object.keys(current.pool).filter(id=>!Object.hasOwn(old.pool,id)).sort(),[S15_SHAMAN_ID,S15_REFINER_ID].sort());
    assert.deepEqual(old.spellPool,current.spellPool);
    for(const id of [S15_SHAMAN_ID,S15_REFINER_ID]){const future=structuredClone(old);future.pool[id]=1;assert.equal(normalizePersistedGameState(future),null);}
    for(const id of ["BG33_885","BG35_431"]){const retired=structuredClone(current);retired.pool[id]=1;assert.equal(normalizePersistedGameState(retired),null);}
    assert.deepEqual(restoreSave(old).pool,old.pool);assert.deepEqual(restoreSave(current).pool,current.pool);
  }
});




test("v70 Quilboar new prints have exact real shop tier, golden acquisition and save values",()=>{
  for(const [version,id,tier,attack,health] of [
    [S15_V69_ROSTER_VERSION,"BG35_431",6,4,5],
    [S15_V70_ROSTER_VERSION,S15_SHAMAN_ID,6,4,8],
    [S15_V69_ROSTER_VERSION,"BG33_885",6,3,11],
    [S15_V70_ROSTER_VERSION,S15_REFINER_ID,5,4,9],
  ] as const){
    for(const n of [1,3]){
      let state=eligibleRotationState(id,version);
      assert.ok(state.pool[id]>0);
      state=refreshOnly(state,id,n,tier-1);assert.equal(state.players[0].shop.length,0);
      state=refreshOnly(state,id,n,tier);assert.equal(state.players[0].shop.length,n);
      for(let i=0;i<n;i++)state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
      const card=state.players[0].hand.find(c=>c.definitionId===id)!;
      assert.ok(card.kind==="minion");const scale=n===3?2:1;
      assert.deepEqual([card.attack,card.health,card.golden],[attack*scale,health*scale,n===3]);
      state=playMinion(state,id);
      const after=restoreSave(state).players[0].board.find(c=>c.definitionId===id)!;
      assert.deepEqual([after.attack,after.health,after.golden],[attack*scale,health*scale,n===3]);
    }
  }
});

test("v71 rotates only the two adjacent and choice growth prints with previous minion/spell pools and save eligibility intact",()=>{
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(0x651,undefined,season,S15_V70_ROSTER_VERSION);
    const current=createGame(0x651,undefined,season,S15_V71_ROSTER_VERSION);
    assert.deepEqual(Object.keys(old.pool).filter(id=>!Object.hasOwn(current.pool,id)).sort(),["BG32_235","BG32_237"]);
    assert.deepEqual(Object.keys(current.pool).filter(id=>!Object.hasOwn(old.pool,id)).sort(),[S15_SYLVAR_ID,S15_BOTANIST_ID].sort());
    assert.deepEqual(old.spellPool,current.spellPool);
    for(const id of [S15_SYLVAR_ID,S15_BOTANIST_ID]){const future=structuredClone(old);future.pool[id]=1;assert.equal(normalizePersistedGameState(future),null);}
    for(const id of ["BG32_235","BG32_237"]){const retired=structuredClone(current);retired.pool[id]=1;assert.equal(normalizePersistedGameState(retired),null);}
    assert.deepEqual(restoreSave(old).pool,old.pool);assert.deepEqual(restoreSave(current).pool,current.pool);
  }
});




test("v71 Pirate and Botanist new prints have exact real shop tier, golden acquisition and save values",()=>{
  for(const [version,id,tier,attack,health] of [
    [S15_V70_ROSTER_VERSION,"BG32_235",2,1,2],
    [S15_V71_ROSTER_VERSION,S15_SYLVAR_ID,3,3,5],
    [S15_V70_ROSTER_VERSION,"BG32_237",2,3,4],
    [S15_V71_ROSTER_VERSION,S15_BOTANIST_ID,3,4,5],
  ] as const){
    for(const n of [1,3]){
      let state=createGame(123,undefined,FROSTLAMP_SEASON_ID,version);
      assert.ok(state.pool[id]>0);
      state=refreshOnly(state,id,n,tier-1);assert.equal(state.players[0].shop.length,0);
      state=refreshOnly(state,id,n,tier);assert.equal(state.players[0].shop.length,n);
      for(let i=0;i<n;i++)state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
      const card=state.players[0].hand.find(c=>c.definitionId===id)!;
      assert.ok(card.kind==="minion");const scale=n===3?2:1;
      assert.deepEqual([card.attack,card.health,card.golden],[attack*scale,health*scale,n===3]);
      state=playMinion(state,id);
      state=restoreSave(state);
      if(id==="BG32_237"||id===S15_BOTANIST_ID){
        const pending=state.pendingInteraction;
        assert.ok(pending?.kind==="minionChoice");assert.equal(pending.definitionId,id);
        const before=state.players[0].tavernSpellAttackBonus;
        state=gameReducer(state,{type:"RESOLVE_INTERACTION",interactionId:pending.interactionId,optionInstanceId:pending.optionIds[0]});
        assert.equal(state.pendingInteraction,null);
        assert.equal(state.players[0].tavernSpellAttackBonus-before,(id===S15_BOTANIST_ID?2:1)*scale);
      }
      const after=state.players[0].board.find(c=>c.definitionId===id)!;
      assert.deepEqual([after.attack,after.health,after.golden],[attack*scale,health*scale,n===3]);
    }
  }
});
test("v72 rotates only Rewinder and Forager with previous minion/spell pools and save eligibility intact",()=>{
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(0x651,undefined,season,S15_V71_ROSTER_VERSION);
    const current=createGame(0x651,undefined,season,S15_V72_ROSTER_VERSION);
    assert.deepEqual(Object.keys(old.pool).filter(id=>!Object.hasOwn(current.pool,id)).sort(),["BG26_174","BG27_556"]);
    assert.deepEqual(Object.keys(current.pool).filter(id=>!Object.hasOwn(old.pool,id)).sort(),[S15_REWINDER_ID,S15_FORAGER_ID].sort());
    assert.deepEqual(old.spellPool,current.spellPool);
    for(const id of [S15_REWINDER_ID,S15_FORAGER_ID]){const future=structuredClone(old);future.pool[id]=1;assert.equal(normalizePersistedGameState(future),null);}
    for(const id of ["BG26_174","BG27_556"]){const retired=structuredClone(current);retired.pool[id]=1;assert.equal(normalizePersistedGameState(retired),null);}
    assert.deepEqual(restoreSave(old).pool,old.pool);assert.deepEqual(restoreSave(current).pool,current.pool);
  }
});





test("v72 Rewinder and Forager actual shop tier, triples and saved stats",()=>{
  for(const [version,id,tier,attack,health] of [
    [S15_V71_ROSTER_VERSION,"BG26_174",2,4,1],
    [S15_V72_ROSTER_VERSION,S15_REWINDER_ID,2,4,2],
    [S15_V71_ROSTER_VERSION,"BG27_556",4,5,6],
    [S15_V72_ROSTER_VERSION,S15_FORAGER_ID,3,4,5],
  ] as const){
    for(const copies of [1,3]){
      let state=eligibleRotationState(id,version);
      state=refreshOnly(state,id,copies,tier-1);assert.equal(state.players[0].shop.length,0);
      state=refreshOnly(state,id,copies,tier);assert.equal(state.players[0].shop.length,copies);
      for(let i=0;i<copies;i++)state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
      const card=state.players[0].hand.find(c=>c.definitionId===id)!;
      assert.ok(card.kind==="minion");const scale=copies===3?2:1;
      assert.deepEqual([card.attack,card.health,card.golden],[attack*scale,health*scale,copies===3]);
      state=restoreSave(playMinion(state,id));
      const after=state.players[0].board.find(c=>c.definitionId===id)!;
      assert.deepEqual([after.attack,after.health,after.golden],[attack*scale,health*scale,copies===3]);
    }
  }
});
test("v73 rotates only Tomb Raider and Goldrinn with previous minion/spell pools and save eligibility intact",()=>{
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(0x651,undefined,season,S15_V72_ROSTER_VERSION);
    const current=createGame(0x651,undefined,season,S15_V73_ROSTER_VERSION);
    assert.deepEqual(Object.keys(old.pool).filter(id=>!Object.hasOwn(current.pool,id)).sort(),["BG30_129","BGS_018"]);
    assert.deepEqual(Object.keys(current.pool).filter(id=>!Object.hasOwn(old.pool,id)).sort(),[S15_TOMB_RAIDER_ID,S15_GOLDRINN_ID].sort());
    assert.deepEqual(old.spellPool,current.spellPool);
    for(const id of [S15_TOMB_RAIDER_ID,S15_GOLDRINN_ID]){const future=structuredClone(old);future.pool[id]=1;assert.equal(normalizePersistedGameState(future),null);}
    for(const id of ["BG30_129","BGS_018"]){const retired=structuredClone(current);retired.pool[id]=1;assert.equal(normalizePersistedGameState(retired),null);}
    assert.deepEqual(restoreSave(old).pool,old.pool);assert.deepEqual(restoreSave(current).pool,current.pool);
  }
});





test("v73 Tomb Raider and Goldrinn actual shop tier, triples and saved stats",()=>{
  for(const [version,id,tier,attack,health] of [
    [S15_V72_ROSTER_VERSION,"BG30_129",5,4,10],
    [S15_V73_ROSTER_VERSION,S15_TOMB_RAIDER_ID,6,4,10],
    [S15_V72_ROSTER_VERSION,"BGS_018",6,8,8],
    [S15_V73_ROSTER_VERSION,S15_GOLDRINN_ID,6,6,6],
  ] as const){
    for(const copies of [1,3]){
      let state=eligibleRotationState(id,version);
      state=refreshOnly(state,id,copies,tier-1);assert.equal(state.players[0].shop.length,0);
      state=refreshOnly(state,id,copies,tier);assert.equal(state.players[0].shop.length,copies);
      for(let i=0;i<copies;i++)state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
      const card=state.players[0].hand.find(c=>c.definitionId===id)!;
      assert.ok(card.kind==="minion");const scale=copies===3?2:1;
      assert.deepEqual([card.attack,card.health,card.golden],[attack*scale,health*scale,copies===3]);
      state=restoreSave(playMinion(state,id));
      const after=state.players[0].board.find(c=>c.definitionId===id)!;
      assert.deepEqual([after.attack,after.health,after.golden],[attack*scale,health*scale,copies===3]);
    }
  }
});

test("v74 adds two eligible returning recruits, never pools the generated Cubling or historical token",()=>{
  const added=["s15-BG19_010","s15-BG26_800"];
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const covered=new Set<string>();
    for(let seed=0x740;seed<0x750;seed++){
      const old=createGame(seed,undefined,season,S15_V73_ROSTER_VERSION);
      const current=createGame(seed,undefined,season,S15_V74_ROSTER_VERSION);
      assert.deepEqual(Object.keys(old.pool).filter(id=>!Object.hasOwn(current.pool,id)),[]);
      const newIds=Object.keys(current.pool).filter(id=>!Object.hasOwn(old.pool,id));
      for(const id of newIds){assert.ok(added.includes(id));covered.add(id);}
      assert.deepEqual(Object.keys(old.spellPool),Object.keys(current.spellPool));
      assert.deepEqual(restoreSave(old).pool,old.pool);
      assert.deepEqual(restoreSave(current).pool,current.pool);
      for(const id of [...added,"s15-BG26_800t"]){const future=structuredClone(old);future.pool[id]=1;assert.equal(normalizePersistedGameState(future),null);}
      assert.ok(!Object.hasOwn(current.pool,"s15-BG26_800t"));
      for(const id of ["live-sewer-rat-token","live-half-shell-token"]){assert.equal(current.pool[id],0);}
      const forged=structuredClone(current);forged.pool["s15-BG26_800t"]=1;assert.equal(normalizePersistedGameState(forged),null);
    }
    assert.deepEqual([...covered].sort(),added.sort());
  }
});

test("v74 exact normal and golden returning minions through actual shop, triple and restored save",()=>{
  for(const [id,tier,attack,health] of [["s15-BG19_010",2,3,2],["s15-BG26_800",1,4,1]] as const){
    for(const copies of [1,3]){
      let state=eligibleRotationState(id,S15_V74_ROSTER_VERSION);
      if(tier>1){state=refreshOnly(state,id,copies,tier-1);assert.equal(state.players[0].shop.length,0);}
      state=refreshOnly(state,id,copies,tier);
      assert.equal(state.players[0].shop.length,copies);
      for(let i=0;i<copies;i++)state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
      const card=state.players[0].hand.find(c=>c.definitionId===id)!;
      assert.ok(card.kind==="minion");const scale=copies===3?2:1;
      assert.deepEqual([card.attack,card.health,card.golden,card.poolCopies],[attack*scale,health*scale,copies===3,copies]);
      state=restoreSave(playMinion(state,id));
      const after=state.players[0].board.find(c=>c.definitionId===id)!;
      assert.deepEqual([after.attack,after.health,after.golden,after.poolCopies],[attack*scale,health*scale,copies===3,copies]);
    }
  }
});

test("v75 adds only the two ordinary resource minions and preserves prior saved pool eligibility",()=>{
  const added=["s15-BG27_000","s15-BG32_820"];
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(0x751,undefined,season,S15_V74_ROSTER_VERSION);
    const current=createGame(0x751,undefined,season,S15_V75_ROSTER_VERSION);
    assert.deepEqual(Object.keys(old.pool).filter(id=>!Object.hasOwn(current.pool,id)),[]);
    assert.deepEqual(Object.keys(current.pool).filter(id=>!Object.hasOwn(old.pool,id)).sort(),added.sort());
    assert.deepEqual(Object.keys(old.spellPool),Object.keys(current.spellPool));
    assert.deepEqual(restoreSave(old).pool,old.pool);
    assert.deepEqual(restoreSave(current).pool,current.pool);
    for(const id of added){const future=structuredClone(old);future.pool[id]=1;assert.equal(normalizePersistedGameState(future),null);}
    assert.ok(!Object.hasOwn(current.pool,"s15-BG26_800t"));
  }
});
test("v75 ordinary and golden resource recruits: shop tier, real triple, battlecry and saved spell use",()=>{
  for(const [id,tier,attack,health,spellId,count] of [
    ["s15-BG27_000",3,2,2,"tavern-spell-fortify",2],
    ["s15-BG32_820",5,5,5,"tavern-spell-shiny-ring",1],
  ] as const){
    for(const copies of [1,3]){
      let state=eligibleRotationState(id,S15_V75_ROSTER_VERSION);
      state=refreshOnly(state,id,copies,tier-1);assert.equal(state.players[0].shop.length,0);
      state=refreshOnly(state,id,copies,tier);assert.equal(state.players[0].shop.length,copies);
      for(let i=0;i<copies;i++)state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
      const card=state.players[0].hand.find(c=>c.definitionId===id)!;assert.ok(card.kind==="minion");
      const scale=copies===3?2:1;
      assert.deepEqual([card.attack,card.health,card.golden,card.poolCopies],[attack*scale,health*scale,copies===3,copies]);
      state=restoreSave(playMinion(state,id));
      const human=state.players[0],after=human.board.find(c=>c.definitionId===id)!;
      assert.deepEqual([after.attack,after.health,after.golden],[attack*scale,health*scale,copies===3]);
      const spells=human.hand.filter(c=>c.definitionId===spellId);
      assert.equal(spells.length,count*scale);
      assert.ok(spells.every(c=>c.kind==="tavernSpell"));
      state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:spells[0].instanceId,...(id==="s15-BG27_000"?{targetInstanceId:after.instanceId}:{})});
      const grown=state.players[0].board.find(c=>c.instanceId===after.instanceId)!;
      assert.ok(grown.health>after.health);
      if(id==="s15-BG27_000")assert.equal(grown.taunt,true);
    }
  }
});

test("v75 Firescale Hoarder's actual normal and golden Deathrattle supplies persistent Shiny Rings",()=>{
  for(const copies of [1,3]){
    let state=buyCopies(eligibleRotationState("s15-BG32_820",S15_V75_ROSTER_VERSION),"s15-BG32_820",copies);
    state=playMinion(state,"s15-BG32_820");
    const human=state.players[0],enemy=state.players[1];
    human.hand=[];human.heroPowerId=null;human.trinketIds=[];human.health=40;
    const available=enemy.shop.find(card=>card.attack>0)!;assert.ok(available);
    enemy.board=[{...structuredClone(available),attack:200,health:200,taunt:true,divineShield:false,reborn:false}];
    enemy.shop=[];enemy.hand=[];enemy.gold=0;enemy.heroPowerId=null;enemy.trinketIds=[];enemy.health=40;
    for(const p of state.players.slice(2)){p.alive=false;p.health=0;p.board=[];p.hand=[];p.shop=[];p.gold=0;}
    state=gameReducer(state,{type:"END_TURN"});
    const rings=state.players[0].hand.filter(card=>card.definitionId==="tavern-spell-shiny-ring");
    assert.equal(rings.length,copies===3?2:1);
    assert.equal(restoreSave(state).players[0].hand.filter(c=>c.definitionId==="tavern-spell-shiny-ring").length,rings.length);
  }
});

test("v76 adds only two eligible returning resource recruits and retains previous saves",()=>{
  const added=["s15-BG32_860","s15-BG35_432"];
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(0x761,undefined,season,S15_V75_ROSTER_VERSION);
    const current=createGame(0x761,undefined,season,S15_V76_ROSTER_VERSION);
    assert.deepEqual(Object.keys(old.pool).filter(id=>!Object.hasOwn(current.pool,id)),[]);
    assert.deepEqual(Object.keys(current.pool).filter(id=>!Object.hasOwn(old.pool,id)).sort(),added.sort());
    assert.deepEqual(Object.keys(old.spellPool),Object.keys(current.spellPool));
    assert.deepEqual(restoreSave(old).pool,old.pool);
    assert.deepEqual(restoreSave(current).pool,current.pool);
    for(const id of added){const future=structuredClone(old);future.pool[id]=1;assert.equal(normalizePersistedGameState(future),null);}
    assert.ok(!Object.hasOwn(current.pool,"s15-BG26_800t"));
  }
});
test("v76 returning recruits have exact shop tiers, normals, triples and saves",()=>{
  for(const [id,attack,health] of [["s15-BG32_860",3,3],["s15-BG35_432",4,3]] as const){
    for(const copies of [1,3]){
      let state=eligibleRotationState(id,S15_V76_ROSTER_VERSION);
      state=refreshOnly(state,id,copies,1);assert.equal(state.players[0].shop.length,0);
      state=refreshOnly(state,id,copies,2);assert.equal(state.players[0].shop.length,copies);
      for(let i=0;i<copies;i++)state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
      const card=state.players[0].hand.find(c=>c.definitionId===id)!;assert.ok(card.kind==="minion");
      const scale=copies===3?2:1;
      assert.deepEqual([card.attack,card.health,card.golden,card.poolCopies],[attack*scale,health*scale,copies===3,copies]);
      state=restoreSave(playMinion(state,id));
      const after=state.players[0].board.find(c=>c.definitionId===id)!;
      assert.deepEqual([after.attack,after.health,after.golden,after.taunt],[attack*scale,health*scale,copies===3,id==="s15-BG35_432"]);
    }
  }
});
test("v76 Shoalfin normal and golden actual sale increases permanent tavern spell counters once",()=>{
  for(const copies of [1,3]){
    const id="s15-BG32_860";
    let state=buyCopies(eligibleRotationState(id,S15_V76_ROSTER_VERSION),id,copies);
    state=restoreSave(playMinion(state,id));
    const human=state.players[0],before=[human.tavernSpellAttackBonus,human.tavernSpellHealthBonus],gold=human.gold;
    state=restoreSave(gameReducer(state,{type:"SELL_MINION",boardIndex:0}));
    assert.equal(state.players[0].gold,gold+1);
    assert.deepEqual([state.players[0].tavernSpellAttackBonus,state.players[0].tavernSpellHealthBonus],before.map(x=>x+(copies===3?2:1)));
    assert.equal(state.players[0].board.length,0);
  }
});
test("v76 Bristleback normal and golden Deathrattle gives the real taunt-for-Quilboar gems",()=>{
  for(const copies of [1,3]){
    const id="s15-BG35_432";
    let state=buyCopies(eligibleRotationState(id,S15_V76_ROSTER_VERSION),id,copies);
    state=playMinion(state,id);
    const human=state.players[0],enemy=state.players[1];
    human.hand=[];human.heroPowerId=null;human.trinketIds=[];human.health=40;
    const available=enemy.shop.find(card=>card.attack>0)!;assert.ok(available);
    enemy.board=[{...structuredClone(available),attack:200,health:200,taunt:true,divineShield:false,reborn:false}];
    enemy.shop=[];enemy.hand=[];enemy.gold=0;enemy.heroPowerId=null;enemy.trinketIds=[];enemy.health=40;
    for(const p of state.players.slice(2)){p.alive=false;p.health=0;p.board=[];p.hand=[];p.shop=[];p.gold=0;}
    state=gameReducer(state,{type:"END_TURN"});
    const gems=state.players[0].hand.filter(card=>card.kind==="bloodGem");
    assert.equal(gems.length,copies===3?2:1);
    assert.ok(gems.every(gem=>gem.bonusKeyword==="tauntForQuilboar"));
    state=restoreSave(state);
    assert.equal(state.players[0].hand.filter(c=>c.kind==="bloodGem"&&c.bonusKeyword==="tauntForQuilboar").length,gems.length);
    state=gameReducer(state,{type:"CONTINUE"});
    const target=state.players[0].board.find(c=>c.definitionId===id)!;
    target.taunt=false;
    state=gameReducer(state,{type:"CAST_BLOOD_GEM",cardInstanceId:gems[0].instanceId,targetInstanceId:target.instanceId});
    assert.equal(state.players[0].board.find(c=>c.instanceId===target.instanceId)?.taunt,true);
  }
});

test("v76 golden deathrattle only gives gems until the actual hand limit",()=>{
  let state=buyCopies(eligibleRotationState("s15-BG35_432",S15_V76_ROSTER_VERSION),"s15-BG35_432",3);
  state=playMinion(state,"s15-BG35_432");
  const human=state.players[0],enemy=state.players[1];
  human.heroPowerId=null;human.trinketIds=[];human.health=40;
  const available=enemy.shop.find(card=>card.attack>0)!;assert.ok(available);
  human.hand=Array.from({length:9},(_,i)=>({...structuredClone(available),instanceId:"fullhand-"+i,poolCopies:0}));
  enemy.board=[{...structuredClone(available),attack:200,health:200,taunt:true,divineShield:false,reborn:false}];
  enemy.shop=[];enemy.hand=[];enemy.gold=0;enemy.heroPowerId=null;enemy.trinketIds=[];enemy.health=40;
  for(const p of state.players.slice(2)){p.alive=false;p.health=0;p.board=[];p.hand=[];p.shop=[];p.gold=0;}
  state=gameReducer(state,{type:"END_TURN"});
  assert.equal(state.players[0].hand.length,10);
  assert.equal(state.players[0].hand.filter(c=>c.kind==="bloodGem"&&c.bonusKeyword==="tauntForQuilboar").length,1);
  const receipts=state.lastBattle?.events.filter(e=>e.type==="cardGain"&&e.cardKind==="bloodGem");
  assert.deepEqual(receipts?.map(e=>e.cardGainResult),["added","handFull"]);
});

const V77_KEYWORDS=["divineShield","reborn","resilient","taunt","venomous","windfury"] as const;
test("v77 adds two eligible recruits, preserves previous saves and Cubling exclusion",()=>{
  const added=["s15-BG31_149","s15-BG32_332"];
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(0x771,undefined,season,S15_V76_ROSTER_VERSION);
    const current=createGame(0x771,undefined,season,S15_V77_ROSTER_VERSION);
    assert.deepEqual(Object.keys(old.pool).filter(id=>!Object.hasOwn(current.pool,id)),[]);
    assert.deepEqual(Object.keys(current.pool).filter(id=>!Object.hasOwn(old.pool,id)).sort(),added.sort());
    assert.deepEqual(Object.keys(old.spellPool),Object.keys(current.spellPool));
    assert.deepEqual(restoreSave(old).pool,old.pool);
    assert.deepEqual(restoreSave(current).pool,current.pool);
    for(const id of added){const future=structuredClone(old);future.pool[id]=1;assert.equal(normalizePersistedGameState(future),null);}
    assert.ok(!Object.hasOwn(current.pool,"s15-BG26_800t"));
  }
});
test("v77 normal and golden Bubble Gunner actually gains distinct S15 keywords through recruit and save",()=>{
  const id="s15-BG31_149",seen=new Set<string>();
  for(const n of [1,3]){
    for(let seed=0;seed<24;seed++){
      let state=buyCopies(eligibleRotationState(id,S15_V77_ROSTER_VERSION),id,n);
      const pre=state.players[0].hand.find(c=>c.definitionId===id)!;assert.ok(pre.kind==="minion");
      assert.deepEqual([pre.attack,pre.health,pre.golden],[n===3?4:2,n===3?4:2,n===3]);
      state.rngState=(0x771000+seed*58371)>>>0;
      state=restoreSave(playMinion(state,id));
      const target=state.players[0].board.find(c=>c.definitionId===id)!;
      assert.equal(target.stealth,false);assert.equal(target.poisonous,false);
      const keywords=V77_KEYWORDS.filter(k=>target[k]===true);
      assert.equal(keywords.length,n===3?2:1);
      for(const k of keywords)seen.add(k);
    }
  }
  assert.deepEqual([...seen].sort(),[...V77_KEYWORDS].sort());
});
test("v77 golden Bubble Gunner adds only a missing keyword and saturation adds none",()=>{
  const id="s15-BG31_149";
  for(const missing of [0,1]){
    let state=buyCopies(eligibleRotationState(id,S15_V77_ROSTER_VERSION),id,3);
    const card=state.players[0].hand.find(c=>c.definitionId===id)!;assert.ok(card.kind==="minion");
    for(const k of V77_KEYWORDS)card[k]=true;
    if(missing)card.resilient=false;
    state=restoreSave(playMinion(state,id));
    const target=state.players[0].board.find(c=>c.definitionId===id)!;
    assert.equal(V77_KEYWORDS.filter(k=>target[k]).length,6);
    assert.equal(target.stealth,false);
  }
});
test("v77 Sefin Apprentice actually grows and gains keywords at end of turn including saturated board",()=>{
  const id="s15-BG32_332";
  for(const n of [1,3])for(const saturated of [false,true]){
    let state=eligibleRotationState(id,S15_V77_ROSTER_VERSION);
    state=refreshOnly(state,id,n,3);assert.equal(state.players[0].shop.length,0);
    state=buyCopies(state,id,n);state=playMinion(state,id);
    const target=state.players[0].board.find(c=>c.definitionId===id)!;
    if(saturated)for(const k of V77_KEYWORDS)target[k]=true;
    isolateV57Fight(state);
    state=gameReducer(state,{type:"END_TURN"});
    const after=restoreSave(state).players[0].board.find(c=>c.definitionId===id)!;
    const expected=n===3?12:6;
    assert.deepEqual([after.attack,after.health],[expected,expected]);
    assert.equal(V77_KEYWORDS.filter(k=>after[k]).length,saturated?6:n===3?2:1);
    assert.equal(after.stealth,false);
  }
});

test("v78 adds only two six-star recruits and preserves all v77 pools, spells and historical saves",()=>{
  const added=["s15-BG22_402","s15-BG33_826"];
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(0x781,undefined,season,S15_V77_ROSTER_VERSION);
    const current=createGame(0x781,undefined,season,S15_V78_ROSTER_VERSION);
    assert.deepEqual(Object.keys(old.pool).filter(id=>!Object.hasOwn(current.pool,id)),[]);
    assert.deepEqual(Object.keys(current.pool).filter(id=>!Object.hasOwn(old.pool,id)).sort(),added.sort());
    assert.deepEqual(current.spellPool,old.spellPool);
    assert.deepEqual(restoreSave(old).pool,old.pool);assert.deepEqual(restoreSave(current).pool,current.pool);
    for(const id of added){const future=structuredClone(old);future.pool[id]=1;assert.equal(normalizePersistedGameState(future),null);}
    assert.ok(!Object.hasOwn(current.pool,"s15-BG26_800t"));
  }
  for(const id of added)for(const n of [1,3]){
    let state=createGame(1,undefined,FROSTLAMP_SEASON_ID,S15_V78_ROSTER_VERSION);assert.ok(state.pool[id]>0);
    state=refreshOnly(state,id,n,5);assert.equal(state.players[0].shop.length,0);
    state=buyCopies(state,id,n);state=playMinion(state,id);
    const card=restoreSave(state).players[0].board.find(c=>c.definitionId===id)!;
    const d=getMinionDefinition(id);assert.deepEqual([card.attack,card.health,card.golden,card.tier],[d.attack*(n===3?2:1),d.health*(n===3?2:1),n===3,6]);
  }
});

test("v78 Wizened Captain actual tavern spell casts buff only Pirates including self, golden repeats and survives save",()=>{
  const id="s15-BG33_826";
  for(const n of [1,3]){
    let state=buyCopies(createGame(1,undefined,FROSTLAMP_SEASON_ID,S15_V78_ROSTER_VERSION),id,n);
    state=playMinion(state,id);
    state=buyCopies(state,"s15-BG22_402");state=playMinion(state,"s15-BG22_402");
    state=buyCopies(state,"s15-BG33_826");state=playMinion(state,"s15-BG33_826");
    state=spellOnly(state,"tavern-spell-tavern-coin",6);
    const offer=state.players[0].spellShop!;assert.ok(offer);
    state=gameReducer(state,{type:"BUY_TAVERN_SPELL",spellInstanceId:offer.instanceId});
    const spell=state.players[0].hand.find(c=>c.definitionId===offer.definitionId)!;assert.ok(spell);
    const before=state.players[0].board.map(c=>({id:c.instanceId,a:c.attack,h:c.health,pirate:c.tribes.includes("pirate")}));
    state=restoreSave(gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:spell.instanceId}));
    for(const c of before){
      const after=state.players[0].board.find(m=>m.instanceId===c.id)!;
      const triggers=n===3?3:2;
      assert.deepEqual([after.attack,after.health],[c.a+(c.pirate?3*triggers:0),c.h+(c.pirate?2*triggers:0)]);
    }
  }
});

test("v79 adds two eligible five-star recruits, preserves v78 shops and old save compatibility",()=>{
  const added=["s15-BG31_148","s15-BG37_883"];
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(2,undefined,season,S15_V78_ROSTER_VERSION),current=createGame(2,undefined,season,S15_V79_ROSTER_VERSION);
    assert.deepEqual(Object.keys(old.pool).filter(id=>!Object.hasOwn(current.pool,id)),[]);
    assert.deepEqual(Object.keys(current.pool).filter(id=>!Object.hasOwn(old.pool,id)).sort(),added.sort());
    assert.deepEqual(current.spellPool,old.spellPool);assert.deepEqual(restoreSave(old).pool,old.pool);assert.deepEqual(restoreSave(current).pool,current.pool);
    for(const id of added){const future=structuredClone(old);future.pool[id]=1;assert.equal(normalizePersistedGameState(future),null);}
    assert.ok(!Object.hasOwn(current.pool,"s15-BG26_800t"));
  }
  for(const id of added)for(const n of [1,3]){
    let state=createGame(2,undefined,FROSTLAMP_SEASON_ID,S15_V79_ROSTER_VERSION);assert.ok(state.pool[id]>0);
    state=refreshOnly(state,id,n,4);assert.equal(state.players[0].shop.length,0);
    state=buyCopies(state,id,n);state=playMinion(state,id);
    const card=restoreSave(state).players[0].board.find(c=>c.definitionId===id)!;
    const d=getMinionDefinition(id);assert.deepEqual([card.attack,card.health,card.golden,card.tier],[d.attack*(n===3?2:1),d.health*(n===3?2:1),n===3,5]);
  }
});
test("v79 Hackerfin real recruit Battlecry counts distinct S15 keywords once across bodies, adds a base pulse",()=>{
  for(const n of [1,3])for(const zero of [false,true]){
    let state=createGame(2,undefined,FROSTLAMP_SEASON_ID,S15_V79_ROSTER_VERSION);
    state=buyCopies(state,"s15-BG37_883");state=playMinion(state,"s15-BG37_883");
    state=buyCopies(state,"s15-BG32_332");state=playMinion(state,"s15-BG32_332");
    const targets=state.players[0].board;
    for(const t of targets){for(const k of V77_KEYWORDS)t[k]=false;t.stealth=true;}
    if(!zero){targets[0].taunt=true;targets[0].windfury=true;targets[1].taunt=true;}
    state=buyCopies(state,"s15-BG31_148",n);
    const card=state.players[0].hand.find(c=>c.definitionId==="s15-BG31_148")!;assert.ok(card.kind==="minion");
    if(!zero)card.venomous=true;
    const before=state.players[0].board.map(t=>({id:t.instanceId,a:t.attack,h:t.health}));
    state=restoreSave(playMinion(state,"s15-BG31_148"));
    for(const t of before){const after=state.players[0].board.find(c=>c.instanceId===t.id)!;
      const pulses=zero?1:4,scale=n===3?2:1;assert.deepEqual([after.attack,after.health],[t.a+pulses*3*scale,t.h+pulses*2*scale]);}
    const self=state.players[0].board.find(t=>t.definitionId==="s15-BG31_148")!;assert.deepEqual([self.attack,self.health],[n===3?10:5,n===3?6:3]);
  }
});
test("v79 Wave Watcher real end turn gives only Elementals stats including self, with golden repeat and duplicate keywords",()=>{
  for(const n of [1,3])for(const zero of [false,true]){
    let state=createGame(2,undefined,FROSTLAMP_SEASON_ID,S15_V79_ROSTER_VERSION);
    state=buyCopies(state,"s15-BG37_883",n);state=playMinion(state,"s15-BG37_883");
    state=buyCopies(state,"s15-BG32_332");state=playMinion(state,"s15-BG32_332");
    const [watcher,other]=state.players[0].board;
    for(const t of [watcher,other])for(const k of V77_KEYWORDS)t[k]=false;
    if(!zero){watcher.taunt=true;other.taunt=true;other.windfury=true;}
    // The Watcher's source is leftmost and triggers before the Apprentice's gain.
    isolateV57Fight(state);
    const before=[watcher.attack,watcher.health];
    state=restoreSave(gameReducer(state,{type:"END_TURN"}));
    const after=state.players[0].board.find(c=>c.instanceId===watcher.instanceId)!;
    const pulses=(zero?1:3)* (n===3?2:1);
    assert.deepEqual([after.attack,after.health],[before[0]+4*pulses,before[1]+3*pulses]);
    const otherAfter=state.players[0].board.find(c=>c.instanceId===other.instanceId)!;
    assert.deepEqual([otherAfter.attack,otherAfter.health],[other.attack+2,other.health+2],"non-Elemental only gets its own end-turn growth");
  }
});

test("v80 three Quilboar recruits are eligible at correct tiers, golden and historical save",()=>{
  const ids=["s15-BG33_886","s15-BG20_104","s15-BG33_883"];
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const previous=createGame(2,undefined,season,S15_V79_ROSTER_VERSION),current=createGame(2,undefined,season,S15_V80_ROSTER_VERSION);
    assert.deepEqual(Object.keys(previous.pool).filter(id=>!Object.hasOwn(current.pool,id)),[]);
    assert.deepEqual(Object.keys(current.pool).filter(id=>!Object.hasOwn(previous.pool,id)).sort(),ids.sort());
    assert.deepEqual(previous.spellPool,current.spellPool);
    assert.deepEqual(restoreSave(previous).pool,previous.pool);assert.deepEqual(restoreSave(current).pool,current.pool);
    for(const id of ids){const future=structuredClone(previous);future.pool[id]=1;assert.equal(normalizePersistedGameState(future),null);}
    assert.ok(!Object.hasOwn(current.pool,"s15-BG26_800t"));
  }
  for(const id of ids)for(const n of [1,3]){
    let state=createGame(2,undefined,FROSTLAMP_SEASON_ID,S15_V80_ROSTER_VERSION);assert.ok(state.pool[id]>0);
    const d=getMinionDefinition(id);
    if(d.tier>1){state=refreshOnly(state,id,n,d.tier-1);assert.equal(state.players[0].shop.length,0);}
    state=buyCopies(state,id,n);state=playMinion(state,id);
    const actual=restoreSave(state).players[0].board.find(c=>c.definitionId===id)!;
    assert.deepEqual([actual.attack,actual.health,actual.golden,actual.tier,actual.windfury],[d.attack*(n===3?2:1),d.health*(n===3?2:1),n===3,d.tier,!!d.windfury]);
  }
});

test("v81 opening cards enter all compatible new pools, combine golden, and preserve v80 saves",()=>{
  const ids=["s15-BG36_245","s15-BG36_620"];
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const previous=createGame(2,undefined,season,S15_V80_ROSTER_VERSION),current=createGame(2,undefined,season,S15_V81_ROSTER_VERSION);
    assert.deepEqual(Object.keys(previous.pool).filter(id=>!Object.hasOwn(current.pool,id)),[]);
    assert.deepEqual(Object.keys(current.pool).filter(id=>!Object.hasOwn(previous.pool,id)).sort(),ids.sort());
    assert.deepEqual(previous.spellPool,current.spellPool);
    assert.deepEqual(restoreSave(previous).pool,previous.pool);assert.deepEqual(restoreSave(current).pool,current.pool);
    for(const id of ids){const future=structuredClone(previous);future.pool[id]=1;assert.equal(normalizePersistedGameState(future),null);}
  }
  for(const id of ids)for(const n of [1,3]){
    let state=createGame(2,undefined,FROSTLAMP_SEASON_ID,S15_V81_ROSTER_VERSION);
    assert.ok(state.pool[id]>0);
    const d=getMinionDefinition(id);assert.equal(d.tier,4);
    state=refreshOnly(state,id,n,3);assert.equal(state.players[0].shop.length,0);
    state=buyCopies(state,id,n);state=playMinion(state,id);
    const actual=restoreSave(state).players[0].board.find(c=>c.definitionId===id)!;
    assert.deepEqual([actual.attack,actual.health,actual.golden,actual.tier,actual.taunt],[d.attack*(n===3?2:1),d.health*(n===3?2:1),n===3,d.tier,!!d.taunt]);
  }
});

test("v82 Young Murk-Eye enters all compatible pools at six, combines golden and preserves v81",()=>{
  const id="s15-BG22_403";
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const prior=createGame(2,undefined,season,S15_V81_ROSTER_VERSION),current=createGame(2,undefined,season,S15_V82_ROSTER_VERSION);
    assert.deepEqual(Object.keys(prior.pool).filter(id=>!Object.hasOwn(current.pool,id)),[]);
    assert.deepEqual(Object.keys(current.pool).filter(id=>!Object.hasOwn(prior.pool,id)),[id]);
    assert.deepEqual(prior.spellPool,current.spellPool);
    assert.deepEqual(restoreSave(prior).pool,prior.pool);assert.deepEqual(restoreSave(current).pool,current.pool);
    const future=structuredClone(prior);future.pool[id]=1;assert.equal(normalizePersistedGameState(future),null);
  }
  for(const n of [1,3]){
    let state=createGame(2,undefined,FROSTLAMP_SEASON_ID,S15_V82_ROSTER_VERSION);
    assert.ok(state.pool[id]>0);
    state=refreshOnly(state,id,n,5);assert.equal(state.players[0].shop.length,0);
    state=buyCopies(state,id,n);state=playMinion(state,id);
    const actual=restoreSave(state).players[0].board.find(c=>c.definitionId===id)!;
    assert.deepEqual([actual.attack,actual.health,actual.golden,actual.tier],[8*(n===3?2:1),5*(n===3?2:1),n===3,6]);
  }
});

test("v83 mechanical recruits enter at correct tiers, can triple, and old v82 stays compatible",()=>{
  const ids=["s15-BG31_177","s15-BG37_182"];
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const prior=createGame(2,undefined,season,S15_V82_ROSTER_VERSION),current=createGame(2,undefined,season,S15_V83_ROSTER_VERSION);
    assert.deepEqual(Object.keys(prior.pool).filter(id=>!Object.hasOwn(current.pool,id)),[]);
    assert.deepEqual(Object.keys(current.pool).filter(id=>!Object.hasOwn(prior.pool,id)).sort(),ids.sort());
    assert.deepEqual(prior.spellPool,current.spellPool);
    assert.deepEqual(restoreSave(prior).pool,prior.pool);assert.deepEqual(restoreSave(current).pool,current.pool);
    for(const id of ids){const future=structuredClone(prior);future.pool[id]=1;assert.equal(normalizePersistedGameState(future),null);}
  }
  for(const id of ids)for(const n of [1,3]){
    let state=eligibleRotationState(id,S15_V83_ROSTER_VERSION);
    assert.ok(state.pool[id]>0);
    const d=getMinionDefinition(id);
    state=refreshOnly(state,id,n,d.tier-1);assert.equal(state.players[0].shop.length,0);
    state=buyCopies(state,id,n);state=playMinion(state,id);
    const actual=restoreSave(state).players[0].board.find(c=>c.definitionId===id)!;
    assert.deepEqual([actual.attack,actual.health,actual.golden,actual.tier],[d.attack*(n===3?2:1),d.health*(n===3?2:1),n===3,d.tier]);
  }
});

test("v84 three spell growth recruits enter correct tiers, combine golden, preserve v83",()=>{
  const ids=["s15-BG33_924","s15-BG37_178","s15-BG37_323"];
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const prior=createGame(2,undefined,season,S15_V83_ROSTER_VERSION),current=createGame(2,undefined,season,S15_V84_ROSTER_VERSION);
    assert.deepEqual(Object.keys(prior.pool).filter(id=>!Object.hasOwn(current.pool,id)),[]);
    assert.deepEqual(Object.keys(current.pool).filter(id=>!Object.hasOwn(prior.pool,id)).sort(),ids.sort());
    assert.deepEqual(prior.spellPool,current.spellPool);
    assert.deepEqual(restoreSave(prior).pool,prior.pool);assert.deepEqual(restoreSave(current).pool,current.pool);
    for(const id of ids){const future=structuredClone(prior);future.pool[id]=1;assert.equal(normalizePersistedGameState(future),null);}
  }
  for(const id of ids)for(const n of [1,3]){
    let state=eligibleRotationState(id,S15_V84_ROSTER_VERSION);
    assert.ok(state.pool[id]>0);
    const d=getMinionDefinition(id);state=refreshOnly(state,id,n,d.tier-1);assert.equal(state.players[0].shop.length,0);
    state=buyCopies(state,id,n);state=playMinion(state,id);
    const actual=restoreSave(state).players[0].board.find(c=>c.definitionId===id)!;
    assert.deepEqual([actual.attack,actual.health,actual.golden,actual.tier],[d.attack*(n===3?2:1),d.health*(n===3?2:1),n===3,d.tier]);
  }
});

test("v85 economy and growth recruits enter correct tiers and combine without altering v84",()=>{
  const ids=["s15-BG28_707","s15-BG36_204"];
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const prior=createGame(2,undefined,season,S15_V84_ROSTER_VERSION),current=createGame(2,undefined,season,S15_V85_ROSTER_VERSION);
    assert.deepEqual(Object.keys(prior.pool).filter(id=>!Object.hasOwn(current.pool,id)),[]);
    assert.deepEqual(Object.keys(current.pool).filter(id=>!Object.hasOwn(prior.pool,id)).sort(),ids.sort());
    assert.deepEqual(prior.spellPool,current.spellPool);
    assert.deepEqual(restoreSave(prior).pool,prior.pool);assert.deepEqual(restoreSave(current).pool,current.pool);
    for(const id of ids){const future=structuredClone(prior);future.pool[id]=1;assert.equal(normalizePersistedGameState(future),null);}
  }
  for(const id of ids)for(const n of [1,3]){
    let state=eligibleRotationState(id,S15_V85_ROSTER_VERSION);
    assert.ok(state.pool[id]>0);
    const d=getMinionDefinition(id);
    state=refreshOnly(state,id,n,d.tier-1);assert.equal(state.players[0].shop.length,0);
    state=buyCopies(state,id,n);state=playMinion(state,id);
    const actual=restoreSave(state).players[0].board.find(c=>c.definitionId===id)!;
    assert.deepEqual([actual.attack,actual.health,actual.golden,actual.tier],[d.attack*(n===3?2:1),d.health*(n===3?2:1),n===3,d.tier]);
  }
});

test("v86 Freebooter enters its real tier, combines and preserves v85",()=>{
  const id="s15-BG37_033";
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const prior=createGame(2,undefined,season,S15_V85_ROSTER_VERSION),current=createGame(2,undefined,season,S15_V86_ROSTER_VERSION);
    assert.deepEqual(Object.keys(prior.pool).filter(id=>!Object.hasOwn(current.pool,id)),[]);
    assert.deepEqual(Object.keys(current.pool).filter(id=>!Object.hasOwn(prior.pool,id)),[id]);
    assert.deepEqual(prior.spellPool,current.spellPool);
    assert.deepEqual(restoreSave(prior).pool,prior.pool);assert.deepEqual(restoreSave(current).pool,current.pool);
    const future=structuredClone(prior);future.pool[id]=1;assert.equal(normalizePersistedGameState(future),null);
  }
  for(const n of [1,3]){
    let state=createGame(1,undefined,FROSTLAMP_SEASON_ID,S15_V86_ROSTER_VERSION);
    assert.ok(state.pool[id]>0);
    const d=getMinionDefinition(id);
    state=refreshOnly(state,id,n,d.tier-1);assert.equal(state.players[0].shop.length,0);
    state=buyCopies(state,id,n);state=playMinion(state,id);
    const actual=restoreSave(state).players[0].board.find(c=>c.definitionId===id)!;
    assert.deepEqual([actual.attack,actual.health,actual.golden,actual.tier],[d.attack*(n===3?2:1),d.health*(n===3?2:1),n===3,d.tier]);
  }
});

test("v87 Nonchalant Napper enters its real tier, combines and preserves v86",()=>{
  const id="s15-BG37_006";
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const prior=createGame(2,undefined,season,S15_V86_ROSTER_VERSION),current=createGame(2,undefined,season,S15_V87_ROSTER_VERSION);
    assert.deepEqual(Object.keys(prior.pool).filter(id=>!Object.hasOwn(current.pool,id)),[]);
    assert.deepEqual(Object.keys(current.pool).filter(id=>!Object.hasOwn(prior.pool,id)),[id]);
    assert.deepEqual(prior.spellPool,current.spellPool);
    assert.deepEqual(restoreSave(prior).pool,prior.pool);assert.deepEqual(restoreSave(current).pool,current.pool);
    const future=structuredClone(prior);future.pool[id]=1;assert.equal(normalizePersistedGameState(future),null);
  }
  for(const n of [1,3]){
    let state=createGame(1,undefined,FROSTLAMP_SEASON_ID,S15_V87_ROSTER_VERSION);
    for(let seed=2;!state.activeTribes.includes("demon")&&seed<=50;seed++)state=createGame(seed,undefined,FROSTLAMP_SEASON_ID,S15_V87_ROSTER_VERSION);
    assert.ok(state.pool[id]>0);
    const d=getMinionDefinition(id);
    state=refreshOnly(state,id,n,d.tier-1);assert.equal(state.players[0].shop.length,0);
    state=buyCopies(state,id,n);state=playMinion(state,id);
    const actual=restoreSave(state).players[0].board.find(c=>c.definitionId===id)!;
    assert.deepEqual([actual.attack,actual.health,actual.golden,actual.tier],[d.attack*(n===3?2:1),d.health*(n===3?2:1),n===3,d.tier]);
  }
});

test("v88 Shackled Shade enters its real tier, combines and preserves v87",()=>{
  const id="s15-BG37_876";
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const prior=createGame(2,undefined,season,S15_V87_ROSTER_VERSION),current=createGame(2,undefined,season,S15_V88_ROSTER_VERSION);
    assert.deepEqual(Object.keys(prior.pool).filter(id=>!Object.hasOwn(current.pool,id)),[]);
    assert.deepEqual(Object.keys(current.pool).filter(id=>!Object.hasOwn(prior.pool,id)),[id]);
    assert.deepEqual(prior.spellPool,current.spellPool);
    assert.deepEqual(restoreSave(prior).pool,prior.pool);assert.deepEqual(restoreSave(current).pool,current.pool);
    const future=structuredClone(prior);future.pool[id]=1;assert.equal(normalizePersistedGameState(future),null);
  }
  for(const n of [1,3]){
    let state=createGame(1,undefined,FROSTLAMP_SEASON_ID,S15_V88_ROSTER_VERSION);
    for(let seed=2;!state.activeTribes.includes("undead")&&seed<=50;seed++)state=createGame(seed,undefined,FROSTLAMP_SEASON_ID,S15_V88_ROSTER_VERSION);
    assert.ok(state.pool[id]>0);
    const d=getMinionDefinition(id);
    state=refreshOnly(state,id,n,d.tier-1);assert.equal(state.players[0].shop.length,0);
    state=buyCopies(state,id,n);state=playMinion(state,id);
    const actual=restoreSave(state).players[0].board.find(c=>c.definitionId===id)!;
    assert.deepEqual([actual.attack,actual.health,actual.golden,actual.tier],[d.attack*(n===3?2:1),d.health*(n===3?2:1),n===3,d.tier]);
  }
});

test("v89 Saronite Colossus enters its real tier, combines and preserves v88",()=>{
  const id="s15-BG37_039";
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const prior=createGame(2,undefined,season,S15_V88_ROSTER_VERSION),current=createGame(2,undefined,season,S15_V89_ROSTER_VERSION);
    assert.deepEqual(Object.keys(prior.pool).filter(id=>!Object.hasOwn(current.pool,id)),[]);
    assert.deepEqual(Object.keys(current.pool).filter(id=>!Object.hasOwn(prior.pool,id)),[id]);
    assert.deepEqual(prior.spellPool,current.spellPool);
    assert.deepEqual(restoreSave(prior).pool,prior.pool);assert.deepEqual(restoreSave(current).pool,current.pool);
    const future=structuredClone(prior);future.pool[id]=1;assert.equal(normalizePersistedGameState(future),null);
  }
  for(const n of [1,3]){
    let state=createGame(1,undefined,FROSTLAMP_SEASON_ID,S15_V89_ROSTER_VERSION);
    for(let seed=2;!state.activeTribes.includes("undead")&&seed<=50;seed++)state=createGame(seed,undefined,FROSTLAMP_SEASON_ID,S15_V89_ROSTER_VERSION);
    assert.ok(state.pool[id]>0);
    const d=getMinionDefinition(id);
    state=refreshOnly(state,id,n,d.tier-1);assert.equal(state.players[0].shop.length,0);
    state=buyCopies(state,id,n);state=playMinion(state,id);
    const actual=restoreSave(state).players[0].board.find(c=>c.definitionId===id)!;
    assert.deepEqual([actual.attack,actual.health,actual.golden,actual.tier],[d.attack*(n===3?2:1),d.health*(n===3?2:1),n===3,d.tier]);
  }
});


test("v90 Great Wolf Cub and Goldrinn's Blessing are versioned, with real normal and golden generation",()=>{
  const cub="s15-BG37_322",spell="s15-BG37_320";
  for (const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const prior=createGame(2,undefined,season,S15_V89_ROSTER_VERSION),current=createGame(2,undefined,season,S15_V90_ROSTER_VERSION);
    assert.deepEqual(Object.keys(current.pool).filter(id=>!Object.hasOwn(prior.pool,id)),[cub]);
    assert.deepEqual(Object.keys(prior.pool).filter(id=>!Object.hasOwn(current.pool,id)),[]);
    assert.deepEqual(Object.keys(current.spellPool).filter(id=>!Object.hasOwn(prior.spellPool,id)),[spell]);
    assert.deepEqual(Object.keys(prior.spellPool).filter(id=>!Object.hasOwn(current.spellPool,id)),[]);
    assert.deepEqual(restoreSave(prior).spellPool,prior.spellPool);
    assert.deepEqual(restoreSave(current).spellPool,current.spellPool);
    const future=structuredClone(prior);future.spellPool[spell]=1;assert.equal(normalizePersistedGameState(future),null);
    const missing=structuredClone(current);delete missing.spellPool[spell];assert.equal(normalizePersistedGameState(missing),null);
  }
  for(const copies of [1,3]){
    let state=eligibleRotationState(cub,S15_V90_ROSTER_VERSION);
    state=refreshOnly(state,cub,copies,2);assert.equal(state.players[0].shop.length,0);
    state=buyCopies(state,cub,copies);state=playMinion(state,cub);
    const player=state.players[0],body=player.board.find(c=>c.definitionId===cub)!;
    assert.deepEqual([body.attack,body.health,body.golden],[copies===3?8:4,copies===3?10:5,copies===3]);
    const spells=player.hand.filter(c=>c.definitionId===spell);
    assert.equal(spells.length,copies===3?2:1);
    assert.equal(getTavernSpellDefinition(spell).cost,1);
    for(const item of spells)state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:item.instanceId});
    state=restoreSave(state);assert.equal(state.players[0].beastArmyAttackBonus,spells.length*2);
    assert.equal(state.players[0].beastArmyHealthBonus,spells.length*2);
    assert.equal(state.players[0].board.find(c=>c.instanceId===body.instanceId)?.attack,body.attack+spells.length*2);
    state=buyCopies(state,cub);
    const newcomer=state.players[0].hand.find(c=>c.definitionId===cub);assert.ok(newcomer?.kind==="minion");
    assert.equal(newcomer.attack,4+2*spells.length);
    assert.equal(newcomer.health,5+2*spells.length);
  }
});

test("v90 Goldrinn's Blessing purchasable at tier four, buffs owned Beasts only and not non-Beasts or shop",()=>{
  const cub="s15-BG37_322",spell="s15-BG37_320";
  let state=eligibleRotationState(cub,S15_V90_ROSTER_VERSION);
  state=buyCopies(state,cub);state=playMinion(state,cub);
  const generated=state.players[0].hand.find(c=>c.definitionId===spell)!;
  state=buyCopies(state,"BG24_715");state=playMinion(state,"BG24_715");
  state=refreshOnly(state,cub,2,4);
  state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
  const boardBefore=state.players[0].board.map(c=>({id:c.instanceId,a:c.attack,h:c.health,isBeast:c.definitionId===cub}));
  const held=state.players[0].hand.find(c=>c.definitionId===cub);assert.ok(held?.kind==="minion");
  const shopBefore=structuredClone(state.players[0].shop);
  state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:generated.instanceId});
  assert.deepEqual(state.players[0].shop,shopBefore);
  for(const item of boardBefore){
    const next=state.players[0].board.find(c=>c.instanceId===item.id)!;
    assert.deepEqual([next.attack,next.health],[item.a+(item.isBeast?2:0),item.h+(item.isBeast?2:0)]);
  }
  const heldAfter=state.players[0].hand.find(c=>c.instanceId===held.instanceId);assert.ok(heldAfter?.kind==="minion");
  assert.equal(heldAfter.attack,held.attack+2);
  state=spellOnly(state,spell,3);assert.equal(state.players[0].spellShop,null);
  state=spellOnly(state,spell,4);const offer=state.players[0].spellShop!;assert.ok(offer);
  assert.equal(offer.definitionId,spell);
  assert.equal(getTavernSpellPurchaseQuote(state,"player-0",offer.instanceId)?.cost,1);
  state=gameReducer(state,{type:"BUY_TAVERN_SPELL",spellInstanceId:offer.instanceId});
  const bought=state.players[0].hand.find(c=>c.definitionId===spell)!;
  state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:bought.instanceId});
  assert.equal(restoreSave(state).players[0].beastArmyAttackBonus,4);
});


test("v90 Goldrinn's Blessing applies existing spell stat bonuses to its permanent army aura",()=>{
  const cub="s15-BG37_322",spell="s15-BG37_320";
  let state=eligibleRotationState(cub,S15_V90_ROSTER_VERSION);
  state=buyCopies(state,cub);state=playMinion(state,cub);
  const hand=state.players[0].hand.find(c=>c.definitionId===spell)!;
  state.players[0].tavernSpellAttackBonus=3;
  state.players[0].tavernSpellHealthBonus=4;
  state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:hand.instanceId});
  assert.deepEqual([state.players[0].beastArmyAttackBonus,state.players[0].beastArmyHealthBonus],[5,6]);
  assert.deepEqual([state.players[0].board[0].attack,state.players[0].board[0].health],[9,11]);
  state=buyCopies(restoreSave(state),cub);
  const future=state.players[0].hand.find(c=>c.definitionId===cub);assert.ok(future?.kind==="minion");
  assert.deepEqual([future.attack,future.health],[9,11]);
});

test("v91 Great Direwolf enters tier four and combines, with v90 preserved",()=>{
  const id="s15-BG37_327";
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(2,undefined,season,S15_V90_ROSTER_VERSION),current=createGame(2,undefined,season,S15_V91_ROSTER_VERSION);
    assert.deepEqual(Object.keys(current.pool).filter(id=>!Object.hasOwn(old.pool,id)),[id]);
    assert.deepEqual(Object.keys(old.pool).filter(id=>!Object.hasOwn(current.pool,id)),[]);
    assert.deepEqual(old.spellPool,current.spellPool);
    assert.deepEqual(restoreSave(old).pool,old.pool);assert.deepEqual(restoreSave(current).pool,current.pool);
    const invalid=structuredClone(old);invalid.pool[id]=1;assert.equal(normalizePersistedGameState(invalid),null);
  }
  for(const count of [1,3]){
    let state=eligibleRotationState(id,S15_V91_ROSTER_VERSION);
    state=refreshOnly(state,id,count,3);assert.equal(state.players[0].shop.length,0);
    state=buyCopies(state,id,count);state=playMinion(state,id);
    const actual=restoreSave(state).players[0].board.find(c=>c.definitionId===id)!;
    assert.deepEqual([actual.attack,actual.health,actual.golden,actual.tier],[count===3?12:6,count===3?12:6,count===3,4]);
  }
});

test("v92 Elder Moonbeast actual tier six shop, triple and v91 save isolation",()=>{
  const id="s15-BG37_328";
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(2,undefined,season,S15_V91_ROSTER_VERSION),current=createGame(2,undefined,season,S15_V92_ROSTER_VERSION);
    assert.deepEqual(Object.keys(current.pool).filter(id=>!Object.hasOwn(old.pool,id)),[id]);
    assert.deepEqual(Object.keys(old.pool).filter(id=>!Object.hasOwn(current.pool,id)),[]);
    assert.deepEqual(old.spellPool,current.spellPool);
    assert.deepEqual(restoreSave(old).pool,old.pool);assert.deepEqual(restoreSave(current).pool,current.pool);
    const invalid=structuredClone(old);invalid.pool[id]=1;assert.equal(normalizePersistedGameState(invalid),null);
  }
  for(const n of [1,3]){
    let state=eligibleRotationState(id,S15_V92_ROSTER_VERSION);
    state=refreshOnly(state,id,n,5);assert.equal(state.players[0].shop.length,0);
    state=buyCopies(state,id,n);state=playMinion(state,id);
    const actual=restoreSave(state).players[0].board.find(c=>c.definitionId===id)!;
    assert.deepEqual([actual.attack,actual.health,actual.golden,actual.tier],[n===3?24:12,n===3?16:8,n===3,6]);
  }
});

test("v92 Moonbeast grants permanent Beast army stats on each actual targeted cast, not other or untargeted spells",()=>{
  for(const copies of [1,3]){
    const id="s15-BG37_328",blessing="s15-BG37_320";
    let state=eligibleRotationState(id,S15_V92_ROSTER_VERSION);
    state=buyCopies(state,id,copies);state=playMinion(state,id);
    const body=state.players[0].board.find(c=>c.definitionId===id)!;
    const amount=copies===3?6:3;
    state=buyCopies(state,"s15-BG37_327");state=playMinion(state,"s15-BG37_327");
    state=buyCopies(state,"s15-BG37_322");
    const otherId=state.players[0].board.find(c=>c.definitionId==="s15-BG37_327")!.instanceId;
    function purchaseAndCast(spell:string,target?:string){
      state=spellOnly(state,spell,6);const offer=state.players[0].spellShop;assert.ok(offer);
      state=gameReducer(state,{type:"BUY_TAVERN_SPELL",spellInstanceId:offer.instanceId});
      const card=state.players[0].hand.find(c=>c.definitionId===spell)!;assert.ok(card);
      state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:card.instanceId,...(target?{targetInstanceId:target}:{})});
    }
    purchaseAndCast("tavern-spell-fortify",otherId);
    assert.equal(state.players[0].beastArmyAttackBonus??0,0);
    purchaseAndCast(blessing);
    assert.equal(state.players[0].beastArmyAttackBonus,2);
    purchaseAndCast("tavern-spell-fortify",body.instanceId);
    purchaseAndCast("tavern-spell-fortify",body.instanceId);
    state=restoreSave(state);
    assert.equal(state.players[0].beastArmyAttackBonus,2+2*amount);
    assert.equal(state.players[0].beastArmyHealthBonus,2+2*amount);
    const hand=state.players[0].hand.find(c=>c.definitionId==="s15-BG37_322");assert.ok(hand?.kind==="minion");
    assert.equal(hand.attack,4+2+2*amount);
    assert.equal(hand.health,5+2+2*amount);
    state=buyCopies(state,"s15-BG37_327");
    const future=state.players[0].hand.find(c=>c.definitionId==="s15-BG37_327")!;assert.ok(future.kind==="minion");
    assert.deepEqual([future.attack,future.health],[6+2+2*amount,6+2+2*amount]);
  }
});

test("v93 Gorloc Gardener enters the tier-five pool, triples, and leaves v92 saves intact",()=>{
  const id="s15-BG37_022";
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(2,undefined,season,S15_V92_ROSTER_VERSION),current=createGame(2,undefined,season,S15_V93_ROSTER_VERSION);
    assert.deepEqual(Object.keys(current.pool).filter(id=>!Object.hasOwn(old.pool,id)),[id]);
    assert.deepEqual(Object.keys(old.pool).filter(id=>!Object.hasOwn(current.pool,id)),[]);
    assert.deepEqual(old.spellPool,current.spellPool);
    assert.deepEqual(restoreSave(old).pool,old.pool);assert.deepEqual(restoreSave(current).pool,current.pool);
    const invalid=structuredClone(old);invalid.pool[id]=1;assert.equal(normalizePersistedGameState(invalid),null);
  }
  for(const n of [1,3]){
    let state=eligibleRotationState(id);
    state=refreshOnly(state,id,n,4);assert.equal(state.players[0].shop.length,0);
    state=buyCopies(state,id,n);state=playMinion(state,id);
    const actual=restoreSave(state).players[0].board.find(c=>c.definitionId===id)!;
    assert.deepEqual([actual.attack,actual.health,actual.golden,actual.tier],[n===3?8:4,n===3?12:6,n===3,5]);
    assert.equal(actual.effectCounters?.cardPlayedProgress??0,0);
  }
});

test("v93 Gardener counts other actual minion plays across a reload, not purchase or spell, and repeats",()=>{
  const id="s15-BG37_022";
  for(const n of [1,3]){
    let state=eligibleRotationState(id);
    state.players[0].heroPowerId=null;state.players[0].trinketIds=[];state.lobbySystemsEnabled=false;
    state=buyCopies(state,id,n);state=playMinion(state,id);
    const gardener=()=>state.players[0].board.find(c=>c.definitionId===id)!;
    const count=()=>state.players[0].hand.filter(c=>c.kind==="tavernSpell"&&c.tier===3).length;
    const first=state.players[0].board.find(c=>c.definitionId===id)!;
    const spell="tavern-spell-fortify";state=spellOnly(state,spell,6);
    const offer=state.players[0].spellShop!;state=gameReducer(state,{type:"BUY_TAVERN_SPELL",spellInstanceId:offer.instanceId});
    const handSpell=state.players[0].hand.find(c=>c.definitionId===spell)!;
    state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:handSpell.instanceId,targetInstanceId:first.instanceId});
    assert.equal(gardener().effectCounters?.cardPlayedProgress??0,0);
    // Always use distinct physical, non-generating minions; sell them after play.
    for(let i=0;i<6;i++){
      const body="BG35_801", before=count();
      state=buyCopies(state,body);
      assert.equal(gardener().effectCounters?.cardPlayedProgress??0,i%3);
      state=playMinion(state,body);
      assert.equal(gardener().effectCounters?.cardPlayedProgress,(i+1)%3);
      assert.equal(count()-before,i%3===2?(n===3?2:1):0);
      assert.ok(gardener().description.includes(`还剩${3-(i+1)%3}张`));
      const boardIndex=state.players[0].board.findIndex(c=>c.definitionId===body);assert.ok(boardIndex>=0);
      state=gameReducer(state,{type:"SELL_MINION",boardIndex});
      if(i===1)state=restoreSave(state);
    }
  }
});

test("v93 Gardener retains partial progress across a new recruit and a triple",()=>{
  const id="s15-BG37_022",body="BG35_801";
  let state=eligibleRotationState(id);
  state.lobbySystemsEnabled=false;state.players[0].heroPowerId=null;state.players[0].trinketIds=[];
  state=buyCopies(state,id);state=playMinion(state,id);
  state=buyCopies(state,body);state=playMinion(state,body);
  state=beforeRecruit(state,8);
  state=gameReducer(state,{type:"CONTINUE"});
  assert.equal(state.phase,"recruit");
  assert.equal(state.players[0].board.find(c=>c.definitionId===id)?.effectCounters?.cardPlayedProgress,1);
  state=buyCopies(state,id,2);
  state=playMinion(state,id);
  const gold=state.players[0].board.find(c=>c.definitionId===id)!;
  assert.equal(gold.golden,true);assert.equal(gold.effectCounters?.cardPlayedProgress,1);
  const saved=restoreSave(state);assert.equal(saved.players[0].board.find(c=>c.definitionId===id)?.effectCounters?.cardPlayedProgress,1);
});

test("v94 Hostile Haggler joins tier two and triples without changing v93",()=>{
  const id="s15-BG37_031";
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const previous=createGame(2,undefined,season,S15_V93_ROSTER_VERSION),current=createGame(2,undefined,season,S15_V94_ROSTER_VERSION);
    assert.deepEqual(Object.keys(current.pool).filter(key=>!Object.hasOwn(previous.pool,key)),[id]);
    assert.deepEqual(Object.keys(previous.pool).filter(key=>!Object.hasOwn(current.pool,key)),[]);
    assert.deepEqual(current.spellPool,previous.spellPool);
    assert.deepEqual(restoreSave(previous).pool,previous.pool);assert.deepEqual(restoreSave(current).pool,current.pool);
    const invalid=structuredClone(previous);invalid.pool[id]=1;assert.equal(normalizePersistedGameState(invalid),null);
  }
  for(const n of [1,3]){
    let state=createGame(123,undefined,FROSTLAMP_SEASON_ID,S15_V94_ROSTER_VERSION);assert.ok(state.pool[id]>0);
    state=refreshOnly(state,id,n,1);assert.equal(state.players[0].shop.length,0);
    state=buyCopies(state,id,n);state=playMinion(state,id);
    const actual=restoreSave(state).players[0].board.find(c=>c.definitionId===id)!;
    assert.deepEqual([actual.attack,actual.health,actual.golden,actual.tier],[n===3?6:3,n===3?8:4,n===3,2]);
  }
});

test("v94 Haggler discounts exactly two actual shop cards at turn start, freeze/save retains, buying clears",()=>{
  const id="s15-BG37_031",body="BG35_801",spell="tavern-spell-fortify";
  for(const copies of [1,3]){
    let state=createGame(123,undefined,FROSTLAMP_SEASON_ID,S15_V94_ROSTER_VERSION);assert.ok(state.pool[id]>0);
    state.lobbySystemsEnabled=false;state.players[0].heroPowerId=null;state.players[0].trinketIds=[];
    state=buyCopies(state,id,copies);state=playMinion(state,id);
    const p=state.players[0];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.gold=30;
    for(const key of Object.keys(state.pool))state.pool[key]=0;
    for(const key of Object.keys(state.spellPool))state.spellPool[key]=0;
    state.pool[body]=1;state.spellPool[spell]=1;
    state=gameReducer(state,{type:"REFRESH_SHOP"});
    const old=state.players[0],oldBody=old.shop[0].instanceId,oldSpell=old.spellShop!.instanceId;
    assert.equal(old.shop.length,1);assert.equal(old.spellShop?.definitionId,spell);
    assert.equal(getMinionPurchaseQuote(state,old.id,0)?.cost,3);
    assert.equal(getTavernSpellPurchaseQuote(state,old.id,oldSpell)?.cost,getTavernSpellDefinition(spell).cost);
    // The final-turn freeze keeps the same two physical offers, including its discount next turn.
    state=gameReducer(state,{type:"TOGGLE_FREEZE"});
    state=beforeRecruit(state,8);state=gameReducer(state,{type:"CONTINUE"});
    let player=state.players[0];const amount=copies===3?2:1;
    assert.equal(player.shop[0].instanceId,oldBody);assert.equal(player.spellShop?.instanceId,oldSpell);
    assert.deepEqual([player.shop[0].shopPriceReduction,player.spellShop?.shopPriceReduction],[amount,amount]);
    assert.equal(player.spellShop?.cost,getTavernSpellDefinition(spell).cost);
    assert.equal(getMinionPurchaseQuote(state,player.id,0)?.cost,Math.max(0,3-amount));
    assert.equal(getTavernSpellPurchaseQuote(state,player.id,oldSpell)?.cost,Math.max(0,getTavernSpellDefinition(spell).cost-amount));
    const restored=restoreSave(state);state=restored;
    const invalid=structuredClone(state);invalid.players[0].shop[0].shopPriceReduction=-1;
    assert.equal(normalizePersistedGameState(invalid),null);
    player=state.players[0];assert.equal(player.shop[0].shopPriceReduction,amount);
    const beforeGold=player.gold;
    const minionCost=getMinionPurchaseQuote(state,player.id,0)!.cost;
    const spellCost=getTavernSpellPurchaseQuote(state,player.id,oldSpell)!.cost;
    state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
    state=gameReducer(state,{type:"BUY_TAVERN_SPELL",spellInstanceId:oldSpell});
    player=state.players[0];
    assert.equal(player.gold,beforeGold-minionCost-spellCost);
    const minion=player.hand.find(c=>c.instanceId===oldBody),bought=player.hand.find(c=>c.instanceId===oldSpell);
    assert.ok(minion?.kind==="minion"&&bought?.kind==="tavernSpell");
    assert.equal(minion.shopPriceReduction,undefined);assert.equal(bought.shopPriceReduction,undefined);
    assert.equal(bought.cost,getTavernSpellDefinition(spell).cost);
  }
});

test("v94 Haggler selects two distinct new offers, reroll loses the enchantment, frozen discounts can stack to zero",()=>{
  const id="s15-BG37_031",body="BG35_801",spell="tavern-spell-fortify";
  let state=createGame(123,undefined,FROSTLAMP_SEASON_ID,S15_V94_ROSTER_VERSION);assert.ok(state.pool[id]>0);
  state.lobbySystemsEnabled=false;state.players[0].heroPowerId=null;state.players[0].trinketIds=[];
  state=buyCopies(state,id,3);state=playMinion(state,id);
  state=refreshOnly(state,body,3,2);
  state.players[0].spellShop=null;
  for(const key of Object.keys(state.spellPool))state.spellPool[key]=0;
  state.spellPool[spell]=1;
  state=beforeRecruit(state,8);state=gameReducer(state,{type:"CONTINUE"});
  let p=state.players[0],offers=[...p.shop,...(p.spellShop?[p.spellShop]:[]),...p.additionalSpellShop];
  assert.ok(offers.length>=3);
  assert.equal(offers.filter(c=>c.shopPriceReduction===2).length,2);
  assert.equal(offers.filter(c=>c.shopPriceReduction!==undefined).length,2);
  const oldIds=new Set(offers.map(c=>c.instanceId));
  state=gameReducer(state,{type:"REFRESH_SHOP"});
  p=state.players[0];offers=[...p.shop,...(p.spellShop?[p.spellShop]:[]),...p.additionalSpellShop];
  assert.ok(offers.every(c=>!oldIds.has(c.instanceId)&&c.shopPriceReduction===undefined));
  // Limit to one minion and a spell, then two frozen starts stack both discounts.
  p.shop=p.shop.slice(0,1);p.additionalSpellShop=[];
  for(const key of Object.keys(state.pool))state.pool[key]=0;
  for(const key of Object.keys(state.spellPool))state.spellPool[key]=0;
  for(const round of [9,10]){
    state=gameReducer(state,{type:"TOGGLE_FREEZE"});state=beforeRecruit(state,round);state=gameReducer(state,{type:"CONTINUE"});
  }
  p=state.players[0];assert.equal(p.shop[0].shopPriceReduction,4);
  assert.equal(getMinionPurchaseQuote(state,p.id,0)?.cost,0);
  assert.equal(p.spellShop?.shopPriceReduction,4);
  assert.equal(getTavernSpellPurchaseQuote(state,p.id,p.spellShop?.instanceId)?.cost,0);
});

test("v94 quote discounts remain public, including health-price spells, and old save rejects new enchantments",()=>{
  const state=createGame(123,undefined,FROSTLAMP_SEASON_ID,S15_V94_ROSTER_VERSION);
  const p=state.players[0];p.heroPowerId=null;p.trinketIds=[];p.gold=0;
  const offer=p.shop[0];offer.shopPriceReduction=3;
  const d=getTavernSpellDefinition("tavern-spell-hasty-excavation");
  p.spellShop={kind:"tavernSpell",instanceId:"hasty",definitionId:d.id,cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target,shopPriceReduction:1};
  assert.deepEqual(getMinionPurchaseQuote(state,p.id,0),{currency:"gold",cost:0,affordable:true});
  assert.deepEqual(getTavernSpellPurchaseQuote(state,p.id,"hasty"),{currency:"health",cost:Math.max(0,d.cost-1),affordable:true});
  const observation=createAiTrainingObservation(state,0);
  assert.equal(observation.own.shop[0].shopPriceReduction,3);
  assert.equal(observation.own.spellShop?.shopPriceReduction,1);
  const old=createGame(123,undefined,FROSTLAMP_SEASON_ID,S15_V93_ROSTER_VERSION);
  old.players[0].shop[0].shopPriceReduction=1;
  assert.equal(normalizePersistedGameState(old),null);
});

test("v95 Gargoyle and Unholy Ritual enter their actual tier pools, old saves and enchant registry stay isolated",()=>{
  const id="s15-BG37_041",spell="s15-BG37_900",payload="s15-BG37_900e";
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(123,undefined,season,S15_V94_ROSTER_VERSION);
    const current=createGame(123,undefined,season,S15_V95_ROSTER_VERSION);
    assert.deepEqual(Object.keys(current.pool).filter(key=>!Object.hasOwn(old.pool,key)),[id]);
    assert.deepEqual(Object.keys(old.pool).filter(key=>!Object.hasOwn(current.pool,key)),[]);
    assert.deepEqual(Object.keys(current.spellPool).filter(key=>!Object.hasOwn(old.spellPool,key)),[spell]);
    assert.ok(!Object.hasOwn(current.pool,payload));
    assert.deepEqual(restoreSave(old).pool,old.pool);assert.deepEqual(restoreSave(current).spellPool,current.spellPool);
    const invalid=structuredClone(old);invalid.spellPool[spell]=1;assert.equal(normalizePersistedGameState(invalid),null);
    const invalidPayload=structuredClone(current);invalidPayload.pool[payload]=1;assert.equal(normalizePersistedGameState(invalidPayload),null);
  }
  for(const copies of [1,3]){
    let state=createGame(123,undefined,FROSTLAMP_SEASON_ID,S15_V95_ROSTER_VERSION);assert.ok(state.pool[id]>0);
    state=refreshOnly(state,id,copies,1);assert.equal(state.players[0].shop.length,0);
    state=buyCopies(state,id,copies);state=playMinion(state,id);
    const player=restoreSave(state).players[0];
    const card=player.board.find(c=>c.definitionId===id)!;
    assert.deepEqual([card.attack,card.health,card.golden,card.tier],[copies===3?6:3,copies===3?6:3,copies===3,2]);
    assert.equal(player.hand.filter(c=>c.definitionId===spell).length,copies===3?2:1);
  }
});

test("v95 Unholy Ritual is a tier-three one-gold Undead-only spell; repeated casts persist through save and triple",()=>{
  const id="s15-BG37_041",spell="s15-BG37_900",payload="s15-BG37_900e";
  let state=createGame(123,undefined,FROSTLAMP_SEASON_ID,S15_V95_ROSTER_VERSION);assert.ok(state.pool[id]>0);
  state.players[0].heroPowerId=null;state.players[0].trinketIds=[];
  state=buyCopies(state,id);state=playMinion(state,id);
  state=buyCopies(state,"BG35_801");state=playMinion(state,"BG35_801");
  const body=state.players[0].board.find(c=>c.definitionId===id)!;
  const other=state.players[0].board.find(c=>c.definitionId==="BG35_801")!;
  let hand=state.players[0].hand.find(c=>c.definitionId===spell)!;
  const before=JSON.stringify(state);
  state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:hand.instanceId,targetInstanceId:other.instanceId});
  assert.equal(JSON.stringify(state),before);
  state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:hand.instanceId,targetInstanceId:body.instanceId});
  state=spellOnly(state,spell,2);assert.equal(state.players[0].spellShop,null);
  state=spellOnly(state,spell,3);
  const offer=state.players[0].spellShop!;assert.equal(offer.definitionId,spell);assert.equal(getTavernSpellPurchaseQuote(state,state.players[0].id,offer.instanceId)?.cost,1);
  state=gameReducer(state,{type:"BUY_TAVERN_SPELL",spellInstanceId:offer.instanceId});
  hand=state.players[0].hand.find(c=>c.definitionId===spell)!;
  state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:hand.instanceId,targetInstanceId:body.instanceId});
  state=restoreSave(state);
  let source=state.players[0].board.find(c=>c.definitionId===id)!;
  assert.equal(source.learnedDeathrattles?.filter(r=>r.definitionId===payload).length,2);
  state=buyCopies(state,id,2);state=playMinion(state,id);
  source=restoreSave(state).players[0].board.find(c=>c.definitionId===id)!;
  assert.equal(source.golden,true);assert.equal(source.learnedDeathrattles?.filter(r=>r.definitionId===payload).length,2);
  assert.ok(source.learnedDeathrattles?.every(r=>!r.golden));
});

test("v95 real combat and recruit deaths summon one base Skeleton per ritual, even on golden Gargoyle",()=>{
  const id="s15-BG37_041",spell="s15-BG37_900",payload="s15-BG37_900e";
  for(const copies of [1,3]){
    let state=createGame(123,undefined,FROSTLAMP_SEASON_ID,S15_V95_ROSTER_VERSION);assert.ok(state.pool[id]>0);
    state.players[0].heroPowerId=null;state.players[0].trinketIds=[];state.lobbySystemsEnabled=false;
    state=buyCopies(state,id,copies);state=playMinion(state,id);
    const target=state.players[0].board.find(c=>c.definitionId===id)!;
    const spells=state.players[0].hand.filter(c=>c.definitionId===spell);
    for(const hand of spells)state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:hand.instanceId,targetInstanceId:target.instanceId});
    const combat=structuredClone(restoreSave(state));isolateV57Fight(combat);
    const fought=gameReducer(combat,{type:"END_TURN"});
    const battle=fought.lastRoundBattles.find(b=>b.playerAId===combat.players[0].id||b.playerBId===combat.players[0].id)!;
    const summoned=battle.events.filter(e=>e.type==="summon"&&e.minion?.definitionId==="live-skeleton-token"&&e.targetPlayerId===combat.players[0].id);
    assert.equal(summoned.length,spells.length);
    assert.ok(summoned.every(e=>e.minion?.golden===false&&e.minion?.attack===1&&e.minion?.health===1));
    assert.equal(restoreSave(fought).players[0].board.find(c=>c.definitionId===id)?.learnedDeathrattles?.filter(r=>r.definitionId===payload).length,spells.length);
    const slaughter="tavern-spell-slaughter";state=spellOnly(state,slaughter,6);
    const offer=state.players[0].spellShop!;assert.equal(offer.definitionId,slaughter);
    state=gameReducer(state,{type:"BUY_TAVERN_SPELL",spellInstanceId:offer.instanceId});
    const deathSpell=state.players[0].hand.find(c=>c.definitionId===slaughter)!;
    state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:deathSpell.instanceId,targetInstanceId:target.instanceId});
    assert.equal(state.players[0].board.filter(c=>c.definitionId==="live-skeleton-token").length,spells.length);
  }
});

test("v95 independently present copied ritual enchantments stack on ordinary triple, old discount restores",()=>{
  const id="s15-BG37_041",spell="s15-BG37_900",payload="s15-BG37_900e";
  let state=createGame(123,undefined,FROSTLAMP_SEASON_ID,S15_V95_ROSTER_VERSION);
  state=buyCopies(state,id);state=playMinion(state,id);
  const p=state.players[0],source=p.board.find(c=>c.definitionId===id)!;
  const spellCard=p.hand.find(c=>c.definitionId===spell)!;
  state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:spellCard.instanceId,targetInstanceId:source.instanceId});
  const enchanted=state.players[0].board.find(c=>c.definitionId===id)!;
  // Controlled copy of an enchanted physical body, distinct instance, same enchant lineage.
  const copy={...structuredClone(enchanted),instanceId:"copied-gargoyle",poolCopies:0};
  state.players[0].hand.push(copy);
  state=buyCopies(state,id);
  const gold=state.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===id);
  assert.ok(gold?.kind==="minion"&&gold.golden);
  assert.equal(gold.learnedDeathrattles?.find(r=>r.definitionId===payload)?.count,2);
  state=restoreSave(state);
  assert.equal((state.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===id) as typeof gold).learnedDeathrattles?.find(r=>r.definitionId===payload)?.count,2);
  const offer=state.players[1].shop[0];assert.ok(offer);offer.shopPriceReduction=1;
  assert.ok(normalizePersistedGameState(state));
});

test("v96 Rescue Bot and Repair Job have exact separate pool/version and old discount and ritual saves survive",()=>{
  const id="s15-BG36_854",spell="s15-BG36_624";
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(123,undefined,season,S15_V95_ROSTER_VERSION);
    const current=createGame(123,undefined,season,S15_V96_ROSTER_VERSION);
    assert.deepEqual(Object.keys(current.pool).filter(k=>!Object.hasOwn(old.pool,k)),[id]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(current.pool,k)),[]);
    assert.deepEqual(Object.keys(current.spellPool).filter(k=>!Object.hasOwn(old.spellPool,k)),[spell]);
    assert.deepEqual(restoreSave(old).pool,old.pool);assert.deepEqual(restoreSave(current).spellPool,current.spellPool);
    const future=structuredClone(old);future.spellPool[spell]=1;assert.equal(normalizePersistedGameState(future),null);
    current.players[0].shop[0].shopPriceReduction=1;assert.ok(normalizePersistedGameState(current));
  }
  let state=eligibleRotationState("s15-BG37_041",S15_V96_ROSTER_VERSION);
  state=buyCopies(state,"s15-BG37_041");state=playMinion(state,"s15-BG37_041");
  state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:state.players[0].hand.find(c=>c.definitionId==="s15-BG37_900")!.instanceId,targetInstanceId:state.players[0].board[0].instanceId});
  assert.ok(restoreSave(state).players[0].board[0].learnedDeathrattles?.some(r=>r.definitionId==="s15-BG37_900e"));
});

test("v96 Rescue Bot ordinary/golden battlecry and real combat deathrattle generate one/two Repair Jobs",()=>{
  const id="s15-BG36_854",spell="s15-BG36_624";
  for(const n of [1,3]){
    let state=eligibleRotationState(id,S15_V96_ROSTER_VERSION);
    state.players[0].heroPowerId=null;state.players[0].trinketIds=[];
    state=refreshOnly(state,id,n,3);assert.equal(state.players[0].shop.length,0);
    state=buyCopies(state,id,n);state=playMinion(state,id);
    const body=state.players[0].board.find(c=>c.definitionId===id)!;
    assert.deepEqual([body.tier,body.attack,body.health,body.taunt,body.golden],[4,n===3?8:4,n===3?2:1,true,n===3]);
    assert.equal(state.players[0].hand.filter(c=>c.definitionId===spell).length,n===3?2:1);
    isolateV57Fight(state);
    state=gameReducer(state,{type:"END_TURN"});
    assert.equal(restoreSave(state).players[0].hand.filter(c=>c.definitionId===spell).length,n===3?2:1);
  }
});

test("v96 Repair Job is a 2 gold tier-three stat spell, buffs friendly board or Tavern by precisely 4/8",()=>{
  const id="s15-BG36_854",spell="s15-BG36_624";
  let state=eligibleRotationState(id,S15_V96_ROSTER_VERSION);
  state.players[0].heroPowerId=null;state.players[0].trinketIds=[];
  state=buyCopies(state,id);state=playMinion(state,id);
  const body=state.players[0].board.find(c=>c.definitionId===id)!;
  state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:state.players[0].hand.find(c=>c.definitionId===spell)!.instanceId,targetInstanceId:body.instanceId});
  const buffed=restoreSave(state).players[0].board.find(c=>c.instanceId===body.instanceId)!;assert.deepEqual([buffed.attack,buffed.health],[8,9]);
  state=spellOnly(state,spell,2);assert.equal(state.players[0].spellShop,null);
  state=spellOnly(state,spell,3);const offer=state.players[0].spellShop!;
  assert.equal(offer.definitionId,spell);assert.equal(getTavernSpellPurchaseQuote(state,state.players[0].id,offer.instanceId)?.cost,2);
  state=gameReducer(state,{type:"BUY_TAVERN_SPELL",spellInstanceId:offer.instanceId});
  state=refreshOnly(state,id,1,4);const shop=state.players[0].shop[0];
  state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:state.players[0].hand.find(c=>c.definitionId===spell)!.instanceId,targetInstanceId:shop.instanceId});
  assert.deepEqual([state.players[0].shop[0].attack,state.players[0].shop[0].health],[8,9]);
});

test("v97 Gourmet and Seafood Stew add exact versioned pools, and v96 Repair Job and learned ritual remain valid",()=>{
  const id="s15-BG32_336",spell="s15-BG32_337";
  const definition=getTavernSpellDefinition(spell);
  assert.equal(tavernSpellIsAvailable(definition,["beast","mech"]),false);
  assert.equal(tavernSpellIsAvailable(definition,["beast","murloc"]),true);
  assert.equal(tavernSpellGrantsStats(definition),true);
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(123,undefined,season,S15_V96_ROSTER_VERSION);
    const current=createGame(123,undefined,season,S15_V97_ROSTER_VERSION);
    assert.deepEqual(Object.keys(current.pool).filter(k=>!Object.hasOwn(old.pool,k)),[id]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(current.pool,k)),[]);
    assert.deepEqual(Object.keys(current.spellPool).filter(k=>!Object.hasOwn(old.spellPool,k)),[spell]);
    assert.deepEqual(restoreSave(old).pool,old.pool);assert.deepEqual(restoreSave(current).spellPool,current.spellPool);
    const future=structuredClone(old);future.spellPool[spell]=1;assert.equal(normalizePersistedGameState(future),null);
    current.players[0].shop[0].shopPriceReduction=1;assert.ok(normalizePersistedGameState(current));
  }
  let state=eligibleRotationState("s15-BG37_041",S15_V97_ROSTER_VERSION);
  state=buyCopies(state,"s15-BG37_041");state=playMinion(state,"s15-BG37_041");
  state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:state.players[0].hand.find(c=>c.definitionId==="s15-BG37_900")!.instanceId,targetInstanceId:state.players[0].board[0].instanceId});
  assert.ok(restoreSave(state).players[0].board[0].learnedDeathrattles?.some(r=>r.definitionId==="s15-BG37_900e"));
});
test("v97 Gourmet ordinary/golden battlecry and actual combat deathrattle generate one/two Seafood Stews",()=>{
  const id="s15-BG32_336",spell="s15-BG32_337";
  for(const n of [1,3]){
    let state=eligibleRotationState(id,S15_V97_ROSTER_VERSION);
    state.players[0].heroPowerId=null;state.players[0].trinketIds=[];
    state=refreshOnly(state,id,n,2);assert.equal(state.players[0].shop.length,0);
    state=buyCopies(state,id,n);state=playMinion(state,id);
    const body=state.players[0].board.find(c=>c.definitionId===id)!;
    assert.deepEqual([body.tier,body.attack,body.health,body.taunt,body.golden],[3,n===3?6:3,n===3?6:3,true,n===3]);
    assert.equal(state.players[0].hand.filter(c=>c.definitionId===spell).length,n===3?2:1);
    isolateV57Fight(state);
    state=gameReducer(state,{type:"END_TURN"});
    assert.equal(restoreSave(state).players[0].hand.filter(c=>c.definitionId===spell).length,n===3?2:1);
  }
});
test("v97 Seafood Stew counts distinct living friendly Bonus Keywords, applies each pulse, and works at zero",()=>{
  const id="s15-BG32_336",spell="s15-BG32_337";
  for(const count of [0,1,3]){
    let state=eligibleRotationState(id,S15_V97_ROSTER_VERSION);
    state.players[0].heroPowerId=null;state.players[0].trinketIds=[];
    state=buyCopies(state,id);state=playMinion(state,id);
    state=buyCopies(state,id);state=playMinion(state,id);
    // Two distinct physical bodies; duplicated Taunt counts once.
    const bodies=state.players[0].board;
    assert.equal(bodies.length,2);
    for(const b of bodies){b.taunt=count>0;b.divineShield=false;b.reborn=false;b.resilient=false;b.venomous=false;b.windfury=false;}
    if(count===3){bodies[0].resilient=true;bodies[1].windfury=true;}
    state.players[0].tavernSpellAttackBonus=2;state.players[0].tavernSpellHealthBonus=3;
    const body=bodies[0],before=[body.attack,body.health];
    state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:state.players[0].hand.find(c=>c.definitionId===spell)!.instanceId,targetInstanceId:body.instanceId});
    const buffed=state.players[0].board.find(c=>c.instanceId===body.instanceId)!;
    assert.deepEqual([buffed.attack,buffed.health],[before[0]+3*(1+count),before[1]+4*(1+count)]);
    state=spellOnly(state,spell,2);assert.equal(state.players[0].spellShop,null);
    state=spellOnly(state,spell,3);const offer=state.players[0].spellShop!;assert.equal(offer.definitionId,spell);
    assert.equal(getTavernSpellPurchaseQuote(state,state.players[0].id,offer.instanceId)?.cost,2);
    state=gameReducer(state,{type:"BUY_TAVERN_SPELL",spellInstanceId:offer.instanceId});
    state=refreshOnly(state,id,1,3);const shop=state.players[0].shop[0];
    state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:state.players[0].hand.find(c=>c.definitionId===spell)!.instanceId,targetInstanceId:shop.instanceId});
    assert.deepEqual([state.players[0].shop[0].attack,state.players[0].shop[0].health],[3+3*(1+count),3+4*(1+count)]);
  }
});

test("v98 Imp-lusionist/Methodical Madness add exact demon-associated versioned pool and preserve v97 saves",()=>{
  const id="s15-BG36_731",spell="s15-BG36_880";
  const definition=getTavernSpellDefinition(spell);assert.equal(tavernSpellIsAvailable(definition,["beast","mech"]),false);
  assert.equal(tavernSpellIsAvailable(definition,["beast","demon"]),true);assert.equal(tavernSpellGrantsStats(definition),true);
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(123,undefined,season,S15_V97_ROSTER_VERSION);
    const current=createGame(123,undefined,season,S15_V98_ROSTER_VERSION);
    assert.deepEqual(Object.keys(current.pool).filter(k=>!Object.hasOwn(old.pool,k)),[id]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(current.pool,k)),[]);
    assert.deepEqual(Object.keys(current.spellPool).filter(k=>!Object.hasOwn(old.spellPool,k)),[spell]);
    assert.deepEqual(restoreSave(old).pool,old.pool);assert.deepEqual(restoreSave(current).spellPool,current.spellPool);
    const future=structuredClone(old);future.spellPool[spell]=1;assert.equal(normalizePersistedGameState(future),null);
    current.players[0].shop[0].shopPriceReduction=1;assert.ok(normalizePersistedGameState(current));
  }
});
test("v98 Imp-lusionist ordinary/golden real combat deathrattle grants one/two Methodical Madness",()=>{
  const id="s15-BG36_731",spell="s15-BG36_880";
  for(const n of [1,3]){
    let state=eligibleRotationState(id,S15_V98_ROSTER_VERSION);
    state.players[0].heroPowerId=null;state.players[0].trinketIds=[];
    state=refreshOnly(state,id,n,3);assert.equal(state.players[0].shop.length,0);
    state=buyCopies(state,id,n);state=playMinion(state,id);
    const body=state.players[0].board.find(c=>c.definitionId===id)!;
    assert.deepEqual([body.tier,body.attack,body.health,body.golden],[4,n===3?8:4,n===3?4:2,n===3]);
    assert.equal(state.players[0].hand.filter(c=>c.definitionId===spell).length,0);
    isolateV57Fight(state);state=gameReducer(state,{type:"END_TURN"});
    assert.equal(restoreSave(state).players[0].hand.filter(c=>c.definitionId===spell).length,n===3?2:1);
  }
});
test("v98 Methodical Madness consumes only real Tavern minions, transfers their six Bonus Keywords not Cleave/Stealth, and returns physical copies",()=>{
  const id="s15-BG36_731",spell="s15-BG36_880",fodder="BG35_801";
  for(const n of [1,2]){
    let state=eligibleRotationState(id,S15_V98_ROSTER_VERSION);
    state.players[0].heroPowerId=null;state.players[0].trinketIds=[];
    state=buyCopies(state,id);state=playMinion(state,id);
    state=buyCopies(state,fodder);state=playMinion(state,fodder);
    const target=state.players[0].board.find(c=>c.definitionId===id)!;
    const wrong=state.players[0].board.find(c=>c.definitionId===fodder)!;
    state=spellOnly(state,spell,3);assert.equal(state.players[0].spellShop,null);
    state=spellOnly(state,spell,4);const offer=state.players[0].spellShop!;assert.equal(offer.definitionId,spell);
    assert.equal(getTavernSpellPurchaseQuote(state,state.players[0].id,offer.instanceId)?.cost,3);
    state=gameReducer(state,{type:"BUY_TAVERN_SPELL",spellInstanceId:offer.instanceId});
    state=refreshOnly(state,fodder,n,4);
    const shop=state.players[0].shop;
    assert.equal(shop.length,n);
    Object.assign(shop[0],{attack:5,health:7,taunt:true,divineShield:true,reborn:true,cleave:true,stealth:true,poisonous:true});
    if(n===2)Object.assign(shop[1],{attack:11,health:13,resilient:true,venomous:true,windfury:true,divineShield:true});
    const card=state.players[0].hand.find(c=>c.definitionId===spell)!;
    const before=JSON.stringify(state);
    state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:card.instanceId,targetInstanceId:wrong.instanceId});
    assert.equal(JSON.stringify(state),before);
    const poolBefore=state.pool[fodder];
    state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:card.instanceId,targetInstanceId:target.instanceId});
    const body=restoreSave(state).players[0].board.find(c=>c.instanceId===target.instanceId)!;
    assert.deepEqual([body.attack,body.health],[4+5+(n===2?11:0),2+7+(n===2?13:0)]);
    assert.ok(body.taunt&&body.divineShield&&body.reborn);
    assert.equal(body.resilient===true,n===2);assert.equal(body.venomous,n===2);assert.equal(body.windfury,n===2);
    assert.ok(!body.cleave&&!body.stealth&&!body.poisonous);
    assert.equal(state.players[0].shop.length,0);assert.equal(state.pool[fodder],poolBefore+n);
  }
});

test("v99 Devilish Distractor is the sole added tier-five pool print, ordinary/golden, previous pools preserved",()=>{
  const id="s15-BG36_762";
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(123,undefined,season,S15_V98_ROSTER_VERSION),current=createGame(123,undefined,season,S15_V99_ROSTER_VERSION);
    assert.deepEqual(Object.keys(current.pool).filter(k=>!Object.hasOwn(old.pool,k)),[id]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(current.pool,k)),[]);
    assert.deepEqual(current.spellPool,old.spellPool);
    assert.deepEqual(restoreSave(old).pool,old.pool);assert.deepEqual(restoreSave(current).pool,current.pool);
    const future=structuredClone(old);future.pool[id]=1;assert.equal(normalizePersistedGameState(future),null);
    current.players[0].shop[0].shopPriceReduction=1;assert.ok(normalizePersistedGameState(current));
  }
  for(const n of [1,3]){
    let s=eligibleRotationState(id,S15_V99_ROSTER_VERSION);
    s=refreshOnly(s,id,n,4);assert.equal(s.players[0].shop.length,0);
    s=buyCopies(s,id,n);s=playMinion(s,id);
    const body=restoreSave(s).players[0].board.find(c=>c.definitionId===id)!;
    assert.deepEqual([body.tier,body.attack,body.health,body.golden],[5,n===3?8:4,n===3?16:8,n===3]);
  }
});
test("v99 targeted real casts on Devilish Distractor grow current and future Tavern minions, not owned allies or other spell targets",()=>{
  const id="s15-BG36_762",other="BG35_801",spell="tavern-spell-fortify";
  for(const n of [1,3]){
    let s=eligibleRotationState(id,S15_V99_ROSTER_VERSION);
    s.players[0].heroPowerId=null;s.players[0].trinketIds=[];
    s=buyCopies(s,id,n);s=playMinion(s,id);
    s=buyCopies(s,other);s=playMinion(s,other);
    const target=s.players[0].board.find(c=>c.definitionId===id)!,ally=s.players[0].board.find(c=>c.definitionId===other)!;
    const amount=n===3?2:1;
    function purchaseCast(defId:string,targetId?:string,withShop=false){
      s=spellOnly(s,defId,6);const offer=s.players[0].spellShop!;
      assert.equal(offer.definitionId,defId);
      s=gameReducer(s,{type:"BUY_TAVERN_SPELL",spellInstanceId:offer.instanceId});
      if(withShop)s=refreshOnly(s,other,1,6);
      const hand=s.players[0].hand.find(c=>c.definitionId===defId)!;
      const before=s.players[0].shop[0]&&[s.players[0].shop[0].attack,s.players[0].shop[0].health];
      s=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:hand.instanceId,...(targetId?{targetInstanceId:targetId}:{})});
      return before;
    }
    purchaseCast(spell,ally.instanceId);
    purchaseCast("tavern-spell-tavern-coin");
    assert.equal(s.players[0].tavernMinionAttackBonus,0);
    assert.equal(s.players[0].tavernMinionHealthBonus,0);
    const ownedBefore=s.players[0].board.find(c=>c.instanceId===ally.instanceId)!;
    const before=purchaseCast(spell,target.instanceId,true)!;
    assert.deepEqual([s.players[0].shop[0].attack,s.players[0].shop[0].health],[before[0]+amount,before[1]+2*amount]);
    assert.deepEqual([s.players[0].board.find(c=>c.instanceId===ally.instanceId)!.attack,s.players[0].board.find(c=>c.instanceId===ally.instanceId)!.health],[ownedBefore.attack,ownedBefore.health]);
    purchaseCast(spell,target.instanceId);
    s=restoreSave(s);
    assert.equal(s.players[0].tavernMinionAttackBonus,2*amount);
    assert.equal(s.players[0].tavernMinionHealthBonus,4*amount);
    s=refreshOnly(s,other,1,6);
    const def=getMinionDefinition(other);
    assert.deepEqual([s.players[0].shop[0].attack,s.players[0].shop[0].health],[def.attack+2*amount,def.health+4*amount]);
  }
});

test("v100 Trapped Clapper is the sole added tier-three pool print, ordinary and golden, historical saves preserved",()=>{
  const id="s15-BG36_730";
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(123,undefined,season,S15_V99_ROSTER_VERSION),current=createGame(123,undefined,season,S15_V100_ROSTER_VERSION);
    assert.deepEqual(Object.keys(current.pool).filter(k=>!Object.hasOwn(old.pool,k)),[id]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(current.pool,k)),[]);
    assert.deepEqual(current.spellPool,old.spellPool);
    assert.deepEqual(restoreSave(old).pool,old.pool);assert.deepEqual(restoreSave(current).pool,current.pool);
    const future=structuredClone(old);future.pool[id]=1;assert.equal(normalizePersistedGameState(future),null);
    current.players[0].shop[0].shopPriceReduction=1;assert.ok(normalizePersistedGameState(current));
  }
  for(const n of [1,3]){
    let s=eligibleRotationState(id,S15_V100_ROSTER_VERSION);
    s=refreshOnly(s,id,n,2);assert.equal(s.players[0].shop.length,0);
    s=buyCopies(s,id,n);s=playMinion(s,id);
    const body=restoreSave(s).players[0].board.find(c=>c.definitionId===id)!;
    assert.deepEqual([body.tier,body.attack,body.health,body.golden],[3,n===3?4:2,n===3?4:2,n===3]);
  }
});

test("v101 Bloodsnout is an additive six-star Quilboar with golden and historical compatibility",()=>{
  const id="s15-BG33_884";
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(2,undefined,season,S15_V100_ROSTER_VERSION),next=createGame(2,undefined,season,S15_V101_ROSTER_VERSION);
    assert.deepEqual(Object.keys(next.pool).filter(k=>!Object.hasOwn(old.pool,k)),[id]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(next.pool,k)),[]);
    assert.deepEqual(next.spellPool,old.spellPool);
    assert.deepEqual(restoreSave(old).pool,old.pool);assert.deepEqual(restoreSave(next).pool,next.pool);
    const future=structuredClone(old);future.pool[id]=1;assert.equal(normalizePersistedGameState(future),null);
    next.players[0].shop[0].shopPriceReduction=1;assert.ok(normalizePersistedGameState(next));
  }
  for(const n of [1,3]){
    let s=eligibleRotationState(id,S15_V101_ROSTER_VERSION);
    s=refreshOnly(s,id,n,5);assert.equal(s.players[0].shop.length,0);
    s=buyCopies(s,id,n);s=playMinion(s,id);
    const body=restoreSave(s).players[0].board.find(c=>c.definitionId===id)!;
    assert.deepEqual([body.tier,body.attack,body.health,body.golden],[6,n===3?10:5,n===3?10:5,n===3]);
  }
});

test("v102 Gatekeeper and refreshed Tea Set are the exact additive and replacement pools with historical save isolation",()=>{
  const id="s15-BG36_640",oldSpell="tavern-spell-misplaced-tea-set",newSpell="s15-tavern-spell-misplaced-tea-set";
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(123,undefined,season,S15_V101_ROSTER_VERSION),current=createGame(123,undefined,season,S15_V102_ROSTER_VERSION);
    assert.deepEqual(Object.keys(current.pool).filter(k=>!Object.hasOwn(old.pool,k)),[id]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(current.pool,k)),[]);
    assert.deepEqual(Object.keys(old.spellPool).filter(k=>!Object.hasOwn(current.spellPool,k)),[oldSpell]);
    assert.deepEqual(Object.keys(current.spellPool).filter(k=>!Object.hasOwn(old.spellPool,k)),[newSpell]);
    assert.deepEqual(restoreSave(old).spellPool,old.spellPool);assert.deepEqual(restoreSave(current).spellPool,current.spellPool);
    const future=structuredClone(old);future.pool[id]=1;assert.equal(normalizePersistedGameState(future),null);
    const futureSpell=structuredClone(old);futureSpell.spellPool[newSpell]=1;assert.equal(normalizePersistedGameState(futureSpell),null);
    const retired=structuredClone(current);retired.spellPool[oldSpell]=1;assert.equal(normalizePersistedGameState(retired),null);
  }
  const d=getTavernSpellDefinition(newSpell);
  assert.deepEqual([d.cardId,d.tier,d.cost,d.description],["BG28_888",4,2,"使每个类型的各一个友方随从获得+3/+3。"]);
  for(const n of [1,3]){
    let s=eligibleRotationState(id,S15_V102_ROSTER_VERSION);
    s=refreshOnly(s,id,n,5);assert.equal(s.players[0].shop.length,0);
    s=buyCopies(s,id,n);s=playMinion(s,id);
    const body=restoreSave(s).players[0].board.find(c=>c.definitionId===id)!;
    assert.deepEqual([body.tier,body.tribes,body.attack,body.health,body.golden],[6,["all"],n===3?12:6,n===3?12:6,n===3]);
  }
});

test("v102 actual targeted spells on Gatekeeper cast Tea Set once/twice, not on allies, shop or untargeted casts",()=>{
  const id="s15-BG36_640",tea="s15-tavern-spell-misplaced-tea-set",fortify="tavern-spell-fortify",others=["BG24_009","BG32_330","BG27_002"];
  for(const n of [1,3]){
    let s=createGame(0x54a0d,undefined,FROSTLAMP_SEASON_ID,S15_V102_ROSTER_VERSION);
    s.players[0].heroPowerId=null;s.players[0].trinketIds=[];
    s=buyCopies(s,id,n);s=playMinion(s,id);
    for(const other of others){s=buyCopies(s,other);s=playMinion(s,other);}
    const gatekeeper=s.players[0].board.find(c=>c.definitionId===id)!.instanceId;
    const neutral=s.players[0].board.find(c=>c.definitionId==="BG27_002")!.instanceId;
    function purchaseCast(defId:string,targetId?:string,shopGatekeeper=false){
      s=spellOnly(s,defId,6);
      const offer=s.players[0].spellShop!;assert.equal(offer.definitionId,defId);
      s=gameReducer(s,{type:"BUY_TAVERN_SPELL",spellInstanceId:offer.instanceId});
      if(shopGatekeeper){s=refreshOnly(s,id,1,6);targetId=s.players[0].shop[0].instanceId;}
      const hand=s.players[0].hand.find(c=>c.definitionId===defId)!;
      s=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:hand.instanceId,...(targetId?{targetInstanceId:targetId}:{})});
      assert.ok(!s.players[0].hand.some(c=>c.instanceId===hand.instanceId));
    }
    const stats=()=>Object.fromEntries(s.players[0].board.map(c=>[c.instanceId,[c.attack,c.health]]));
    let before=stats(),count=s.players[0].tavernSpellsCast;
    purchaseCast(fortify,neutral);
    assert.equal(s.players[0].tavernSpellsCast,count+1);
    assert.deepEqual(stats()[gatekeeper],before[gatekeeper]);
    before=stats();count=s.players[0].tavernSpellsCast;
    purchaseCast(fortify,undefined,true);
    assert.deepEqual(stats(),before);assert.equal(s.players[0].tavernSpellsCast,count+1);
    purchaseCast("tavern-spell-tavern-coin");
    assert.deepEqual(stats(),before);
    before=stats();count=s.players[0].tavernSpellsCast;
    purchaseCast(fortify,gatekeeper);
    const after=stats(),repetitions=n===3?2:1;
    assert.equal(s.players[0].tavernSpellsCast,count+1+repetitions);
    for(const c of s.players[0].board){
      const amount=c.instanceId===neutral?0:3*repetitions;
      assert.equal(after[c.instanceId][0],before[c.instanceId][0]+amount);
      assert.equal(after[c.instanceId][1],before[c.instanceId][1]+amount+(c.instanceId===gatekeeper?3:0));
    }
    before=stats();count=s.players[0].tavernSpellsCast;
    purchaseCast(tea);
    assert.equal(s.players[0].tavernSpellsCast,count+1);
    for(const c of s.players[0].board){
      const amount=c.instanceId===neutral?0:3;
      assert.deepEqual(stats()[c.instanceId],[before[c.instanceId][0]+amount,before[c.instanceId][1]+amount]);
    }
    const restored=restoreSave(s);
    assert.deepEqual(restored.players[0].board.map(c=>[c.instanceId,c.definitionId,c.cardId,c.attack,c.health,c.golden,c.taunt]),s.players[0].board.map(c=>[c.instanceId,c.definitionId,c.cardId,c.attack,c.health,c.golden,c.taunt]));
    assert.equal(restored.players[0].tavernSpellsCast,s.players[0].tavernSpellsCast);
  }
});

test("actual generated Tea Set and paid casts retain the correct print in v101 and v102",()=>{
  for(const version of [S15_V101_ROSTER_VERSION,S15_V102_ROSTER_VERSION] as const){
    let s=eligibleRotationState("BG32_111",version);
    s.players[0].heroPowerId=null;s.players[0].trinketIds=[];
    s=buyCopies(s,"BG32_111");s=playMinion(s,"BG32_111");
    const print=version===S15_V102_ROSTER_VERSION?"s15-tavern-spell-misplaced-tea-set":"tavern-spell-misplaced-tea-set";
    const card=s.players[0].hand.find(c=>c.definitionId===print)!;
    assert.ok(card);assert.equal(card.cardId,"BG28_888");
    const before=s.players[0].board[0];
    s=gameReducer(restoreSave(s),{type:"CAST_TAVERN_SPELL",cardInstanceId:card.instanceId});
    const after=s.players[0].board[0],amount=version===S15_V102_ROSTER_VERSION?3:2;
    assert.deepEqual([after.attack,after.health],[before.attack+amount,before.health+amount]);
  }
});

test("v102 Gatekeeper responds to genuine generated hand spell and does not consume extra hand cards",()=>{
  const id="s15-BG36_640";
  let s=eligibleRotationState(id,S15_V102_ROSTER_VERSION);
  s.players[0].heroPowerId=null;s.players[0].trinketIds=[];
  s=buyCopies(s,id);s=playMinion(s,id);
  s=buyCopies(s,"BG27_002");s=playMinion(s,"BG27_002");
  const gate=s.players[0].board.find(c=>c.definitionId===id)!;
  const spell=s.players[0].hand.find(c=>c.definitionId==="generated-slimy-shield")!;
  assert.ok(spell);
  const prior=s.players[0].tavernSpellsCast,hand=s.players[0].hand.length;
  s=gameReducer(s,{type:"CAST_SPELLCRAFT",cardInstanceId:spell.instanceId,targetInstanceId:gate.instanceId});
  const after=s.players[0].board.find(c=>c.instanceId===gate.instanceId)!;
  assert.deepEqual([after.attack,after.health,after.taunt],[gate.attack+4,gate.health+4,true]);
  assert.equal(s.players[0].tavernSpellsCast,prior+1);
  assert.equal(s.players[0].hand.length,hand-1);
});

test("v103 Sanctifier is the sole additive pool print; v102 and all spell pools remain isolated",()=>{
  const id="s15-BG37_173";
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(123,undefined,season,S15_V102_ROSTER_VERSION),current=createGame(123,undefined,season,S15_V103_ROSTER_VERSION);
    assert.deepEqual(Object.keys(current.pool).filter(k=>!Object.hasOwn(old.pool,k)),[id]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(current.pool,k)),[]);
    assert.deepEqual(current.spellPool,old.spellPool);
    assert.deepEqual(restoreSave(old).pool,old.pool);assert.deepEqual(restoreSave(current).pool,current.pool);
    const future=structuredClone(old);future.pool[id]=1;assert.equal(normalizePersistedGameState(future),null);
  }
  for(const copies of [1,3]){
    let s=eligibleRotationState(id,S15_V103_ROSTER_VERSION);
    s=refreshOnly(s,id,copies,5);assert.equal(s.players[0].shop.length,0);
    s=buyCopies(s,id,copies);s=playMinion(s,id);
    const body=restoreSave(s).players[0].board.find(c=>c.definitionId===id)!;
    assert.deepEqual([body.cardId,body.tier,body.tribes,body.attack,body.health,body.golden,body.divineShield],
      [copies===3?"BG37_173_G":"BG37_173",6,["mech"],copies===3?8:4,copies===3?16:8,copies===3,true]);
  }
});

test("v103 targeted Tavern spell uses actual shielded units only, twice when golden, including loss of source shield",()=>{
  const id="s15-BG37_173",shield="s15-BG33_809",plain="BG24_715";
  for(const copies of [1,3]){
    let s=eligibleRotationState(id,S15_V103_ROSTER_VERSION);s.players[0].heroPowerId=null;s.players[0].trinketIds=[];
    for(const [card,n] of [[id,copies],[shield,1],[plain,1]] as const){s=buyCopies(s,card,n);s=playMinion(s,card);}
    const sourceId=s.players[0].board.find(c=>c.definitionId===id)!.instanceId;
    const shieldId=s.players[0].board.find(c=>c.definitionId===shield)!.instanceId;
    const plainId=s.players[0].board.find(c=>c.definitionId===plain)!.instanceId;
    function cast(targetId?:string,shopSource=false,spell="tavern-spell-pointy-arrow"){
      s=spellOnly(s,spell,6);
      s=gameReducer(s,{type:"BUY_TAVERN_SPELL",spellInstanceId:s.players[0].spellShop!.instanceId});
      if(shopSource){s=refreshOnly(s,id,1,6);targetId=s.players[0].shop[0].instanceId;}
      const hand=s.players[0].hand.find(c=>c.definitionId===spell)!;
      s=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:hand.instanceId,...(targetId?{targetInstanceId:targetId}:{})});
      assert.ok(!s.players[0].hand.some(c=>c.instanceId===hand.instanceId));
    }
    const stats=()=>Object.fromEntries(s.players[0].board.map(c=>[c.instanceId,[c.attack,c.health]]));
    let prior=stats(),count=s.players[0].tavernSpellsCast;
    cast(plainId);assert.equal(s.players[0].tavernSpellsCast,count+1);
    assert.deepEqual(stats()[sourceId],prior[sourceId]);assert.deepEqual(stats()[shieldId],prior[shieldId]);
    prior=stats();count=s.players[0].tavernSpellsCast;cast(undefined,true);
    assert.deepEqual(stats(),prior);assert.equal(s.players[0].tavernSpellsCast,count+1);
    cast(undefined,false,"tavern-spell-tavern-coin");assert.deepEqual(stats(),prior);
    for(const sourceShield of [true,false]){
      s.players[0].board.find(c=>c.instanceId===sourceId)!.divineShield=sourceShield;
      prior=stats();count=s.players[0].tavernSpellsCast;
      cast(sourceId);
      const reps=copies===3?2:1;
      assert.equal(s.players[0].tavernSpellsCast,count+1+reps);
      assert.deepEqual(stats()[sourceId],[prior[sourceId][0]+4+(sourceShield?4*reps:0),prior[sourceId][1]+(sourceShield?2*reps:0)]);
      assert.deepEqual(stats()[shieldId],[prior[shieldId][0]+4*reps,prior[shieldId][1]+2*reps]);
      assert.deepEqual(stats()[plainId],prior[plainId]);
    }
    const restored=restoreSave(s);
    assert.deepEqual(restored.players[0].board.map(c=>[c.definitionId,c.cardId,c.attack,c.health,c.divineShield]),s.players[0].board.map(c=>[c.definitionId,c.cardId,c.attack,c.health,c.divineShield]));
  }
});

test("v103 Sanctifier answers a real generated Spellcraft and a real Blood Gem without adding extra hand cards",()=>{
  const id="s15-BG37_173";
  const defs=[id,"BG27_002","BG20_100"];
  let s:GameState|undefined;
  for(let seed=0x54a00;seed<0x54b00;seed++){
    const initialized=createGame(seed,undefined,FROSTLAMP_SEASON_ID,S15_V103_ROSTER_VERSION);
    if(defs.every(d=>initialized.pool[d]>0)){s=initialized;break;}
  }
  assert.ok(s);s.players[0].heroPowerId=null;s.players[0].trinketIds=[];
  for(const d of defs){s=buyCopies(s,d);s=playMinion(s,d);}
  const spell=s.players[0].hand.find(c=>c.definitionId==="generated-slimy-shield")!;
  const gem=s.players[0].hand.find(c=>c.kind==="bloodGem")!;
  assert.ok(spell);assert.ok(gem);
  const idOf=s.players[0].board.find(c=>c.definitionId===id)!.instanceId;
  const body=()=>s!.players[0].board.find(c=>c.instanceId===idOf)!;
  let count=s.players[0].tavernSpellsCast,hand=s.players[0].hand.length,attack=body().attack,health=body().health;
  s=gameReducer(s,{type:"CAST_SPELLCRAFT",cardInstanceId:spell.instanceId,targetInstanceId:idOf});
  assert.equal(s.players[0].tavernSpellsCast,count+1);assert.equal(s.players[0].hand.length,hand-1);
  assert.deepEqual([body().attack,body().health],[attack+5,health+3]);
  count=s.players[0].tavernSpellsCast;hand=s.players[0].hand.length;attack=body().attack;health=body().health;
  const gemAttack=s.players[0].bloodGemAttack,gemHealth=s.players[0].bloodGemHealth;
  s=gameReducer(s,{type:"CAST_BLOOD_GEM",cardInstanceId:gem.instanceId,targetInstanceId:idOf});
  assert.equal(s.players[0].tavernSpellsCast,count+1);assert.equal(s.players[0].hand.length,hand-1);
  assert.deepEqual([body().attack,body().health],[attack+gemAttack+4,health+gemHealth+2]);
});

test("v104 Tidecaller only adds the verified pool print and old versions remain restorable",()=>{
  const id="s15-BG36_704";
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(123,undefined,season,S15_V103_ROSTER_VERSION),current=createGame(123,undefined,season,S15_V104_ROSTER_VERSION);
    assert.deepEqual(Object.keys(current.pool).filter(k=>!Object.hasOwn(old.pool,k)),[id]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(current.pool,k)),[]);
    assert.deepEqual(current.spellPool,old.spellPool);
    assert.deepEqual(restoreSave(old).pool,old.pool);
    assert.deepEqual(restoreSave(current).pool,current.pool);
    const future=structuredClone(old);future.pool[id]=1;assert.equal(normalizePersistedGameState(future),null);
  }
  for(const copies of [1,3]){
    let s=eligibleRotationState(id,S15_V104_ROSTER_VERSION);
    s=refreshOnly(s,id,copies,4);assert.equal(s.players[0].shop.length,0);
    s=buyCopies(s,id,copies);s=playMinion(s,id);
    const body=restoreSave(s).players[0].board.find(c=>c.definitionId===id)!;
    assert.deepEqual([body.cardId,body.tier,body.tribes,body.attack,body.health,body.golden],
      [copies===3?"BG36_704_G":"BG36_704",5,["murloc"],copies===3?12:6,copies===3?18:9,copies===3]);
  }
});
test("v104 Tidecaller buffs living board and held Murlocs, golden doubles, direct shop target counts but untargeted or other-tribe spells do not",()=>{
  const id="s15-BG36_704",fish="s15-BG32_336",other="BG24_715";
  for(const copies of [1,3]){
    let s=eligibleRotationState(id,S15_V104_ROSTER_VERSION);s.players[0].heroPowerId=null;s.players[0].trinketIds=[];
    for(const [card,n] of [[id,copies],[fish,1],[other,1]] as const){s=buyCopies(s,card,n);s=playMinion(s,card);}
    s=buyCopies(s,fish);s=buyCopies(s,other);
    const board=s.players[0].board;
    const fishId=board.find(c=>c.definitionId===fish)!.instanceId;
    const sourceId=board.find(c=>c.definitionId===id)!.instanceId;
    const otherId=board.find(c=>c.definitionId===other)!.instanceId;
    const handFish=s.players[0].hand.find(c=>c.definitionId===fish)!.instanceId;
    const handOther=s.players[0].hand.find(c=>c.definitionId===other)!.instanceId;
    const stats=()=>Object.fromEntries([...s.players[0].board,...s.players[0].hand.filter(c=>c.kind==="minion")].map(c=>[c.instanceId,[c.attack,c.health]]));
    function cast(targetId?:string,shopSource=false,spell="tavern-spell-pointy-arrow"){
      s=spellOnly(s,spell,6);
      s=gameReducer(s,{type:"BUY_TAVERN_SPELL",spellInstanceId:s.players[0].spellShop!.instanceId});
      if(shopSource){s=refreshOnly(s,fish,1,6);targetId=s.players[0].shop[0].instanceId;}
      const card=s.players[0].hand.find(c=>c.definitionId===spell)!;
      s=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:card.instanceId,...(targetId?{targetInstanceId:targetId}:{})});
      assert.ok(!s.players[0].hand.some(c=>c.instanceId===card.instanceId));
    }
    let prior=stats();cast(otherId);assert.deepEqual(stats()[fishId],prior[fishId]);assert.deepEqual(stats()[handFish],prior[handFish]);
    const scale=copies===3?2:1;
    prior=stats();cast(undefined,true);
    for(const key of [fishId,sourceId,handFish])assert.deepEqual(stats()[key],[prior[key][0]+3*scale,prior[key][1]+4*scale]);
    for(const key of [otherId,handOther])assert.deepEqual(stats()[key],prior[key]);
    prior=stats();cast(undefined,false,"tavern-spell-tavern-coin");assert.deepEqual(stats(),prior);
    for(const target of [fishId,sourceId]){
      prior=stats();cast(target);
      for(const key of [fishId,sourceId,handFish])
        assert.deepEqual(stats()[key],[prior[key][0]+3*scale+(key===target?4:0),prior[key][1]+4*scale]);
      for(const key of [otherId,handOther])assert.deepEqual(stats()[key],prior[key]);
    }
    const restored=restoreSave(s);
    const snapshot=(cards:GameState["players"][number]["hand"])=>cards.map(c=>c.kind==="minion"?[c.instanceId,c.cardId,c.attack,c.health,c.golden]:[c.instanceId,c.cardId]);
    assert.deepEqual(snapshot(restored.players[0].board),snapshot(s.players[0].board));
    assert.deepEqual(snapshot(restored.players[0].hand),snapshot(s.players[0].hand));
  }
});
test("v104 Tidecaller spellcraft and Blood Gem are actual target-spell events, not Tavern spell-only",()=>{
  const id="s15-BG36_704",fish="s15-BG32_336";
  const defs=[id,fish,"BG27_002","BG20_100"];
  let s:GameState|undefined;
  for(let seed=0x54a00;seed<0x54b00;seed++){
    const candidate=createGame(seed,undefined,FROSTLAMP_SEASON_ID,S15_V104_ROSTER_VERSION);
    if(defs.every(d=>candidate.pool[d]>0)){s=candidate;break;}
  }
  assert.ok(s);s.players[0].heroPowerId=null;s.players[0].trinketIds=[];
  for(const d of defs){s=buyCopies(s,d);s=playMinion(s,d);}
  const spell=s.players[0].hand.find(c=>c.definitionId==="generated-slimy-shield")!;
  const gem=s.players[0].hand.find(c=>c.kind==="bloodGem")!;assert.ok(spell&&gem);
  const target=s.players[0].board.find(c=>c.definitionId===fish)!.instanceId;
  const source=()=>s!.players[0].board.find(c=>c.definitionId===id)!;
  let prior=[source().attack,source().health];
  s=gameReducer(s,{type:"CAST_SPELLCRAFT",cardInstanceId:spell.instanceId,targetInstanceId:target});
  assert.deepEqual([source().attack,source().health],[prior[0]+3,prior[1]+4]);
  prior=[source().attack,source().health];
  s=gameReducer(s,{type:"CAST_BLOOD_GEM",cardInstanceId:gem.instanceId,targetInstanceId:target});
  assert.deepEqual([source().attack,source().health],[prior[0]+3,prior[1]+4]);
});
test("v104 multiple live Tidecallers stack but a held source cannot trigger",()=>{
  const id="s15-BG36_704";
  let pair=eligibleRotationState(id,S15_V104_ROSTER_VERSION);pair.players[0].heroPowerId=null;pair.players[0].trinketIds=[];
  pair=buyCopies(pair,id);pair=playMinion(pair,id);
  pair=buyCopies(pair,id);pair=playMinion(pair,id);
  function pointy(state:GameState,target:string){
    state=spellOnly(state,"tavern-spell-pointy-arrow",6);
    state=gameReducer(state,{type:"BUY_TAVERN_SPELL",spellInstanceId:state.players[0].spellShop!.instanceId});
    const spell=state.players[0].hand.find(c=>c.definitionId==="tavern-spell-pointy-arrow")!;
    return gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:spell.instanceId,targetInstanceId:target});
  }
  let before=pair.players[0].board.map(c=>[c.attack,c.health]);
  pair=pointy(pair,pair.players[0].board[0].instanceId);
  assert.deepEqual(pair.players[0].board.map(c=>[c.attack,c.health]),[[before[0][0]+10,before[0][1]+8],[before[1][0]+6,before[1][1]+8]]);
  let held=eligibleRotationState(id,S15_V104_ROSTER_VERSION);held.players[0].heroPowerId=null;held.players[0].trinketIds=[];
  held=buyCopies(held,"s15-BG32_336");held=playMinion(held,"s15-BG32_336");held=buyCopies(held,id);
  before=held.players[0].board.map(c=>[c.attack,c.health]);
  const handBefore=held.players[0].hand.find(c=>c.definitionId===id)!;
  assert.equal(handBefore.kind,"minion");
  held=pointy(held,held.players[0].board[0].instanceId);
  assert.deepEqual(held.players[0].board.map(c=>[c.attack,c.health]),[[before[0][0]+4,before[0][1]]]);
  const handAfter=held.players[0].hand.find(c=>c.definitionId===id)!;
  assert.deepEqual(handAfter,handBefore);
});

test("v105 Batty Terrorguard adds one exact print, preserves historical pools and triples",()=>{
  const id="s15-BG31_871";
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(123,undefined,season,S15_V104_ROSTER_VERSION),current=createGame(123,undefined,season,S15_V105_ROSTER_VERSION);
    assert.deepEqual(Object.keys(current.pool).filter(k=>!Object.hasOwn(old.pool,k)),[id]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(current.pool,k)),[]);
    assert.deepEqual(current.spellPool,old.spellPool);
    assert.deepEqual(restoreSave(old).pool,old.pool);
    assert.deepEqual(restoreSave(current).pool,current.pool);
    const future=structuredClone(old);future.pool[id]=1;assert.equal(normalizePersistedGameState(future),null);
  }
  for(const copies of [1,3]){
    let state=eligibleRotationState(id,S15_V105_ROSTER_VERSION);
    state=refreshOnly(state,id,copies,5);assert.equal(state.players[0].shop.length,0);
    state=buyCopies(state,id,copies);state=playMinion(state,id);
    const c=restoreSave(state).players[0].board.find(m=>m.definitionId===id)!;
    assert.deepEqual([c.cardId,c.tier,c.tribes,c.attack,c.health,c.golden],
      [copies===3?"BG31_871_G":"BG31_871",6,["demon"],copies===3?12:6,copies===3?4:2,copies===3]);
  }
});
test("v105 Batty Tavern spell feeds another board Demon exactly once, golden doubles and pool returns",()=>{
  const id="s15-BG31_871",demon="s15-BG36_762",food="BG24_009",coin="tavern-spell-tavern-coin";
  for(const copies of [1,3]){
    let s=eligibleRotationState(id,S15_V105_ROSTER_VERSION);s.players[0].heroPowerId=null;s.players[0].trinketIds=[];
    s=buyCopies(s,id,copies);s=playMinion(s,id);
    s=buyCopies(s,demon);s=playMinion(s,demon);
    s=spellOnly(s,coin,6);s=gameReducer(s,{type:"BUY_TAVERN_SPELL",spellInstanceId:s.players[0].spellShop!.instanceId});
    s=refreshOnly(s,food,2,6);
    const source=s.players[0].board.find(c=>c.definitionId===id)!;
    const recipient=s.players[0].board.find(c=>c.definitionId===demon)!;
    const prior=structuredClone(s.players[0].board),offer=s.players[0].shop[0];
    assert.equal(s.players[0].shop.length,2);assert.equal(s.pool[food],0);
    const card=s.players[0].hand.find(c=>c.definitionId===coin)!;
    s=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:card.instanceId});
    const after=s.players[0].board.find(c=>c.instanceId===recipient.instanceId)!;
    const scale=copies===3?2:1;
    assert.deepEqual([after.attack,after.health],[recipient.attack+offer.attack*scale,recipient.health+offer.health*scale]);
    assert.deepEqual(s.players[0].board.find(c=>c.instanceId===source.instanceId),prior.find(c=>c.instanceId===source.instanceId));
    assert.equal(s.players[0].shop.length,1);assert.equal(s.pool[food],1);
    assert.ok(!s.players[0].hand.some(c=>c.instanceId===card.instanceId));
    assert.deepEqual(restoreSave(s).players[0].board.map(c=>[c.cardId,c.attack,c.health]),s.players[0].board.map(c=>[c.cardId,c.attack,c.health]));
  }
});
test("v105 Batty requires a different friendly Demon on board, and no food is a no-op",()=>{
  const id="s15-BG31_871",demon="s15-BG36_762",food="BG24_009",coin="tavern-spell-tavern-coin";
  for(const situation of ["onlySelf","heldSource","emptyShop"]){
    let s=eligibleRotationState(id,S15_V105_ROSTER_VERSION);s.players[0].heroPowerId=null;s.players[0].trinketIds=[];
    s=buyCopies(s,id);if(situation!=="heldSource")s=playMinion(s,id);
    s=buyCopies(s,demon);if(situation!=="onlySelf")s=playMinion(s,demon);
    s=spellOnly(s,coin,6);s=gameReducer(s,{type:"BUY_TAVERN_SPELL",spellInstanceId:s.players[0].spellShop!.instanceId});
    if(situation!=="emptyShop")s=refreshOnly(s,food,1,6);
    const card=s.players[0].hand.find(c=>c.definitionId===coin)!;
    const shop=structuredClone(s.players[0].shop),board=structuredClone(s.players[0].board),pool=structuredClone(s.pool);
    s=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:card.instanceId});
    assert.deepEqual(s.players[0].shop,shop);assert.deepEqual(s.players[0].board,board);assert.deepEqual(s.pool,pool);
  }
});
test("v105 Batty does not consume shop on ordinary Spellcraft or Blood Gem",()=>{
  const id="s15-BG31_871",demon="s15-BG36_762",food="BG24_009";
  const defs=[id,demon,"BG27_002","BG20_100"];
  let s:GameState|undefined;
  for(let seed=0x54a00;seed<0x54b00;seed++){
    const candidate=createGame(seed,undefined,FROSTLAMP_SEASON_ID,S15_V105_ROSTER_VERSION);
    if(defs.every(d=>candidate.pool[d]>0)){s=candidate;break;}
  }
  assert.ok(s);s.players[0].heroPowerId=null;s.players[0].trinketIds=[];
  for(const d of defs){s=buyCopies(s,d);s=playMinion(s,d);}
  const craft=s.players[0].hand.find(c=>c.definitionId==="generated-slimy-shield")!;
  const gem=s.players[0].hand.find(c=>c.kind==="bloodGem")!;assert.ok(craft&&gem);
  s=refreshOnly(s,food,1,6);
  const target=s.players[0].board.find(c=>c.definitionId===id)!.instanceId;
  const shop=structuredClone(s.players[0].shop),before=s.players[0].tavernSpellsCast;
  s=gameReducer(s,{type:"CAST_SPELLCRAFT",cardInstanceId:craft.instanceId,targetInstanceId:target});
  assert.deepEqual(s.players[0].shop,shop);
  s=gameReducer(s,{type:"CAST_BLOOD_GEM",cardInstanceId:gem.instanceId,targetInstanceId:target});
  assert.deepEqual(s.players[0].shop,shop);assert.equal(s.players[0].tavernSpellsCast,before);
});

test("v106 Balladist replaces only the old Pirate print and preserves saved rosters and spell pools",()=>{
  const id="s15-BG26_814", oldId="BG26_814";
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    let seen=false;
    for(let seed=0x62200;seed<0x62220;seed++){
      const old=createGame(seed,undefined,season,S15_V105_ROSTER_VERSION);
      if(!Object.hasOwn(old.pool,oldId))continue;
      const current=createGame(seed,undefined,season,S15_V106_ROSTER_VERSION);
      assert.deepEqual(Object.keys(current.pool).filter(k=>!Object.hasOwn(old.pool,k)),[id]);
      assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(current.pool,k)),[oldId]);
      assert.deepEqual(current.spellPool,old.spellPool);
      assert.deepEqual(restoreSave(old).pool,old.pool);
      assert.deepEqual(restoreSave(current).pool,current.pool);
      const future=structuredClone(old);future.pool[id]=1;
      assert.equal(normalizePersistedGameState(future),null);
      const retired=structuredClone(current);retired.pool[oldId]=1;
      assert.equal(normalizePersistedGameState(retired),null);
      seen=true;break;
    }
    assert.ok(seen,"Pirates available");
  }
  for(const copies of [1,3]){
    let state=createGame(123,undefined,FROSTLAMP_SEASON_ID,S15_V106_ROSTER_VERSION);
    assert.ok(state.pool[id]>0);
    state.players[0].heroPowerId=null;state.players[0].trinketIds=[];
    state=buyCopies(state,id,copies);
    const spent=state.players[0].goldSpentThisTurn;
    state=playMinion(state,id);
    const c=state.players[0].board.find(m=>m.definitionId===id)!;
    assert.deepEqual([c.cardId,c.tier,c.tribes,c.attack,c.health,c.golden],
      [copies===3?"BG26_814_G":"BG26_814",4,["pirate"],copies===3?6:3,copies===3?8:4,copies===3]);
    const pending=state.pendingInteraction;
    assert.ok(pending?.kind==="target");
    assert.equal(pending.health,spent+2);
    assert.equal(pending.attack,0);
    assert.equal(pending.repetitions,copies===3?2:1);
    assert.deepEqual(pending.optionInstanceIds,[c.instanceId]);
    state=gameReducer(state,{type:"RESOLVE_INTERACTION",interactionId:pending.interactionId,optionInstanceId:c.instanceId});
    assert.equal(restoreSave(state).players[0].board[0].health,c.health+(spent+2)*(copies===3?2:1));
  }
});

test("v107 Humming Bird replaces exactly its historical print and is actually recruitable and tripled",()=>{
  const id="s15-BG26_805",oldId="BG26_805";
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(123,undefined,season,S15_V106_ROSTER_VERSION),current=createGame(123,undefined,season,S15_V107_ROSTER_VERSION);
    assert.deepEqual(Object.keys(current.pool).filter(k=>!Object.hasOwn(old.pool,k)),[id]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(current.pool,k)),[oldId]);
    assert.deepEqual(current.spellPool,old.spellPool);
    assert.deepEqual(restoreSave(old).pool,old.pool);assert.deepEqual(restoreSave(current).pool,current.pool);
    const future=structuredClone(old);future.pool[id]=1;assert.equal(normalizePersistedGameState(future),null);
    const retired=structuredClone(current);retired.pool[oldId]=1;assert.equal(normalizePersistedGameState(retired),null);
  }
  for(const copies of [1,3]){
    let state=eligibleRotationState(id,S15_V107_ROSTER_VERSION);
    state.players[0].heroPowerId=null;state.players[0].trinketIds=[];
    state=buyCopies(state,id,copies);state=playMinion(state,id);
    const c=restoreSave(state).players[0].board.find(m=>m.definitionId===id)!;
    assert.deepEqual([c.cardId,c.tier,c.tribes,c.attack,c.health,c.golden],
      [copies===3?"BG26_805_G":"BG26_805",2,["beast"],copies===3?2:1,copies===3?6:3,copies===3]);
  }
});

test("v108 Traverser is recruitable and Chromadrakes are generated-only, preserving v107",()=>{
  const id="s15-BG37_012";
  const tokens=["BG34_634t","BG34_635t","BG34_636t","BG34_637t","BG34_638t"];
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(123,undefined,season,S15_V107_ROSTER_VERSION),current=createGame(123,undefined,season,S15_V108_ROSTER_VERSION);
    assert.ok(old.pool[tokens[0]]>0);
    assert.deepEqual(Object.keys(current.pool).filter(k=>!Object.hasOwn(old.pool,k)),[id]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(current.pool,k)).sort(),tokens);
    assert.deepEqual(current.spellPool,old.spellPool);
    assert.deepEqual(restoreSave(old).pool,old.pool);
    assert.deepEqual(restoreSave(current).pool,current.pool);
    for(const token of tokens){
      const polluted=structuredClone(current);polluted.pool[token]=1;
      assert.equal(normalizePersistedGameState(polluted),null);
      assert.ok(!rosterRotationEligibility(S15_V108_ROSTER_VERSION).excluded.includes(token));
      assert.ok(getMinionDefinition(token).battlecry);
    }
    const future=structuredClone(old);future.pool[id]=1;assert.equal(normalizePersistedGameState(future),null);
  }
  for(const copies of [1,3]){
    let state=eligibleRotationState(id,S15_V108_ROSTER_VERSION);
    state.players[0].heroPowerId=null;state.players[0].trinketIds=[];
    state=buyCopies(state,id,copies);state=playMinion(state,id);
    const c=restoreSave(state).players[0].board.find(m=>m.definitionId===id)!;
    assert.deepEqual([c.cardId,c.tier,c.tribes,c.attack,c.health,c.golden],
      [copies===3?"BG37_012_G":"BG37_012",4,["dragon"],copies===3?6:3,copies===3?10:5,copies===3]);
  }
});

test("v109 retires exactly four verified neutral cards and preserves v108 and Chromadrakes",()=>{
  const retired=["BG29_840","BG29_841","BG29_862","BG32_341"];
  const tokens=["BG34_634t","BG34_635t","BG34_636t","BG34_637t","BG34_638t"];
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(123,undefined,season,S15_V108_ROSTER_VERSION),current=createGame(123,undefined,season,S15_V109_ROSTER_VERSION);
    assert.deepEqual(Object.keys(current.pool).filter(k=>!Object.hasOwn(old.pool,k)),[]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(current.pool,k)).sort(),retired);
    assert.deepEqual(current.spellPool,old.spellPool);
    assert.deepEqual(restoreSave(old).pool,old.pool);
    assert.deepEqual(restoreSave(current).pool,current.pool);
    const oldEligibility=rosterRotationEligibility(S15_V108_ROSTER_VERSION),nextEligibility=rosterRotationEligibility(S15_V109_ROSTER_VERSION);
    assert.deepEqual(nextEligibility.required,oldEligibility.required);
    assert.deepEqual(nextEligibility.excluded.filter(id=>!oldEligibility.excluded.includes(id)).sort(),retired);
    for(const id of retired){
      assert.ok(old.pool[id]>0);assert.ok(getMinionDefinition(id).collectible);
      const polluted=structuredClone(current);polluted.pool[id]=1;
      assert.equal(normalizePersistedGameState(polluted),null);
    }
    for(const token of tokens){
      assert.ok(nextEligibility.poolExcluded.includes(token));assert.ok(!nextEligibility.excluded.includes(token));
      assert.ok(!Object.hasOwn(current.pool,token));
      const polluted=structuredClone(current);polluted.pool[token]=1;
      assert.equal(normalizePersistedGameState(polluted),null);
    }
  }
});

test("v108 historical golden champion and frozen retired offer genuinely save, recruit and sell",()=>{
  let state=eligibleRotationState("BG29_840",S15_V108_ROSTER_VERSION);
  state.players[0].heroPowerId=null;state.players[0].trinketIds=[];
  state=buyCopies(state,"BG29_840",3);state=playMinion(state,"BG29_840");
  assert.equal(state.players[0].board[0].cardId,"BG29_840_G");
  state=refreshOnly(state,"BG29_841",1,6);
  state.players[0].frozen=true;
  state=restoreSave(state);
  assert.equal(state.contentVersion,S15_V108_ROSTER_VERSION);
  assert.equal(state.players[0].board[0].golden,true);
  assert.equal(state.players[0].shop[0].definitionId,"BG29_841");
  state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});state=playMinion(state,"BG29_841");
  assert.ok(state.players[0].board.some(c=>c.definitionId==="BG29_841"));
  state=gameReducer(state,{type:"SELL_MINION",boardIndex:0});
  assert.equal(restoreSave(state).pool.BG29_840,3);
});

const V110_CANNONEER="s15-BG37_314";
function buyMissionSpell(state:GameState,id:string):GameState{
  state=spellOnly(state,id,6);
  const spell=state.players[0].spellShop!;
  assert.equal(spell.definitionId,id);
  return gameReducer(state,{type:"BUY_TAVERN_SPELL",spellInstanceId:spell.instanceId});
}
function castMissionSpell(state:GameState,id:string,target:string):GameState{
  state=buyMissionSpell(state,id);
  const spell=state.players[0].hand.find(c=>c.definitionId===id)!;
  return gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:spell.instanceId,targetInstanceId:target});
}
function missionState(copies=1,version:PlayableRosterVersion=S15_V110_ROSTER_VERSION):GameState{
  let state=createGame(123,undefined,FROSTLAMP_SEASON_ID,version);
  state.players[0].heroPowerId=null;state.players[0].trinketIds=[];state.lobbySystemsEnabled=false;state.systemEventId=null;
  state=buyCopies(state,V110_CANNONEER,copies);return playMinion(state,V110_CANNONEER);
}
function isolateMissionFight(state:GameState):void {
  // A second controlled combat can have an exhausted opponent pool. Use its
  // prior actual persistent body as the fixture rather than inventing an offer.
  const enemy=state.players[1];
  if(!enemy.shop.some(card=>card.attack>0))enemy.shop=[...enemy.board];
  isolateV57Fight(state);
}
function missionSource(state:GameState){
  const c=state.players[0].board.find(m=>m.definitionId===V110_CANNONEER);assert.ok(c);return c;
}

test("v110 Cannoneer is the sole added recruitable card; v109 retirees and generated Chromadrakes remain excluded",()=>{
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=minionDefinitionsForSeason(season,S15_V109_ROSTER_VERSION),current=minionDefinitionsForSeason(season,S15_V110_ROSTER_VERSION);
    assert.deepEqual(current.filter(d=>!old.some(o=>o.id===d.id)).map(d=>d.id),[V110_CANNONEER]);
    assert.deepEqual(old.filter(d=>!current.some(o=>o.id===d.id)),[]);
    const prior=rosterRotationEligibility(S15_V109_ROSTER_VERSION),next=rosterRotationEligibility(S15_V110_ROSTER_VERSION);
    assert.deepEqual(next.required.filter(id=>!prior.required.includes(id)),[V110_CANNONEER]);
    for(const id of ["BG29_840","BG29_841","BG29_862","BG32_341","BG34_634t","BG34_635t","BG34_636t","BG34_637t","BG34_638t"])assert.ok(next.poolExcluded.includes(id));
  }
  for(const copies of [1,3]){
    const state=missionState(copies),card=missionSource(state);
    assert.deepEqual([card.cardId,card.tier,card.attack,card.health,card.tribes,card.golden],
      [copies===3?"BG37_314_G":"BG37_314",2,copies===3?2:1,copies===3?14:7,["pirate"],copies===3]);
    assert.equal(card.effectCounters?.missionCompleted??0,0);
    assert.ok(!card.description.includes("使命已完成"));
    assert.deepEqual(restoreSave(state).pool,state.pool);
    const invalid=structuredClone(state);missionSource(invalid).effectCounters={missionCompleted:2};assert.equal(normalizePersistedGameState(invalid),null);
    const old=createGame(123,undefined,FROSTLAMP_SEASON_ID,S15_V110_ROSTER_VERSION);old.contentVersion=S15_V109_ROSTER_VERSION;assert.equal(normalizePersistedGameState(old),null);
  }
});

test("v110 Mission checks six Attack at end turn, rewards ordinary and golden once even with Drakkari",()=>{
  for(const copies of [1,3]){
    let state=missionState(copies); const id=missionSource(state).instanceId;
    const initial=state.players[0].maxGold;
    state=buyCopies(state,"BG26_ICC_901");state=playMinion(state,"BG26_ICC_901");
    state=castMissionSpell(state,"tavern-spell-pointy-arrow",id);
    assert.equal(missionSource(state).attack,copies===3?6:5);
    assert.equal(state.players[0].maxGold,initial);assert.equal(missionSource(state).effectCounters?.missionCompleted??0,0);
    if(copies===1){
      const below=structuredClone(state);isolateMissionFight(below);
      const end=gameReducer(below,{type:"END_TURN"});assert.equal(end.players[0].maxGold,initial);assert.equal(missionSource(end).effectCounters?.missionCompleted??0,0);
      state=castMissionSpell(state,"tavern-spell-tavern-dish-banana",id);
    }
    isolateMissionFight(state);state=restoreSave(gameReducer(state,{type:"END_TURN"}));
    const reward=copies===3?2:1;assert.equal(state.players[0].maxGold,initial+reward);
    assert.equal(missionSource(state).effectCounters?.missionCompleted,1);assert.ok(missionSource(state).description.includes("使命已完成"));
    state=gameReducer(state,{type:"CONTINUE"});assert.equal(state.phase,"recruit");
    assert.equal(state.players[0].gold,recruitGoldCapacity(state,state.players[0]));
    isolateMissionFight(state);state=restoreSave(gameReducer(state,{type:"END_TURN"}));
    assert.equal(state.players[0].maxGold,initial+reward);assert.equal(missionSource(state).effectCounters?.missionCompleted,1);
  }
});

test("v110/v144 a completed Cannoneer resets through a real Triple, not through another end-turn pulse or in-place golden",()=>{
  for (const version of [S15_V110_ROSTER_VERSION,S15_V144_ROSTER_VERSION] as const) {
  let state=missionState(1,version);const id=missionSource(state).instanceId,initial=state.players[0].maxGold;
  state=castMissionSpell(state,"tavern-spell-pointy-arrow",id);state=castMissionSpell(state,"tavern-spell-tavern-dish-banana",id);
  isolateMissionFight(state);state=restoreSave(gameReducer(state,{type:"END_TURN"}));
  assert.equal(state.players[0].maxGold,initial+1);state=gameReducer(state,{type:"CONTINUE"});
  // An in-place golden effect does not create a new triple mission.
  let transformed=structuredClone(state);
  transformed=castMissionSpell(transformed,S15_EYES_OF_EARTH_MOTHER_ID,id);
  assert.equal(missionSource(transformed).golden,true);assert.equal(missionSource(transformed).effectCounters?.missionCompleted,1);
  isolateMissionFight(transformed);transformed=gameReducer(transformed,{type:"END_TURN"});assert.equal(transformed.players[0].maxGold,initial+1);
  // Actual acquisition of two more copies consumes the completed ordinary card.
  state=buyCopies(state,V110_CANNONEER,2);const gold=state.players[0].hand.find(c=>c.definitionId===V110_CANNONEER)!;assert.ok(gold.kind==="minion");
  assert.equal(gold.golden,true);assert.equal(gold.effectCounters?.missionCompleted??0,0);assert.ok(gold.attack>=6);
  state=playMinion(state,V110_CANNONEER);isolateMissionFight(state);state=restoreSave(gameReducer(state,{type:"END_TURN"}));
  assert.equal(state.players[0].maxGold,initial+3);assert.equal(missionSource(state).effectCounters?.missionCompleted,1);
  }
});

test("v110 Mission in hand is inert even when threshold is met",()=>{
  let state=createGame(123,undefined,FROSTLAMP_SEASON_ID,S15_V110_ROSTER_VERSION);state=buyCopies(state,V110_CANNONEER);
  const held=state.players[0].hand.find(c=>c.definitionId===V110_CANNONEER)!;assert.ok(held.kind==="minion");held.attack=10;
  const oldHand=structuredClone(state.players[0].hand),gold=state.players[0].maxGold;
  isolateMissionFight(state);state.players[0].hand=oldHand;state=gameReducer(state,{type:"END_TURN"});
  assert.equal(state.players[0].maxGold,gold);
  const retained=state.players[0].hand.find(c=>c.definitionId===V110_CANNONEER);assert.ok(retained?.kind==="minion");assert.equal(retained.effectCounters?.missionCompleted??0,0);
});

test("v110 AI actually completes a visible Cannoneer mission with already-held simple buffs",()=>{
  let state=missionState();const id=missionSource(state).instanceId;
  state=buyCopies(state,"BG35_801");state=playMinion(state,"BG35_801");
  state=buyMissionSpell(state,"tavern-spell-pointy-arrow");state=buyMissionSpell(state,"tavern-spell-tavern-dish-banana");
  const human=state.players[0],ai=state.players[1];
  ai.board=human.board;human.board=[];ai.hand=human.hand;human.hand=[];
  ai.board.find(c=>c.definitionId==="BG35_801")!.attack=25;ai.board.find(c=>c.definitionId==="BG35_801")!.health=25;
  ai.heroPowerId=null;ai.trinketIds=[];ai.shop=[];ai.spellShop=null;ai.additionalSpellShop=[];ai.gold=0;ai.health=40;ai.armor=0;ai.tavernTier=4;
  state.round=8;state.pendingInteraction=null;
  const max=ai.maxGold,prior=JSON.stringify(state);
  const after=gameReducer(state,{type:"END_TURN"});assert.equal(JSON.stringify(state),prior);
  const real=after.players[1],source=real.board.find(c=>c.instanceId===id)!;
  assert.ok(source.attack>=6);assert.equal(source.effectCounters?.missionCompleted,1);assert.equal(real.maxGold,max+1);
  assert.ok(!real.hand.some(c=>c.definitionId==="tavern-spell-pointy-arrow"||c.definitionId==="tavern-spell-tavern-dish-banana"));
});

test("v110 checks Mission against actual final end-turn Attack, including existing friendly end-turn buffs",()=>{
  let state=missionState();const id=missionSource(state).instanceId,max=state.players[0].maxGold;
  state=castMissionSpell(state,"tavern-spell-pointy-arrow",id);assert.equal(missionSource(state).attack,5);
  state=buyCopies(state,"frostlamp-lantern-guide");state=playMinion(state,"frostlamp-lantern-guide");
  assert.equal(missionSource(state).attack,5);
  isolateMissionFight(state);state=restoreSave(gameReducer(state,{type:"END_TURN"}));
  assert.equal(missionSource(state).attack,7);assert.equal(state.players[0].maxGold,max+1);
  assert.equal(missionSource(state).effectCounters?.missionCompleted,1);
});

test("v110 separate ordinary mission copies each complete once",()=>{
  let state=missionState();state=buyCopies(state,V110_CANNONEER);state=playMinion(state,V110_CANNONEER);
  const ids=state.players[0].board.filter(c=>c.definitionId===V110_CANNONEER).map(c=>c.instanceId),max=state.players[0].maxGold;
  assert.equal(ids.length,2);
  for(const id of ids){state=castMissionSpell(state,"tavern-spell-pointy-arrow",id);state=castMissionSpell(state,"tavern-spell-tavern-dish-banana",id);}
  isolateMissionFight(state);state=restoreSave(gameReducer(state,{type:"END_TURN"}));
  assert.equal(state.players[0].maxGold,max+2);
  assert.ok(state.players[0].board.filter(c=>c.definitionId===V110_CANNONEER).every(c=>c.effectCounters?.missionCompleted===1));
});

test("v110 AI buys a visible Cannoneer before spending the exact held Attack buffs, with safety/insufficient-budget guards",()=>{
  let state=createGame(123,undefined,FROSTLAMP_SEASON_ID,S15_V110_ROSTER_VERSION);state.lobbySystemsEnabled=false;state.systemEventId=null;
  state=buyCopies(state,"BG35_801");state=playMinion(state,"BG35_801");
  state=buyMissionSpell(state,"tavern-spell-pointy-arrow");state=buyMissionSpell(state,"tavern-spell-tavern-dish-banana");
  state=refreshOnly(state,V110_CANNONEER,1,6);
  const human=state.players[0],ai=state.players[1];
  ai.board=human.board;human.board=[];ai.hand=human.hand;human.hand=[];ai.shop=human.shop;human.shop=[];
  ai.board[0].attack=25;ai.board[0].health=25;
  ai.heroPowerId=null;ai.trinketIds=[];ai.spellShop=null;ai.additionalSpellShop=[];ai.gold=3;ai.health=40;ai.armor=0;ai.tavernTier=4;
  state.round=8;state.pendingInteraction=null;const max=ai.maxGold,id=ai.shop[0].instanceId,prior=JSON.stringify(state);
  const result=gameReducer(state,{type:"END_TURN"});assert.equal(JSON.stringify(state),prior);
  const real=result.players[1],source=real.board.find(c=>c.instanceId===id)!;
  assert.ok(source.attack>=6);assert.equal(source.effectCounters?.missionCompleted,1);assert.equal(real.maxGold,max+1);assert.equal(real.gold,0);assert.equal(source.poolCopies,1);
  for(const guard of ["low-health","insufficient"]){
    const guarded=structuredClone(state),p=guarded.players[1];
    if(guard==="low-health")p.health=17;else p.hand=p.hand.filter(c=>c.definitionId!=="tavern-spell-tavern-dish-banana");
    const after=gameReducer(guarded,{type:"END_TURN"});
    assert.equal(after.players[1].maxGold,max,guard+JSON.stringify(after.players[1].board.map(c=>[c.definitionId,c.attack,c.effectCounters])));
    assert.ok(!after.players[1].board.some(c=>c.definitionId===V110_CANNONEER&&c.effectCounters?.missionCompleted===1));
  }
});

test("mission economy observer separates actual reward, immediate elimination and next surviving allocation",()=>{
  function fixture(lethal:boolean):MissionGameRecord{
    let state=missionState();const missionId=missionSource(state).instanceId;
    state=castMissionSpell(state,"tavern-spell-pointy-arrow",missionId);
    state=castMissionSpell(state,"tavern-spell-tavern-dish-banana",missionId);
    isolateMissionFight(state);const p0=state.players[0],p1=state.players[1];
    // Transfer the actual purchased, buffed body into the focal AI test seat;
    // other seat is the standard controlled large opponent from isolate.
    [p0.board,p1.board]=[p1.board,p0.board];
    for(const p of state.players){p.isHuman=false;p.gold=0;p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.heroPowerId=null;p.trinketIds=[];}
    p1.health=lethal?1:40;p1.armor=0;state.round=5;state.pendingInteraction=null;
    const rows:AiMissionEconomyRow[]=[],eliminations:MissionGameRecord["eliminations"]=[];
    function step(){
      const before=state,observed=advanceHeadlessGameWithMissionEconomyDiagnostics(state,r=>rows.push(r));
      assert.deepEqual(observed,advanceHeadlessGame(state));
      for(const p of before.players)if(p.alive&&!observed.players.find(q=>q.id===p.id)?.alive)eliminations.push({seat:p.id,round:before.round});
      state=observed;
    }
    step();assert.ok(rows.some(r=>r.kind==="recruit"&&r.seat==="player-1"&&r.rewards.some(a=>a.id===missionId&&a.maxGold===1&&a.gold===0)));
    assert.equal(state.players[1].alive,!lethal);
    if(state.phase==="combat")step();
    if(!lethal){assert.ok(rows.some(r=>r.kind==="allocation"&&r.seat==="player-1"&&r.capacity===9&&r.baseGold===8&&r.maxGold===11));assert.equal(state.phase,"recruit");step();}
    else assert.ok(!rows.some(r=>r.kind==="allocation"&&r.seat==="player-1"));
    return {seed:lethal?1:2,phaseCount:lethal?2:3,trajectorySha256:"a".repeat(64),rows:rows.filter(r=>r.seat!=="player-0"),eliminations,placements:state.players.map(p=>p.placement??null)};
  }
  const lethal=fixture(true),survivor=fixture(false);
  const report=summarizeMissionEconomy([lethal,survivor]);
  assert.equal(report.total.uniqueRewards,2);assert.equal(report.total.rewardCap,2);
  assert.equal(report.total.immediateEliminatedRewards,1);assert.equal(report.total.unallocatedRewards,1);
  assert.equal(report.total.capacityOpportunity,1);assert.equal(report.total.laterRecruitCount,1);
  assert.ok(report.total.laterRecruitGoldSpent>=0);assert.equal(report.candidateScreenEligible,false);
  const broken=structuredClone(survivor);const allocation=broken.rows.find(row=>row.kind==="allocation");assert.ok(allocation?.kind==="allocation");allocation.allocated+=1;
  assert.throws(()=>summarizeMissionEconomy([broken]),/allocation identity mismatch/);
  const duplicate=structuredClone(lethal),rewardRow=duplicate.rows.find(r=>r.kind==="recruit"&&r.rewards.length>0);assert.ok(rewardRow?.kind==="recruit");rewardRow.rewards.push({...rewardRow.rewards[0]});
  assert.throws(()=>summarizeMissionEconomy([duplicate]),/duplicate or invalid physical reward/);
});

const V111_FORGE="s15-BG36_884";
const V111_ARROW="tavern-spell-pointy-arrow";
function forgeState():GameState{
  let state=createGame(123,undefined,FROSTLAMP_SEASON_ID,S15_V111_ROSTER_VERSION);
  state.lobbySystemsEnabled=false;state.systemEventId=null;
  state.players[0].heroPowerId=null;state.players[0].trinketIds=[];
  state=buyCopies(state,"BG35_801");state=playMinion(state,"BG35_801");
  return state;
}
function offerForge(state:GameState):GameState{
  return spellOnly(state,V111_FORGE,4);
}

test("v111 adds exactly Weapons Forge to all three spell pools, retains old minion and spell prints",()=>{
  const d=getTavernSpellDefinition(V111_FORGE);
  assert.deepEqual([d.cardId,d.name,d.tier,d.cost,d.target,d.effectSupport],["BG36_884","武器锻造",4,2,"none","complete"]);
  assert.ok(!tavernSpellGrantsStats(d)); // grants cards, not immediate stats
  assert.equal(tavernSpellIsAvailable(d,["undead","pirate"]),true);
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(123,undefined,season,S15_V110_ROSTER_VERSION);
    const current=createGame(123,undefined,season,S15_V111_ROSTER_VERSION);
    assert.deepEqual(minionDefinitionsForSeason(season,S15_V111_ROSTER_VERSION),minionDefinitionsForSeason(season,S15_V110_ROSTER_VERSION));
    assert.deepEqual(current.pool,old.pool);
    assert.deepEqual(Object.keys(current.spellPool).filter(k=>!Object.hasOwn(old.spellPool,k)),[V111_FORGE]);
    assert.deepEqual(Object.keys(old.spellPool).filter(k=>!Object.hasOwn(current.spellPool,k)),[]);
    assert.deepEqual(restoreSave(old).spellPool,old.spellPool);
    assert.deepEqual(restoreSave(current).spellPool,current.spellPool);
    const future=structuredClone(old);future.spellPool[V111_FORGE]=1;assert.equal(normalizePersistedGameState(future),null);
    const missing=structuredClone(current);delete missing.spellPool[V111_FORGE];assert.equal(normalizePersistedGameState(missing),null);
  }
  // A historical save cannot smuggle in a future print in a frozen shop or hand.
  const nextOffer=offerForge(forgeState()).players[0].spellShop!;
  const prior=createGame(123,undefined,FROSTLAMP_SEASON_ID,S15_V110_ROSTER_VERSION);
  const futureOffer=structuredClone(prior);futureOffer.players[0].spellShop=nextOffer;
  assert.equal(normalizePersistedGameState(futureOffer),null);
  const futureHand=structuredClone(prior);futureHand.players[0].hand=[nextOffer];
  assert.equal(normalizePersistedGameState(futureHand),null);
  // A Tier 3 Tavern cannot roll this Tier 4 spell even when the only pool entry remains.
  const below=spellOnly(createGame(123,undefined,FROSTLAMP_SEASON_ID,S15_V111_ROSTER_VERSION),V111_FORGE,3);
  assert.equal(below.players[0].spellShop,null);
});

test("v111 real Forge purchase, no-target cast, three independent free Arrows and save restore",()=>{
  let state=offerForge(forgeState());
  const offer=state.players[0].spellShop!;assert.equal(offer.definitionId,V111_FORGE);
  const player=state.players[0],target=player.board[0].instanceId;
  const gold=player.gold,attack=player.board[0].attack,health=player.board[0].health;
  assert.equal(getTavernSpellPurchaseQuote(state,player.id,offer.instanceId)?.cost,2);
  state=gameReducer(state,{type:"BUY_TAVERN_SPELL",spellInstanceId:offer.instanceId});
  assert.equal(state.players[0].gold,gold-2);
  const arrowPool=state.spellPool[V111_ARROW],castCount=state.players[0].tavernSpellsCast;
  const bad=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:offer.instanceId,targetInstanceId:target});
  assert.deepEqual(bad,state);
  state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:offer.instanceId});
  assert.equal(state.players[0].gold,gold-2);
  assert.equal(state.players[0].tavernSpellsCast,castCount+1);
  assert.equal(state.spellPool[V111_ARROW],arrowPool);
  assert.deepEqual(state.players[0].board.map(c=>[c.attack,c.health]),[[attack,health]]);
  const arrows=state.players[0].hand.filter(c=>c.definitionId===V111_ARROW);
  assert.equal(arrows.length,3);assert.equal(new Set(arrows.map(c=>c.instanceId)).size,3);
  assert.ok(arrows.every(c=>c.cardId==="EBG_Spell_014"&&c.kind==="tavernSpell"));
  state=restoreSave(state);
  assert.deepEqual(state.players[0].hand.filter(c=>c.definitionId===V111_ARROW),arrows);
  for(const arrow of arrows)state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:arrow.instanceId,targetInstanceId:target});
  assert.equal(state.players[0].tavernSpellsCast,castCount+4);
  assert.deepEqual(state.players[0].board.map(c=>[c.attack,c.health]),[[attack+12,health]]);
  assert.equal(state.spellPool[V111_ARROW],arrowPool);
});

test("v111 partially full hand grants only available Arrows, including the just-freed Forge slot",()=>{
  for(const fill of [7,8,9]){
    let state=offerForge(forgeState());const offer=state.players[0].spellShop!;
    state=gameReducer(state,{type:"BUY_TAVERN_SPELL",spellInstanceId:offer.instanceId});
    const p=state.players[0],filler=state.players[1].shop[0];assert.ok(filler);
    const originals=Array.from({length:fill},(_,i)=>({...structuredClone(filler),poolCopies:0,instanceId:"forge-fill-"+i}));
    p.hand.push(...originals);
    const pool=state.spellPool[V111_ARROW];
    const next=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:offer.instanceId});
    assert.deepEqual(next.players[0].hand.slice(0,fill),originals);
    assert.equal(next.players[0].hand.length,10);
    assert.equal(next.players[0].hand.filter(c=>c.definitionId===V111_ARROW).length,10-fill);
    assert.equal(next.spellPool[V111_ARROW],pool);
  }
});

test("v111 AI actually buys Forge and converts all three Arrows into persistent attack",()=>{
  const state=offerForge(forgeState()),human=state.players[0],ai=state.players[1];
  ai.board=human.board;human.board=[];ai.board[0].attack=25;ai.board[0].health=25;
  ai.shop=[];ai.hand=[];ai.spellShop=human.spellShop;human.spellShop=null;
  ai.additionalSpellShop=[];ai.heroPowerId=null;ai.trinketIds=[];ai.gold=2;ai.health=40;ai.armor=0;ai.tavernTier=4;
  state.round=8;state.pendingInteraction=null;
  const sum=ai.board.reduce((t,c)=>t+c.attack,0),casts=ai.tavernSpellsCast,prior=JSON.stringify(state);
  const next=gameReducer(state,{type:"END_TURN"}),played=next.players[1];
  assert.equal(JSON.stringify(state),prior);
  assert.equal(played.gold,0);
  assert.ok(!played.hand.some(c=>c.definitionId===V111_FORGE||c.definitionId===V111_ARROW));
  assert.equal(played.tavernSpellsCast,casts+4);
  assert.equal(played.board.reduce((t,c)=>t+c.attack,0),sum+12);
});

test("v111 Forge Arrows complete a Cannoneer Mission through actual casting and the inherited save gate",()=>{
  let state=createGame(123,undefined,FROSTLAMP_SEASON_ID,S15_V111_ROSTER_VERSION);
  state.players[0].heroPowerId=null;state.players[0].trinketIds=[];
  state.lobbySystemsEnabled=false;state.systemEventId=null;
  state=buyCopies(state,V110_CANNONEER);state=playMinion(state,V110_CANNONEER);
  state=offerForge(state);
  const offer=state.players[0].spellShop!,target=missionSource(state).instanceId;
  const goldLimit=state.players[0].maxGold;
  state=gameReducer(state,{type:"BUY_TAVERN_SPELL",spellInstanceId:offer.instanceId});
  state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:offer.instanceId});
  const arrows=state.players[0].hand.filter(c=>c.definitionId===V111_ARROW);
  assert.equal(arrows.length,3);
  for(const arrow of arrows.slice(0,2))state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:arrow.instanceId,targetInstanceId:target});
  assert.equal(missionSource(state).attack,9);
  assert.equal(state.players[0].maxGold,goldLimit);
  isolateMissionFight(state);
  state=restoreSave(gameReducer(state,{type:"END_TURN"}));
  assert.equal(missionSource(state).effectCounters?.missionCompleted,1);
  assert.equal(state.players[0].maxGold,goldLimit+1);
});

const V112_WINNER="s15-BG30_103";
function travelSource(state:GameState){const c=state.players[0].board.find(m=>m.definitionId===V112_WINNER);assert.ok(c);return c;}
function travelRewards(state:GameState){return state.players[0].hand.filter(c=>c.kind==="tripleReward");}
function prepareTravelFight(state:GameState,enemyAttack:number,enemyHealth:number):void{
  const human=state.players[0],enemy=state.players[1];
  human.heroPowerId=null;human.trinketIds=[];human.health=40;human.armor=0;
  enemy.alive=true;enemy.health=40;enemy.armor=0;enemy.gold=0;enemy.heroPowerId=null;enemy.trinketIds=[];
  assert.ok(enemy.board[0]);enemy.board[0].attack=enemyAttack;enemy.board[0].health=enemyHealth;
  enemy.board[0].taunt=false;enemy.board[0].divineShield=false;enemy.board[0].reborn=false;
  enemy.shop=[];enemy.hand=[];enemy.spellShop=null;enemy.additionalSpellShop=[];
  for(const p of state.players.slice(2)){p.alive=false;p.health=0;p.board=[];p.hand=[];p.shop=[];p.gold=0;}
  state.lobbySystemsEnabled=false;state.systemEventId=null;state.round=8;
}
function travelState(copies=1,play=true,version:PlayableRosterVersion=S15_V112_ROSTER_VERSION):GameState{
  let state=createGame(123,undefined,FROSTLAMP_SEASON_ID,version);
  state.players[0].heroPowerId=null;state.players[0].trinketIds=[];
  state=buyCopies(state,V112_WINNER,copies);
  if(play)state=playMinion(state,V112_WINNER);
  state=buyCopies(state,"BG35_801");state=playMinion(state,"BG35_801");
  const human=state.players[0],enemy=state.players[1];
  enemy.board=[human.board.pop()!];human.tavernTier=3;
  // The natural Triple token is not the separate Mission reward.
  human.hand=human.hand.filter(c=>c.kind!=="tripleReward");
  prepareTravelFight(state,1,1);
  return state;
}

test("v112 Free Travel Winner is the single new normal recruit print, with v111 Forge and historical saves preserved",()=>{
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(123,undefined,season,S15_V111_ROSTER_VERSION),current=createGame(123,undefined,season,S15_V112_ROSTER_VERSION);
    assert.deepEqual(Object.keys(current.pool).filter(k=>!Object.hasOwn(old.pool,k)),[V112_WINNER]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(current.pool,k)),[]);
    assert.deepEqual(current.spellPool,old.spellPool);
    assert.deepEqual(restoreSave(old).pool,old.pool);assert.deepEqual(restoreSave(current).pool,current.pool);
    assert.ok(rosterRotationEligibility(S15_V112_ROSTER_VERSION).required.includes(V112_WINNER));
    const future=structuredClone(old);future.pool[V112_WINNER]=1;assert.equal(normalizePersistedGameState(future),null);
    const missing=structuredClone(current);delete missing.pool[V112_WINNER];assert.equal(normalizePersistedGameState(missing),null);
  }
  for(const copies of [1,3]){
    const state=travelState(copies),c=travelSource(state);
    assert.deepEqual([c.cardId,c.tier,c.attack,c.health,c.golden,c.tribes],[copies===3?"BG30_103_G":"BG30_103",2,copies===3?4:2,copies===3?4:2,copies===3,[]]);
    assert.equal(c.effectCounters?.missionCompleted??0,0);
    const invalid=structuredClone(state);travelSource(invalid).effectCounters={missionCompleted:2};assert.equal(normalizePersistedGameState(invalid),null);
    const old=structuredClone(state);old.contentVersion=S15_V111_ROSTER_VERSION;assert.equal(normalizePersistedGameState(old),null);
  }
});

test("v112 actual ordinary and Golden survivors retain the minion, earn exact Triple Rewards once and save the completed Mission",()=>{
  for(const copies of [1,3]){
    let state=travelState(copies);const id=travelSource(state).instanceId;
    assert.equal(travelRewards(state).length,0);
    const result=gameReducer(state,{type:"END_TURN"});
    assert.equal(result.lastBattle?.resultForHuman,"win");
    assert.ok(result.lastBattle?.finalBoards[result.humanPlayerId].some(c=>c.instanceId===id&&c.health>0));
    state=restoreSave(result);
    assert.equal(travelSource(state).instanceId,id);assert.equal(travelSource(state).effectCounters?.missionCompleted,1);
    assert.ok(travelSource(state).description.includes("使命已完成"));
    const count=copies===3?2:1;
    assert.equal(travelRewards(state).length,count);assert.ok(travelRewards(state).every(c=>c.tier===4));
    assert.equal(new Set(travelRewards(state).map(c=>c.instanceId)).size,count);
    const events=result.lastBattle?.events.filter(e=>e.type==="cardGain"&&e.actorInstanceId===id);
    assert.deepEqual(events?.map(e=>e.cardGainResult),Array.from({length:count},()=>"added"));
    assert.equal(travelSource(result).attack,copies===3?4:2);assert.equal(travelSource(result).health,copies===3?4:2);
    state=gameReducer(state,{type:"CONTINUE"});assert.equal(state.phase,"recruit");
    prepareTravelFight(state,1,1);
    state=restoreSave(gameReducer(state,{type:"END_TURN"}));
    assert.equal(travelRewards(state).length,count);assert.equal(travelSource(state).effectCounters?.missionCompleted,1);
  }
});

test("v112 death and Reborn replacement survival cannot complete the original Mission, nor can a held card",()=>{
  let state=travelState();const orig=travelSource(state);orig.reborn=true;
  prepareTravelFight(state,2,1);
  const dead=gameReducer(state,{type:"END_TURN"});
  assert.ok(dead.lastBattle?.events.some(e=>e.type==="death"&&e.actorInstanceId===orig.instanceId));
  assert.ok(dead.lastBattle?.finalBoards[dead.humanPlayerId].some(c=>c.definitionId===V112_WINNER&&c.instanceId!==orig.instanceId&&c.health>0));
  assert.equal(travelSource(dead).effectCounters?.missionCompleted??0,0);assert.equal(travelRewards(dead).length,0);
  state=travelState(1,false);
  const held=state.players[0].hand.find(c=>c.definitionId===V112_WINNER)!;
  assert.ok(held.kind==="minion");
  state.players[0].board=[{...structuredClone(state.players[1].board[0]),instanceId:"travel-held-control",attack:20,health:20,poolCopies:0}];
  prepareTravelFight(state,1,1);
  const win=gameReducer(state,{type:"END_TURN"});assert.equal(win.lastBattle?.resultForHuman,"win");
  const retained=win.players[0].hand.find(c=>c.instanceId===held.instanceId);assert.ok(retained?.kind==="minion");
  assert.equal(retained.effectCounters?.missionCompleted??0,0);
  assert.equal(travelRewards(win).length,0);
});

test("v112 Golden survival attempts both rewards but consumes Mission if the hand has one or zero free slots",()=>{
  for(const filled of [9,10]){
    const state=travelState(3),human=state.players[0],id=travelSource(state).instanceId,template=state.players[1].board[0];
    human.hand=Array.from({length:filled},(_,i)=>({...structuredClone(template),instanceId:"travel-fill-"+i,poolCopies:0}));
    const after=gameReducer(state,{type:"END_TURN"});
    assert.equal(travelSource(after).effectCounters?.missionCompleted,1);
    assert.equal(after.players[0].hand.length,10);assert.equal(travelRewards(after).length,10-filled);
    assert.deepEqual(after.lastBattle?.events.filter(e=>e.type==="cardGain"&&e.actorInstanceId===id).map(e=>e.cardGainResult),
      filled===9?["added","handFull"]:["handFull","handFull"]);
  }
});

test("v112/v144 real Triple resets completed Mission, while a direct Golden conversion does not",()=>{
  for (const version of [S15_V112_ROSTER_VERSION,S15_V144_ROSTER_VERSION] as const) {
  let state=travelState(1,true,version);
  state=restoreSave(gameReducer(state,{type:"END_TURN"}));assert.equal(travelSource(state).effectCounters?.missionCompleted,1);
  state=gameReducer(state,{type:"CONTINUE"});assert.equal(state.phase,"recruit");
  const id=travelSource(state).instanceId;
  // Direct Golden spell keeps the original one-time Mission's state.
  let transformed=castMissionSpell(structuredClone(state),S15_EYES_OF_EARTH_MOTHER_ID,id);
  assert.equal(travelSource(transformed).golden,true);assert.equal(travelSource(transformed).effectCounters?.missionCompleted,1);
  const savedCount=travelRewards(transformed).length;
  prepareTravelFight(transformed,1,1);
  transformed=gameReducer(transformed,{type:"END_TURN"});assert.equal(travelRewards(transformed).length,savedCount);
  // Actual three purchased copies create a different, fresh Golden minion.
  state=buyCopies(state,V112_WINNER,2);
  const golden=state.players[0].hand.find(c=>c.definitionId===V112_WINNER)!;assert.ok(golden.kind==="minion"&&golden.golden);
  assert.notEqual(golden.instanceId,id);assert.equal(golden.effectCounters?.missionCompleted??0,0);
  state=playMinion(state,V112_WINNER);const before=travelRewards(state).length;
  prepareTravelFight(state,1,1);
  state=restoreSave(gameReducer(state,{type:"END_TURN"}));
  assert.equal(travelRewards(state).length,before+2);assert.equal(travelSource(state).effectCounters?.missionCompleted,1);
  }
});

test("v112 ghost survives combat but cannot complete a persistent Mission or receive rewards",()=>{
  const state=travelState();const ghost=state.players[3];
  const original=travelSource(state);
  ghost.board=[{...structuredClone(original),instanceId:"travel-ghost",attack:100,health:100,poolCopies:0}];
  ghost.alive=false;ghost.health=0;ghost.eliminatedRound=7;ghost.hand=[];ghost.ghostHand=[];
  // Exactly three living participants, with a real ghost pairing.
  for(const p of state.players.slice(0,3)){
    p.alive=true;p.health=40;p.armor=0;p.heroPowerId=null;p.trinketIds=[];p.gold=0;
    p.shop=[];p.hand=[];p.spellShop=null;p.additionalSpellShop=[];
  }
  state.players[2].board=[{...structuredClone(state.players[1].board[0]),instanceId:"travel-third",attack:1,health:1,poolCopies:0}];
  const before=JSON.stringify(ghost.board);
  const next=gameReducer(state,{type:"END_TURN"});
  const battle=next.lastRoundBattles.find(b=>b.isGhost&&b.playerBId===ghost.id)!;assert.ok(battle);
  assert.ok(battle.finalBoards[ghost.id].some(c=>c.instanceId==="travel-ghost"&&c.health>0));
  assert.ok(!battle.events.some(e=>e.actorInstanceId==="travel-ghost"&&e.type==="cardGain"));
  assert.equal(JSON.stringify(next.players[3].board),before);assert.equal(next.players[3].hand.length,0);
});

test("v112 AI protects pending survival Mission behind a stronger ordinary ally and uses actual earned reward",()=>{
  let state=travelState();const human=state.players[0],ai=state.players[1];
  const winner=travelSource(state),other=ai.board[0];
  ai.board=[winner,other];human.board=[{...structuredClone(other),instanceId:"travel-ai-opponent",attack:1,health:1,poolCopies:0}];
  other.attack=25;other.health=25;ai.tavernTier=3;
  assert.deepEqual(planAiBoardOrder(ai),[other.instanceId,winner.instanceId]);
  assert.deepEqual(ai.board.map(c=>c.instanceId),[winner.instanceId,other.instanceId]);
  const first=gameReducer(state,{type:"END_TURN"}),a=first.players[1];
  assert.equal(a.board.find(c=>c.instanceId===winner.instanceId)?.effectCounters?.missionCompleted,1);
  assert.equal(a.hand.filter(c=>c.kind==="tripleReward").length,1);
  const battle=first.lastRoundBattles.find(b=>b.playerAId===ai.id||b.playerBId===ai.id)!;
  assert.equal(battle.initialBoards[ai.id].map(c=>c.instanceId)[0],other.instanceId);
  assert.ok(battle.events.some(e=>e.type==="cardGain"&&e.actorInstanceId===winner.instanceId&&e.cardName===undefined));
  state=gameReducer(first,{type:"CONTINUE"});
  // AI must consume the actual earned reward during subsequent recruit.
  const p=state.players[1];p.gold=0;p.shop=[];p.spellShop=null;p.additionalSpellShop=[];
  const d=minionDefinitionsForSeason(state.season,S15_V112_ROSTER_VERSION).find(m=>m.tier===4&&Object.hasOwn(state.pool,m.id))!;
  assert.ok(d);state.pool[d.id]=3;
  const resolved=gameReducer(state,{type:"END_TURN"});
  assert.equal(resolved.players[1].hand.filter(c=>c.kind==="tripleReward").length,0);
});

const V113_EARTH="s15-BG37_891",V113_WATER="s15-BG37_890";
const V113_ELEMENTAL="BGS_126";
function invocationState(version: typeof S15_V113_ROSTER_VERSION | typeof S15_V114_ROSTER_VERSION | typeof S15_V115_ROSTER_VERSION=S15_V113_ROSTER_VERSION):GameState{
  let state=createGame(124,undefined,FROSTLAMP_SEASON_ID,version);
  assert.ok(state.activeTribes.includes("elemental"));
  state.lobbySystemsEnabled=false;state.systemEventId=null;
  state.players[0].heroPowerId=null;state.players[0].trinketIds=[];
  state=buyCopies(state,V113_ELEMENTAL);state=playMinion(state,V113_ELEMENTAL);
  state=buyCopies(state,"BG35_801");state=playMinion(state,"BG35_801");
  return state;
}
function buyInvocation(state:GameState,id:string):{state:GameState;cardId:string}{
  const tier=getTavernSpellDefinition(id).tier;
  state=spellOnly(state,id,tier);
  const offer=state.players[0].spellShop!;assert.ok(offer);assert.equal(offer.definitionId,id);
  const p=state.players[0],gold=p.gold;
  assert.equal(getTavernSpellPurchaseQuote(state,p.id,offer.instanceId)?.cost,1);
  state=gameReducer(state,{type:"BUY_TAVERN_SPELL",spellInstanceId:offer.instanceId});
  assert.equal(state.players[0].gold,gold-1);
  return {state,cardId:offer.instanceId};
}

test("v113 adds only two Elemental Invocation Tavern spells, old pool and minion identities preserved",()=>{
  for(const [id,cardId,name,tier] of [[V113_EARTH,"BG37_891","土之祈咒",2],[V113_WATER,"BG37_890","水之祈咒",5]] as const){
    const d=getTavernSpellDefinition(id);
    assert.deepEqual([d.cardId,d.name,d.tier,d.cost,d.target,d.associatedTribes,d.effectSupport],[cardId,name,tier,1,"anyMinion",["elemental"],"complete"]);
    assert.ok(tavernSpellGrantsStats(d));assert.ok(tavernSpellIsAvailable(d,["elemental"]));assert.ok(!tavernSpellIsAvailable(d,["mech","pirate"]));
    const below=spellOnly(createGame(124,undefined,FROSTLAMP_SEASON_ID,S15_V113_ROSTER_VERSION),id,tier-1);
    assert.equal(below.players[0].spellShop,null);
    const forbidden=spellOnly(createGame(123,undefined,FROSTLAMP_SEASON_ID,S15_V113_ROSTER_VERSION),id,tier);
    assert.equal(forbidden.players[0].spellShop,null);
  }
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(124,undefined,season,S15_V112_ROSTER_VERSION),current=createGame(124,undefined,season,S15_V113_ROSTER_VERSION);
    assert.deepEqual(minionDefinitionsForSeason(season,S15_V113_ROSTER_VERSION),minionDefinitionsForSeason(season,S15_V112_ROSTER_VERSION));
    assert.deepEqual(current.pool,old.pool);
    assert.deepEqual(Object.keys(current.spellPool).filter(k=>!Object.hasOwn(old.spellPool,k)).sort(),[V113_EARTH,V113_WATER].sort());
    assert.deepEqual(Object.keys(old.spellPool).filter(k=>!Object.hasOwn(current.spellPool,k)),[]);
    assert.deepEqual(restoreSave(old).spellPool,old.spellPool);assert.deepEqual(restoreSave(current).spellPool,current.spellPool);
    const future=structuredClone(old);future.spellPool[V113_WATER]=1;assert.equal(normalizePersistedGameState(future),null);
    const missing=structuredClone(current);delete missing.spellPool[V113_EARTH];assert.equal(normalizePersistedGameState(missing),null);
  }
  const future=buyInvocation(invocationState(),V113_WATER).state.players[0].hand.find(c=>c.definitionId===V113_WATER)!;assert.ok(future);
  const historical=createGame(124,undefined,FROSTLAMP_SEASON_ID,S15_V112_ROSTER_VERSION);
  historical.players[0].hand=[future];assert.equal(normalizePersistedGameState(historical),null);
});

test("v113 real Earth and Water purchases buff any minion but only an Elemental gets the temporary keyword",()=>{
  for(const [id,amount,keyword,temp] of [[V113_EARTH,3,"taunt","temporaryTaunt"],[V113_WATER,6,"divineShield","temporaryDivineShield"]] as const){
    for(const elemental of [true,false]){
      let state=invocationState();
      const original=state.players[0].board.find(c=>c.definitionId===(elemental?V113_ELEMENTAL:"BG35_801"))!;
      // Normalize fixture-specific static printed keyword, not the spell.
      original[keyword]=false;original[temp]=false;
      const {state:bought,cardId}=buyInvocation(state,id);
      const previous=bought.players[0].board.find(c=>c.instanceId===original.instanceId)!;
      const a=previous.attack,h=previous.health,count=bought.players[0].tavernSpellsCast;
      const bad=gameReducer(bought,{type:"CAST_TAVERN_SPELL",cardInstanceId:cardId,targetInstanceId:"not-a-minion"});assert.deepEqual(bad,bought);
      state=restoreSave(gameReducer(bought,{type:"CAST_TAVERN_SPELL",cardInstanceId:cardId,targetInstanceId:original.instanceId}));
      const result=state.players[0].board.find(c=>c.instanceId===original.instanceId)!;
      assert.deepEqual([result.attack,result.health,result[keyword],result[temp]],[a+amount,h+amount,elemental,elemental]);
      assert.equal(result.temporaryAttack,0);assert.equal(result.temporaryHealth,0);
      assert.equal(state.players[0].tavernSpellsCast,count+1);
      assert.ok(!state.players[0].hand.some(c=>c.instanceId===cardId));
      // Recruit-only stats persist; actual battle sees the keyword and next recruit clears it.
      state.players[1].board=[{...structuredClone(state.players[0].board[1]),instanceId:"invocation-enemy",attack:1,health:1,poolCopies:0}];
      prepareTravelFight(state,1,1);
      const fight=gameReducer(state,{type:"END_TURN"});
      assert.ok(fight.lastBattle?.initialBoards[state.humanPlayerId].some(c=>c.instanceId===original.instanceId&&c[keyword]===elemental));
      state=restoreSave(gameReducer(fight,{type:"CONTINUE"}));
      const next=state.players[0].board.find(c=>c.instanceId===original.instanceId)!;assert.ok(next);
      assert.deepEqual([next.attack,next.health,next[keyword],next[temp]],[a+amount,h+amount,false,false]);
    }
  }
});

test("v113 existing permanent taunt or shield is never converted to temporary",()=>{
  for(const [id,keyword,temp] of [[V113_EARTH,"taunt","temporaryTaunt"],[V113_WATER,"divineShield","temporaryDivineShield"]] as const){
    let state=invocationState();const c=state.players[0].board.find(m=>m.definitionId===V113_ELEMENTAL)!;
    c[keyword]=true;c[temp]=false;
    for(let i=0;i<2;i++){
      const bought=buyInvocation(state,id);
      state=restoreSave(gameReducer(bought.state,{type:"CAST_TAVERN_SPELL",cardInstanceId:bought.cardId,targetInstanceId:c.instanceId}));
      const result=state.players[0].board.find(m=>m.instanceId===c.instanceId)!;assert.equal(result[keyword],true);assert.equal(result[temp],false);
    }
    state=beforeRecruit(state,8);state=gameReducer(state,{type:"CONTINUE"});
    const after=state.players[0].board.find(m=>m.instanceId===c.instanceId)!;assert.equal(after[keyword],true);assert.equal(after[temp],false);
  }
});

test("v113 temporary shop shield follows the same physical purchased minion, permanent stats survive the next recruit",()=>{
  let state=invocationState();const bought=buyInvocation(state,V113_WATER);state=bought.state;
  state=refreshOnly(state,V113_ELEMENTAL,1,5);
  const offer=state.players[0].shop[0];assert.ok(offer);
  const a=offer.attack,h=offer.health;offer.divineShield=false;offer.temporaryDivineShield=false;
  state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:bought.cardId,targetInstanceId:offer.instanceId});
  assert.deepEqual([state.players[0].shop[0].attack,state.players[0].shop[0].health,state.players[0].shop[0].temporaryDivineShield],[a+6,h+6,true]);
  state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
  const held=state.players[0].hand.find(c=>c.instanceId===offer.instanceId);assert.ok(held?.kind==="minion");
  assert.deepEqual([held.attack,held.health,held.divineShield,held.temporaryDivineShield],[a+6,h+6,true,true]);
  state=restoreSave(beforeRecruit(state,8));state=gameReducer(state,{type:"CONTINUE"});
  const after=state.players[0].hand.find(c=>c.instanceId===offer.instanceId);assert.ok(after?.kind==="minion");
  assert.deepEqual([after.attack,after.health,after.divineShield,after.temporaryDivineShield],[a+6,h+6,false,false]);
});

test("v113 AI actually buys and casts both Invocations on an owned Elemental",()=>{
  for(const [id,tier,amount,keyword,temp] of [[V113_EARTH,2,3,"taunt","temporaryTaunt"],[V113_WATER,5,6,"divineShield","temporaryDivineShield"]] as const){
    const state=spellOnly(invocationState(),id,tier),human=state.players[0],ai=state.players[1];
    ai.board=human.board;human.board=[];ai.shop=[];ai.hand=[];ai.spellShop=human.spellShop;human.spellShop=null;
    ai.additionalSpellShop=[];ai.heroPowerId=null;ai.trinketIds=[];ai.gold=1;ai.health=40;ai.armor=0;ai.tavernTier=tier;
    const elemental=ai.board.find(c=>c.definitionId===V113_ELEMENTAL)!;elemental.attack=5;elemental.health=8;elemental[keyword]=false;elemental[temp]=false;
    const neutral=ai.board.find(c=>c.definitionId==="BG35_801")!;neutral.attack=40;neutral.health=40;
    state.round=9;const before=JSON.stringify(state),count=ai.tavernSpellsCast;
    const next=gameReducer(state,{type:"END_TURN"}),p=next.players[1];
    assert.equal(JSON.stringify(state),before);
    const c=p.board.find(m=>m.instanceId===elemental.instanceId)!;
    assert.equal(p.gold,0);assert.equal(p.tavernSpellsCast,count+1);
    assert.deepEqual([c.attack,c.health,c[keyword],c[temp]],[5+amount,8+amount,true,true]);
    assert.ok(!p.hand.some(card=>card.definitionId===id));
  }
});

test("v113 temporary keyword survives a real triple without leaking permanently; stats and spell bonuses do",()=>{
  for(const [id,amount,keyword,temp] of [[V113_EARTH,3,"taunt","temporaryTaunt"],[V113_WATER,6,"divineShield","temporaryDivineShield"]] as const){
    let state=invocationState();const player=state.players[0],id0=player.board.find(c=>c.definitionId===V113_ELEMENTAL)!.instanceId;
    player.tavernSpellAttackBonus=2;player.tavernSpellHealthBonus=1;
    const old=player.board.find(c=>c.instanceId===id0)!;old[keyword]=false;old[temp]=false;const a=old.attack,h=old.health;
    const bought=buyInvocation(state,id);
    state=gameReducer(bought.state,{type:"CAST_TAVERN_SPELL",cardInstanceId:bought.cardId,targetInstanceId:id0});
    const source=state.players[0].board.find(c=>c.instanceId===id0)!;
    assert.deepEqual([source.attack,source.health,source[keyword],source[temp]],[a+amount+2,h+amount+1,true,true]);
    state=buyCopies(state,V113_ELEMENTAL,2);
    const golden=state.players[0].hand.find(c=>c.definitionId===V113_ELEMENTAL)!;assert.ok(golden.kind==="minion"&&golden.golden);
    assert.notEqual(golden.instanceId,id0);assert.equal(golden[keyword],true);assert.equal(golden[temp],true);
    const ga=golden.attack,gh=golden.health,gid=golden.instanceId;
    state=restoreSave(beforeRecruit(state,8));state=gameReducer(state,{type:"CONTINUE"});
    const after=state.players[0].hand.find(c=>c.instanceId===gid)!;assert.ok(after.kind==="minion");
    assert.deepEqual([after.attack,after.health,after[keyword],after[temp]],[ga,gh,false,false]);
  }
});

const V114_FIRE="s15-BG37_892",V114_AIR="s15-BG37_893";
test("v114 adds only two Elemental Invocation Tavern spells, old pool and minion identities preserved",()=>{
  for(const [id,cardId,name,tier] of [[V114_FIRE,"BG37_892","火之祈咒",3],[V114_AIR,"BG37_893","气之祈咒",4]] as const){
    const d=getTavernSpellDefinition(id);
    assert.deepEqual([d.cardId,d.name,d.tier,d.cost,d.target,d.associatedTribes,d.effectSupport],[cardId,name,tier,1,"anyMinion",["elemental"],"complete"]);
    assert.ok(tavernSpellGrantsStats(d));assert.ok(tavernSpellIsAvailable(d,["elemental"]));assert.ok(!tavernSpellIsAvailable(d,["mech","pirate"]));
    const below=spellOnly(createGame(124,undefined,FROSTLAMP_SEASON_ID,S15_V114_ROSTER_VERSION),id,tier-1);
    assert.equal(below.players[0].spellShop,null);
    const forbidden=spellOnly(createGame(123,undefined,FROSTLAMP_SEASON_ID,S15_V114_ROSTER_VERSION),id,tier);
    assert.equal(forbidden.players[0].spellShop,null);
  }
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(124,undefined,season,S15_V113_ROSTER_VERSION),current=createGame(124,undefined,season,S15_V114_ROSTER_VERSION);
    assert.deepEqual(minionDefinitionsForSeason(season,S15_V114_ROSTER_VERSION),minionDefinitionsForSeason(season,S15_V113_ROSTER_VERSION));
    assert.deepEqual(current.pool,old.pool);
    assert.deepEqual(Object.keys(current.spellPool).filter(k=>!Object.hasOwn(old.spellPool,k)).sort(),[V114_FIRE,V114_AIR].sort());
    assert.deepEqual(Object.keys(old.spellPool).filter(k=>!Object.hasOwn(current.spellPool,k)),[]);
    assert.deepEqual(restoreSave(old).spellPool,old.spellPool);assert.deepEqual(restoreSave(current).spellPool,current.spellPool);
    const future=structuredClone(old);future.spellPool[V114_AIR]=1;assert.equal(normalizePersistedGameState(future),null);
    const missing=structuredClone(current);delete missing.spellPool[V114_FIRE];assert.equal(normalizePersistedGameState(missing),null);
  }
  const future=buyInvocation(invocationState(S15_V114_ROSTER_VERSION),V114_AIR).state.players[0].hand.find(c=>c.definitionId===V114_AIR)!;assert.ok(future);
  const historical=createGame(124,undefined,FROSTLAMP_SEASON_ID,S15_V113_ROSTER_VERSION);
  historical.players[0].hand=[future];assert.equal(normalizePersistedGameState(historical),null);
});

test("v114 real Fire and Air purchases buff any minion but only an Elemental gets the temporary keyword",()=>{
  for(const [id,amount,keyword,temp] of [[V114_FIRE,4,"reborn","temporaryReborn"],[V114_AIR,5,"windfury","temporaryWindfury"]] as const){
    for(const elemental of [true,false]){
      let state=invocationState(S15_V114_ROSTER_VERSION);
      const original=state.players[0].board.find(c=>c.definitionId===(elemental?V113_ELEMENTAL:"BG35_801"))!;
      // Normalize fixture-specific static printed keyword, not the spell.
      original[keyword]=false;delete original[temp];
      const {state:bought,cardId}=buyInvocation(state,id);
      const previous=bought.players[0].board.find(c=>c.instanceId===original.instanceId)!;
      const a=previous.attack,h=previous.health,count=bought.players[0].tavernSpellsCast;
      const bad=gameReducer(bought,{type:"CAST_TAVERN_SPELL",cardInstanceId:cardId,targetInstanceId:"not-a-minion"});assert.deepEqual(bad,bought);
      state=restoreSave(gameReducer(bought,{type:"CAST_TAVERN_SPELL",cardInstanceId:cardId,targetInstanceId:original.instanceId}));
      const result=state.players[0].board.find(c=>c.instanceId===original.instanceId)!;
      assert.deepEqual([result.attack,result.health,result[keyword],result[temp]],[a+amount,h+amount,elemental,elemental?true:undefined]);
      assert.equal(result.temporaryAttack,0);assert.equal(result.temporaryHealth,0);
      assert.equal(state.players[0].tavernSpellsCast,count+1);
      assert.ok(!state.players[0].hand.some(c=>c.instanceId===cardId));
      // Recruit-only stats persist; actual battle sees the keyword and next recruit clears it.
      state.players[1].board=[{...structuredClone(state.players[0].board[1]),instanceId:"invocation-enemy",attack:1,health:1,poolCopies:0}];
      prepareTravelFight(state,1,1);
      const fight=gameReducer(state,{type:"END_TURN"});
      assert.ok(fight.lastBattle?.initialBoards[state.humanPlayerId].some(c=>c.instanceId===original.instanceId&&c[keyword]===elemental));
      state=restoreSave(gameReducer(fight,{type:"CONTINUE"}));
      const next=state.players[0].board.find(c=>c.instanceId===original.instanceId)!;assert.ok(next);
      assert.deepEqual([next.attack,next.health,next[keyword],next[temp]],[a+amount,h+amount,false,undefined]);
    }
  }
});

test("v114 existing permanent Reborn or Windfury is never converted to temporary",()=>{
  for(const [id,keyword,temp] of [[V114_FIRE,"reborn","temporaryReborn"],[V114_AIR,"windfury","temporaryWindfury"]] as const){
    let state=invocationState(S15_V114_ROSTER_VERSION);const c=state.players[0].board.find(m=>m.definitionId===V113_ELEMENTAL)!;
    c[keyword]=true;delete c[temp];
    for(let i=0;i<2;i++){
      const bought=buyInvocation(state,id);
      state=restoreSave(gameReducer(bought.state,{type:"CAST_TAVERN_SPELL",cardInstanceId:bought.cardId,targetInstanceId:c.instanceId}));
      const result=state.players[0].board.find(m=>m.instanceId===c.instanceId)!;assert.equal(result[keyword],true);assert.equal(result[temp],undefined);
    }
    state=beforeRecruit(state,8);state=gameReducer(state,{type:"CONTINUE"});
    const after=state.players[0].board.find(m=>m.instanceId===c.instanceId)!;assert.equal(after[keyword],true);assert.equal(after[temp],undefined);
  }
});

test("v114 temporary shop Windfury follows the same physical purchased minion, permanent stats survive the next recruit",()=>{
  let state=invocationState(S15_V114_ROSTER_VERSION);const bought=buyInvocation(state,V114_AIR);state=bought.state;
  state=refreshOnly(state,V113_ELEMENTAL,1,4);
  const offer=state.players[0].shop[0];assert.ok(offer);
  const a=offer.attack,h=offer.health;offer.windfury=false;delete offer.temporaryWindfury;
  state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:bought.cardId,targetInstanceId:offer.instanceId});
  assert.deepEqual([state.players[0].shop[0].attack,state.players[0].shop[0].health,state.players[0].shop[0].temporaryWindfury],[a+5,h+5,true]);
  state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
  const held=state.players[0].hand.find(c=>c.instanceId===offer.instanceId);assert.ok(held?.kind==="minion");
  assert.deepEqual([held.attack,held.health,held.windfury,held.temporaryWindfury],[a+5,h+5,true,true]);
  state=restoreSave(beforeRecruit(state,8));state=gameReducer(state,{type:"CONTINUE"});
  const after=state.players[0].hand.find(c=>c.instanceId===offer.instanceId);assert.ok(after?.kind==="minion");
  assert.deepEqual([after.attack,after.health,after.windfury,after.temporaryWindfury],[a+5,h+5,false,undefined]);
});

test("v114 AI actually buys and casts both Invocations on an owned Elemental",()=>{
  for(const [id,tier,amount,keyword,temp] of [[V114_FIRE,3,4,"reborn","temporaryReborn"],[V114_AIR,4,5,"windfury","temporaryWindfury"]] as const){
    const state=spellOnly(invocationState(S15_V114_ROSTER_VERSION),id,tier),human=state.players[0],ai=state.players[1];
    ai.board=human.board;human.board=[];ai.shop=[];ai.hand=[];ai.spellShop=human.spellShop;human.spellShop=null;
    ai.additionalSpellShop=[];ai.heroPowerId=null;ai.trinketIds=[];ai.gold=1;ai.health=40;ai.armor=0;ai.tavernTier=tier;
    const elemental=ai.board.find(c=>c.definitionId===V113_ELEMENTAL)!;elemental.attack=5;elemental.health=8;elemental[keyword]=false;delete elemental[temp];
    const neutral=ai.board.find(c=>c.definitionId==="BG35_801")!;neutral.attack=40;neutral.health=40;
    state.round=9;const before=JSON.stringify(state),count=ai.tavernSpellsCast;
    const next=gameReducer(state,{type:"END_TURN"}),p=next.players[1];
    assert.equal(JSON.stringify(state),before);
    const c=p.board.find(m=>m.instanceId===elemental.instanceId)!;
    assert.equal(p.gold,0);assert.equal(p.tavernSpellsCast,count+1);
    assert.deepEqual([c.attack,c.health,c[keyword],c[temp]],[5+amount,8+amount,true,true]);
    assert.ok(!p.hand.some(card=>card.definitionId===id));
  }
});

test("v114 temporary keyword survives a real triple without leaking permanently; stats and spell bonuses do",()=>{
  for(const [id,amount,keyword,temp] of [[V114_FIRE,4,"reborn","temporaryReborn"],[V114_AIR,5,"windfury","temporaryWindfury"]] as const){
    let state=invocationState(S15_V114_ROSTER_VERSION);const player=state.players[0],id0=player.board.find(c=>c.definitionId===V113_ELEMENTAL)!.instanceId;
    player.tavernSpellAttackBonus=2;player.tavernSpellHealthBonus=1;
    const old=player.board.find(c=>c.instanceId===id0)!;old[keyword]=false;delete old[temp];const a=old.attack,h=old.health;
    const bought=buyInvocation(state,id);
    state=gameReducer(bought.state,{type:"CAST_TAVERN_SPELL",cardInstanceId:bought.cardId,targetInstanceId:id0});
    const source=state.players[0].board.find(c=>c.instanceId===id0)!;
    assert.deepEqual([source.attack,source.health,source[keyword],source[temp]],[a+amount+2,h+amount+1,true,true]);
    state=buyCopies(state,V113_ELEMENTAL,2);
    const golden=state.players[0].hand.find(c=>c.definitionId===V113_ELEMENTAL)!;assert.ok(golden.kind==="minion"&&golden.golden);
    assert.notEqual(golden.instanceId,id0);assert.equal(golden[keyword],true);assert.equal(golden[temp],true);
    const ga=golden.attack,gh=golden.health,gid=golden.instanceId;
    state=restoreSave(beforeRecruit(state,8));state=gameReducer(state,{type:"CONTINUE"});
    const after=state.players[0].hand.find(c=>c.instanceId===gid)!;assert.ok(after.kind==="minion");
    assert.deepEqual([after.attack,after.health,after[keyword],after[temp]],[ga,gh,false,undefined]);
  }
});

test("v114 expiry markers reject invalid and historical save data",()=>{
  const old=invocationState(),current=invocationState(S15_V114_ROSTER_VERSION);
  for (const [keyword,temp] of [["reborn","temporaryReborn"],["windfury","temporaryWindfury"]] as const) {
    const historical=structuredClone(old);
    historical.players[0].board[0][keyword]=true;
    historical.players[0].board[0][temp]=true;
    assert.equal(normalizePersistedGameState(historical),null);
    for(const malformed of [false,1,"true",null]) {
      const corrupted=structuredClone(current);
      corrupted.players[0].board[0][keyword]=true;
      Object.assign(corrupted.players[0].board[0],{[temp]:malformed});
      assert.equal(normalizePersistedGameState(corrupted),null);
    }
    const mismatched=structuredClone(current);
    mismatched.players[0].board[0][keyword]=false;
    mismatched.players[0].board[0][temp]=true;
    assert.equal(normalizePersistedGameState(mismatched),null);
  }
});
test("v114 permanent and temporary sources in the actual triple keep the permanent keyword",()=>{
  for(const [id,keyword,temp] of [[V114_FIRE,"reborn","temporaryReborn"],[V114_AIR,"windfury","temporaryWindfury"]] as const){
    let state=invocationState(S15_V114_ROSTER_VERSION);
    const a=state.players[0].board.find(c=>c.definitionId===V113_ELEMENTAL)!;
    a[keyword]=false;delete a[temp];
    const bought=buyInvocation(state,id);
    state=gameReducer(bought.state,{type:"CAST_TAVERN_SPELL",cardInstanceId:bought.cardId,targetInstanceId:a.instanceId});
    state=buyCopies(state,V113_ELEMENTAL,1);
    const permanent=state.players[0].hand.find(c=>c.definitionId===V113_ELEMENTAL)!;
    assert.ok(permanent.kind==="minion");permanent[keyword]=true;delete permanent[temp];
    state=buyCopies(state,V113_ELEMENTAL,1);
    const golden=state.players[0].hand.find(c=>c.definitionId===V113_ELEMENTAL)!;
    assert.ok(golden.kind==="minion"&&golden.golden);
    assert.equal(golden[keyword],true);assert.equal(golden[temp],undefined);
    state=restoreSave(gameReducer(beforeRecruit(state,8),{type:"CONTINUE"}));
    const after=state.players[0].hand.find(c=>c.instanceId===golden.instanceId)!;
    assert.ok(after.kind==="minion");assert.equal(after[keyword],true);assert.equal(after[temp],undefined);
  }
});

test("v114 combat consumes temporary Reborn once and Windfury enables consecutive swings, then clears the recruit grant",()=>{
  for(const [id,keyword,temp] of [[V114_FIRE,"reborn","temporaryReborn"],[V114_AIR,"windfury","temporaryWindfury"]] as const){
    let state=invocationState(S15_V114_ROSTER_VERSION);
    const original=state.players[0].board.find(c=>c.definitionId===V113_ELEMENTAL)!;
    original[keyword]=false;delete original[temp];
    original.attack=1;original.health=id===V114_FIRE?1:30;
    const enemy=state.players[0].board.find(c=>c.definitionId==="BG35_801")!;
    state.players[0].board=[original];
    state.players[1].board=[{...structuredClone(enemy),instanceId:"v114-combat-enemy",poolCopies:0}];
    const bought=buyInvocation(state,id);
    state=gameReducer(bought.state,{type:"CAST_TAVERN_SPELL",cardInstanceId:bought.cardId,targetInstanceId:original.instanceId});
    const observation=createAiTrainingObservation(state,0);
    const observed=observation.own.board[0];
    assert.equal(observed[temp],true);
    prepareTravelFight(state,id===V114_FIRE?20:1,100);
    const fight=gameReducer(state,{type:"END_TURN"}),battle=fight.lastBattle!;
    assert.ok(battle);
    if(id===V114_FIRE){
      const events=battle.events.filter(e=>e.type==="summon"&&e.summonReason==="reborn"&&e.actorInstanceId===original.instanceId);
      assert.equal(events.length,1);
      assert.equal(events[0].minion?.reborn,false);
      assert.equal(events[0].minion?.temporaryReborn,undefined);
    }else{
      const swings=battle.events.filter(e=>e.type==="attack");
      assert.ok(swings.some((e,i)=>e.actorInstanceId===original.instanceId&&swings[i+1]?.actorInstanceId===original.instanceId));
    }
    const after=restoreSave(gameReducer(fight,{type:"CONTINUE"})).players[0].board.find(c=>c.instanceId===original.instanceId)!;
    assert.equal(after[keyword],false);assert.equal(after[temp],undefined);
    assert.equal(after.attack,id===V114_FIRE?5:6);
  }
});
test("v114 real dual Elemental/Mech magnetic source preserves expiry on the host and permanent attachment stats",()=>{
  for(const [id,amount,keyword,temp] of [[V114_FIRE,4,"reborn","temporaryReborn"],[V114_AIR,5,"windfury","temporaryWindfury"]] as const){
    let state=invocationState(S15_V114_ROSTER_VERSION);
    state=buyCopies(state,"s15-BG32_172");state=playMinion(state,"s15-BG32_172");
    const host=state.players[0].board.find(c=>c.definitionId==="s15-BG32_172")!;
    host[keyword]=false;delete host[temp];const a=host.attack,h=host.health;
    const bought=buyInvocation(state,id);
    state=refreshOnly(bought.state,"BG31_859",1,6);
    const offer=state.players[0].shop[0];assert.equal(offer.definitionId,"BG31_859");const ma=offer.attack,mh=offer.health;
    state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:bought.cardId,targetInstanceId:offer.instanceId});
    state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
    state=gameReducer(state,{type:"MAGNETIZE_MINION",cardInstanceId:offer.instanceId,targetInstanceId:host.instanceId});
    const attached=state.players[0].board.find(c=>c.instanceId===host.instanceId)!;
    assert.equal(attached[keyword],true);assert.equal(attached[temp],true);
    assert.equal(attached.attack,a+ma+amount);assert.equal(attached.health,h+mh+amount);
    assert.ok(attached.attachments.some(m=>m.sourceInstanceId===offer.instanceId));
    const after=restoreSave(gameReducer(beforeRecruit(state,8),{type:"CONTINUE"})).players[0].board.find(c=>c.instanceId===host.instanceId)!;
    assert.equal(after[keyword],false);assert.equal(after[temp],undefined);
    assert.equal(after.attack,attached.attack);assert.equal(after.health,attached.health);
  }
});

const V115_COMMAND="s15-BG37_894",V115_KNIGHT="s15-BG37_013",V115_SURFER="s15-BG37_015",V115_DANCER="s15-BG37_016";
const V115_INVOCATIONS=[V113_EARTH,V114_FIRE,V114_AIR,V113_WATER];
const invocationsInHand=(state:GameState,seat=0)=>state.players[seat].hand.filter(c=>V115_INVOCATIONS.includes(c.definitionId));
function commandOffer(state=invocationState(S15_V115_ROSTER_VERSION)){return spellOnly(state,V115_COMMAND,5);}
test("v115 adds exact Elemental pool and Command to all modes, preserves v114 and temporary keyword saves",()=>{
  const d=getTavernSpellDefinition(V115_COMMAND);
  assert.deepEqual([d.cardId,d.name,d.tier,d.cost,d.target,d.associatedTribes,d.effectSupport],["BG37_894","号令元素",5,3,"none",["elemental"],"complete"]);
  assert.ok(!tavernSpellGrantsStats(d));assert.ok(tavernSpellIsAvailable(d,["elemental"]));assert.ok(!tavernSpellIsAvailable(d,["undead"]));
  for(const [id,cardId,name,tier,attack,health] of [[V115_KNIGHT,"BG37_013","雷霆骑士",5,5,5],[V115_SURFER,"BG37_015","海啸冲浪者",3,3,3],[V115_DANCER,"BG37_016","热火舞者",4,4,4]] as const){
    const m=getMinionDefinition(id);
    assert.deepEqual([m.cardId,m.goldenCardId,m.name,m.tier,m.attack,m.health,m.tribes,m.collectible,m.effectSupport],[cardId,cardId+"_G",name,tier,attack,health,["elemental"],true,"complete"]);
  }
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(124,undefined,season,S15_V114_ROSTER_VERSION),now=createGame(124,undefined,season,S15_V115_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)).sort(),[V115_KNIGHT,V115_SURFER,V115_DANCER].sort());
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)),[]);
    assert.deepEqual(Object.keys(now.spellPool).filter(k=>!Object.hasOwn(old.spellPool,k)),[V115_COMMAND]);
    assert.deepEqual(Object.keys(old.spellPool).filter(k=>!Object.hasOwn(now.spellPool,k)),[]);
    assert.deepEqual(restoreSave(old).pool,old.pool);assert.deepEqual(restoreSave(now).pool,now.pool);assert.deepEqual(restoreSave(now).spellPool,now.spellPool);
    const future=structuredClone(old);future.spellPool[V115_COMMAND]=1;assert.equal(normalizePersistedGameState(future),null);
    for(const id of [V115_KNIGHT,V115_SURFER,V115_DANCER]){
      const invalid=structuredClone(old);invalid.pool[id]=1;assert.equal(normalizePersistedGameState(invalid),null);
      const missing=structuredClone(now);delete missing.pool[id];assert.equal(normalizePersistedGameState(missing),null);
    }
    const missing=structuredClone(now);delete missing.spellPool[V115_COMMAND];assert.equal(normalizePersistedGameState(missing),null);
  }
  for(const id of [V115_KNIGHT,V115_SURFER,V115_DANCER]){
    const tier=getMinionDefinition(id).tier;
    assert.equal(refreshOnly(createGame(124,undefined,FROSTLAMP_SEASON_ID,S15_V115_ROSTER_VERSION),id,1,tier-1).players[0].shop.length,0);
    assert.equal(refreshOnly(createGame(123,undefined,FROSTLAMP_SEASON_ID,S15_V115_ROSTER_VERSION),id,1,tier).players[0].shop.length,0);
  }
  assert.equal(spellOnly(createGame(124,undefined,FROSTLAMP_SEASON_ID,S15_V115_ROSTER_VERSION),V115_COMMAND,4).players[0].spellShop,null);
  assert.equal(spellOnly(createGame(123,undefined,FROSTLAMP_SEASON_ID,S15_V115_ROSTER_VERSION),V115_COMMAND,5).players[0].spellShop,null);
  const old=invocationState(S15_V114_ROSTER_VERSION);old.players[0].spellShop=commandOffer().players[0].spellShop;
  assert.equal(normalizePersistedGameState(old),null);
  // A v115 game must still accept and expire the v114 temporary flags.
  for(const id of [V114_FIRE,V114_AIR]){
    let now=invocationState(S15_V115_ROSTER_VERSION);
    const bought=buyInvocation(now,id);const target=now.players[0].board.find(c=>c.definitionId===V113_ELEMENTAL)!;
    now=restoreSave(gameReducer(bought.state,{type:"CAST_TAVERN_SPELL",cardInstanceId:bought.cardId,targetInstanceId:target.instanceId}));
    const affected=now.players[0].board.find(c=>c.instanceId===target.instanceId)!;
    const marker=id===V114_FIRE?"temporaryReborn":"temporaryWindfury";assert.equal(affected[marker],true);
    now=gameReducer(beforeRecruit(now,8),{type:"CONTINUE"});assert.equal(now.players[0].board.find(c=>c.instanceId===target.instanceId)![marker],undefined);
  }
});

test("v115 actual Command purchase and no-target cast grant four distinct spells, do not draw from the shared pools, and each cast uses real rules",()=>{
  let state=commandOffer();const player=state.players[0],offer=player.spellShop!,target=player.board.find(c=>c.definitionId===V113_ELEMENTAL)!;
  const a=target.attack,h=target.health,gold=player.gold,count=player.tavernSpellsCast;
  assert.equal(getTavernSpellPurchaseQuote(state,player.id,offer.instanceId)?.cost,3);
  state=gameReducer(state,{type:"BUY_TAVERN_SPELL",spellInstanceId:offer.instanceId});assert.equal(state.players[0].gold,gold-3);
  const pool=structuredClone(state.spellPool);
  assert.deepEqual(gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:offer.instanceId,targetInstanceId:target.instanceId}),state);
  state=restoreSave(gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:offer.instanceId}));
  const inv=invocationsInHand(state);assert.deepEqual(inv.map(c=>c.definitionId),V115_INVOCATIONS);
  assert.equal(new Set(inv.map(c=>c.instanceId)).size,4);assert.equal(state.players[0].tavernSpellsCast,count+1);assert.deepEqual(state.spellPool,pool);
  for(const card of inv)state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:card.instanceId,targetInstanceId:target.instanceId});
  const end=state.players[0].board.find(c=>c.instanceId===target.instanceId)!;
  assert.deepEqual([end.attack,end.health,end.taunt,end.reborn,end.windfury,end.divineShield],[a+18,h+18,true,true,true,true]);
  assert.equal(state.players[0].tavernSpellsCast,count+5);assert.equal(state.players[0].gold,gold-3);assert.deepEqual(state.spellPool,pool);
});

test("v115 Command counts its freed hand slot and grants only the available room in fixed tier order",()=>{
  for(const fill of [6,7,8,9]){
    let state=commandOffer();const offer=state.players[0].spellShop!;
    state=gameReducer(state,{type:"BUY_TAVERN_SPELL",spellInstanceId:offer.instanceId});
    const p=state.players[0],filler=state.players[1].shop[0];assert.ok(filler);
    const originals=Array.from({length:fill},(_,i)=>({...structuredClone(filler),poolCopies:0,instanceId:"command-fill-"+i}));
    p.hand.push(...originals);const pool=structuredClone(state.spellPool);
    state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:offer.instanceId});
    assert.deepEqual(state.players[0].hand.slice(0,fill),originals);
    assert.deepEqual(invocationsInHand(state).map(c=>c.definitionId),V115_INVOCATIONS.slice(0,10-fill));
    assert.equal(state.players[0].hand.length,10);assert.deepEqual(state.spellPool,pool);
  }
});

test("v115 real AI buys Command and casts all four generated Invocations on owned Elemental",()=>{
  const state=commandOffer(),human=state.players[0],ai=state.players[1];
  const e=human.board.find(c=>c.definitionId===V113_ELEMENTAL)!;e.attack=20;e.health=30;e.taunt=false;e.divineShield=false;e.reborn=false;e.windfury=false;
  ai.board=[e];human.board=[];ai.shop=[];ai.hand=[];ai.spellShop=human.spellShop;human.spellShop=null;
  ai.additionalSpellShop=[];ai.heroPowerId=null;ai.trinketIds=[];ai.gold=3;ai.health=40;ai.armor=0;ai.tavernTier=5;
  state.round=9;const count=ai.tavernSpellsCast,prior=JSON.stringify(state);
  const next=gameReducer(state,{type:"END_TURN"}),p=next.players[1],end=p.board.find(c=>c.instanceId===e.instanceId)!;
  assert.equal(JSON.stringify(state),prior);assert.equal(p.gold,0);assert.equal(p.tavernSpellsCast,count+5);
  assert.deepEqual([end.attack,end.health,end.temporaryTaunt,end.temporaryReborn,end.temporaryWindfury,end.temporaryDivineShield],[38,48,true,true,true,true]);
  assert.equal(p.hand.filter(c=>c.definitionId===V115_COMMAND||V115_INVOCATIONS.includes(c.definitionId)).length,0);
});

test("v115 actual ordinary and golden Thunder Knight sale grants one/two Commands, not a shared-pool draw",()=>{
  for(const n of [1,3]){
    let state=invocationState(S15_V115_ROSTER_VERSION);
    state=buyCopies(state,V115_KNIGHT,n);state=playMinion(state,V115_KNIGHT);
    const p=state.players[0],index=p.board.findIndex(c=>c.definitionId===V115_KNIGHT),body=p.board[index];assert.ok(body);
    assert.deepEqual([body.attack,body.health,body.golden],[n===3?10:5,n===3?10:5,n===3]);
    assert.equal(p.hand.filter(c=>c.definitionId===V115_COMMAND).length,0);
    const pool=state.spellPool[V115_COMMAND],g=p.gold;
    state=restoreSave(gameReducer(state,{type:"SELL_MINION",boardIndex:index}));
    const after=state.players[0],spells=after.hand.filter(c=>c.definitionId===V115_COMMAND);
    assert.equal(spells.length,n===3?2:1);assert.equal(new Set(spells.map(c=>c.instanceId)).size,spells.length);
    assert.equal(state.spellPool[V115_COMMAND],pool);assert.equal(after.gold,g+1);assert.ok(!after.board.some(c=>c.instanceId===body.instanceId));
  }
});

test("v115 real Surfer end of turn generates one/two random Invocations only; full hand does not overfill",()=>{
  for(const n of [1,3])for(const full of [false,true]){
    let state=invocationState(S15_V115_ROSTER_VERSION);
    state=buyCopies(state,V115_SURFER,n);state=playMinion(state,V115_SURFER);
    const human=state.players[0];human.hand=[];
    const foe=human.board.find(c=>c.definitionId==="BG35_801")!;
    state.players[1].board=[{...structuredClone(foe),instanceId:"invocation-surfer-enemy",poolCopies:0}];
    prepareTravelFight(state,1,1);
    if(full)human.hand=Array.from({length:10},(_,i)=>({...structuredClone(foe),instanceId:"surfer-fill-"+i,poolCopies:0}));
    const pool=structuredClone(state.spellPool);state=restoreSave(gameReducer(state,{type:"END_TURN"}));
    const gained=invocationsInHand(state);assert.equal(gained.length,full?0:n===3?2:1);
    assert.equal(new Set(gained.map(c=>c.instanceId)).size,gained.length);
    assert.deepEqual(state.spellPool,pool);
  }
});

test("v115 Dancer real battlecry and combat deathrattle each grant one/two random Invocations",()=>{
  for(const n of [1,3]){
    let state=invocationState(S15_V115_ROSTER_VERSION);state=buyCopies(state,V115_DANCER,n);
    const pool=structuredClone(state.spellPool);
    state=playMinion(state,V115_DANCER);
    assert.equal(invocationsInHand(state).length,n===3?2:1);
    const body=state.players[0].board.find(c=>c.definitionId===V115_DANCER)!;
    const enemy=state.players[0].board.find(c=>c.definitionId==="BG35_801")!;
    state.players[0].board=[body];state.players[1].board=[{...structuredClone(enemy),instanceId:"invocation-dancer-enemy",poolCopies:0}];
    prepareTravelFight(state,200,200);
    state=restoreSave(gameReducer(state,{type:"END_TURN"}));
    assert.equal(invocationsInHand(state).length,n===3?4:2);
    assert.ok(state.lastBattle?.events.some(e=>e.type==="cardGain"&&e.actorInstanceId===body.instanceId&&e.cardKind==="tavernSpell"));
    assert.equal(new Set(invocationsInHand(state).map(c=>c.instanceId)).size,n===3?4:2);
    assert.deepEqual(state.spellPool,pool);
  }
});

test("v115 AI buys and uses each random Invocation generator through actual recruit and end-turn paths",()=>{
  for(const id of [V115_SURFER,V115_DANCER]){
    let state=invocationState(S15_V115_ROSTER_VERSION);
    state=refreshOnly(state,id,1,6);
    const human=state.players[0],ai=state.players[1];const offer=human.shop[0];assert.equal(offer.definitionId,id);
    ai.board=[human.board.find(c=>c.definitionId===V113_ELEMENTAL)!];human.board=[];
    ai.shop=[offer];human.shop=[];human.spellShop=null;
    ai.hand=[];ai.spellShop=null;ai.additionalSpellShop=[];ai.heroPowerId=null;ai.trinketIds=[];ai.gold=3;ai.health=40;ai.armor=0;ai.tavernTier=6;
    state.round=9;const count=ai.tavernSpellsCast;
    state=gameReducer(state,{type:"END_TURN"});const after=state.players[1];
    assert.ok(after.board.some(c=>c.instanceId===offer.instanceId));
    if(id===V115_SURFER)assert.equal(invocationsInHand(state,1).length,1);
    else assert.ok(after.tavernSpellsCast>count);
  }
});
test("v115 AI actual replacement sale of Thunder Knight converts the generated Command to four real spells",()=>{
  let state=invocationState(S15_V115_ROSTER_VERSION);
  state=buyCopies(state,V115_KNIGHT);state=playMinion(state,V115_KNIGHT);
  const human=state.players[0],ai=state.players[1],knight=human.board.find(c=>c.definitionId===V115_KNIGHT)!,element=human.board.find(c=>c.definitionId===V113_ELEMENTAL)!;
  knight.attack=1;knight.health=1;element.attack=50;element.health=50;
  const filler=human.board.find(c=>c.definitionId==="BG35_801")!;
  ai.board=[knight,element,...Array.from({length:5},(_,i)=>({...structuredClone(filler),instanceId:"command-ai-filler-"+i,attack:100,health:100,poolCopies:0}))];
  human.board=[];const replacement={...structuredClone(element),instanceId:"command-ai-replacement",attack:300,health:300,poolCopies:0};
  ai.hand=[replacement];ai.shop=[];ai.spellShop=null;ai.additionalSpellShop=[];ai.heroPowerId=null;ai.trinketIds=[];ai.gold=0;ai.health=40;ai.armor=0;ai.tavernTier=6;
  state.round=9;const count=ai.tavernSpellsCast;
  const after=gameReducer(state,{type:"END_TURN"}).players[1];
  assert.ok(!after.board.some(c=>c.instanceId===knight.instanceId));
  assert.ok(after.board.some(c=>c.instanceId===replacement.instanceId));
  assert.equal(after.tavernSpellsCast,count+5);
  assert.ok(!after.hand.some(c=>c.definitionId===V115_COMMAND||V115_INVOCATIONS.includes(c.definitionId)));
});

test("v115 generated Commands respect full hand and Surfer participates in actual doubled end-turn triggers",()=>{
  let state=invocationState(S15_V115_ROSTER_VERSION);
  state=buyCopies(state,V115_KNIGHT,3);state=playMinion(state,V115_KNIGHT);
  const p=state.players[0],body=p.board.find(c=>c.definitionId===V115_KNIGHT)!,filler=p.board.find(c=>c.definitionId==="BG35_801")!;
  p.hand=Array.from({length:9},(_,i)=>({...structuredClone(filler),instanceId:"knight-fill-"+i,poolCopies:0}));
  state=gameReducer(state,{type:"SELL_MINION",boardIndex:p.board.indexOf(body)});
  assert.equal(state.players[0].hand.length,10);
  assert.equal(state.players[0].hand.filter(c=>c.definitionId===V115_COMMAND).length,1);
  for(const n of [1,3]){
    let next=invocationState(S15_V115_ROSTER_VERSION);
    next=buyCopies(next,V115_SURFER,n);next=playMinion(next,V115_SURFER);
    next=buyCopies(next,"BG26_ICC_901");next=playMinion(next,"BG26_ICC_901");
    const human=next.players[0];human.hand=[];
    next.players[1].board=[{...structuredClone(human.board.find(c=>c.definitionId==="BG35_801")!),instanceId:"surfer-drakkari-enemy",poolCopies:0}];
    prepareTravelFight(next,1,1);
    next=gameReducer(next,{type:"END_TURN"});
    assert.equal(invocationsInHand(next).length,n===3?4:2);
  }
});
test("v115 actual Dancer combat grants are blocked by full hand and ghost ownership",()=>{
  let state=invocationState(S15_V115_ROSTER_VERSION);state=buyCopies(state,V115_DANCER);state=playMinion(state,V115_DANCER);
  const human=state.players[0],dancer=human.board.find(c=>c.definitionId===V115_DANCER)!,enemy=human.board.find(c=>c.definitionId==="BG35_801")!;
  human.board=[dancer];state.players[1].board=[{...structuredClone(enemy),instanceId:"dancer-full-enemy",poolCopies:0}];
  prepareTravelFight(state,200,200);
  human.hand=Array.from({length:10},(_,i)=>({...structuredClone(enemy),instanceId:"dancer-full-"+i,poolCopies:0}));
  const full=gameReducer(state,{type:"END_TURN"});
  assert.equal(full.players[0].hand.length,10);
  assert.ok(full.lastBattle?.events.some(e=>e.actorInstanceId===dancer.instanceId&&e.cardGainResult==="handFull"));
  human.hand=[];
  const ghost=state.players[3];ghost.board=[{...structuredClone(dancer),instanceId:"dancer-ghost",attack:1,health:1,poolCopies:0}];
  ghost.alive=false;ghost.health=0;ghost.eliminatedRound=7;ghost.hand=[];ghost.ghostHand=[];
  for(const p of state.players.slice(0,3)){
    p.alive=true;p.health=40;p.armor=0;p.heroPowerId=null;p.trinketIds=[];p.gold=0;p.hand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];
    p.board=[{...structuredClone(enemy),instanceId:"ghost-opponent-"+p.id,attack:100,health:100,poolCopies:0}];
  }
  const before=JSON.stringify(ghost.board),fight=gameReducer(state,{type:"END_TURN"});
  const battle=fight.lastRoundBattles.find(b=>b.isGhost&&b.playerBId===ghost.id)!;assert.ok(battle);
  assert.ok(battle.events.some(e=>e.type==="death"&&e.targetInstanceId==="dancer-ghost")||battle.events.some(e=>e.type==="death"&&e.actorInstanceId==="dancer-ghost"));
  assert.ok(!battle.events.some(e=>e.actorInstanceId==="dancer-ghost"&&e.type==="cardGain"));
  assert.equal(JSON.stringify(fight.players[3].board),before);assert.equal(fight.players[3].hand.length,0);
});

const V116_FIGHTER="s15-BG37_009",V116_BCRY="s15-BG37_041";
function fighterState(copies=1, drakkari=false):GameState{
  let state=createGame(123,undefined,FROSTLAMP_SEASON_ID,S15_V116_ROSTER_VERSION);
  state.lobbySystemsEnabled=false;state.systemEventId=null;
  state.players[0].heroPowerId=null;state.players[0].trinketIds=[];
  state=buyCopies(state,V116_FIGHTER,copies);state=playMinion(state,V116_FIGHTER);
  if(drakkari){state=buyCopies(state,"BG26_ICC_901");state=playMinion(state,"BG26_ICC_901");}
  state=buyCopies(state,"BG35_801");state=playMinion(state,"BG35_801");
  state.players[1].board=[state.players[0].board.pop()!];
  prepareTravelFight(state,1,1);
  return state;
}

test("v116 only adds official Future Fighter to the active Dragon pool with v115 spell pool unchanged",()=>{
  const def=getMinionDefinition(V116_FIGHTER);
  assert.deepEqual([def.cardId,def.goldenCardId,def.name,def.tier,def.attack,def.health,def.tribes,def.collectible,def.effectSupport],
    ["BG37_009","BG37_009_G","未来的斗士",2,2,2,["dragon"],true,"complete"]);
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(123,undefined,season,S15_V115_ROSTER_VERSION),now=createGame(123,undefined,season,S15_V116_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[V116_FIGHTER]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)),[]);
    assert.deepEqual(now.spellPool,old.spellPool);
    assert.deepEqual(restoreSave(old).pool,old.pool);assert.deepEqual(restoreSave(now).pool,now.pool);
    const invalid=structuredClone(old);invalid.pool[V116_FIGHTER]=1;
    assert.equal(normalizePersistedGameState(invalid),null);
  }
  assert.equal(refreshOnly(createGame(123,undefined,FROSTLAMP_SEASON_ID,S15_V116_ROSTER_VERSION),V116_FIGHTER,1,1).players[0].shop.length,0);
  assert.equal(refreshOnly(createGame(124,undefined,FROSTLAMP_SEASON_ID,S15_V116_ROSTER_VERSION),V116_FIGHTER,1,2).players[0].shop.length,0);
});

test("v116 actual ordinary/golden end turn creates one/two separate charges, Drakkari doubles; no Gold immediately",()=>{
  for(const [copies,double] of [[1,false],[3,false],[1,true],[3,true]] as const){
    const state=fighterState(copies,double),p=state.players[0],before=p.gold;
    assert.equal(p.nextBattlecryMinionDiscounts,undefined);
    const end=restoreSave(gameReducer(state,{type:"END_TURN"})),owner=end.players[0];
    assert.equal(owner.nextBattlecryMinionDiscounts,(copies===3?2:1)*(double?2:1));
    assert.equal(owner.gold,before);assert.equal(createAiTrainingObservation(end,0).own.nextBattlecryMinionDiscounts,owner.nextBattlecryMinionDiscounts);
    const next=restoreSave(gameReducer(end,{type:"CONTINUE"}));
    assert.equal(next.players[0].nextBattlecryMinionDiscounts,owner.nextBattlecryMinionDiscounts);
  }
});

test("v116 separate charges survive refresh and sale, buy two Battlecries each for exactly two Gold, preserve on failed and non-Battlecry purchases",()=>{
  let state=fighterState(3);state=gameReducer(state,{type:"END_TURN"});state=gameReducer(state,{type:"CONTINUE"});
  assert.equal(state.players[0].nextBattlecryMinionDiscounts,2);
  state=gameReducer(state,{type:"SELL_MINION",boardIndex:0});assert.equal(state.players[0].nextBattlecryMinionDiscounts,2);
  state=refreshOnly(state,V116_FIGHTER,1,2);
  assert.equal(getMinionPurchaseQuote(state,state.players[0].id,0)?.cost,3);
  state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});assert.equal(state.players[0].nextBattlecryMinionDiscounts,2);
  state=refreshOnly(state,V116_BCRY,3,2);
  state.players[0].gold=1;assert.equal(getMinionPurchaseQuote(state,state.players[0].id,0)?.affordable,false);
  assert.deepEqual(gameReducer(state,{type:"BUY_MINION",shopIndex:0}),state);
  state.players[0].gold=7;assert.equal(getMinionPurchaseQuote(state,state.players[0].id,0)?.cost,2);
  state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});assert.equal(state.players[0].gold,5);assert.equal(state.players[0].nextBattlecryMinionDiscounts,1);
  state=restoreSave(state);assert.equal(getMinionPurchaseQuote(state,state.players[0].id,0)?.cost,2);
  state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});assert.equal(state.players[0].gold,3);
  assert.equal(state.players[0].nextBattlecryMinionDiscounts,undefined);assert.equal(getMinionPurchaseQuote(state,state.players[0].id,0)?.cost,3);
  state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});assert.equal(state.players[0].gold,0);
});

test("v116 charge validation rejects tampering and future field in v115; optional field not serialized when absent",()=>{
  const current=createGame(123,undefined,FROSTLAMP_SEASON_ID,S15_V116_ROSTER_VERSION);
  for(const invalid of [-1,0,1.25,Number.MAX_SAFE_INTEGER+1,"1",null]){
    const state=structuredClone(current);Object.assign(state.players[0],{nextBattlecryMinionDiscounts:invalid});
    assert.equal(normalizePersistedGameState(state),null);
  }
  const old=createGame(123,undefined,FROSTLAMP_SEASON_ID,S15_V115_ROSTER_VERSION);
  assert.equal(restoreSave(old).players[0].nextBattlecryMinionDiscounts,undefined);
  assert.equal(createAiTrainingObservation(old,0).own.nextBattlecryMinionDiscounts,undefined);
  old.players[0].nextBattlecryMinionDiscounts=1;assert.equal(normalizePersistedGameState(old),null);
  assert.ok(!Object.hasOwn(restoreSave(current).players[0],"nextBattlecryMinionDiscounts"));
});

test("v116 actual AI buys Future Fighter, earns its credit, then buys a Battlecry for two Gold",()=>{
  let state=fighterState();state=refreshOnly(state,V116_FIGHTER,1,2);
  let human=state.players[0],ai=state.players[1];const fighter=human.shop[0];
  ai.board=[];ai.hand=[];ai.shop=[fighter];human.shop=[];
  ai.gold=3;ai.tavernTier=2;ai.heroPowerId=null;ai.trinketIds=[];ai.spellShop=null;ai.additionalSpellShop=[];ai.health=40;ai.armor=0;
  state.round=8;
  assert.equal(ai.nextBattlecryMinionDiscounts,undefined);
  state=gameReducer(state,{type:"END_TURN"});
  assert.ok(state.players[1].board.some(card=>card.instanceId===fighter.instanceId));
  assert.equal(state.players[1].nextBattlecryMinionDiscounts,1);
  state=gameReducer(state,{type:"CONTINUE"});state=refreshOnly(state,V116_BCRY,1,4);
  human=state.players[0];ai=state.players[1];const offer=human.shop[0];
  offer.attack=25;offer.health=25;
  ai.hand=[];ai.shop=[offer];human.shop=[];
  ai.gold=2;ai.tavernTier=4;ai.heroPowerId=null;ai.trinketIds=[];ai.spellShop=null;ai.additionalSpellShop=[];ai.health=40;ai.armor=0;
  state.round=9;
  assert.equal(getMinionPurchaseQuote(state,ai.id,0)?.cost,2);
  const next=gameReducer(state,{type:"END_TURN"}),after=next.players[1];
  assert.ok(after.board.some(card=>card.instanceId===offer.instanceId));
  assert.equal(after.gold,0);
  // Source remains, so next end-turn grants one new charge.
  assert.equal(after.nextBattlecryMinionDiscounts,1);
});

test("v116 full hand and health-priced Battlecry do not debit Gold discount; a free Gold purchase consumes one",()=>{
  let state=fighterState(3);state=gameReducer(state,{type:"END_TURN"});state=gameReducer(state,{type:"CONTINUE"});
  state=refreshOnly(state,V116_BCRY,3,2);
  let p=state.players[0];const filler=p.shop[0];
  p.hand=Array.from({length:10},(_,i)=>({...structuredClone(filler),instanceId:"fighter-fill-"+i,poolCopies:0}));
  assert.equal(getMinionPurchaseQuote(state,p.id,0)?.affordable,false);
  assert.deepEqual(gameReducer(state,{type:"BUY_MINION",shopIndex:0}),state);
  p.hand=[];const eye=TRINKET_DEFINITIONS.find(def=>def.cardId==="BG30_MagicItem_701")!;
  p.trinketIds=[eye.id];p.trinketCounters[eye.id]=3;p.health=40;p.armor=0;p.gold=0;
  assert.deepEqual(getMinionPurchaseQuote(state,p.id,0),{currency:"health",cost:3,affordable:true});
  state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
  p=state.players[0];assert.equal(p.health,37);assert.equal(p.nextBattlecryMinionDiscounts,2);
  p.trinketIds=[];p.shop[0].shopPriceReduction=3;
  assert.deepEqual(getMinionPurchaseQuote(state,p.id,0),{currency:"gold",cost:0,affordable:true});
  state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
  p=state.players[0];assert.equal(p.nextBattlecryMinionDiscounts,1);
  assert.equal(getMinionPurchaseQuote(state,p.id,0)?.cost,2);
});

test("v116 unused charges accumulate over turns, do not apply to a Tavern spell or change printed costs",()=>{
  let state=fighterState();state=gameReducer(state,{type:"END_TURN"});state=gameReducer(state,{type:"CONTINUE"});
  const count=state.players[0].nextBattlecryMinionDiscounts;
  state=spellOnly(state,"tavern-spell-fortify",4);const p=state.players[0],offered=p.spellShop!;
  assert.equal(getTavernSpellPurchaseQuote(state,p.id,offered.instanceId)?.cost,getTavernSpellDefinition(offered.definitionId).cost);
  state=gameReducer(state,{type:"BUY_TAVERN_SPELL",spellInstanceId:offered.instanceId});
  assert.equal(state.players[0].nextBattlecryMinionDiscounts,count);
  state=gameReducer(state,{type:"END_TURN"});assert.equal(state.players[0].nextBattlecryMinionDiscounts,2);
});

const V117_BRISTLE = S15_BRUTAL_BRISTLETHORN_ID;
const V117_KEYWORDS = [
  ["taunt","temporaryTaunt"],["divineShield","temporaryDivineShield"],["reborn","temporaryReborn"],
  ["windfury","temporaryWindfury"],["venomous","temporaryVenomous"],["resilient","temporaryResilient"],
] as const;
function bristleSource(state:GameState){const source=state.players[0].board.find(c=>c.definitionId===V117_BRISTLE);assert.ok(source);return source;}
function bristleState(copies=1):GameState{
  let state=eligibleRotationState(V117_BRISTLE,S15_V117_ROSTER_VERSION);
  state.players[0].heroPowerId=null;state.players[0].trinketIds=[];state.players[0].freeRefreshes=0;
  state.lobbySystemsEnabled=false;state.systemEventId=null;
  state=buyCopies(state,V117_BRISTLE,copies);state=playMinion(state,V117_BRISTLE);
  const human=state.players[0];human.gold=30;human.freeRefreshes=0;human.shop=[];human.spellShop=null;human.additionalSpellShop=[];
  for(const key of Object.keys(state.pool))state.pool[key]=0;
  return state;
}
function bristleRefresh(state:GameState,number:number):GameState{
  for(let i=0;i<number;i++)state=gameReducer(state,{type:"REFRESH_SHOP"});
  return state;
}
function bristleTemporaryCount(state:GameState){
  const c=bristleSource(state);return V117_KEYWORDS.filter(([key,temp])=>c[key]===true&&c[temp]===true).length;
}

test("v117 adds only S15 Brutal Bristlethorn with unchanged v116 spell pool and historical eligibility",()=>{
  const d=getMinionDefinition(V117_BRISTLE);
  assert.deepEqual([d.cardId,d.goldenCardId,d.name,d.tier,d.attack,d.health,d.tribes,d.collectible,d.effectSupport],
    ["BG37_038","BG37_038_G","残暴的刺棘野猪人",4,4,7,["quilboar"],true,"complete"]);
  const seed=eligibleRotationState(V117_BRISTLE,S15_V117_ROSTER_VERSION).seed;
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(seed,undefined,season,S15_V116_ROSTER_VERSION),now=createGame(seed,undefined,season,S15_V117_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[V117_BRISTLE]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)),[]);
    assert.deepEqual(now.spellPool,old.spellPool);assert.deepEqual(restoreSave(old).pool,old.pool);assert.deepEqual(restoreSave(now).pool,now.pool);
    old.pool[V117_BRISTLE]=1;assert.equal(normalizePersistedGameState(old),null);
  }
  const initial=eligibleRotationState(V117_BRISTLE,S15_V117_ROSTER_VERSION);
  assert.equal(refreshOnly(initial,V117_BRISTLE,1,3).players[0].shop.length,0);
  assert.equal(refreshOnly(initial,V117_BRISTLE,1,4).players[0].shop[0]?.definitionId,V117_BRISTLE);
});
test("v117 actual gold spending uses modulo-five progress; free or failed refreshes never advance, golden gives two distinct keywords",()=>{
  for(const copies of [1,3]){
    let state=bristleState(copies);
    const original=bristleSource(state);
    assert.deepEqual([original.attack,original.health,original.golden],[copies===3?8:4,copies===3?14:7,copies===3]);
    state.players[0].freeRefreshes=1;const free=gameReducer(state,{type:"REFRESH_SHOP"});
    assert.equal(bristleSource(free).effectCounters?.goldSpendProgress ?? 0,0);
    assert.equal(bristleTemporaryCount(free),0);
    state=bristleRefresh(free,4);assert.equal(bristleSource(state).effectCounters?.goldSpendProgress,4);
    assert.match(bristleSource(state).description,/还剩1枚/);assert.equal(bristleTemporaryCount(state),0);
    const invalid=structuredClone(state);invalid.players[0].gold=0;
    assert.deepEqual(gameReducer(invalid,{type:"REFRESH_SHOP"}),invalid);
    state=restoreSave(bristleRefresh(state,1));assert.equal(bristleSource(state).effectCounters?.goldSpendProgress,0);
    assert.equal(bristleTemporaryCount(state),copies===3?2:1);
    state=bristleRefresh(state,5);assert.equal(bristleTemporaryCount(state),copies===3?4:2);
  }
});
test("v117 each of six missing bonus keywords is temporary, survives actual combat and expires at next Recruit; preexisting permanent keywords remain",()=>{
  for(const [wanted,marker] of V117_KEYWORDS){
    let state=bristleState();
    const c=bristleSource(state);
    for(const [key] of V117_KEYWORDS)if(key!==wanted)c[key]=true;
    state=restoreSave(bristleRefresh(state,5));
    const boosted=bristleSource(state);assert.equal(boosted[wanted],true);assert.equal(boosted[marker],true);
    assert.equal(bristleTemporaryCount(state),1);
    for(const [key,temp] of V117_KEYWORDS)if(key!==wanted)assert.notEqual(boosted[temp],true);
    const visible=createAiTrainingObservation(state,0).own.board.find(m=>m.definitionId===V117_BRISTLE)!;
    assert.equal(visible[marker],true);
    // Create an opponent with a fixture copy of an actual owned minion.
    const enemy=state.players[1];enemy.board=[{...structuredClone(boosted),instanceId:"bristle-enemy-"+wanted,poolCopies:0,attack:1,health:1,taunt:false,divineShield:false,reborn:false,venomous:false,windfury:false,resilient:false,temporaryTaunt:false,temporaryDivineShield:false,temporaryVenomous:false}];
    delete enemy.board[0].temporaryReborn;delete enemy.board[0].temporaryWindfury;delete enemy.board[0].temporaryResilient;
    prepareTravelFight(state,1,1);
    state.players[0].gold=0;
    state=gameReducer(state,{type:"END_TURN"});
    assert.equal(bristleSource(state)[marker],true);
    state=restoreSave(gameReducer(state,{type:"CONTINUE"}));
    const after=bristleSource(state);assert.notEqual(after[wanted],true);assert.notEqual(after[marker],true);
    for(const [key] of V117_KEYWORDS)if(key!==wanted)assert.equal(after[key],true);
  }
});
test("v117 actual triple carries temporary resilient and other keywords, but a permanent copy wins",()=>{
  for(const permanent of [false,true]){
    let state=bristleState();const c=bristleSource(state);
    for(const [key] of V117_KEYWORDS)if(key!=="resilient")c[key]=true;
    state=bristleRefresh(state,5);assert.equal(bristleSource(state).temporaryResilient,true);
    state=refreshOnly(state,V117_BRISTLE,2,4);
    if(permanent)state.players[0].shop[0].resilient=true;
    state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
    const golden=state.players[0].hand.find(c=>c.definitionId===V117_BRISTLE);
    assert.ok(golden?.kind==="minion"&&golden.golden);assert.equal(golden.resilient,true);
    assert.equal(golden.temporaryResilient===true,!permanent);
    state=restoreSave(state);state=restoreSave(gameReducer(beforeRecruit(state,8),{type:"CONTINUE"}));
    const surviving=state.players[0].hand.find(c=>c.definitionId===V117_BRISTLE);
    assert.ok(surviving?.kind==="minion");assert.equal(surviving.resilient===true,permanent);
    assert.equal(surviving.temporaryResilient,undefined);
  }
});
test("v117 save rejects impossible temporary resilient provenance and an injected future marker in v116",()=>{
  const current=bristleState();const source=bristleSource(current);
  for(const bad of [false,0,"true",null,true]){
    const invalid=structuredClone(current);Object.assign(bristleSource(invalid),{temporaryResilient:bad});
    assert.equal(normalizePersistedGameState(invalid),null);
  }
  source.resilient=true;source.temporaryResilient=true;
  assert.equal(bristleSource(restoreSave(current)).temporaryResilient,true);
  const old=createGame(123,undefined,FROSTLAMP_SEASON_ID,S15_V116_ROSTER_VERSION);
  const oldWith=buyCopies(old,"BG35_801");
  const m=oldWith.players[0].hand.find(c=>c.kind==="minion")!;assert.ok(m.kind==="minion");m.resilient=true;m.temporaryResilient=true;
  assert.equal(normalizePersistedGameState(oldWith),null);
});
test("v117 AI buys the new boar legally, spends Gold in a later recruit and actually gains a temporary keyword",()=>{
  let state=bristleState();
  state=refreshOnly(state,V117_BRISTLE,1,4);
  let human=state.players[0],ai=state.players[1];
  const offer=human.shop[0];human.shop=[];human.board=[];
  ai.board=[];ai.shop=[offer];ai.hand=[];ai.gold=3;ai.tavernTier=4;ai.heroPowerId=null;ai.trinketIds=[];
  ai.spellShop=null;ai.additionalSpellShop=[];ai.health=40;ai.armor=0;ai.freeRefreshes=0;state.round=8;
  state=gameReducer(state,{type:"END_TURN"});
  assert.ok(state.players[1].board.some(c=>c.instanceId===offer.instanceId));
  state=gameReducer(state,{type:"CONTINUE"});
  state=refreshOnly(state,"BG35_801",2,4);
  human=state.players[0];ai=state.players[1];ai.shop=human.shop;human.shop=[];
  for(const c of ai.shop){c.attack=40;c.health=40;}
  ai.gold=6;ai.hand=[];ai.spellShop=null;ai.additionalSpellShop=[];ai.trinketIds=[];ai.freeRefreshes=0;ai.heroPowerId=null;ai.tavernTier=4;ai.health=40;ai.armor=0;
  const before=ai.goldSpentThisTurn;
  state=gameReducer(state,{type:"END_TURN"});
  const p=state.players[1],boar=p.board.find(c=>c.instanceId===offer.instanceId);
  assert.ok(boar);assert.equal(p.goldSpentThisTurn-before,6);
  assert.equal(boar.effectCounters?.goldSpendProgress,1);
  assert.equal(V117_KEYWORDS.filter(([key,temp])=>boar[key]===true&&boar[temp]===true).length,1);
});

test("v117 golden repeat stops at six distinct keywords and progress survives next recruit without retaining temporary effects",()=>{
  let state=bristleState(3);state=bristleRefresh(state,17);
  assert.equal(bristleTemporaryCount(state),6);
  assert.equal(bristleSource(state).effectCounters?.goldSpendProgress,2);
  // At saturation another threshold is consumed as usual without gaining duplicate
  // or permanent keywords. The empty shop fixture has no card-pool draws.
  state=refreshOnly(state,"BG35_801",1,4);state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});state=bristleRefresh(state,1);
  assert.equal(bristleTemporaryCount(state),6);assert.equal(bristleSource(state).effectCounters?.goldSpendProgress,2);
  state=restoreSave(gameReducer(beforeRecruit(state,9),{type:"CONTINUE"}));
  assert.equal(bristleTemporaryCount(state),0);
  assert.equal(bristleSource(state).effectCounters?.goldSpendProgress,2);
  state.players[0].gold=5;state.players[0].freeRefreshes=0;
  state=bristleRefresh(state,3);assert.equal(bristleTemporaryCount(state),2);
  assert.equal(bristleSource(state).effectCounters?.goldSpendProgress,0);
});

test("v117 temporary Resilient halves actual incoming odd attack damage and never leaks into an eliminated player's ghost",()=>{
  let state=bristleState();
  for(const [key] of V117_KEYWORDS)if(key!=="resilient")bristleSource(state)[key]=true;
  state=bristleRefresh(state,5);
  const source=bristleSource(state);assert.equal(source.temporaryResilient,true);
  // Isolate this mechanic in a lethal fight: only the gained Resilient remains.
  for(const [key] of V117_KEYWORDS)if(key!=="resilient")source[key]=false;
  source.attack=1;source.health=3;
  function enemy(id:string){const c={...structuredClone(source),instanceId:id,poolCopies:0,attack:9,health:100,resilient:false};delete c.temporaryResilient;return c;}
  state.players[1].board=[enemy("v117-enemy-one"),enemy("v117-enemy-two")];
  prepareTravelFight(state,9,100);
  state.players[0].health=1;state.players[0].armor=0;state.players[0].gold=0;
  const battle=gameReducer(state,{type:"END_TURN"});
  const hit=battle.lastBattle?.events.find(e=>e.type==="damage"&&e.targetInstanceId===source.instanceId);
  assert.equal(hit?.amount,5);
  assert.equal(battle.players[0].alive,false);
  const ghost=battle.players[0].board.find(c=>c.instanceId===source.instanceId)!;
  assert.notEqual(ghost.resilient,true);assert.equal(ghost.temporaryResilient,undefined);
});

test("v118 restores the official five-star Ghastcoiler, preserves old roster identity and rejects cross-version counterfeit cards",()=>{
  const id=S15_GHASTCOILER_ID,d=getMinionDefinition(id);
  assert.deepEqual([d.cardId,d.goldenCardId,d.name,d.tier,d.attack,d.health,d.tribes,d.collectible,d.effectSupport],
    ["BGS_008","TB_BaconUps_057","阴森巨蟒",5,7,7,["beast"],true,"complete"]);
  assert.equal(getMinionDefinition("ghastcoiler").tier,6);
  const seed=eligibleRotationState(id,S15_V118_ROSTER_VERSION).seed;
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(seed,undefined,season,S15_V117_ROSTER_VERSION),now=createGame(seed,undefined,season,S15_V118_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[id]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)),Object.hasOwn(old.pool,"ghastcoiler")?["ghastcoiler"]:[]);
    assert.ok(minionDefinitionsForSeason(season,S15_V117_ROSTER_VERSION).some(m=>m.id==="ghastcoiler"));
    assert.ok(!minionDefinitionsForSeason(season,S15_V118_ROSTER_VERSION).some(m=>m.id==="ghastcoiler"));
    assert.deepEqual(now.spellPool,old.spellPool);
    assert.deepEqual(restoreSave(old).pool,old.pool);assert.deepEqual(restoreSave(now).pool,now.pool);
    old.pool[id]=1;assert.equal(normalizePersistedGameState(old),null);
    now.pool.ghastcoiler=1;assert.equal(normalizePersistedGameState(now),null);
  }
  const initial=eligibleRotationState(id,S15_V118_ROSTER_VERSION);
  assert.equal(refreshOnly(initial,id,1,4).players[0].shop.length,0);
  assert.equal(refreshOnly(initial,id,1,5).players[0].shop[0]?.definitionId,id);
  const bought=buyCopies(initial,id,3),gold=bought.players[0].hand.find(c=>c.definitionId===id);
  assert.ok(gold?.kind==="minion"&&gold.golden);assert.deepEqual([gold.attack,gold.health,gold.tier],[14,14,5]);
  const loaded=restoreSave(bought).players[0].hand.find(c=>c.definitionId===id);assert.ok(loaded?.kind==="minion"&&loaded.golden);
});

test("v118 AI legally buys and plays the five-star Ghastcoiler",()=>{
  let state=eligibleRotationState(S15_GHASTCOILER_ID,S15_V118_ROSTER_VERSION);
  state=refreshOnly(state,S15_GHASTCOILER_ID,1,5);
  const human=state.players[0],ai=state.players[1],offer=human.shop[0];human.shop=[];
  ai.board=[];ai.shop=[offer];ai.hand=[];ai.gold=3;ai.tavernTier=5;ai.heroPowerId=null;ai.trinketIds=[];
  ai.spellShop=null;ai.additionalSpellShop=[];ai.health=40;ai.armor=0;ai.freeRefreshes=0;state.round=9;
  state.lobbySystemsEnabled=false;state.systemEventId=null;
  state=gameReducer(state,{type:"END_TURN"});
  assert.ok(state.players[1].board.some(c=>c.instanceId===offer.instanceId&&c.definitionId===S15_GHASTCOILER_ID));
});

test("v119 Sanguine Champion becomes an ordinary Tier 6 print without duplicate Tier 7 insertion",()=>{
  const id=S15_SANGUINE_CHAMPION_ID,oldId="BG23_017",d=getMinionDefinition(id);
  assert.deepEqual([d.cardId,d.goldenCardId,d.name,d.tier,d.attack,d.health,d.tribes,d.collectible,d.effectSupport],
    [oldId,"BG23_017_G","鲜血勇士",6,9,4,["quilboar"],true,"complete"]);
  assert.equal(getMinionDefinition(oldId).tier,7);
  const seed=eligibleRotationState(id,S15_V119_ROSTER_VERSION).seed;
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(seed,undefined,season,S15_V118_ROSTER_VERSION),now=createGame(seed,undefined,season,S15_V119_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[id]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)),Object.hasOwn(old.pool,oldId)?[oldId]:[]);
    assert.deepEqual(minionDefinitionsForSeason(season,S15_V119_ROSTER_VERSION).filter(m=>m.cardId===oldId).map(m=>m.id),[id]);
    assert.ok(!minionDefinitionsForSeason(season,S15_V119_ROSTER_VERSION).some(m=>m.id==="ghastcoiler"));
    assert.deepEqual(now.spellPool,old.spellPool);
    assert.deepEqual(restoreSave(old).pool,old.pool);assert.deepEqual(restoreSave(now).pool,now.pool);
    old.pool[id]=1;assert.equal(normalizePersistedGameState(old),null);
    now.pool[oldId]=1;assert.equal(normalizePersistedGameState(now),null);
  }
  const legacyTier7=tierSevenDefinitionsForRosterVersion(S15_V118_ROSTER_VERSION);
  assert.ok(legacyTier7.some(d=>d.id===oldId));
  assert.deepEqual(tierSevenDefinitionsForRosterVersion(S15_V119_ROSTER_VERSION).map(d=>d.id),legacyTier7.filter(d=>d.id!==oldId).map(d=>d.id));
  const initial=eligibleRotationState(id,S15_V119_ROSTER_VERSION);
  assert.equal(refreshOnly(structuredClone(initial),id,1,5).players[0].shop.length,0);
  assert.equal(refreshOnly(structuredClone(initial),id,1,6).players[0].shop[0]?.definitionId,id);
  // This fixed fixture naturally initializes the shared Tier 7 event with Quilboar.
  const oldLobby=createLobbyGame(43,undefined,FROSTLAMP_SEASON_ID,S15_V118_ROSTER_VERSION);
  const newLobby=createLobbyGame(43,undefined,FROSTLAMP_SEASON_ID,S15_V119_ROSTER_VERSION);
  assert.equal(oldLobby.systemEventId,"system-event-norgannon");assert.equal(newLobby.systemEventId,"system-event-norgannon");
  assert.equal(oldLobby.pool[oldId],5);assert.equal(newLobby.pool[oldId],undefined);
  assert.equal(newLobby.pool[id],7);
  assert.deepEqual(restoreSave(oldLobby).pool,oldLobby.pool);assert.deepEqual(restoreSave(newLobby).pool,newLobby.pool);
});

test("v119 ordinary and Golden Sanguine Champion really improve future gems through both triggers and save",()=>{
  const id=S15_SANGUINE_CHAMPION_ID;
  for(const copies of [1,3]){
    let state=eligibleRotationState(id,S15_V119_ROSTER_VERSION);
    state.players[0].heroPowerId=null;state.players[0].trinketIds=[];
    state=buyCopies(state,id,copies);
    const owned=state.players[0].hand.find(c=>c.definitionId===id);
    assert.ok(owned?.kind==="minion");const scale=copies===3?2:1;
    assert.deepEqual([owned.tier,owned.attack,owned.health,owned.golden],[6,9*scale,4*scale,copies===3]);
    const startAttack=state.players[0].bloodGemAttack,startHealth=state.players[0].bloodGemHealth;
    state=playMinion(state,id);
    assert.deepEqual([state.players[0].bloodGemAttack,state.players[0].bloodGemHealth],[startAttack+scale,startHealth+scale]);
    const champ=state.players[0].board.find(c=>c.definitionId===id)!;
    state.players[0].hand.push({kind:"bloodGem",instanceId:"v119-gem",definitionId:"blood-gem",cardId:"BG20_GEM",name:"鲜血宝石",description:"使一个友方随从获得+1/+1。",spellFamily:"bloodGem"});
    const beforeStats=[champ.attack,champ.health];
    state=gameReducer(state,{type:"CAST_BLOOD_GEM",cardInstanceId:"v119-gem",targetInstanceId:champ.instanceId});
    const buffed=state.players[0].board.find(c=>c.definitionId===id)!;
    assert.deepEqual([buffed.attack,buffed.health],[beforeStats[0]+startAttack+scale,beforeStats[1]+startHealth+scale]);
    buffed.attack=0;buffed.health=1;buffed.taunt=true;
    const enemy=state.players[1];enemy.board=[{...structuredClone(buffed),instanceId:"v119-wall",poolCopies:0,definitionId:"BG35_801",cardId:"BG35_801",golden:false,attack:100,health:100}];
    prepareTravelFight(state,100,100);
    state=restoreSave(state);
    state=gameReducer(state,{type:"END_TURN"});
    assert.deepEqual([state.players[0].bloodGemAttack,state.players[0].bloodGemHealth],[startAttack+2*scale,startHealth+2*scale]);
    const loaded=restoreSave(state);assert.deepEqual([loaded.players[0].bloodGemAttack,loaded.players[0].bloodGemHealth],[startAttack+2*scale,startHealth+2*scale]);
  }
});

test("v119 AI legally recruits Sanguine Champion and realizes its Battlecry",()=>{
  const id=S15_SANGUINE_CHAMPION_ID;let state=eligibleRotationState(id,S15_V119_ROSTER_VERSION);
  state=refreshOnly(state,id,1,6);
  const human=state.players[0],ai=state.players[1],offer=human.shop[0];human.shop=[];
  ai.board=[];ai.shop=[offer];ai.hand=[];ai.gold=3;ai.tavernTier=6;ai.heroPowerId=null;ai.trinketIds=[];
  ai.spellShop=null;ai.additionalSpellShop=[];ai.health=40;ai.armor=0;ai.freeRefreshes=0;state.round=12;
  state.lobbySystemsEnabled=false;state.systemEventId=null;
  const before=ai.bloodGemAttack;
  state=gameReducer(state,{type:"END_TURN"});
  assert.ok(state.players[1].board.some(c=>c.instanceId===offer.instanceId&&c.definitionId===id));
  assert.ok(state.players[1].bloodGemAttack>=before+1);
});

test("v119 Norgannon's Tier 7 discovery uses only current Tier 7 pool; v118 can still discover the old Champion",()=>{
  for(const version of [S15_V118_ROSTER_VERSION,S15_V119_ROSTER_VERSION] as const){
    let state=createLobbyGame(43,undefined,FROSTLAMP_SEASON_ID,version);
    const offer=state.pendingInteraction;assert.ok(offer?.kind==="heroChoice");
    state=gameReducer(state,{type:"RESOLVE_INTERACTION",interactionId:offer.interactionId,optionInstanceId:offer.optionIds[0]});
    const player=state.players[0];player.heroPowerId=null;player.trinketIds=[];player.tavernTier=6;
    const activeEligible=tierSevenDefinitionsForRosterVersion(version).filter(d=>state.pool[d.id]>0);
    assert.ok(activeEligible.length>0);
    const target=version===S15_V118_ROSTER_VERSION?"BG23_017":activeEligible[0].id;
    for(const d of activeEligible)state.pool[d.id]=d.id===target?1:0;
    const template=player.shop[0];assert.ok(template);
    player.hand=[{...template,kind:"tripleReward",instanceId:"v119-tier7-reward",definitionId:"triple-reward",cardId:"TB_BaconShop_Triples_01",name:"三连奖励",tier:7,description:"发现一个 7 级随从。",attack:0,health:0,poolCopies:0,grantsTripleReward:false}];
    state=gameReducer(state,{type:"PLAY_HAND_CARD",cardInstanceId:"v119-tier7-reward"});
    const result=state.pendingInteraction;assert.ok(result?.kind==="discover");
    assert.deepEqual(result.options.map(c=>[c.definitionId,c.tier]),[[target,7]]);
    if(version===S15_V119_ROSTER_VERSION){
      assert.ok(result.options.every(c=>c.cardId!=="BG23_017"));
      assert.equal(state.pool[S15_SANGUINE_CHAMPION_ID],7);
    }
    assert.ok(restoreSave(state));
  }
});

test("v120 adds only Obsessive Artisan and preserves historical pools including Tier 7 exclusion",()=>{
  const id=S15_OBSESSIVE_ARTISAN_ID,d=getMinionDefinition(id);
  assert.deepEqual([d.cardId,d.goldenCardId,d.name,d.tier,d.attack,d.health,d.tribes,d.collectible,d.effectSupport],
    ["BG37_001","BG37_001_G","着魔的工匠",2,3,3,[],true,"complete"]);
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(123,undefined,season,S15_V119_ROSTER_VERSION),now=createGame(123,undefined,season,S15_V120_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[id]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)),[]);
    assert.deepEqual(now.spellPool,old.spellPool);
    assert.equal(restoreSave(now).contentVersion,S15_V120_ROSTER_VERSION);
    assert.deepEqual(tierSevenDefinitionsForRosterVersion(S15_V120_ROSTER_VERSION),tierSevenDefinitionsForRosterVersion(S15_V119_ROSTER_VERSION));
    old.pool[id]=1;assert.equal(normalizePersistedGameState(old),null);
  }
  const start=eligibleRotationState(id);
  assert.equal(refreshOnly(structuredClone(start),id,1,1).players[0].shop.length,0);
  assert.equal(refreshOnly(structuredClone(start),id,1,2).players[0].shop[0]?.definitionId,id);
});

function artisanFixture(copies=1):GameState{
  let state=eligibleRotationState(S15_OBSESSIVE_ARTISAN_ID,S15_V120_ROSTER_VERSION);
  const human=state.players[0]; human.heroPowerId=null;human.trinketIds=[];
  state=buyCopies(state,S15_OBSESSIVE_ARTISAN_ID,copies);
  state=playMinion(state,S15_OBSESSIVE_ARTISAN_ID);
  state.players[0].hand=state.players[0].hand.filter(c=>c.kind!=="tripleReward");
  return state;
}
function artisanRewardPool(state:GameState):void{
  const pool=eligibleRotationState(S15_OBSESSIVE_ARTISAN_ID,S15_V120_ROSTER_VERSION).pool;
  const ids=minionDefinitionsForSeason(FROSTLAMP_SEASON_ID,S15_V120_ROSTER_VERSION)
    .filter(d=>d.tier===4&&pool[d.id]>0&&Object.hasOwn(state.pool,d.id)).map(d=>d.id);
  assert.ok(ids.length>=3);
  for(const id of ids) state.pool[id]=5;
}
function buyArtisanCoin(state:GameState):GameState{
  state=spellOnly(state,"tavern-spell-tavern-coin",2);
  const spell=state.players[0].spellShop!;
  assert.equal(spell.definitionId,"tavern-spell-tavern-coin");
  return gameReducer(state,{type:"BUY_TAVERN_SPELL",spellInstanceId:spell.instanceId});
}
function consumeArtisanRewards(state:GameState,count:number):GameState{
  for(let i=0;i<count;i++){
    const pending=state.pendingInteraction;
    assert.ok(pending?.kind==="discover");
    assert.equal(pending.sourceDefinitionId,S15_OBSESSIVE_ARTISAN_ID);
    assert.equal(pending.filter.exactTier,4);
    assert.equal(pending.remainingDiscoveries,count-i);
    assert.ok(pending.options.length>0&&pending.options.every(c=>c.tier===4));
    state=restoreSave(state);
    state=gameReducer(state,{type:"RESOLVE_INTERACTION",interactionId:pending.interactionId,optionInstanceId:pending.options[0].instanceId});
  }
  assert.equal(state.pendingInteraction,null);
  return state;
}
test("v120 normal and golden mission counts successful minion and spell purchases only, then discovers once",()=>{
  for(const copies of [1,3]){
    let state=artisanFixture(copies);
    const source=()=>state.players[0].board.find(c=>c.definitionId===S15_OBSESSIVE_ARTISAN_ID)!;
    assert.deepEqual([source().attack,source().health,source().golden],[copies===3?6:3,copies===3?6:3,copies===3]);
    assert.equal(source().effectCounters?.[ARTISAN_PURCHASES_COUNTER]??0,0);
    state=refreshOnly(state,"BG35_801",1,2);
    assert.equal(source().effectCounters?.[ARTISAN_PURCHASES_COUNTER]??0,0);
    state.players[0].gold=0;
    state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
    assert.equal(source().effectCounters?.[ARTISAN_PURCHASES_COUNTER]??0,0);
    state.players[0].gold=3;
    state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
    assert.equal(source().effectCounters?.[ARTISAN_PURCHASES_COUNTER],1);
    for(let i=2;i<=4;i++){
      state=buyArtisanCoin(state);
      assert.equal(source().effectCounters?.[ARTISAN_PURCHASES_COUNTER],i);
      assert.match(source().description,new RegExp(`还剩${5-i}张`));
      assert.equal(state.pendingInteraction,null);
    }
    state=restoreSave(state);
    artisanRewardPool(state);
    state=buyArtisanCoin(state);
    assert.equal(source().effectCounters?.[ARTISAN_PURCHASES_COUNTER],5);
    assert.equal(source().effectCounters?.missionCompleted,1);
    assert.match(source().description,/使命已完成/);
    assert.doesNotMatch(source().description,/还剩/);
    const count=copies===3?2:1;
    state=consumeArtisanRewards(state,count);
    assert.equal(state.players[0].hand.filter(c=>c.kind==="minion"&&c.tier===4).length,count);
    state=buyArtisanCoin(state);
    assert.equal(state.pendingInteraction,null);
    assert.equal(source().effectCounters?.[ARTISAN_PURCHASES_COUNTER],5);
    assert.ok(restoreSave(state));
  }
});

test("v120 two physical Artisans complete independently; a real triple starts a fresh mission",()=>{
  const id=S15_OBSESSIVE_ARTISAN_ID;
  let state=artisanFixture();
  state=buyCopies(state,id);
  state=playMinion(state,id);
  // First source saw the second Artisan purchase, then catches up at different time.
  assert.deepEqual(state.players[0].board.map(c=>c.effectCounters?.[ARTISAN_PURCHASES_COUNTER]??0),[1,0]);
  for(let i=0;i<3;i++)state=buyArtisanCoin(state);
  artisanRewardPool(state);
  state=buyArtisanCoin(state);
  state=consumeArtisanRewards(state,1);
  assert.deepEqual(state.players[0].board.map(c=>c.effectCounters?.[ARTISAN_PURCHASES_COUNTER]),[5,4]);
  state=buyArtisanCoin(state);
  state=consumeArtisanRewards(state,1);
  state=buyCopies(state,id);
  const golden=state.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===id);
  assert.ok(golden?.kind==="minion"&&golden.golden);
  assert.equal(golden.effectCounters?.[ARTISAN_PURCHASES_COUNTER]??0,0);
  assert.equal(golden.effectCounters?.missionCompleted??0,0);
  assert.ok(restoreSave(state));
});

test("v120 simultaneous missions settle both discoveries and reject corrupted progress",()=>{
  const id=S15_OBSESSIVE_ARTISAN_ID;
  let state=eligibleRotationState(id,S15_V120_ROSTER_VERSION);
  state.players[0].heroPowerId=null;state.players[0].trinketIds=[];
  state=buyCopies(state,id,2);
  state=playMinion(state,id);state=playMinion(state,id);
  for(let i=0;i<4;i++)state=buyArtisanCoin(state);
  const invalid=structuredClone(state);
  invalid.players[0].board[0].effectCounters![ARTISAN_PURCHASES_COUNTER]=6;
  assert.equal(normalizePersistedGameState(invalid),null);
  const inconsistent=structuredClone(state);
  inconsistent.players[0].board[0].effectCounters!.missionCompleted=1;
  assert.equal(normalizePersistedGameState(inconsistent),null);
  artisanRewardPool(state);state=buyArtisanCoin(state);
  assert.deepEqual(state.players[0].board.map(c=>c.effectCounters?.missionCompleted),[1,1]);
  state=consumeArtisanRewards(state,2);
  assert.equal(state.players[0].hand.filter(c=>c.kind==="minion"&&c.tier===4).length,2);
});

test("v120 actual AI purchase completes mission with a real Tier 4 shared-pool discovery",()=>{
  let state=artisanFixture();
  for(let i=0;i<4;i++)state=buyArtisanCoin(state);
  state=refreshOnly(state,"BG35_801",1,2);
  const human=state.players[0],ai=state.players[1],offer=human.shop[0],source=human.board.pop()!;
  human.shop=[]; ai.board=[source]; ai.shop=[offer];ai.hand=[];ai.gold=3;ai.tavernTier=2;
  ai.heroPowerId=null;ai.trinketIds=[];ai.spellShop=null;ai.additionalSpellShop=[];ai.health=40;ai.armor=0;ai.freeRefreshes=0;
  state.round=6;state.lobbySystemsEnabled=false;state.systemEventId=null;
  artisanRewardPool(state);
  state=gameReducer(state,{type:"END_TURN"});
  const settled=state.players[1];
  assert.ok(settled.board.some(c=>c.instanceId===offer.instanceId));
  assert.ok(settled.board.some(c=>c.instanceId===source.instanceId&&c.effectCounters?.missionCompleted===1));
  assert.ok([...settled.board,...settled.hand].some(c=>c.kind==="minion"&&c.tier===4));
  assert.equal(settled.systemEventCounters.artisanPendingDiscovers,undefined);
  assert.ok(restoreSave(state));
});

test("v121 returns Air Baller only to the current elemental pool and preserves v120",()=>{
  const id=S15_AIR_BALLER_ID,d=getMinionDefinition(id);
  assert.deepEqual([d.cardId,d.goldenCardId,d.name,d.tier,d.attack,d.health,d.tribes,d.effectSupport,d.collectible],
    ["BG36_181","BG36_181_G","空气投球手",4,6,6,["elemental"],"complete",true]);
  const initial=eligibleRotationState(id,S15_V121_ROSTER_VERSION);
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(initial.seed,undefined,season,S15_V120_ROSTER_VERSION),now=createGame(initial.seed,undefined,season,S15_V121_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[id]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)),[]);
    assert.deepEqual(old.spellPool,now.spellPool);
    assert.deepEqual(tierSevenDefinitionsForRosterVersion(S15_V121_ROSTER_VERSION),tierSevenDefinitionsForRosterVersion(S15_V120_ROSTER_VERSION));
    assert.equal(restoreSave(now).contentVersion,S15_V121_ROSTER_VERSION);
    old.pool[id]=1;assert.equal(normalizePersistedGameState(old),null);
  }
  assert.equal(refreshOnly(structuredClone(initial),id,1,3).players[0].shop.length,0);
  assert.equal(refreshOnly(structuredClone(initial),id,1,4).players[0].shop[0]?.definitionId,id);
});

test("v121 ordinary and golden Air Baller use their own base, then improve shared future Ballers",()=>{
  const id=S15_AIR_BALLER_ID,fire="BG31_816",snow="BG31_818",witnessId="BG27_002";
  for(const count of [1,3]){
    let state=eligibleRotationState(id,S15_V121_ROSTER_VERSION);
    state.players[0].heroPowerId=null;state.players[0].trinketIds=[];
    state=buyCopies(state,witnessId);state=playMinion(state,witnessId);
    const witness=()=>state.players[0].board.find(c=>c.definitionId===witnessId)!;
    const first=[witness().attack,witness().health];
    function sell(name:string){
      const index=state.players[0].board.findIndex(c=>c.definitionId===name);
      assert.ok(index>=0);state=gameReducer(state,{type:"SELL_MINION",boardIndex:index});
    }
    state=buyCopies(state,fire);state=playMinion(state,fire);sell(fire);
    state=buyCopies(state,snow);state=playMinion(state,snow);sell(snow);
    assert.deepEqual([witness().attack,witness().health],[first[0]+1,first[1]+1]);
    const before=[witness().attack,witness().health],s=count===3?2:1;
    state=buyCopies(state,id,count);state=playMinion(state,id);
    const air=state.players[0].board.find(c=>c.definitionId===id)!;
    assert.deepEqual([air.attack,air.health,air.golden],[6*s,6*s,count===3]);
    assert.match(air.description,new RegExp(`\\+${3*s}/\\+${3*s}`));
    state=restoreSave(state);sell(id);
    assert.deepEqual([witness().attack,witness().health],[before[0]+3*s,before[1]+3*s]);
    assert.deepEqual([state.players[0].ballerAttackBonus,state.players[0].ballerHealthBonus],[2+2*s,2+2*s]);
    state=restoreSave(state);
    state=buyCopies(state,fire);state=playMinion(state,fire);sell(fire);
    state=buyCopies(state,snow);state=playMinion(state,snow);sell(snow);
    assert.deepEqual([witness().attack,witness().health],[before[0]+3*s+2+2*s,before[1]+3*s+2+2*s]);
    assert.deepEqual([state.players[0].ballerAttackBonus,state.players[0].ballerHealthBonus],[3+2*s,3+2*s]);
    state=refreshOnly(state,id,1,4);
    assert.match(state.players[0].shop[0].description,new RegExp(`\\+${4+2*s}/\\+${4+2*s}`));
    assert.ok(restoreSave(state));
  }
});

test("v121 AI realizes Air Baller sale only through a real replacement and buffs retained bodies",()=>{
  const id=S15_AIR_BALLER_ID,witnessId="BG35_801";
  let state=eligibleRotationState(id,S15_V121_ROSTER_VERSION);
  state.players[0].heroPowerId=null;state.players[0].trinketIds=[];
  state=buyCopies(state,id);state=playMinion(state,id);
  state=buyCopies(state,witnessId);
  const human=state.players[0],ai=state.players[1],source=human.board.pop()!,replacement=human.hand.find(c=>c.kind==="minion"&&c.definitionId===witnessId)!;
  assert.ok(replacement.kind==="minion");human.hand=[];human.shop=[];
  ai.board=[source,...Array.from({length:6},(_,i)=>({...structuredClone(replacement),instanceId:`v121-retained-${i}`,attack:100,health:100,poolCopies:0,definitionId:witnessId,grantsTripleReward:false}))];
  // Use distinct golden retained entities so the deliberately controlled fixture cannot triple.
  for(const c of ai.board.slice(1)){c.golden=true;c.cardId=getMinionDefinition(witnessId).goldenCardId!;}
  ai.hand=[replacement];ai.shop=[];ai.spellShop=null;ai.additionalSpellShop=[];ai.gold=0;ai.tavernTier=4;ai.heroPowerId=null;ai.trinketIds=[];ai.health=40;ai.armor=0;
  state.round=10;state.lobbySystemsEnabled=false;state.systemEventId=null;
  state=gameReducer(state,{type:"END_TURN"});
  const after=state.players[1];
  assert.ok(!after.board.some(c=>c.instanceId===source.instanceId));
  assert.ok(after.board.some(c=>c.instanceId===replacement.instanceId));
  assert.deepEqual([after.ballerAttackBonus,after.ballerHealthBonus],[3,3]);
  const retained=after.board.filter(c=>c.instanceId.startsWith("v121-retained-"));
  assert.equal(retained.length,6);assert.ok(retained.every(c=>c.attack>=102&&c.health>=102));
});

test("v121 Fire/Snow shared state remains valid and bonus stats do not inflate Baller improvement",()=>{
  const id=S15_AIR_BALLER_ID,witnessId="BG27_002";
  let state=eligibleRotationState(id,S15_V121_ROSTER_VERSION);
  state.players[0].heroPowerId=null;state.players[0].trinketIds=[];
  state=buyCopies(state,witnessId);state=playMinion(state,witnessId);
  state=buyCopies(state,id);state=playMinion(state,id);
  state.players[0].elementalGrantAttackBonus=3;state.players[0].elementalGrantHealthBonus=1;
  const before=state.players[0].board.find(c=>c.definitionId===witnessId)!;
  const index=state.players[0].board.findIndex(c=>c.definitionId===id);
  state=gameReducer(state,{type:"SELL_MINION",boardIndex:index});
  const after=state.players[0].board.find(c=>c.definitionId===witnessId)!;
  assert.deepEqual([after.attack-before.attack,after.health-before.health],[5,3]);
  assert.deepEqual([state.players[0].ballerAttackBonus,state.players[0].ballerHealthBonus],[3,3]);
  const invalid=structuredClone(state);invalid.players[0].ballerAttackBonus=-1;
  assert.equal(normalizePersistedGameState(invalid),null);
  assert.ok(restoreSave(state));
});

function crawlerState(copies=1):GameState{
  let state=eligibleRotationState(S15_CRYPT_CRAWLER_ID,S15_V122_ROSTER_VERSION);
  state.players[0].heroPowerId=null;state.players[0].trinketIds=[];
  state=buyCopies(state,S15_CRYPT_CRAWLER_ID,copies);
  state=playMinion(state,S15_CRYPT_CRAWLER_ID);
  state.players[0].hand=state.players[0].hand.filter(c=>c.kind!=="tripleReward");
  return state;
}
function crawler(state:GameState){
  const result=state.players[0].board.find(c=>c.definitionId===S15_CRYPT_CRAWLER_ID);
  assert.ok(result);return result;
}
function crawlerProgress(state:GameState){return crawler(state).effectCounters?.[CRAWLER_DEATHS_COUNTER]??0;}
function killOwnedSkeletonWithSpell(state:GameState){
  state=spellOnly(state,"tavern-spell-stir-the-graveyard",4);
  const human=state.players[0],spell=human.spellShop!;
  assert.equal(spell.definitionId,"tavern-spell-stir-the-graveyard");
  state=gameReducer(state,{type:"BUY_TAVERN_SPELL",spellInstanceId:spell.instanceId});
  for(const key of Object.keys(state.pool))state.pool[key]=0;
  state.pool.BG28_300=1;
  state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:spell.instanceId});
  const pending=state.pendingInteraction;
  assert.ok(pending?.kind==="discover");
  assert.equal(pending.options.length,1);
  state=gameReducer(state,{type:"RESOLVE_INTERACTION",interactionId:pending.interactionId,optionInstanceId:pending.options[0].instanceId});
  state=playMinion(state,"BG28_300");
  assert.ok(state.players[0].board.every(c=>c.definitionId!=="BG28_300"));
  // Leave space for the next actual recruit death; selling tokens is not death.
  for(const token of [...state.players[0].board].filter(c=>c.definitionId==="live-skeleton-token")){
    state=gameReducer(state,{type:"SELL_MINION",boardIndex:state.players[0].board.findIndex(c=>c.instanceId===token.instanceId)});
  }
  return state;
}

test("v122 Crypt Crawler is a real three-star Undead and old pools remain unchanged",()=>{
  const id=S15_CRYPT_CRAWLER_ID,d=getMinionDefinition(id);
  assert.deepEqual([d.cardId,d.goldenCardId,d.name,d.tier,d.attack,d.health,d.tribes,d.effectSupport,d.collectible],
    ["BG37_042","BG37_042_G","地穴爬行者",3,5,6,["undead"],"complete",true]);
  const initial=eligibleRotationState(id,S15_V122_ROSTER_VERSION);
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(initial.seed,undefined,season,S15_V121_ROSTER_VERSION),now=createGame(initial.seed,undefined,season,S15_V122_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[id]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)),[]);
    assert.deepEqual(now.spellPool,old.spellPool);
    assert.deepEqual(tierSevenDefinitionsForRosterVersion(S15_V122_ROSTER_VERSION),tierSevenDefinitionsForRosterVersion(S15_V121_ROSTER_VERSION));
    assert.equal(restoreSave(now).contentVersion,S15_V122_ROSTER_VERSION);
    old.pool[id]=1;assert.equal(normalizePersistedGameState(old),null);
  }
  assert.equal(refreshOnly(structuredClone(initial),id,1,2).players[0].shop.length,0);
  assert.equal(refreshOnly(structuredClone(initial),id,1,3).players[0].shop[0]?.definitionId,id);
});

test("v122 Crawler counts 15 actual recruit deaths once, not summons or sales, and rewards normal and Golden",()=>{
  for(const copies of [1,3]){
    let state=crawlerState(copies);
    const bonus=copies===3?20:10,base=crawler(state).attack;
    state=buyCopies(state,"BG25_008");
    const held=state.players[0].hand.find(c=>c.definitionId==="BG25_008");
    assert.ok(held?.kind==="minion");
    const heldAttack=held.attack;
    for(let i=1;i<=16;i++){
      state=killOwnedSkeletonWithSpell(state);
      assert.equal(crawlerProgress(state),Math.min(i,15));
      assert.equal(state.players[0].undeadArmyAttackBonus,i>=15?bonus:0);
      if(i===7)state=restoreSave(state);
    }
    assert.equal(crawler(state).effectCounters?.missionCompleted,1);
    assert.match(crawler(state).description,/使命已完成/);
    assert.equal(crawler(state).attack,base+bonus);
    const rewarded=state.players[0].hand.find(c=>c.instanceId===held.instanceId);
    assert.ok(rewarded?.kind==="minion");assert.equal(rewarded.attack,heldAttack+bonus);
    state=buyCopies(state,"BG25_022");
    const future=state.players[0].hand.find(c=>c.definitionId==="BG25_022");
    assert.ok(future?.kind==="minion");
    assert.equal(future.attack,getMinionDefinition("BG25_022").attack+bonus);
    assert.ok(restoreSave(state));
  }
});

test("v122 Crawler combat records real friendly deaths, carries partial progress through a later death, and pays the final death once",()=>{
  let state=crawlerState();
  state=buyCopies(state,"BG35_801");state=playMinion(state,"BG35_801",0);
  state=buyCopies(state,"BG25_008");
  const human=state.players[0],source=crawler(state);
  source.effectCounters={[CRAWLER_DEATHS_COUNTER]:13};source.attack=0;source.health=1;
  human.board[0].attack=0;human.board[0].health=1;human.board[0].taunt=true;
  const neutral=human.board[0];
  state.players[1].board=[{...structuredClone(neutral),instanceId:"crawler-wall",poolCopies:0}];
  prepareTravelFight(state,10,100);
  state=restoreSave(gameReducer(state,{type:"END_TURN"}));
  assert.ok(state.lastBattle?.events.some(e=>e.type==="death"&&e.actorInstanceId===neutral.instanceId));
  assert.ok(state.lastBattle?.events.some(e=>e.type==="death"&&e.actorInstanceId===source.instanceId));
  assert.equal(crawlerProgress(state),14);assert.equal(state.players[0].undeadArmyAttackBonus,0);
  state=gameReducer(state,{type:"CONTINUE"});
  crawler(state).attack=100;crawler(state).health=100;
  state.players[0].board[0].attack=1;state.players[0].board[0].health=1;state.players[0].board[0].taunt=true;
  prepareTravelFight(state,10,100);
  state=restoreSave(gameReducer(state,{type:"END_TURN"}));
  assert.equal(crawlerProgress(state),15);assert.equal(crawler(state).effectCounters?.missionCompleted,1);
  assert.equal(state.players[0].undeadArmyAttackBonus,10);
  assert.ok(state.lastBattle?.events.some(e=>e.type==="buff"&&e.actorInstanceId===source.instanceId&&e.attackDelta===10));
  assert.equal(crawler(state).attack,110);
  state=gameReducer(state,{type:"CONTINUE"});prepareTravelFight(state,10,100);
  state=restoreSave(gameReducer(state,{type:"END_TURN"}));
  assert.equal(state.players[0].undeadArmyAttackBonus,10);
});

test("v122 natural Triple has a fresh mission; invalid counters and counters on other cards are rejected",()=>{
  let state=crawlerState();
  crawler(state).effectCounters={[CRAWLER_DEATHS_COUNTER]:13};
  state=buyCopies(state,S15_CRYPT_CRAWLER_ID,2);
  const golden=state.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===S15_CRYPT_CRAWLER_ID);
  assert.ok(golden?.kind==="minion"&&golden.golden);
  assert.equal(golden.effectCounters?.[CRAWLER_DEATHS_COUNTER]??0,0);
  assert.equal(golden.effectCounters?.missionCompleted??0,0);
  state=playMinion(state,S15_CRYPT_CRAWLER_ID);
  const invalidCounters: Record<string,number>[] = [{[CRAWLER_DEATHS_COUNTER]:-1},{[CRAWLER_DEATHS_COUNTER]:16},{[CRAWLER_DEATHS_COUNTER]:1.5},{[CRAWLER_DEATHS_COUNTER]:15},{missionCompleted:1}];
  for(const counters of invalidCounters){
    const invalid=structuredClone(state);crawler(invalid).effectCounters=counters;
    assert.equal(normalizePersistedGameState(invalid),null);
  }
  const invalid=structuredClone(state);const reward=invalid.players[0].hand[0];
  assert.ok(reward);Object.assign(reward,{effectCounters:{[CRAWLER_DEATHS_COUNTER]:1}});
  assert.equal(normalizePersistedGameState(invalid),null);
});

test("v122 actual AI can purchase and play Crawler and protects its incomplete mission with late positioning",()=>{
  let state=eligibleRotationState(S15_CRYPT_CRAWLER_ID,S15_V122_ROSTER_VERSION);
  state=refreshOnly(state,S15_CRYPT_CRAWLER_ID,1,3);
  const human=state.players[0],ai=state.players[1],offer=human.shop[0];human.shop=[];
  ai.board=[];ai.shop=[offer];ai.hand=[];ai.gold=3;ai.tavernTier=3;ai.heroPowerId=null;ai.trinketIds=[];
  ai.spellShop=null;ai.additionalSpellShop=[];ai.health=40;ai.armor=0;ai.freeRefreshes=0;state.round=8;
  state.lobbySystemsEnabled=false;state.systemEventId=null;
  const result=gameReducer(state,{type:"END_TURN"});
  assert.ok(result.players[1].board.some(c=>c.instanceId===offer.instanceId&&c.definitionId===S15_CRYPT_CRAWLER_ID));
  const owned=result.players[1],source=owned.board.find(c=>c.instanceId===offer.instanceId)!;
  const ally={...structuredClone(human.board[0]??source),definitionId:"BG35_801",cardId:"BG35_801",
    instanceId:"crawler-order-ally",poolCopies:0,attack:25,health:25,taunt:false,reborn:false,divineShield:false};
  owned.board=[source,ally];
  assert.deepEqual(planAiBoardOrder(owned),[ally.instanceId,source.instanceId]);
  assert.deepEqual(owned.board.map(c=>c.instanceId),[source.instanceId,ally.instanceId]);
});

test("v122 two unfinished Crawlers advance independently, and a ghost only resolves the temporary battlefield reward",()=>{
  let state=crawlerState();
  state=buyCopies(state,S15_CRYPT_CRAWLER_ID);state=playMinion(state,S15_CRYPT_CRAWLER_ID);
  const sources=state.players[0].board.filter(c=>c.definitionId===S15_CRYPT_CRAWLER_ID);
  assert.equal(sources.length,2);
  for(const c of sources)c.effectCounters={[CRAWLER_DEATHS_COUNTER]:14};
  state=killOwnedSkeletonWithSpell(state);
  assert.equal(state.players[0].undeadArmyAttackBonus,20);
  for(const c of state.players[0].board.filter(c=>c.definitionId===S15_CRYPT_CRAWLER_ID)){
    assert.equal(c.effectCounters?.missionCompleted,1);
    assert.equal(c.attack,25);
  }
  // A separate real ghost fight: a living combat copy can finish locally,
  // but the eliminated owner and its original stored board remain unchanged.
  state=crawlerState();state=buyCopies(state,"BG35_801");state=playMinion(state,"BG35_801");
  const ghost=state.players[3],original=crawler(state),filler=state.players[0].board.find(c=>c.definitionId==="BG35_801")!;
  ghost.board=[
    {...structuredClone(filler),instanceId:"crawler-ghost-filler",attack:1,health:1,taunt:true,poolCopies:0},
    {...structuredClone(original),instanceId:"crawler-ghost-source",attack:100,health:100,poolCopies:0,effectCounters:{[CRAWLER_DEATHS_COUNTER]:14}},
  ];
  ghost.alive=false;ghost.health=0;ghost.eliminatedRound=7;ghost.hand=[];ghost.ghostHand=[];
  for(const p of state.players.slice(0,3)){
    p.alive=true;p.health=40;p.armor=0;p.heroPowerId=null;p.trinketIds=[];p.gold=0;
    p.shop=[];p.hand=[];p.spellShop=null;p.additionalSpellShop=[];
    p.board=[{...structuredClone(filler),instanceId:"crawler-fighter-"+p.id,attack:10,health:200,taunt:false,poolCopies:0}];
  }
  for(const p of state.players.slice(4)){p.alive=false;p.health=0;p.board=[];p.hand=[];p.shop=[];p.gold=0;}
  state.lobbySystemsEnabled=false;state.systemEventId=null;state.round=8;
  const before=JSON.stringify(ghost.board),beforeBonus=ghost.undeadArmyAttackBonus;
  const result=gameReducer(state,{type:"END_TURN"});
  const battle=result.lastRoundBattles.find(b=>b.isGhost&&b.playerBId===ghost.id);assert.ok(battle);
  assert.ok(battle.events.some(e=>e.type==="buff"&&e.actorInstanceId==="crawler-ghost-source"&&e.attackDelta===10));
  assert.equal(JSON.stringify(result.players[3].board),before);
  assert.equal(result.players[3].undeadArmyAttackBonus,beforeBonus);
});

function imperialState(copies=1):GameState{
  let state=eligibleRotationState(S15_IMPERIAL_ID,S15_V123_ROSTER_VERSION);
  state.players[0].heroPowerId=null;state.players[0].trinketIds=[];
  state=buyCopies(state,S15_IMPERIAL_ID,copies);state=playMinion(state,S15_IMPERIAL_ID);
  state=buyCopies(state,"BG35_801");state=playMinion(state,"BG35_801");
  state.players[1].board=[state.players[0].board.pop()!];
  state.players[0].hand=state.players[0].hand.filter(c=>c.kind!=="tripleReward");
  return state;
}
function imperial(state:GameState){
  const card=state.players[0].board.find(c=>c.definitionId===S15_IMPERIAL_ID);
  assert.ok(card);return card;
}
function imperialProgress(state:GameState){return imperial(state).effectCounters?.[IMPERIAL_ATTACKS_COUNTER]??0;}

test("v123 Imp-erial active print, normal/golden keywords and v122 unchanged pools",()=>{
  const id=S15_IMPERIAL_ID,d=getMinionDefinition(id);
  assert.deepEqual([d.cardId,d.goldenCardId,d.name,d.tier,d.attack,d.health,d.tribes,d.taunt,d.resilient,d.effectSupport,d.collectible],
    ["BG37_008","BG37_008_G","小鬼大帝",3,3,5,["demon"],true,true,"complete",true]);
  const initial=eligibleRotationState(id,S15_V123_ROSTER_VERSION);
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(initial.seed,undefined,season,S15_V122_ROSTER_VERSION),now=createGame(initial.seed,undefined,season,S15_V123_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[id]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)),[]);
    assert.deepEqual(now.spellPool,old.spellPool);
    assert.deepEqual(tierSevenDefinitionsForRosterVersion(S15_V123_ROSTER_VERSION),tierSevenDefinitionsForRosterVersion(S15_V122_ROSTER_VERSION));
    assert.equal(restoreSave(now).contentVersion,S15_V123_ROSTER_VERSION);
    old.pool[id]=1;assert.equal(normalizePersistedGameState(old),null);
  }
  assert.equal(refreshOnly(structuredClone(initial),id,1,2).players[0].shop.length,0);
  assert.equal(refreshOnly(structuredClone(initial),id,1,3).players[0].shop[0]?.definitionId,id);
  const golden=imperial(imperialState(3));
  assert.deepEqual([golden.golden,golden.attack,golden.health,golden.taunt,golden.resilient],[true,6,10,true,true]);
});

test("v123 Imp-erial direct attacks persist across lethal combats; fifth pays generated Golden reward once",()=>{
  for(const copies of [1,3]){
    let state=imperialState(copies);
    const sourceId=imperial(state).instanceId;
    imperial(state).effectCounters={[IMPERIAL_ATTACKS_COUNTER]:2};
    for(let i=3;i<=6;i++){
      const card=imperial(state);card.attack=0;card.health=1;card.divineShield=false;
      prepareTravelFight(state,10,100);
      state=restoreSave(gameReducer(state,{type:"END_TURN"}));
      assert.equal(state.lastBattle?.events.filter(e=>e.type==="attack"&&e.targetInstanceId===sourceId).length,1);
      assert.ok(state.lastBattle?.events.some(e=>e.type==="death"&&e.actorInstanceId===sourceId));
      assert.equal(imperialProgress(state),Math.min(i,5));
      assert.equal(imperial(state).effectCounters?.missionCompleted??0,i>=5?1:0);
      assert.match(imperial(state).description,i>=5?/使命已完成/:new RegExp(`还剩${5-i}次`));
      const gains=state.lastBattle?.events.filter(e=>e.type==="cardGain"&&e.actorInstanceId===sourceId)??[];
      assert.equal(gains.length,i===5?(copies===3?2:1):0);
      if(i===5){
        const rewards=state.players[0].hand;
        assert.equal(rewards.length,copies===3?2:1);
        for(const reward of rewards){
          assert.ok(reward.kind==="minion"&&reward.golden&&reward.poolCopies===0&&!reward.grantsTripleReward);
          const def=getMinionDefinition(reward.definitionId);
          assert.ok(def.tribes?.includes("demon")||def.tribes?.includes("all")||def.tribe==="demon");
          assert.ok(def.tier<=6&&def.collectible!==false);
        }
        assert.ok(gains.every(e=>e.cardGainResult==="added"&&e.minion?.golden));
      }
      if(i<6)state=gameReducer(state,{type:"CONTINUE"});
    }
  }
});

test("v123 Imp-erial counts shielded direct attack, not adjacent Cleave or retaliation",()=>{
  let state=imperialState();let source=imperial(state);
  source.attack=0;source.health=1;source.divineShield=true;source.effectCounters={[IMPERIAL_ATTACKS_COUNTER]:3};
  prepareTravelFight(state,10,100);
  state=restoreSave(gameReducer(state,{type:"END_TURN"}));
  assert.equal(state.lastBattle?.events.filter(e=>e.type==="attack"&&e.targetInstanceId===source.instanceId).length,2);
  assert.equal(imperialProgress(state),5);assert.equal(state.players[0].hand.length,1);
  state=imperialState();source=imperial(state);source.attack=0;source.health=1;source.taunt=false;
  source.effectCounters={[IMPERIAL_ATTACKS_COUNTER]:4};
  const enemy=state.players[1].board[0];
  state.players[0].board.unshift({...structuredClone(enemy),instanceId:"imperial-cleave-neighbor",poolCopies:0,attack:0,health:1,taunt:true});
  enemy.cleave=true;
  prepareTravelFight(state,10,100);
  state=restoreSave(gameReducer(state,{type:"END_TURN"}));
  assert.ok(state.lastBattle?.events.some(e=>e.type==="attack"&&e.targetInstanceId==="imperial-cleave-neighbor"));
  assert.ok(state.lastBattle?.events.some(e=>e.type==="death"&&e.actorInstanceId===source.instanceId));
  assert.equal(imperialProgress(state),4);assert.equal(state.players[0].hand.length,0);
  state=imperialState();source=imperial(state);source.attack=100;source.health=1;source.taunt=false;
  // Two-to-one starts the human side. The source dies of retaliation.
  state.players[0].board.push({...structuredClone(state.players[1].board[0]),instanceId:"imperial-retaliation-neighbor",poolCopies:0,attack:0,health:1,taunt:false});
  prepareTravelFight(state,10,1);
  state=restoreSave(gameReducer(state,{type:"END_TURN"}));
  assert.ok(state.lastBattle?.events.some(e=>e.type==="attack"&&e.actorInstanceId===source.instanceId));
  assert.ok(state.lastBattle?.events.some(e=>e.type==="death"&&e.actorInstanceId===source.instanceId));
  assert.equal(imperialProgress(state),0);assert.equal(state.players[0].hand.length,0);
});

test("v123 Imp-erial full hand still completes one-time mission; natural Triple resets and save rejects invalid progress",()=>{
  let state=imperialState(3);const source=imperial(state);
  source.attack=0;source.health=1;source.effectCounters={[IMPERIAL_ATTACKS_COUNTER]:4};
  const filler=state.players[1].board[0];
  state.players[0].hand=Array.from({length:10},(_,i)=>({...structuredClone(filler),instanceId:`imperial-full-${i}`,poolCopies:0}));
  prepareTravelFight(state,10,100);
  state=restoreSave(gameReducer(state,{type:"END_TURN"}));
  assert.equal(imperialProgress(state),5);assert.equal(state.players[0].hand.length,10);
  assert.equal(state.lastBattle?.events.filter(e=>e.type==="cardGain"&&e.cardGainResult==="handFull"&&e.actorInstanceId===source.instanceId).length,2);
  state=imperialState();imperial(state).effectCounters={[IMPERIAL_ATTACKS_COUNTER]:4};
  state=buyCopies(state,S15_IMPERIAL_ID,2);state=playMinion(state,S15_IMPERIAL_ID);
  assert.ok(imperial(state).golden);
  assert.equal(imperialProgress(state),0);
  const invalidCounters: Record<string,number>[] = [{[IMPERIAL_ATTACKS_COUNTER]:-1},{[IMPERIAL_ATTACKS_COUNTER]:6},{[IMPERIAL_ATTACKS_COUNTER]:1.5},{[IMPERIAL_ATTACKS_COUNTER]:5},{missionCompleted:1}];
  for(const counters of invalidCounters){
    const invalid=structuredClone(state);imperial(invalid).effectCounters=counters;
    assert.equal(normalizePersistedGameState(invalid),null);
  }
  const invalid=structuredClone(state);Object.assign(invalid.players[1].board[0],{effectCounters:{[IMPERIAL_ATTACKS_COUNTER]:1}});
  assert.equal(normalizePersistedGameState(invalid),null);
});

test("v123 Imp-erial Windfury strikes count separately and reward once",()=>{
  let state=imperialState();const source=imperial(state);
  source.attack=0;source.health=100;source.divineShield=true;source.effectCounters={[IMPERIAL_ATTACKS_COUNTER]:3};
  state.players[1].board[0].windfury=true;
  // A real two-strike attack; no separate damage/retaliation count.
  prepareTravelFight(state,100,100);
  state=restoreSave(gameReducer(state,{type:"END_TURN"}));
  const strikes=state.lastBattle?.events.filter(e=>e.type==="attack"&&e.targetInstanceId===source.instanceId)??[];
  assert.equal(strikes.length,3);
  assert.ok(strikes.some(e=>e.message.includes("风怒")));
  assert.equal(imperialProgress(state),5);
  assert.equal(state.lastBattle?.events.filter(e=>e.type==="cardGain"&&e.actorInstanceId===source.instanceId&&e.cardGainResult==="added").length,1);
});

test("v123 Imp-erial ghost cannot gain cards or persist mission progress, AI can recruit and redeem",()=>{
  let state=imperialState();
  const ghost=state.players[3],original=imperial(state),filler=state.players[1].board[0];
  ghost.board=[{...structuredClone(original),instanceId:"imperial-ghost-source",attack:0,health:1,poolCopies:0,effectCounters:{[IMPERIAL_ATTACKS_COUNTER]:4}}];
  ghost.alive=false;ghost.health=0;ghost.eliminatedRound=7;ghost.hand=[];ghost.ghostHand=[];
  for(const p of state.players.slice(0,3)){
    p.alive=true;p.health=40;p.armor=0;p.heroPowerId=null;p.trinketIds=[];p.gold=0;p.shop=[];p.hand=[];p.spellShop=null;p.additionalSpellShop=[];
    p.board=[{...structuredClone(filler),instanceId:"imperial-fighter-"+p.id,attack:10,health:100,taunt:false,poolCopies:0}];
  }
  for(const p of state.players.slice(4)){p.alive=false;p.health=0;p.board=[];p.hand=[];p.shop=[];p.gold=0;}
  state.lobbySystemsEnabled=false;state.systemEventId=null;state.round=8;
  const before=JSON.stringify(ghost.board);
  const result=gameReducer(state,{type:"END_TURN"});
  const battle=result.lastRoundBattles.find(b=>b.isGhost&&b.playerBId===ghost.id);assert.ok(battle);
  assert.ok(battle.events.some(e=>e.type==="attack"&&e.targetInstanceId==="imperial-ghost-source"));
  assert.ok(!battle.events.some(e=>e.type==="cardGain"&&e.actorInstanceId==="imperial-ghost-source"));
  assert.equal(JSON.stringify(result.players[3].board),before);assert.equal(result.players[3].hand.length,0);

  state=imperialState();state=refreshOnly(state,S15_IMPERIAL_ID,1,3);
  const human=state.players[0],ai=state.players[1],offer=human.shop[0];human.shop=[];
  ai.board=[];ai.shop=[offer];ai.hand=[];ai.gold=3;ai.tavernTier=3;ai.heroPowerId=null;ai.trinketIds=[];
  ai.spellShop=null;ai.additionalSpellShop=[];ai.health=40;ai.armor=0;ai.freeRefreshes=0;state.round=8;
  human.board[0].attack=100;human.board[0].health=100;
  // Force an observed direct attack against a genuinely fresh offer.
  human.board.push({...structuredClone(filler),instanceId:"imperial-ai-ally",poolCopies:0,attack:1,health:1,taunt:false});
  for(const p of state.players.slice(2)){p.alive=false;p.health=0;p.board=[];p.hand=[];p.shop=[];p.gold=0;}
  state.lobbySystemsEnabled=false;state.systemEventId=null;
  const final=gameReducer(state,{type:"END_TURN"});
  const bought=final.players[1].board.find(c=>c.instanceId===offer.instanceId);assert.ok(bought);
  assert.equal(bought.effectCounters?.[IMPERIAL_ATTACKS_COUNTER],1);
  // Separate already-owned partial-progress fixture, not a progressed shop.
  state=structuredClone(state);
  state.players[1].board=[{...structuredClone(bought),effectCounters:{[IMPERIAL_ATTACKS_COUNTER]:4}}];
  state.players[1].shop=[];state.players[1].gold=0;
  const paid=gameReducer(state,{type:"END_TURN"});
  const retained=paid.players[1].board.find(c=>c.instanceId===offer.instanceId);assert.ok(retained);
  assert.equal(retained.effectCounters?.missionCompleted,1);
  assert.ok(paid.players[1].hand.some(c=>c.kind==="minion"&&c.golden&&c.poolCopies===0));
});

function witchState(copies=1):GameState{
  let state=eligibleRotationState(S15_THORN_WITCH_ID,S15_V124_ROSTER_VERSION);
  state.players[0].heroPowerId=null;state.players[0].trinketIds=[];
  state=buyCopies(state,S15_THORN_WITCH_ID,copies);state=playMinion(state,S15_THORN_WITCH_ID);
  state.players[0].hand=state.players[0].hand.filter(c=>c.kind!=="tripleReward");
  return state;
}
function thornWitch(state:GameState){
  const card=state.players[0].board.find(c=>c.definitionId===S15_THORN_WITCH_ID);assert.ok(card);return card;
}
function witchProgress(state:GameState){return thornWitch(state).effectCounters?.[THORN_WITCH_SPELLS_COUNTER]??0;}
function buyAndCastWitchArrow(state:GameState,target:string):GameState{
  state=spellOnly(state,"tavern-spell-pointy-arrow",4);
  const offer=state.players[0].spellShop;assert.ok(offer);
  state=gameReducer(state,{type:"BUY_TAVERN_SPELL",spellInstanceId:offer.instanceId});
  return gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:offer.instanceId,targetInstanceId:target});
}

test("v124 Thorn-witch active three-star Quilboar with fixed 37.2.2 print and old pools",()=>{
  const id=S15_THORN_WITCH_ID,d=getMinionDefinition(id);
  assert.deepEqual([d.cardId,d.goldenCardId,d.name,d.tier,d.attack,d.health,d.tribes,d.effectSupport,d.collectible],
    ["BG37_037","BG37_037_G","顽强的棘刺女巫",3,5,6,["quilboar"],"complete",true]);
  const initial=eligibleRotationState(id,S15_V124_ROSTER_VERSION);
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(initial.seed,undefined,season,S15_V123_ROSTER_VERSION),now=createGame(initial.seed,undefined,season,S15_V124_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[id]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)),[]);
    assert.deepEqual(now.spellPool,old.spellPool);
    assert.deepEqual(tierSevenDefinitionsForRosterVersion(S15_V124_ROSTER_VERSION),tierSevenDefinitionsForRosterVersion(S15_V123_ROSTER_VERSION));
    assert.equal(restoreSave(now).contentVersion,S15_V124_ROSTER_VERSION);
    old.pool[id]=1;assert.equal(normalizePersistedGameState(old),null);
  }
  assert.equal(refreshOnly(structuredClone(initial),id,1,2).players[0].shop.length,0);
  assert.equal(refreshOnly(structuredClone(initial),id,1,3).players[0].shop[0]?.definitionId,id);
  assert.deepEqual([thornWitch(witchState(3)).attack,thornWitch(witchState(3)).health],[10,12]);
});

test("v124 Thorn-witch actual targeted spell and generated gem pulses count once, eighth uses prior stats, reward persists",()=>{
  for(const copies of [1,3]){
    let state=witchState(copies);
    state=buyCopies(state,"BG20_100");state=playMinion(state,"BG20_100");
    const ally=state.players[0].board.find(c=>c.definitionId==="BG20_100");assert.ok(ally);
    const id=thornWitch(state).instanceId;
    const a=state.players[0].bloodGemAttack,h=state.players[0].bloodGemHealth,bonus=copies===3?4:2;
    state=buyAndCastWitchArrow(state,ally.instanceId);assert.equal(witchProgress(state),0);
    state=buyAndCastWitchArrow(state,id);assert.equal(witchProgress(state),1);
    for(let i=2;i<=9;i++){
      if(!state.players[0].hand.some(c=>c.kind==="bloodGem")){
        const index=state.players[0].board.findIndex(c=>c.definitionId==="BG20_100");assert.ok(index>=0);
        state=gameReducer(state,{type:"SELL_MINION",boardIndex:index});
        state=buyCopies(state,"BG20_100");state=playMinion(state,"BG20_100");
      }
      const gem=state.players[0].hand.find(c=>c.kind==="bloodGem");assert.ok(gem);
      const before=thornWitch(state),priorA=state.players[0].bloodGemAttack,priorH=state.players[0].bloodGemHealth;
      const transition=gameTransition(state,{type:"CAST_BLOOD_GEM",cardInstanceId:gem.instanceId,targetInstanceId:id});
      state=restoreSave(transition.state);
      assert.equal(witchProgress(state),Math.min(i,8));
      assert.deepEqual([thornWitch(state).attack-before.attack,thornWitch(state).health-before.health],[priorA,priorH]);
      assert.deepEqual([transition.trace.recruitBloodGemPulses[0].attackDelta,transition.trace.recruitBloodGemPulses[0].healthDelta],[priorA,priorH]);
      assert.deepEqual([state.players[0].bloodGemAttack,state.players[0].bloodGemHealth],i>=8?[a+bonus,h+bonus]:[a,h]);
      assert.match(thornWitch(state).description,i>=8?/使命已完成/:new RegExp(`还剩${8-i}个`));
    }
    state=gameReducer(state,{type:"SELL_MINION",boardIndex:state.players[0].board.findIndex(c=>c.instanceId===id)});
    assert.deepEqual([state.players[0].bloodGemAttack,state.players[0].bloodGemHealth],[a+bonus,h+bonus]);
  }
});

test("v124 Thorn-witch two actual combat rally Gem pulses write back once and the next Gem is improved",()=>{
  for(const copies of [1,3]){
    let state=witchState(copies);
    state=buyCopies(state,"s15-BG20_104");state=playMinion(state,"s15-BG20_104",0);
    state=buyCopies(state,"BG35_801");state=playMinion(state,"BG35_801");
    state.players[1].board=[state.players[0].board.pop()!];
    const bonker=state.players[0].board[0],witch=thornWitch(state);
    assert.equal(bonker.definitionId,"s15-BG20_104");
    bonker.attack=100;bonker.health=100;witch.attack=1;witch.health=30;
    witch.effectCounters={[THORN_WITCH_SPELLS_COUNTER]:7};
    const a=state.players[0].bloodGemAttack,h=state.players[0].bloodGemHealth,bonus=copies===3?4:2;
    prepareTravelFight(state,1,150);
    state=restoreSave(gameReducer(state,{type:"END_TURN"}));
    const events=state.lastBattle?.events??[];
    assert.equal(witchProgress(state),8);
    assert.deepEqual([state.players[0].bloodGemAttack,state.players[0].bloodGemHealth],[a+bonus,h+bonus]);
    const pulses=events.filter(e=>e.type==="buff"&&e.actorInstanceId===bonker.instanceId&&e.targetInstanceId===witch.instanceId&&e.message.includes("鲜血宝石"));
    assert.equal(pulses.length,2);
    assert.deepEqual(pulses.map(e=>[e.attackDelta,e.healthDelta]),[[a,h],[a+bonus,h+bonus]]);
    assert.equal(events.filter(e=>e.actorInstanceId===witch.instanceId&&e.permanentEffectImprovement&&e.message.includes("鲜血宝石永久")).length,1);
  }
});

test("v124 Thorn-witch natural Triple resets progress and impossible counters are rejected",()=>{
  let state=witchState();thornWitch(state).effectCounters={[THORN_WITCH_SPELLS_COUNTER]:7};
  state=buyCopies(state,S15_THORN_WITCH_ID,2);state=playMinion(state,S15_THORN_WITCH_ID);
  assert.ok(thornWitch(state).golden);assert.equal(witchProgress(state),0);
  const invalids:Record<string,number>[]=[{[THORN_WITCH_SPELLS_COUNTER]:-1},{[THORN_WITCH_SPELLS_COUNTER]:9},{[THORN_WITCH_SPELLS_COUNTER]:1.5},{[THORN_WITCH_SPELLS_COUNTER]:8},{missionCompleted:1}];
  for(const counters of invalids){
    const invalid=structuredClone(state);thornWitch(invalid).effectCounters=counters;
    assert.equal(normalizePersistedGameState(invalid),null);
  }
  const invalid=structuredClone(state);const reward=invalid.players[0].hand[0];assert.ok(reward);
  Object.assign(reward,{effectCounters:{[THORN_WITCH_SPELLS_COUNTER]:1}});
  assert.equal(normalizePersistedGameState(invalid),null);
});

test("v124 Thorn-witch ghost does not persist progress or Gem reward",()=>{
  let state=witchState();state=buyCopies(state,"s15-BG20_104");state=playMinion(state,"s15-BG20_104",0);
  const witch=thornWitch(state),bonker=state.players[0].board[0],ghost=state.players[3];
  ghost.board=[{...structuredClone(bonker),instanceId:"witch-ghost-bonker",poolCopies:0,attack:10,health:100},
    {...structuredClone(witch),instanceId:"witch-ghost-source",poolCopies:0,attack:1,health:30,effectCounters:{[THORN_WITCH_SPELLS_COUNTER]:7}}];
  ghost.alive=false;ghost.health=0;ghost.eliminatedRound=7;ghost.hand=[];ghost.ghostHand=[];
  for(const p of state.players.slice(0,3)){
    p.alive=true;p.health=40;p.armor=0;p.heroPowerId=null;p.trinketIds=[];p.gold=0;
    p.shop=[];p.hand=[];p.spellShop=null;p.additionalSpellShop=[];
    p.board=[{...structuredClone(bonker),definitionId:"BG35_801",cardId:"BG35_801",instanceId:"witch-fighter-"+p.id,attack:10,health:100,taunt:false,windfury:false,poolCopies:0}];
  }
  for(const p of state.players.slice(4)){p.alive=false;p.health=0;p.board=[];p.hand=[];p.shop=[];p.gold=0;}
  state.lobbySystemsEnabled=false;state.systemEventId=null;state.round=8;
  const before=JSON.stringify(ghost.board),stats=[ghost.bloodGemAttack,ghost.bloodGemHealth];
  const result=gameReducer(state,{type:"END_TURN"});
  const battle=result.lastRoundBattles.find(b=>b.isGhost&&b.playerBId===ghost.id);assert.ok(battle);
  assert.ok(battle.events.some(e=>e.type==="buff"&&e.targetInstanceId==="witch-ghost-source"&&e.message.includes("鲜血宝石")));
  assert.equal(JSON.stringify(result.players[3].board),before);
  assert.deepEqual([result.players[3].bloodGemAttack,result.players[3].bloodGemHealth],stats);
});

test("v124 Thorn-witch actual AI buys and finishes a known available two-Gem mission without extra gold",()=>{
  let state=witchState();
  state=refreshOnly(state,S15_THORN_WITCH_ID,1,3);
  const human=state.players[0],ai=state.players[1],offer=human.shop[0];human.shop=[];
  ai.board=[];ai.shop=[offer];ai.hand=[];ai.gold=3;ai.tavernTier=3;ai.heroPowerId=null;ai.trinketIds=[];
  ai.spellShop=null;ai.additionalSpellShop=[];ai.health=40;ai.armor=0;ai.freeRefreshes=0;state.round=8;
  state.lobbySystemsEnabled=false;state.systemEventId=null;
  const bought=gameReducer(state,{type:"END_TURN"});
  assert.ok(bought.players[1].board.some(c=>c.instanceId===offer.instanceId));
  state=witchState();state=buyCopies(state,"BG20_100");state=playMinion(state,"BG20_100");
  const p=state.players[1],witch=thornWitch(state),ally=state.players[0].board.find(c=>c.definitionId==="BG20_100")!;
  p.board=[{...structuredClone(witch),instanceId:"witch-ai-source",poolCopies:0,effectCounters:{[THORN_WITCH_SPELLS_COUNTER]:6}},
    {...structuredClone(ally),instanceId:"witch-ai-big",poolCopies:0,attack:100,health:100}];
  p.gold=0;p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.heroPowerId=null;p.trinketIds=[];p.health=40;p.armor=0;
  p.hand=Array.from({length:2},(_,i)=>({kind:"bloodGem",instanceId:"witch-ai-gem-"+i,definitionId:"blood-gem",cardId:"BG20_GEM",name:"鲜血宝石",description:"使一个友方随从获得+1/+1。",spellFamily:"bloodGem"}));
  const a=p.bloodGemAttack,h=p.bloodGemHealth;
  state.lobbySystemsEnabled=false;state.systemEventId=null;state.round=8;
  const result=gameReducer(state,{type:"END_TURN"});
  const completed=result.players[1].board.find(c=>c.instanceId==="witch-ai-source");assert.ok(completed);
  assert.equal(completed.effectCounters?.missionCompleted,1);
  assert.deepEqual([result.players[1].bloodGemAttack,result.players[1].bloodGemHealth],[a+2,h+2]);
  assert.equal(result.players[1].hand.filter(c=>c.kind==="bloodGem").length,0);
});

// v125 Bot Launcher: real friendly shield-loss pulses, never enemy or merely
// having a shield. Recruitment damage and combat share the same mission.
function launcherState(copies=1):GameState{
  let state=eligibleRotationState(S15_BOT_LAUNCHER_ID,S15_V125_ROSTER_VERSION);
  state.players[0].heroPowerId=null;state.players[0].trinketIds=[];
  state=buyCopies(state,S15_BOT_LAUNCHER_ID,copies);state=playMinion(state,S15_BOT_LAUNCHER_ID);
  state=buyCopies(state,"BG35_801");state=playMinion(state,"BG35_801");
  state.players[1].board=[state.players[0].board.pop()!];
  state.players[0].hand=state.players[0].hand.filter(c=>c.kind!=="tripleReward");
  return state;
}
function launcher(state:GameState){
  const card=state.players[0].board.find(c=>c.definitionId===S15_BOT_LAUNCHER_ID);assert.ok(card);return card;
}
function launcherProgress(state:GameState){return launcher(state).effectCounters?.[BOT_LAUNCHER_SHIELD_LOSSES_COUNTER]??0;}

test("v125 Bot Launcher activates exact normal/golden print with old pools unchanged",()=>{
  const id=S15_BOT_LAUNCHER_ID,d=getMinionDefinition(id);
  assert.deepEqual([d.cardId,d.goldenCardId,d.name,d.tier,d.attack,d.health,d.tribes,d.divineShield,d.effectSupport,d.collectible],
    ["BG37_180","BG37_180_G","机器人发射机",3,3,1,["mech"],true,"complete",true]);
  const initial=eligibleRotationState(id,S15_V125_ROSTER_VERSION);
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(initial.seed,undefined,season,S15_V124_ROSTER_VERSION);
    const now=createGame(initial.seed,undefined,season,S15_V125_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[id]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)),[]);
    assert.deepEqual(now.spellPool,old.spellPool);
    assert.deepEqual(tierSevenDefinitionsForRosterVersion(S15_V125_ROSTER_VERSION),tierSevenDefinitionsForRosterVersion(S15_V124_ROSTER_VERSION));
    assert.equal(restoreSave(now).contentVersion,S15_V125_ROSTER_VERSION);
    old.pool[id]=1;assert.equal(normalizePersistedGameState(old),null);
  }
  assert.equal(refreshOnly(structuredClone(initial),id,1,2).players[0].shop.length,0);
  assert.equal(refreshOnly(structuredClone(initial),id,1,3).players[0].shop[0]?.definitionId,id);
  const golden=launcher(launcherState(3));assert.deepEqual([golden.golden,golden.attack,golden.health,golden.divineShield],[true,6,2,true]);
});

test("v125 Bot Launcher tracks own real shield each combat, fifth gives normal Magnetic Mechs once",()=>{
  for(const copies of [1,3]){
    let state=launcherState(copies);const id=launcher(state).instanceId;
    launcher(state).effectCounters={[BOT_LAUNCHER_SHIELD_LOSSES_COUNTER]:2};
    for(let expected=3;expected<=6;expected++){
      const card=launcher(state);card.attack=0;card.health=1;card.divineShield=true;
      prepareTravelFight(state,10,100);
      state=restoreSave(gameReducer(state,{type:"END_TURN"}));
      assert.equal(launcherProgress(state),Math.min(expected,5));
      const events=state.lastBattle?.events??[];
      assert.equal(events.filter(e=>e.type==="shieldBroken"&&e.targetInstanceId===id).length,1);
      const gains=events.filter(e=>e.type==="cardGain"&&e.actorInstanceId===id);
      assert.equal(gains.length,expected===5?(copies===3?4:2):0);
      if(expected===5){
        for(const event of gains){
          assert.equal(event.cardGainResult,"added");assert.ok(event.minion);
          const m=event.minion!;
          assert.ok(!m.golden&&m.poolCopies===0&&!m.grantsTripleReward);
          const def=getMinionDefinition(m.definitionId);
          assert.ok(def.magnetic&&def.collectible!==false&&def.tier<=6);
          assert.ok(def.tribes?.includes("mech")||def.tribe==="mech"||def.tribe==="all");
        }
        assert.match(launcher(state).description,/使命已完成/);
      }
      if(expected<6)state=gameReducer(state,{type:"CONTINUE"});
    }
  }
});

test("v125 Bot Launcher counts friendly shield once, not opposing shield break, and respects full-hand burn",()=>{
  let state=launcherState();
  let card=launcher(state);card.divineShield=false;card.attack=100;card.health=100;
  prepareTravelFight(state,10,1);
  state.players[1].board[0].divineShield=true;
  state=restoreSave(gameReducer(state,{type:"END_TURN"}));
  assert.ok(state.lastBattle?.events.some(e=>e.type==="shieldBroken"&&e.targetPlayerId===state.players[1].id));
  assert.equal(launcherProgress(state),0);
  state=launcherState(3);card=launcher(state);card.effectCounters={[BOT_LAUNCHER_SHIELD_LOSSES_COUNTER]:4};
  card.attack=0;card.health=1;card.divineShield=true;
  const filler=state.players[1].board[0];
  state.players[0].hand=Array.from({length:10},(_,i)=>({...structuredClone(filler),instanceId:`launcher-full-${i}`,poolCopies:0}));
  prepareTravelFight(state,10,100);
  state=restoreSave(gameReducer(state,{type:"END_TURN"}));
  assert.equal(launcherProgress(state),5);assert.equal(state.players[0].hand.length,10);
  assert.equal(state.lastBattle?.events.filter(e=>e.type==="cardGain"&&e.cardGainResult==="handFull"&&e.actorInstanceId===card.instanceId).length,4);
});

test("v125 Bot Launcher natural Triple resets mission and malformed saves are rejected",()=>{
  let state=launcherState();launcher(state).effectCounters={[BOT_LAUNCHER_SHIELD_LOSSES_COUNTER]:4};
  state=buyCopies(state,S15_BOT_LAUNCHER_ID,2);state=playMinion(state,S15_BOT_LAUNCHER_ID);
  assert.ok(launcher(state).golden);assert.equal(launcherProgress(state),0);
  const invalids:Record<string,number>[]=[{[BOT_LAUNCHER_SHIELD_LOSSES_COUNTER]:-1},
    {[BOT_LAUNCHER_SHIELD_LOSSES_COUNTER]:6},{[BOT_LAUNCHER_SHIELD_LOSSES_COUNTER]:2.5},
    {[BOT_LAUNCHER_SHIELD_LOSSES_COUNTER]:5},{missionCompleted:1}];
  for(const counters of invalids){
    const invalid=structuredClone(state);launcher(invalid).effectCounters=counters;
    assert.equal(normalizePersistedGameState(invalid),null);
  }
  const invalid=structuredClone(state);
  Object.assign(invalid.players[1].board[0],{effectCounters:{[BOT_LAUNCHER_SHIELD_LOSSES_COUNTER]:1}});
  assert.equal(normalizePersistedGameState(invalid),null);
});

test("v125 Bot Launcher real recruit damage to a friendly shielded Beast advances once",()=>{
  // Find both tribes naturally; e.g. the existing dual Demon/Beast battlecry.
  let initial:GameState|undefined;
  for(let seed=0x54a00;seed<0x54b00;seed++){
    const s=createGame(seed,undefined,FROSTLAMP_SEASON_ID,S15_V125_ROSTER_VERSION);
    if(s.pool[S15_BOT_LAUNCHER_ID]>0&&s.pool.BG34_781>0){initial=s;break;}
  }
  assert.ok(initial);
  let state=initial;
  state=buyCopies(state,S15_BOT_LAUNCHER_ID);state=playMinion(state,S15_BOT_LAUNCHER_ID);
  const source=launcher(state);source.effectCounters={[BOT_LAUNCHER_SHIELD_LOSSES_COUNTER]:4};
  // The existing real spell/battlecry damage targets only a Demon/Beast.
  // Use the printed Battlecry body as a synthetic shielded target, then
  // actually play a second copy. Two damage pulses break only one shield.
  state=buyCopies(state,"BG34_781");state=playMinion(state,"BG34_781");
  const ally=state.players[0].board.find(c=>c.definitionId==="BG34_781");assert.ok(ally);
  ally.divineShield=true;
  state=buyCopies(state,"BG34_781");state=playMinion(state,"BG34_781");
  assert.equal(launcherProgress(state),5);
  assert.ok(launcher(state).divineShield,"the Mech itself was not a target");
  assert.equal(state.players[0].hand.filter(c=>c.kind==="minion").length,2);
  assert.match(launcher(state).description,/使命已完成/);
});

test("v125 Bot Launcher ghost shield losses do not write back or give rewards",()=>{
  const state=launcherState();const source=launcher(state),enemy=state.players[1].board[0],ghost=state.players[3];
  ghost.board=[{...structuredClone(source),instanceId:"launcher-ghost-source",poolCopies:0,attack:1,health:30,divineShield:true,
    effectCounters:{[BOT_LAUNCHER_SHIELD_LOSSES_COUNTER]:4}}];
  ghost.alive=false;ghost.health=0;ghost.eliminatedRound=7;ghost.hand=[];ghost.ghostHand=[];
  for(const p of state.players.slice(0,3)){
    p.alive=true;p.health=40;p.armor=0;p.heroPowerId=null;p.trinketIds=[];p.gold=0;
    p.shop=[];p.hand=[];p.spellShop=null;p.additionalSpellShop=[];
    p.board=[{...structuredClone(enemy),instanceId:"launcher-fighter-"+p.id,attack:10,health:100,taunt:false,divineShield:false,poolCopies:0}];
  }
  for(const p of state.players.slice(4)){p.alive=false;p.health=0;p.board=[];p.hand=[];p.shop=[];p.gold=0;}
  state.lobbySystemsEnabled=false;state.systemEventId=null;state.round=8;
  const before=JSON.stringify(ghost.board);
  const result=gameReducer(state,{type:"END_TURN"});
  const combat=result.lastRoundBattles.find(b=>b.isGhost&&b.playerBId===ghost.id);assert.ok(combat);
  assert.ok(combat.events.some(e=>e.type==="shieldBroken"&&e.targetInstanceId==="launcher-ghost-source"));
  assert.equal(combat.events.filter(e=>e.type==="cardGain"&&e.actorInstanceId==="launcher-ghost-source").length,0);
  assert.equal(JSON.stringify(result.players[3].board),before);
  assert.deepEqual(result.players[3].hand,[]);
});

test("v125 Bot Launcher is bought and played legally by actual v6 AI and its generated reward is normal",()=>{
  let state=launcherState();
  state=refreshOnly(state,S15_BOT_LAUNCHER_ID,1,3);
  const human=state.players[0],ai=state.players[1],offer=human.shop[0];
  assert.ok(offer);human.shop=[];
  ai.board=[];ai.shop=[offer];ai.hand=[];ai.gold=3;ai.tavernTier=3;ai.heroPowerId=null;ai.trinketIds=[];
  ai.spellShop=null;ai.additionalSpellShop=[];ai.health=40;ai.armor=0;ai.freeRefreshes=0;
  state.round=8;state.lobbySystemsEnabled=false;state.systemEventId=null;
  const bought=gameReducer(state,{type:"END_TURN"});
  assert.ok(bought.players[1].board.some(c=>c.instanceId===offer.instanceId));
  // Now test one real shield-loss completion for AI, not manually injecting a reward.
  state=launcherState();
  const source=launcher(state),opponent=state.players[1].board[0];
  const controlled=state.players[0],bot=state.players[1];
  controlled.board=[{...structuredClone(opponent),instanceId:"launcher-human-opponent",poolCopies:0,attack:20,health:100,divineShield:false}];
  bot.board=[{...structuredClone(source),instanceId:"launcher-ai-mission",poolCopies:0,attack:0,health:1,divineShield:true,
    effectCounters:{[BOT_LAUNCHER_SHIELD_LOSSES_COUNTER]:4}}];
  prepareTravelFight(state,0,1);bot.board[0].divineShield=true;
  const result=gameReducer(state,{type:"END_TURN"});
  assert.equal(result.players[1].board[0].effectCounters?.[BOT_LAUNCHER_SHIELD_LOSSES_COUNTER],5);
  const gains=result.lastBattle?.events.filter(e=>e.type==="cardGain"&&e.actorInstanceId==="launcher-ai-mission"&&e.cardGainResult==="added");
  assert.equal(gains?.length,2);
  for(const c of result.players[1].hand){
    assert.ok(c.kind==="minion"&&!c.golden&&c.poolCopies===0&&getMinionDefinition(c.definitionId).magnetic);
  }
});

test("offline combat generated grant observer retains private IDs and settles actual next recruit without changing state",()=>{
  let state=launcherState();
  const source=launcher(state),opponent=state.players[1].board[0];
  const controlled=state.players[0],bot=state.players[1];
  controlled.board=[{...structuredClone(opponent),instanceId:"launcher-trace-opponent",poolCopies:0,attack:20,health:100,divineShield:false}];
  bot.board=[{...structuredClone(source),instanceId:"launcher-trace-source",poolCopies:0,attack:0,health:1,divineShield:true,
    effectCounters:{[BOT_LAUNCHER_SHIELD_LOSSES_COUNTER]:4}}];
  prepareTravelFight(state,0,1);bot.board[0].divineShield=true;
  for(const p of state.players){p.isHuman=false;p.gold=0;p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.heroPowerId=null;p.trinketIds=[];}
  bot.health=40;bot.armor=0;state.pendingInteraction=null;
  const grants:AiCombatGeneratedGrant[]=[],settlements:AiCombatGeneratedSettlement[]=[];
  const observed=advanceHeadlessGameWithCombatGeneratedDiagnostics(state,new Map(),r=>grants.push(r),r=>settlements.push(r));
  assert.deepEqual(observed,advanceHeadlessGame(state));
  const gained=grants.filter(r=>r.sourceId==="launcher-trace-source");
  assert.equal(gained.length,2);
  for(const g of gained){
    assert.equal(g.result,"added");assert.equal(g.seat,bot.id);assert.ok(g.instanceId);
    const card=observed.players[1].hand.find(c=>c.instanceId===g.instanceId);
    assert.ok(card?.kind==="minion");assert.equal(card.definitionId,g.definitionId);
    assert.ok(getMinionDefinition(card.definitionId).magnetic);
  }
  const publicGains=observed.lastRoundBattles.flatMap(b=>b.events.filter(e=>e.type==="cardGain"&&e.actorInstanceId==="launcher-trace-source"));
  assert.equal(publicGains.length,2);assert.ok(publicGains.every(e=>e.targetInstanceId===undefined&&e.minion===undefined));
  const ids=new Map([[bot.id,gained.map(r=>r.instanceId!)]]);
  assert.equal(observed.phase,"combat");
  state=advanceHeadlessGameWithCombatGeneratedDiagnostics(observed,ids,r=>grants.push(r),r=>settlements.push(r));
  assert.deepEqual(state,advanceHeadlessGame(observed));assert.equal(settlements.length,0);
  const next=advanceHeadlessGameWithCombatGeneratedDiagnostics(state,ids,r=>grants.push(r),r=>settlements.push(r));
  assert.deepEqual(next,advanceHeadlessGame(state));assert.equal(settlements.length,2);
  for(const r of settlements){
    assert.equal(r.round,gained[0].round+1);assert.equal(r.seat,bot.id);
    assert.equal(r.before.location,"hand");
    assert.ok(ids.get(bot.id)!.includes(r.instanceId));
  }
});

// v126 Ruthless Pursuer: sale is one actual refresh followed by extra bounty
// offers drawn from the same spell pool, with instance-local discount.
function pursuerState(copies=1):GameState{
  const initial=createGame(1,undefined,FROSTLAMP_SEASON_ID,S15_V126_ROSTER_VERSION);
  assert.ok(initial.pool[S15_RUTHLESS_PURSUER_ID]>0);
  initial.players[0].heroPowerId=null;initial.players[0].trinketIds=[];
  initial.lobbySystemsEnabled=false;initial.systemEventId=null;
  let s=buyCopies(initial,S15_RUTHLESS_PURSUER_ID,copies);
  s=playMinion(s,S15_RUTHLESS_PURSUER_ID);
  // Restore ordinary eligible minion inventory after the isolated purchase fixture.
  const stock=createGame(1,undefined,FROSTLAMP_SEASON_ID,S15_V126_ROSTER_VERSION);
  s.pool=structuredClone(stock.pool);s.pool[S15_RUTHLESS_PURSUER_ID]-=copies;
  s.players[0].hand=s.players[0].hand.filter(c=>c.kind!=="tripleReward");
  s.players[0].tavernTier=3;s.players[0].gold=20;
  s=gameReducer(s,{type:"REFRESH_SHOP"});return s;
}
function pursuerOffers(s:GameState){
  const p=s.players[0];return [...(p.spellShop?[p.spellShop]:[]),...p.additionalSpellShop];
}
function discountedBounties(s:GameState){
  return pursuerOffers(s).filter(c=>c.definitionId.includes("-bounty")&&c.shopPriceReduction===1);
}
function spellStock(s:GameState){
  const pool={...s.spellPool};
  for(const p of s.players)for(const c of [...(p.spellShop?[p.spellShop]:[]),...p.additionalSpellShop]){
    pool[c.definitionId]=(pool[c.definitionId]??0)+1;
  }
  return pool;
}

test("v126 Ruthless Pursuer exact normal/golden print with older rosters fixed",()=>{
  const id=S15_RUTHLESS_PURSUER_ID,d=getMinionDefinition(id);
  assert.deepEqual([d.cardId,d.goldenCardId,d.name,d.tier,d.attack,d.health,d.tribes,d.effectSupport,d.collectible],
    ["BG37_232","BG37_232_G","无情的追猎者",3,4,3,["pirate"],"complete",true]);
  const initial=createGame(1,undefined,FROSTLAMP_SEASON_ID,S15_V126_ROSTER_VERSION);
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(initial.seed,undefined,season,S15_V125_ROSTER_VERSION);
    const now=createGame(initial.seed,undefined,season,S15_V126_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[id]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)),[]);
    assert.deepEqual(now.spellPool,old.spellPool);
    assert.deepEqual(tierSevenDefinitionsForRosterVersion(S15_V126_ROSTER_VERSION),tierSevenDefinitionsForRosterVersion(S15_V125_ROSTER_VERSION));
    assert.equal(restoreSave(now).contentVersion,S15_V126_ROSTER_VERSION);
    old.pool[id]=1;assert.equal(normalizePersistedGameState(old),null);
  }
  const golden=pursuerState(3).players[0].board[0];
  assert.deepEqual([golden.golden,golden.attack,golden.health],[true,8,6]);
});

test("v126 Ruthless Pursuer sale refreshes once, adds 2/4 one-gold Bounties without consuming refresh credits",()=>{
  for(const copies of [1,3]){
    let state=pursuerState(copies);
    const p=state.players[0];p.gold=0;p.freeRefreshes=2;p.frozen=true;
    const refreshes=p.tavernRefreshesThisTurn,oldIds=new Set([...p.shop,...pursuerOffers(state)].map(c=>c.instanceId));
    const stock=spellStock(state),oldSize=p.shop.length,oldSource=p.board[0];
    const beforePool=state.pool[oldSource.definitionId]+oldSource.poolCopies+p.shop.filter(c=>c.definitionId===oldSource.definitionId).reduce((n,c)=>n+c.poolCopies,0);
    state=gameReducer(state,{type:"SELL_MINION",boardIndex:0});const owner=state.players[0];
    assert.equal(owner.gold,oldSource.sellValue);assert.equal(owner.freeRefreshes,2);
    assert.equal(owner.tavernRefreshesThisTurn,refreshes);assert.equal(owner.frozen,false);
    assert.equal(owner.board.length,0);assert.equal(owner.shop.length,oldSize);
    assert.ok([...owner.shop,...pursuerOffers(state)].every(c=>!oldIds.has(c.instanceId)));
    assert.equal(state.pool[oldSource.definitionId]+owner.shop.filter(c=>c.definitionId===oldSource.definitionId).reduce((n,c)=>n+c.poolCopies,0),beforePool);
    const extras=discountedBounties(state);assert.equal(extras.length,copies===3?4:2);
    assert.equal(pursuerOffers(state).length,extras.length+1);
    assert.deepEqual(spellStock(state),stock);
    for(const c of extras){assert.equal(c.cost,2);assert.equal(getTavernSpellPurchaseQuote(state,owner.id,c.instanceId)?.cost,1);}
    state=restoreSave(state);
    assert.equal(discountedBounties(state).length,extras.length);
    const purchased=discountedBounties(state)[0];
    state.players[0].gold=5;
    state=gameReducer(state,{type:"BUY_TAVERN_SPELL",spellInstanceId:purchased.instanceId});
    assert.equal(state.players[0].gold,4);
    const held=state.players[0].hand.find(c=>c.instanceId===purchased.instanceId);
    assert.ok(held?.kind==="tavernSpell");assert.equal(held.shopPriceReduction,undefined);
    assert.equal(discountedBounties(state).length,extras.length-1);
    assert.deepEqual(spellStock(state),stock);
    // Another real refresh returns all remaining reservations, with no leaked
    // offer discount or reused ID.
    state=gameReducer(state,{type:"REFRESH_SHOP"});
    assert.equal(discountedBounties(state).length,0);assert.deepEqual(spellStock(state),stock);
    assert.ok(pursuerOffers(state).every(c=>!extras.some(e=>e.instanceId===c.instanceId)));
  }
});

test("v126 Ruthless Pursuer can offer a Tier 3 Bounty below Tier 3, respecting depleted shared spell inventory",()=>{
  let state=pursuerState();const p=state.players[0];
  p.tavernTier=2;p.spellShop=null;p.additionalSpellShop=[];
  for(const k of Object.keys(state.spellPool))state.spellPool[k]=0;
  const id="tavern-spell-wealthy-bounty";state.spellPool[id]=1;
  state=gameReducer(state,{type:"SELL_MINION",boardIndex:0});
  assert.equal(pursuerOffers(state).length,1);
  const [extra]=discountedBounties(state);assert.ok(extra);assert.equal(extra.definitionId,id);
  assert.equal(state.spellPool[id],0);assert.equal(getTavernSpellPurchaseQuote(state,state.players[0].id,extra.instanceId)?.cost,1);
  state.players[0].gold=1;
  state=gameReducer(state,{type:"BUY_TAVERN_SPELL",spellInstanceId:extra.instanceId});
  assert.equal(state.spellPool[id],1);assert.equal(state.players[0].gold,0);
  const actual=state.players[0].hand.find(c=>c.instanceId===extra.instanceId);assert.ok(actual);
  state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:extra.instanceId});
  assert.equal(state.players[0].gold,2);
});

test("v126 Ruthless Pursuer refresh retains frozen offers until an actual sale",()=>{
  let state=pursuerState();
  state.players[0].frozen=true;
  const before=structuredClone(state);
  state=gameReducer(state,{type:"SELL_MINION",boardIndex:6});
  assert.deepEqual(state,before);
  assert.equal(discountedBounties(state).length,0);
  state=gameReducer(state,{type:"SELL_MINION",boardIndex:0});
  assert.equal(discountedBounties(state).length,2);
});

test("v126 Ruthless Pursuer is bought legally by baseline AI",()=>{
  let state=pursuerState();
  state=refreshOnly(state,S15_RUTHLESS_PURSUER_ID,1,3);
  const human=state.players[0],ai=state.players[1],offer=human.shop[0];assert.ok(offer);
  human.shop=[];ai.board=[];ai.shop=[offer];ai.hand=[];ai.gold=3;ai.tavernTier=3;
  ai.heroPowerId=null;ai.trinketIds=[];ai.spellShop=null;ai.additionalSpellShop=[];ai.freeRefreshes=0;
  ai.health=40;ai.armor=0;state.round=8;
  const result=gameReducer(state,{type:"END_TURN"});
  assert.ok(result.players[1].board.some(c=>c.instanceId===offer.instanceId));
});

// v127 Loti: actual damage dealt (including excess and retaliation), not
// attack attempts, shield breaks, or Poisonous/Venomous lethal status.
function lotiState(copies=1):GameState{
  let state=eligibleRotationState(S15_LOTI_ID,S15_V127_ROSTER_VERSION);
  state.players[0].heroPowerId=null;state.players[0].trinketIds=[];
  state=buyCopies(state,S15_LOTI_ID,copies);state=playMinion(state,S15_LOTI_ID);
  state=buyCopies(state,"BG35_801");state=playMinion(state,"BG35_801");
  state.players[1].board=[state.players[0].board.pop()!];
  state.players[0].hand=state.players[0].hand.filter(c=>c.kind!=="tripleReward");
  return state;
}
function loti(state:GameState){
  const card=state.players[0].board.find(c=>c.definitionId===S15_LOTI_ID);assert.ok(card);return card;
}
function lotiProgress(state:GameState){return loti(state).effectCounters?.[LOTI_DAMAGE_COUNTER]??0;}
function lotiGains(state:GameState,id=loti(state).instanceId){
  return state.lastBattle?.events.filter(e=>e.type==="cardGain"&&e.actorInstanceId===id)??[];
}
test("v127 Loti exact active Beast print, normal/golden, old pools and spells unchanged",()=>{
  const id=S15_LOTI_ID,d=getMinionDefinition(id);
  assert.deepEqual([d.cardId,d.goldenCardId,d.name,d.tier,d.attack,d.health,d.tribes,d.effectSupport,d.collectible],
    ["BG37_324","BG37_324_G","罗缇，魔暴龙形态",5,10,10,["beast"],"complete",true]);
  const initial=eligibleRotationState(id,S15_V127_ROSTER_VERSION);
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(initial.seed,undefined,season,S15_V126_ROSTER_VERSION),now=createGame(initial.seed,undefined,season,S15_V127_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[id]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)),[]);
    assert.deepEqual(now.spellPool,old.spellPool);
    assert.deepEqual(tierSevenDefinitionsForRosterVersion(S15_V127_ROSTER_VERSION),tierSevenDefinitionsForRosterVersion(S15_V126_ROSTER_VERSION));
    assert.equal(restoreSave(now).contentVersion,S15_V127_ROSTER_VERSION);
    old.pool[id]=1;assert.equal(normalizePersistedGameState(old),null);
  }
  assert.equal(refreshOnly(structuredClone(initial),id,1,4).players[0].shop.length,0);
  assert.equal(refreshOnly(structuredClone(initial),id,1,5).players[0].shop[0]?.definitionId,id);
  const golden=loti(lotiState(3));
  assert.deepEqual([golden.golden,golden.attack,golden.health],[true,20,20]);
  assert.match(golden.description,/两张等级7.*还剩40点/);
});
test("v127 Loti counts numeric excess damage and simultaneous lethal retaliation, persists and pays once",()=>{
  for(const copies of [1,3]){
    let state=lotiState(copies);const id=loti(state).instanceId;
    loti(state).effectCounters={[LOTI_DAMAGE_COUNTER]:20};
    for(let expected=30;expected<=50;expected+=10){
      const card=loti(state);card.attack=10;card.health=1;
      prepareTravelFight(state,100,1);
      state=restoreSave(gameReducer(state,{type:"END_TURN"}));
      const events=state.lastBattle?.events??[];
      assert.equal(events.filter(e=>e.type==="damage"&&e.actorInstanceId===id).reduce((sum,e)=>sum+(e.amount??0),0),10);
      assert.ok(events.some(e=>e.type==="death"&&e.actorInstanceId===id));
      assert.equal(lotiProgress(state),Math.min(expected,40));
      assert.equal(loti(state).effectCounters?.missionCompleted??0,expected>=40?1:0);
      assert.match(loti(state).description,expected>=40?/使命已完成/:/还剩10点/);
      const gains=lotiGains(state,id);
      assert.equal(gains.length,expected===40?(copies===3?2:1):0);
      if(expected===40){
        for(const gain of gains){
          assert.equal(gain.cardGainResult,"added");assert.ok(gain.minion);
          assert.equal(getMinionDefinition(gain.minion!.definitionId).tier,7);
          assert.ok(!gain.minion!.golden&&gain.minion!.poolCopies===0&&!gain.minion!.grantsTripleReward);
          assert.ok(tierSevenDefinitionsForRosterVersion(state.contentVersion).some(d=>d.id===gain.minion!.definitionId));
        }
        assert.equal(state.players[0].hand.filter(c=>c.kind==="minion"&&c.tier===7).length,copies===3?2:1);
      }
      if(expected<50)state=gameReducer(state,{type:"CONTINUE"});
    }
  }
});
test("v127 Loti excludes shield and zero attack; counts Resilient post-mitigation, not poison health removal",()=>{
  let state=lotiState();loti(state).effectCounters={[LOTI_DAMAGE_COUNTER]:30};
  loti(state).attack=100;loti(state).health=1;
  prepareTravelFight(state,100,1);state.players[1].board[0].divineShield=true;
  state=restoreSave(gameReducer(state,{type:"END_TURN"}));
  assert.equal(lotiProgress(state),30);assert.equal(lotiGains(state).length,0);
  assert.ok(state.lastBattle?.events.some(e=>e.type==="shieldBroken"&&e.actorInstanceId===loti(state).instanceId));
  state=lotiState();loti(state).attack=0;loti(state).health=1;
  prepareTravelFight(state,100,1);state=restoreSave(gameReducer(state,{type:"END_TURN"}));
  assert.equal(lotiProgress(state),0);
  state=lotiState();loti(state).attack=11;loti(state).health=1;loti(state).poisonous=true;
  const human=state.players[0];human.board.push({...structuredClone(human.board[0]),definitionId:"BG35_801",cardId:"BG35_801",instanceId:"loti-test-extra",poolCopies:0,attack:0,health:1,effectCounters:{}});
  prepareTravelFight(state,100,150);state.players[1].board[0].resilient=true;
  state=gameReducer(state,{type:"END_TURN"});
  assert.ok(state.lastBattle?.events.some(e=>e.type==="damage"&&e.actorInstanceId===loti(state).instanceId&&e.amount===6));
  assert.equal(lotiProgress(state),6);
});
test("v127 Loti full hand burns reward once, Golden partial capacity consumes the mission",()=>{
  for(const copies of [1,3]){
    let state=lotiState(copies);const p=state.players[0],card=loti(state);
    card.effectCounters={[LOTI_DAMAGE_COUNTER]:39};card.attack=1;card.health=1;
    p.hand=Array.from({length:copies===3?9:10},(_,i)=>({kind:"bloodGem",instanceId:"loti-gem-"+i,definitionId:"blood-gem",cardId:"BG20_GEM",name:"鲜血宝石",description:"使一个友方随从获得+1/+1。",spellFamily:"bloodGem"}));
    prepareTravelFight(state,100,1);
    state=restoreSave(gameReducer(state,{type:"END_TURN"}));
    assert.equal(lotiProgress(state),40);assert.equal(loti(state).effectCounters?.missionCompleted,1);
    assert.deepEqual(lotiGains(state).map(e=>e.cardGainResult),copies===3?["added","handFull"]:["handFull"]);
    assert.equal(state.players[0].hand.length,10);
    state=gameReducer(state,{type:"CONTINUE"});prepareTravelFight(state,100,1);
    state=restoreSave(gameReducer(state,{type:"END_TURN"}));assert.equal(lotiGains(state).length,0);
  }
});
test("v127 Loti fresh natural Triple and malformed progress validation",()=>{
  let state=lotiState();loti(state).effectCounters={[LOTI_DAMAGE_COUNTER]:39};
  state=buyCopies(state,S15_LOTI_ID,2);state=playMinion(state,S15_LOTI_ID);
  assert.ok(loti(state).golden);assert.equal(lotiProgress(state),0);
  assert.match(loti(state).description,/还剩40点/);
  const invalidCounters:Record<string,number>[]=[{[LOTI_DAMAGE_COUNTER]:-1},{[LOTI_DAMAGE_COUNTER]:1.5},{[LOTI_DAMAGE_COUNTER]:41},{[LOTI_DAMAGE_COUNTER]:40},{[LOTI_DAMAGE_COUNTER]:39,missionCompleted:1},{missionCompleted:1}];
  for(const counters of invalidCounters){
    const invalid=structuredClone(state);loti(invalid).effectCounters=counters;
    assert.equal(normalizePersistedGameState(invalid),null);
  }
  const invalid=structuredClone(state);invalid.players[1].board[0].effectCounters={[LOTI_DAMAGE_COUNTER]:1};
  assert.equal(normalizePersistedGameState(invalid),null);
  loti(state).effectCounters={[LOTI_DAMAGE_COUNTER]:40,missionCompleted:1};
  assert.equal(lotiProgress(restoreSave(state)),40);
});
test("v127 Loti ghost damage does not mutate saved eliminated owner or grant cards",()=>{
  const state=lotiState();const human=state.players[0],ghost=state.players[3];
  ghost.board=[{...structuredClone(loti(state)),instanceId:"loti-ghost-source",poolCopies:0,attack:10,health:1,effectCounters:{[LOTI_DAMAGE_COUNTER]:39}}];
  ghost.alive=false;ghost.health=0;ghost.eliminatedRound=7;ghost.hand=[];ghost.ghostHand=[];
  const foe=state.players[1].board[0];
  for(const p of state.players.slice(0,3)){
    p.alive=true;p.health=40;p.armor=0;p.heroPowerId=null;p.trinketIds=[];p.gold=0;p.shop=[];p.hand=[];p.spellShop=null;p.additionalSpellShop=[];
    p.board=[{...structuredClone(foe),instanceId:"loti-fighter-"+p.id,attack:100,health:100,taunt:false,divineShield:false,poolCopies:0}];
  }
  for(const p of state.players.slice(4)){p.alive=false;p.health=0;p.board=[];p.hand=[];p.shop=[];p.gold=0;}
  state.lobbySystemsEnabled=false;state.systemEventId=null;state.round=8;
  const before=JSON.stringify(ghost.board);
  const result=gameReducer(state,{type:"END_TURN"});
  const battle=result.lastRoundBattles.find(b=>b.isGhost&&b.playerBId===ghost.id);assert.ok(battle);
  assert.ok(battle.events.some(e=>e.type==="damage"&&e.actorInstanceId==="loti-ghost-source"));
  assert.ok(!battle.events.some(e=>e.type==="cardGain"&&e.actorInstanceId==="loti-ghost-source"));
  assert.equal(JSON.stringify(result.players[3].board),before);
  assert.equal(result.players[3].hand.length,0);assert.equal(human.id,"player-0");
});
test("v127 Loti is bought and played by baseline AI",()=>{
  let state=lotiState();state=refreshOnly(state,S15_LOTI_ID,1,5);
  const human=state.players[0],ai=state.players[1],offer=human.shop[0];assert.ok(offer);
  human.shop=[];ai.board=[];ai.shop=[offer];ai.hand=[];ai.gold=3;ai.tavernTier=5;
  ai.heroPowerId=null;ai.trinketIds=[];ai.spellShop=null;ai.additionalSpellShop=[];ai.freeRefreshes=0;
  ai.health=40;ai.armor=0;state.round=8;state.lobbySystemsEnabled=false;state.systemEventId=null;
  const result=gameReducer(state,{type:"END_TURN"});
  assert.ok(result.players[1].board.some(c=>c.instanceId===offer.instanceId));
});

// v128 Treasure Parrot uses the same numeric-damage event, with a separate
// one-time counter and generated Golden Touch (existing shop gilding spell).
const GOLDEN_TOUCH_ID="tavern-spell-golden-touch";
function parrotState(copies=1):GameState{
  let state=eligibleRotationState(S15_TREASURE_PARROT_ID,S15_V128_ROSTER_VERSION);
  state.players[0].heroPowerId=null;state.players[0].trinketIds=[];
  state=buyCopies(state,S15_TREASURE_PARROT_ID,copies);state=playMinion(state,S15_TREASURE_PARROT_ID);
  state=buyCopies(state,"BG35_801");state=playMinion(state,"BG35_801");
  state.players[1].board=[state.players[0].board.pop()!];
  state.players[0].hand=state.players[0].hand.filter(c=>c.kind!=="tripleReward");
  return state;
}
function parrot(state:GameState){
  const card=state.players[0].board.find(c=>c.definitionId===S15_TREASURE_PARROT_ID);assert.ok(card);return card;
}
function parrotProgress(state:GameState){return parrot(state).effectCounters?.[PARROT_DAMAGE_COUNTER]??0;}
function parrotRewards(state:GameState){return state.players[0].hand.filter(c=>c.kind==="tavernSpell"&&c.definitionId===GOLDEN_TOUCH_ID);}
function parrotGains(state:GameState,id=parrot(state).instanceId){
  return state.lastBattle?.events.filter(e=>e.type==="cardGain"&&e.actorInstanceId===id)??[];
}
test("v128 Treasure Parrot exact dual-tribe print and only eligible new pool",()=>{
  const id=S15_TREASURE_PARROT_ID,d=getMinionDefinition(id);
  assert.deepEqual([d.cardId,d.goldenCardId,d.name,d.tier,d.attack,d.health,d.tribes,d.effectSupport,d.collectible],
    ["BG36_763","BG36_763_G","财宝鹦鹉",3,5,5,["beast","pirate"],"complete",true]);
  const cases=new Set<string>();
  for(const seed of [1,2,1013904242]){
    const state=createGame(seed,undefined,FROSTLAMP_SEASON_ID,S15_V128_ROSTER_VERSION);
    const beast=state.activeTribes.includes("beast"),pirate=state.activeTribes.includes("pirate");
    assert.equal((state.pool[id]??0)>0,beast||pirate);
    if(beast!==pirate)cases.add(beast?"beastOnly":"pirateOnly");
    else if(!beast)cases.add("neither");
  }
  assert.deepEqual([...cases].sort(),["beastOnly","neither","pirateOnly"]);
  const initial=eligibleRotationState(id,S15_V128_ROSTER_VERSION);
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(initial.seed,undefined,season,S15_V127_ROSTER_VERSION),now=createGame(initial.seed,undefined,season,S15_V128_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[id]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)),[]);
    assert.deepEqual(now.spellPool,old.spellPool);
    assert.deepEqual(tierSevenDefinitionsForRosterVersion(S15_V128_ROSTER_VERSION),tierSevenDefinitionsForRosterVersion(S15_V127_ROSTER_VERSION));
    assert.equal(restoreSave(now).contentVersion,S15_V128_ROSTER_VERSION);
    old.pool[id]=1;assert.equal(normalizePersistedGameState(old),null);
  }
  assert.equal(refreshOnly(structuredClone(initial),id,1,2).players[0].shop.length,0);
  assert.equal(refreshOnly(structuredClone(initial),id,1,3).players[0].shop[0]?.definitionId,id);
  const golden=parrot(parrotState(3));
  assert.deepEqual([golden.golden,golden.attack,golden.health],[true,10,10]);
  assert.match(golden.description,/两张点金之触.*还剩30点/);
});
test("v128 Treasure Parrot real excess and retaliation persist, completion gives 1/2 fixed normal spells once",()=>{
  for(const copies of [1,3]){
    let state=parrotState(copies);const id=parrot(state).instanceId;
    parrot(state).effectCounters={[PARROT_DAMAGE_COUNTER]:20};
    for(let expected=25;expected<=35;expected+=5){
      const card=parrot(state);card.attack=5;card.health=1;
      prepareTravelFight(state,100,1);
      const stock=state.spellPool[GOLDEN_TOUCH_ID];
      state=restoreSave(gameReducer(state,{type:"END_TURN"}));
      assert.equal(state.spellPool[GOLDEN_TOUCH_ID],stock);
      const events=state.lastBattle?.events??[];
      assert.equal(events.filter(e=>e.type==="damage"&&e.actorInstanceId===id).reduce((sum,e)=>sum+(e.amount??0),0),5);
      assert.ok(events.some(e=>e.type==="death"&&e.actorInstanceId===id));
      assert.equal(parrotProgress(state),Math.min(expected,30));
      assert.equal(parrot(state).effectCounters?.missionCompleted??0,expected>=30?1:0);
      assert.match(parrot(state).description,expected>=30?/使命已完成/:/还剩5点/);
      const gains=parrotGains(state,id);
      assert.equal(gains.length,expected===30?(copies===3?2:1):0);
      if(expected===30){
        assert.ok(gains.every(e=>e.cardKind==="tavernSpell"&&e.cardGainResult==="added"&&e.cardName==="点金之触"));
        assert.equal(parrotRewards(state).length,copies===3?2:1);
        assert.ok(parrotRewards(state).every(c=>c.cardId==="BG28_830"));
      }
      if(expected<35)state=gameReducer(state,{type:"CONTINUE"});
    }
  }
});
test("v128 Treasure Parrot shield, Resilient and poison observe actual numeric damage only",()=>{
  let state=parrotState();parrot(state).effectCounters={[PARROT_DAMAGE_COUNTER]:29};
  parrot(state).attack=100;parrot(state).health=1;
  prepareTravelFight(state,100,1);state.players[1].board[0].divineShield=true;
  state=restoreSave(gameReducer(state,{type:"END_TURN"}));
  assert.equal(parrotProgress(state),29);assert.equal(parrotGains(state).length,0);
  assert.ok(state.lastBattle?.events.some(e=>e.type==="shieldBroken"&&e.actorInstanceId===parrot(state).instanceId));
  state=parrotState();parrot(state).attack=11;parrot(state).health=1;parrot(state).poisonous=true;
  const human=state.players[0];human.board.push({...structuredClone(human.board[0]),definitionId:"BG35_801",cardId:"BG35_801",instanceId:"parrot-test-extra",poolCopies:0,attack:0,health:1,effectCounters:{}});
  prepareTravelFight(state,100,150);state.players[1].board[0].resilient=true;
  state=gameReducer(state,{type:"END_TURN"});
  assert.ok(state.lastBattle?.events.some(e=>e.type==="damage"&&e.actorInstanceId===parrot(state).instanceId&&e.amount===6));
  assert.equal(parrotProgress(state),6);
});
test("v128 Treasure Parrot Golden Touch actual cast gilds a non-Golden Tavern minion without charge",()=>{
  let state=parrotState();parrot(state).effectCounters={[PARROT_DAMAGE_COUNTER]:29};parrot(state).attack=1;parrot(state).health=1;
  prepareTravelFight(state,100,1);
  state=restoreSave(gameReducer(state,{type:"END_TURN"}));
  const reward=parrotRewards(state)[0];assert.ok(reward);
  state=gameReducer(state,{type:"CONTINUE"});state=refreshOnly(state,"BG35_801",1,5);
  const p=state.players[0],offer=p.shop[0];assert.ok(offer&&!offer.golden);
  const gold=p.gold,stock=offer.poolCopies,attack=offer.attack,health=offer.health;
  state=restoreSave(gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:reward.instanceId}));
  const gilded=state.players[0].shop[0];
  assert.equal(gilded.instanceId,offer.instanceId);assert.ok(gilded.golden);assert.equal(gilded.poolCopies,stock);
  assert.deepEqual([gilded.attack,gilded.health],[attack*2,health*2]);
  assert.equal(state.players[0].gold,gold);assert.equal(parrotRewards(state).length,0);
  assert.equal(parrotProgress(state),30);
});
test("v128 Treasure Parrot full hand burns all or partial reward and does not repeat",()=>{
  for(const copies of [1,3]){
    let state=parrotState(copies);const p=state.players[0],card=parrot(state);
    card.effectCounters={[PARROT_DAMAGE_COUNTER]:29};card.attack=1;card.health=1;
    p.hand=Array.from({length:copies===3?9:10},(_,i)=>({kind:"bloodGem",instanceId:"parrot-gem-"+i,definitionId:"blood-gem",cardId:"BG20_GEM",name:"鲜血宝石",description:"使一个友方随从获得+1/+1。",spellFamily:"bloodGem"}));
    prepareTravelFight(state,100,1);
    state=restoreSave(gameReducer(state,{type:"END_TURN"}));
    assert.equal(parrotProgress(state),30);assert.equal(parrot(state).effectCounters?.missionCompleted,1);
    assert.deepEqual(parrotGains(state).map(e=>e.cardGainResult),copies===3?["added","handFull"]:["handFull"]);
    assert.equal(state.players[0].hand.length,10);
    state=gameReducer(state,{type:"CONTINUE"});prepareTravelFight(state,100,1);
    state=restoreSave(gameReducer(state,{type:"END_TURN"}));assert.equal(parrotGains(state).length,0);
  }
});
test("v128 Treasure Parrot fresh Triple and separate Loti/Parrot progress, invalid save rejections",()=>{
  let state=parrotState();parrot(state).effectCounters={[PARROT_DAMAGE_COUNTER]:29};
  state=buyCopies(state,S15_TREASURE_PARROT_ID,2);state=playMinion(state,S15_TREASURE_PARROT_ID);
  assert.ok(parrot(state).golden);assert.equal(parrotProgress(state),0);
  assert.match(parrot(state).description,/还剩30点/);
  const invalidCounters:Record<string,number>[]=[{[PARROT_DAMAGE_COUNTER]:-1},{[PARROT_DAMAGE_COUNTER]:1.5},{[PARROT_DAMAGE_COUNTER]:31},{[PARROT_DAMAGE_COUNTER]:30},{[PARROT_DAMAGE_COUNTER]:29,missionCompleted:1},{missionCompleted:1},{[LOTI_DAMAGE_COUNTER]:1}];
  for(const counters of invalidCounters){
    const invalid=structuredClone(state);parrot(invalid).effectCounters=counters;
    assert.equal(normalizePersistedGameState(invalid),null);
  }
  const invalid=structuredClone(state);invalid.players[1].board[0].effectCounters={[PARROT_DAMAGE_COUNTER]:1};
  assert.equal(normalizePersistedGameState(invalid),null);
  parrot(state).effectCounters={[PARROT_DAMAGE_COUNTER]:30,missionCompleted:1};
  assert.equal(parrotProgress(restoreSave(state)),30);
});
test("v128 Treasure Parrot ghost does not give spell or persist damage counter",()=>{
  const state=parrotState(),ghost=state.players[3];
  ghost.board=[{...structuredClone(parrot(state)),instanceId:"parrot-ghost-source",poolCopies:0,attack:10,health:1,effectCounters:{[PARROT_DAMAGE_COUNTER]:29}}];
  ghost.alive=false;ghost.health=0;ghost.eliminatedRound=7;ghost.hand=[];ghost.ghostHand=[];
  const foe=state.players[1].board[0];
  for(const p of state.players.slice(0,3)){
    p.alive=true;p.health=40;p.armor=0;p.heroPowerId=null;p.trinketIds=[];p.gold=0;p.shop=[];p.hand=[];p.spellShop=null;p.additionalSpellShop=[];
    p.board=[{...structuredClone(foe),instanceId:"parrot-fighter-"+p.id,attack:100,health:100,taunt:false,divineShield:false,poolCopies:0}];
  }
  for(const p of state.players.slice(4)){p.alive=false;p.health=0;p.board=[];p.hand=[];p.shop=[];p.gold=0;}
  state.lobbySystemsEnabled=false;state.systemEventId=null;state.round=8;
  const before=JSON.stringify(ghost.board);
  const result=gameReducer(state,{type:"END_TURN"});
  const battle=result.lastRoundBattles.find(b=>b.isGhost&&b.playerBId===ghost.id);assert.ok(battle);
  assert.ok(battle.events.some(e=>e.type==="damage"&&e.actorInstanceId==="parrot-ghost-source"));
  assert.ok(!battle.events.some(e=>e.type==="cardGain"&&e.actorInstanceId==="parrot-ghost-source"));
  assert.equal(JSON.stringify(result.players[3].board),before);assert.equal(result.players[3].hand.length,0);
});
test("v128 Treasure Parrot is bought by baseline AI and actual generated Golden Touch can be used then bought",()=>{
  let state=parrotState();state=refreshOnly(state,S15_TREASURE_PARROT_ID,1,3);
  let human=state.players[0],ai=state.players[1],offer=human.shop[0];assert.ok(offer);
  human.shop=[];ai.board=[];ai.shop=[offer];ai.hand=[];ai.gold=3;ai.tavernTier=3;
  ai.heroPowerId=null;ai.trinketIds=[];ai.spellShop=null;ai.additionalSpellShop=[];ai.freeRefreshes=0;
  ai.health=40;ai.armor=0;state.round=8;state.lobbySystemsEnabled=false;state.systemEventId=null;
  const result=gameReducer(state,{type:"END_TURN"});
  assert.ok(result.players[1].board.some(c=>c.instanceId===offer.instanceId));
  state=parrotState();parrot(state).effectCounters={[PARROT_DAMAGE_COUNTER]:29};parrot(state).attack=1;parrot(state).health=1;
  prepareTravelFight(state,100,1);
  state=restoreSave(gameReducer(state,{type:"END_TURN"}));
  const reward=parrotRewards(state)[0];assert.ok(reward);
  state=gameReducer(state,{type:"CONTINUE"});state=refreshOnly(state,"BG35_801",1,5);
  human=state.players[0];ai=state.players[1];offer=human.shop[0];assert.ok(offer);
  human.shop=[];human.hand=[];ai.board=[];ai.shop=[offer];ai.hand=[reward];ai.gold=3;ai.tavernTier=5;
  ai.heroPowerId=null;ai.trinketIds=[];ai.spellShop=null;ai.additionalSpellShop=[];ai.freeRefreshes=0;
  ai.health=40;ai.armor=0;state.round=9;state.lobbySystemsEnabled=false;state.systemEventId=null;
  const settled=gameReducer(state,{type:"END_TURN"});
  assert.ok(!settled.players[1].hand.some(c=>c.instanceId===reward.instanceId));
  assert.ok(settled.players[1].board.some(c=>c.instanceId===offer.instanceId&&c.golden));
  for(const pl of state.players)pl.isHuman=false;
  const casts:AiGoldenTouchObservation[]=[],timing:AiGoldenTouchTimingObservation[]=[];
  let matchedPurchase=false,matchedBoard=false;
  const tracked=advanceHeadlessGameWithRecruitFlowDiagnostics(state,row=>{
    if(row.seat!==ai.id)return;
    const cast=casts.find(r=>r.kind==="cast"&&r.spellId===reward.instanceId);
    assert.ok(cast?.kind==="cast");
    assert.equal(cast.chosenId,offer.instanceId);
    assert.equal(cast.opportunity?.instanceId,offer.instanceId);
    assert.equal(cast.opportunity?.quote?.cost,3);
    assert.equal(cast.opportunity?.route,"open-slot");
    assert.equal(cast.opportunity?.canBuy,true);
    assert.ok(row.goldenTouchZones);
    assert.ok(!row.goldenTouchZones.afterActions.shopIds.includes(offer.instanceId));
    matchedPurchase=row.purchases.slice(cast.purchasesBefore).some(p=>p.instanceId===offer.instanceId);
    matchedBoard=row.afterEndTurn.board.some(c=>c.instanceId===offer.instanceId&&c.golden);
  },false,false,row=>casts.push(row),row=>timing.push(row));
  assert.deepEqual(tracked,advanceHeadlessGame(state));
  assert.ok(matchedPurchase&&matchedBoard);
  const decision=timing.find(r=>r.spellId===reward.instanceId);assert.ok(decision);
  assert.equal(decision.projectedOffers.length,1);
  assert.equal(decision.projectedOffers[0].instanceId,offer.instanceId);
  assert.equal(decision.projectedOffers[0].route,"open-slot");
  assert.equal(decision.chosenShopMatchId,offer.instanceId);
  assert.equal(decision.shopExactlyExpected,true);
  assert.equal(decision.handBefore,1);assert.equal(decision.handAfter,0);
  assert.deepEqual(decision.sideEffectFields,[]);
  assert.equal(state.players[1].shop[0].golden,false);

});


test("v128 Treasure Parrot exact private grant observer preserves native state and AI privacy",()=>{
  const state=parrotState(),p=state.players[0],card=parrot(state);
  card.effectCounters={[PARROT_DAMAGE_COUNTER]:29};card.attack=1;card.health=1;
  prepareTravelFight(state,100,1);
  for(const pl of state.players)pl.isHuman=false;
  p.gold=0;p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.hand=[];
  const rows:AiGoldenTouchObservation[]=[];
  const expected=advanceHeadlessGame(state);
  const observed=advanceHeadlessGameWithRecruitFlowDiagnostics(state,()=>{},false,false,r=>rows.push(r));
  assert.deepEqual(observed,expected);
  const grant=rows.find(r=>r.kind==="grant"&&r.sourceId===card.instanceId);
  assert.ok(grant?.kind==="grant"&&grant.result==="added"&&grant.spellId);
  assert.ok(observed.players[0].hand.some(c=>c.instanceId===grant.spellId&&c.definitionId===GOLDEN_TOUCH_ID));
  const event=observed.lastRoundBattles.flatMap(b=>b.events).find(e=>e.type==="cardGain"&&e.actorInstanceId===card.instanceId);
  assert.ok(event);assert.equal(event.cardName,undefined);assert.equal(event.targetInstanceId,undefined);
});

// v129 Greymist uses the new damage-DEALT mission and ordinary generated prize.
function greymistState(copies=1):GameState{
  let state=eligibleRotationState(S15_GREYMIST_ID,S15_V129_ROSTER_VERSION);
  state.players[0].heroPowerId=null;state.players[0].trinketIds=[];
  state=buyCopies(state,S15_GREYMIST_ID,copies);state=playMinion(state,S15_GREYMIST_ID);
  state=buyCopies(state,"BG35_801");state=playMinion(state,"BG35_801");
  state.players[1].board=[state.players[0].board.pop()!];
  state.players[0].hand=state.players[0].hand.filter(c=>c.kind!=="tripleReward");
  return state;
}
function greymist(state:GameState){
  const card=state.players[0].board.find(c=>c.definitionId===S15_GREYMIST_ID);assert.ok(card);return card;
}
function brannRewards(state:GameState){return state.players[0].hand.filter((c):c is SpellcraftSpellInstance=>c.kind==="spellcraft"&&c.definitionId===S15_BIG_BRANN_PLAY_ID);}
function greymistGains(state:GameState,id=greymist(state).instanceId){return state.lastBattle?.events.filter(e=>e.type==="cardGain"&&e.actorInstanceId===id)??[];}
test("v129 Greymist current damage-dealt print, one pool addition, generated prize not in Tavern",()=>{
  const id=S15_GREYMIST_ID,d=getMinionDefinition(id);
  assert.deepEqual([d.cardId,d.goldenCardId,d.name,d.tier,d.attack,d.health,d.tribe,d.effectSupport,d.collectible],
    ["BG37_863","BG37_863_G","灰雾渗透者",4,5,6,"murloc","complete",true]);
  const seen=new Set<boolean>();for(let seed=1;seed<20;seed++){
    const state=createGame(seed,undefined,FROSTLAMP_SEASON_ID,S15_V129_ROSTER_VERSION);
    const active=state.activeTribes.includes("murloc");seen.add(active);assert.equal((state.pool[id]??0)>0,active);
  }assert.equal(seen.size,2);
  const initial=eligibleRotationState(id,S15_V129_ROSTER_VERSION);
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(initial.seed,undefined,season,S15_V128_ROSTER_VERSION),now=createGame(initial.seed,undefined,season,S15_V129_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[id]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)),[]);
    assert.deepEqual(now.spellPool,old.spellPool);assert.ok(!Object.hasOwn(now.spellPool,S15_BIG_BRANN_PLAY_ID));
    assert.deepEqual(tierSevenDefinitionsForRosterVersion(S15_V129_ROSTER_VERSION),tierSevenDefinitionsForRosterVersion(S15_V128_ROSTER_VERSION));
    assert.equal(restoreSave(now).contentVersion,S15_V129_ROSTER_VERSION);
    old.pool[id]=1;assert.equal(normalizePersistedGameState(old),null);
  }
  assert.equal(refreshOnly(structuredClone(initial),id,1,3).players[0].shop.length,0);
  assert.equal(refreshOnly(structuredClone(initial),id,1,4).players[0].shop[0]?.definitionId,id);
  const golden=greymist(greymistState(3));assert.deepEqual([golden.golden,golden.attack,golden.health],[true,10,12]);
  assert.match(golden.description,/两张布莱恩的好戏.*还剩15点/);
});
test("v129 Greymist takes damage but counts only dealt damage; normal/golden rewards once through actual fight",()=>{
  for(const copies of [1,3]){
    let state=greymistState(copies);const id=greymist(state).instanceId;
    const card=greymist(state);card.attack=0;card.health=1;
    prepareTravelFight(state,100,100);
    state=restoreSave(gameReducer(state,{type:"END_TURN"}));
    assert.equal(greymist(state).effectCounters?.[GREYMIST_DAMAGE_COUNTER]??0,0);assert.equal(brannRewards(state).length,0);
    for(const expected of [7,14,15,15]){
      state=gameReducer(state,{type:"CONTINUE"});const card=greymist(state);
      card.attack=7;card.health=1;prepareTravelFight(state,100,1);
      const pool=structuredClone(state.spellPool);
      const wasComplete=card.effectCounters?.missionCompleted===1;
      state=restoreSave(gameReducer(state,{type:"END_TURN"}));
      assert.deepEqual(state.spellPool,pool);assert.equal(greymist(state).effectCounters?.[GREYMIST_DAMAGE_COUNTER],expected);
      const events=state.lastBattle?.events??[];
      assert.equal(events.filter(e=>e.type==="damage"&&e.actorInstanceId===id).reduce((n,e)=>n+(e.amount??0),0),7);
      if(expected===15){
        assert.match(greymist(state).description,/使命已完成/);
        assert.equal(greymistGains(state).length,wasComplete?0:copies===3?2:1);
        const rewards=brannRewards(state);assert.equal(rewards.length,copies===3?2:1);
        assert.ok(rewards.every(c=>c.spellFamily==="generated"&&c.cardId==="BGS_Treasures_030"&&c.effectMultiplier===1));
        assert.equal(new Set(rewards.map(c=>c.instanceId)).size,rewards.length);
      }else assert.equal(greymistGains(state).length,0);
    }
  }
});
test("v129 Greymist numerical damage is shield and Resilient aware",()=>{
  let state=greymistState();greymist(state).effectCounters={[GREYMIST_DAMAGE_COUNTER]:14};greymist(state).attack=100;greymist(state).health=1;
  prepareTravelFight(state,100,1);state.players[1].board[0].divineShield=true;
  state=restoreSave(gameReducer(state,{type:"END_TURN"}));
  assert.equal(greymist(state).effectCounters?.[GREYMIST_DAMAGE_COUNTER],14);assert.equal(brannRewards(state).length,0);
  state=greymistState();greymist(state).attack=11;greymist(state).health=1;greymist(state).poisonous=true;
  const human=state.players[0];human.board.push({...structuredClone(human.board[0]),definitionId:"BG35_801",cardId:"BG35_801",instanceId:"greymist-extra",poolCopies:0,attack:0,health:1,effectCounters:{}});
  prepareTravelFight(state,100,150);state.players[1].board[0].resilient=true;
  state=restoreSave(gameReducer(state,{type:"END_TURN"}));
  assert.equal(greymist(state).effectCounters?.[GREYMIST_DAMAGE_COUNTER],6);assert.equal(brannRewards(state).length,0);
});
test("v129 Big Brann Play real generated reward stacks additively with Brann, saves and resets; no Tavern spell count",()=>{
  let state=greymistState(3);greymist(state).effectCounters={[GREYMIST_DAMAGE_COUNTER]:14};greymist(state).attack=1;greymist(state).health=1;
  prepareTravelFight(state,100,1);state=restoreSave(gameReducer(state,{type:"END_TURN"}));
  const rewards=brannRewards(state);assert.equal(rewards.length,2);
  state=gameReducer(state,{type:"CONTINUE"});
  const p=state.players[0],gold=p.gold,spells=p.tavernSpellsCast??0;
  for(const r of rewards)state=restoreSave(gameReducer(state,{type:"CAST_SPELLCRAFT",cardInstanceId:r.instanceId}));
  assert.equal(state.players[0].extraBattlecriesThisTurn,2);
  assert.equal(createAiTrainingObservation(state,0).own.extraBattlecriesThisTurn,2);
  assert.equal(createAiTrainingObservation(state,1).own.extraBattlecriesThisTurn,undefined);
  assert.ok(!JSON.stringify(createAiTrainingObservation(state,1).public).includes("extraBattlecriesThisTurn"));
  assert.equal(state.players[0].gold,gold);assert.equal(state.players[0].tavernSpellsCast??0,spells);assert.equal(brannRewards(state).length,0);
  state=buyCopies(state,"BG_LOE_077");state=playMinion(state,"BG_LOE_077");
  const before=state.players[0].battlecriesTriggered??0;
  state=buyCopies(state,"BG27_002");state=playMinion(state,"BG27_002");
  assert.equal((state.players[0].battlecriesTriggered??0)-before,4); // base + Brann + 2 spells
  assert.equal(state.players[0].hand.filter(c=>c.definitionId==="generated-slimy-shield").length,8);
  prepareTravelFight(state,100,1);
  state=restoreSave(gameReducer(state,{type:"END_TURN"}));
  assert.equal(state.players[0].extraBattlecriesThisTurn,2);
  state=restoreSave(gameReducer(state,{type:"CONTINUE"}));
  assert.equal(state.players[0].extraBattlecriesThisTurn,undefined);
  state.players[0].hand=[];const nextBefore=state.players[0].battlecriesTriggered??0;
  state=buyCopies(state,"BG27_002");state=playMinion(state,"BG27_002");
  assert.equal((state.players[0].battlecriesTriggered??0)-nextBefore,2);
});
test("v129 Greymist full hand burns reward; fresh triples and counter/save boundaries",()=>{
  let state=greymistState(3);const c=greymist(state);c.effectCounters={[GREYMIST_DAMAGE_COUNTER]:14};c.attack=1;c.health=1;
  state.players[0].hand=Array.from({length:9},(_,i)=>({kind:"bloodGem",instanceId:"greymist-gem-"+i,definitionId:"blood-gem",cardId:"BG20_GEM",name:"鲜血宝石",description:"使一个友方随从获得+1/+1。",spellFamily:"bloodGem"}));
  prepareTravelFight(state,100,1);state=restoreSave(gameReducer(state,{type:"END_TURN"}));
  assert.deepEqual(greymistGains(state).map(e=>e.cardGainResult),["added","handFull"]);assert.equal(brannRewards(state).length,1);
  assert.equal(greymist(state).effectCounters?.missionCompleted,1);
  const reward=brannRewards(state)[0];assert.ok(reward);
  const old=eligibleRotationState(S15_TREASURE_PARROT_ID,S15_V128_ROSTER_VERSION);old.players[0].hand=[reward];
  assert.equal(normalizePersistedGameState(old),null);
  old.players[0].hand=[];old.players[0].extraBattlecriesThisTurn=1;
  assert.equal(normalizePersistedGameState(old),null);
  for(const bad of [0,-1,1.5,Number.MAX_SAFE_INTEGER+1]){
    const invalid=structuredClone(state);invalid.players[0].extraBattlecriesThisTurn=bad;
    assert.equal(normalizePersistedGameState(invalid),null);
  }
  state=greymistState();greymist(state).effectCounters={[GREYMIST_DAMAGE_COUNTER]:14};
  state=buyCopies(state,S15_GREYMIST_ID,2);state=playMinion(state,S15_GREYMIST_ID);
  assert.ok(greymist(state).golden);assert.equal(greymist(state).effectCounters?.[GREYMIST_DAMAGE_COUNTER]??0,0);
  const invalidCounters:Record<string,number>[]=[{[GREYMIST_DAMAGE_COUNTER]:-1},{[GREYMIST_DAMAGE_COUNTER]:1.5},{[GREYMIST_DAMAGE_COUNTER]:16},{[GREYMIST_DAMAGE_COUNTER]:15},{missionCompleted:1},{[GREYMIST_DAMAGE_COUNTER]:14,missionCompleted:1},{[PARROT_DAMAGE_COUNTER]:1}];
  for(const counters of invalidCounters){
    const invalid=structuredClone(state);greymist(invalid).effectCounters=counters;
    assert.equal(normalizePersistedGameState(invalid),null);
  }
});
test("v129 Greymist ghost neither persists mission nor grants generated reward",()=>{
  const state=greymistState(),ghost=state.players[3];
  ghost.board=[{...structuredClone(greymist(state)),instanceId:"greymist-ghost-source",poolCopies:0,attack:10,health:1,effectCounters:{[GREYMIST_DAMAGE_COUNTER]:14}}];
  ghost.alive=false;ghost.health=0;ghost.eliminatedRound=7;ghost.hand=[];ghost.ghostHand=[];
  const foe=state.players[1].board[0];
  for(const p of state.players.slice(0,3)){
    p.alive=true;p.health=40;p.armor=0;p.heroPowerId=null;p.trinketIds=[];p.gold=0;p.shop=[];p.hand=[];p.spellShop=null;p.additionalSpellShop=[];
    p.board=[{...structuredClone(foe),instanceId:"greymist-fighter-"+p.id,attack:100,health:100,taunt:false,divineShield:false,poolCopies:0}];
  }
  for(const p of state.players.slice(4)){p.alive=false;p.health=0;p.board=[];p.hand=[];p.shop=[];p.gold=0;}
  state.lobbySystemsEnabled=false;state.systemEventId=null;state.round=8;
  const before=JSON.stringify(ghost.board),result=gameReducer(state,{type:"END_TURN"});
  const battle=result.lastRoundBattles.find(b=>b.isGhost&&b.playerBId===ghost.id);assert.ok(battle);
  assert.ok(battle.events.some(e=>e.type==="damage"&&e.actorInstanceId==="greymist-ghost-source"));
  assert.ok(!battle.events.some(e=>e.type==="cardGain"&&e.actorInstanceId==="greymist-ghost-source"));
  assert.equal(JSON.stringify(result.players[3].board),before);assert.equal(result.players[3].hand.length,0);
});
test("v129 actual Big Brann Play is active for combat-triggered adjacent Battlecry",()=>{
  let state=greymistState();greymist(state).effectCounters={[GREYMIST_DAMAGE_COUNTER]:14};greymist(state).attack=1;greymist(state).health=1;
  prepareTravelFight(state,100,1);state=restoreSave(gameReducer(state,{type:"END_TURN"}));
  const reward=brannRewards(state)[0];assert.ok(reward);state=gameReducer(state,{type:"CONTINUE"});
  state=gameReducer(state,{type:"CAST_SPELLCRAFT",cardInstanceId:reward.instanceId});
  state=buyCopies(state,"BG26_801");state=playMinion(state,"BG26_801");
  state=buyCopies(state,"BG27_002");state=playMinion(state,"BG27_002");
  const p=state.players[0],source=p.board.find(c=>c.definitionId==="BG26_801")!,battlecry=p.board.find(c=>c.definitionId==="BG27_002")!;
  assert.ok(source&&battlecry);p.board=[source,battlecry];p.hand=[];
  source.health=1;source.attack=0;battlecry.health=100;battlecry.attack=0;
  prepareTravelFight(state,5,100);
  const before=p.battlecriesTriggered??0;
  const result=restoreSave(gameReducer(state,{type:"END_TURN"}));
  assert.ok(result.lastBattle?.events.some(e=>e.type==="trigger"&&e.targetInstanceId===battlecry.instanceId&&e.amount===2));
  assert.equal((result.players[0].battlecriesTriggered??0)-before,2);
  assert.equal(result.players[0].hand.filter(c=>c.definitionId==="generated-slimy-shield").length,4);
});
test("v129 native AI acquires Greymist and actually casts the generated prize before a Battlecry",()=>{
  let state=greymistState();state=refreshOnly(state,S15_GREYMIST_ID,1,4);
  let human=state.players[0],ai=state.players[1];const offer=human.shop[0];assert.ok(offer);
  human.shop=[];ai.board=[];ai.shop=[offer];ai.hand=[];ai.gold=3;ai.tavernTier=4;
  ai.heroPowerId=null;ai.trinketIds=[];ai.spellShop=null;ai.additionalSpellShop=[];ai.freeRefreshes=0;
  ai.health=40;ai.armor=0;state.round=8;state.lobbySystemsEnabled=false;state.systemEventId=null;
  const bought=gameReducer(state,{type:"END_TURN"});assert.ok(bought.players[1].board.some(c=>c.instanceId===offer.instanceId));
  state=greymistState();greymist(state).effectCounters={[GREYMIST_DAMAGE_COUNTER]:14};greymist(state).attack=1;greymist(state).health=1;
  prepareTravelFight(state,100,1);state=restoreSave(gameReducer(state,{type:"END_TURN"}));
  const reward=brannRewards(state)[0];assert.ok(reward);state=gameReducer(state,{type:"CONTINUE"});
  state=buyCopies(state,"BG27_002");
  human=state.players[0];ai=state.players[1];
  const bc=human.hand.find(c=>c.definitionId==="BG27_002");assert.ok(bc?.kind==="minion");
  human.hand=[];human.shop=[];ai.hand=[reward,bc];ai.board=[];ai.shop=[];ai.gold=0;ai.tavernTier=4;
  ai.heroPowerId=null;ai.trinketIds=[];ai.spellShop=null;ai.additionalSpellShop=[];ai.freeRefreshes=0;
  ai.health=40;ai.armor=0;state.round=9;state.lobbySystemsEnabled=false;state.systemEventId=null;
  const before=ai.battlecriesTriggered??0,tavernBefore=ai.tavernSpellsCast??0;
  const settled=gameReducer(state,{type:"END_TURN"}),after=settled.players[1];
  assert.equal(after.extraBattlecriesThisTurn,1);assert.equal((after.battlecriesTriggered??0)-before,2);
  assert.equal(after.tavernSpellsCast??0,tavernBefore);assert.ok(after.board.some(c=>c.instanceId===bc.instanceId));
  assert.ok(!after.hand.some(c=>c.instanceId===reward.instanceId));
});

test("Golden Touch timing projects every visible offer without RNG and flags real spell-trigger value",()=>{
  let state=parrotState();parrot(state).effectCounters={[PARROT_DAMAGE_COUNTER]:29};parrot(state).attack=1;parrot(state).health=1;
  prepareTravelFight(state,100,1);state=restoreSave(gameReducer(state,{type:"END_TURN"}));
  const reward=parrotRewards(state)[0];assert.ok(reward);
  state=gameReducer(state,{type:"CONTINUE"});
  state=buyCopies(state,"BG28_551");state=playMinion(state,"BG28_551");
  state=refreshOnly(state,"BG35_801",2,5);
  const human=state.players[0],ai=state.players[1],offerIds=human.shop.map(c=>c.instanceId);
  assert.equal(offerIds.length,2);
  ai.board=human.board;human.board=[];ai.shop=human.shop;human.shop=[];ai.hand=[reward];human.hand=[];
  ai.gold=0;ai.tavernTier=5;ai.heroPowerId=null;ai.trinketIds=[];ai.spellShop=null;ai.additionalSpellShop=[];ai.freeRefreshes=0;
  state.round=9;state.lobbySystemsEnabled=false;state.systemEventId=null;
  for(const p of state.players)p.isHuman=false;
  const timing:AiGoldenTouchTimingObservation[]=[];
  const before=JSON.stringify(state);
  const observed=advanceHeadlessGameWithRecruitFlowDiagnostics(state,()=>{},false,false,undefined,r=>timing.push(r));
  assert.equal(JSON.stringify(state),before);
  assert.deepEqual(observed,advanceHeadlessGame(state));
  const decision=timing.find(r=>r.spellId===reward.instanceId);assert.ok(decision);
  assert.deepEqual(decision.projectedOffers.map(x=>x.instanceId),offerIds);
  assert.ok(decision.projectedOffers.every(x=>!x.canBuy&&x.quote?.cost===3));
  assert.equal(decision.castCount,1);assert.ok(offerIds.includes(decision.chosenShopMatchId!));
  assert.ok(decision.sideEffectFields.includes("board")); // Nala's actual buff matters even if the target is never bought.
  assert.ok(state.players[1].shop.every(c=>!c.golden));
});

// v130: retain the exact old prints in old matches; new Futurefin remains a
// Tier 7 member, and Expert Aviator is absent from the active shared roster.
const OLD_FUTUREFIN="BG34_145",RETIRED_AVIATOR="BG34_140";
function futurefinLobby(version:PlayableRosterVersion){
  let state=createLobbyGame(43,undefined,FROSTLAMP_SEASON_ID,version);
  assert.equal(state.systemEventId,"system-event-norgannon");assert.ok(state.activeTribes.includes("murloc"));
  const offer=state.pendingInteraction;assert.ok(offer?.kind==="heroChoice");
  state=gameReducer(state,{type:"RESOLVE_INTERACTION",interactionId:offer.interactionId,optionInstanceId:offer.optionIds[0]});
  state.players[0].heroPowerId=null;state.players[0].trinketIds=[];return state;
}
test("v130 current Futurefin replaces exactly its historical Tier 7 print; Aviator retires only in new matches",()=>{
  const d=getMinionDefinition(S15_FUTUREFIN_ID);
  assert.deepEqual([d.cardId,d.goldenCardId,d.name,d.tier,d.attack,d.health,d.tribes,d.collectible,d.effectSupport],
    ["BG34_145","BG34_145_G","未来鱼人",7,17,23,["murloc"],false,"complete"]);
  assert.deepEqual([getMinionDefinition(OLD_FUTUREFIN).attack,getMinionDefinition(OLD_FUTUREFIN).health],[7,13]);
  assert.equal(getMinionDefinition(RETIRED_AVIATOR).health,4);
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(43,undefined,season,S15_V129_ROSTER_VERSION),now=createGame(43,undefined,season,S15_V130_ROSTER_VERSION);
    assert.equal(old.pool[RETIRED_AVIATOR],15);assert.equal(old.pool[OLD_FUTUREFIN],0);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[S15_FUTUREFIN_ID]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)).sort(),[RETIRED_AVIATOR,OLD_FUTUREFIN].sort());
    assert.equal(now.pool[S15_FUTUREFIN_ID],0);assert.equal(now.pool[OLD_FUTUREFIN],undefined);
    assert.deepEqual(now.spellPool,old.spellPool);
    assert.deepEqual(minionDefinitionsForSeason(season,S15_V130_ROSTER_VERSION).filter(m=>m.cardId===OLD_FUTUREFIN).map(m=>m.id),[S15_FUTUREFIN_ID]);
    assert.ok(!minionDefinitionsForSeason(season,S15_V130_ROSTER_VERSION).some(m=>m.cardId===RETIRED_AVIATOR));
    assert.deepEqual(restoreSave(old).pool,old.pool);assert.deepEqual(restoreSave(now).pool,now.pool);
    const invalidOld=structuredClone(old);invalidOld.pool[S15_FUTUREFIN_ID]=1;assert.equal(normalizePersistedGameState(invalidOld),null);
    for(const id of [OLD_FUTUREFIN,RETIRED_AVIATOR]){
      const wrong=structuredClone(now);wrong.pool[id]=0;assert.equal(normalizePersistedGameState(wrong),null);
    }
    const invalidNormal=structuredClone(now);invalidNormal.pool[S15_FUTUREFIN_ID]=1;assert.equal(normalizePersistedGameState(invalidNormal),null);
  }
  const oldTier7=tierSevenDefinitionsForRosterVersion(S15_V129_ROSTER_VERSION),nowTier7=tierSevenDefinitionsForRosterVersion(S15_V130_ROSTER_VERSION);
  assert.deepEqual(nowTier7.map(m=>m.id),oldTier7.map(m=>m.id===OLD_FUTUREFIN?S15_FUTUREFIN_ID:m.id));
  assert.equal(nowTier7.filter(m=>m.cardId===OLD_FUTUREFIN).length,1);
  const old=futurefinLobby(S15_V129_ROSTER_VERSION),now=futurefinLobby(S15_V130_ROSTER_VERSION);
  assert.equal(old.pool[OLD_FUTUREFIN],5);assert.equal(now.pool[S15_FUTUREFIN_ID],5);
  assert.equal(now.pool[OLD_FUTUREFIN],undefined);assert.equal(now.pool[RETIRED_AVIATOR],undefined);
  assert.deepEqual(restoreSave(old).pool,old.pool);assert.deepEqual(restoreSave(now).pool,now.pool);
});
test("v130 Norgannon's shared Tier 7 stock and discovery use the new Futurefin, never both versions",()=>{
  for(const version of [S15_V129_ROSTER_VERSION,S15_V130_ROSTER_VERSION] as const){
    const target=version===S15_V130_ROSTER_VERSION?S15_FUTUREFIN_ID:OLD_FUTUREFIN;
    let state=futurefinLobby(version);
    assert.equal(refreshOnly(structuredClone(state),target,1,6).players[0].shop.length,0);
    state=refreshOnly(state,target,1,7);
    const offer=state.players[0].shop[0];assert.ok(offer&&offer.definitionId===target);
    assert.equal(offer.tier,7);assert.equal(offer.poolCopies,1);
    const before=state.pool[target];state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
    const owned=state.players[0].hand.find(c=>c.definitionId===target);
    assert.ok(owned?.kind==="minion");assert.equal(owned.poolCopies,1);assert.equal(state.pool[target],before);
    assert.deepEqual([owned.attack,owned.health],version===S15_V130_ROSTER_VERSION?[17,23]:[7,13]);
    assert.ok(restoreSave(state));
    const otherVersion=version===S15_V130_ROSTER_VERSION?S15_V129_ROSTER_VERSION:S15_V130_ROSTER_VERSION;
    const wrong=futurefinLobby(otherVersion);wrong.players[0].hand=[structuredClone(owned)];
    assert.equal(normalizePersistedGameState(wrong),null);
    // Real shared Norgannon Discover has one eligible pool copy.
    state=futurefinLobby(version);const p=state.players[0];p.tavernTier=6;
    for(const d of tierSevenDefinitionsForRosterVersion(version))state.pool[d.id]=d.id===target?1:0;
    const template=p.shop[0];assert.ok(template);
    p.hand=[{...template,kind:"tripleReward",instanceId:"v130-tier7-reward",definitionId:"triple-reward",cardId:"TB_BaconShop_Triples_01",name:"三连奖励",tier:7,description:"发现一个 7 级随从。",attack:0,health:0,poolCopies:0,grantsTripleReward:false}];
    state=gameReducer(state,{type:"PLAY_HAND_CARD",cardInstanceId:"v130-tier7-reward"});
    const result=state.pendingInteraction;assert.ok(result?.kind==="discover");
    assert.deepEqual(result.options.map(c=>[c.definitionId,c.tier,c.poolCopies]),[[target,7,1]]);
    assert.ok(restoreSave(state));
  }
});
test("v130 non-Norgannon real generated Tier 7 mission reward can be new Futurefin with zero pool ownership",()=>{
  const seed=1282081;let state=createGame(seed,undefined,FROSTLAMP_SEASON_ID,S15_V130_ROSTER_VERSION);
  assert.ok(state.activeTribes.includes("murloc")&&state.activeTribes.includes("beast"));
  state.players[0].heroPowerId=null;state.players[0].trinketIds=[];
  state=buyCopies(state,S15_LOTI_ID,3);state=playMinion(state,S15_LOTI_ID);
  state=buyCopies(state,"BG35_801");state=playMinion(state,"BG35_801");
  state.players[1].board=[state.players[0].board.pop()!];
  state.players[0].hand=state.players[0].hand.filter(c=>c.kind!=="tripleReward");
  loti(state).effectCounters={[LOTI_DAMAGE_COUNTER]:39};loti(state).attack=1;loti(state).health=1;
  prepareTravelFight(state,100,1);
  state=restoreSave(gameReducer(state,{type:"END_TURN"}));
  const rewards=state.players[0].hand.filter((c):c is Extract<GameState["players"][number]["hand"][number],{kind:"minion"}>=>c.kind==="minion"&&c.tier===7);
  assert.equal(rewards.length,2);
  assert.ok(rewards.every(c=>c.poolCopies===0&&!c.golden&&!c.grantsTripleReward&&c.definitionId!==OLD_FUTUREFIN));
  assert.equal(state.pool[S15_FUTUREFIN_ID],0);
  const newReward=rewards.find(c=>c.definitionId===S15_FUTUREFIN_ID);assert.ok(newReward);
  assert.deepEqual([newReward.attack,newReward.health],[17,23]);
  const wrong=createGame(seed,undefined,FROSTLAMP_SEASON_ID,S15_V129_ROSTER_VERSION);wrong.players[0].hand=[structuredClone(newReward)];
  assert.equal(normalizePersistedGameState(wrong),null);
});
test("v130 normal and Golden Futurefin grant their current stats to leftmost hand minion, skipping spells and preserving save",()=>{
  for(const n of [1,3]){
    let state=futurefinLobby(S15_V130_ROSTER_VERSION);
    state=refreshOnly(state,S15_FUTUREFIN_ID,n,7);
    for(let i=0;i<n;i++)state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
    const reward=state.players[0].hand.find(c=>c.definitionId===S15_FUTUREFIN_ID);
    assert.ok(reward?.kind==="minion");
    const golden=n===3;
    assert.deepEqual([reward.attack,reward.health,reward.golden],[golden?34:17,golden?46:23,golden]);
    state=playMinion(state,S15_FUTUREFIN_ID);
    state.players[0].hand=state.players[0].hand.filter(c=>c.kind!=="tripleReward");
    state=buyCopies(state,"BG35_801");state=buyCopies(state,"BG35_801");
    // Two normal copies, no Triple. A spell in the very first slot is not a minion.
    const p=state.players[0],holding=p.hand.filter(c=>c.kind==="minion");
    assert.equal(holding.length,2);assert.ok(holding[0].kind==="minion"&&holding[1].kind==="minion");
    p.hand.unshift({kind:"bloodGem",instanceId:"v130-futurefin-gem",definitionId:"blood-gem",cardId:"BG20_GEM",name:"鲜血宝石",description:"使一个友方随从获得+1/+1。",spellFamily:"bloodGem"});
    const a=holding[0],b=holding[1],beforeA=[a.attack,a.health],beforeB=[b.attack,b.health];
    const enemy=state.players[1],source=p.board.find(c=>c.definitionId===S15_FUTUREFIN_ID)!;
    source.attack+=2;source.health+=4;
    const gainA=source.attack*(golden?2:1),gainH=source.health*(golden?2:1);
    enemy.board=[{...structuredClone(source),instanceId:"v130-futurefin-wall",definitionId:"BG35_801",cardId:"BG35_801",tier:1,attack:100,health:100,golden:false,poolCopies:0,poolCopiesByDefinitionId:{}}];
    prepareTravelFight(state,100,100);
    state.lobbySystemsEnabled=true;state.systemEventId="system-event-norgannon";
    state=restoreSave(gameReducer(state,{type:"END_TURN"}));
    const end=state.players[0],first=end.hand.find(c=>c.instanceId===a.instanceId),second=end.hand.find(c=>c.instanceId===b.instanceId);
    assert.ok(first?.kind==="minion"&&second?.kind==="minion");
    assert.deepEqual([first.attack,first.health],[beforeA[0]+gainA,beforeA[1]+gainH]);
    assert.deepEqual([second.attack,second.health],beforeB);
    assert.ok(end.hand.some(c=>c.instanceId==="v130-futurefin-gem"));
  }
});
test("v130 retired Expert Aviator cannot be recruited or restored in new match, historical match still uses old print",()=>{
  let old=createGame(43,undefined,FROSTLAMP_SEASON_ID,S15_V129_ROSTER_VERSION);
  old=buyCopies(old,RETIRED_AVIATOR);const card=old.players[0].hand.find(c=>c.definitionId===RETIRED_AVIATOR);
  assert.ok(card?.kind==="minion"&&card.tier===2&&card.health===4);
  assert.ok(restoreSave(old));
  let now=createGame(43,undefined,FROSTLAMP_SEASON_ID,S15_V130_ROSTER_VERSION);
  now=refreshOnly(now,RETIRED_AVIATOR,1,2);assert.equal(now.players[0].shop.length,0);
  // The isolated refresh-only helper intentionally inserted the forbidden stock.
  assert.equal(normalizePersistedGameState(now),null);
  now=createGame(43,undefined,FROSTLAMP_SEASON_ID,S15_V130_ROSTER_VERSION);now.players[0].hand=[structuredClone(card)];
  assert.equal(normalizePersistedGameState(now),null);
});
test("v130 native AI buys the updated Futurefin and realizes the real hand growth",()=>{
  let state=futurefinLobby(S15_V130_ROSTER_VERSION);
  state=buyCopies(state,"BG35_801");
  state=refreshOnly(state,S15_FUTUREFIN_ID,1,7);
  const human=state.players[0],ai=state.players[1],offer=human.shop[0];
  const target=human.hand.find(c=>c.definitionId==="BG35_801");
  assert.ok(target?.kind==="minion"&&offer?.definitionId===S15_FUTUREFIN_ID);
  const start=[target.attack,target.health];
  state.round=12;target.playableFromRound=13;
  human.shop=[];human.hand=[];ai.board=[];ai.shop=[offer];ai.hand=[target];ai.gold=3;ai.tavernTier=7;
  ai.heroPowerId=null;ai.trinketIds=[];ai.spellShop=null;ai.additionalSpellShop=[];ai.freeRefreshes=0;ai.health=40;ai.armor=0;
  const settled=gameReducer(state,{type:"END_TURN"}),after=settled.players[1];
  const futurefin=after.board.find(c=>c.instanceId===offer.instanceId),held=after.hand.find(c=>c.instanceId===target.instanceId);
  assert.ok(futurefin?.definitionId===S15_FUTUREFIN_ID&&held?.kind==="minion");
  assert.deepEqual([held.attack,held.health],[start[0]+17,start[1]+23]);
  for(const p of state.players)p.isHuman=false;
  const seen:AiFuturefinGrant[]=[];
  const actual=advanceHeadlessGameWithRecruitFlowDiagnostics(state,()=>{},false,false,undefined,undefined,r=>seen.push(r));
  assert.deepEqual(actual,advanceHeadlessGame(state));
  const observed=seen.find(r=>r.sourceId===offer.instanceId);assert.ok(observed);
  assert.deepEqual([observed.targetId,observed.expectedAttack,observed.expectedHealth,observed.actualAttack,observed.actualHealth],[target.instanceId,17,23,17,23]);
});

const SCHOLAR_BANANA="tavern-spell-tavern-dish-banana",SCHOLAR_ARROW="tavern-spell-pointy-arrow";
function bloodfinState(copies=1){
  let state=createGame(43,undefined,FROSTLAMP_SEASON_ID,S15_V131_ROSTER_VERSION);
  assert.ok(state.activeTribes.includes("murloc"));
  state.players[0].heroPowerId=null;state.players[0].trinketIds=[];
  state=buyCopies(state,S15_BLOODFIN_SCHOLAR_ID,copies);state=playMinion(state,S15_BLOODFIN_SCHOLAR_ID);
  state.players[0].hand=state.players[0].hand.filter(c=>c.kind!=="tripleReward");
  state=buyCopies(state,"BG35_801");state=playMinion(state,"BG35_801");
  state.players[1].board=[state.players[0].board.pop()!];
  prepareTravelFight(state,100,100);
  return state;
}
test("v131 Bloodfin Scholar adds one real recruit and preserves historical Tier 7, spell and save eligibility",()=>{
  const d=getMinionDefinition(S15_BLOODFIN_SCHOLAR_ID);
  assert.deepEqual([d.cardId,d.goldenCardId,d.name,d.tier,d.attack,d.health,d.tribes,d.effectSupport],
    ["BG37_023","BG37_023_G","血鳍智者",5,6,8,["murloc"],"complete"]);
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(43,undefined,season,S15_V130_ROSTER_VERSION),now=createGame(43,undefined,season,S15_V131_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[S15_BLOODFIN_SCHOLAR_ID]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)),[]);
    assert.ok(now.pool[S15_BLOODFIN_SCHOLAR_ID]>0);assert.deepEqual(now.spellPool,old.spellPool);
    assert.deepEqual(tierSevenDefinitionsForRosterVersion(S15_V131_ROSTER_VERSION),tierSevenDefinitionsForRosterVersion(S15_V130_ROSTER_VERSION));
    assert.equal(now.pool[S15_FUTUREFIN_ID],0);assert.ok(!Object.hasOwn(now.pool,RETIRED_AVIATOR));
    assert.ok(restoreSave(now));assert.ok(restoreSave(old));
    const wrong=structuredClone(old);wrong.pool[S15_BLOODFIN_SCHOLAR_ID]=1;assert.equal(normalizePersistedGameState(wrong),null);
    const invalid=structuredClone(now);invalid.pool[S15_FUTUREFIN_ID]=1;assert.equal(normalizePersistedGameState(invalid),null);
    assert.equal(refreshOnly(structuredClone(now),S15_BLOODFIN_SCHOLAR_ID,1,4).players[0].shop.length,0);
  }
  const closed=Array.from({length:20},(_,i)=>createGame(i+1,undefined,FROSTLAMP_SEASON_ID,S15_V131_ROSTER_VERSION)).find(s=>!s.activeTribes.includes("murloc"));assert.ok(closed);
  assert.equal(closed.pool[S15_BLOODFIN_SCHOLAR_ID],0);
});
test("v131 ordinary and Golden Bloodfin cast the physical leftmost Tavern spell on themselves and retain both originals",()=>{
  for(const count of [1,3]){
    let state=bloodfinState(count);
    state=buyMissionSpell(state,SCHOLAR_BANANA);state=buyMissionSpell(state,SCHOLAR_ARROW);
    state=buyCopies(state,"BG35_801");state=playMinion(state,"BG35_801");
    const p=state.players[0],scholar=p.board.find(c=>c.definitionId===S15_BLOODFIN_SCHOLAR_ID)!;
    const ally=p.board.find(c=>c!==scholar)!;assert.ok(scholar&&ally);
    const held=p.hand.filter(c=>c.kind==="tavernSpell");assert.deepEqual(held.map(c=>c.definitionId),[SCHOLAR_BANANA,SCHOLAR_ARROW]);
    p.hand.unshift({kind:"bloodGem",instanceId:"v131-gem",definitionId:"blood-gem",cardId:"BG20_GEM",name:"鲜血宝石",description:"使一个友方随从获得+1/+1。",spellFamily:"bloodGem"});
    const stats=[scholar.attack,scholar.health],allyStats=[ally.attack,ally.health],castCount=p.tavernSpellsCastThisTurn;
    const copies=count===3?2:1;assert.equal(scholar.golden,count===3);
    state=restoreSave(gameReducer(state,{type:"END_TURN"}));
    const end=state.players[0],after=end.board.find(c=>c.instanceId===scholar.instanceId)!;
    const allyAfter=end.board.find(c=>c.instanceId===ally.instanceId)!;
    assert.deepEqual([after.attack,after.health],[stats[0]+2*copies,stats[1]+2*copies]);
    assert.deepEqual([allyAfter.attack,allyAfter.health],allyStats);
    assert.equal(end.tavernSpellsCastThisTurn-castCount,copies);
    assert.deepEqual(end.hand.filter(c=>c.kind==="tavernSpell").map(c=>c.instanceId),held.map(c=>c.instanceId));
    assert.ok(end.hand.some(c=>c.instanceId==="v131-gem"));
  }
});
test("v131 Bloodfin does not skip an uncastable leftmost spell or create a fake cast",()=>{
  let state=bloodfinState();state=buyMissionSpell(state,"tavern-spell-slaughter");state=buyMissionSpell(state,SCHOLAR_BANANA);
  const p=state.players[0],before=p.tavernSpellsCastThisTurn,ids=p.hand.map(c=>c.instanceId),source=p.board[0],stats=[source.attack,source.health];
  state=restoreSave(gameReducer(state,{type:"END_TURN"}));const after=state.players[0],s=after.board.find(c=>c.instanceId===source.instanceId)!;
  assert.equal(after.tavernSpellsCastThisTurn,before);assert.deepEqual(after.hand.map(c=>c.instanceId),ids);
  assert.deepEqual([s.attack,s.health],stats);
});
test("v131 Bloodfin falls back to the only legal non-self target and never consumes the physical spell",()=>{
  let state=bloodfinState();
  state=buyCopies(state,S15_CRYPT_CRAWLER_ID);state=playMinion(state,S15_CRYPT_CRAWLER_ID);
  state=buyMissionSpell(state,"tavern-spell-slaughter");
  const p=state.players[0],target=p.board.find(c=>c.definitionId===S15_CRYPT_CRAWLER_ID)!,spell=p.hand[0],source=p.board.find(c=>c.definitionId===S15_BLOODFIN_SCHOLAR_ID)!;
  assert.ok(target&&source&&spell.kind==="tavernSpell");const before=p.tavernSpellsCastThisTurn;
  state=restoreSave(gameReducer(state,{type:"END_TURN"}));const after=state.players[0];
  assert.ok(after.board.some(c=>c.instanceId===source.instanceId));assert.ok(!after.board.some(c=>c.instanceId===target.instanceId));
  assert.equal(after.tavernSpellsCastThisTurn-before,1);assert.ok(after.hand.some(c=>c.instanceId===spell.instanceId));
});
test("v131 Bloodfin copied Discover resolves automatically, with real pool ownership and no pending human choice",()=>{
  let state=bloodfinState();state=buyMissionSpell(state,"tavern-spell-new-sprout");
  const p=state.players[0],held=p.hand[0],before=p.tavernSpellsCastThisTurn;
  const id="BG35_801";for(const key of Object.keys(state.pool))state.pool[key]=0;state.pool[id]=1;
  assert.ok(held.kind==="tavernSpell");
  state=restoreSave(gameReducer(state,{type:"END_TURN"}));const end=state.players[0];
  assert.equal(state.pendingInteraction,null);
  const reward=end.hand.find(c=>c.kind==="minion"&&c.definitionId===id);
  assert.ok(reward?.kind==="minion"&&reward.poolCopies===1);assert.equal(state.pool[id],0);
  assert.ok(end.hand.some(c=>c.instanceId===held.instanceId));assert.equal(end.tavernSpellsCastThisTurn-before,1);
});
test("v131 native AI with Bloodfin preserves an actual held stat spell, casts another, and settles the copied resource",()=>{
  let state=bloodfinState();state=buyMissionSpell(state,SCHOLAR_BANANA);state=buyMissionSpell(state,SCHOLAR_ARROW);
  const human=state.players[0],ai=state.players[1],source=human.board[0],held=human.hand.filter(c=>c.kind==="tavernSpell");
  assert.deepEqual(held.map(c=>c.definitionId),[SCHOLAR_BANANA,SCHOLAR_ARROW]);
  human.board=[];human.hand=[];human.shop=[];human.spellShop=null;human.additionalSpellShop=[];human.gold=0;
  ai.board=[source];ai.hand=held;ai.shop=[];ai.spellShop=null;ai.additionalSpellShop=[];ai.gold=0;ai.freeRefreshes=0;ai.tavernTier=5;
  ai.heroPowerId=null;ai.trinketIds=[];state.round=10;
  const before=[source.attack,source.health];
  const settled=gameReducer(state,{type:"END_TURN"}),after=settled.players[1],scholar=after.board.find(c=>c.instanceId===source.instanceId)!;
  assert.deepEqual([scholar.attack,scholar.health],[before[0]+6,before[1]+2]);
  assert.ok(after.hand.some(c=>c.instanceId===held[0].instanceId));assert.ok(!after.hand.some(c=>c.instanceId===held[1].instanceId));
  for(const seat of state.players)seat.isHuman=false;
  const copied:AiBloodfinCopy[]=[];
  const observed=advanceHeadlessGameWithRecruitFlowDiagnostics(state,()=>{},false,false,undefined,undefined,undefined,r=>copied.push(r));
  assert.deepEqual(observed,advanceHeadlessGame(state));
  const actual=copied.find(r=>r.sourceId===source.instanceId);assert.ok(actual);
  assert.deepEqual([actual.heldId,actual.targetId,actual.actualCasts,actual.originalStillHeld,actual.sourceAttackDelta,actual.sourceHealthDelta],
    [held[0].instanceId,source.instanceId,1,true,2,2]);
});
test("v131 Golden Bloodfin and Drakkari resolve four real copies even with a full hand",()=>{
  let state=bloodfinState(3);state=buyCopies(state,"BG26_ICC_901");state=playMinion(state,"BG26_ICC_901");
  state=buyMissionSpell(state,SCHOLAR_BANANA);
  const p=state.players[0],source=p.board.find(c=>c.definitionId===S15_BLOODFIN_SCHOLAR_ID)!;
  assert.ok(source.golden);const held=p.hand[0];assert.ok(held.kind==="tavernSpell");
  for(let i=0;i<9;i++)p.hand.push({kind:"bloodGem",instanceId:"v131-full-gem-"+i,definitionId:"blood-gem",cardId:"BG20_GEM",name:"鲜血宝石",description:"使一个友方随从获得+1/+1。",spellFamily:"bloodGem"});
  const before=[source.attack,source.health],casts=p.tavernSpellsCastThisTurn,cardPlayed=p.cardsPlayedThisTurn;
  state=restoreSave(gameReducer(state,{type:"END_TURN"}));const end=state.players[0],after=end.board.find(c=>c.instanceId===source.instanceId)!;
  assert.deepEqual([after.attack,after.health],[before[0]+8,before[1]+8]);assert.equal(end.tavernSpellsCastThisTurn-casts,4);
  assert.equal(end.cardsPlayedThisTurn,cardPlayed);assert.equal(end.hand.length,10);assert.equal(end.hand[0].instanceId,held.instanceId);
});
test("v131 native AI actually purchases and plays Bloodfin Scholar when a legal board slot exists",()=>{
  let state=bloodfinState();state=refreshOnly(state,S15_BLOODFIN_SCHOLAR_ID,1,5);
  const human=state.players[0],ai=state.players[1],offer=human.shop[0];assert.ok(offer?.definitionId===S15_BLOODFIN_SCHOLAR_ID);
  human.shop=[];human.gold=0;ai.board=[];ai.hand=[];ai.shop=[offer];ai.spellShop=null;ai.additionalSpellShop=[];ai.gold=3;
  ai.heroPowerId=null;ai.trinketIds=[];ai.tavernTier=5;ai.freeRefreshes=0;state.round=10;
  const end=gameReducer(state,{type:"END_TURN"}).players[1];
  assert.ok(end.board.some(c=>c.instanceId===offer.instanceId));assert.equal(end.gold,0);
});

test("v131 Bloodfin timing observer captures a physical pre-purchase spell and actual receipt without changing the turn",()=>{
  let state=bloodfinState();
  state=buyMissionSpell(state,SCHOLAR_BANANA);
  state=refreshOnly(state,S15_BLOODFIN_SCHOLAR_ID,1,5);
  const human=state.players[0],ai=state.players[1],offer=human.shop[0],held=human.hand.find(c=>c.definitionId===SCHOLAR_BANANA)!;
  assert.ok(offer?.definitionId===S15_BLOODFIN_SCHOLAR_ID&&held.kind==="tavernSpell");
  human.shop=[];human.hand=[];human.gold=0;
  ai.hand=[held];ai.shop=[offer];ai.spellShop=null;ai.additionalSpellShop=[];ai.gold=3;
  ai.heroPowerId=null;ai.trinketIds=[];ai.tavernTier=5;ai.freeRefreshes=0;state.round=10;
  for(const p of state.players)p.isHuman=false;
  const timing:import("../lib/game/engine.ts").AiBloodfinTiming[]=[],flows:import("../lib/game/engine.ts").AiRecruitFlowRow[]=[];
  const original=structuredClone(state);
  const result=advanceHeadlessGameWithRecruitFlowDiagnostics(state,r=>flows.push(r),false,false,undefined,undefined,undefined,undefined,r=>timing.push(r));
  assert.deepEqual(result,advanceHeadlessGame(state));assert.deepEqual(state,original);
  const row=timing.find(r=>r.seat===ai.id&&r.spellId===held.instanceId),flow=flows.find(r=>r.seat===ai.id);
  assert.ok(row&&flow);assert.equal(row.handSize,1);assert.deepEqual(row.boardSources,[]);assert.deepEqual(row.heldSources,[]);
  assert.deepEqual(row.offers,[{instanceId:offer.instanceId,gold:3,quote:{currency:"gold",cost:3,affordable:true},canBuy:true,openSlot:true,canReplace:false,rawPlayDamage:0}]);
  assert.ok(flow.purchases.slice(row.purchasesBefore).some(p=>p.instanceId===offer.instanceId));assert.ok(flow.afterEndTurn.board.some(c=>c.instanceId===offer.instanceId));
});

const LAUREATE=S15_AUREATE_LAUREATE_ID;
function laureateState(){
  const s=createGame(1,undefined,FROSTLAMP_SEASON_ID,S15_V132_ROSTER_VERSION);
  assert.ok(s.activeTribes.includes("pirate"));
  return s;
}
function assertPrintedLaureate(c:BoardMinionInstance,stock:number){
  assert.deepEqual([c.definitionId,c.cardId,c.tier,c.golden,c.attack,c.health,c.divineShield,c.grantsTripleReward,c.poolCopies],
    [LAUREATE,"BG32_236_G",1,true,2,2,true,false,stock]);
}
test("v132 only-Golden Aureate Laureate replaces the old print, retains historical matches and rules",()=>{
  const d=getMinionDefinition(LAUREATE);
  assert.deepEqual([d.cardId,d.goldenCardId,d.name,d.tier,d.attack,d.health,d.alwaysGolden,d.canTriple,d.battlecry,d.tribes],
    ["BG32_236","BG32_236_G","夺金健将",1,2,2,true,false,undefined,["pirate"]]);
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(1,undefined,season,S15_V131_ROSTER_VERSION),now=createGame(1,undefined,season,S15_V132_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[LAUREATE]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)),["BG32_236"]);
    assert.deepEqual(tierSevenDefinitionsForRosterVersion(S15_V132_ROSTER_VERSION),tierSevenDefinitionsForRosterVersion(S15_V131_ROSTER_VERSION));
    assert.deepEqual(now.spellPool,old.spellPool);assert.ok(restoreSave(old));assert.ok(restoreSave(now));
    const wrong=structuredClone(old);wrong.pool[LAUREATE]=1;assert.equal(normalizePersistedGameState(wrong),null);
    const stale=structuredClone(now);stale.pool.BG32_236=1;assert.equal(normalizePersistedGameState(stale),null);
  }
  const off=createGame(2,undefined,FROSTLAMP_SEASON_ID,S15_V132_ROSTER_VERSION);
  assert.ok(!off.activeTribes.includes("pirate"));assert.equal(off.pool[LAUREATE],0);
  assert.equal(getMinionDefinition("BG32_236").battlecry?.[0]?.kind,"makeSelfGolden");
});
test("v132 three physical Aureate Laureates buy/play independently, no Triple Reward, return exactly one stock each",()=>{
  let state=refreshOnly(laureateState(),LAUREATE,3,1);
  const offers=state.players[0].shop.slice();assert.equal(offers.length,3);
  for(const c of offers)assertPrintedLaureate(c,1);
  assert.equal(state.pool[LAUREATE],0);
  for(let i=0;i<3;i++){
    state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
    const c=state.players[0].hand.find(c=>c.instanceId===offers[i].instanceId);assert.ok(c?.kind==="minion");assertPrintedLaureate(c,1);
    state=playMinion(state,LAUREATE);
    assert.equal(state.players[0].board.length,i+1);
    assert.ok(!state.players[0].hand.some(c=>c.kind==="tripleReward"));
  }
  assert.deepEqual(state.players[0].board.map(c=>c.instanceId),offers.map(c=>c.instanceId));
  state=restoreSave(state);const before=state.players[0].gold;
  for(let i=1;i<=3;i++){state=restoreSave(gameReducer(state,{type:"SELL_MINION",boardIndex:0}));assert.equal(state.pool[LAUREATE],i);}
  assert.equal(state.players[0].gold,before+3);
});
test("v132 Golden Arena does not double the already-Golden 2/2 or provide a reward",()=>{
  const s=laureateState();s.players[0].systemEventCounters.goldenArenaActive=1;
  let state=refreshOnly(s,LAUREATE,1,1);assertPrintedLaureate(state.players[0].shop[0],1);
  state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});state=playMinion(state,LAUREATE);
  assertPrintedLaureate(state.players[0].board[0],1);assert.ok(!state.players[0].hand.some(c=>c.kind==="tripleReward"));
});
test("v132 stale normal, counterfeit reward and duplicate stock Laureate saves are rejected",()=>{
  const state=refreshOnly(laureateState(),LAUREATE,1,1);assert.ok(restoreSave(state));
  for(const patch of [{golden:false},{cardId:"BG32_236"},{grantsTripleReward:true},{poolCopies:3}]){
    const invalid=structuredClone(state);Object.assign(invalid.players[0].shop[0],patch);
    assert.equal(normalizePersistedGameState(invalid),null);
  }
});
test("v132 native AI buy uses the actual Golden-only entity, no triple reward, no duplicate stock",()=>{
  const state=refreshOnly(laureateState(),LAUREATE,1,1);
  const human=state.players[0],ai=state.players[1],offer=human.shop[0];human.shop=[];human.gold=0;
  ai.board=[];ai.hand=[];ai.shop=[offer];ai.gold=3;ai.tavernTier=1;ai.spellShop=null;ai.additionalSpellShop=[];ai.freeRefreshes=0;
  ai.heroPowerId=null;ai.trinketIds=[];state.round=1;
  for(const p of state.players)p.isHuman=false;
  const flows:import("../lib/game/engine.ts").AiRecruitFlowRow[]=[];
  const observed=advanceHeadlessGameWithRecruitFlowDiagnostics(state,r=>flows.push(r));
  assert.deepEqual(observed,advanceHeadlessGame(state));
  const flow=flows.find(x=>x.seat===ai.id)!;
  assert.ok(flow.purchases.some(c=>c.instanceId===offer.instanceId&&c.cost===3));
  const card=observed.players[1].board.find(c=>c.instanceId===offer.instanceId)!;
  assert.ok(card);assertPrintedLaureate(card,1);
  assert.ok(!observed.players[1].hand.some(c=>c.kind==="tripleReward"));
});
test("v132 first-purchase generated Golden-only copy has no shared stock ownership or reward",()=>{
  let state=laureateState();
  state.lobbySystemsEnabled=true;state.systemEventId="system-event-buy-one-get-one";
  state=refreshOnly(state,LAUREATE,1,1);
  const bought=state.players[0].shop[0];state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
  const copies=state.players[0].hand.filter((c):c is BoardMinionInstance=>c.kind==="minion"&&c.definitionId===LAUREATE);
  assert.equal(copies.length,2);assert.equal(copies[0].instanceId,bought.instanceId);assert.notEqual(copies[0].instanceId,copies[1].instanceId);
  assertPrintedLaureate(copies[0],1);assertPrintedLaureate(copies[1],0);
  state=playMinion(state,LAUREATE);state=playMinion(state,LAUREATE);
  assert.equal(state.players[0].board.length,2);assert.ok(!state.players[0].hand.some(c=>c.kind==="tripleReward"));
  state=gameReducer(state,{type:"SELL_MINION",boardIndex:1});assert.equal(state.pool[LAUREATE],0);
  state=gameReducer(state,{type:"SELL_MINION",boardIndex:0});assert.equal(state.pool[LAUREATE],1);
});
test("v132 native original-copy hero power cannot downgrade Laureate or invent additional stock",()=>{
  let state=refreshOnly(laureateState(),LAUREATE,1,1);
  state.lobbySystemsEnabled=true;
  const p=state.players[0];p.heroPowerId="hero-power-bg20_hero_280p5";p.heroPowerCounters={kurtrusBuys:2,kurtrusUsed:0};
  state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
  const copies=state.players[0].hand.filter((c):c is BoardMinionInstance=>c.kind==="minion"&&c.definitionId===LAUREATE);
  assert.equal(copies.length,2);assertPrintedLaureate(copies[0],1);assertPrintedLaureate(copies[1],0);
  assert.notEqual(copies[0].instanceId,copies[1].instanceId);
});
test("v132 Xyrella's native tavern shrink retains printed Golden identity and no reward",()=>{
  let state=refreshOnly(laureateState(),LAUREATE,1,1);
  state.lobbySystemsEnabled=true;const p=state.players[0];p.heroPowerId="hero-power-bg20_hero_101p";
  const offered=p.shop[0];state=gameReducer(state,{type:"ACTIVATE_HERO_POWER",targetInstanceId:offered.instanceId});
  const c=state.players[0].hand.find((x):x is BoardMinionInstance=>x.kind==="minion"&&x.instanceId===offered.instanceId);
  assert.ok(c);assertPrintedLaureate(c,1);
  state=playMinion(state,LAUREATE);assert.ok(!state.players[0].hand.some(c=>c.kind==="tripleReward"));
});
test("v132 ordinary discover draws a genuinely Golden-only entity, buys no fake extra stock",()=>{
  let state=laureateState();state=buyMissionSpell(state,"tavern-spell-new-sprout");
  const p=state.players[0],spell=p.hand.find(c=>c.definitionId==="tavern-spell-new-sprout")!;
  for(const id of Object.keys(state.pool))state.pool[id]=0;state.pool[LAUREATE]=1;
  state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:spell.instanceId});
  const pending=state.pendingInteraction;
  assert.ok(pending?.kind==="discover");
  const card=pending.options.find((c):c is BoardMinionInstance=>c.kind==="minion"&&c.definitionId===LAUREATE)!;
  assert.ok(card);assertPrintedLaureate(card,1);
  state=gameReducer(state,{type:"RESOLVE_INTERACTION",interactionId:pending.interactionId,optionInstanceId:card.instanceId});
  const chosen=state.players[0].hand.find((c):c is BoardMinionInstance=>c.kind==="minion"&&c.instanceId===card.instanceId)!;
  assert.ok(chosen);assertPrintedLaureate(chosen,1);assert.equal(state.pool[LAUREATE],0);
  state=playMinion(state,LAUREATE);assert.ok(!state.players[0].hand.some(c=>c.kind==="tripleReward"));
});

function v133GrowthFixture(count=1,drakkari=false,extraTribe?:"undead"|"pirate"){
  let state=eligibleRotationState(S15_TIMELESS_MOUNT_ID,S15_V133_ROSTER_VERSION);
  if(extraTribe){const fixture=Array.from({length:30},(_,i)=>createGame(i+1,undefined,FROSTLAMP_SEASON_ID,S15_V133_ROSTER_VERSION)).find(s=>s.activeTribes.includes("dragon")&&s.activeTribes.includes(extraTribe));assert.ok(fixture);state=fixture;}
  state.players[0].heroPowerId=null;state.players[0].trinketIds=[];state.lobbySystemsEnabled=false;
  state=buyCopies(state,S15_TIMELESS_MOUNT_ID,count);state=playMinion(state,S15_TIMELESS_MOUNT_ID);
  state.players[0].hand=state.players[0].hand.filter(c=>c.kind!=="tripleReward");
  if(drakkari){state=buyCopies(state,"BG26_ICC_901");state=playMinion(state,"BG26_ICC_901");}
  state=buyCopies(state,"BG35_801");state=playMinion(state,"BG35_801");
  state.players[1].board=[state.players[0].board.pop()!];prepareTravelFight(state,100,100);
  return state;
}
function mount133(state:GameState){return state.players[0].board.find(c=>c.definitionId===S15_TIMELESS_MOUNT_ID)!;}
test("v133 active Dragon growth spells and mount replace only the intended pool",()=>{
  const d=getMinionDefinition(S15_TIMELESS_MOUNT_ID);
  assert.deepEqual([d.cardId,d.goldenCardId,d.name,d.tier,d.attack,d.health,d.tribes],["BG37_304","BG37_304_G","越时坐骑",4,4,6,["dragon"]]);
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const seed=eligibleRotationState(S15_TIMELESS_MOUNT_ID).seed;
    const old=createGame(seed,undefined,season,S15_V132_ROSTER_VERSION),now=createGame(seed,undefined,season,S15_V133_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[S15_TIMELESS_MOUNT_ID]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)),["BG34_632"]);
    assert.deepEqual(Object.keys(now.spellPool).filter(k=>!Object.hasOwn(old.spellPool,k)),[S15_ECHOING_ROAR_ID,S15_DRAGONSTORM_ID]);
    assert.deepEqual(tierSevenDefinitionsForRosterVersion(S15_V133_ROSTER_VERSION),tierSevenDefinitionsForRosterVersion(S15_V132_ROSTER_VERSION));
    assert.ok(now.pool[S15_TIMELESS_MOUNT_ID]>0&&now.spellPool[S15_DRAGONSTORM_ID]>0&&now.spellPool[S15_ECHOING_ROAR_ID]>0);
    assert.ok(restoreSave(old));assert.ok(restoreSave(now));old.spellPool[S15_ECHOING_ROAR_ID]=1;assert.equal(normalizePersistedGameState(old),null);
  }
  const closed=createGame(1,undefined,FROSTLAMP_SEASON_ID,S15_V133_ROSTER_VERSION);
  assert.equal(closed.pool[S15_TIMELESS_MOUNT_ID],0);assert.equal(closed.spellPool[S15_DRAGONSTORM_ID],0);assert.ok(closed.spellPool[S15_ECHOING_ROAR_ID]>0);
  for(const id of [S15_ECHOING_ROAR_ID,S15_DRAGONSTORM_ID])assert.ok(tavernSpellGrantsStats(getTavernSpellDefinition(id)));
});
test("v133 real Echoing Roar and Dragonstorm accumulate separate attack-health bonuses at cast",()=>{
  let state=v133GrowthFixture();
  const id=mount133(state).instanceId,stats=[mount133(state).attack,mount133(state).health];
  state.players[0].tavernSpellAttackBonus=2;state.players[0].tavernSpellHealthBonus=1;
  state=castMissionSpell(state,S15_ECHOING_ROAR_ID,id);
  assert.deepEqual(recurringGrowthStats(mount133(state)),{attack:5,health:4});
  state.players[0].tavernSpellAttackBonus=0;state.players[0].tavernSpellHealthBonus=3;
  state=buyMissionSpell(state,S15_DRAGONSTORM_ID);
  const storm=state.players[0].hand.find(c=>c.definitionId===S15_DRAGONSTORM_ID)!;
  state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:storm.instanceId});
  assert.deepEqual(recurringGrowthStats(mount133(state)),{attack:7,health:9});
  assert.deepEqual([mount133(state).attack,mount133(state).health],stats);
  assert.ok(restoreSave(state));assert.match(mount133(state).description,/附魔.*\+7\/\+9/);
  state.players[0].tavernSpellAttackBonus=20;state.players[0].tavernSpellHealthBonus=20;
  state=restoreSave(gameReducer(state,{type:"END_TURN"}));
  assert.deepEqual([mount133(state).attack,mount133(state).health],[stats[0]+7,stats[1]+9]);
  assert.deepEqual(recurringGrowthStats(mount133(state)),{attack:7,health:9});
});
test("v133 golden mount gets the same enchantment pulse, Drakkari repeats it",()=>{
  let state=v133GrowthFixture(3,true);
  const before=[mount133(state).attack,mount133(state).health];
  state=castMissionSpell(state,S15_ECHOING_ROAR_ID,mount133(state).instanceId);
  assert.deepEqual(recurringGrowthStats(mount133(state)),{attack:3,health:3});assert.ok(mount133(state).golden);
  state=restoreSave(gameReducer(state,{type:"END_TURN"}));
  assert.deepEqual([mount133(state).attack,mount133(state).health],[before[0]+6,before[1]+6]);
});
test("v133 normal and Golden Timeless Mount generate actual Roars through Rally and Deathrattle",()=>{
  for(const copies of [1,3]){
    let state=v133GrowthFixture(copies);const source=mount133(state);
    state=gameReducer(state,{type:"END_TURN"});
    const spells=state.players[0].hand.filter(c=>c.kind==="tavernSpell"&&c.definitionId===S15_ECHOING_ROAR_ID);
    assert.equal(spells.length,copies===3?4:2);assert.equal(new Set(spells.map(s=>s.instanceId)).size,spells.length);
    assert.ok(state.players[0].board.some(c=>c.instanceId===source.instanceId));
  }
});
test("v133 normal triple preserves physically granted recurring effects exactly once",()=>{
  let state=v133GrowthFixture();
  state=castMissionSpell(state,S15_ECHOING_ROAR_ID,mount133(state).instanceId);
  state=buyCopies(state,S15_TIMELESS_MOUNT_ID,2);
  const golden=state.players[0].hand.find((c):c is BoardMinionInstance=>c.kind==="minion"&&c.definitionId===S15_TIMELESS_MOUNT_ID)!;
  assert.ok(golden.golden);assert.deepEqual(recurringGrowthStats(golden),{attack:3,health:3});
  assert.ok(restoreSave(state));
});
test("v133 save rejects unpaired or invalid recurring effect values",()=>{
  let state=v133GrowthFixture();
  state=castMissionSpell(state,S15_ECHOING_ROAR_ID,mount133(state).instanceId);
  for(const bad of [0,-1,1.5,Number.MAX_SAFE_INTEGER+1]){
    const copy=structuredClone(state);mount133(copy).effectCounters![RECURRING_GROWTH_ATTACK_COUNTER]=bad;assert.equal(normalizePersistedGameState(copy),null);
  }
  delete mount133(state).effectCounters![RECURRING_GROWTH_HEALTH_COUNTER];assert.equal(normalizePersistedGameState(state),null);
});

test("v133 Echoing Roar rejects an unowned shop offer and AI buys and casts on a real ally",()=>{
  let state=v133GrowthFixture();
  state=buyMissionSpell(state,S15_ECHOING_ROAR_ID);
  state=refreshOnly(state,S15_TIMELESS_MOUNT_ID,1,6);
  const p=state.players[0],roar=p.hand.find(c=>c.definitionId===S15_ECHOING_ROAR_ID)!;
  const unchanged=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:roar.instanceId,targetInstanceId:p.shop[0].instanceId});
  assert.equal(unchanged,state);
  // Reuse the actual shop spell purchase quote, no invented generated card.
  state=spellOnly(state,S15_ECHOING_ROAR_ID,4);
  const human=state.players[0],ai=state.players[1],spell=human.spellShop!,ally=ai.board[0];
  human.spellShop=null;ai.spellShop=spell;ai.shop=[];ai.hand=[];ai.gold=2;ai.tavernTier=4;ai.heroPowerId=null;ai.trinketIds=[];ai.freeRefreshes=0;
  const before=[ally.attack,ally.health];state=gameReducer(state,{type:"END_TURN"});
  const result=state.players[1].board.find(c=>c.instanceId===ally.instanceId)!;
  assert.ok(result);assert.equal(state.players[1].gold,0);
  assert.deepEqual(recurringGrowthStats(result),{attack:3,health:3});
  assert.deepEqual([result.attack,result.health],[before[0]+3,before[1]+3]);
});
test("v133 held Dragonstorm is not cast by AI when no Dragon is owned",()=>{
  let state=v133GrowthFixture();
  state=buyMissionSpell(state,S15_DRAGONSTORM_ID);
  const p=state.players[0],ai=state.players[1],storm=p.hand.find(c=>c.definitionId===S15_DRAGONSTORM_ID)!;
  p.hand=p.hand.filter(c=>c.instanceId!==storm.instanceId);ai.hand=[storm];ai.gold=0;ai.shop=[];ai.spellShop=null;ai.additionalSpellShop=[];
  assert.ok(!ai.board.some(c=>c.tribes.includes("dragon")||c.tribes.includes("all")));
  state=gameReducer(state,{type:"END_TURN"});
  assert.ok(state.players[1].hand.some(c=>c.instanceId===storm.instanceId));
});
test("v133 Assembly Line plain copy has no recurring counter or stale enchantment label",()=>{
  let state=v133GrowthFixture();const id=mount133(state).instanceId;
  state=castMissionSpell(state,S15_ECHOING_ROAR_ID,id);
  state=gameReducer(state,{type:"END_TURN"});
  state.lobbySystemsEnabled=true;state.systemEventId="system-event-assembly-line";
  state.players[0].systemEventCounters.assemblyLineTurns=2;
  state=gameReducer(state,{type:"CONTINUE"});
  const copied=state.players[0].hand.find((c):c is BoardMinionInstance=>c.kind==="minion"&&c.definitionId===S15_TIMELESS_MOUNT_ID&&c.instanceId!==id);
  assert.ok(copied);assert.deepEqual(recurringGrowthStats(copied),{attack:0,health:0});assert.doesNotMatch(copied.description,/附魔/);
  assert.deepEqual(recurringGrowthStats(mount133(state)),{attack:3,health:3});
});
test("v133 physical Double Stitch return and Magnetic transfer preserve recurring enchantment",()=>{
  let state=createGame(1,undefined,FROSTLAMP_SEASON_ID,S15_V133_ROSTER_VERSION);
  const sourceId="s15-BG_BOT_911",hostId="s15-BG32_172";
  state.players[0].heroPowerId=null;state.players[0].trinketIds=[];
  state=buyCopies(state,hostId);state=playMinion(state,hostId);
  state=buyCopies(state,sourceId);state=playMinion(state,sourceId);
  const source=state.players[0].board.find(c=>c.definitionId===sourceId)!;
  state=castMissionSpell(state,S15_ECHOING_ROAR_ID,source.instanceId);
  const trinket=ACTIVE_TRINKET_DEFINITIONS.find(c=>c.cardId==="BG35_MagicItem_838")!;
  state.round=9;state.players[0].gold=100;state.players[0].maxGold=100;
  state.pendingInteraction={kind:"trinketChoice",interactionId:"v133-stitch",playerId:state.players[0].id,sourceInstanceId:"v133-stitch-offer",trinketTier:trinket.tier,optionIds:[trinket.id]};
  state=gameReducer(state,{type:"RESOLVE_INTERACTION",interactionId:"v133-stitch",optionInstanceId:trinket.id});
  const stitch=state.players[0].hand.find(c=>c.kind==="spellcraft"&&c.cardId==="BG35_MagicItem_838t")!;
  assert.ok(stitch);
  state=gameReducer(state,{type:"CAST_SPELLCRAFT",cardInstanceId:stitch.instanceId,targetInstanceId:source.instanceId});
  const returned=state.players[0].hand.find((c):c is BoardMinionInstance=>c.kind==="minion"&&c.instanceId===source.instanceId)!;
  assert.deepEqual(recurringGrowthStats(returned),{attack:3,health:3});
  assert.ok(restoreSave(state));state.round=10;
  const host=state.players[0].board.find(c=>c.definitionId===hostId)!;
  state=gameReducer(state,{type:"MAGNETIZE_MINION",cardInstanceId:returned.instanceId,targetInstanceId:host.instanceId});
  const after=state.players[0].board.find(c=>c.instanceId===host.instanceId)!;
  assert.deepEqual(recurringGrowthStats(after),{attack:3,health:3});assert.match(after.description,/附魔.*\+3\/\+3/);
  assert.ok(!state.players[0].hand.some(c=>c.instanceId===source.instanceId));assert.ok(restoreSave(state));
});
test("v133 combat Roar generation obeys physical hand capacity",()=>{
  let state=v133GrowthFixture(3);
  state.players[0].hand=Array.from({length:9},(_,i)=>({kind:"bloodGem",instanceId:"v133-existing-"+i,definitionId:"blood-gem",cardId:"BG20_GEM",name:"鲜血宝石",description:"使一个友方随从获得+1/+1。",spellFamily:"bloodGem"}));
  state=gameReducer(state,{type:"END_TURN"});
  const p=state.players[0];assert.equal(p.hand.length,10);
  const roars=p.hand.filter(c=>c.kind==="tavernSpell"&&c.definitionId===S15_ECHOING_ROAR_ID);
  assert.equal(roars.length,1);assert.equal(p.hand.filter(c=>c.kind==="bloodGem").length,9);
});
test("v133 granted growth survives Ancient Soul hand death mission and golden text refresh",()=>{
  let state=v133GrowthFixture(1,false,"undead");
  const id="BG34_231";
  state=buyCopies(state,id);state=playMinion(state,id);
  const soul=state.players[0].board.find(c=>c.definitionId===id)!;
  state=castMissionSpell(state,S15_ECHOING_ROAR_ID,soul.instanceId);
  const trinket=ACTIVE_TRINKET_DEFINITIONS.find(c=>c.cardId==="BG35_MagicItem_838")!;
  state.round=9;state.players[0].gold=100;state.players[0].maxGold=100;
  state.pendingInteraction={kind:"trinketChoice",interactionId:"v133-soul-stitch",playerId:state.players[0].id,sourceInstanceId:"v133-soul-stitch-offer",trinketTier:trinket.tier,optionIds:[trinket.id]};
  state=gameReducer(state,{type:"RESOLVE_INTERACTION",interactionId:"v133-soul-stitch",optionInstanceId:trinket.id});
  const stitch=state.players[0].hand.find(c=>c.kind==="spellcraft"&&c.cardId==="BG35_MagicItem_838t")!;
  state=gameReducer(state,{type:"CAST_SPELLCRAFT",cardInstanceId:stitch.instanceId,targetInstanceId:soul.instanceId});
  const returned=state.players[0].hand.find((c):c is BoardMinionInstance=>c.kind==="minion"&&c.instanceId===soul.instanceId)!;
  assert.ok(returned);returned.ancientSoulFriendlyDeaths=14;
  state=gameReducer(state,{type:"END_TURN"});
  const golden=state.players[0].hand.find((c):c is BoardMinionInstance=>c.kind==="minion"&&c.instanceId===soul.instanceId)!;
  assert.ok(golden.golden);assert.deepEqual(recurringGrowthStats(golden),{attack:3,health:3});
  assert.match(golden.description,/附魔.*\+3\/\+3/);assert.ok(restoreSave(state));
});
test("v133 Bob raw opponent copy excludes enchanted recurring growth even on an always-golden print",()=>{
  let state=v133GrowthFixture(1,false,"pirate");
  state=buyCopies(state,LAUREATE);state=playMinion(state,LAUREATE);
  const actual=state.players[0].board.find(c=>c.definitionId===LAUREATE)!;
  state=castMissionSpell(state,S15_ECHOING_ROAR_ID,actual.instanceId);
  const human=state.players[0],enemy=state.players[1];
  enemy.board=[human.board.find(c=>c.instanceId===actual.instanceId)!];human.board=human.board.filter(c=>c.instanceId!==actual.instanceId);
  human.heroPowerId="hero-power-tb_baconshop_hp_077";human.gold=10;human.lastOpponentId=enemy.id;
  state=gameReducer(state,{type:"ACTIVATE_HERO_POWER"});
  const copy=state.players[0].shop.find(c=>c.definitionId===LAUREATE)!;
  assert.ok(copy);assert.notEqual(copy.instanceId,actual.instanceId);assert.ok(copy.golden);assert.deepEqual(recurringGrowthStats(copy),{attack:0,health:0});assert.doesNotMatch(copy.description,/附魔/);
  assert.deepEqual(recurringGrowthStats(state.players[1].board[0]),{attack:3,health:3});
});
test("v133 native AI purchases and casts Dragonstorm when three Dragons can realize its payout",()=>{
  let state=v133GrowthFixture();
  for(const definitionId of ["s15-BG37_009","s15-BG28_595"]){
    state=buyCopies(state,definitionId);state=playMinion(state,definitionId);
  }
  const ids=state.players[0].board.map(c=>c.instanceId);
  const mount=mount133(state),before=[mount.attack,mount.health];
  state=spellOnly(state,S15_DRAGONSTORM_ID,6);
  const human=state.players[0],ai=state.players[1],storm=human.spellShop!;
  assert.equal(storm.definitionId,S15_DRAGONSTORM_ID);
  ai.board=human.board;human.board=[];human.spellShop=null;
  ai.hand=[];ai.shop=[];ai.spellShop=storm;ai.additionalSpellShop=[];ai.gold=3;ai.tavernTier=6;ai.heroPowerId=null;ai.trinketIds=[];ai.freeRefreshes=0;
  state.round=9;
  state=gameReducer(state,{type:"END_TURN"});
  const after=state.players[1];
  assert.equal(after.gold,0);assert.ok(!after.hand.some(c=>c.instanceId===storm.instanceId));assert.notEqual(after.spellShop?.instanceId,storm.instanceId);
  for(const id of ids){
    const host=after.board.find(c=>c.instanceId===id)!;assert.ok(host);assert.deepEqual(recurringGrowthStats(host),{attack:2,health:2});
  }
  const retained=after.board.find(c=>c.instanceId===mount.instanceId)!;
  assert.deepEqual([retained.attack,retained.health],[before[0]+2,before[1]+2]);
});

function sovereignFixture(copies=1){
  let state=eligibleRotationState(S15_SCALED_SOVEREIGN_ID,S15_V134_ROSTER_VERSION);
  state.players[0].heroPowerId=null;state.players[0].trinketIds=[];state.lobbySystemsEnabled=false;state.systemEventId=null;
  state=buyCopies(state,S15_SCALED_SOVEREIGN_ID,copies);state=playMinion(state,S15_SCALED_SOVEREIGN_ID);
  state.players[0].hand=state.players[0].hand.filter(c=>c.kind!=="tripleReward");
  state.players[0].gold=10;state.round=10;
  return state;
}
function sovereign(state:GameState){return state.players[0].board.find(c=>c.definitionId===S15_SCALED_SOVEREIGN_ID)!;}
function activateSovereign(state:GameState,sourceInstanceId=sovereign(state).instanceId){return gameReducer(state,{type:"ACTIVATE_MINION",sourceInstanceId});}
test("v134 Scaled Sovereign exact verified print and pool with historical Charmwing retained",()=>{
  const current=getMinionDefinition(S15_SCALED_SOVEREIGN_ID);
  assert.deepEqual([current.cardId,current.goldenCardId,current.name,current.tier,current.attack,current.health,current.tribes,current.activate],
    ["BG37_011","BG37_011_G","鳞甲龙君",6,5,7,["dragon"],{kind:"castDragonstorm",cost:2,refreshAfterPlayedTribe:"dragon"}]);
  const seed=sovereignFixture().seed;
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(seed,undefined,season,S15_V133_ROSTER_VERSION),now=createGame(seed,undefined,season,S15_V134_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[S15_SCALED_SOVEREIGN_ID]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)),["BG33_240"]);
    assert.deepEqual(old.spellPool,now.spellPool);
    assert.deepEqual(tierSevenDefinitionsForRosterVersion(S15_V133_ROSTER_VERSION),tierSevenDefinitionsForRosterVersion(S15_V134_ROSTER_VERSION));
    assert.ok(old.pool.BG33_240>0&&now.pool[S15_SCALED_SOVEREIGN_ID]>0);assert.ok(restoreSave(old));assert.ok(restoreSave(now));
  }
  assert.equal(createGame(1,undefined,FROSTLAMP_SEASON_ID,S15_V134_ROSTER_VERSION).pool[S15_SCALED_SOVEREIGN_ID],0);
  assert.equal(getMinionDefinition("BG33_240").cardId,"BG33_240");
});
test("v134 native activation pays two Gold once, records an actual spell, rejects repeated/foreign use",()=>{
  let state=sovereignFixture();
  const original=state,source=sovereign(state),p=state.players[0],gold=p.gold,spends=p.goldSpentThisTurn,cast=p.tavernSpellsCastThisTurn,stock=state.spellPool[S15_DRAGONSTORM_ID];
  assert.deepEqual(getMinionActivationQuote(state,p.id,source.instanceId),{cost:2,affordable:true,usable:true,usedThisTurn:false});
  assert.equal(activateSovereign(state,"opponent-unknown"),state);
  state=activateSovereign(state);const after=state.players[0];
  assert.equal(after.gold,gold-2);assert.equal(after.goldSpentThisTurn,spends+2);
  assert.equal(after.tavernSpellsCastThisTurn,cast+1);assert.equal(after.lastTavernSpellDefinitionId,S15_DRAGONSTORM_ID);
  assert.equal(state.spellPool[S15_DRAGONSTORM_ID],stock);assert.deepEqual(recurringGrowthStats(sovereign(state)),{attack:2,health:2});
  assert.equal(sovereign(state).effectCounters?.[S15_ACTIVATION_USED_ROUND_COUNTER],state.round);
  assert.deepEqual(getMinionActivationQuote(state,p.id,source.instanceId),{cost:2,affordable:true,usable:false,usedThisTurn:true});
  assert.equal(activateSovereign(state),state);assert.equal(original.players[0].gold,gold);
  state=restoreSave(state);assert.equal(activateSovereign(state),state);
});
test("v134 real Dragon play refreshes the spent physical source; purchase or other tribe does not",()=>{
  let state=activateSovereign(sovereignFixture());const source=sovereign(state),sourceId=source.instanceId;
  state=buyCopies(state,"BG35_801");state=playMinion(state,"BG35_801");
  assert.ok(getMinionActivationQuote(state,state.players[0].id,sourceId)?.usedThisTurn);
  state=buyCopies(state,"s15-BG37_009");assert.ok(getMinionActivationQuote(state,state.players[0].id,sourceId)?.usedThisTurn);
  state=playMinion(state,"s15-BG37_009");const p=state.players[0],dragon=p.board.find(c=>c.definitionId==="s15-BG37_009")!;
  assert.ok(getMinionActivationQuote(state,p.id,sourceId)?.usable);assert.deepEqual(recurringGrowthStats(dragon),{attack:0,health:0});
  const gold=p.gold;state=activateSovereign(state,sourceId);
  assert.equal(state.players[0].gold,gold-2);assert.deepEqual(recurringGrowthStats(sovereign(state)),{attack:4,health:4});
  assert.deepEqual(recurringGrowthStats(state.players[0].board.find(c=>c.instanceId===dragon.instanceId)!),{attack:2,health:2});
  assert.deepEqual(recurringGrowthStats(state.players[0].board.find(c=>c.definitionId==="BG35_801")!),{attack:0,health:0});
});
test("v134 Golden activation repeats real spell twice without doubling the Gold price; bonuses sampled",()=>{
  let state=sovereignFixture(3);const p=state.players[0],cast=p.tavernSpellsCastThisTurn;p.tavernSpellAttackBonus=1;p.tavernSpellHealthBonus=2;
  assert.equal(sovereign(state).cardId,"BG37_011_G");assert.deepEqual([sovereign(state).attack,sovereign(state).health],[10,14]);
  state=activateSovereign(state);assert.equal(state.players[0].gold,8);assert.equal(state.players[0].tavernSpellsCastThisTurn,cast+2);
  assert.deepEqual(recurringGrowthStats(sovereign(state)),{attack:6,health:8});
  state=restoreSave(state);assert.equal(activateSovereign(state),state);
});
test("v134 insufficient gold, invalid phase, hand card and pending interaction do not spend",()=>{
  const state=sovereignFixture();const p=state.players[0],source=sovereign(state);p.gold=1;
  assert.equal(getMinionActivationQuote(state,p.id,source.instanceId)?.affordable,false);assert.equal(activateSovereign(state),state);
  p.gold=10;state.phase="combat";assert.equal(activateSovereign(state),state);
  state.phase="recruit";state.pendingInteraction={kind:"target",interactionId:"v134-blocked",playerId:p.id,sourceInstanceId:source.instanceId,optionInstanceIds:[source.instanceId],attack:1,health:1,repetitions:1};
  assert.equal(activateSovereign(state),state);state.pendingInteraction=null;
  p.board=[];p.hand=[source];assert.equal(activateSovereign(state,source.instanceId),state);
});
test("v134 each physical source resets on the next recruit round, not on save reload",()=>{
  let state=activateSovereign(sovereignFixture());
  state=buyCopies(state,"BG35_801");state=playMinion(state,"BG35_801");state.players[1].board=[state.players[0].board.pop()!];
  prepareTravelFight(state,100,100);state.round=10;const id=sovereign(state).instanceId;
  state=gameReducer(state,{type:"END_TURN"});assert.equal(activateSovereign(state,id),state);state=gameReducer(state,{type:"CONTINUE"});
  assert.ok(state.round>10&&getMinionActivationQuote(state,state.players[0].id,id)?.usable);
  assert.ok(restoreSave(state));
});
test("v134 activation counter save validation rejects future or non-source spent markers",()=>{
  const state=activateSovereign(sovereignFixture()),id=sovereign(state).instanceId;
  for(const invalid of [-1,0,11,1.5]){
    const copy=structuredClone(state);copy.players[0].board.find(c=>c.instanceId===id)!.effectCounters![S15_ACTIVATION_USED_ROUND_COUNTER]=invalid;
    assert.equal(normalizePersistedGameState(copy),null);
  }
  let non=buyCopies(state,"BG35_801");non=playMinion(non,"BG35_801");
  non.players[0].board.find(c=>c.definitionId==="BG35_801")!.effectCounters![S15_ACTIVATION_USED_ROUND_COUNTER]=10;
  assert.equal(normalizePersistedGameState(non),null);
});
test("v134 AI uses real activation before playing a Dragon and again after refresh",()=>{
  let state=sovereignFixture();
  state=buyCopies(state,"s15-BG28_595");state=playMinion(state,"s15-BG28_595");
  state=buyCopies(state,"s15-BG37_009");
  const human=state.players[0],ai=state.players[1],beforeIds=human.board.map(c=>c.instanceId),entry=human.hand.find(c=>c.definitionId==="s15-BG37_009")!;
  ai.board=human.board;human.board=[];ai.hand=[entry];human.hand=[];ai.gold=4;ai.tavernTier=6;ai.heroPowerId=null;ai.trinketIds=[];ai.shop=[];ai.spellShop=null;ai.additionalSpellShop=[];ai.freeRefreshes=0;
  for(const other of state.players.slice(2)){other.alive=false;other.health=0;other.board=[];other.hand=[];other.shop=[];other.gold=0;}
  const initialCasts=ai.tavernSpellsCastThisTurn;
  const allBots=structuredClone(state);for(const bot of allBots.players)bot.isHuman=false;
  Object.assign(allBots.players[0],{gold:0,freeRefreshes:0,shop:[],spellShop:null,additionalSpellShop:[]});
  const flow:import("../lib/game/engine.ts").AiRecruitFlowRow[]=[];
  const observed=advanceHeadlessGameWithRecruitFlowDiagnostics(allBots,row=>flow.push(row));
  assert.deepEqual(observed,advanceHeadlessGame(allBots));
  assert.equal(flow.find(r=>r.seat===ai.id)?.goldSpend.activation,4);
  state=gameReducer(state,{type:"END_TURN"});const after=state.players[1];
  assert.equal(after.gold,0);assert.equal(after.tavernSpellsCastThisTurn-initialCasts,2);
  for(const id of beforeIds){const c=after.board.find(c=>c.instanceId===id)!;assert.ok(c);assert.deepEqual(recurringGrowthStats(c),{attack:4,health:4});}
  assert.deepEqual(recurringGrowthStats(after.board.find(c=>c.instanceId===entry.instanceId)!),{attack:2,health:2});
});
test("v134 public training action uses opaque own-board reference and masks already used ability",()=>{
  const state=sovereignFixture();for(const p of state.players)p.isHuman=false;
  const environment=AiTrainingEnvironment.fromHeadlessState(state,0);
  const action=environment.legalActions().find(a=>a.type==="ACTIVATE_MINION")!;
  assert.ok(action);assert.deepEqual(action.source,{zone:"board",index:0});assert.deepEqual(action.cost,{currency:"gold",amount:2});
  assert.doesNotMatch(JSON.stringify(action),/sourceInstanceId|player-|rngState|spellPool/);
  const result=environment.step(action.token);assert.equal(result.accepted,true);assert.equal(result.observation.own.gold,8);
  assert.ok(!result.legalActions.some(a=>a.type==="ACTIVATE_MINION"));
  assert.deepEqual(recurringGrowthStats(sovereign(environment.snapshotForBenchmark())),{attack:2,health:2});
});
test("v134 two owned Sovereigns each have their own charge and the actual second Dragon played refreshes the first",()=>{
  let state=activateSovereign(sovereignFixture());const first=sovereign(state).instanceId;
  state=buyCopies(state,S15_SCALED_SOVEREIGN_ID);state=playMinion(state,S15_SCALED_SOVEREIGN_ID);
  const p=state.players[0],second=p.board.find(c=>c.definitionId===S15_SCALED_SOVEREIGN_ID&&c.instanceId!==first)!.instanceId;
  assert.equal(getMinionActivationQuote(state,p.id,first)?.usable,true);assert.equal(getMinionActivationQuote(state,p.id,second)?.usable,true);
  state=activateSovereign(state,first);assert.equal(getMinionActivationQuote(state,p.id,first)?.usable,false);assert.equal(getMinionActivationQuote(state,p.id,second)?.usable,true);
  state=activateSovereign(state,second);assert.equal(getMinionActivationQuote(state,p.id,second)?.usable,false);
  assert.deepEqual(recurringGrowthStats(state.players[0].board.find(c=>c.instanceId===first)!),{attack:6,health:6});
  assert.deepEqual(recurringGrowthStats(state.players[0].board.find(c=>c.instanceId===second)!),{attack:4,health:4});
});
test("v134 a raw copy is separately ready, original physical source remains spent",()=>{
  let state=activateSovereign(sovereignFixture());const source=sovereign(state),human=state.players[0],other=state.players[1];
  other.board=[source];human.board=[];human.heroPowerId="hero-power-tb_baconshop_hp_077";human.lastOpponentId=other.id;human.gold=10;
  state=gameReducer(state,{type:"ACTIVATE_HERO_POWER"});
  const copy=state.players[0].shop.find(c=>c.definitionId===S15_SCALED_SOVEREIGN_ID)!;
  assert.ok(copy);assert.notEqual(copy.instanceId,source.instanceId);assert.equal(copy.effectCounters?.[S15_ACTIVATION_USED_ROUND_COUNTER],undefined);
  assert.equal(state.players[1].board[0].effectCounters?.[S15_ACTIVATION_USED_ROUND_COUNTER],state.round);
  assert.deepEqual(recurringGrowthStats(copy),{attack:0,health:0});
});

function engineerFixture(copies=1,extraTribe?:"murloc"|"mech",thirdTribe?:"demon"){
  let state=eligibleRotationState(S15_EFFICIENT_ENGINEER_ID,S15_V135_ROSTER_VERSION);
  if(extraTribe){
    const found=Array.from({length:30},(_,i)=>createGame(i+1,undefined,FROSTLAMP_SEASON_ID,S15_V135_ROSTER_VERSION))
      .find(s=>s.activeTribes.includes("dragon")&&s.activeTribes.includes(extraTribe)&&(!thirdTribe||s.activeTribes.includes(thirdTribe)));
    assert.ok(found);state=found;
  }
  state.players[0].heroPowerId=null;state.players[0].trinketIds=[];state.lobbySystemsEnabled=false;state.systemEventId=null;
  state=buyCopies(state,S15_EFFICIENT_ENGINEER_ID,copies);state=playMinion(state,S15_EFFICIENT_ENGINEER_ID);
  state.players[0].hand=state.players[0].hand.filter(c=>c.kind!=="tripleReward");
  state.round=10;state.players[0].gold=10;return state;
}
function engineerAdd(state:GameState,id:string,copies=1,boardIndex?:number){
  const next=playMinion(buyCopies(state,id,copies),id,boardIndex);
  next.players[0].hand=next.players[0].hand.filter(c=>c.kind!=="tripleReward");
  next.players[0].gold=10;return next;
}
function engineerHost(state:GameState,id=S15_EFFICIENT_ENGINEER_ID){return state.players[0].board.find(c=>c.definitionId===id)!;}
function triggerEngineer(state:GameState,targetInstanceId?:string){
  return gameReducer(state,{type:"ACTIVATE_MINION",sourceInstanceId:engineerHost(state).instanceId,targetInstanceId});
}

test("v135 Efficient Engineer verified ordinary/golden print, versioned active pool and save validation",()=>{
  const d=getMinionDefinition(S15_EFFICIENT_ENGINEER_ID);
  assert.deepEqual([d.cardId,d.goldenCardId,d.name,d.tier,d.attack,d.health,d.tribes,d.activate],
    ["BG31_301","BG31_301_G","高效机师",5,5,6,["dragon"],{kind:"triggerEndOfTurn",cost:1}]);
  const seed=engineerFixture().seed;
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(seed,undefined,season,S15_V134_ROSTER_VERSION),current=createGame(seed,undefined,season,S15_V135_ROSTER_VERSION);
    assert.deepEqual(Object.keys(current.pool).filter(k=>!Object.hasOwn(old.pool,k)),[S15_EFFICIENT_ENGINEER_ID]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(current.pool,k)),[]);
    assert.deepEqual(current.spellPool,old.spellPool);assert.ok(current.pool[S15_EFFICIENT_ENGINEER_ID]>0);
    assert.ok(restoreSave(current));assert.ok(restoreSave(old));
    old.pool[S15_EFFICIENT_ENGINEER_ID]=1;assert.equal(normalizePersistedGameState(old),null);
  }
  assert.equal(createGame(1,undefined,FROSTLAMP_SEASON_ID,S15_V135_ROSTER_VERSION).pool[S15_EFFICIENT_ENGINEER_ID],0);
});

test("v135 Engineer targets another actual minion, pays one Gold, and creates only that host's Chromadrake",()=>{
  const TRAVERSER="s15-BG37_012";
  let state=engineerFixture();
  const source=engineerHost(state);
  assert.deepEqual(getMinionActivationQuote(state,state.players[0].id,source.instanceId),
    {cost:1,affordable:true,usable:false,usedThisTurn:false,targetInstanceIds:[]});
  assert.equal(triggerEngineer(state,source.instanceId),state);
  state=engineerAdd(state,TRAVERSER);state=engineerAdd(state,TRAVERSER);
  const p=state.players[0],targets=p.board.filter(c=>c.definitionId===TRAVERSER),hand=p.hand.length,round=state.round;
  assert.equal(triggerEngineer(state),state);assert.equal(triggerEngineer(state,"foreign-id"),state);
  assert.equal(triggerEngineer(state,source.instanceId),state);
  state=triggerEngineer(state,targets[1].instanceId);
  const after=state.players[0];
  assert.equal(after.gold,9);assert.equal(after.goldSpentThisTurn,p.goldSpentThisTurn+1);
  assert.equal(after.hand.length,hand+1);assert.match(after.hand.at(-1)!.definitionId,/^BG34_63[4-8]t$/);
  assert.equal(state.round,round);assert.equal(state.phase,"recruit");
  assert.equal(triggerEngineer(state,targets[0].instanceId),state);
  state=restoreSave(state);assert.equal(triggerEngineer(state,targets[0].instanceId),state);
  assert.equal(p.gold,10);
});

test("v135 Golden Engineer with Drakkari triggers the target's printed and recurring effects four times, not other hosts",()=>{
  let state=engineerFixture(3);state=engineerAdd(state,"BG26_ICC_901");
  state=engineerAdd(state,"s15-BG37_012");state=engineerAdd(state,"s15-BG37_009");
  const target=engineerHost(state,"s15-BG37_012").instanceId,other=engineerHost(state,"s15-BG37_009").instanceId;
  state=castMissionSpell(state,S15_ECHOING_ROAR_ID,target);
  state=castMissionSpell(state,S15_ECHOING_ROAR_ID,other);
  const p=state.players[0],t=p.board.find(c=>c.instanceId===target)!,o=p.board.find(c=>c.instanceId===other)!;
  const before=[t.attack,t.health],otherStats=[o.attack,o.health],hand=p.hand.length,credits=p.nextBattlecryMinionDiscounts??0;
  p.gold=10;assert.ok(engineerHost(state).golden);
  state=triggerEngineer(state,target);const after=state.players[0],got=after.board.find(c=>c.instanceId===target)!;
  assert.equal(after.gold,9);assert.equal(after.hand.length,hand+4);
  assert.deepEqual([got.attack,got.health],[before[0]+12,before[1]+12]);
  assert.deepEqual([after.board.find(c=>c.instanceId===other)!.attack,after.board.find(c=>c.instanceId===other)!.health],otherStats);
  assert.equal(after.nextBattlecryMinionDiscounts??0,credits);
  assert.deepEqual(recurringGrowthStats(got),{attack:3,health:3});
  assert.ok(restoreSave(state));
});

test("v135 naturally timed periodic effects do not advance or reset from manual activation, but Echoing Roar still triggers off-turn",()=>{
  let state=engineerFixture();state=engineerAdd(state,"BG26_199");
  const target=engineerHost(state,"BG26_199");
  const p=state.players[0],source=engineerHost(state).instanceId;
  assert.equal(target.effectCounters?.periodicEndOfTurn,2);
  assert.equal(getMinionActivationQuote(state,p.id,source)?.usable,false);
  assert.equal(triggerEngineer(state,target.instanceId),state);
  state=castMissionSpell(state,S15_ECHOING_ROAR_ID,target.instanceId);
  const clone=structuredClone(state);
  const t=engineerHost(state,"BG26_199"),stats=[t.attack,t.health],hand=state.players[0].hand.length;
  state.players[0].gold=10;state=triggerEngineer(state,t.instanceId);
  assert.equal(engineerHost(state,"BG26_199").effectCounters?.periodicEndOfTurn,2);
  assert.deepEqual([engineerHost(state,"BG26_199").attack,engineerHost(state,"BG26_199").health],[stats[0]+3,stats[1]+3]);
  assert.equal(state.players[0].hand.length,hand);
  const ready=engineerHost(clone,"BG26_199");ready.effectCounters!.periodicEndOfTurn=1;clone.players[0].gold=10;
  const triggered=triggerEngineer(clone,ready.instanceId);
  assert.equal(engineerHost(triggered,"BG26_199").effectCounters?.periodicEndOfTurn,1);
  assert.equal(triggered.players[0].hand.length,clone.players[0].hand.length+1);
});

test("v135 training legal mask exposes separate opaque targets and consumes exactly one",()=>{
  let state=engineerFixture();state=engineerAdd(state,"s15-BG37_012");state=engineerAdd(state,"s15-BG37_009");
  for(const p of state.players)p.isHuman=false;
  const env=AiTrainingEnvironment.fromHeadlessState(state,0),actions=env.legalActions().filter(a=>a.type==="ACTIVATE_MINION");
  assert.equal(actions.length,2);
  assert.deepEqual(actions.map(a=>a.target?.index).sort(),[1,2]);
  assert.ok(actions.every(a=>a.source?.index===0&&a.cost?.amount===1));
  for(const a of actions)assert.doesNotMatch(JSON.stringify(a),/sourceInstanceId|targetInstanceId|rngState|spellPool/);
  const picked=actions.find(a=>a.target?.index===2)!;
  const result=env.step(picked.token);assert.equal(result.accepted,true);assert.equal(result.observation.own.gold,9);
  assert.equal(env.snapshotForBenchmark().players[0].nextBattlecryMinionDiscounts,1);
  assert.ok(!result.legalActions.some(a=>a.type==="ACTIVATE_MINION"));
});

test("v135 native AI pays for a real resource pulse on Twilight Traverser",()=>{
  let state=engineerFixture();state=engineerAdd(state,"s15-BG37_012");
  const human=state.players[0],ai=state.players[1];
  ai.board=human.board;human.board=[];ai.hand=[];human.hand=[];ai.gold=1;ai.tavernTier=6;ai.heroPowerId=null;
  ai.trinketIds=[];ai.shop=[];ai.spellShop=null;ai.additionalSpellShop=[];ai.freeRefreshes=0;
  for(const other of state.players.slice(2)){other.alive=false;other.health=0;other.board=[];other.hand=[];other.shop=[];other.gold=0;}
  const allBots=structuredClone(state);for(const bot of allBots.players)bot.isHuman=false;
  Object.assign(allBots.players[0],{gold:0,freeRefreshes:0,shop:[],spellShop:null,additionalSpellShop:[]});
  const flow:import("../lib/game/engine.ts").AiRecruitFlowRow[]=[];
  const observed=advanceHeadlessGameWithRecruitFlowDiagnostics(allBots,row=>flow.push(row));
  assert.deepEqual(observed,advanceHeadlessGame(allBots));
  assert.equal(flow.find(r=>r.seat===ai.id)?.goldSpend.activation,1);
  const activation=flow.find(r=>r.seat===ai.id)?.activations?.[0];
  assert.equal(activation?.sourceDefinitionId,S15_EFFICIENT_ENGINEER_ID);
  assert.equal(activation?.targetDefinitionId,"s15-BG37_012");
  assert.equal(activation?.goldCost,1);
  assert.match(activation!.handAddedDefinitionIds[0],/^BG34_63[4-8]t$/);

  state=gameReducer(state,{type:"END_TURN"});
  const after=state.players[1];assert.equal(after.gold,0);
  // AI can immediately play its generated Dragon; verify the paid physical source.
  assert.equal(after.board.find(c=>c.definitionId===S15_EFFICIENT_ENGINEER_ID)?.effectCounters?.[S15_ACTIVATION_USED_ROUND_COUNTER],10);
  assert.ok(after.cardsPlayedThisTurn>0||after.hand.length>=2);
});

test("v135 Engineer can select Young Murk-Eye and replay only its current adjacent Battlecries",()=>{
  let state=engineerFixture(1,"murloc");
  const MURK="s15-BG22_403",REWARD="frostlamp-pass-quartermaster";
  state=engineerAdd(state,MURK);state=engineerAdd(state,REWARD);
  assert.deepEqual(state.players[0].board.map(c=>c.definitionId),[S15_EFFICIENT_ENGINEER_ID,MURK,REWARD]);
  const p=state.players[0],hand=p.hand.length,triggered=p.battlecriesTriggered??0;
  state=triggerEngineer(state,engineerHost(state,MURK).instanceId);
  assert.equal(state.players[0].gold,9);
  assert.equal(state.players[0].hand.length,hand+1);
  assert.ok((state.players[0].battlecriesTriggered??0)>triggered);
});

test("v135 targeted activation rejects sold target, low Gold, non-recruit and pending action without charging",()=>{
  let state=engineerFixture();state=engineerAdd(state,"s15-BG37_012");
  const target=engineerHost(state,"s15-BG37_012").instanceId;
  const p=state.players[0];p.gold=0;assert.equal(triggerEngineer(state,target),state);
  p.gold=10;state.phase="combat";assert.equal(triggerEngineer(state,target),state);state.phase="recruit";
  state.pendingInteraction={kind:"target",interactionId:"engineer-pending",playerId:p.id,sourceInstanceId:target,optionInstanceIds:[target],attack:1,health:1,repetitions:1};
  assert.equal(triggerEngineer(state,target),state);state.pendingInteraction=null;
  state=gameReducer(state,{type:"SELL_MINION",boardIndex:1});
  assert.equal(triggerEngineer(state,target),state);
});

test("v135 Engineer does not refresh from actually playing a Dragon, but v134 Sovereign still does in the new version",()=>{
  let state=engineerFixture();state=engineerAdd(state,"s15-BG37_009");state=engineerAdd(state,S15_SCALED_SOVEREIGN_ID);
  const source=engineerHost(state).instanceId,sovereign=engineerHost(state,S15_SCALED_SOVEREIGN_ID).instanceId;
  state=triggerEngineer(state,engineerHost(state,"s15-BG37_009").instanceId);
  state=gameReducer(state,{type:"ACTIVATE_MINION",sourceInstanceId:sovereign});
  assert.equal(getMinionActivationQuote(state,state.players[0].id,sovereign)?.usedThisTurn,true);
  state=engineerAdd(state,"s15-BG37_012");
  assert.equal(getMinionActivationQuote(state,state.players[0].id,source)?.usedThisTurn,true);
  assert.equal(getMinionActivationQuote(state,state.players[0].id,sovereign)?.usedThisTurn,false);
  assert.ok(restoreSave(state));
});

test("v135 benchmark guard rejects a known damaging Murk-Eye target without changing human legality",async()=>{
  const {headlessRecruitActionIsSafe}=await import("../lib/game/engine.ts");
  let state=engineerFixture(1,"murloc","demon");
  const MURK="s15-BG22_403";
  state=engineerAdd(state,MURK);state=buyCopies(state,"BG26_525");
  state.pool.BG24_009=5;state=playMinion(state,"BG26_525");
  const pending=state.pendingInteraction;assert.ok(pending?.kind==="discover");
  const option=pending.options.find(c=>c.definitionId==="BG24_009");assert.ok(option);
  state=gameReducer(state,{type:"RESOLVE_INTERACTION",interactionId:pending.interactionId,optionInstanceId:option.instanceId});
  state.players[0].gold=10;state.pool.BG24_009=4;
  const p=state.players[0],source=engineerHost(state),target=engineerHost(state,MURK);
  const action={type:"ACTIVATE_MINION" as const,sourceInstanceId:source.instanceId,targetInstanceId:target.instanceId};
  assert.ok(getMinionActivationQuote(state,p.id,source.instanceId)?.targetInstanceIds?.includes(target.instanceId));
  assert.equal(headlessRecruitActionIsSafe(state,p.id,action),false);
  const next=gameReducer(state,action);
  assert.equal(next.players[0].gold,9);
  assert.ok(next.players[0].health+next.players[0].armor<p.health+p.armor);
});

function reverberState(extraTribes:("beast"|"murloc"|"naga"|"demon")[]=[],fixtureSeed?:number):GameState{
  const state=(fixtureSeed===undefined?[2,346624,19573,123,7,346625,...Array.from({length:80},(_,i)=>i+1)]:[fixtureSeed]).map(seed=>createGame(seed,undefined,FROSTLAMP_SEASON_ID,S15_V136_ROSTER_VERSION))
    .find(s=>s.activeTribes.includes("dragon")&&extraTribes.every(t=>s.activeTribes.includes(t)));
  assert.ok(state);state.players[0].heroPowerId=null;state.players[0].trinketIds=[];state.lobbySystemsEnabled=false;state.systemEventId=null;
  state.round=8;return state;
}
function add136(state:GameState,id:string,copies=1,boardIndex?:number):GameState{
  state=buyCopies(state,id,copies);state=playMinion(state,id,boardIndex);
  state.players[0].hand=state.players[0].hand.filter(c=>c.kind!=="tripleReward");return state;
}
function host136(state:GameState,id:string){return state.players[0].board.find(c=>c.definitionId===id)!;}
function choose136(state:GameState,targetId:string):GameState{
  const pending=state.pendingInteraction;assert.ok(pending?.kind==="target");
  return gameReducer(state,{type:"RESOLVE_INTERACTION",interactionId:pending.interactionId,optionInstanceId:targetId});
}
test("v136 verified Reverber Drake ordinary/golden print, only new version enters the pool",()=>{
  const d=getMinionDefinition(S15_REVERBER_DRAKE_ID);
  assert.deepEqual([d.cardId,d.goldenCardId,d.name,d.tier,d.attack,d.health,d.tribes,d.interactiveBattlecry],
    ["BG31_300","BG31_300_G","混响幼龙",3,2,2,["dragon"],{kind:"targetedFixedTavernSpell",definitionId:S15_ECHOING_ROAR_ID,goldenMode:"repeat"}]);
  const seed=reverberState().seed;
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(seed,undefined,season,S15_V135_ROSTER_VERSION),now=createGame(seed,undefined,season,S15_V136_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[S15_REVERBER_DRAKE_ID]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)),[]);
    assert.deepEqual(old.spellPool,now.spellPool);assert.ok(now.pool[S15_REVERBER_DRAKE_ID]>0);
    assert.ok(restoreSave(old));assert.ok(restoreSave(now));
    old.pool[S15_REVERBER_DRAKE_ID]=1;assert.equal(normalizePersistedGameState(old),null);
  }
  assert.equal(createGame(1,undefined,FROSTLAMP_SEASON_ID,S15_V136_ROSTER_VERSION).pool[S15_REVERBER_DRAKE_ID],0);
});
test("v136 player may target any friendly minion including non-Dragon, and reloads pending spell safely",()=>{
  let state=add136(reverberState(),"BG35_801");
  const target=host136(state,"BG35_801").instanceId;
  state=buyCopies(state,S15_REVERBER_DRAKE_ID);const p=state.players[0],gold=p.gold,casts=p.tavernSpellsCastThisTurn,stock=state.spellPool[S15_ECHOING_ROAR_ID];
  state=playMinion(state,S15_REVERBER_DRAKE_ID);const source=host136(state,S15_REVERBER_DRAKE_ID),pending=state.pendingInteraction;
  assert.ok(pending?.kind==="target");assert.deepEqual(pending.resolution,{kind:"castTaughtTavernSpell",definitionId:S15_ECHOING_ROAR_ID});
  assert.deepEqual(pending.optionInstanceIds,[target,source.instanceId]);
  assert.equal(pending.repetitions,1);assert.ok(!host136(state,"BG35_801").tribes.includes("dragon"));
  assert.equal(choose136(state,"foreign-id"),state);
  state=restoreSave(state);assert.deepEqual(state.pendingInteraction,pending);
  for(const corruption of ["foreign","duplicate","wrong-spell","wrong-repeat"]){
    const copy=structuredClone(state);
    const p=copy.pendingInteraction!;assert.equal(p.kind,"target");
    if(p.kind!=="target")throw Error("bad fixture");
    if(corruption==="foreign")p.optionInstanceIds.push("foreign-id");
    if(corruption==="duplicate")p.optionInstanceIds=[target,target];
    if(corruption==="wrong-spell")p.resolution={kind:"castTaughtTavernSpell",definitionId:S15_DRAGONSTORM_ID};
    if(corruption==="wrong-repeat")p.repetitions=4;
    assert.equal(normalizePersistedGameState(copy),null);
  }
  const stale=structuredClone(state);
  stale.players[0].board=stale.players[0].board.filter(c=>c.instanceId!==source.instanceId);
  assert.equal(normalizePersistedGameState(stale),null);
  assert.equal(choose136(stale,target),stale);
  const originalStats=[host136(state,"BG35_801").attack,host136(state,"BG35_801").health];
  state=choose136(state,target);const after=state.players[0];
  assert.equal(state.pendingInteraction,null);assert.equal(after.pendingCardPlayed,null);assert.equal(after.gold,gold);
  assert.equal(after.tavernSpellsCastThisTurn,casts+1);assert.equal(state.spellPool[S15_ECHOING_ROAR_ID],stock);
  assert.deepEqual(recurringGrowthStats(host136(state,"BG35_801")),{attack:3,health:3});
  assert.deepEqual([host136(state,"BG35_801").attack,host136(state,"BG35_801").health],originalStats);
  assert.deepEqual(recurringGrowthStats(host136(state,S15_REVERBER_DRAKE_ID)),{attack:0,health:0});
  assert.ok(restoreSave(state));
});
test("v136 ordinary Reverber with only itself on board is a legal choice",()=>{
  let state=add136(reverberState(),S15_REVERBER_DRAKE_ID);const id=host136(state,S15_REVERBER_DRAKE_ID).instanceId;
  assert.equal(state.pendingInteraction?.kind,"target");state=choose136(state,id);
  assert.deepEqual(recurringGrowthStats(host136(state,S15_REVERBER_DRAKE_ID)),{attack:3,health:3});
});
test("v136 Golden Reverber with Brann repeats real casts and spell bonuses on one chosen host",()=>{
  let state=add136(reverberState(),"BG35_801");state=add136(state,"BG_LOE_077");
  const target=host136(state,"BG35_801").instanceId;
  state=buyCopies(state,S15_REVERBER_DRAKE_ID,3);const p=state.players[0],casts=p.tavernSpellsCastThisTurn,bc=p.battlecriesTriggered??0;
  p.tavernSpellAttackBonus=1;p.tavernSpellHealthBonus=2;
  state=playMinion(state,S15_REVERBER_DRAKE_ID);const pending=state.pendingInteraction;
  assert.ok(pending?.kind==="target");assert.equal(pending.repetitions,4);assert.equal(pending.battlecryTriggerCount,2);
  assert.ok(host136(state,S15_REVERBER_DRAKE_ID).golden);
  state=choose136(state,target);
  assert.equal(state.players[0].tavernSpellsCastThisTurn,casts+4);
  assert.equal((state.players[0].battlecriesTriggered??0)-bc,2);
  assert.deepEqual(recurringGrowthStats(host136(state,"BG35_801")),{attack:16,health:20});
  assert.ok(restoreSave(state));
});
test("v136 recruit friendly-target spell multiplier repeats actual Roar rather than inventing raw stats",()=>{
  let state=add136(reverberState(),"BG35_883");state=add136(state,"BG35_801");
  const before=state.players[0].tavernSpellsCastThisTurn;
  state=add136(state,S15_REVERBER_DRAKE_ID);state=choose136(state,host136(state,"BG35_801").instanceId);
  assert.equal(state.players[0].tavernSpellsCastThisTurn,before+2);
  assert.deepEqual(recurringGrowthStats(host136(state,"BG35_801")),{attack:6,health:6});
});
test("v136 native AI actually plays Reverber and applies Roar to an existing retained host",()=>{
  let state=add136(reverberState(),"BG35_801");
  state=buyCopies(state,S15_REVERBER_DRAKE_ID);
  const human=state.players[0],ai=state.players[1],target=host136(state,"BG35_801").instanceId;
  ai.board=human.board;human.board=[];ai.hand=human.hand;human.hand=[];ai.gold=0;ai.tavernTier=3;ai.heroPowerId=null;
  ai.trinketIds=[];ai.shop=[];ai.spellShop=null;ai.additionalSpellShop=[];ai.freeRefreshes=0;
  for(const other of state.players.slice(2)){other.alive=false;other.health=0;other.board=[];other.hand=[];other.shop=[];other.gold=0;}
  const allBots=structuredClone(state);for(const bot of allBots.players)bot.isHuman=false;
  Object.assign(allBots.players[0],{gold:0,freeRefreshes:0,shop:[],spellShop:null,additionalSpellShop:[]});
  const flow:import("../lib/game/engine.ts").AiRecruitFlowRow[]=[];
  const observed=advanceHeadlessGameWithRecruitFlowDiagnostics(allBots,row=>flow.push(row));
  assert.deepEqual(observed,advanceHeadlessGame(allBots));
  const actual=flow.find(r=>r.seat===ai.id)?.fixedBattlecrySpells?.[0];
  assert.equal(actual?.sourceDefinitionId,S15_REVERBER_DRAKE_ID);assert.equal(actual?.targetId,target);
  assert.equal(actual?.actualCasts,1);assert.deepEqual([actual?.attackGrowth,actual?.healthGrowth],[3,3]);
  const kept=observed.players[1].board.find(c=>c.instanceId===target);assert.ok(kept);
  assert.deepEqual(recurringGrowthStats(kept),{attack:3,health:3});
});
test("v136 source triggered by Murk-Eye via Engineer resolves automatically, produces a real targeted spell and no second choice",()=>{
  let state=add136(reverberState(["murloc"]),S15_EFFICIENT_ENGINEER_ID);
  state=add136(state,"s15-BG22_403");
  state=add136(state,S15_REVERBER_DRAKE_ID);state=choose136(state,host136(state,S15_REVERBER_DRAKE_ID).instanceId);
  state.players[0].gold=10;
  const sum=(s:GameState)=>s.players[0].board.reduce((n,c)=>n+recurringGrowthStats(c).attack+recurringGrowthStats(c).health,0);
  const initial=sum(state),casts=state.players[0].tavernSpellsCastThisTurn;
  state=gameReducer(state,{type:"ACTIVATE_MINION",sourceInstanceId:host136(state,S15_EFFICIENT_ENGINEER_ID).instanceId,
    targetInstanceId:host136(state,"s15-BG22_403").instanceId});
  assert.equal(state.pendingInteraction,null);assert.equal(state.players[0].gold,9);
  assert.equal(state.players[0].tavernSpellsCastThisTurn,casts+1);assert.equal(sum(state),initial+6);
  assert.ok(restoreSave(state));
});
test("v136 combat Rylak trigger casts Roar once on actual living combat minion without advancing or persisting its future pulse",()=>{
  let state=add136(reverberState(["beast"],346625),S15_REVERBER_DRAKE_ID);state=choose136(state,host136(state,S15_REVERBER_DRAKE_ID).instanceId);
  state=add136(state,"BG26_801",1,0);state=add136(state,"BG29_813");
  state=add136(state,"BG35_801");const human=state.players[0],enemy=state.players[1];
  enemy.board=[human.board.pop()!];human.hand=[];
  const rylak=host136(state,"BG26_801"),source=host136(state,S15_REVERBER_DRAKE_ID);
  rylak.attack=0;rylak.health=1;source.attack=0;source.health=100;
  prepareTravelFight(state,5,100);
  const preGrowth=human.board.map(c=>({id:c.instanceId,g:recurringGrowthStats(c)})),casts=human.tavernSpellsCast??0;
  state=gameReducer(state,{type:"END_TURN"});
  const events=state.lastBattle?.events.filter(e=>e.type==="tavernSpellCast"&&e.actorInstanceId===source.instanceId&&e.cardName==="回响咆哮")??[];
  assert.equal(events.length,1);assert.ok(events[0].targetInstanceId&&events[0].minion);
  // Fixed synthetic seed targets Reverber, adjacent to living Persistent Poet.
  assert.equal(events[0].targetInstanceId,source.instanceId);
  const old=preGrowth.find(c=>c.id===events[0].targetInstanceId)!;assert.ok(old);
  assert.deepEqual(recurringGrowthStats(events[0].minion!),{attack:old.g.attack+3,health:old.g.health+3});
  assert.equal((state.players[0].tavernSpellsCast??0)-casts,1);
  for(const before of preGrowth){const after=state.players[0].board.find(c=>c.instanceId===before.id)!;assert.deepEqual(recurringGrowthStats(after),before.g);}
  assert.ok(restoreSave(state));
});
test("v136 existing training pending-spell schema exposes only opaque friendly board choices",()=>{
  let state=add136(reverberState(),"BG35_801");state=buyCopies(state,S15_REVERBER_DRAKE_ID);
  for(const p of state.players)p.isHuman=false;
  const env=AiTrainingEnvironment.fromHeadlessState(state,0);
  const play=env.legalActions().find(a=>a.type==="PLAY_HAND_CARD"&&a.source?.zone==="hand"&&a.source.index===0)!;
  assert.ok(play);const played=env.step(play.token);assert.equal(played.accepted,true);
  const choices=played.legalActions.filter(a=>a.type==="RESOLVE_INTERACTION");
  assert.equal(choices.length,2);assert.deepEqual(choices.map(a=>a.choiceIndex).sort(),[0,1]);
  assert.doesNotMatch(JSON.stringify(choices),/sourceInstanceId|optionInstanceId|rngState|spellPool/);
  const choice=choices[0];const resolved=env.step(choice.token);assert.equal(resolved.accepted,true);
  assert.equal(env.snapshotForBenchmark().pendingInteraction,null);
  assert.equal(env.snapshotForBenchmark().players[0].board.reduce((n,c)=>n+recurringGrowthStats(c).attack,0),3);
});
test("v136 selected target receives the natural first end-of-turn pulse exactly once",()=>{
  let state=add136(reverberState(),"BG35_801");state=add136(state,S15_REVERBER_DRAKE_ID);
  const id=host136(state,"BG35_801").instanceId;
  state=choose136(state,id);const before=[host136(state,"BG35_801").attack,host136(state,"BG35_801").health];
  // Stand-in enemy is an actual previously purchased minion transferred before combat.
  state=add136(state,"BG35_801");const human=state.players[0],enemy=state.players[1];enemy.board=[human.board.pop()!];
  prepareTravelFight(state,1,1);state=gameReducer(state,{type:"END_TURN"});
  const actual=state.players[0].board.find(c=>c.instanceId===id)!;
  assert.deepEqual([actual.attack,actual.health],[before[0]+3,before[1]+3]);assert.deepEqual(recurringGrowthStats(actual),{attack:3,health:3});
  assert.ok(restoreSave(state));
});

function bankerFixture(copies=1,secondSource=false):GameState{
  let state=createGame(1,undefined,FROSTLAMP_SEASON_ID,S15_V137_ROSTER_VERSION);assert.ok(state.pool[S15_CROOKED_BANKER_ID]>0);
  state.players[0].heroPowerId=null;state.players[0].trinketIds=[];state.lobbySystemsEnabled=false;state.systemEventId=null;
  state=playMinion(buyCopies(state,S15_CROOKED_BANKER_ID,copies),S15_CROOKED_BANKER_ID);
  state.players[0].hand=state.players[0].hand.filter(c=>c.kind!=="tripleReward");
  if(secondSource)state=playMinion(buyCopies(state,S15_CROOKED_BANKER_ID,1),S15_CROOKED_BANKER_ID);
  state=refreshOnly(state,S15_CROOKED_BANKER_ID,2,4);
  const p=state.players[0];p.gold=10;state.round=10;
  return state;
}
function bankerCast(state:GameState,sourceId=state.players[0].board.find(c=>c.definitionId===S15_CROOKED_BANKER_ID)!.instanceId){
  return gameReducer(state,{type:"ACTIVATE_MINION",sourceInstanceId:sourceId});
}
function bankerSpell(state:GameState,id:string,ordinal=0){
  const d=getTavernSpellDefinition(id),p=state.players[0];
  const card={kind:"tavernSpell" as const,instanceId:"banker-test-spell-"+ordinal,definitionId:d.id,cardId:d.cardId,name:d.name,tier:d.tier,
    cost:d.cost,description:d.description,spellFamily:"tavern" as const,target:d.target};
  if(ordinal===0)p.spellShop=card;else p.additionalSpellShop.push(card);
  return card.instanceId;
}
test("v137 Banker ordinary/golden fixed print is the sole new pool entrant in supported modes",()=>{
  const d=getMinionDefinition(S15_CROOKED_BANKER_ID);
  assert.deepEqual([d.cardId,d.goldenCardId,d.name,d.tier,d.attack,d.health,d.tribes,d.activate],
    ["BG37_231","BG37_231_G","违规的银行职员",4,5,6,["pirate"],{kind:"discountCurrentTavern",cost:1}]);
  const seed=bankerFixture().seed;
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(seed,undefined,season,S15_V136_ROSTER_VERSION),now=createGame(seed,undefined,season,S15_V137_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[S15_CROOKED_BANKER_ID]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)),[]);
    assert.deepEqual(now.spellPool,old.spellPool);assert.ok(now.pool[S15_CROOKED_BANKER_ID]>0);
    assert.ok(restoreSave(now));assert.ok(restoreSave(old));
    old.pool[S15_CROOKED_BANKER_ID]=1;assert.equal(normalizePersistedGameState(old),null);
  }
});
test("v137 ordinary Banker pays one Gold for every current minion and spell, exact quote savings and no carry to bought cards",()=>{
  let state=bankerFixture();const p=state.players[0];
  const spell=bankerSpell(state,"tavern-spell-fortify"),second=bankerSpell(state,"tavern-spell-fortify",1);
  const initial=getMinionPurchaseQuote(state,p.id,0)!;
  const first=getTavernSpellPurchaseQuote(state,p.id,spell)!;
  const source=p.board[0],beforeGold=p.gold,beforeSpent=p.goldSpentThisTurn,beforeRng=state.rngState;
  assert.ok(initial.cost>=1&&first.cost>=1);
  assert.deepEqual(getMinionActivationQuote(state,p.id,source.instanceId),{cost:1,affordable:true,usable:true,usedThisTurn:false});
  assert.equal(gameReducer(state,{type:"ACTIVATE_MINION",sourceInstanceId:source.instanceId,targetInstanceId:source.instanceId}),state);
  state=bankerCast(state);const n=state.players[0];
  assert.equal(n.gold,beforeGold-1);assert.equal(n.goldSpentThisTurn,beforeSpent+1);assert.equal(state.rngState,beforeRng);
  assert.ok([...n.shop,n.spellShop!,...n.additionalSpellShop].every(c=>c.shopGoldPriceReduction===1));
  assert.deepEqual(getMinionPurchaseQuote(state,n.id,0),{currency:"gold",cost:initial.cost-1,affordable:true,bankerGoldSaved:1});
  assert.deepEqual(getTavernSpellPurchaseQuote(state,n.id,spell),{currency:"gold",cost:first.cost-1,affordable:true,bankerGoldSaved:1});
  assert.equal(bankerCast(state),state);state=restoreSave(state);assert.equal(bankerCast(state),state);
  const picked=state.players[0].shop[0].instanceId;
  state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
  assert.equal(state.players[0].gold,beforeGold-1-(initial.cost-1));
  const acquired=state.players[0].hand.find(c=>c.instanceId===picked);assert.ok(acquired?.kind==="minion");assert.equal(acquired.shopGoldPriceReduction,undefined);
  state=gameReducer(state,{type:"BUY_TAVERN_SPELL",spellInstanceId:spell});
  assert.equal(state.players[0].gold,beforeGold-1-(initial.cost-1)-(first.cost-1));
  const acquiredSpell=state.players[0].hand.find(c=>c.instanceId===spell);assert.ok(acquiredSpell?.kind==="tavernSpell");assert.equal(acquiredSpell.shopGoldPriceReduction,undefined);
  assert.equal(state.players[0].spellShop?.instanceId,second);
  assert.ok(restoreSave(state));
});
test("v137 Golden Banker applies two Gold reduction for one Gold, health quotes remain untouched; no negative quote",()=>{
  let state=bankerFixture(3);let p=state.players[0];
  assert.ok(p.board[0].golden);assert.deepEqual([p.board[0].attack,p.board[0].health],[10,12]);
  const health=bankerSpell(state,"tavern-spell-hasty-excavation"),gold=bankerSpell(state,"tavern-spell-fortify",1);
  const healthBefore=getTavernSpellPurchaseQuote(state,p.id,health),goldBefore=getTavernSpellPurchaseQuote(state,p.id,gold)!;
  p.shop[0].shopPriceReduction=3;
  // A mixed-mode Health-priced offer is not a Gold purchase.
  p.shop[1].effectCounters={...p.shop[1].effectCounters,demonicTapestryHealthPrice:1};
  const healthMinionBefore=getMinionPurchaseQuote(state,p.id,1);
  assert.equal(healthMinionBefore?.currency,"health");
  state=bankerCast(state);p=state.players[0];
  assert.deepEqual(getMinionPurchaseQuote(state,p.id,1),healthMinionBefore);
  assert.equal(p.gold,9);assert.ok([...p.shop,p.spellShop!,...p.additionalSpellShop].every(c=>c.shopGoldPriceReduction===2));
  assert.deepEqual(getTavernSpellPurchaseQuote(state,p.id,health),healthBefore);
  assert.equal(getTavernSpellPurchaseQuote(state,p.id,gold)?.cost,Math.max(0,goldBefore.cost-2));
  assert.deepEqual(getMinionPurchaseQuote(state,p.id,0),{currency:"gold",cost:0,affordable:true});
  assert.ok(restoreSave(state));
});
test("v137 independent physical Bankers stack; frozen existing offers keep the reduction, refreshed ones do not",()=>{
  let state=bankerFixture(1,true);const ids=state.players[0].board.map(c=>c.instanceId);
  bankerSpell(state,"tavern-spell-fortify");
  state=bankerCast(state,ids[0]);state=bankerCast(state,ids[1]);
  let p=state.players[0];assert.equal(p.gold,8);assert.ok([...p.shop,p.spellShop!].every(c=>c.shopGoldPriceReduction===2));
  assert.equal(bankerCast(state,ids[0]),state);
  const old=Object.fromEntries([...p.shop,p.spellShop!].map(c=>[c.instanceId,c.shopGoldPriceReduction]));
  state=gameReducer(state,{type:"TOGGLE_FREEZE"});state=beforeRecruit(state,11);state=gameReducer(state,{type:"CONTINUE"});
  p=state.players[0];for(const offer of [...p.shop,...(p.spellShop?[p.spellShop]:[]),...p.additionalSpellShop]){
    assert.equal(offer.shopGoldPriceReduction,old[offer.instanceId]);
  }
  assert.ok(getMinionActivationQuote(state,p.id,ids[0])?.usable);
  p.gold=10;state=bankerCast(state,ids[0]);p=state.players[0];assert.ok(p.shop.filter(c=>c.instanceId in old).every(c=>c.shopGoldPriceReduction===3));
  state=gameReducer(state,{type:"REFRESH_SHOP"});p=state.players[0];
  assert.ok([...p.shop,...(p.spellShop?[p.spellShop]:[]),...p.additionalSpellShop].every(c=>c.shopGoldPriceReduction===undefined));
  assert.ok(restoreSave(state));
});
test("v137 Banker failed activation is inert, and public observation/save validate only current offer enchantments",()=>{
  let state=bankerFixture();const p=state.players[0];p.gold=0;assert.equal(bankerCast(state),state);
  p.gold=10;state=bankerCast(state);const o=createAiTrainingObservation(state,0);
  assert.equal(o.own.shop[0].shopGoldPriceReduction,1);assert.equal(o.own.board[0].shopGoldPriceReduction,undefined);
  const corrupted=structuredClone(state);corrupted.players[0].board[0].shopGoldPriceReduction=1;
  assert.equal(normalizePersistedGameState(corrupted),null);
  const bad=structuredClone(state);bad.players[0].shop[0].shopGoldPriceReduction=-1;
  assert.equal(normalizePersistedGameState(bad),null);
  const old=createGame(state.seed,undefined,FROSTLAMP_SEASON_ID,S15_V136_ROSTER_VERSION);
  old.players[0].shop[0].shopGoldPriceReduction=1;assert.equal(normalizePersistedGameState(old),null);
});

function bankerAllBots(state:GameState):GameState{
  const human=state.players[0],ai=state.players[1];
  Object.assign(ai,{board:human.board,hand:[],shop:human.shop,spellShop:human.spellShop,additionalSpellShop:human.additionalSpellShop,
    gold:human.gold,tavernTier:6,heroPowerId:null,trinketIds:[],freeRefreshes:0});
  Object.assign(human,{board:[],hand:[],gold:0,freeRefreshes:0,shop:[],spellShop:null,additionalSpellShop:[]});
  for(const other of state.players.slice(2))Object.assign(other,{alive:false,health:0,board:[],hand:[],shop:[],gold:0});
  for(const p of state.players)p.isHuman=false;
  return state;
}
test("v137 Golden Banker's native AI pays one real Gold and buys the same discounted two-Gold spell at zero",()=>{
  let state=bankerFixture(3);const p=state.players[0];p.shop=[];p.additionalSpellShop=[];p.gold=2;
  const id=bankerSpell(state,"tavern-spell-might-of-stormwind");
  state=bankerAllBots(state);
  const rows:import("../lib/game/engine.ts").AiRecruitFlowRow[]=[];
  const observed=advanceHeadlessGameWithRecruitFlowDiagnostics(state,row=>rows.push(row));
  assert.deepEqual(observed,advanceHeadlessGame(state));
  const row=rows.find(r=>r.seat==="player-1")!;
  assert.equal(row.activations?.filter(r=>r.sourceDefinitionId===S15_CROOKED_BANKER_ID).length,1);
  assert.equal(row.goldSpend.activation,1);
  assert.deepEqual(row.purchases.find(x=>x.instanceId===id),
    {kind:"tavernSpell",instanceId:id,definitionId:"tavern-spell-might-of-stormwind",currency:"gold",cost:0,bankerGoldSaved:2});
});
test("v137 native AI buys one useful replacement and one real spell with ordinary Banker's same-offer rebates",()=>{
  let state=bankerFixture();
  for(const id of ["BG29_611","BGS_119","s15-BG31_815","s15-BG37_238","BG35_801","BG24_009"]){
    state=playMinion(buyCopies(state,id),id);
  }
  state=refreshOnly(state,S15_CROOKED_BANKER_ID,1,4);
  const p=state.players[0];assert.equal(p.board.length,7);p.shop[0].attack=30;p.shop[0].health=30;
  p.board[0].attack=45;p.board[0].health=45;
  p.gold=4;p.additionalSpellShop=[];
  const soldOffer=p.shop[0].instanceId,spell=bankerSpell(state,"tavern-spell-might-of-stormwind");
  state=bankerAllBots(state);
  const rows:import("../lib/game/engine.ts").AiRecruitFlowRow[]=[];
  const actual=advanceHeadlessGameWithRecruitFlowDiagnostics(state,r=>rows.push(r));
  assert.deepEqual(actual,advanceHeadlessGame(state));
  const row=rows.find(r=>r.seat==="player-1")!;
  assert.equal(row.goldSpend.activation,1);
  assert.equal(row.purchases.find(x=>x.instanceId===soldOffer)?.bankerGoldSaved,1);
  assert.equal(row.purchases.find(x=>x.instanceId===spell)?.bankerGoldSaved,1);
});
test("v137 regular Banker does not pay to reduce a sole one-Gold spell; training action is legal and opaque",()=>{
  let state=bankerFixture();const p=state.players[0];p.shop=[];p.additionalSpellShop=[];p.gold=1;
  bankerSpell(state,"tavern-spell-fortify");state=bankerAllBots(state);
  const rows:import("../lib/game/engine.ts").AiRecruitFlowRow[]=[];
  advanceHeadlessGameWithRecruitFlowDiagnostics(state,r=>rows.push(r));
  assert.equal(rows.find(r=>r.seat==="player-1")?.goldSpend.activation,undefined);
  const env=AiTrainingEnvironment.fromHeadlessState(state,1);
  const action=env.legalActions().find(a=>a.type==="ACTIVATE_MINION")!;
  assert.ok(action);assert.deepEqual(action.source,{zone:"board",index:0});assert.deepEqual(action.cost,{currency:"gold",amount:1});
  assert.doesNotMatch(JSON.stringify(action),/sourceInstanceId|player-|rngState|spellPool/);
  const stepped=env.step(action.token);
  assert.equal(stepped.accepted,true);assert.equal(stepped.observation.own.gold,0);
  assert.equal(stepped.observation.own.spellShop?.shopGoldPriceReduction,1);
  assert.ok(!stepped.legalActions.some(a=>a.type==="ACTIVATE_MINION"));
});

test("v137 Banker cannot overflow a valid saved offer reduction",()=>{
  let state=bankerFixture(3);state.players[0].shop[0].shopGoldPriceReduction=Number.MAX_SAFE_INTEGER;
  assert.ok(restoreSave(state));state=bankerCast(state);
  assert.equal(state.players[0].shop[0].shopGoldPriceReduction,Number.MAX_SAFE_INTEGER);
  assert.equal(getMinionPurchaseQuote(state,state.players[0].id,0)?.cost,0);assert.ok(restoreSave(state));
});

function templeFixture(copies=1,other=true):GameState{
  let state=createGame(1,undefined,FROSTLAMP_SEASON_ID,S15_V138_ROSTER_VERSION);
  state.players[0].heroPowerId=null;state.players[0].trinketIds=[];state.lobbySystemsEnabled=false;state.systemEventId=null;
  state=playMinion(buyCopies(state,S15_TEMPLE_KEEPER_ID,copies),S15_TEMPLE_KEEPER_ID);
  if(other) state=playMinion(buyCopies(state,"BG35_801"),"BG35_801");
  const p=state.players[0];p.gold=0;p.hand=p.hand.filter(c=>c.kind!=="tripleReward");p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.freeRefreshes=0;state.round=8;
  return state;
}
function templeSource(state:GameState){return state.players[0].board.find(c=>c.definitionId===S15_TEMPLE_KEEPER_ID)!;}
function templeTarget(state:GameState){return state.players[0].board.find(c=>c.definitionId==="BG35_801")!;}
function templeActivate(state:GameState,target=templeTarget(state).instanceId){return gameReducer(state,{type:"ACTIVATE_MINION",sourceInstanceId:templeSource(state).instanceId,targetInstanceId:target});}
function temporaryCount(card:ReturnType<typeof templeTarget>){return V117_KEYWORDS.filter(([,marker])=>card[marker]===true).length;}
test("v138 Temple Keeper exact normal/golden print, new neutral pool entrant and prior roster isolation",()=>{
  const d=getMinionDefinition(S15_TEMPLE_KEEPER_ID);
  assert.deepEqual([d.cardId,d.goldenCardId,d.name,d.tier,d.attack,d.health,d.tribes,d.activate],
    ["BG37_312","BG37_312_G","神殿守卫",5,6,8,[],{kind:"grantTemporaryBonusKeywords",cost:0}]);
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(1,undefined,season,S15_V137_ROSTER_VERSION),now=createGame(1,undefined,season,S15_V138_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[S15_TEMPLE_KEEPER_ID]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)),[]);
    assert.deepEqual(now.spellPool,old.spellPool);assert.ok(now.pool[S15_TEMPLE_KEEPER_ID]>0);
    assert.ok(restoreSave(now));assert.ok(restoreSave(old));
    old.pool[S15_TEMPLE_KEEPER_ID]=1;assert.equal(normalizePersistedGameState(old),null);
  }
});
test("v138 normal and Golden Temple activate for zero Gold and grant two/four distinct temporary missing keywords",()=>{
  for(const copies of [1,3]){
    let state=templeFixture(copies),p=state.players[0];const target=templeTarget(state);
    for(const [key,marker] of V117_KEYWORDS){target[key]=false;delete target[marker];}
    target.divineShield=true;
    const q=getMinionActivationQuote(state,p.id,templeSource(state).instanceId);
    assert.deepEqual(q,{cost:0,affordable:true,usable:true,usedThisTurn:false,targetInstanceIds:[target.instanceId]});
    const spent=p.goldSpentThisTurn;
    assert.equal(templeActivate(state,templeSource(state).instanceId),state);
    assert.equal(templeActivate(state,"wrong"),state);
    const result=templeActivate(state);
    assert.deepEqual(templeActivate(state),result);
    state=restoreSave(result);p=state.players[0];
    assert.equal(p.gold,0);assert.equal(p.goldSpentThisTurn,spent);
    assert.equal(temporaryCount(templeSource(state)),0);
    assert.equal(temporaryCount(templeTarget(state)),copies===3?4:2);
    assert.equal(templeTarget(state).divineShield,true);
    assert.notEqual(templeTarget(state).temporaryDivineShield,true);
    assert.equal(templeActivate(state),state);
  }
});
test("v138 Temple on missing-only pool caps grants, never removes a permanent keyword, expires next turn and refreshes",()=>{
  let state=templeFixture(3),target=templeTarget(state);
  for(const [key,marker] of V117_KEYWORDS){target[key]=key!=="resilient";delete target[marker];}
  state=templeActivate(state);target=templeTarget(state);
  assert.equal(target.temporaryResilient,true);assert.equal(temporaryCount(target),1);
  state=playMinion(buyCopies(state,"BG35_801"),"BG35_801");
  const human=state.players[0],enemy=state.players[1];enemy.board=[human.board.pop()!];
  prepareTravelFight(state,1,1);human.gold=0;
  state=gameReducer(state,{type:"END_TURN"});
  assert.equal(templeTarget(state).temporaryResilient,true);
  state=restoreSave(gameReducer(state,{type:"CONTINUE"}));
  assert.notEqual(templeTarget(state).resilient,true);
  assert.equal(temporaryCount(templeTarget(state)),0);
  for(const [key] of V117_KEYWORDS)if(key!=="resilient")assert.equal(templeTarget(state)[key],true);
  assert.equal(getMinionActivationQuote(state,state.players[0].id,templeSource(state).instanceId)?.usedThisTurn,false);
});
test("v138 single Temple has no target; two Temples use independent physical counters",()=>{
  let state=templeFixture(1,false);const source=templeSource(state);
  assert.equal(getMinionActivationQuote(state,state.players[0].id,source.instanceId)?.usable,false);
  assert.equal(templeActivate(state,source.instanceId),state);
  state=playMinion(buyCopies(state,S15_TEMPLE_KEEPER_ID),S15_TEMPLE_KEEPER_ID);
  const [a,b]=state.players[0].board.map(c=>c.instanceId);
  state=templeActivate(state,b);
  state=gameReducer(state,{type:"ACTIVATE_MINION",sourceInstanceId:b,targetInstanceId:a});
  assert.ok(state.players[0].board.every(c=>temporaryCount(c)===2));
  assert.ok(restoreSave(state));
});
test("v138 native AI uses zero-cost Temple after spending available Gold; training exposes opaque legal target",()=>{
  let state=templeFixture();
  const target=templeTarget(state).instanceId;
  state=bankerAllBots(state);
  const rows:import("../lib/game/engine.ts").AiRecruitFlowRow[]=[];
  const result=advanceHeadlessGameWithRecruitFlowDiagnostics(state,row=>rows.push(row));
  assert.deepEqual(result,advanceHeadlessGame(state));
  const row=rows.find(r=>r.seat==="player-1")!;
  const activation=row.activations?.find(r=>r.sourceDefinitionId===S15_TEMPLE_KEEPER_ID);
  assert.equal(activation?.goldCost,0);assert.equal(activation?.targetId,target);
  assert.equal(row.goldSpend.activation,undefined);
  const env=AiTrainingEnvironment.fromHeadlessState(state,1);
  const action=env.legalActions().find(a=>a.type==="ACTIVATE_MINION")!;
  assert.ok(action);assert.deepEqual(action.source,{zone:"board",index:0});assert.deepEqual(action.cost,{currency:"gold",amount:0});
  assert.doesNotMatch(JSON.stringify(action),/sourceInstanceId|targetInstanceId|player-|rngState|spellPool/);
  const stepped=env.step(action.token);assert.equal(stepped.accepted,true);assert.equal(stepped.observation.own.gold,0);
  assert.ok(!stepped.legalActions.some(a=>a.type==="ACTIVATE_MINION"));
});

test("v138 Temple temporary keywords count in the actual Wave Watcher end-of-turn growth",()=>{
  let state=eligibleRotationState("s15-BG37_883",S15_V138_ROSTER_VERSION);
  state.players[0].heroPowerId=null;state.players[0].trinketIds=[];state.lobbySystemsEnabled=false;state.systemEventId=null;
  state=playMinion(buyCopies(state,S15_TEMPLE_KEEPER_ID),S15_TEMPLE_KEEPER_ID);
  state=playMinion(buyCopies(state,"s15-BG37_883"),"s15-BG37_883");
  state=playMinion(buyCopies(state,"BG35_801"),"BG35_801");
  let p=state.players[0];const enemy=state.players[1];enemy.board=[p.board.pop()!];
  prepareTravelFight(state,1,1);p.gold=0;
  const watcher=p.board.find(c=>c.definitionId==="s15-BG37_883")!;
  for(const c of p.board)for(const [key,marker] of V117_KEYWORDS){c[key]=false;delete c[marker];}
  state=templeActivate(state,watcher.instanceId);p=state.players[0];
  const after=p.board.find(c=>c.instanceId===watcher.instanceId)!;
  assert.equal(temporaryCount(after),2);
  const stats=[after.attack,after.health];
  state=gameReducer(state,{type:"END_TURN"});
  const resolved=state.players[0].board.find(c=>c.instanceId===watcher.instanceId)!;
  assert.deepEqual([resolved.attack,resolved.health],[stats[0]+12,stats[1]+9]);
});

test("Temple keyword receipt tracks actual legal targets and Wave Watcher pulse without changing native game",()=>{
  let state=eligibleRotationState("s15-BG37_883",S15_V138_ROSTER_VERSION);
  state.players[0].heroPowerId=null;state.players[0].trinketIds=[];state.lobbySystemsEnabled=false;state.systemEventId=null;
  for(const id of [S15_TEMPLE_KEEPER_ID,"s15-BG37_883","BG35_801"])state=playMinion(buyCopies(state,id),id);
  const p=state.players[0];p.gold=0;p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.freeRefreshes=0;state.round=10;
  for(const c of p.board)for(const [key,marker] of V117_KEYWORDS){c[key]=false;delete c[marker];}
  const watcher=p.board.find(c=>c.definitionId==="s15-BG37_883")!;
  watcher.divineShield=true;watcher.reborn=true;watcher.windfury=true;
  const source=templeSource(state).instanceId,watcherId=watcher.instanceId;
  state=bankerAllBots(state);
  const rows:import("../lib/game/engine.ts").AiEndTurnSourceRow[]=[];
  const observed=advanceHeadlessGameWithEndTurnSourceDiagnostics(state,r=>rows.push(r),true,true);
  assert.deepEqual(observed,advanceHeadlessGame(state));
  const row=rows.find(r=>r.seat==="player-1")!;
  assert.equal(row.templeKeywords?.length,1);
  const a=row.templeKeywords![0];assert.equal(a.sourceId,source);assert.equal(a.count,2);
  assert.deepEqual(a.watcherIds,[watcherId]);assert.equal(a.legalTargets.length,2);
  assert.ok(!a.legalTargets.some(t=>t.id===source));assert.ok(a.legalTargets.some(t=>t.id===a.targetId));
  assert.equal(a.targetKeywordsAfter.length-a.targetKeywordsBefore.length,2);
  const wave=row.events.find(e=>e.mechanic==="buffPerDistinctBonusKeyword"&&e.hostId===watcherId);
  assert.ok(wave?.visible);assert.ok(wave.retained.some(c=>c.id===watcherId&&c.delta>0));
  const disabled:import("../lib/game/engine.ts").AiEndTurnSourceRow[]=[];
  assert.deepEqual(advanceHeadlessGameWithEndTurnSourceDiagnostics(state,r=>disabled.push(r),true),observed);
  assert.ok(disabled.every(r=>r.templeKeywords===undefined));
});

function ossifierState(copies=1):GameState{
  let state=eligibleRotationState(S15_OSSIFIER_ID,S15_V139_ROSTER_VERSION);
  const p=state.players[0];p.heroPowerId=null;p.trinketIds=[];state.lobbySystemsEnabled=false;state.systemEventId=null;
  state=playMinion(buyCopies(state,S15_OSSIFIER_ID,copies),S15_OSSIFIER_ID);
  state.players[0].hand=state.players[0].hand.filter(c=>c.kind!=="tripleReward");
  return state;
}
function ossifier(state:GameState){return state.players[0].board.find(c=>c.definitionId===S15_OSSIFIER_ID)!;}
function ossifierProgress(state:GameState){return ossifier(state).effectCounters?.[OSSIFIER_CASTS_COUNTER]??0;}
function skeletons139(state:GameState){return state.players[0].board.filter(c=>c.definitionId==="live-skeleton-token");}
function ossifierArrow(state:GameState,target=ossifier(state).instanceId){return castMissionSpell(state,"tavern-spell-pointy-arrow",target);}
test("v139 Ossifier normal/Golden fixed print and ordinary Undead pool eligibility",()=>{
  const d=getMinionDefinition(S15_OSSIFIER_ID);
  assert.deepEqual([d.cardId,d.goldenCardId,d.name,d.tier,d.tribes,d.attack,d.health],
    ["BG37_110","BG37_110_G","化骨亡灵",4,["undead"],4,4]);
  const seed=ossifierState().seed;
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(seed,undefined,season,S15_V138_ROSTER_VERSION),now=createGame(seed,undefined,season,S15_V139_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[S15_OSSIFIER_ID]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)),[]);
    assert.equal(now.pool[S15_OSSIFIER_ID]>0,now.activeTribes.includes("undead"));assert.deepEqual(now.spellPool,old.spellPool);
    assert.ok(restoreSave(now));assert.ok(restoreSave(old));
    old.pool[S15_OSSIFIER_ID]=1;assert.equal(normalizePersistedGameState(old),null);
  }
});
test("v139 actual targeted Tavern spell produces one/two ordinary Skeletons, cap three actual casts, no fourth",()=>{
  for(const copies of [1,3]){
    let state=ossifierState(copies);
    assert.deepEqual([ossifier(state).attack,ossifier(state).health,ossifier(state).golden],[copies===3?8:4,copies===3?8:4,copies===3]);
    for(let i=1;i<=4;i++){
      state=restoreSave(ossifierArrow(state));
      assert.equal(ossifierProgress(state),Math.min(i,3));
      assert.equal(skeletons139(state).length,Math.min(i,3)*(copies===3?2:1));
      assert.ok(skeletons139(state).every(c=>!c.golden&&c.poolCopies===0&&c.attack===1&&c.health===1));
      assert.match(ossifier(state).description,new RegExp(`本回合剩余${Math.max(0,3-i)}次`));
    }
  }
});
test("v139 targets only the actual friendly source, non-targeted spells and shop cards do not summon",()=>{
  let state=ossifierState();state=playMinion(buyCopies(state,"BG35_801"),"BG35_801");
  const other=state.players[0].board.find(c=>c.definitionId==="BG35_801")!;
  state=ossifierArrow(state,other.instanceId);assert.equal(ossifierProgress(state),0);
  state=buyMissionSpell(state,"tavern-spell-tavern-coin");const coin=state.players[0].hand.find(c=>c.definitionId==="tavern-spell-tavern-coin")!;
  state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:coin.instanceId});assert.equal(ossifierProgress(state),0);
  state=buyMissionSpell(state,"tavern-spell-pointy-arrow");const arrow=state.players[0].hand.find(c=>c.definitionId==="tavern-spell-pointy-arrow")!;
  assert.equal(gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:arrow.instanceId,targetInstanceId:"wrong"}),state);
  state=refreshOnly(state,S15_OSSIFIER_ID,1,6);
  state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:arrow.instanceId,targetInstanceId:state.players[0].shop[0].instanceId});
  assert.equal(ossifierProgress(state),0);assert.equal(skeletons139(state).length,0);
  assert.equal(state.players[0].shop[0].effectCounters?.[OSSIFIER_CASTS_COUNTER],undefined);
  assert.ok(ossifier(state));
});
test("v139 full board consumes finite trigger on actual failed summon, does not add a body; next recruit refreshes",()=>{
  let state=ossifierState(3);
  for(let i=0;i<3;i++)state=ossifierArrow(state);
  for(const [k,v] of Object.entries(state.pool))if(v>0)state.pool[k]=0;
  assert.equal(state.players[0].board.length,7);
  const sold=state.players[0].board.findIndex(c=>c.definitionId==="live-skeleton-token");
  state=gameReducer(state,{type:"SELL_MINION",boardIndex:sold});
  state=ossifierArrow(state);assert.equal(state.players[0].board.length,6);
  // Fill using native summons from the Golden source and then add another
  // independent normal Ossifier which will attempt a summon when full.
  let s=ossifierState(3);s=playMinion(buyCopies(s,S15_OSSIFIER_ID),S15_OSSIFIER_ID);
  s=playMinion(buyCopies(s,"BG35_801"),"BG35_801");
  // Buy the spells before token summoning (a purchase runs normal Triple checking).
  s=buyMissionSpell(s,"tavern-spell-pointy-arrow");s=buyMissionSpell(s,"tavern-spell-pointy-arrow");
  const arrows=s.players[0].hand.filter(c=>c.definitionId==="tavern-spell-pointy-arrow");
  for(const arrow of arrows)s=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:arrow.instanceId,targetInstanceId:ossifier(s).instanceId});
  assert.equal(s.players[0].board.length,7);
  const normal=s.players[0].board.find(c=>c.definitionId===S15_OSSIFIER_ID&&!c.golden)!;
  s=ossifierArrow(s,normal.instanceId);assert.equal(s.players[0].board.length,7);
  assert.equal(s.players[0].board.find(c=>c.instanceId===normal.instanceId)?.effectCounters?.[OSSIFIER_CASTS_COUNTER],1);
  const human=s.players[0],enemy=s.players[1];enemy.board=[human.board.pop()!];
  prepareTravelFight(s,1,1);human.gold=0;
  s=gameReducer(s,{type:"END_TURN"});s=restoreSave(gameReducer(s,{type:"CONTINUE"}));
  assert.equal(s.players[0].board.find(c=>c.instanceId===normal.instanceId)?.effectCounters?.[OSSIFIER_CASTS_COUNTER],0);
  assert.match(s.players[0].board.find(c=>c.instanceId===normal.instanceId)!.description,/本回合剩余3次/);
});
test("v139 actual combat rally Blood Gem pulse is capped across the same turn, summoned tokens stay combat-only",()=>{
  for(const copies of [1,3]){
    let state=ossifierState(copies);
    // One genuine summon per remaining slot, then sell to provide combat space.
    state=ossifierArrow(state);state=ossifierArrow(state);
    while(skeletons139(state).length)state=gameReducer(state,{type:"SELL_MINION",boardIndex:state.players[0].board.findIndex(c=>c.definitionId==="live-skeleton-token")});
    state=playMinion(buyCopies(state,"s15-BG20_104"),"s15-BG20_104",0);
    state=playMinion(buyCopies(state,"BG35_801"),"BG35_801");
    const human=state.players[0];state.players[1].board=[human.board.pop()!];
    const bonker=human.board[0],source=ossifier(state);bonker.attack=100;bonker.health=100;source.attack=1;source.health=30;
    prepareTravelFight(state,1,150);human.gold=0;
    state=restoreSave(gameReducer(state,{type:"END_TURN"}));
    const events=state.lastBattle?.events??[];
    const summoned=events.filter(e=>e.type==="summon"&&e.targetPlayerId===human.id&&e.minion?.definitionId==="live-skeleton-token");
    assert.equal(summoned.length,copies===3?2:1);
    assert.ok(summoned.every(e=>!e.minion?.golden));
    assert.equal(skeletons139(state).length,0);
    state=restoreSave(gameReducer(state,{type:"CONTINUE"}));assert.equal(ossifierProgress(state),0);
  }
});
test("v139 actual new natural Triple retains current-turn cap and invalid counter rejected",()=>{
  let state=ossifierState();state=ossifierArrow(state);
  state=playMinion(buyCopies(state,S15_OSSIFIER_ID,2),S15_OSSIFIER_ID);
  assert.ok(ossifier(state).golden);assert.equal(ossifierProgress(state),1);
  for(const bad of [-1,4,1.5,Infinity]){
    const invalid=structuredClone(state);ossifier(invalid).effectCounters={[OSSIFIER_CASTS_COUNTER]:bad};
    assert.equal(normalizePersistedGameState(invalid),null);
  }
  const invalid=structuredClone(state);skeletons139(invalid)[0].effectCounters={[OSSIFIER_CASTS_COUNTER]:1};
  assert.equal(normalizePersistedGameState(invalid),null);
});
test("v139 native AI directs actual simple buff into an available Ossifier and creates a real token without extra gold",()=>{
  let state=ossifierState();state=playMinion(buyCopies(state,"BG35_801"),"BG35_801");
  state.players[0].board.find(c=>c.definitionId==="BG35_801")!.attack=20;
  state=buyMissionSpell(state,"tavern-spell-pointy-arrow");
  const hand=state.players[0].hand;const p=state.players[0];p.gold=0;p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.freeRefreshes=0;
  state=bankerAllBots(state);state.players[1].hand=hand;
  const sourceId=state.players[1].board.find(c=>c.definitionId===S15_OSSIFIER_ID)!.instanceId;
  const flow:import("../lib/game/engine.ts").AiRecruitFlowRow[]=[];
  const observed=advanceHeadlessGameWithRecruitFlowDiagnostics(state,r=>flow.push(r));
  assert.deepEqual(observed,advanceHeadlessGame(state));
  const receipt=flow.find(r=>r.seat==="player-1")?.ossifierPulses?.[0];
  assert.equal(receipt?.sourceId,sourceId);assert.equal(receipt?.attempts,1);assert.equal(receipt?.summonedIds.length,1);
  assert.equal(observed.players[1].board.find(c=>c.instanceId===sourceId)?.effectCounters?.[OSSIFIER_CASTS_COUNTER],1);
  assert.equal(observed.players[1].board.filter(c=>c.definitionId==="live-skeleton-token").length,1);
  assert.equal(observed.players[1].gold,0);
});

test("v139 two real failed Skeleton attempts from Golden Ossifier trigger actual Crasher warband growth twice",()=>{
  let state=ossifierState(3);
  state=playMinion(buyCopies(state,S15_TOMB_RAIDER_ID),S15_TOMB_RAIDER_ID);
  state=playMinion(buyCopies(state,"BG35_801"),"BG35_801");
  for(let i=0;i<3;i++)state=buyMissionSpell(state,"tavern-spell-pointy-arrow");
  const source=ossifier(state).instanceId;
  const arrows=state.players[0].hand.filter(c=>c.definitionId==="tavern-spell-pointy-arrow");
  for(const arrow of arrows.slice(0,2))state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:arrow.instanceId,targetInstanceId:source});
  assert.equal(state.players[0].board.length,7);
  const before=new Map(state.players[0].board.map(c=>[c.instanceId,[c.attack,c.health]] as const));
  state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:arrows[2].instanceId,targetInstanceId:source});
  assert.equal(ossifierProgress(state),3);assert.equal(state.players[0].board.length,7);
  for(const c of state.players[0].board){
    const prior=before.get(c.instanceId)!;
    assert.deepEqual([c.attack,c.health],[prior[0]+6+(c.instanceId===source?4:0),prior[1]+4]);
  }
  assert.ok(restoreSave(state));
});
test("v139 actual generated Spellcraft and Blood Gem each count one targeted cast and add one Skeleton",()=>{
  let s:GameState|undefined;
  const ids=[S15_OSSIFIER_ID,"BG27_002","BG20_100"];
  for(let seed=0x54a00;seed<0x54b00;seed++){
    const state=createGame(seed,undefined,FROSTLAMP_SEASON_ID,S15_V139_ROSTER_VERSION);
    if(ids.every(id=>state.pool[id]>0)){s=state;break;}
  }
  assert.ok(s);s.players[0].heroPowerId=null;s.players[0].trinketIds=[];s.lobbySystemsEnabled=false;s.systemEventId=null;
  for(const id of ids)s=playMinion(buyCopies(s,id),id);
  const spell=s.players[0].hand.find(c=>c.definitionId==="generated-slimy-shield")!,gem=s.players[0].hand.find(c=>c.kind==="bloodGem")!;
  assert.ok(spell&&gem);const target=ossifier(s).instanceId;
  s=gameReducer(s,{type:"CAST_SPELLCRAFT",cardInstanceId:spell.instanceId,targetInstanceId:target});
  assert.equal(ossifierProgress(s),1);
  s=gameReducer(s,{type:"CAST_BLOOD_GEM",cardInstanceId:gem.instanceId,targetInstanceId:target});
  assert.equal(ossifierProgress(s),2);assert.equal(skeletons139(s).length,2);assert.ok(restoreSave(s));
});

test("v139 AI still casts a legal simple spell on full-board Ossifier if actual Crasher overflow is valuable",()=>{
  let state=ossifierState(3);
  state=playMinion(buyCopies(state,S15_TOMB_RAIDER_ID),S15_TOMB_RAIDER_ID);
  state=playMinion(buyCopies(state,"BG35_801"),"BG35_801");
  for(let i=0;i<3;i++)state=buyMissionSpell(state,"tavern-spell-pointy-arrow");
  const source=ossifier(state).instanceId,arrows=state.players[0].hand.filter(c=>c.definitionId==="tavern-spell-pointy-arrow");
  for(const arrow of arrows.slice(0,2))state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:arrow.instanceId,targetInstanceId:source});
  assert.equal(state.players[0].board.length,7);
  const p=state.players[0];p.gold=0;p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.freeRefreshes=0;
  p.board.find(c=>c.definitionId==="BG35_801")!.attack=80;
  const hand=p.hand;state=bankerAllBots(state);state.players[1].hand=hand;
  const before=state.players[1].board.reduce((sum,c)=>sum+c.attack+c.health,0);
  const flow:import("../lib/game/engine.ts").AiRecruitFlowRow[]=[];
  const next=advanceHeadlessGameWithRecruitFlowDiagnostics(state,r=>flow.push(r));
  assert.deepEqual(next,advanceHeadlessGame(state));
  assert.deepEqual(flow.find(r=>r.seat==="player-1")?.ossifierPulses,[{sourceId:source,golden:true,used:3,attempts:2,boardBefore:7,summonedIds:[]}]);
  assert.equal(next.players[1].board.find(c=>c.instanceId===source)?.effectCounters?.[OSSIFIER_CASTS_COUNTER],3);
  assert.equal(next.players[1].board.length,7);
  assert.ok(next.players[1].board.reduce((sum,c)=>sum+c.attack+c.health,0)>=before+74);
});

function abominationState(copies=1):GameState{
  let state=eligibleRotationState(S15_THUNDERING_ABOMINATION_ID,S15_V140_ROSTER_VERSION);
  const p=state.players[0];p.heroPowerId=null;p.trinketIds=[];state.lobbySystemsEnabled=false;state.systemEventId=null;
  state=playMinion(buyCopies(state,S15_THUNDERING_ABOMINATION_ID,copies),S15_THUNDERING_ABOMINATION_ID);
  state.players[0].hand=state.players[0].hand.filter(c=>c.kind!=="tripleReward");
  return state;
}
function abomination(state:GameState){return state.players[0].board.find(c=>c.definitionId===S15_THUNDERING_ABOMINATION_ID)!;}
test("v140 exact print, no starting self-summon, old v139 pools and old saves remain valid",()=>{
  const d=getMinionDefinition(S15_THUNDERING_ABOMINATION_ID);
  assert.deepEqual([d.cardId,d.goldenCardId,d.name,d.tier,d.tribes,d.attack,d.health],
    ["BG30_124","BG30_124_G","雷鸣憎恶",5,["undead"],2,6]);
  for(const copies of [1,3]){
    const s=abominationState(copies),a=abomination(s);
    assert.deepEqual([a.attack,a.health,a.golden],copies===1?[2,6,false]:[4,12,true]);
    for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
      const old=createGame(s.seed,undefined,season,S15_V139_ROSTER_VERSION),now=createGame(s.seed,undefined,season,S15_V140_ROSTER_VERSION);
      assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[S15_THUNDERING_ABOMINATION_ID]);
      assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)),[]);
      assert.deepEqual(now.spellPool,old.spellPool);assert.ok(restoreSave(now));assert.ok(restoreSave(old));
      old.pool[S15_THUNDERING_ABOMINATION_ID]=1;assert.equal(normalizePersistedGameState(old),null);
    }
  }
});
test("v140 actual summons and typed overflow give normal or golden growth once per attempt only to watcher",()=>{
  for(const copies of [1,3]){
    let state=abominationState(copies);
    const scale=copies===3?2:1;
    state=playMinion(buyCopies(state,S15_OSSIFIER_ID,3),S15_OSSIFIER_ID);
    // The played Golden Undead is one actual successful summon.
    assert.deepEqual([abomination(state).attack,abomination(state).health],[5*scale,9*scale]);
    state=playMinion(buyCopies(state,"BG35_801"),"BG35_801");
    assert.deepEqual([abomination(state).attack,abomination(state).health],[5*scale,9*scale]);
    for(let i=0;i<3;i++)state=buyMissionSpell(state,"tavern-spell-pointy-arrow");
    state=buyCopies(state,S15_OSSIFIER_ID);
    const source=ossifier(state).instanceId,arrows=state.players[0].hand.filter(c=>c.definitionId==="tavern-spell-pointy-arrow");
    for(let i=0;i<3;i++){
      state=restoreSave(gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:arrows[i].instanceId,targetInstanceId:source}));
      assert.equal(state.players[0].board.length,Math.min(7,3+2*(i+1)));
      const growth=i===0?6:i===1?12:30;
      assert.deepEqual([abomination(state).attack,abomination(state).health],[(5+growth)*scale,(9+growth)*scale]);
      assert.ok(skeletons139(state).every(c=>c.attack===1&&c.health===1));
    }
    // A manual illegal hand play at capacity is not an actual summon attempt.
    assert.equal(state.players[0].board.length,7);
    const h=state.players[0].hand.findIndex(c=>c.definitionId===S15_OSSIFIER_ID);
    assert.ok(h>=0);
    const before=[abomination(state).attack,abomination(state).health];
    const rejected=gameReducer(state,{type:"PLAY_MINION",handIndex:h});
    assert.deepEqual([abomination(rejected).attack,abomination(rejected).health],before);
  }
});
test("v140 AI redirects a simple spell to actual full-board Ossifier when Abomination can grow, no Crasher needed",()=>{
  let state=abominationState();
  state=playMinion(buyCopies(state,S15_OSSIFIER_ID,3),S15_OSSIFIER_ID);
  state=playMinion(buyCopies(state,"BG35_801"),"BG35_801");
  for(let i=0;i<3;i++)state=buyMissionSpell(state,"tavern-spell-pointy-arrow");
  const source=ossifier(state).instanceId,arrows=state.players[0].hand.filter(c=>c.definitionId==="tavern-spell-pointy-arrow");
  for(const arrow of arrows.slice(0,2))state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:arrow.instanceId,targetInstanceId:source});
  assert.equal(state.players[0].board.length,7);
  const p=state.players[0],watcher=abomination(state).instanceId,before=abomination(state).attack;
  p.gold=0;p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.freeRefreshes=0;
  p.board.find(c=>c.definitionId==="BG35_801")!.attack=80;
  const hand=p.hand;state=bankerAllBots(state);state.players[1].hand=hand;
  const flow:import("../lib/game/engine.ts").AiRecruitFlowRow[]=[];
  const next=advanceHeadlessGameWithRecruitFlowDiagnostics(state,r=>flow.push(r));
  assert.deepEqual(next,advanceHeadlessGame(state));
  assert.deepEqual(flow.find(r=>r.seat==="player-1")?.ossifierPulses,[{sourceId:source,golden:true,used:3,attempts:2,boardBefore:7,summonedIds:[]}]);
  assert.equal(next.players[1].board.find(c=>c.instanceId===watcher)?.attack,before+18);
  assert.equal(next.players[1].gold,0);
});

const RITUAL141="s15-BG37_900",RITUAL_PAYLOAD141="s15-BG37_900e",GARGOYLE141="s15-BG37_041";
function scareFixture(copies=1):GameState{
  let state=eligibleRotationState(S15_SCARETAKER_ID,S15_V141_ROSTER_VERSION);
  const p=state.players[0];p.heroPowerId=null;p.trinketIds=[];state.lobbySystemsEnabled=false;state.systemEventId=null;
  state=engineerAdd(state,S15_SCARETAKER_ID,copies);
  state.round=10;return state;
}
function scareSource(state:GameState){return state.players[0].board.find(c=>c.definitionId===S15_SCARETAKER_ID)!;}
function ritualIds141(c:BoardMinionInstance){return (c.learnedDeathrattles??[]).filter(r=>r.definitionId===RITUAL_PAYLOAD141).map(r=>r.sourceInstanceId);}
function scareActivate(state:GameState,targetInstanceId?:string,sourceInstanceId=scareSource(state).instanceId){
  return gameReducer(state,{type:"ACTIVATE_MINION",sourceInstanceId,targetInstanceId});
}
test("v141 Scaretaker exact print and one added ordinary pool key in each season, old v140 saves isolated",()=>{
  const d=getMinionDefinition(S15_SCARETAKER_ID);
  assert.deepEqual([d.cardId,d.goldenCardId,d.name,d.tier,d.attack,d.health,d.tribes,d.activate],
    ["BG37_871","BG37_871_G","惊悚管理员",4,5,4,["undead"],{kind:"castUnholyRitual",cost:1}]);
  const seed=scareFixture().seed;
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(seed,undefined,season,S15_V140_ROSTER_VERSION),now=createGame(seed,undefined,season,S15_V141_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[S15_SCARETAKER_ID]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)),[]);
    assert.equal(now.pool[S15_SCARETAKER_ID]>0,now.activeTribes.includes("undead"));assert.deepEqual(now.spellPool,old.spellPool);
    assert.ok(restoreSave(now));assert.ok(restoreSave(old));
    old.pool[S15_SCARETAKER_ID]=1;assert.equal(normalizePersistedGameState(old),null);
  }
});
test("v141 exact distinct legal Undead target, one actual Gold, one or two real casts and no hand or pool consumption",()=>{
  for(const copies of [1,3]){
    let state=scareFixture(copies);
    const source=scareSource(state);
    assert.deepEqual(getMinionActivationQuote(state,state.players[0].id,source.instanceId),
      {cost:1,affordable:true,usable:false,usedThisTurn:false,targetInstanceIds:[]});
    state=engineerAdd(state,GARGOYLE141);state=engineerAdd(state,"BG35_801");
    const p=state.players[0],target=host136(state,GARGOYLE141),other=host136(state,"BG35_801");
    assert.deepEqual(getMinionActivationQuote(state,p.id,source.instanceId)?.targetInstanceIds,[target.instanceId]);
    assert.equal(scareActivate(state,source.instanceId),state);assert.equal(scareActivate(state,other.instanceId),state);
    assert.equal(scareActivate(state,"unknown"),state);assert.equal(scareActivate(state),state);
    p.gold=0;assert.equal(scareActivate(state,target.instanceId),state);p.gold=1;
    const casts=p.tavernSpellsCastThisTurn,spent=p.goldSpentThisTurn,hand=p.hand.map(c=>c.instanceId);
    const stock=state.spellPool[RITUAL141];
    state=restoreSave(scareActivate(state,target.instanceId));
    const after=state.players[0],ids=ritualIds141(host136(state,GARGOYLE141));
    assert.equal(after.gold,0);assert.equal(after.goldSpentThisTurn,spent+1);
    assert.equal(after.tavernSpellsCastThisTurn,casts+(copies===3?2:1));
    assert.equal(state.spellPool[RITUAL141],stock);assert.deepEqual(after.hand.map(c=>c.instanceId),hand);
    assert.equal(ids.length,copies===3?2:1);assert.equal(new Set(ids).size,ids.length);
    assert.ok(host136(state,GARGOYLE141).learnedDeathrattles?.every(r=>!r.golden));
    assert.equal(ritualIds141(scareSource(state)).length,0);
    after.gold=10;assert.equal(scareActivate(state,target.instanceId),state);
  }
});
test("v141 Golden Scaretaker and actual Golden Balinda cast six separate Rituals on Golden target; no artificial target multiplier",()=>{
  let state=scareFixture(3);state=engineerAdd(state,"BG35_883",3);state=engineerAdd(state,GARGOYLE141,3);
  const target=host136(state,GARGOYLE141),p=state.players[0],casts=p.tavernSpellsCastThisTurn;
  state=restoreSave(scareActivate(state,target.instanceId));
  assert.equal(state.players[0].tavernSpellsCastThisTurn,casts+6);
  const rows=host136(state,GARGOYLE141).learnedDeathrattles?.filter(r=>r.definitionId===RITUAL_PAYLOAD141)??[];
  assert.equal(rows.length,6);assert.equal(new Set(rows.map(r=>r.sourceInstanceId)).size,6);
  assert.ok(rows.every(r=>!r.golden));assert.equal(state.players[0].gold,9);
});
test("v141 actual Gold activation uses Ossifier's last pulse, one successful and one failed typed summon, and then caps",()=>{
  let state=scareFixture(3);state=engineerAdd(state,S15_THUNDERING_ABOMINATION_ID);state=engineerAdd(state,S15_OSSIFIER_ID,3);
  for(let i=0;i<2;i++)state=buyMissionSpell(state,"tavern-spell-pointy-arrow");
  for(const arrow of state.players[0].hand.filter(c=>c.definitionId==="tavern-spell-pointy-arrow"))
    state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:arrow.instanceId,targetInstanceId:ossifier(state).instanceId});
  assert.equal(state.players[0].board.length,7);assert.equal(ossifierProgress(state),2);
  state=gameReducer(state,{type:"SELL_MINION",boardIndex:state.players[0].board.findIndex(c=>c.definitionId==="live-skeleton-token")});
  assert.equal(state.players[0].board.length,6);
  const before=abomination(state).attack;state.players[0].gold=1;
  state=restoreSave(scareActivate(state,ossifier(state).instanceId));
  assert.equal(state.players[0].gold,0);assert.equal(state.players[0].board.length,7);
  assert.equal(ossifierProgress(state),3);assert.equal(abomination(state).attack,before+3+9);
  assert.equal(ritualIds141(ossifier(state)).length,2);
});
test("v141 actual ritual learned by paid activation triggers native combat and recruit death; source refreshes next turn",()=>{
  let state=scareFixture(3);state=engineerAdd(state,GARGOYLE141);
  const target=host136(state,GARGOYLE141).instanceId;
  state=scareActivate(state,target);const ids=ritualIds141(host136(state,GARGOYLE141));assert.equal(ids.length,2);
  const combat=structuredClone(restoreSave(state));isolateV57Fight(combat);
  combat.players[0].board.find(c=>c.instanceId===target)!.taunt=true;
  let fought=gameReducer(combat,{type:"END_TURN"});const battle=fought.lastBattle;assert.ok(battle);
  const tokens=battle.events.filter(e=>e.type==="summon"&&e.actorInstanceId===target&&e.minion?.definitionId==="live-skeleton-token");
  assert.equal(tokens.length,2);assert.ok(tokens.every(e=>e.minion?.golden===false&&e.minion?.attack===1&&e.minion?.health===1));
  fought=restoreSave(gameReducer(fought,{type:"CONTINUE"}));assert.equal(getMinionActivationQuote(fought,fought.players[0].id,scareSource(fought).instanceId)?.usedThisTurn,false);
  assert.deepEqual(ritualIds141(host136(fought,GARGOYLE141)),ids);
  const slaughter="tavern-spell-slaughter";state=buyMissionSpell(state,slaughter);
  const hand=state.players[0].hand.find(c=>c.definitionId===slaughter)!;
  state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:hand.instanceId,targetInstanceId:target});
  assert.equal(skeletons139(state).length,2);assert.ok(restoreSave(state));
});
test("v141 native AI spends actual one Gold and routes Ritual through existing Ossifier to real immediate growth",()=>{
  let state=scareFixture();state=engineerAdd(state,S15_THUNDERING_ABOMINATION_ID);
  state=engineerAdd(state,S15_OSSIFIER_ID);
  const p=state.players[0],source=scareSource(state).instanceId,target=ossifier(state).instanceId,before=abomination(state).attack;
  p.gold=1;p.hand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.freeRefreshes=0;
  state=bankerAllBots(state);
  const rows:import("../lib/game/engine.ts").AiRecruitFlowRow[]=[];
  const next=advanceHeadlessGameWithRecruitFlowDiagnostics(state,r=>rows.push(r));
  assert.deepEqual(next,advanceHeadlessGame(state));
  const row=rows.find(r=>r.seat==="player-1")!;const receipt=row.activations?.find(a=>a.sourceId===source);
  assert.ok(receipt);assert.equal(receipt.targetId,target);assert.equal(receipt.goldCost,1);
  assert.equal(row.goldSpend.activation,1);assert.equal(receipt.ritualAddedIds?.length,1);
  assert.equal(row.ossifierPulses?.[0].summonedIds.length,1);
  assert.equal(next.players[1].board.find(c=>c.definitionId===S15_THUNDERING_ABOMINATION_ID)?.attack,before+3);
  assert.equal(next.players[1].gold,0);
});
test("v141 invalid activation counters on other body or future round reject persisted saves",()=>{
  let s=scareFixture();s=engineerAdd(s,GARGOYLE141);s=scareActivate(s,host136(s,GARGOYLE141).instanceId);
  assert.ok(restoreSave(s));
  for(const bad of [0,-1,s.round+1,1.5,Infinity]){
    const invalid=structuredClone(s);scareSource(invalid).effectCounters={[S15_ACTIVATION_USED_ROUND_COUNTER]:bad};
    assert.equal(normalizePersistedGameState(invalid),null);
  }
  const invalid=structuredClone(s);host136(invalid,GARGOYLE141).effectCounters={[S15_ACTIVATION_USED_ROUND_COUNTER]:s.round};
  assert.equal(normalizePersistedGameState(invalid),null);
});
test("v141 detached combat receipt links the exact paid ritual IDs to actual normal skeletons without state drift",()=>{
  let s=scareFixture(3);s=engineerAdd(s,GARGOYLE141);
  const target=host136(s,GARGOYLE141).instanceId;s=scareActivate(s,target);
  const ids=ritualIds141(host136(s,GARGOYLE141));assert.equal(ids.length,2);
  isolateV57Fight(s);s.players[0].gold=0;s.players[0].shop=[];s.players[0].spellShop=null;s.players[0].additionalSpellShop=[];
  s.players[0].board.find(c=>c.instanceId===target)!.taunt=true;
  for(const p of s.players)p.isHuman=false;
  const seen:import("../lib/game/engine.ts").AiRitualCombatReceipt[]=[];
  const observed=advanceHeadlessGameWithRecruitFlowDiagnostics(s,()=>{},false,false,undefined,undefined,undefined,undefined,undefined,false,r=>seen.push(r));
  assert.deepEqual(observed,advanceHeadlessGame(s));
  const linked=seen.filter(r=>r.seat==="player-0"&&r.hostId===target);
  assert.deepEqual(linked.map(r=>r.ritualId).sort(),[...ids].sort());
  assert.ok(linked.every(r=>r.summonedId&&r.originalHost&&!r.ghost&&r.boardBefore<7));
});

function skulkerFixture(copies=1):GameState{
  let s=eligibleRotationState(S15_GRAVEYARD_SKULKER_ID,S15_V142_ROSTER_VERSION);
  const p=s.players[0];p.heroPowerId=null;p.trinketIds=[];s.lobbySystemsEnabled=false;s.systemEventId=null;
  s=engineerAdd(s,S15_GRAVEYARD_SKULKER_ID,copies);s.round=10;return s;
}
function skulker(s:GameState){return host136(s,S15_GRAVEYARD_SKULKER_ID);}
function skulkerActivate(s:GameState,targetInstanceId?:string){
  return gameReducer(s,{type:"ACTIVATE_MINION",sourceInstanceId:skulker(s).instanceId,targetInstanceId});
}
test("v142 Graveyard Skulker verified print and default live pool only; preserve old v141",()=>{
  const d=getMinionDefinition(S15_GRAVEYARD_SKULKER_ID);
  assert.deepEqual([d.cardId,d.goldenCardId,d.tier,d.attack,d.health,d.tribes,d.activate],
    ["BG37_870","BG37_870_G",3,5,5,["undead"],{kind:"destroyUndeadForGold",cost:0}]);
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const seed=skulkerFixture().seed,old=createGame(seed,undefined,season,S15_V141_ROSTER_VERSION),now=createGame(seed,undefined,season,S15_V142_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[S15_GRAVEYARD_SKULKER_ID]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)),[]);
    assert.equal(now.pool[S15_GRAVEYARD_SKULKER_ID]>0,now.activeTribes.includes("undead"));
    assert.deepEqual(now.spellPool,old.spellPool);assert.ok(restoreSave(now));assert.ok(restoreSave(old));
    old.pool[S15_GRAVEYARD_SKULKER_ID]=1;assert.equal(normalizePersistedGameState(old),null);
  }
});
test("v142 normal and Golden destroy exactly one other living Undead at zero Gold with 2/4 payout; no sale or repeat",()=>{
  for(const copies of [1,3]){
    let s=skulkerFixture(copies);const source=skulker(s);
    assert.deepEqual(getMinionActivationQuote(s,s.players[0].id,source.instanceId),
      {cost:0,affordable:true,usable:false,usedThisTurn:false,targetInstanceIds:[]});
    s=engineerAdd(s,GARGOYLE141);s=engineerAdd(s,"BG35_801");
    const p=s.players[0],target=host136(s,GARGOYLE141),non=host136(s,"BG35_801");
    p.gold=0;
    assert.deepEqual(getMinionActivationQuote(s,p.id,source.instanceId)?.targetInstanceIds,[target.instanceId]);
    assert.equal(skulkerActivate(s,source.instanceId),s);assert.equal(skulkerActivate(s,non.instanceId),s);
    assert.equal(skulkerActivate(s,"unknown"),s);assert.equal(skulkerActivate(s),s);
    const spent=p.goldSpentThisTurn,pool=s.pool[GARGOYLE141],hand=p.hand.map(c=>c.instanceId);
    s=restoreSave(skulkerActivate(s,target.instanceId));
    assert.equal(s.players[0].gold,copies===3?4:2);assert.equal(s.players[0].goldSpentThisTurn,spent);
    assert.equal(s.pool[GARGOYLE141],pool+target.poolCopies);
    assert.deepEqual(s.players[0].hand.map(c=>c.instanceId),hand);
    assert.ok(!s.players[0].board.some(c=>c.instanceId===target.instanceId));
    assert.ok(s.players[0].board.some(c=>c.instanceId===non.instanceId));
    assert.equal(getMinionActivationQuote(s,p.id,source.instanceId)?.usedThisTurn,true);
    s=engineerAdd(s,GARGOYLE141);assert.equal(skulkerActivate(s,host136(s,GARGOYLE141).instanceId),s);
  }
});
test("v142 actual learned Ritual death and Crawler mission trigger with ordinary Skeleton and Abomination growth",()=>{
  let s=skulkerFixture(3);s=engineerAdd(s,GARGOYLE141);s=engineerAdd(s,S15_THUNDERING_ABOMINATION_ID);s=engineerAdd(s,S15_CRYPT_CRAWLER_ID);
  const target=host136(s,GARGOYLE141).instanceId,spell=s.players[0].hand.find(c=>c.definitionId===RITUAL141)!;
  assert.ok(spell);
  s=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:spell.instanceId,targetInstanceId:target});
  assert.equal(ritualIds141(host136(s,GARGOYLE141)).length,1);
  const a=abomination(s).attack,p=crawlerProgress(s);
  s.players[0].gold=0;s=restoreSave(skulkerActivate(s,target));
  assert.equal(s.players[0].gold,4);assert.equal(crawlerProgress(s),p+1);
  assert.equal(abomination(s).attack,a+3);assert.equal(skeletons139(s).length,1);
  assert.ok(!s.players[0].board.some(c=>c.instanceId===target));
  assert.equal(skeletons139(s)[0].golden,false);
  const combat=structuredClone(s);isolateV57Fight(combat);
  const next=restoreSave(gameReducer(gameReducer(combat,{type:"END_TURN"}),{type:"CONTINUE"}));
  assert.equal(getMinionActivationQuote(next,next.players[0].id,skulker(next).instanceId)?.usedThisTurn,false);
});
test("v142 AI directly receives Gold for a safe native death and retains an actual summon; never sacrifices the growth engine",()=>{
  let s=skulkerFixture();s=engineerAdd(s,GARGOYLE141);s=engineerAdd(s,S15_THUNDERING_ABOMINATION_ID);
  const target=host136(s,GARGOYLE141).instanceId,spell=s.players[0].hand.find(c=>c.definitionId===RITUAL141)!;
  s=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:spell.instanceId,targetInstanceId:target});
  const p=s.players[0],source=skulker(s).instanceId,a=abomination(s).attack;
  p.gold=0;p.shop=[];p.hand=[];p.spellShop=null;p.additionalSpellShop=[];p.freeRefreshes=0;
  // The controlled fixture has one immediate deterministic deathrattle and one surviving engine.
  s=bankerAllBots(s);const rows:import("../lib/game/engine.ts").AiRecruitFlowRow[]=[];
  const next=advanceHeadlessGameWithRecruitFlowDiagnostics(s,r=>rows.push(r));
  assert.deepEqual(next,advanceHeadlessGame(s));
  const row=rows.find(r=>r.seat==="player-1")!,receipt=row.activations?.find(r=>r.sourceId===source);
  assert.ok(receipt);assert.equal(receipt.targetId,target);assert.equal(receipt.destroyedId,target);
  assert.equal(receipt.goldCost,0);assert.equal(receipt.goldGained,2);assert.equal(receipt.boardAddedIds?.length,1);
  assert.equal(receipt.targetStatsAfter,null);
  assert.ok(next.players[1].board.some(c=>c.definitionId===S15_THUNDERING_ABOMINATION_ID&&c.attack>=a+3));
  assert.ok(!next.players[1].board.some(c=>c.instanceId===target));
});
test("v142 bad activation counters and false old roster injection reject saves",()=>{
  let s=skulkerFixture();s=engineerAdd(s,GARGOYLE141);s=skulkerActivate(s,host136(s,GARGOYLE141).instanceId);
  assert.ok(restoreSave(s));
  for(const bad of [0,-1,s.round+1,1.5,Infinity]){
    const x=structuredClone(s);skulker(x).effectCounters={[S15_ACTIVATION_USED_ROUND_COUNTER]:bad};
    assert.equal(normalizePersistedGameState(x),null);
  }
  const x=structuredClone(s);x.contentVersion=S15_V141_ROSTER_VERSION;
  assert.equal(normalizePersistedGameState(x),null);
});
test("v142 full warband sacrifice resolves exactly one slot and two actual overflow attempts",()=>{
  let s=skulkerFixture(3);s=engineerAdd(s,GARGOYLE141);s=engineerAdd(s,S15_THUNDERING_ABOMINATION_ID);
  s=engineerAdd(s,S15_SCARETAKER_ID,3);s=engineerAdd(s,S15_CRYPT_CRAWLER_ID);s=engineerAdd(s,"BG35_801");s=engineerAdd(s,S15_OSSIFIER_ID);
  assert.equal(s.players[0].board.length,7);
  const target=host136(s,GARGOYLE141).instanceId,spell=s.players[0].hand.find(c=>c.definitionId===RITUAL141)!;
  s=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:spell.instanceId,targetInstanceId:target});
  s=scareActivate(s,target);assert.equal(ritualIds141(host136(s,GARGOYLE141)).length,3);
  const before=abomination(s).attack,progress=crawlerProgress(s);
  s.players[0].gold=0;s=restoreSave(skulkerActivate(s,target));
  assert.equal(s.players[0].gold,4);
  assert.equal(s.players[0].board.length,7);assert.equal(skeletons139(s).length,1);
  assert.equal(abomination(s).attack,before+3+9+9);assert.equal(crawlerProgress(s),progress+1);
});

const TEMPEST_ELEMENTALS=["s15-BG34_856","s15-BG36_181","s15-BG37_015"] as const;
function tempestFixture(copies=1):GameState{
  let s=eligibleRotationState(S15_UNBOUND_TEMPEST_ID,S15_V143_ROSTER_VERSION);
  const p=s.players[0];p.heroPowerId=null;p.trinketIds=[];s.lobbySystemsEnabled=false;s.systemEventId=null;
  s=engineerAdd(s,S15_UNBOUND_TEMPEST_ID,copies);s.round=10;return s;
}
function tempest(s:GameState){return host136(s,S15_UNBOUND_TEMPEST_ID);}
function tempestProgress(s:GameState){return tempest(s).effectCounters?.cardPlayedProgress??0;}
function advanceTempestToTwo(s:GameState):GameState{
  s=engineerAdd(s,TEMPEST_ELEMENTALS[0]);s=engineerAdd(s,TEMPEST_ELEMENTALS[1]);assert.equal(tempestProgress(s),2);return s;
}
test("v143 exact Unbound Tempest current print, default normal pool and isolated v142 saves",()=>{
  const d=getMinionDefinition(S15_UNBOUND_TEMPEST_ID);
  assert.deepEqual([d.cardId,d.goldenCardId,d.name,d.tier,d.attack,d.health,d.tribes],
    ["BG36_352","BG36_352_G","无羁雷暴",6,3,9,["elemental"]]);
  const seed=tempestFixture().seed;
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(seed,undefined,season,S15_V142_ROSTER_VERSION),now=createGame(seed,undefined,season,S15_V143_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[S15_UNBOUND_TEMPEST_ID]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)),[]);
    assert.equal(now.pool[S15_UNBOUND_TEMPEST_ID]>0,now.activeTribes.includes("elemental"));
    assert.deepEqual(now.spellPool,old.spellPool);assert.ok(restoreSave(now));assert.ok(restoreSave(old));
    old.pool[S15_UNBOUND_TEMPEST_ID]=1;assert.equal(normalizePersistedGameState(old),null);
  }
});
test("v143 normal and Golden actual third Elemental play copies highest Health not Attack; does not consume donor",()=>{
  for(const copies of [1,3]){
    let s=tempestFixture(copies);
    assert.equal(tempestProgress(s),0);
    s=advanceTempestToTwo(s);
    s=buyCopies(s,TEMPEST_ELEMENTALS[2]);assert.equal(tempestProgress(s),2);
    // Native shop refresh gives two distinct offers; synthetic stats isolate the
    // highest-Health ordering from Attack and demonstrate copy, not consumption.
    s=refreshOnly(s,TEMPEST_ELEMENTALS[0],2,6);
    const p=s.players[0],donor=p.shop[0],other=p.shop[1];
    donor.attack=7;donor.health=30;other.attack=70;other.health=4;
    const shop=structuredClone(p.shop),before=structuredClone(tempest(s)),pool=structuredClone(s.pool);
    s=playMinion(s,TEMPEST_ELEMENTALS[2]);
    assert.equal(tempestProgress(s),0);
    assert.equal(tempest(s).attack,before.attack+(copies===3?14:7));
    assert.equal(tempest(s).health,before.health+(copies===3?60:30));
    assert.deepEqual(s.players[0].shop,shop);assert.deepEqual(s.pool,pool);
    s=restoreSave(s);assert.equal(tempestProgress(s),0);assert.match(tempest(s).description,/还剩3张/);
  }
});
test("v143 carries actual progress through save/recruit and ignores non-Elemental plays; empty shop resolves threshold without growth",()=>{
  let s=tempestFixture();s=engineerAdd(s,TEMPEST_ELEMENTALS[0]);assert.equal(tempestProgress(s),1);
  s=restoreSave(s);assert.equal(tempestProgress(s),1);assert.match(tempest(s).description,/还剩2张/);
  s=engineerAdd(s,"BG35_801");assert.equal(tempestProgress(s),1);
  isolateV57Fight(s);s=restoreSave(gameReducer(gameReducer(s,{type:"END_TURN"}),{type:"CONTINUE"}));
  assert.equal(tempestProgress(s),1);
  s=engineerAdd(s,TEMPEST_ELEMENTALS[1]);assert.equal(tempestProgress(s),2);
  s=buyCopies(s,TEMPEST_ELEMENTALS[2]);s.players[0].shop=[];
  const before=structuredClone(tempest(s));s=playMinion(s,TEMPEST_ELEMENTALS[2]);
  assert.equal(tempestProgress(s),0);assert.equal(tempest(s).attack,before.attack);assert.equal(tempest(s).health,before.health);
});
test("v143 actual native bot plays held third Elemental to copy a visible donor, observed without drift",()=>{
  let s=advanceTempestToTwo(tempestFixture());s=buyCopies(s,TEMPEST_ELEMENTALS[2]);
  s=refreshOnly(s,TEMPEST_ELEMENTALS[0],1,6);
  const p=s.players[0],donor=p.shop[0],source=tempest(s).instanceId;
  donor.attack=9;donor.health=35;p.gold=0;p.spellShop=null;p.additionalSpellShop=[];p.freeRefreshes=0;
  const hand=structuredClone(p.hand);
  s=bankerAllBots(s);s.players[1].hand=hand;
  const rows:import("../lib/game/engine.ts").AiRecruitFlowRow[]=[];
  const next=advanceHeadlessGameWithRecruitFlowDiagnostics(s,r=>rows.push(r));
  assert.deepEqual(next,advanceHeadlessGame(s));
  const r=rows.find(r=>r.seat==="player-1")!;
  const a=r.tempestPulses?.find(x=>x.sourceId===source);assert.ok(a);
  assert.equal(a.donorId,donor.instanceId);assert.deepEqual([a.attackGain,a.healthGain],[9,35]);
  assert.equal(a.sourceAttackAfter-a.sourceAttackBefore,9);assert.equal(a.sourceHealthAfter-a.sourceHealthBefore,35);
  assert.ok(r.afterEndTurn.board.some(c=>c.instanceId===source&&c.stats>=12+44));
});
test("v143 physical card-play progress validates, including invalid future values and old version injection",()=>{
  let s=tempestFixture();s=engineerAdd(s,TEMPEST_ELEMENTALS[0]);
  for(const bad of [-1,3,4,1.5,Infinity,"2"]){
    const x=structuredClone(s);(tempest(x).effectCounters as Record<string,unknown>).cardPlayedProgress=bad;
    assert.equal(normalizePersistedGameState(x),null);
  }
  const x=structuredClone(s);x.contentVersion=S15_V142_ROSTER_VERSION;assert.equal(normalizePersistedGameState(x),null);
});
test("v143 high-Health tie selects exactly one actual donor and Golden inherits native physical progress",()=>{
  let s=advanceTempestToTwo(tempestFixture());
  // Complete the actual triple after establishing one prior watcher.
  s=buyCopies(s,S15_UNBOUND_TEMPEST_ID,2);
  s=playMinion(s,S15_UNBOUND_TEMPEST_ID);
  s.players[0].hand=s.players[0].hand.filter(c=>c.kind!=="tripleReward");
  assert.ok(tempest(s).golden);
  assert.equal(tempestProgress(s),2);
  s=buyCopies(s,TEMPEST_ELEMENTALS[2]);
  s=refreshOnly(s,TEMPEST_ELEMENTALS[0],2,6);
  s.players[0].shop[0].attack=4;s.players[0].shop[0].health=20;
  s.players[0].shop[1].attack=12;s.players[0].shop[1].health=20;
  const before=structuredClone(tempest(s)),shop=structuredClone(s.players[0].shop);
  s=playMinion(s,TEMPEST_ELEMENTALS[2]);
  assert.equal(tempestProgress(s),0);assert.ok([8,24].includes(tempest(s).attack-before.attack));
  assert.equal(tempest(s).health-before.health,40);assert.deepEqual(s.players[0].shop,shop);
});

test("audited Bonus Keyword grants: native Temple records only newly gained temporary keywords, with no state changes",()=>{
  for(const copies of [1,3]){
    let state=templeFixture(copies);
    const target=templeTarget(state),source=templeSource(state);
    for(const [key,marker] of V117_KEYWORDS){target[key]=false;delete target[marker];}
    target.divineShield=true;
    state=bankerAllBots(state);
    const rows:import("../lib/game/engine.ts").AiBonusKeywordGainReceipt[]=[];
    const before=JSON.stringify(state);
    const observed=advanceHeadlessGameWithBonusKeywordGainDiagnostics(state,r=>rows.push(r));
    assert.deepEqual(observed,advanceHeadlessGame(state));
    assert.equal(JSON.stringify(state),before);
    const grants=rows.filter(r=>r.phase==="recruit"&&r.origin==="temple");
    assert.equal(grants.length,copies===3?4:2);
    assert.equal(new Set(grants.map(r=>r.keyword)).size,grants.length);
    assert.ok(grants.every(r=>r.targetId===target.instanceId&&r.sourceId===source.instanceId&&r.seat==="player-1"&&r.temporary&&!r.ghost));
    assert.ok(grants.every(r=>r.keyword!=="divineShield"));
    const p=observed.players[1].board.find(c=>c.instanceId===target.instanceId)!;
    assert.equal(p.divineShield,true);assert.equal(p.temporaryDivineShield??false,false);
    assert.ok(grants.every(r=>p[r.keyword]===true));
    // Scope restoration on callback failure, and no gain on temporary expiry.
    assert.throws(()=>advanceHeadlessGameWithBonusKeywordGainDiagnostics(state,()=>{throw Error("observer test");}),/observer test/);
    assert.deepEqual(advanceHeadlessGameWithBonusKeywordGainDiagnostics(state,()=>{}),observed);
    const nextRows:typeof rows=[];
    assert.deepEqual(advanceHeadlessGameWithBonusKeywordGainDiagnostics(observed,r=>nextRows.push(r)),advanceHeadlessGame(observed));
    assert.ok(!nextRows.some(r=>r.targetId===target.instanceId&&r.origin==="temple"));
  }
});

test("audited Bonus Keyword grants: native Invocation gives a temporary missing keyword, no duplicate on an existing keyword",()=>{
  for(const wasPresent of [false,true]){
    let state=spellOnly(invocationState(),V113_EARTH,2);
    const p=state.players[0],elemental=p.board.find(c=>c.definitionId===V113_ELEMENTAL)!;
    elemental.attack=5;elemental.health=8;elemental.taunt=wasPresent;elemental.temporaryTaunt=false;
    const neutral=p.board.find(c=>c.definitionId==="BG35_801")!;
    neutral.attack=40;neutral.health=40;
    p.gold=1;state.round=9;
    state=bankerAllBots(state);
    const rows:import("../lib/game/engine.ts").AiBonusKeywordGainReceipt[]=[];
    const observed=advanceHeadlessGameWithBonusKeywordGainDiagnostics(state,r=>rows.push(r));
    assert.deepEqual(observed,advanceHeadlessGame(state));
    const c=observed.players[1].board.find(m=>m.instanceId===elemental.instanceId)!;
    assert.equal(c.taunt,true);
    assert.equal(c.temporaryTaunt,!wasPresent);
    assert.equal(observed.players[1].gold,0);
    const grants=rows.filter(r=>r.phase==="recruit"&&r.origin==="invocation"&&r.targetId===elemental.instanceId);
    assert.equal(grants.length,wasPresent?0:1);
    if(!wasPresent)assert.deepEqual([grants[0].keyword,grants[0].temporary],["taunt",true]);
  }
});

const V144_PROGRESS_MISSIONS = [
  [S15_OBSESSIVE_ARTISAN_ID, ARTISAN_PURCHASES_COUNTER, 5, "张"],
  [S15_CRYPT_CRAWLER_ID, CRAWLER_DEATHS_COUNTER, 15, "个"],
  [S15_IMPERIAL_ID, IMPERIAL_ATTACKS_COUNTER, 5, "次"],
  [S15_THORN_WITCH_ID, THORN_WITCH_SPELLS_COUNTER, 8, "个"],
  [S15_BOT_LAUNCHER_ID, BOT_LAUNCHER_SHIELD_LOSSES_COUNTER, 5, "个"],
  [S15_LOTI_ID, LOTI_DAMAGE_COUNTER, 40, "点"],
  [S15_TREASURE_PARROT_ID, PARROT_DAMAGE_COUNTER, 30, "点"],
  [S15_GREYMIST_ID, GREYMIST_DAMAGE_COUNTER, 15, "点"],
] as const;

function missionTripleFixture(id:string,version:PlayableRosterVersion, copies=2):GameState{
  let state=eligibleRotationState(id,version);
  state.lobbySystemsEnabled=false;state.systemEventId=null;
  state.players[0].heroPowerId=null;state.players[0].trinketIds=[];
  state=buyCopies(state,id,copies);
  return state;
}

for(const [id,counter,total,unit] of V144_PROGRESS_MISSIONS){
  test(`v144 ${id} retains unfinished natural Triple progress in hand and restores it; v143 is unchanged`,()=>{
    for(const version of [S15_V143_ROSTER_VERSION,S15_V144_ROSTER_VERSION] as const){
      let state=missionTripleFixture(id,version);
      state=playMinion(state,id);
      const source=state.players[0].board[0];
      source.effectCounters={[counter]:2};
      const priorId=source.instanceId;
      state=restoreSave(buyCopies(state,id));
      const golden=state.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===id);
      assert.ok(golden?.kind==="minion"&&golden.golden);
      assert.notEqual(golden.instanceId,priorId);
      const expected=version===S15_V143_ROSTER_VERSION?0:(id===S15_OBSESSIVE_ARTISAN_ID?3:2);
      assert.equal(golden.effectCounters?.[counter]??0,expected);
      assert.equal(golden.effectCounters?.missionCompleted??0,0);
      assert.ok(golden.description.includes(`还剩${total-expected}${unit}！`));
      assert.ok(!state.players[0].board.some(c=>c.definitionId===id));
      assert.equal(state.pendingInteraction,null);
      state=restoreSave(playMinion(state,id));
      assert.equal(state.players[0].board[0].effectCounters?.[counter]??0,expected);
    }
  });

  test(`v144 ${id} combines overlapping unfinished counters by max, excludes completed source, resets all-completed`,()=>{
    for(const progresses of [[1,2],[total,1],[total,total]]){
      let state=missionTripleFixture(id,S15_V144_ROSTER_VERSION);
      state=playMinion(state,id);state=playMinion(state,id);
      state.players[0].board.forEach((source,i)=>{
        source.effectCounters={[counter]:progresses[i],...(progresses[i]===total?{missionCompleted:1}:{})};
      });
      state=restoreSave(buyCopies(state,id));
      const golden=state.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===id);
      assert.ok(golden?.kind==="minion"&&golden.golden);
      const expected=Math.max(0,...progresses.filter(progress=>progress<total).map(progress=>progress+(id===S15_OBSESSIVE_ARTISAN_ID?1:0)));
      assert.equal(golden.effectCounters?.[counter]??0,expected);
      assert.equal(golden.effectCounters?.missionCompleted??0,0);
      assert.ok(golden.description.includes(`还剩${total-expected}${unit}！`));
      assert.equal(state.pendingInteraction,null);
    }
  });
}

test("v144 Artisan actually earns progress, triples under hand pressure, then pays two discoveries only after the next board purchase",()=>{
  const id=S15_OBSESSIVE_ARTISAN_ID;
  let state=missionTripleFixture(id,S15_V144_ROSTER_VERSION);
  state=playMinion(state,id);
  // The other copy has never been played. Three paid spell purchases advance
  // only the owned board source; the third copy's purchase adds one more.
  for(let i=0;i<3;i++)state=buyArtisanCoin(state);
  const human=state.players[0];
  assert.equal(human.board[0].effectCounters?.[ARTISAN_PURCHASES_COUNTER],3);
  human.hand=human.hand.filter(c=>c.kind==="minion");
  human.hand.push(...Array.from({length:8},(_,i)=>({
    kind:"bloodGem" as const,instanceId:"mission-v144-gem-"+i,definitionId:"blood-gem" as const,
    cardId:"BG20_GEM" as const,name:"鲜血宝石" as const,description:"使一个友方随从获得+1/+1。",spellFamily:"bloodGem" as const,
  })));
  state=restoreSave(buyCopies(state,id));
  assert.equal(state.players[0].hand.length,9);
  const golden=state.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===id);
  assert.ok(golden?.kind==="minion"&&golden.golden);
  assert.equal(golden.effectCounters?.[ARTISAN_PURCHASES_COUNTER],4);
  assert.equal(state.pendingInteraction,null);
  state=playMinion(state,id);
  state.players[0].hand=[];
  artisanRewardPool(state);
  state=buyArtisanCoin(state);
  assert.equal(state.players[0].board[0].effectCounters?.missionCompleted,1);
  state=consumeArtisanRewards(state,2);
  state=buyArtisanCoin(state);
  assert.equal(state.pendingInteraction,null);
  assert.equal(state.players[0].board[0].effectCounters?.[ARTISAN_PURCHASES_COUNTER],5);
});

test("v144 new games have exactly the v143 roster including spells, special tier-seven and save eligibility",()=>{
  for(const season of [undefined,FROSTLAMP_SEASON_ID,FROSTLAMP_V1_SEASON_ID]){
    assert.deepEqual(minionDefinitionsForSeason(season,S15_V144_ROSTER_VERSION),minionDefinitionsForSeason(season,S15_V143_ROSTER_VERSION));
    assert.deepEqual(tavernSpellDefinitionsForSeason(season,S15_V144_ROSTER_VERSION),tavernSpellDefinitionsForSeason(season,S15_V143_ROSTER_VERSION));
    const old=createGame(0x7166,undefined,season,S15_V143_ROSTER_VERSION);
    const current=createGame(0x7166,undefined,season,S15_V144_ROSTER_VERSION);
    assert.deepEqual(restoreSave(old).pool,old.pool);
    assert.deepEqual(restoreSave(current).pool,current.pool);
    assert.deepEqual({...current, contentVersion: old.contentVersion},old);
  }
  assert.deepEqual(rosterRotationEligibility(S15_V144_ROSTER_VERSION),rosterRotationEligibility(S15_V143_ROSTER_VERSION));
  assert.deepEqual(tierSevenDefinitionsForRosterVersion(S15_V144_ROSTER_VERSION),tierSevenDefinitionsForRosterVersion(S15_V143_ROSTER_VERSION));
});

test("v144 native in-place Golden spell preserves partial and completed Crawler progress",()=>{
  for(const completed of [false,true]){
    let state=missionTripleFixture(S15_CRYPT_CRAWLER_ID,S15_V144_ROSTER_VERSION,1);
    state=playMinion(state,S15_CRYPT_CRAWLER_ID);
    const source=crawler(state);
    const progress=completed?15:13;
    source.effectCounters={[CRAWLER_DEATHS_COUNTER]:progress,...(completed?{missionCompleted:1}:{})};
    state=restoreSave(castMissionSpell(state,S15_EYES_OF_EARTH_MOTHER_ID,source.instanceId));
    assert.equal(crawler(state).instanceId,source.instanceId);
    assert.equal(crawler(state).golden,true);
    assert.equal(crawlerProgress(state),progress);
    assert.equal(crawler(state).effectCounters?.missionCompleted??0,completed?1:0);
  }
});

test("v144 natural Crawler Triple retains final death progress and actually grants golden +20 Undead army Attack only once",()=>{
  let state=missionTripleFixture(S15_CRYPT_CRAWLER_ID,S15_V144_ROSTER_VERSION);
  state=playMinion(state,S15_CRYPT_CRAWLER_ID);
  crawler(state).effectCounters={[CRAWLER_DEATHS_COUNTER]:14};
  state=playMinion(restoreSave(buyCopies(state,S15_CRYPT_CRAWLER_ID)),S15_CRYPT_CRAWLER_ID);
  const source=crawler(state);source.attack=100;source.health=100;
  state=buyCopies(state,"BG35_801");state=playMinion(state,"BG35_801",0);
  const ally=state.players[0].board[0];ally.attack=1;ally.health=1;ally.taunt=true;
  state.players[1].board=[{...structuredClone(ally),instanceId:"v144-crawler-wall",poolCopies:0}];
  prepareTravelFight(state,10,100);
  state=restoreSave(gameReducer(state,{type:"END_TURN"}));
  assert.equal(crawlerProgress(state),15);
  assert.equal(crawler(state).effectCounters?.missionCompleted,1);
  assert.equal(state.players[0].undeadArmyAttackBonus,20);
  state=gameReducer(state,{type:"CONTINUE"});prepareTravelFight(state,10,100);
  state=restoreSave(gameReducer(state,{type:"END_TURN"}));
  assert.equal(state.players[0].undeadArmyAttackBonus,20);
});

test("v144 AI uses same purchase and natural Triple progress as player",()=>{
  let state=missionTripleFixture(S15_CRYPT_CRAWLER_ID,S15_V144_ROSTER_VERSION);
  state=playMinion(state,S15_CRYPT_CRAWLER_ID);
  crawler(state).effectCounters={[CRAWLER_DEATHS_COUNTER]:13};
  state=refreshOnly(state,S15_CRYPT_CRAWLER_ID,1,3);
  const human=state.players[0],ai=state.players[1],offer=human.shop[0];
  ai.board=human.board;human.board=[];ai.hand=human.hand;human.hand=[];
  ai.shop=[offer];human.shop=[];
  ai.gold=3;ai.tavernTier=3;ai.heroPowerId=null;ai.trinketIds=[];
  ai.spellShop=null;ai.additionalSpellShop=[];ai.health=40;ai.armor=0;ai.freeRefreshes=0;
  state.round=8;
  state=gameReducer(state,{type:"END_TURN"});
  const settled=state.players[1],golden=settled.board.find(c=>c.definitionId===S15_CRYPT_CRAWLER_ID&&c.golden);
  assert.ok(golden);
  assert.equal(golden.effectCounters?.[CRAWLER_DEATHS_COUNTER],13);
  assert.equal(golden.effectCounters?.missionCompleted??0,0);
  assert.ok(restoreSave(state));
});

const DECOY_DONOR="BG35_801";
function decoyState(copies=1,offerCount=3):GameState{
  let s=eligibleRotationState(S15_DECOY_CONJURER_ID,S15_V145_ROSTER_VERSION);
  s.players[0].heroPowerId=null;s.players[0].trinketIds=[];s.lobbySystemsEnabled=false;s.systemEventId=null;
  s=engineerAdd(s,S15_DECOY_CONJURER_ID,copies);
  s=refreshOnly(s,DECOY_DONOR,offerCount,6);
  s.players[0].gold=10;s.players[0].spellShop=null;s.players[0].additionalSpellShop=[];
  s.round=8;
  return s;
}
function decoy(s:GameState){return host136(s,S15_DECOY_CONJURER_ID);}
function decoyActivate(s:GameState,targetInstanceId?:string){return gameReducer(s,{type:"ACTIVATE_MINION",sourceInstanceId:decoy(s).instanceId,...(targetInstanceId?{targetInstanceId}:{})});}

test("v145 Decoy Conjurer print is the sole new neutral Tier 2 recruit; old v144 and v143 registries remain exact",()=>{
  const d=getMinionDefinition(S15_DECOY_CONJURER_ID);
  assert.deepEqual([d.cardId,d.goldenCardId,d.tier,d.attack,d.health,d.tribe,d.tribes,d.activate,d.collectible],
    ["BG36_354","BG36_354_G",2,3,4,"neutral",[],{kind:"stealHighestAttackMinions",cost:2},true]);
  for(const season of [undefined,FROSTLAMP_SEASON_ID,FROSTLAMP_V1_SEASON_ID]){
    const old=createGame(101,undefined,season,S15_V144_ROSTER_VERSION),now=createGame(101,undefined,season,S15_V145_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[S15_DECOY_CONJURER_ID]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)),[]);
    assert.ok(now.pool[S15_DECOY_CONJURER_ID]>0);
    assert.deepEqual(now.spellPool,old.spellPool);
    assert.deepEqual(tierSevenDefinitionsForRosterVersion(S15_V145_ROSTER_VERSION),tierSevenDefinitionsForRosterVersion(S15_V144_ROSTER_VERSION));
    assert.ok(restoreSave(old));assert.ok(restoreSave(now));
    old.pool[S15_DECOY_CONJURER_ID]=1;assert.equal(normalizePersistedGameState(old),null);
  }
  const s=eligibleRotationState(S15_DECOY_CONJURER_ID,S15_V145_ROSTER_VERSION);
  assert.equal(refreshOnly(structuredClone(s),S15_DECOY_CONJURER_ID,1,1).players[0].shop.length,0);
  assert.equal(refreshOnly(structuredClone(s),S15_DECOY_CONJURER_ID,1,2).players[0].shop[0]?.definitionId,S15_DECOY_CONJURER_ID);
});

test("v145 native normal and golden steal actual highest-Attack physical cards, not highest Health, do not purchase or reset within round",()=>{
  for(const copies of [1,3]){
    let s=decoyState(copies);
    // Actual board purchase Mission observer must not treat the steal as a purchase.
    s=engineerAdd(s,S15_OBSESSIVE_ARTISAN_ID);
    s=refreshOnly(s,DECOY_DONOR,3,6);
    const p=s.players[0];p.gold=2;p.spellShop=null;p.additionalSpellShop=[];
    const [high,second,low]=p.shop;
    high.attack=60;high.health=1;high.shopGoldPriceReduction=2;high.shopPriceReduction=1;
    second.attack=40;second.health=2;low.attack=20;low.health=250;
    const before={id:high.instanceId,gold:p.gold,spent:p.goldSpentThisTurn,pool:s.pool[DECOY_DONOR],
      ids:p.shop.map(c=>c.instanceId),progress:host136(s,S15_OBSESSIVE_ARTISAN_ID).effectCounters?.[ARTISAN_PURCHASES_COUNTER]??0};
    const q=getMinionActivationQuote(s,p.id,decoy(s).instanceId);
    assert.deepEqual(q,{cost:2,affordable:true,usable:true,usedThisTurn:false});
    assert.equal(decoyActivate(s,high.instanceId),s,"not a chosen target");
    s=restoreSave(decoyActivate(s));
    const owner=s.players[0],expected=copies===3?[high.instanceId,second.instanceId]:[high.instanceId];
    assert.deepEqual(owner.hand.map(c=>c.instanceId),expected);
    const stolen=owner.hand[0];assert.ok(stolen.kind==="minion");
    assert.deepEqual([stolen.attack,stolen.health,stolen.poolCopies],[60,1,high.poolCopies]);
    assert.equal(stolen.shopGoldPriceReduction,undefined);assert.equal(stolen.shopPriceReduction,undefined);
    assert.deepEqual(owner.shop.map(c=>c.instanceId),before.ids.filter(id=>!expected.includes(id)));
    assert.equal(s.pool[DECOY_DONOR],before.pool);
    assert.equal(owner.gold,before.gold-2);assert.equal(owner.goldSpentThisTurn,before.spent+2);
    assert.equal(host136(s,S15_OBSESSIVE_ARTISAN_ID).effectCounters?.[ARTISAN_PURCHASES_COUNTER]??0,before.progress);
    assert.ok(getMinionActivationQuote(s,owner.id,decoy(s).instanceId)?.usedThisTurn);
    owner.gold=10;assert.equal(decoyActivate(s),s);
    s=playMinion(s,DECOY_DONOR);
    s=gameReducer(s,{type:"SELL_MINION",boardIndex:s.players[0].board.findIndex(c=>c.instanceId===stolen.instanceId)});
    assert.equal(restoreSave(s).pool[DECOY_DONOR],before.pool+stolen.poolCopies);
  }
});

test("v145 normal and golden seeded ties select only highest current Attack and are deterministic; initial offer set is not refreshed by stealing",()=>{
  for(const copies of [1,3]){
    const s=decoyState(copies);const p=s.players[0];p.gold=2;
    const [a,b,c]=p.shop;a.attack=30;b.attack=30;c.attack=1;c.health=300;
    const actual=decoyActivate(s),again=decoyActivate(structuredClone(s));
    assert.deepEqual(actual,again);
    assert.equal(actual.players[0].hand.length,copies===3?2:1);
    assert.ok(actual.players[0].hand.every(card=>card.instanceId===a.instanceId||card.instanceId===b.instanceId));
    assert.ok(actual.players[0].shop.some(card=>card.instanceId===c.instanceId));
  }
});

test("v145 no gold, empty shop, full hand and spent activation reject unchanged; Golden with one free slot steals one without burning second",()=>{
  let s=decoyState(3);const p=s.players[0];
  p.gold=1;assert.equal(decoyActivate(s),s);
  p.gold=2;const empty=structuredClone(s);empty.players[0].shop=[];
  assert.equal(getMinionActivationQuote(empty,p.id,decoy(empty).instanceId)?.unavailableReason,"empty-tavern");
  assert.equal(decoyActivate(empty),empty);
  const gem=(i:number)=>({kind:"bloodGem" as const,instanceId:"decoy-gem-"+i,definitionId:"blood-gem" as const,
    cardId:"BG20_GEM" as const,name:"鲜血宝石" as const,description:"使一个友方随从获得+1/+1。",spellFamily:"bloodGem" as const});
  p.hand=Array.from({length:10},(_,i)=>gem(i));
  assert.equal(getMinionActivationQuote(s,p.id,decoy(s).instanceId)?.unavailableReason,"hand-full");
  assert.equal(decoyActivate(s),s);
  p.hand.pop();p.shop[0].attack=90;p.shop[1].attack=70;
  const nextId=p.shop[1].instanceId;
  s=restoreSave(decoyActivate(s));
  assert.equal(s.players[0].hand.length,10);assert.equal(s.players[0].shop.length,2);
  assert.equal(s.players[0].gold,0);assert.ok(s.players[0].shop.some(c=>c.instanceId===nextId));
});

test("v145 stealing a third physical copy triples in hand immediately; full hand then blocks the second transfer",()=>{
  let s=decoyState(3);
  s=engineerAdd(s,DECOY_DONOR);s=engineerAdd(s,DECOY_DONOR);
  s=refreshOnly(s,DECOY_DONOR,2,6);
  const p=s.players[0];p.gold=2;p.spellShop=null;p.additionalSpellShop=[];
  p.board.find(c=>c.definitionId===DECOY_DONOR)!.attack+=8;
  const [a,b]=p.shop;a.attack=30;b.attack=20;
  const firstStats=a.attack;
  p.hand=Array.from({length:9},(_,i)=>({kind:"bloodGem" as const,instanceId:"decoy-triple-gem-"+i,definitionId:"blood-gem" as const,
    cardId:"BG20_GEM" as const,name:"鲜血宝石" as const,description:"使一个友方随从获得+1/+1。",spellFamily:"bloodGem" as const}));
  // Both existing copies on board leave the original hand full after the Triple.
  s=restoreSave(decoyActivate(s));
  const golden=s.players[0].hand.find(c=>c.kind==="minion"&&c.golden);
  assert.ok(golden?.kind==="minion"&&golden.definitionId===DECOY_DONOR);
  assert.ok(golden.attack>=firstStats+8);assert.ok(golden.grantsTripleReward);
  assert.equal(s.players[0].board.filter(c=>c.definitionId===DECOY_DONOR).length,0);
  assert.equal(s.players[0].shop[0].instanceId,b.instanceId,"no second transfer when the hand remains full");
});

test("v145 gold activation turn counter survives restore, re-arms next turn, rejects future/old injected card state, and v144 mission rule is inherited",()=>{
  let s=decoyState();s=restoreSave(decoyActivate(s));
  assert.ok(getMinionActivationQuote(s,s.players[0].id,decoy(s).instanceId)?.usedThisTurn);
  for(const x of [0,-1,s.round+1,1.5]){
    const invalid=structuredClone(s);decoy(invalid).effectCounters={[S15_ACTIVATION_USED_ROUND_COUNTER]:x};
    assert.equal(normalizePersistedGameState(invalid),null);
  }
  const old=structuredClone(s);old.contentVersion=S15_V144_ROSTER_VERSION;
  assert.equal(normalizePersistedGameState(old),null);
  isolateV57Fight(s);
  s=restoreSave(gameReducer(gameReducer(s,{type:"END_TURN"}),{type:"CONTINUE"}));
  assert.equal(getMinionActivationQuote(s,s.players[0].id,decoy(s).instanceId)?.usedThisTurn,false);
  let m=missionTripleFixture(S15_CRYPT_CRAWLER_ID,S15_V145_ROSTER_VERSION);
  m=playMinion(m,S15_CRYPT_CRAWLER_ID);crawler(m).effectCounters={[CRAWLER_DEATHS_COUNTER]:13};
  m=restoreSave(buyCopies(m,S15_CRYPT_CRAWLER_ID));
  const gold=m.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===S15_CRYPT_CRAWLER_ID&&c.golden);
  assert.ok(gold?.kind==="minion");assert.equal(gold.effectCounters?.[CRAWLER_DEATHS_COUNTER],13);
});

test("v145 actual AI chooses legal native steal over unaffordable ordinary purchase, retains same physical offer and never logs a purchase",()=>{
  let state=decoyState(1,1);
  const p=state.players[0],offer=p.shop[0],source=decoy(state).instanceId;
  p.gold=2;offer.attack=30;offer.health=30;p.freeRefreshes=0;
  state=bankerAllBots(state);
  const rows:import("../lib/game/engine.ts").AiRecruitFlowRow[]=[];
  const next=advanceHeadlessGameWithRecruitFlowDiagnostics(state,r=>rows.push(r));
  assert.deepEqual(next,advanceHeadlessGame(state));
  const row=rows.find(r=>r.seat==="player-1")!;
  const receipt=row.activations?.find(r=>r.sourceId===source);
  assert.ok(receipt);assert.equal(receipt.goldCost,2);
  assert.deepEqual(receipt.decoySteals,[{offerId:offer.instanceId,definitionId:offer.definitionId,attack:30,health:30,poolCopies:offer.poolCopies,candidates:[{id:offer.instanceId,attack:30}]}]);
  assert.equal(row.goldSpend.activation,2);assert.ok(!row.purchases.some(x=>x.instanceId===offer.instanceId));
  assert.ok(next.players[1].board.some(c=>c.instanceId===offer.instanceId));
});

test("v145 Golden Decoy can steal a second when first true Triple consumes a held copy, without duplicating pool ownership",()=>{
  let s=decoyState(3);
  s=engineerAdd(s,DECOY_DONOR);
  s=buyCopies(s,DECOY_DONOR,1);
  s=refreshOnly(s,DECOY_DONOR,2,6);
  const p=s.players[0];p.gold=2;p.spellShop=null;p.additionalSpellShop=[];
  p.shop[0].attack=30;p.shop[1].attack=20;const secondId=p.shop[1].instanceId;
  p.hand.push(...Array.from({length:8},(_,i)=>({kind:"bloodGem" as const,instanceId:"decoy-room-gem-"+i,definitionId:"blood-gem" as const,
    cardId:"BG20_GEM" as const,name:"鲜血宝石" as const,description:"使一个友方随从获得+1/+1。",spellFamily:"bloodGem" as const})));
  assert.equal(p.hand.length,9);
  s=restoreSave(decoyActivate(s));
  const h=s.players[0].hand.filter(c=>c.kind==="minion");
  assert.equal(h.length,2);
  assert.ok(h.some(c=>c.golden&&c.grantsTripleReward&&c.poolCopies===3));
  assert.ok(h.some(c=>c.instanceId===secondId&&!c.golden&&c.poolCopies===1));
  assert.equal(s.players[0].hand.length,10);assert.equal(s.players[0].shop.length,0);
});

test("v145 Golden Decoy does not steal a freshly refilled Tavern Fan offer in the same activation",()=>{
  let s=decoyState(3,1);
  const p=s.players[0],old=p.shop[0];
  const fan=TRINKET_DEFINITIONS.find(t=>t.cardId==="BG30_MagicItem_841")!;
  assert.ok(fan);p.trinketIds=[fan.id];p.trinketCounters={[fan.id]:0};p.gold=2;
  // Real replacement stock; only the initial offer is eligible in this activation.
  s.pool[DECOY_DONOR]=3;
  s=restoreSave(decoyActivate(s));
  const h=s.players[0].hand.filter(c=>c.kind==="minion");
  assert.equal(h.length,1);assert.equal(h[0].instanceId,old.instanceId);
  assert.ok(s.players[0].shop.length>0&&s.players[0].shop.every(c=>c.instanceId!==old.instanceId));
});

test("v145 actual AI chooses a guaranteed same-definition triple steal even if ordinary purchase is affordable",()=>{
  let state=decoyState(1,1);
  state=engineerAdd(state,DECOY_DONOR);state=engineerAdd(state,DECOY_DONOR);
  state=refreshOnly(state,DECOY_DONOR,1,6);
  const p=state.players[0],offer=p.shop[0],source=decoy(state).instanceId;
  p.gold=3;offer.attack=40;offer.health=40;p.freeRefreshes=0;p.spellShop=null;p.additionalSpellShop=[];
  state=bankerAllBots(state);
  const rows:import("../lib/game/engine.ts").AiRecruitFlowRow[]=[];
  const next=advanceHeadlessGameWithRecruitFlowDiagnostics(state,r=>rows.push(r));
  assert.deepEqual(next,advanceHeadlessGame(state));
  const row=rows.find(r=>r.seat==="player-1")!;
  const receipt=row.activations?.find(r=>r.sourceId===source);
  assert.ok(receipt?.decoySteals?.some(r=>r.offerId===offer.instanceId));
  assert.ok(!row.purchases.some(r=>r.instanceId===offer.instanceId));
  assert.ok([...next.players[1].board,...next.players[1].hand].some(c=>c.kind==="minion"&&c.definitionId===DECOY_DONOR&&c.golden));
});

function mawFixture(copies=1,brann=true,extraTribes:("dragon"|"murloc")[]=[]):GameState{
  let s=extraTribes.length?Array.from({length:96},(_,i)=>createGame(0x54a00+i,undefined,FROSTLAMP_SEASON_ID,S15_V146_ROSTER_VERSION)).find(g=>g.pool[S15_MAW_CASTER_ID]>0&&extraTribes.every(t=>g.activeTribes.includes(t)))!:eligibleRotationState(S15_MAW_CASTER_ID,S15_V146_ROSTER_VERSION);
  const p=s.players[0];p.heroPowerId=null;p.trinketIds=[];s.lobbySystemsEnabled=false;s.systemEventId=null;
  s=engineerAdd(s,GARGOYLE141);s=engineerAdd(s,S15_CRYPT_CRAWLER_ID);
  if(brann)s=engineerAdd(s,"BG_LOE_077");
  s=buyCopies(s,S15_MAW_CASTER_ID,copies);
  s.pool[GARGOYLE141]=3;s.pool[S15_CRYPT_CRAWLER_ID]=3;s.pool[S15_THUNDERING_ABOMINATION_ID]=3;
  s.round=9;return s;
}
test("v146 verified actual Maw Caster print, Tier 4 Undead default pool only and retained v145",()=>{
  const d=getMinionDefinition(S15_MAW_CASTER_ID);
  assert.deepEqual([d.cardId,d.goldenCardId,d.name,d.tier,d.attack,d.health,d.tribes,d.interactiveBattlecry],
     ["BG32_340","BG32_340_G","噬渊施法者",4,4,5,["undead"],{kind:"destroyUndeadAndDiscover",goldenMode:"doubleDiscoveries"}]);
  const seed=mawFixture().seed;
  for(const season of [undefined,FROSTLAMP_SEASON_ID,FROSTLAMP_V1_SEASON_ID]){
    const old=createGame(seed,undefined,season,S15_V145_ROSTER_VERSION),now=createGame(seed,undefined,season,S15_V146_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[S15_MAW_CASTER_ID]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)),[]);
    assert.deepEqual(now.spellPool,old.spellPool);
    assert.ok(restoreSave(old));assert.ok(restoreSave(now));old.pool[S15_MAW_CASTER_ID]=1;
    assert.equal(normalizePersistedGameState(old),null);
  }
});
test("v146 ordinary and Golden sacrifice exactly one Undead even with Brann; native distinct sequential discoveries and saved menus",()=>{
  for(const copies of [1,3]){
    let s=mawFixture(copies);const victim=host136(s,GARGOYLE141),other=host136(s,S15_CRYPT_CRAWLER_ID),brann=host136(s,"BG_LOE_077");
    const gold=s.players[0].gold,bc=s.players[0].battlecriesTriggered??0,progress=crawlerProgress(s);
    s=restoreSave(playMinion(s,S15_MAW_CASTER_ID));const pending=s.pendingInteraction;
    assert.ok(pending?.kind==="target");assert.equal(pending.resolution?.kind,"destroyUndeadAndDiscover");
    assert.deepEqual(pending.optionInstanceIds,[victim.instanceId,other.instanceId]);assert.equal(pending.repetitions,copies===3?2:1);
    assert.equal(pending.battlecryTriggerCount,1);
    assert.equal(choose136(s,brann.instanceId),s);assert.equal(choose136(s,host136(s,S15_MAW_CASTER_ID).instanceId),s);
    assert.equal(choose136(s,"unknown"),s);assert.equal(gameReducer(s,{type:"END_TURN"}),s);
    const corrupt=structuredClone(s);if(corrupt.pendingInteraction?.kind==="target")corrupt.pendingInteraction.optionInstanceIds.push(brann.instanceId);
    assert.equal(normalizePersistedGameState(corrupt),null);
    const invalid=structuredClone(s);if(invalid.pendingInteraction?.kind==="target")invalid.pendingInteraction.repetitions=4;
    assert.equal(normalizePersistedGameState(invalid),null);
    s=restoreSave(choose136(s,victim.instanceId));
    assert.ok(!s.players[0].board.some(c=>c.instanceId===victim.instanceId));
    assert.ok(s.players[0].board.some(c=>c.instanceId===other.instanceId));assert.equal(crawlerProgress(s),progress+1);
    let count=0;const obtained:string[]=[];
    while(s.pendingInteraction?.kind==="discover"){
      const offer=s.pendingInteraction;assert.ok(offer.options.every(c=>c.tribes.includes("undead")||c.tribes.includes("all")));
      assert.equal(offer.filter.maximumTier,s.players[0].tavernTier);assert.equal(offer.filter.tribe,"undead");
      const selected=offer.options.find(c=>c.definitionId===S15_THUNDERING_ABOMINATION_ID)??offer.options[0];
      obtained.push(selected.instanceId);
      s=restoreSave(gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:offer.interactionId,optionInstanceId:selected.instanceId}));count++;
      assert.ok(count<=2);
    }
    assert.equal(count,copies===3?2:1);assert.equal(s.pendingInteraction,null);assert.equal(s.players[0].gold,gold);
    assert.equal((s.players[0].battlecriesTriggered??0)-bc,1);assert.equal(new Set(obtained).size,count);
    for(const id of obtained)assert.ok(s.players[0].hand.some(c=>c.instanceId===id));
  }
});
test("v146 no other friendly Undead means no sacrifice or Discover; enemy or self cannot be selected",()=>{
  let s=eligibleRotationState(S15_MAW_CASTER_ID,S15_V146_ROSTER_VERSION);
  s.players[0].trinketIds=[];s.players[0].heroPowerId=null;s.lobbySystemsEnabled=false;s.systemEventId=null;
  s=engineerAdd(s,"BG_LOE_077");s=buyCopies(s,S15_MAW_CASTER_ID,1);const before=s.players[0].hand.length;
  s=restoreSave(playMinion(s,S15_MAW_CASTER_ID));assert.equal(s.pendingInteraction,null);
  assert.equal(s.players[0].hand.length,before-1);assert.ok(host136(s,S15_MAW_CASTER_ID));
});

test("v146 AI actually sacrifices a weak Undead instead of an established engine and makes a legal Discover",()=>{
  let s=mawFixture(1,false);
  const victim=host136(s,GARGOYLE141),core=host136(s,S15_CRYPT_CRAWLER_ID);
  core.attack=40;core.health=40;
  const p=s.players[0];p.gold=0;p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.freeRefreshes=0;
  p.hand=p.hand.filter(c=>c.definitionId===S15_MAW_CASTER_ID);
  const held=p.hand;s=bankerAllBots(s);s.players[1].hand=held;
  const rows:import("../lib/game/engine.ts").AiRecruitFlowRow[]=[];
  const next=advanceHeadlessGameWithRecruitFlowDiagnostics(s,r=>rows.push(r));
  assert.deepEqual(next,advanceHeadlessGame(s));
  const receipt=rows.find(r=>r.seat==="player-1")?.mawCasterSacrifices?.[0];
  assert.ok(receipt);assert.equal(receipt.victimId,victim.instanceId);assert.equal(receipt.discoveries.length,1);
  assert.ok(receipt.discoveries[0].tribes.includes("undead"));assert.notEqual(receipt.discoveries[0].id,victim.instanceId);
  assert.ok(next.players[1].board.some(c=>c.instanceId===core.instanceId));
  assert.ok(!next.players[1].board.some(c=>c.instanceId===victim.instanceId));
});
test("v146 AI retains the held battlecry rather than destroy an established only Undead engine",()=>{
  let s=mawFixture(1,false);
  const p=s.players[0],core=host136(s,S15_CRYPT_CRAWLER_ID);p.board=[core];core.attack=40;core.health=40;
  p.gold=0;p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.freeRefreshes=0;
  p.hand=p.hand.filter(c=>c.definitionId===S15_MAW_CASTER_ID);
  const held=p.hand;s=bankerAllBots(s);s.players[1].hand=held;const rows:import("../lib/game/engine.ts").AiRecruitFlowRow[]=[];
  const next=advanceHeadlessGameWithRecruitFlowDiagnostics(s,r=>rows.push(r));
  assert.equal(rows.find(r=>r.seat==="player-1")?.mawCasterSacrifices,undefined);
  assert.ok(next.players[1].board.some(c=>c.instanceId===core.instanceId));
  assert.ok(next.players[1].hand.some(c=>c.definitionId===S15_MAW_CASTER_ID));
});

test("v146 Golden Maw Caster with full hand resolves only available Discover capacity without extra destruction",()=>{
  let s=mawFixture(3,false);const p=s.players[0];
  // The played Golden card frees one slot; its Triple Reward uses it again.
  while(p.hand.length<10)p.hand.push({kind:"bloodGem",instanceId:"maw-capacity-"+p.hand.length,definitionId:"blood-gem",cardId:"BG20_GEM",name:"鲜血宝石",description:"使一个友方随从获得+1/+1。",spellFamily:"bloodGem"});
  const id=host136(s,GARGOYLE141).instanceId,other=host136(s,S15_CRYPT_CRAWLER_ID).instanceId;
  s=playMinion(s,S15_MAW_CASTER_ID);assert.equal(s.players[0].hand.length,10);
  s=restoreSave(choose136(s,id));
  assert.equal(s.pendingInteraction,null);assert.equal(s.players[0].hand.length,10);
  assert.ok(!s.players[0].board.some(c=>c.instanceId===id));
  assert.ok(s.players[0].board.some(c=>c.instanceId===other));
});
test("v146 native Rylak combat Golden Maw Caster consumes one combat Undead even with Brann and settles two real rewards",()=>{
  let s=mawFixture(3);s=playMinion(s,S15_MAW_CASTER_ID);s=choose136(s,host136(s,GARGOYLE141).instanceId);
  while(s.pendingInteraction?.kind==="discover"){const i=s.pendingInteraction;s=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:i.interactionId,optionInstanceId:i.options[0].instanceId});}
  s.players[0].hand=[];
  // Use one real Rylak death on a board with exactly one other Undead.
  s=engineerAdd(s,"BG26_801",1,2);s=engineerAdd(s,"BG35_801");
  const p=s.players[0],enemy=s.players[1];
  const source=host136(s,S15_MAW_CASTER_ID),victim=host136(s,S15_CRYPT_CRAWLER_ID),rylak=host136(s,"BG26_801"),brann=host136(s,"BG_LOE_077");
  const opponent=p.board.pop()!;enemy.board=[opponent];p.board=[rylak,source,brann,victim];p.hand=[];
  rylak.attack=0;rylak.health=1;source.attack=0;source.health=100;victim.attack=0;victim.health=100;brann.attack=0;brann.health=100;
  s.pool[GARGOYLE141]=3;s.pool[S15_THUNDERING_ABOMINATION_ID]=3;
  prepareTravelFight(s,5,100);
  s=gameReducer(s,{type:"END_TURN"});
  const events=s.lastBattle?.events??[];
  assert.equal(events.filter(e=>e.type==="trigger"&&e.actorInstanceId===source.instanceId&&e.targetInstanceId===victim.instanceId).length,1);
  const gains=events.filter(e=>e.type==="cardGain"&&e.actorInstanceId===source.instanceId&&e.cardGainResult==="added");
  assert.equal(gains.length,2);
  assert.ok(s.players[0].board.some(c=>c.instanceId===victim.instanceId),"combat death must not destroy the permanent recruit body");
  assert.ok(gains.every(e=>e.minion?.tribes.includes("undead")));
});
test("v146 human training exposes only opaque target and native Undead discover choices",()=>{
  const s=mawFixture(1,false);s.players[0].hand=s.players[0].hand.filter(c=>c.definitionId===S15_MAW_CASTER_ID);
  for(const p of s.players)p.isHuman=false;
  const env=AiTrainingEnvironment.fromHeadlessState(s,0);
  const play=env.legalActions().find(a=>a.type==="PLAY_HAND_CARD"&&a.source?.zone==="hand")!;
  assert.ok(play);const played=env.step(play.token);assert.equal(played.accepted,true);
  const choices=played.legalActions.filter(a=>a.type==="RESOLVE_INTERACTION");
  assert.equal(choices.length,2);assert.doesNotMatch(JSON.stringify(choices),/sourceInstanceId|optionInstanceId|rngState|spellPool/);
  const resolved=env.step(choices[0].token);assert.equal(resolved.accepted,true);
  assert.equal(env.snapshotForBenchmark().pendingInteraction?.kind,"discover");
  assert.ok(resolved.legalActions.some(a=>a.type==="RESOLVE_INTERACTION"));
});
test("v146 triggered Recruit Maw Caster consumes exactly one available Undead and grants a random eligible Undead without a second prompt",()=>{
  let s=mawFixture(1,true,["dragon","murloc"]);s=playMinion(s,S15_MAW_CASTER_ID);s=choose136(s,host136(s,GARGOYLE141).instanceId);
  while(s.pendingInteraction?.kind==="discover"){const i=s.pendingInteraction;s=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:i.interactionId,optionInstanceId:i.options[0].instanceId});}
  s.players[0].hand=[];
  // Genuine Engineer activation of Young Murk-Eye with Maw immediately adjacent.
  s=engineerAdd(s,S15_EFFICIENT_ENGINEER_ID);s=engineerAdd(s,"s15-BG22_403");
  const p=s.players[0],source=host136(s,S15_MAW_CASTER_ID),victim=host136(s,S15_CRYPT_CRAWLER_ID),me=host136(s,"s15-BG22_403"),eng=host136(s,S15_EFFICIENT_ENGINEER_ID),brann=host136(s,"BG_LOE_077");
  p.board=[victim,brann,eng,me,source];p.hand=[];p.gold=10;
  s.pool[GARGOYLE141]=3;s.pool[S15_THUNDERING_ABOMINATION_ID]=3;
  const before=p.battlecriesTriggered??0;
  s=gameReducer(s,{type:"ACTIVATE_MINION",sourceInstanceId:eng.instanceId,targetInstanceId:me.instanceId});
  assert.equal(s.pendingInteraction,null);assert.ok(!s.players[0].board.some(c=>c.instanceId===victim.instanceId));
  assert.equal((s.players[0].battlecriesTriggered??0)-before,1);
  assert.equal(s.players[0].hand.length,1);
  const gained=s.players[0].hand[0];assert.ok(gained.kind==="minion"&&gained.tribes.includes("undead"));
});

test("v146 Maw Caster consumes the first-Battlecry War Drum credit without extra sacrifice or discoveries",()=>{
  const drum="lesser-trinket-bg32-magicitem-416";
  let s=mawFixture(3);const p=s.players[0],victim=host136(s,GARGOYLE141);
  p.trinketIds=[drum];p.trinketCounters={};s=playMinion(s,S15_MAW_CASTER_ID);
  assert.equal(s.players[0].trinketCounters[drum],s.round*2+1);
  assert.ok(s.pendingInteraction?.kind==="target");assert.equal(s.pendingInteraction.repetitions,2);
  s=choose136(s,victim.instanceId);
  let count=0;
  while(s.pendingInteraction?.kind==="discover"){const i=s.pendingInteraction;s=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:i.interactionId,optionInstanceId:i.options[0].instanceId});count++;}
  assert.equal(count,2);assert.equal(s.players[0].trinketCounters[drum],s.round*2+1);
});
test("v146 AI protects a weak-bodied recurring Tavern-spell Undead engine, not only large or Mission units",()=>{
  let s=mawFixture(1,false);s=engineerAdd(s,S15_WEAVER_ID);
  const p=s.players[0],weaver=host136(s,S15_WEAVER_ID),big=host136(s,GARGOYLE141);
  assert.ok(getMinionDefinition(weaver.definitionId).afterTavernSpellCast?.length);
  p.board=[weaver,big];big.attack=40;big.health=40;weaver.attack=3;weaver.health=8;
  p.gold=0;p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.freeRefreshes=0;
  p.hand=p.hand.filter(c=>c.definitionId===S15_MAW_CASTER_ID);
  const held=p.hand;s=bankerAllBots(s);s.players[1].hand=held;
  const rows:import("../lib/game/engine.ts").AiRecruitFlowRow[]=[];
  const next=advanceHeadlessGameWithRecruitFlowDiagnostics(s,r=>rows.push(r));
  assert.equal(rows.find(r=>r.seat==="player-1")?.mawCasterSacrifices,undefined);
  assert.ok(next.players[1].board.some(c=>c.instanceId===weaver.instanceId));
  assert.ok(next.players[1].hand.some(c=>c.definitionId===S15_MAW_CASTER_ID));
});

/** Real five-tribe seed, ordinary source bought through the actual shop. The
 * dual-type minion controls both Naga and Beast; a Murloc in hand is not controlled. */
function reefFixture(copies=1,brann=false,version:PlayableRosterVersion=S15_V147_ROSTER_VERSION):GameState{
  let s=createGame(0x54a00,undefined,FROSTLAMP_SEASON_ID,version);
  assert.deepEqual(s.activeTribes,["beast","mech","murloc","dragon","naga"]);
  s.players[0].heroPowerId=null;s.players[0].trinketIds=[];s.lobbySystemsEnabled=false;s.systemEventId=null;
  s=engineerAdd(s,"BG27_004");s=engineerAdd(s,"BG34_630");
  if(brann)s=engineerAdd(s,"BG_LOE_077");
  s=buyCopies(s,"BG32_330");
  s=buyCopies(s,S15_REEF_EXPLORER_ID,copies);
  for(const id of ["BG26_146","BG29_611","BG32_330","BG33_140","BG34_630","BG34_921","BG35_801"])s.pool[id]=3;
  s.players[0].tavernTier=4;
  return s;
}
function reefChoose(s:GameState,id:string):GameState{
  const menu=s.pendingInteraction;assert.ok(menu?.kind==="discover");
  return gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:menu.interactionId,optionInstanceId:id});
}
function reefResolve(s:GameState):GameState{
  while(s.pendingInteraction?.kind==="discover")s=reefChoose(s,s.pendingInteraction.options[0].instanceId);
  return s;
}
test("v147 verifies Reef Explorer ordinary and Golden data, new live pool, old v146 save isolation",()=>{
  const d=getMinionDefinition(S15_REEF_EXPLORER_ID);
  assert.deepEqual([d.cardId,d.goldenCardId,d.tier,d.attack,d.health,d.tribes,d.interactiveBattlecry],
    ["BG23_016","BG23_016_G",4,3,3,[],{kind:"discoverMinion",discoverUncontrolledTribes:true,goldenMode:"repeat"}]);
  for(const season of [undefined,FROSTLAMP_SEASON_ID,FROSTLAMP_V1_SEASON_ID]){
    const old=createGame(0x54a00,undefined,season,S15_V146_ROSTER_VERSION),now=createGame(0x54a00,undefined,season,S15_V147_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[S15_REEF_EXPLORER_ID]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)),[]);
    assert.deepEqual(now.spellPool,old.spellPool);
    assert.ok(restoreSave(old));assert.ok(restoreSave(now));old.pool[S15_REEF_EXPLORER_ID]=1;
    assert.equal(normalizePersistedGameState(old),null);
  }
});
test("v147 native Reef discovery recognizes dual types, not hand cards, excludes neutral and controlled types, saves choices",()=>{
  let s=reefFixture();const poolBefore={...s.pool};const priorBattlecries=s.players[0].battlecriesTriggered??0;
  s=restoreSave(playMinion(s,S15_REEF_EXPLORER_ID));
  const menu=s.pendingInteraction;assert.ok(menu?.kind==="discover");assert.deepEqual(menu.filter,{maximumTier:4,uncontrolledTribes:["mech","murloc"]});
  assert.equal(menu.options.length,3);assert.equal(new Set(menu.options.map(c=>c.definitionId)).size,3);
  assert.ok(menu.options.every(c=>c.tier<=4&&c.tribes.some(t=>t==="mech"||t==="murloc")));
  const bad=structuredClone(s);if(bad.pendingInteraction?.kind==="discover")bad.pendingInteraction.filter.uncontrolledTribes=["beast"];
  assert.equal(normalizePersistedGameState(bad),null);
  assert.equal(reefChoose(s,"invalid"),s);
  const chosen=menu.options[0];s=restoreSave(reefChoose(s,chosen.instanceId));
  assert.equal(s.pendingInteraction,null);assert.ok(s.players[0].hand.some(c=>c.instanceId===chosen.instanceId));
  assert.equal((s.players[0].battlecriesTriggered??0)-priorBattlecries,1);
  for(const id of ["BG26_146","BG29_611","BG32_330","BG33_140","BG34_630","BG34_921","BG35_801"])
    assert.equal(s.pool[id],poolBefore[id]-Number(id===chosen.definitionId),id);
});
test("v147 Golden and Brann use four sequential actual discoveries, with future choice only after prior selection",()=>{
  let s=reefFixture(3,true);s.players[0].hand=s.players[0].hand.filter(c=>c.definitionId===S15_REEF_EXPLORER_ID);
  const before=s.players[0].battlecriesTriggered??0;s=restoreSave(playMinion(s,S15_REEF_EXPLORER_ID));
  const chosenIds=new Set<string>();let count=0;
  while(s.pendingInteraction?.kind==="discover"){
    const m=s.pendingInteraction;assert.deepEqual(m.filter.uncontrolledTribes,["mech","murloc"]);
    assert.equal(m.remainingDiscoveries,4-count);assert.ok(m.options.every(c=>c.tribes.some(t=>t==="mech"||t==="murloc")));
    chosenIds.add(m.options[0].instanceId);s=restoreSave(reefChoose(s,m.options[0].instanceId));count++;
    assert.ok(count<=4);
  }
  assert.equal(count,4);assert.equal(chosenIds.size,4);assert.equal((s.players[0].battlecriesTriggered??0)-before,2);
});
test("v147 All controls all five active types: no Reef Discover, no RNG or pool consumption",()=>{
  let s=reefFixture();s=engineerAdd(s,"BG32_111");s=buyCopies(s,S15_REEF_EXPLORER_ID);s.pool.BG26_146=3;
  const rng=s.rngState,pool=structuredClone(s.pool);s=playMinion(s,S15_REEF_EXPLORER_ID);
  assert.equal(s.pendingInteraction,null);assert.deepEqual(s.pool,pool);assert.equal(s.rngState,rng);
});
test("v147 Golden Reef with one remaining hand slot completes the choice and never overfills",()=>{
  let s=reefFixture(3,false);const p=s.players[0];p.hand=p.hand.filter(c=>c.definitionId===S15_REEF_EXPLORER_ID);
  // Golden play frees one slot; the Triple Reward fills it. Leave one slot for Discover.
  while(p.hand.length<9)p.hand.push({kind:"bloodGem",instanceId:"reef-capacity-"+p.hand.length,definitionId:"blood-gem",cardId:"BG20_GEM",name:"鲜血宝石",description:"使一个友方随从获得+1/+1。",spellFamily:"bloodGem"});
  s=playMinion(s,S15_REEF_EXPLORER_ID);assert.ok(s.pendingInteraction?.kind==="discover");s=reefResolve(s);
  assert.equal(s.players[0].hand.length,10);assert.equal(s.pendingInteraction,null);
});
test("v147 AI plays an actual Reef Explorer and discovers a legal current missing type",()=>{
  let s=reefFixture();const p=s.players[0];p.hand=p.hand.filter(c=>c.definitionId===S15_REEF_EXPLORER_ID);
  const held=p.hand;s=bankerAllBots(s);const bot=s.players[1];
  bot.hand=held;bot.gold=0;bot.shop=[];bot.spellShop=null;bot.additionalSpellShop=[];bot.freeRefreshes=0;
  const rows:import("../lib/game/engine.ts").AiRecruitFlowRow[]=[];
  const next=advanceHeadlessGameWithRecruitFlowDiagnostics(s,r=>rows.push(r));
  assert.deepEqual(next,advanceHeadlessGame(s));
  const row=rows.find(r=>r.seat==="player-1");assert.ok(row);
  const actual=row.reefExplorerDiscoveries;assert.ok(actual);assert.equal(actual.length,1);
  const receipt=actual[0];assert.deepEqual(receipt.missingTribes,["mech","murloc"]);
  assert.ok(receipt.options.every(c=>c.tribes.some(t=>receipt.missingTribes.includes(t))));
  assert.ok(receipt.options.some(c=>c.id===receipt.selectedId));
  assert.ok(next.players[1].board.some(c=>c.definitionId===S15_REEF_EXPLORER_ID));
  assert.ok([...next.players[1].board,...next.players[1].hand].some(c=>c.instanceId===receipt.selectedId));
});
test("v147 native triggered recruit Reef uses the currently living warband and awards real eligible pool copies",()=>{
  let s=reefFixture();s=reefResolve(playMinion(s,S15_REEF_EXPLORER_ID));
  s=engineerAdd(s,S15_EFFICIENT_ENGINEER_ID);s=engineerAdd(s,"s15-BG22_403");
  const p=s.players[0],source=host136(s,S15_REEF_EXPLORER_ID),eng=host136(s,S15_EFFICIENT_ENGINEER_ID),me=host136(s,"s15-BG22_403");
  p.board=[eng,me,source];p.hand=[];p.gold=10;
  // Dragon + Murloc controlled, only one available Beast in an absent type.
  s.pool["BG26_800"]=0;s.pool["s15-BG26_800"]=3;s.pool["BG34_630"]=3;s.pool["BG32_330"]=3;
  const before=s.pool["s15-BG26_800"];
  s=gameReducer(s,{type:"ACTIVATE_MINION",sourceInstanceId:eng.instanceId,targetInstanceId:me.instanceId});
  assert.equal(s.pendingInteraction,null);assert.equal(s.players[0].hand.length,1);
  assert.equal(s.players[0].hand[0].definitionId,"s15-BG26_800");assert.equal(s.pool["s15-BG26_800"],before-1);
});
test("v147 Rylak combat copies discover based on living combat types, not dead Beast or persistent hand",()=>{
  let s=reefFixture();s=reefResolve(playMinion(s,S15_REEF_EXPLORER_ID));
  s=engineerAdd(s,"BG26_801");s=engineerAdd(s,"BG35_801");
  const p=s.players[0],enemy=s.players[1],reef=host136(s,S15_REEF_EXPLORER_ID),rylak=host136(s,"BG26_801"),dragon=host136(s,"BG34_630");
  enemy.board=[host136(s,"BG35_801")];p.board=[rylak,reef,dragon];p.hand=[];
  rylak.attack=0;rylak.health=1;reef.attack=0;reef.health=100;dragon.attack=0;dragon.health=100;
  // The only available missing type is Beast, which dies before the copied battlecry.
  s.pool["s15-BG26_800"]=3;s.pool["BG34_630"]=3;
  prepareTravelFight(s,5,100);s=gameReducer(s,{type:"END_TURN"});
  const gains=s.lastBattle?.events.filter(e=>e.type==="cardGain"&&e.actorInstanceId===reef.instanceId&&e.cardGainResult==="added")??[];
  assert.equal(gains.length,1);assert.equal(gains[0].minion?.definitionId,"s15-BG26_800");
  assert.ok(s.players[0].board.some(c=>c.instanceId===rylak.instanceId));
});
test("v147 inherited v146 Maw Caster remains a legal single-sacrifice menu in new saved rotation",()=>{
  let s=eligibleRotationState(S15_MAW_CASTER_ID,S15_V147_ROSTER_VERSION);
  s.players[0].heroPowerId=null;s.players[0].trinketIds=[];s.lobbySystemsEnabled=false;s.systemEventId=null;
  s=engineerAdd(s,GARGOYLE141);const victim=host136(s,GARGOYLE141);
  s=buyCopies(s,S15_MAW_CASTER_ID);s.pool[GARGOYLE141]=3;
  s=restoreSave(playMinion(s,S15_MAW_CASTER_ID));assert.ok(s.pendingInteraction?.kind==="target");
  s=choose136(s,victim.instanceId);
  assert.ok(!s.players[0].board.some(c=>c.instanceId===victim.instanceId));
  assert.ok(s.pendingInteraction?.kind==="discover");s=reefResolve(s);assert.equal(s.pendingInteraction,null);
});

function prototypeFixture(copies=1):GameState{
  let s=eligibleRotationState(S15_PROTOTYPE_BUILDER_ID,S15_V148_ROSTER_VERSION);
  s.players[0].heroPowerId=null;s.players[0].trinketIds=[];s.lobbySystemsEnabled=false;s.systemEventId=null;
  s=refreshOnly(s,S15_PROTOTYPE_BUILDER_ID,copies,3);assert.equal(s.players[0].shop.length,0);
  s=engineerAdd(s,S15_PROTOTYPE_BUILDER_ID,copies);
  s=engineerAdd(s,"BG_LOE_077");
  s.players[1].board=[s.players[0].board.pop()!];
  prepareTravelFight(s,1,1);s.players[0].gold=0;
  return s;
}
function prototypeSummons(s:GameState,sourceId:string){
  return s.lastBattle?.events.filter(e=>e.type==="summon"&&e.actorInstanceId===sourceId&&e.minion?.definitionId===S15_AUTOMATON_ID)??[];
}
test("v148 Prototype Builder fixed ordinary/golden print, three mode pools, old save isolation",()=>{
  const d=getMinionDefinition(S15_PROTOTYPE_BUILDER_ID);
  assert.deepEqual([d.cardId,d.goldenCardId,d.name,d.tier,d.attack,d.health,d.tribes],
    ["BG37_018","BG37_018_G","原型构筑机",4,2,6,["mech"]]);
  const seed=prototypeFixture().seed;
  for(const season of [undefined,FROSTLAMP_SEASON_ID,FROSTLAMP_V1_SEASON_ID]){
    const old=createGame(seed,undefined,season,S15_V147_ROSTER_VERSION),now=createGame(seed,undefined,season,S15_V148_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[S15_PROTOTYPE_BUILDER_ID]);
    assert.ok(now.pool[S15_PROTOTYPE_BUILDER_ID]>0);assert.deepEqual(now.spellPool,old.spellPool);
    restoreSave(old);restoreSave(now);old.pool[S15_PROTOTYPE_BUILDER_ID]=1;
    assert.equal(normalizePersistedGameState(old),null);
  }
});
test("v148 ordinary and Golden Builder produce exactly one free physical Automaton, copy all six live bonus keywords and grow existing Automaton",()=>{
  for(const count of [1,3]){
    let s=prototypeFixture(count);
    s=engineerAdd(s,S15_AUTOMATON_ID);
    const p=s.players[0],source=host136(s,S15_PROTOTYPE_BUILDER_ID),owned=host136(s,S15_AUTOMATON_ID);
    const keys=["taunt","divineShield","reborn","resilient","venomous","windfury"] as const;
    for(const key of keys)source[key]=true;
    source.attack=100;source.health=100;source.stealth=true;source.poisonous=true;source.cleave=true;
    assert.equal(source.golden,count===3);
    const before=p.astralAutomatonsSummoned,stats=[owned.attack,owned.health],pool=s.pool[S15_AUTOMATON_ID];
    s=gameReducer(s,{type:"END_TURN"});
    const summoned=prototypeSummons(s,source.instanceId);assert.equal(summoned.length,1);
    assert.equal(summoned[0].minion?.golden,count===3);assert.equal(summoned[0].minion?.poolCopies,0);
    const copy=s.lastBattle?.events.find(e=>e.type==="buff"&&e.actorInstanceId===source.instanceId&&e.targetInstanceId===summoned[0].targetInstanceId&&keys.every(k=>e.minion?.[k]===true));
    assert.ok(copy?.minion);assert.ok(!copy.minion.stealth&&!copy.minion.poisonous&&!copy.minion.cleave);
    const scale=count===3?2:1;
    assert.deepEqual([copy.minion.attack,copy.minion.health],[(3+4*before)*scale,(4+2*before)*scale]);
    assert.equal(s.players[0].astralAutomatonsSummoned,before+1);
    const after=host136(s,S15_AUTOMATON_ID);assert.deepEqual([after.attack,after.health],[stats[0]+4,stats[1]+2]);
    assert.equal(s.pool[S15_AUTOMATON_ID],pool);assert.equal(s.players[0].board.length,2);restoreSave(s);
  }
});
test("v148 both sides finish opening: Builder killed by opening damage does not summon; consumed shield is not copied",()=>{
  for(const shield of [false,true]){
    let s=prototypeFixture();
    s=engineerAdd(s,"s15-BG36_620");
    const p=s.players[0],source=host136(s,S15_PROTOTYPE_BUILDER_ID),boom=host136(s,"s15-BG36_620");
    s.players[1].board=[p.board.pop()!];assert.equal(boom.definitionId,"s15-BG36_620");
    source.health=2;source.attack=30;source.divineShield=shield;
    prepareTravelFight(s,1,1);s=gameReducer(s,{type:"END_TURN"});
    const events=s.lastBattle!.events,summons=prototypeSummons(s,source.instanceId);
    assert.equal(summons.length,Number(shield));
    if(shield){
      const opening=events.find(e=>e.actorInstanceId===boom.instanceId&&e.targetInstanceId===source.instanceId&&e.type==="shieldBroken");
      assert.ok(opening&&opening.index<summons[0].index);
      assert.ok(!summons[0].minion?.divineShield);
      assert.ok(!events.some(e=>e.actorInstanceId===source.instanceId&&e.targetInstanceId===summons[0].targetInstanceId&&e.minion?.divineShield));
    }
  }
});
test("v148 full board waits for a real death, never overflows, and consumed physical Builder cannot summon twice",()=>{
  let s=prototypeFixture();
  s=engineerAdd(s,"BG_LOE_077");
  const p=s.players[0],source=host136(s,S15_PROTOTYPE_BUILDER_ID),filler=host136(s,"BG_LOE_077");
  source.attack=1;source.health=150;filler.attack=1;filler.health=1;
  p.board=[filler,...Array.from({length:5},(_,i)=>({...structuredClone(filler),instanceId:`v148-filler-${i}`,poolCopies:0})),source];
  prepareTravelFight(s,5,150);s=gameReducer(s,{type:"END_TURN"});
  const summons=prototypeSummons(s,source.instanceId);assert.equal(summons.length,1);
  const events=s.lastBattle!.events,firstDeath=events.find(e=>e.type==="death"&&e.actorPlayerId===p.id);
  assert.ok(firstDeath&&firstDeath.index<summons[0].index);
  assert.equal(s.players[0].astralAutomatonsSummoned,1);
});
test("v148 ghost Builder may actually summon but does not mutate its eliminated owner's persistent stats",()=>{
  const s=prototypeFixture(),source=host136(s,S15_PROTOTYPE_BUILDER_ID),ghost=s.players[3];
  ghost.board=[{...structuredClone(source),instanceId:"v148-ghost-builder",poolCopies:0,attack:100,health:100}];
  ghost.alive=false;ghost.health=0;ghost.eliminatedRound=7;ghost.hand=[];ghost.ghostHand=[];
  ghost.astralAutomatonsSummoned=3;
  for(const p of s.players.slice(0,3)){
    p.alive=true;p.health=40;p.armor=0;p.heroPowerId=null;p.trinketIds=[];p.gold=0;p.shop=[];p.hand=[];p.spellShop=null;p.additionalSpellShop=[];
  }
  s.players[2].board=[{...structuredClone(s.players[1].board[0]),instanceId:"v148-ghost-third",attack:1,health:1,poolCopies:0}];
  const before=JSON.stringify(ghost.board),next=gameReducer(s,{type:"END_TURN"});
  const battle=next.lastRoundBattles.find(b=>b.isGhost&&b.playerBId===ghost.id);assert.ok(battle);
  assert.equal(battle.events.filter(e=>e.type==="summon"&&e.actorInstanceId==="v148-ghost-builder"&&e.minion?.definitionId===S15_AUTOMATON_ID).length,1);
  assert.equal(next.players[3].astralAutomatonsSummoned,3);assert.equal(JSON.stringify(next.players[3].board),before);
});

test("v148 inherited Reef Explorer discover remains reloadable and legally selectable",()=>{
  let s=reefFixture(1,false,S15_V148_ROSTER_VERSION);
  s=restoreSave(playMinion(s,S15_REEF_EXPLORER_ID));
  assert.ok(s.pendingInteraction?.kind==="discover");s=reefResolve(s);assert.equal(s.pendingInteraction,null);restoreSave(s);
});

/** Buy ordinary Forager/held fish and arrange two actual Boom-in-a-Box
 * opening sources. v148 buys Boon; v149 injects a registry-generated spell
 * fixture (retired from the ordinary Tavern), then uses the native cast. */
function spaceTimingFixture(version:PlayableRosterVersion,copies=3,plainFish=false):GameState{
  let s=createGame(0x54a00,undefined,FROSTLAMP_SEASON_ID,version);
  s.players[0].heroPowerId=null;s.players[0].trinketIds=[];s.systemEventId=null;s.lobbySystemsEnabled=false;
  s=engineerAdd(s,S15_FORAGER_ID,copies);s=engineerAdd(s,"s15-BG36_620");s=engineerAdd(s,"s15-BG36_620");
  s.players[1].board=[s.players[0].board.pop()!];
  s=buyCopies(s,plainFish?"BG22_202":"BG32_330");s=buyCopies(s,plainFish?"BG26_360":"BG33_140");
  if(version===S15_V149_ROSTER_VERSION){
    const definition=getTavernSpellDefinition("tavern-spell-beetle-blessing");
    s.players[0].hand.push({kind:"tavernSpell",instanceId:"v149-generated-boon",definitionId:definition.id,
      cardId:definition.cardId,name:definition.name,tier:definition.tier,cost:definition.cost,
      description:definition.description,spellFamily:"tavern",target:definition.target});
    s=restoreSave(s); // Explicitly generated hand spells remain valid.
  }else s=buyMissionSpell(s,"tavern-spell-beetle-blessing");
  const boon=s.players[0].hand.find(c=>c.definitionId==="tavern-spell-beetle-blessing")!;
  s=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:boon.instanceId});
  const p=s.players[0],source=host136(s,S15_FORAGER_ID),boom=host136(s,"s15-BG36_620");
  source.attack=10;source.health=100;boom.attack=5;boom.health=100;
  for(const fish of p.hand)if(fish.kind==="minion"){fish.attack=["BG32_330","BG22_202"].includes(fish.definitionId)?30:20;fish.health=2;}
  p.gold=0;prepareTravelFight(s,1,100);assert.equal(p.nextCombatBeetles,2);
  const trinket=ACTIVE_TRINKET_DEFINITIONS.find(c=>c.cardId==="BG30_MagicItem_303")!;
  p.trinketIds=[trinket.id];p.trinketCounters[trinket.id]=0;
  return s;
}
function spaceTimingEvents(s:GameState,seat=s.humanPlayerId){
  return s.lastBattle?.events.filter(e=>e.type==="summon"&&e.targetPlayerId===seat&&
    (e.summonReason==="beetle"||e.summonReason==="startOfCombatFromHand"||e.message.includes("自动机肖像召唤了")))??[];
}
test("v149 retains v148 minion pool, retires three spell offers and inherits Reef/Builder legal saved states",()=>{
  for(const season of [undefined,FROSTLAMP_SEASON_ID,FROSTLAMP_V1_SEASON_ID]){
    const old=createGame(0x54a00,undefined,season,S15_V148_ROSTER_VERSION),now=createGame(0x54a00,undefined,season,S15_V149_ROSTER_VERSION);
    assert.deepEqual(old.pool,now.pool);
    assert.deepEqual(Object.keys(old.spellPool).filter(k=>!Object.hasOwn(now.spellPool,k)).sort(),[...S15_V149_RETIRED_TAVERN_SPELL_IDS].sort());
    assert.deepEqual(Object.keys(now.spellPool).filter(k=>!Object.hasOwn(old.spellPool,k)),[]);
    for(const id of S15_V149_RETIRED_TAVERN_SPELL_IDS){
      assert.ok(getTavernSpellDefinition(id));
      const forged=structuredClone(now);forged.spellPool[id]=1;
      assert.equal(normalizePersistedGameState(forged),null);
      const oldOffer=getTavernSpellDefinition(id);
      const forgedShop=structuredClone(now);
      forgedShop.players[0].spellShop={kind:"tavernSpell",instanceId:"forged-retired-offer",definitionId:id,cardId:oldOffer.cardId,name:oldOffer.name,tier:oldOffer.tier,cost:oldOffer.cost,description:oldOffer.description,spellFamily:"tavern",target:oldOffer.target};
      assert.equal(normalizePersistedGameState(forgedShop),null);
    }
    restoreSave(old);restoreSave(now);
  }
  let s=reefFixture(1,false,S15_V149_ROSTER_VERSION);s=restoreSave(playMinion(s,S15_REEF_EXPLORER_ID));
  assert.ok(s.pendingInteraction?.kind==="discover");assert.equal(reefResolve(s).pendingInteraction,null);
  s=spaceTimingFixture(S15_V149_ROSTER_VERSION,1);
  s=engineerAdd(s,S15_PROTOTYPE_BUILDER_ID);
  s.players[0].trinketIds=[];s.players[0].nextCombatBeetles=0;s.players[0].hand=[];s.players[0].gold=0;
  const source=host136(s,S15_PROTOTYPE_BUILDER_ID);source.health=100;
  s=gameReducer(s,{type:"END_TURN"});assert.equal(prototypeSummons(s,source.instanceId).length,1);
});
test("v149 actual Boon, Automaton Portrait and Golden Forager wait until all opening damage on both sides",()=>{
  for(const [version,expectedLate] of [[S15_V148_ROSTER_VERSION,false],[S15_V149_ROSTER_VERSION,true]] as const){
    let s=spaceTimingFixture(version);const p=s.players[0],source=host136(s,S15_FORAGER_ID),ownBoom=host136(s,"s15-BG36_620"),enemyBoom=s.players[1].board[0];
    const fishBefore=p.hand.filter(c=>c.kind==="minion").map(c=>[c.instanceId,c.attack,c.health]);
    s=gameReducer(s,{type:"END_TURN"});
    const events=s.lastBattle!.events,space=spaceTimingEvents(s);
    const opening=events.filter(e=>e.type==="startOfCombat"&&[ownBoom.instanceId,enemyBoom.instanceId].includes(e.actorInstanceId??""));
    assert.equal(opening.length,2);
    const lastOpening=Math.max(...opening.map(e=>e.index));
    const beetles=space.filter(e=>e.summonReason==="beetle"),fish=space.filter(e=>e.summonReason==="startOfCombatFromHand");
    const autos=space.filter(e=>e.minion?.definitionId===S15_AUTOMATON_ID);
    assert.equal(beetles.length,2);assert.equal(fish.length,2);assert.equal(autos.length,1);
    assert.deepEqual(fish.map(e=>e.minion?.definitionId),["BG32_330","BG33_140"]);
    assert.ok(fish.every(e=>e.actorInstanceId===source.instanceId));
    assert.deepEqual(s.players[0].hand.filter(c=>c.kind==="minion").map(c=>[c.instanceId,c.attack,c.health]),fishBefore);
    assert.equal(s.players[0].astralAutomatonsSummoned,1);
    assert.equal(s.players[0].nextCombatBeetles,0);
    if(expectedLate){
      assert.ok(space.every(e=>e.index>lastOpening),JSON.stringify(space.map(e=>[e.index,e.message])));
      assert.ok(beetles.every(e=>e.minion?.taunt));
      const firstAttack=events.find(e=>e.type==="attack")?.index??Infinity;
      for(const event of space){
        assert.ok(!events.some(e=>e.index<firstAttack&&e.type==="damage"&&e.targetInstanceId===event.targetInstanceId&&[ownBoom.instanceId,enemyBoom.instanceId].includes(e.actorInstanceId??"")));
      }
      const inHand=events.find(e=>e.type==="summon"&&e.summonReason==="inHandStartOfCombat");
      assert.ok(inHand&&space.every(e=>e.index>inHand.index),"real in-hand opening must precede deferred space");
      assert.equal(fish[0].boardIndex,1);
      assert.ok(fish[1].index>firstAttack,"full slot after in-hand opening delays second Golden Forager summon");
    }else{
      assert.ok(beetles.every(e=>e.index<lastOpening));assert.ok(autos[0].index<lastOpening);
      assert.ok(events.some(e=>e.type==="damage"&&beetles.some(b=>b.targetInstanceId===e.targetInstanceId)&&[ownBoom.instanceId,enemyBoom.instanceId].includes(e.actorInstanceId??"")));
    }
  }
});
test("v149 seven full slots wait for first real combat death; no overflow or repeated physical hand summon",()=>{
  let s=spaceTimingFixture(S15_V149_ROSTER_VERSION,3),p=s.players[0],source=host136(s,S15_FORAGER_ID),filler=host136(s,"s15-BG36_620");
  // Replace the opening effect with a real ordinary minion, then build
  // six physical fixture bodies. No Start of Combat damage frees a slot.
  s=engineerAdd(s,"BG_LOE_077");p=s.players[0];source=host136(s,S15_FORAGER_ID);
  filler=host136(s,"BG_LOE_077");
  filler.attack=1;filler.health=1;filler.taunt=true;source.attack=1;source.health=100;
  p.board=[filler,...Array.from({length:5},(_,i)=>({...structuredClone(filler),instanceId:`v149-filler-${i}`,poolCopies:0})),source];
  // An actual ordinary enemy with no opening effect.
  s.players[1].board=[{...structuredClone(filler),instanceId:"v149-enemy",poolCopies:0,attack:5,health:100,taunt:false}];
  p.gold=0;
  s=gameReducer(s,{type:"END_TURN"});const events=s.lastBattle!.events,space=spaceTimingEvents(s);
  const firstDeath=events.find(e=>e.type==="death"&&e.actorPlayerId===p.id);assert.ok(firstDeath);
  assert.ok(space.length>=4);assert.ok(space.every(e=>e.index>firstDeath.index&&e.boardIndex!==undefined&&e.boardIndex<7));
  const fish=space.filter(e=>e.summonReason==="startOfCombatFromHand");
  assert.equal(fish.length,2);assert.equal(new Set(fish.map(e=>e.targetInstanceId)).size,2);
  assert.equal(space.filter(e=>e.summonReason==="beetle").length,2);
  assert.equal(space.filter(e=>e.minion?.definitionId===S15_AUTOMATON_ID).length,1);
});
test("v149 full warband with no free space never consumes queued Boon or overflows",()=>{
  let s=spaceTimingFixture(S15_V149_ROSTER_VERSION,1);
  s=engineerAdd(s,"BG_LOE_077");const p=s.players[0],source=host136(s,S15_FORAGER_ID),filler=host136(s,"BG_LOE_077");
  source.attack=100;source.health=100;filler.attack=100;filler.health=100;
  p.board=[source,filler,...Array.from({length:5},(_,i)=>({...structuredClone(filler),instanceId:`v149-no-space-${i}`,poolCopies:0}))];
  s.players[1].board=[{...structuredClone(filler),instanceId:"v149-no-space-enemy",poolCopies:0,attack:1,health:1}];
  p.gold=0;
  s=gameReducer(s,{type:"END_TURN"});
  assert.equal(spaceTimingEvents(s).length,0);
  assert.equal(s.players[0].nextCombatBeetles,2);
  assert.equal(s.players[0].astralAutomatonsSummoned,0);
});

test("v149 Golden Forager inserts distinct highest-Attack fish next to a living source when two slots remain after opening",()=>{
  let s=spaceTimingFixture(S15_V149_ROSTER_VERSION,3,true);
  s=gameReducer(s,{type:"END_TURN"});
  const fish=spaceTimingEvents(s).filter(e=>e.summonReason==="startOfCombatFromHand");
  assert.deepEqual(fish.map(e=>e.minion?.definitionId),["BG22_202","BG26_360"]);
  assert.deepEqual(fish.map(e=>e.boardIndex),[1,2]);
  assert.ok(fish.every(e=>e.index<(s.lastBattle!.events.find(e=>e.type==="attack")?.index??Infinity)));
});

test("v149 retired Blood Gem Barrage remains a real explicitly generated Battlecry reward, never re-enters the shop pool",()=>{
  let s=eligibleRotationState("BG34_683",S15_V149_ROSTER_VERSION);
  s.players[0].heroPowerId=null;s.players[0].trinketIds=[];s.lobbySystemsEnabled=false;s.systemEventId=null;
  s=engineerAdd(s,"BG34_683");const card=s.players[0].hand.find(c=>c.definitionId==="tavern-spell-blood-gem-barrage");
  assert.ok(card);s=restoreSave(s);
  const before=s.players[0].tavernBloodGemBarrageCount;
  s=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:card.instanceId});
  assert.equal(s.players[0].tavernBloodGemBarrageCount,before+1);
  assert.ok(!s.players[0].hand.some(c=>c.instanceId===card.instanceId));assert.ok(!Object.hasOwn(s.spellPool,"tavern-spell-blood-gem-barrage"));
  restoreSave(s);
});

test("v149 retired Slaughter remains a real Avenge reward and targeted Undead spell without re-entering the shared pool",()=>{
  let s=eligibleRotationState("BG32_324",S15_V149_ROSTER_VERSION);
  s.players[0].heroPowerId=null;s.players[0].trinketIds=[];s.lobbySystemsEnabled=false;s.systemEventId=null;
  s=engineerAdd(s,"BG32_324");s=engineerAdd(s,"BG_LOE_077");
  const p=s.players[0],source=host136(s,"BG32_324"),filler=host136(s,"BG_LOE_077");
  source.attack=1;source.health=100;filler.attack=1;filler.health=1;filler.taunt=true;
  p.board=[filler,...Array.from({length:2},(_,i)=>({...structuredClone(filler),instanceId:`v149-avenge-victim-${i}`,poolCopies:0})),source];
  s.players[1].board=[{...structuredClone(filler),instanceId:"v149-avenge-enemy",poolCopies:0,attack:5,health:50,taunt:false}];
  prepareTravelFight(s,5,50);p.gold=0;
  s=gameReducer(s,{type:"END_TURN"});
  assert.ok(s.lastBattle!.events.some(e=>e.type==="avenge"&&e.actorInstanceId===source.instanceId));
  const card=s.players[0].hand.find(c=>c.definitionId==="tavern-spell-slaughter");assert.ok(card);
  s=gameReducer(s,{type:"CONTINUE"});const before=s.players[0].undeadArmyAttackBonus;
  s=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:card.instanceId,targetInstanceId:source.instanceId});
  assert.ok(!s.players[0].board.some(c=>c.instanceId===source.instanceId));
  assert.ok(s.players[0].undeadArmyAttackBonus>=before+5);assert.ok(!Object.hasOwn(s.spellPool,"tavern-spell-slaughter"));
});

test("v150 generates the current Blood Gem Barrage print without adding it to the pool; one cast retains a single pulse with the +1/+1 printed delta",()=>{
  for(const version of [S15_V149_ROSTER_VERSION,S15_V150_ROSTER_VERSION] as const){
    let s=eligibleRotationState("BG34_683",version);
    s.players[0].heroPowerId=null;s.players[0].trinketIds=[];s.lobbySystemsEnabled=false;s.systemEventId=null;
    s=engineerAdd(s,"BG34_683");
    const current=version===S15_V150_ROSTER_VERSION;
    const card=s.players[0].hand.find(c=>c.definitionId===(current?S15_BLOOD_GEM_BARRAGE_ID:"tavern-spell-blood-gem-barrage"));
    assert.ok(card&&card.kind==="tavernSpell");assert.equal(card.tier,current?4:3);assert.equal(card.cost,1);
    s=restoreSave(s);
    const p=s.players[0];p.bloodGemAttack=4;p.bloodGemHealth=6;p.gold=20;
    const old=[p.tavernBloodGemBarrageCount,p.tavernBloodGemBarrageAttack,p.tavernBloodGemBarrageHealth];
    s=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:card.instanceId});
    const actor=s.players[0];
    assert.deepEqual([actor.tavernBloodGemBarrageCount,actor.tavernBloodGemBarrageAttack,actor.tavernBloodGemBarrageHealth],
      [old[0]+1,old[1]+Number(current),old[2]+Number(current)]);
    s=restoreSave(s);s=gameReducer(s,{type:"REFRESH_SHOP"});
    assert.ok(s.players[0].shop.every(c=>(c.bloodGemAttack??0)>=4+Number(current)&&(c.bloodGemHealth??0)>=6+Number(current)));
    assert.ok(!Object.hasOwn(s.spellPool,S15_BLOOD_GEM_BARRAGE_ID)&&!Object.hasOwn(s.spellPool,"tavern-spell-blood-gem-barrage"));
  }
});
test("v150 actual Avenge generates current Butchering and grants +8 army attack; v149 remains +5",()=>{
  for(const version of [S15_V149_ROSTER_VERSION,S15_V150_ROSTER_VERSION] as const){
    let s=eligibleRotationState("BG32_324",version);
    s.players[0].heroPowerId=null;s.players[0].trinketIds=[];s.lobbySystemsEnabled=false;s.systemEventId=null;
    s=engineerAdd(s,"BG32_324");s=engineerAdd(s,"BG_LOE_077");
    const p=s.players[0],source=host136(s,"BG32_324"),filler=host136(s,"BG_LOE_077");
    source.attack=1;source.health=100;filler.attack=1;filler.health=1;filler.taunt=true;
    p.board=[filler,...Array.from({length:2},(_,i)=>({...structuredClone(filler),instanceId:`v150-avenge-victim-${i}`,poolCopies:0})),source];
    s.players[1].board=[{...structuredClone(filler),instanceId:"v150-enemy",poolCopies:0,attack:5,health:50,taunt:false}];
    prepareTravelFight(s,5,50);p.gold=0;s=gameReducer(s,{type:"END_TURN"});
    const current=version===S15_V150_ROSTER_VERSION;
    const card=s.players[0].hand.find(c=>c.definitionId===(current?S15_BUTCHERING_ID:"tavern-spell-slaughter"));
    assert.ok(card&&card.kind==="tavernSpell");assert.equal(card.cost,current?3:2);assert.equal(card.tier,5);
    s=gameReducer(s,{type:"CONTINUE"});s=restoreSave(s);
    const before=s.players[0].undeadArmyAttackBonus;
    s=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:card.instanceId,targetInstanceId:source.instanceId});
    assert.ok(!s.players[0].board.some(c=>c.instanceId===source.instanceId));
    assert.equal(s.players[0].undeadArmyAttackBonus,before+(current?8:5));
    assert.ok(!Object.hasOwn(s.spellPool,S15_BUTCHERING_ID)&&!Object.hasOwn(s.spellPool,"tavern-spell-slaughter"));
    restoreSave(s);
  }
});

test("v150 generated-only prints cannot become ordinary offers or cross historical save boundaries",()=>{
  for(const season of [undefined,FROSTLAMP_SEASON_ID,FROSTLAMP_V1_SEASON_ID]){
    const old=createGame(0x54b00,undefined,season,S15_V149_ROSTER_VERSION);
    const current=createGame(0x54b00,undefined,season,S15_V150_ROSTER_VERSION);
    assert.deepEqual(old.pool,current.pool);assert.deepEqual(old.spellPool,current.spellPool);
    restoreSave(old);restoreSave(current);
    for(const [legacy,updated] of [["tavern-spell-slaughter",S15_BUTCHERING_ID],["tavern-spell-blood-gem-barrage",S15_BLOOD_GEM_BARRAGE_ID]]){
      for(const [state,id] of [[old,updated],[current,legacy]] as const){
        const forged=structuredClone(state),d=getTavernSpellDefinition(id);
        forged.players[0].hand.push({kind:"tavernSpell",instanceId:"forged-wrong-print",definitionId:id,cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target});
        assert.equal(normalizePersistedGameState(forged),null);
      }
      const d=getTavernSpellDefinition(updated),forged=structuredClone(current);
      forged.spellPool[updated]=1;assert.equal(normalizePersistedGameState(forged),null);
      delete forged.spellPool[updated];
      forged.players[0].spellShop={kind:"tavernSpell",instanceId:"forged-v150-offer",definitionId:updated,cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target};
      assert.equal(normalizePersistedGameState(forged),null);
    }
  }
});

test("v151 retires exactly three historical Barrage/Butchering sources without altering older pools or the spell registry",()=>{
  for(const season of [undefined,FROSTLAMP_SEASON_ID,FROSTLAMP_V1_SEASON_ID]){
    const prior=createGame(0x54a00,undefined,season,S15_V150_ROSTER_VERSION);
    const current=createGame(0x54a00,undefined,season,S15_V151_ROSTER_VERSION);
    assert.deepEqual(Object.keys(prior.pool).filter(k=>!Object.hasOwn(current.pool,k)).sort(),[...S15_V151_RETIRED_MINION_IDS].sort());
    assert.deepEqual(Object.keys(current.pool).filter(k=>!Object.hasOwn(prior.pool,k)),[]);
    assert.deepEqual(prior.spellPool,current.spellPool);
    for(const id of S15_V151_RETIRED_MINION_IDS){
      assert.ok(getMinionDefinition(id));
      const forged=structuredClone(current);forged.pool[id]=0;
      assert.equal(normalizePersistedGameState(forged),null);
    }
    restoreSave(prior);restoreSave(current);
  }
});
test("v151 refuses historical owned retired minions but their exact v150 saves remain playable",()=>{
  for(const id of S15_V151_RETIRED_MINION_IDS){
    let old=eligibleRotationState(id,S15_V150_ROSTER_VERSION);
    old.players[0].heroPowerId=null;old.players[0].trinketIds=[];old.lobbySystemsEnabled=false;old.systemEventId=null;
    old=engineerAdd(old,id);
    assert.ok(old.players[0].board.some(c=>c.definitionId===id));restoreSave(old);
    const forged=structuredClone(old);forged.contentVersion=S15_V151_ROSTER_VERSION;
    for(const retired of S15_V151_RETIRED_MINION_IDS)delete forged.pool[retired];
    assert.equal(normalizePersistedGameState(forged),null);
    const now=createGame(old.seed,undefined,FROSTLAMP_SEASON_ID,S15_V151_ROSTER_VERSION);
    assert.ok(S15_V151_RETIRED_MINION_IDS.every(retired=>!Object.hasOwn(now.pool,retired)));
    const p=now.players[0];p.gold=20;p.tavernTier=6;
    const refreshed=gameReducer(now,{type:"REFRESH_SHOP"});
    assert.ok(refreshed.players[0].shop.length>0&&!refreshed.players[0].shop.some(c=>S15_V151_RETIRED_MINION_IDS.some(retired=>retired===c.definitionId)));
    restoreSave(refreshed);
  }
});

function patronFixture(copies=1):GameState{
  let s=eligibleRotationState(S15_PATRON_GATHERER_ID,S15_V152_ROSTER_VERSION);
  const p=s.players[0];p.heroPowerId=null;p.trinketIds=[];s.lobbySystemsEnabled=false;s.systemEventId=null;
  s=engineerAdd(s,S15_PATRON_GATHERER_ID,copies);
  s=engineerAdd(s,"BG_LOE_077");
  return s;
}
function patronFillSlots(s:GameState,total:number):GameState{
  for(const id of ["BG24_018","BG26_ICC_901","BG28_551","BGS_131","BG35_883"]){
    if(s.players[0].board.length>=total)break;
    if(!s.players[0].board.some(c=>c.definitionId===id))s=engineerAdd(s,id);
  }
  assert.equal(s.players[0].board.length,total);return s;
}
test("v152 Patron Gatherer printed normal/golden, single new tier-one neutral and old-version save exclusion",()=>{
  const d=getMinionDefinition(S15_PATRON_GATHERER_ID);
  assert.deepEqual([d.cardId,d.goldenCardId,d.name,d.tier,d.attack,d.health,d.tribes,d.mission],
    ["BG37_400","BG37_400_G","聚集的奴隶主",1,2,3,[],{kind:"fillWarbandPermanentBuff",attack:2,health:1,goldenMode:"doubleAmount"}]);
  for(const season of [undefined,FROSTLAMP_SEASON_ID,FROSTLAMP_V1_SEASON_ID]){
    const old=createGame(0x54a00,undefined,season,S15_V151_ROSTER_VERSION),now=createGame(0x54a00,undefined,season,S15_V152_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[S15_PATRON_GATHERER_ID]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)),[]);
    assert.deepEqual(now.spellPool,old.spellPool);assert.ok(now.pool[S15_PATRON_GATHERER_ID]>0);restoreSave(old);restoreSave(now);
    old.pool[S15_PATRON_GATHERER_ID]=1;assert.equal(normalizePersistedGameState(old),null);
  }
});
test("v152 actual seventh body completes each Patron Mission once; ordinary/golden, hand excluded, refill and save retain flag",()=>{
  for(const count of [1,3]){
    let s=patronFillSlots(patronFixture(count),6);
    const before=s.players[0].board.map(c=>[c.instanceId,c.attack,c.health]);
    assert.equal(host136(s,S15_PATRON_GATHERER_ID).effectCounters?.missionCompleted??0,0);
    s=buyCopies(s,"BG_LOE_077");const held=s.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId==="BG_LOE_077");assert.ok(held?.kind==="minion");
    const heldStats=[held.attack,held.health];assert.equal(host136(s,S15_PATRON_GATHERER_ID).effectCounters?.missionCompleted??0,0);
    s=playMinion(s,"BG_LOE_077"); const scale=count===3?2:1;
    assert.equal(s.players[0].board.length,7);assert.equal(host136(s,S15_PATRON_GATHERER_ID).effectCounters?.missionCompleted,1);
    assert.match(host136(s,S15_PATRON_GATHERER_ID).description,/使命已完成/u);
    for(const [id,a,h] of before){const c=s.players[0].board.find(c=>c.instanceId===id)!;assert.deepEqual([c.attack,c.health],[Number(a)+2*scale,Number(h)+scale]);}
    const seventh=s.players[0].board.find(c=>c.instanceId===held.instanceId)!;assert.deepEqual([seventh.attack,seventh.health],[heldStats[0]+2*scale,heldStats[1]+scale]);
    s=restoreSave(s);const patron=host136(s,S15_PATRON_GATHERER_ID),stats=[patron.attack,patron.health];
    s=gameReducer(s,{type:"SELL_MINION",boardIndex:6});s=engineerAdd(s,"BG_LOE_077");
    assert.deepEqual([host136(s,S15_PATRON_GATHERER_ID).attack,host136(s,S15_PATRON_GATHERER_ID).health],stats);
  }
});
test("v152 two completed-copy purchases create a true new Golden Mission and not a repeated reward from the old entity",()=>{
  let s=patronFillSlots(patronFixture(),6);s=engineerAdd(s,"BG_LOE_077");
  const source=host136(s,S15_PATRON_GATHERER_ID);assert.equal(source.effectCounters?.missionCompleted,1);
  const other=s.players[0].board[1],before=[other.attack,other.health];
  s=buyCopies(s,S15_PATRON_GATHERER_ID,2);
  const gold=s.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===S15_PATRON_GATHERER_ID);
  assert.ok(gold?.kind==="minion"&&gold.golden);assert.notEqual(gold.instanceId,source.instanceId);assert.equal(gold.effectCounters?.missionCompleted??0,0);
  assert.equal(s.players[0].board.length,6);s=playMinion(s,S15_PATRON_GATHERER_ID);
  const after=s.players[0].board.find(c=>c.instanceId===other.instanceId)!;assert.deepEqual([after.attack,after.health],[before[0]+4,before[1]+2]);
  assert.equal(host136(s,S15_PATRON_GATHERER_ID).effectCounters?.missionCompleted,1);restoreSave(s);
});
function patronCombatFixture(copies=1):GameState{
  let s=patronFixture(copies);s=engineerAdd(s,"s15-BG26_800");s=engineerAdd(s,"BG24_715");
  s.players[1].board=[s.players[0].board.pop()!];s=patronFillSlots(s,6);
  const p=s.players[0],source=host136(s,S15_PATRON_GATHERER_ID),cat=host136(s,"s15-BG26_800");
  // Six actual bodies. The two-token beast attacks first and fills from 5 to 7.
  for(const c of p.board){c.attack=1;c.health=50;}
  source.attack=5;source.health=100;cat.attack=1;cat.health=1;cat.taunt=true;
  p.board=[cat,...p.board.filter(c=>c!==cat)];prepareTravelFight(s,5,150);p.gold=0;
  return s;
}
test("v152 native combat summons fill six-to-seven, buff both tokens and only surviving original physical recipients permanently",()=>{
  for(const count of [1,3]){
    let s=patronCombatFixture(count);const p=s.players[0],source=host136(s,S15_PATRON_GATHERER_ID),cat=host136(s,"s15-BG26_800");
    const old=p.board.map(c=>({id:c.instanceId,a:c.attack,h:c.health}));
    s=gameReducer(s,{type:"END_TURN"});const ev=s.lastBattle!.events;
    const summons=ev.filter(e=>e.type==="summon"&&e.actorInstanceId===cat.instanceId);assert.equal(summons.length,2);
    const trigger=ev.filter(e=>e.type==="trigger"&&e.actorInstanceId===source.instanceId&&e.message.includes("使命已完成"));assert.equal(trigger.length,1);assert.ok(trigger[0].index>summons[1].index);
    const buffs=ev.filter(e=>e.type==="buff"&&e.actorInstanceId===source.instanceId);assert.equal(buffs.length,7);
    const scale=count===3?2:1;assert.ok(buffs.every(e=>e.attackDelta===2*scale&&e.healthDelta===scale));
    assert.equal(buffs.filter(e=>e.retained).length,5);assert.equal(buffs.filter(e=>!e.retained).length,2);
    for(const oldCard of old){const c=s.players[0].board.find(c=>c.instanceId===oldCard.id)!;const realized=oldCard.id===cat.instanceId?0:scale;assert.deepEqual([c.attack,c.health],[oldCard.a+2*realized,oldCard.h+realized]);}
    assert.equal(host136(s,S15_PATRON_GATHERER_ID).effectCounters?.missionCompleted,1);restoreSave(s);
  }
});

test("v152 each separate living Patron completes independently and rejects invalid saved mission flags",()=>{
  let s=patronFixture();s=engineerAdd(s,S15_PATRON_GATHERER_ID);
  s=patronFillSlots(s,6);const first=s.players[0].board[0],later=s.players[0].board[1];
  const before=s.players[0].board.map(c=>({id:c.instanceId,a:c.attack,h:c.health}));
  s=engineerAdd(s,"BG_LOE_077");assert.equal(s.players[0].board.filter(c=>c.definitionId===S15_PATRON_GATHERER_ID&&c.effectCounters?.missionCompleted===1).length,2);
  for(const row of before){const c=s.players[0].board.find(c=>c.instanceId===row.id)!;assert.deepEqual([c.attack,c.health],[row.a+4,row.h+2]);}
  restoreSave(s);
  const bad=structuredClone(s);bad.players[0].board.find(c=>c.instanceId===first.instanceId)!.effectCounters={missionCompleted:2};assert.equal(normalizePersistedGameState(bad),null);
  const wrong=structuredClone(s);wrong.players[0].board.find(c=>c.instanceId===later.instanceId)!.effectCounters={missionCompleted:1};assert.equal(normalizePersistedGameState(wrong),null);
});
test("v152 ghost may complete its combat copy but cannot write mission state or attributes back",()=>{
  let s=patronCombatFixture();const ghost=s.players[3],human=s.players[0];
  const source=host136(s,S15_PATRON_GATHERER_ID),sourceId=source.instanceId;
  ghost.board=human.board;human.board=[];
  ghost.alive=false;ghost.health=0;ghost.eliminatedRound=7;ghost.hand=[];ghost.ghostHand=[];
  const enemy=s.players[1].board[0];for(const p of s.players.slice(0,3)){
    p.alive=true;p.health=40;p.armor=0;p.heroPowerId=null;p.trinketIds=[];p.gold=0;p.shop=[];p.hand=[];p.spellShop=null;p.additionalSpellShop=[];
    if(p.board.length===0)p.board=[{...structuredClone(enemy),instanceId:`v152-ghost-enemy-${p.id}`,attack:5,health:150,poolCopies:0}];
  }
  const before=JSON.stringify(ghost.board);s=gameReducer(s,{type:"END_TURN"});
  const battle=s.lastRoundBattles.find(b=>b.isGhost&&b.playerBId===ghost.id);assert.ok(battle);
  assert.equal(battle.events.filter(e=>e.type==="trigger"&&e.actorInstanceId===sourceId&&e.message.includes("使命已完成")).length,1);
  assert.equal(battle.events.filter(e=>e.type==="buff"&&e.actorInstanceId===sourceId&&e.retained).length,0);
  assert.equal(JSON.stringify(s.players[3].board),before);
});

test("v153 combat self-damage repair preserves identical v152 ordinary/spell pools and both saved rules",()=>{
  for(const season of [undefined,FROSTLAMP_SEASON_ID,FROSTLAMP_V1_SEASON_ID]){
    const old=createGame(0x54a00,undefined,season,S15_V152_ROSTER_VERSION),now=createGame(0x54a00,undefined,season,S15_V153_ROSTER_VERSION);
    assert.deepEqual(old.pool,now.pool);assert.deepEqual(old.spellPool,now.spellPool);
    assert.deepEqual(minionDefinitionsForSeason(season,S15_V152_ROSTER_VERSION),minionDefinitionsForSeason(season,S15_V153_ROSTER_VERSION));
    restoreSave(old);restoreSave(now);
  }
});

const DREAM_COIN = "tavern-spell-tavern-coin";
const DREAM_ALLY = "s15-BG37_005";
const DREAM_NEUTRAL = "BG35_801";
const DREAM_RUNIC = "s15-BG36_245";
const DREAM_BOOM = "s15-BG36_620";
function dreamState(copies=1,rewinder=false):GameState{
  let s=createGame(123022,undefined,FROSTLAMP_SEASON_ID,S15_V154_ROSTER_VERSION);
  assert.ok(s.activeTribes.includes("demon"));
  s.players[0].heroPowerId=null;s.players[0].trinketIds=[];s.systemEventId=null;s.lobbySystemsEnabled=false;
  s=engineerAdd(s,S15_DREAM_INQUISITOR_ID,copies);
  s=engineerAdd(s,DREAM_ALLY);s=engineerAdd(s,DREAM_NEUTRAL);
  if(rewinder)s=engineerAdd(s,S15_REWINDER_ID);
  s.players[0].health=40;s.players[0].armor=1;s.players[0].gold=10;s.round=10;
  return s;
}
function castDreamCoin(s:GameState):GameState{
  s=buyMissionSpell(s,DREAM_COIN);
  const c=s.players[0].hand.find(c=>c.definitionId===DREAM_COIN)!;
  return gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:c.instanceId});
}
test("v154 Dream Inquisitor single ordinary addition matches fixed print and historical pool/save eligibility",()=>{
  const d=getMinionDefinition(S15_DREAM_INQUISITOR_ID);
  assert.deepEqual([d.cardId,d.goldenCardId,d.tier,d.attack,d.health,d.tribes,d.afterTavernSpellCast],
    ["BG32_892","BG32_892_G",5,5,5,["demon"],[{kind:"damageHeroBuffDemons"}]]);
  for(const season of [undefined,FROSTLAMP_SEASON_ID,FROSTLAMP_V1_SEASON_ID]){
    const old=createGame(123022,undefined,season,S15_V153_ROSTER_VERSION),now=createGame(123022,undefined,season,S15_V154_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[S15_DREAM_INQUISITOR_ID]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)),[]);
    assert.ok(now.pool[S15_DREAM_INQUISITOR_ID]>0);assert.deepEqual(old.spellPool,now.spellPool);
    assert.deepEqual(tierSevenDefinitionsForRosterVersion(S15_V153_ROSTER_VERSION),tierSevenDefinitionsForRosterVersion(S15_V154_ROSTER_VERSION));
    restoreSave(old);restoreSave(now);
    const wrong=structuredClone(old);wrong.pool[S15_DREAM_INQUISITOR_ID]=1;assert.equal(normalizePersistedGameState(wrong),null);
    assert.equal(refreshOnly(structuredClone(now),S15_DREAM_INQUISITOR_ID,1,4).players[0].shop.length,0);
  }
  const closed=Array.from({length:30},(_,i)=>createGame(1000*i+10,undefined,FROSTLAMP_SEASON_ID,S15_V154_ROSTER_VERSION)).find(s=>!s.activeTribes.includes("demon"));assert.ok(closed);
  assert.equal(closed.pool[S15_DREAM_INQUISITOR_ID],0);
  for(const copies of [1,3]){
    const s=dreamState(copies),c=host136(s,S15_DREAM_INQUISITOR_ID);
    assert.equal(c.golden,copies===3);assert.equal(c.cardId,copies===3?"BG32_892_G":"BG32_892");
    assert.deepEqual([c.attack,c.health],[copies===3?10:5,copies===3?10:5]);restoreSave(s);
  }
});
test("v154 recruit normal and Golden Dream each resolve the actual cast, armor then health, board Demons only",()=>{
  for(const count of [1,3]){
    let s=dreamState(count),p=s.players[0];const scale=count===3?2:1;
    s=buyCopies(s,DREAM_ALLY);p=s.players[0];const held=p.hand.find(c=>c.definitionId===DREAM_ALLY)!;
    const before=p.board.map(c=>[c.instanceId,c.attack,c.health,c.tribes.includes("demon")] as const);
    const handStats=held.kind==="minion"?[held.attack,held.health]:[];
    const castCount=p.tavernSpellsCastThisTurn;
    s=castDreamCoin(s);p=s.players[0];
    assert.deepEqual([p.armor,p.health,p.tavernSpellsCastThisTurn-castCount],[0,41-scale,1]);
    for(const [id,a,h,demon] of before){const c=p.board.find(c=>c.instanceId===id)!;assert.deepEqual([c.attack,c.health],[a+(demon?scale:0),h+(demon?scale:0)]);}
    const after=p.hand.find(c=>c.instanceId===held.instanceId)!;assert.ok(after.kind==="minion");assert.deepEqual([after.attack,after.health],handStats);
    restoreSave(s);
  }
});
test("v154 actual targeted spell repeats and each Golden Dream pulse separately triggers Soul Rewinder",()=>{
  let s=dreamState(3,true);s=engineerAdd(s,"BG35_883",3);const p=s.players[0];
  const dream=host136(s,S15_DREAM_INQUISITOR_ID),rewinder=host136(s,S15_REWINDER_ID),neutral=host136(s,DREAM_NEUTRAL);
  const before=[dream.attack,dream.health,rewinder.attack,rewinder.health,neutral.attack,neutral.health,p.tavernSpellsCastThisTurn];
  p.health=1;p.armor=0; // genuine lethal-size pulses still rewind before death check.
  s=castMissionSpell(s,SCHOLAR_BANANA,neutral.instanceId);
  const next=s.players[0],d=host136(s,S15_DREAM_INQUISITOR_ID),r=host136(s,S15_REWINDER_ID),n=host136(s,DREAM_NEUTRAL);
  assert.deepEqual([next.health,next.armor,s.phase],[1,0,"recruit"]);
  assert.equal(next.tavernSpellsCastThisTurn-before[6],3);
  assert.deepEqual([d.attack,d.health,r.attack,r.health,n.attack,n.health],[before[0]+6,before[1]+6,before[2]+6,before[3]+18,before[4]+6,before[5]+6]);
  restoreSave(s);
});
test("v154 actual mandatory Bloodfin end-turn copies trigger Dream for each cast without consuming held original",()=>{
  let s=dreamState(3,true);s=engineerAdd(s,S15_BLOODFIN_SCHOLAR_ID,3);s=engineerAdd(s,DREAM_NEUTRAL);
  s.players[1].board=[s.players[0].board.pop()!];prepareTravelFight(s,1,1);
  s=buyMissionSpell(s,SCHOLAR_BANANA);const p=s.players[0],held=p.hand.find(c=>c.definitionId===SCHOLAR_BANANA)!;
  const d=host136(s,S15_DREAM_INQUISITOR_ID),r=host136(s,S15_REWINDER_ID),before=[d.attack,d.health,r.attack,r.health,p.tavernSpellsCastThisTurn];
  p.health=40;p.armor=1;p.gold=0;
  s=gameReducer(s,{type:"END_TURN"});const next=s.players[0],dd=host136(s,S15_DREAM_INQUISITOR_ID),rr=host136(s,S15_REWINDER_ID);
  assert.deepEqual([next.health,next.armor,next.tavernSpellsCastThisTurn-before[4]],[40,1,2]);
  assert.deepEqual([dd.attack,dd.health,rr.attack,rr.health],[before[0]+4,before[1]+4,before[2]+4,before[3]+12]);
  assert.ok(next.hand.some(c=>c.instanceId===held.instanceId));restoreSave(s);
});
function dreamCombatFixture(deadRewinder:boolean,dreamCopies=3):GameState{
  let s=dreamState(dreamCopies,true);s=engineerAdd(s,DREAM_BOOM);s=engineerAdd(s,DREAM_RUNIC);s=engineerAdd(s,DREAM_NEUTRAL);
  // Actual purchased cards, move one to enemy and keep the human warband in
  // deliberate order. First opening Boom kills a fragile Rewinder before Runic.
  s.players[1].board=[s.players[0].board.pop()!];prepareTravelFight(s,1,100);
  const p=s.players[0],boom=host136(s,DREAM_BOOM),runic=host136(s,DREAM_RUNIC),rewinder=host136(s,S15_REWINDER_ID);
  p.board=[boom,runic,...p.board.filter(c=>c!==boom&&c!==runic)];
  for(const c of p.board){c.attack=20;c.health=100;}
  rewinder.health=deadRewinder?1:100;p.health=40;p.armor=1;p.gold=0;
  return restoreSave(s);
}
test("v154 actual combat Runic casts twice, each Golden pulse rewinds only on living combat Rewinder and never buffs dead target",()=>{
  for(const dead of [false,true]){
    let s=dreamCombatFixture(dead),p=s.players[0];
    const d=host136(s,S15_DREAM_INQUISITOR_ID),r=host136(s,S15_REWINDER_ID),runic=host136(s,DREAM_RUNIC);
    const original=[d.attack,d.health,r.attack,r.health];
    s=gameReducer(s,{type:"END_TURN"});const battle=s.lastBattle!;
    const casts=battle.events.filter(e=>e.type==="tavernSpellCast"&&e.actorInstanceId===runic.instanceId);
    const damage=battle.events.filter(e=>e.type==="heroDamage"&&e.actorInstanceId===d.instanceId&&e.selfDamage);
    assert.equal(casts.length,2);assert.equal(damage.length,4);
    assert.ok(damage.every(e=>e.amount===1&&e.selfDamageRewound===!dead));
    assert.deepEqual(damage.map(e=>[e.armorAbsorbed,e.healthDamage]),dead?[[1,0],[0,1],[0,1],[0,1]]:[[0,0],[0,0],[0,0],[0,0]]);
    const buffs=battle.events.filter(e=>e.type==="buff"&&e.actorInstanceId===d.instanceId&&e.attackDelta===1&&e.healthDelta===1);
    assert.equal(buffs.filter(e=>e.targetInstanceId===d.instanceId).length,4);
    assert.equal(buffs.filter(e=>e.targetInstanceId===r.instanceId).length,dead?0:4);
    assert.equal(buffs.filter(e=>e.retained).length,0);
    p=s.players[0];assert.deepEqual([host136(s,S15_DREAM_INQUISITOR_ID).attack,host136(s,S15_DREAM_INQUISITOR_ID).health,
      host136(s,S15_REWINDER_ID).attack,host136(s,S15_REWINDER_ID).health],original);
    assert.equal(p.health,dead?37:40);assert.equal(p.armor,dead?0:1);restoreSave(s);
  }
});
test("v154 lethal recruit action immediately ends the human game, returns pool, and cannot cast or buy again",()=>{
  let s=dreamState();const p=s.players[0];p.health=1;p.armor=0;
  const cardId=host136(s,S15_DREAM_INQUISITOR_ID).instanceId;
  s=castDreamCoin(s);
  const end=s.players[0];assert.equal(end.health,0);assert.equal(end.alive,false);assert.equal(s.phase,"gameOver");
  assert.equal(end.eliminatedRound,s.round);assert.equal(s.pendingInteraction,null);assert.ok(end.placement);
  assert.equal(end.board.find(c=>c.instanceId===cardId)?.poolCopies,0);assert.ok(s.pool[S15_DREAM_INQUISITOR_ID]>0);
  assert.equal(gameReducer(s,{type:"REFRESH_SHOP"}),s);assert.equal(gameReducer(s,{type:"END_TURN"}),s);
  restoreSave(s);
});

test("v154 native AI buys Dream only with a living Rewinder, then uses a real held spell efficiently",()=>{
  for(const withRewinder of [false,true]){
    let s=dreamState(1,withRewinder);s=refreshOnly(s,S15_DREAM_INQUISITOR_ID,1,5);
    const human=s.players[0],ai=s.players[1],offer=human.shop[0];assert.ok(offer);
    const original=host136(s,S15_DREAM_INQUISITOR_ID);
    // Preserve the human purchased source as a fixture opponent, no fabricated AI purchase.
    ai.board=human.board.filter(c=>c.definitionId!==S15_DREAM_INQUISITOR_ID);
    human.board=[original];human.shop=[];human.gold=0;
    prepareTravelFight(s,1,100);ai.gold=3;ai.tavernTier=5;ai.shop=[offer];ai.hand=[];ai.spellShop=null;ai.additionalSpellShop=[];
    ai.freeRefreshes=0;ai.heroPowerId=null;ai.trinketIds=[];s.round=10;
    const end=gameReducer(s,{type:"END_TURN"}).players[1];
    assert.equal(end.board.some(c=>c.instanceId===offer.instanceId),withRewinder);
    assert.equal(end.hand.some(c=>c.instanceId===offer.instanceId),false);
  }
  let s=dreamState(3,true);s=buyMissionSpell(s,SCHOLAR_BANANA);
  const h=s.players[0],a=s.players[1],d=host136(s,S15_DREAM_INQUISITOR_ID),r=host136(s,S15_REWINDER_ID),before=[d.attack,d.health,r.attack,r.health];
  // Give AI the actual bought/combined entities and the actual held Tavern spell.
  a.board=h.board.filter(c=>c.definitionId!==DREAM_NEUTRAL);a.hand=h.hand;h.hand=[];h.board=h.board.filter(c=>c.definitionId===DREAM_NEUTRAL);
  h.gold=0;a.shop=[];a.spellShop=null;a.additionalSpellShop=[];a.gold=0;a.heroPowerId=null;a.trinketIds=[];
  a.health=40;a.armor=1;a.tavernTier=5;s.round=10;
  for(const c of a.board){c.health+=100;c.attack+=100;}
  const aBefore=a.board.map(c=>[c.instanceId,c.attack,c.health] as const);
  const end=gameReducer(s,{type:"END_TURN"}).players[1];
  assert.ok(!end.hand.some(c=>c.definitionId===SCHOLAR_BANANA));
  assert.deepEqual([end.health,end.armor],[40,1]);
  const after=end.board.find(c=>c.instanceId===d.instanceId)!,rewound=end.board.find(c=>c.instanceId===r.instanceId)!;
  const dBefore=aBefore.find(c=>c[0]===d.instanceId)!,rBefore=aBefore.find(c=>c[0]===r.instanceId)!;
  assert.ok(after.attack>=dBefore[1]+2&&after.health>=dBefore[2]+2);
  assert.ok(rewound.attack>=rBefore[1]+2&&rewound.health>=rBefore[2]+6);
  assert.ok(before[0]>0);
});
test("v154 AI protects a last living Rewinder, permits the human sale, and safely exits a generated unprotected engine",async()=>{
  const {headlessRecruitActionIsSafe}=await import("../lib/game/engine.ts");
  let s=dreamState(1,true),p=s.players[0];const r=host136(s,S15_REWINDER_ID);
  const index=p.board.indexOf(r);
  assert.equal(headlessRecruitActionIsSafe(s,p.id,{type:"SELL_MINION",boardIndex:index}),false);
  const sold=gameReducer(s,{type:"SELL_MINION",boardIndex:index});assert.equal(sold.players[0].board.some(c=>c.instanceId===r.instanceId),false);
  s=dreamState(1,false);s=buyMissionSpell(s,DREAM_COIN);p=s.players[0];const a=s.players[1],dream=host136(s,S15_DREAM_INQUISITOR_ID);
  const held=p.hand.find(c=>c.definitionId===DREAM_COIN)!;
  a.board=p.board.filter(c=>c.definitionId!==DREAM_NEUTRAL);p.board=p.board.filter(c=>c.definitionId===DREAM_NEUTRAL);a.hand=[held];p.hand=[];
  a.health=5;a.armor=0;a.gold=0;a.shop=[];a.spellShop=null;a.additionalSpellShop=[];a.heroPowerId=null;a.trinketIds=[];
  p.gold=0;s.round=10;const count=a.tavernSpellsCastThisTurn;
  assert.equal(headlessRecruitActionIsSafe(s,a.id,{type:"CAST_TAVERN_SPELL",cardInstanceId:held.instanceId}),false);
  for(const c of a.board)c.health=100;
  const n=gameReducer(s,{type:"END_TURN"}),end=n.players[1];
  assert.ok(!end.board.some(c=>c.instanceId===dream.instanceId));assert.equal(end.tavernSpellsCastThisTurn-count,1);
  assert.ok(end.health>0);
});
test("v154 a Dream ghost has combat-only ordinary gains but no hero damage or persistent former-owner write",()=>{
  const s=dreamCombatFixture(false,1),human=s.players[0],ghost=s.players[3];
  const d=host136(s,S15_DREAM_INQUISITOR_ID),runic=host136(s,DREAM_RUNIC);
  // Transfer purchased ordinary cards to the formerly eliminated ghost's
  // board, clear pool ownership as a native ghost snapshot does.
  ghost.board=human.board.filter(c=>c===d||c===runic).map(c=>({...c,poolCopies:0}));
  ghost.alive=false;ghost.eliminatedRound=7;ghost.health=0;ghost.armor=0;
  human.board=human.board.filter(c=>c!==d&&c!==runic);
  const third=s.players[2];third.alive=true;third.health=40;third.armor=0;third.gold=0;
  third.heroPowerId=null;third.trinketIds=[];third.board=[{...structuredClone(s.players[1].board[0]),instanceId:"v154-third-fixture",poolCopies:0}];
  third.shop=[];third.hand=[];third.spellShop=null;third.additionalSpellShop=[];
  const original=JSON.stringify(ghost.board),tavernCasts=ghost.tavernSpellsCast;
  const n=gameReducer(s,{type:"END_TURN"}),battle=n.lastRoundBattles.find(b=>b.isGhost&&b.playerBId===ghost.id);
  assert.ok(battle);assert.equal(battle.events.filter(e=>e.type==="tavernSpellCast"&&e.actorInstanceId===runic.instanceId).length,2);
  assert.equal(battle.events.filter(e=>e.type==="heroDamage"&&e.selfDamage&&e.targetPlayerId===ghost.id).length,0);
  assert.equal(battle.events.filter(e=>e.type==="buff"&&e.actorInstanceId===d.instanceId&&e.targetInstanceId===d.instanceId&&e.attackDelta===1).length,2);
  assert.equal(JSON.stringify(n.players[3].board),original);assert.equal(n.players[3].tavernSpellsCast,tavernCasts);
  assert.equal(n.players[3].health,0);
});
test("v154 AI recovers a true Golden Rewinder in hand before voluntary casts after dependency loss",()=>{
  let s=dreamState(1,true);s=buyCopies(s,S15_REWINDER_ID,2);s=buyMissionSpell(s,DREAM_COIN);
  const h=s.players[0],a=s.players[1],d=host136(s,S15_DREAM_INQUISITOR_ID);
  const golden=h.hand.find(c=>c.kind==="minion"&&c.definitionId===S15_REWINDER_ID);
  assert.ok(golden?.kind==="minion"&&golden.golden);assert.ok(!h.board.some(c=>c.definitionId===S15_REWINDER_ID));
  a.board=h.board.filter(c=>c.definitionId!==DREAM_NEUTRAL);a.hand=h.hand;h.hand=[];h.board=h.board.filter(c=>c.definitionId===DREAM_NEUTRAL);
  h.gold=0;a.gold=0;a.shop=[];a.spellShop=null;a.additionalSpellShop=[];a.heroPowerId=null;a.trinketIds=[];a.tavernTier=5;
  a.health=40;a.armor=1;s.round=10;for(const c of a.board){c.attack+=100;c.health+=100;}
  const end=gameReducer(s,{type:"END_TURN"}).players[1];
  assert.ok(end.board.some(c=>c.instanceId===golden.instanceId));
  assert.ok(end.board.some(c=>c.instanceId===d.instanceId));assert.ok(!end.hand.some(c=>c.definitionId===DREAM_COIN));
  const r=end.board.find(c=>c.instanceId===golden.instanceId)!;
  assert.ok(r.health>=golden.health+5);assert.deepEqual([end.health,end.armor],[40,1]);
});
test("v154 a completed lethal recruit receipt stops the AI and preserves this combat round's damage cap",()=>{
  // Synthetic completed-action boundary: no artificial AI suicide decision.
  // With five at Recruit start and one dead, four current seats remain.
  const s=createGame(123022,undefined,FROSTLAMP_SEASON_ID,S15_V154_ROSTER_VERSION);
  s.round=9;s.lobbySystemsEnabled=false;s.systemEventId=null;
  for(const [i,p] of s.players.entries()){
    p.gold=0;p.heroPowerId=null;p.trinketIds=[];p.board=[];p.shop=[];p.hand=[];p.spellShop=null;p.additionalSpellShop=[];
    p.alive=i<5;p.health=i<5?40:0;if(i>=5)p.eliminatedRound=8;
  }
  const dead=s.players[1];dead.health=0;dead.gold=10;
  const n=gameReducer(s,{type:"END_TURN"});assert.equal(n.players[1].alive,false);assert.equal(n.players[1].eliminatedRound,9);
  assert.equal(n.players[1].gold,10);assert.equal(n.players[1].placement,5);
  assert.equal(n.lastRoundBattles.length,2);assert.ok(n.lastRoundBattles.every(b=>b.alivePlayersAtCombatStart===5&&b.damageCap===15));
  assert.ok(n.lastRoundBattles.every(b=>b.playerAId!==dead.id&&b.playerBId!==dead.id));
  restoreSave(n);
});
test("v154 targeted removal cannot knowingly destroy last Rewinder before a voluntary Dream pulse",async()=>{
  const {headlessRecruitActionIsSafe}=await import("../lib/game/engine.ts");
  let s=dreamState(1,true);s=buyMissionSpell(s,"tavern-spell-careful-mutation");
  const p=s.players[0],r=host136(s,S15_REWINDER_ID),n=host136(s,DREAM_NEUTRAL),spell=p.hand.find(c=>c.definitionId==="tavern-spell-careful-mutation")!;
  assert.equal(headlessRecruitActionIsSafe(s,p.id,{type:"CAST_TAVERN_SPELL",cardInstanceId:spell.instanceId,targetInstanceId:r.instanceId}),false);
  assert.equal(headlessRecruitActionIsSafe(s,p.id,{type:"CAST_TAVERN_SPELL",cardInstanceId:spell.instanceId,targetInstanceId:n.instanceId}),true);
});

/** Two genuinely drawn shop cards, moved to the tested formal AI; no simulated
 * future refresh or synthetic pair in the diagnostic. */
function dreamAcquisitionFixture(discount=false,full=false):GameState {
  let s=createGame(123022,undefined,FROSTLAMP_SEASON_ID,S15_V154_ROSTER_VERSION);
  s.lobbySystemsEnabled=false;s.systemEventId=null;
  if(full){
    for(const id of ["BG35_801","s15-BG37_005","BG35_883","s15-BG36_620","s15-BG36_245","s15-BG37_400"]) s=engineerAdd(s,id);
  }
  s=refreshOnly(s,S15_DREAM_INQUISITOR_ID,1,6);
  const dream=s.players[0].shop.shift()!;
  s=refreshOnly(s,S15_REWINDER_ID,1,6);const rewinder=s.players[0].shop.shift()!;
  if(discount)rewinder.shopPriceReduction=2;
  const h=s.players[0],a=s.players[1];
  a.board=[...h.board];h.board=[];
  for(const p of s.players){p.isHuman=false;p.gold=0;p.heroPowerId=null;p.trinketIds=[];p.shop=[];p.hand=[];p.spellShop=null;p.additionalSpellShop=[];p.freeRefreshes=0;}
  a.gold=6;a.health=40;a.armor=1;a.tavernTier=6;a.shop=[dream,rewinder];
  s.round=10;return s;
}
test("R152 detached Dream acquisition observes a real two-offer shop decision and same physical purchase without changing play",async()=>{
  const {advanceHeadlessGameWithDreamAcquisitionDiagnostics}=await import("../lib/game/engine.ts");
  const s=dreamAcquisitionFixture(),a=s.players[1],original=structuredClone(s);
  const rows:import("../lib/game/engine.ts").AiRecruitFlowRow[]=[];
  const result=advanceHeadlessGameWithDreamAcquisitionDiagnostics(s,r=>rows.push(r));
  assert.deepEqual(result,advanceHeadlessGame(s));assert.deepEqual(s,original);
  const row=rows.find(r=>r.seat===a.id),audit=row?.dreamAcquisition;
  assert.ok(row&&audit);
  const decision=audit.decisions.find(d=>d.offers.some(o=>o.instanceId===a.shop[0].instanceId&&o.openShopPairIds.includes(a.shop[1].instanceId)));
  assert.ok(decision);assert.equal(decision.gold,6);assert.deepEqual(decision.liveRewinderIds,[]);
  const offer=decision.offers[0];assert.equal(offer.deployAllowed,false);assert.equal(offer.actualBuyAllowed,false);
  assert.deepEqual(offer.openShopPairIds,[a.shop[1].instanceId]);assert.equal(decision.shopRewinders[0].actualBuyAllowed,true);
  assert.ok(row.purchases.some(p=>p.instanceId===a.shop[1].instanceId));
  assert.ok(row.purchases.some(p=>p.instanceId===a.shop[0].instanceId));
  assert.ok(audit.decisions.some(d=>d.liveRewinderIds.includes(a.shop[1].instanceId)&&d.offers.some(o=>o.singleReady)));
  assert.ok(audit.afterEndTurn.dreamBoardIds.includes(a.shop[0].instanceId));
  // Records are detached: the observer cannot mutate the game.
  (decision.liveRewinderIds as string[]).push("not-a-real-card");
  assert.deepEqual(result,advanceHeadlessGame(s));
});
test("R152 shared-cost and full-board alternatives are not reported as simple open two-buy witnesses",async()=>{
  const {advanceHeadlessGameWithDreamAcquisitionDiagnostics}=await import("../lib/game/engine.ts");
  for(const [discount,full] of [[true,false],[false,true]] as const){
    const s=dreamAcquisitionFixture(discount,full);const a=s.players[1];
    let audit:import("../lib/game/engine.ts").AiRecruitFlowRow["dreamAcquisition"];
    const result=advanceHeadlessGameWithDreamAcquisitionDiagnostics(s,r=>{if(r.seat===a.id)audit=r.dreamAcquisition;});
    assert.deepEqual(result,advanceHeadlessGame(s));assert.ok(audit&&audit.decisions.length);
    const first=audit.decisions[0];
    assert.equal(first.offers.some(o=>o.openShopPairIds.length>0),false);
    if(discount)assert.equal(first.shopRewinders[0].cost,1);
    if(full)assert.equal(first.boardSize,6);
  }
});
test("R152 acquisition summary deduplicates a frozen physical offer across rounds and credits later real acquisition",async()=>{
  const {advanceHeadlessGameWithDreamAcquisitionDiagnostics}=await import("../lib/game/engine.ts");
  const {summarizeDreamAcquisition}=await import("../scripts/summarize-ai-dream-acquisition.ts");
  const s=dreamAcquisitionFixture();let row:import("../lib/game/engine.ts").AiRecruitFlowRow|undefined;
  advanceHeadlessGameWithDreamAcquisitionDiagnostics(s,r=>{if(r.seat===s.players[1].id)row=r;});
  assert.ok(row?.dreamAcquisition);
  const d=row.dreamAcquisition.decisions.find(d=>d.offers.some(o=>o.openShopPairIds.length))!;
  assert.ok(d);
  // Synthetic statistical fixture built from the actual visible decision:
  // repeated shop identity across two rounds and a later exact-ID purchase.
  const empty={liveRewinderIds:[],heldRewinderIds:[],dreamBoardIds:[],dreamHandIds:[],dreamShopIds:[]};
  const first={seed:1,round:10,seat:"player-1",profile:"balanced",before:empty,afterActions:empty,afterEndTurn:empty,
    decisions:[d],purchases:[],sales:[],dreamPulses:0,netRecruitDamage:0};
  const second={...first,round:11};
  const repeated=summarizeDreamAcquisition([first,second]);
  assert.equal(repeated.unrealized.windows,2);assert.equal(repeated.unrealized.physicalOffers,1);
  assert.equal(repeated.distinctLateLifetimeOffers,1);assert.equal(repeated.gatePassed,false);
  const acquired={...second,purchases:[{id:d.offers[0].instanceId,definitionId:S15_DREAM_INQUISITOR_ID}]};
  const later=summarizeDreamAcquisition([first,acquired]);
  assert.equal(later.unrealized.windows,0);assert.equal(later.late.strictLifetimeBoughtWindows,2);
  assert.throws(()=>summarizeDreamAcquisition([first,first]),/duplicate seat-turn/u);
});

const EARRING_LESSER="lesser-trinket-bg32-magicitem-808";
const EARRING_GREATER="greater-trinket-bg32-magicitem-808t";
function earringLoopFixture(version:PlayableRosterVersion=S15_V155_ROSTER_VERSION,lesser=false,dual=false,small=false):GameState{
  let s=createGame(95292,undefined,FROSTLAMP_SEASON_ID,version);
  assert.ok(s.activeTribes.includes("mech")&&s.activeTribes.includes("dragon"));
  s.players[0].heroPowerId=null;s.players[0].trinketIds=[];s.lobbySystemsEnabled=false;s.systemEventId=null;
  s=engineerAdd(s,"s15-BG36_640",small?1:3);
  if(!small)s=engineerAdd(s,"s15-BG37_173",lesser?3:1);
  s=engineerAdd(s,DREAM_NEUTRAL);
  const p=s.players[0];p.trinketIds=dual?[EARRING_LESSER,EARRING_GREATER]:[lesser?EARRING_LESSER:EARRING_GREATER];
  for(const id of p.trinketIds)p.trinketCounters[id]=id===EARRING_LESSER?3:4;
  p.bloodGemAttack=1;p.bloodGemHealth=1;p.gold=10;p.health=40;p.armor=0;s.round=10;
  return restoreSave(s);
}
function earringCoin(s:GameState):GameState{
  // Unlike buyMissionSpell, this preserves the actual selected trinkets.
  const p=s.players[0],trinkets=[...p.trinketIds];s=buyMissionSpell(s,DREAM_COIN);
  s.players[0].trinketIds=trinkets;
  const c=s.players[0].hand.find(c=>c.definitionId===DREAM_COIN)!;
  return gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:c.instanceId});
}
test("v155 same normal pool as v154 and old saved versions stay readable",()=>{
  for(const season of [undefined,FROSTLAMP_SEASON_ID,FROSTLAMP_V1_SEASON_ID]){
    const a=createGame(95292,undefined,season,S15_V154_ROSTER_VERSION),b=createGame(95292,undefined,season,S15_V155_ROSTER_VERSION);
    assert.deepEqual(a.pool,b.pool);assert.deepEqual(a.spellPool,b.spellPool);
    assert.deepEqual(minionDefinitionsForSeason(season,S15_V154_ROSTER_VERSION),minionDefinitionsForSeason(season,S15_V155_ROSTER_VERSION));
    restoreSave(a);restoreSave(b);
  }
});
test("v155 and loaded v154 Greater Earrings cannot re-enter their own six-spell reward: real casts and next independent trigger preserved",()=>{
  for(const version of [S15_V154_ROSTER_VERSION,S15_V155_ROSTER_VERSION] as const){
    let s=earringLoopFixture(version);const p=s.players[0],before=p.board.map(c=>[c.instanceId,c.bloodGemAttack,c.bloodGemHealth] as const),casts=p.tavernSpellsCastThisTurn;
    s=restoreSave(earringCoin(s));let next=s.players[0];
    assert.equal(next.tavernSpellsCastThisTurn-casts,7);
    assert.equal(next.trinketCounters[EARRING_GREATER],4);
    for(const [id,a,h] of before){const c=next.board.find(x=>x.instanceId===id)!;assert.deepEqual([c.bloodGemAttack,c.bloodGemHealth],[a+2,h+2]);}
    const beforeSecond=next.tavernSpellsCastThisTurn;
    s=restoreSave(earringCoin(s));next=s.players[0];
    assert.equal(next.tavernSpellsCastThisTurn-beforeSecond,7);assert.equal(next.trinketCounters[EARRING_GREATER],4);
    for(const [id,a,h] of before){const c=next.board.find(x=>x.instanceId===id)!;assert.deepEqual([c.bloodGemAttack,c.bloodGemHealth],[a+4,h+4]);}
  }
});
test("v155 Lesser Earrings with two Golden spell responders stops only the recursive payout, not the four actual spells",()=>{
  let s=earringLoopFixture(S15_V155_ROSTER_VERSION,true);
  const p=s.players[0],casts=p.tavernSpellsCastThisTurn,before=p.board.map(c=>[c.instanceId,c.bloodGemAttack] as const);
  s=earringCoin(s);const next=s.players[0];
  assert.equal(next.tavernSpellsCastThisTurn-casts,5);assert.equal(next.trinketCounters[EARRING_LESSER],3);
  for(const [id,a] of before)assert.equal(next.board.find(c=>c.instanceId===id)!.bloodGemAttack,a+1);
  restoreSave(s);
});
test("v155 sub-threshold derived spells count normally, different Earrings both pay out in a finite causal chain",()=>{
  let s=earringLoopFixture(S15_V155_ROSTER_VERSION,false,false,true);
  const casts=s.players[0].tavernSpellsCastThisTurn;
  s=earringCoin(s);assert.equal(s.players[0].tavernSpellsCastThisTurn-casts,3);
  assert.equal(s.players[0].trinketCounters[EARRING_GREATER],2);
  s=earringLoopFixture(S15_V155_ROSTER_VERSION,false,true);const p=s.players[0],before=p.board.map(c=>[c.instanceId,c.bloodGemAttack] as const);
  const initial=p.tavernSpellsCastThisTurn;
  s=earringCoin(s);const end=s.players[0],count=end.tavernSpellsCastThisTurn-initial;
  assert.ok(count>7&&count<100,"both real sources must resolve, but not loop");
  assert.ok(end.trinketCounters[EARRING_LESSER]>=0&&end.trinketCounters[EARRING_LESSER]<4);
  assert.ok(end.trinketCounters[EARRING_GREATER]>=0&&end.trinketCounters[EARRING_GREATER]<5);
  for(const [id,a] of before)assert.ok(end.board.find(c=>c.instanceId===id)!.bloodGemAttack>=a+3);
  restoreSave(s);
});
test("v155 combat opening casts resolve bounded Earrings reward and physical gem events for both independent casts",()=>{
  let s=earringLoopFixture();s=engineerAdd(s,DREAM_RUNIC);s=engineerAdd(s,DREAM_NEUTRAL);
  s.players[1].board=[s.players[0].board.pop()!];prepareTravelFight(s,1,100);
  const p=s.players[0];p.trinketIds=[EARRING_GREATER];p.trinketCounters[EARRING_GREATER]=4;p.bloodGemAttack=1;p.bloodGemHealth=1;p.gold=0;
  for(const c of p.board){c.attack=20;c.health=100;}
  const ids=p.board.map(c=>c.instanceId),casts=p.tavernSpellsCast;
  s=gameReducer(s,{type:"END_TURN"});const battle=s.lastBattle!,end=s.players[0];
  const actualCasts=battle.events.filter(e=>e.type==="tavernSpellCast"&&e.actorPlayerId===p.id);
  assert.equal(actualCasts.length,14);assert.equal(end.tavernSpellsCast-casts,14);
  assert.equal(end.trinketCounters[EARRING_GREATER],4);
  const gems=battle.events.filter(e=>e.type==="buff"&&e.actorInstanceId===EARRING_GREATER&&e.actorPlayerId===p.id);
  assert.equal(gems.length,ids.length*4);
  for(const id of ids)assert.equal(gems.filter(e=>e.targetInstanceId===id).length,4);
  restoreSave(s);
});
test("v155 actual headless recursive Earrings receipt is detached and counts only blocked threshold reentry",async()=>{
  const {advanceHeadlessGameWithDreamAcquisitionDiagnostics}=await import("../lib/game/engine.ts");
  let s=earringLoopFixture();const ids=[...s.players[0].trinketIds];s=buyMissionSpell(s,DREAM_COIN);
  const p=s.players[0];p.trinketIds=ids;p.trinketCounters[EARRING_GREATER]=4;p.gold=0;p.shop=[];p.spellShop=null;p.additionalSpellShop=[];
  for(const player of s.players){player.isHuman=false;player.heroPowerId=null;}
  const receipts:import("../lib/game/engine.ts").AiEarringCycleReceipt[]=[];
  const next=advanceHeadlessGameWithDreamAcquisitionDiagnostics(s,()=>{},r=>receipts.push(r));
  assert.deepEqual(next,advanceHeadlessGame(s));
  const own=receipts.filter(r=>r.seat===p.id&&r.phase==="recruit"&&r.trinketId===EARRING_GREATER);
  assert.ok(own.length>=2);assert.ok(own.every(r=>r.progressBefore===4&&r.threshold===5));
});

function painState(copies=3,rewinder=false):GameState {
  let s=createGame(123022,undefined,FROSTLAMP_SEASON_ID,S15_V156_ROSTER_VERSION);
  assert.ok(s.activeTribes.includes("demon"));
  s.players[0].heroPowerId=null;s.players[0].trinketIds=[];s.lobbySystemsEnabled=false;s.systemEventId=null;
  s=engineerAdd(s,S15_DREAM_INQUISITOR_ID,copies);
  if(rewinder)s=engineerAdd(s,S15_REWINDER_ID);
  s.players[0].gold=10;s.players[0].health=40;s.players[0].armor=2;s.round=10;
  return s;
}
function painCards(s:GameState) {
  const p=s.players[0];
  return [...p.board,...p.hand,...p.shop].filter(c=>c.kind==="minion"&&c.definitionId===S15_PAIN_PROMOTER_ID);
}
function checkPainCard(c:Pick<GameState["players"][number]["board"][number],"golden"|"whereverAttackBonus"|"whereverHealthBonus">,damage:number):void {
  const scale=c.golden?2:1;
  assert.deepEqual([c.whereverAttackBonus,c.whereverHealthBonus],[damage*scale,damage*2*scale]);
}
test("v156 Pain Promoter exact print, single addition, versioned history and no fabricated legacy counter",()=>{
  const d=getMinionDefinition(S15_PAIN_PROMOTER_ID);
  assert.deepEqual([d.cardId,d.goldenCardId,d.name,d.tier,d.attack,d.health,d.tribes],["BG37_007","BG37_007_G","痛苦汇集者",4,6,3,["demon"]]);
  for(const season of [undefined,FROSTLAMP_SEASON_ID,FROSTLAMP_V1_SEASON_ID]){
    const older=createGame(123022,undefined,season,S15_V155_ROSTER_VERSION),now=createGame(123022,undefined,season,S15_V156_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(id=>!Object.hasOwn(older.pool,id)),[S15_PAIN_PROMOTER_ID]);
    assert.deepEqual(Object.keys(older.pool).filter(id=>!Object.hasOwn(now.pool,id)),[]);
    assert.deepEqual(older.spellPool,now.spellPool);
    assert.ok(older.players.every(p=>p.heroDamageTakenThisGame===undefined));
    assert.ok(now.players.every(p=>p.heroDamageTakenThisGame===0));
    assert.ok(restoreSave(older).players.every(p=>p.heroDamageTakenThisGame===undefined));
    assert.ok(restoreSave(now).players.every(p=>p.heroDamageTakenThisGame===0));
    const fake=structuredClone(older);fake.players[0].heroDamageTakenThisGame=10;assert.equal(normalizePersistedGameState(fake),null);
    for(const invalid of [undefined,-1,1.5,Number.MAX_SAFE_INTEGER+1]){
      const bad=structuredClone(now);bad.players[0].heroDamageTakenThisGame=invalid;assert.equal(normalizePersistedGameState(bad),null);
    }
  }
});
test("v156 actual armor damage precedes acquisition, each golden Dream pulse grows board/hand/shop, true triple retains only enchantments",()=>{
  let s=castDreamCoin(painState());let p=s.players[0];
  assert.deepEqual([p.health,p.armor,p.heroDamageTakenThisGame],[40,0,2]);
  s=refreshOnly(s,S15_PAIN_PROMOTER_ID,3,3);assert.equal(s.players[0].shop.length,0);
  // Buy the coin before drafting the actual three-card fixture, so the
  // targeted deterministic minion refresh does not destroy our held spell.
  s=buyMissionSpell(s,DREAM_COIN);
  s=refreshOnly(s,S15_PAIN_PROMOTER_ID,3,4);p=s.players[0];assert.equal(p.shop.length,3);
  for(const c of p.shop){checkPainCard(c,2);assert.deepEqual([c.attack,c.health],[8,7]);}
  s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});s=playMinion(s,S15_PAIN_PROMOTER_ID);
  s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});p=s.players[0];
  const coin=p.hand.find(c=>c.definitionId===DREAM_COIN)!;
  const board=p.board.find(c=>c.definitionId===S15_PAIN_PROMOTER_ID)!;
  const hand=p.hand.find(c=>c.definitionId===S15_PAIN_PROMOTER_ID)!;
  const offer=p.shop.find(c=>c.definitionId===S15_PAIN_PROMOTER_ID)!;
  assert.ok(hand.kind==="minion");
  s=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:coin.instanceId});p=s.players[0];
  assert.deepEqual([p.health,p.armor,p.heroDamageTakenThisGame],[38,0,4]);
  const onBoard=p.board.find(c=>c.instanceId===board.instanceId)!,held=p.hand.find(c=>c.instanceId===hand.instanceId)!,inShop=p.shop.find(c=>c.instanceId===offer.instanceId)!;
  assert.ok(held.kind==="minion");for(const c of [onBoard,held,inShop])checkPainCard(c,4);
  assert.equal(painCards(s).length,3);
  assert.deepEqual([onBoard.attack,onBoard.health],[12,13]); // +2/+2 Dream board buff in addition to history.
  assert.deepEqual([held.attack,held.health,inShop.attack,inShop.health],[10,11,10,11]);
  s=gameReducer(s,{type:"BUY_MINION",shopIndex:p.shop.findIndex(c=>c.instanceId===offer.instanceId)});
  const g=s.players[0].hand.find(c=>c.definitionId===S15_PAIN_PROMOTER_ID)!;
  assert.ok(g.kind==="minion"&&g.golden);checkPainCard(g,4);
  assert.deepEqual([g.attack,g.health,g.poolCopies],[22,24,3]);
  s=restoreSave(s);assert.equal(s.players[0].heroDamageTakenThisGame,4);
});
test("v156 true rewound damage counts points, not net health, and golden history updates once per real pulse",()=>{
  let s=painState(3,true);s=engineerAdd(s,S15_PAIN_PROMOTER_ID,3);
  const p=s.players[0],before=host136(s,S15_PAIN_PROMOTER_ID);
  s=castDreamCoin(s);
  const next=s.players[0],after=host136(s,S15_PAIN_PROMOTER_ID);
  assert.deepEqual([next.health,next.armor,next.heroDamageTakenThisGame],[p.health,p.armor,2]);
  checkPainCard(after,2);
  assert.deepEqual([after.attack-before.attack,after.health-before.health],[6,10]);
  s=restoreSave(s);s=castDreamCoin(s);
  checkPainCard(host136(s,S15_PAIN_PROMOTER_ID),4);assert.equal(s.players[0].heroDamageTakenThisGame,4);
});
test("v156 actual combat casting updates surviving combat copy plus persistent card, with no double retention",()=>{
  let s=painState(3,true);s=engineerAdd(s,S15_PAIN_PROMOTER_ID);
  s=engineerAdd(s,DREAM_RUNIC);s=engineerAdd(s,DREAM_NEUTRAL);
  s.players[1].board=[s.players[0].board.pop()!];prepareTravelFight(s,1,1);
  const p=s.players[0],pain=host136(s,S15_PAIN_PROMOTER_ID),before=[pain.attack,pain.health];
  p.gold=0;p.armor=2;p.health=40;
  s=gameReducer(s,{type:"END_TURN"});const battle=s.lastBattle!,next=s.players[0];
  const events=battle.events.filter(e=>e.type==="heroDamage"&&e.selfDamage&&e.targetPlayerId===p.id);
  assert.equal(events.length,4);assert.ok(events.every(e=>e.amount===1&&e.selfDamageRewound));
  assert.deepEqual([next.health,next.armor,next.heroDamageTakenThisGame],[40,2,4]);
  const buffs=battle.events.filter(e=>e.type==="buff"&&e.targetInstanceId===pain.instanceId&&e.message.includes("痛苦汇集者随英雄真实受伤"));
  assert.equal(buffs.length,4);assert.ok(buffs.every(e=>e.attackDelta===1&&e.healthDelta===2&&!e.retained));
  const after=host136(s,S15_PAIN_PROMOTER_ID);checkPainCard(after,4);
  assert.deepEqual([after.attack,after.health],[before[0]+4,before[1]+8]);restoreSave(s);
});

test("v156 health-priced Tavern spell is actual damage, armor gain and ordinary gold spells do not increment history, own observation only",()=>{
  let s=createGame(123022,undefined,FROSTLAMP_SEASON_ID,S15_V156_ROSTER_VERSION);
  s.players[0].heroPowerId=null;s.players[0].trinketIds=[];s.lobbySystemsEnabled=false;s.systemEventId=null;
  s=engineerAdd(s,S15_PAIN_PROMOTER_ID);s.players[0].armor=1;s.players[0].health=40;
  s=buyMissionSpell(s,"tavern-spell-hasty-excavation");const p=s.players[0];
  assert.ok(p.heroDamageTakenThisGame!>0);assert.equal(p.heroDamageTakenThisGame,41-p.armor-p.health);
  const n=p.heroDamageTakenThisGame!,card=host136(s,S15_PAIN_PROMOTER_ID);
  checkPainCard(card,n);
  const spell=p.hand.find(c=>c.definitionId==="tavern-spell-hasty-excavation")!;
  s=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:spell.instanceId});
  assert.equal(s.players[0].heroDamageTakenThisGame,n);
  s=buyMissionSpell(s,"tavern-spell-armor-stash");
  const armor=s.players[0].hand.find(c=>c.definitionId==="tavern-spell-armor-stash")!;
  s.players[0].armor=0;
  s=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:armor.instanceId});
  assert.equal(s.players[0].heroDamageTakenThisGame,n);
  assert.equal(createAiTrainingObservation(s,0).own.heroDamageTakenThisGame,n);
  assert.equal(createAiTrainingObservation(s,1).own.heroDamageTakenThisGame,0);
  assert.ok(!JSON.stringify(createAiTrainingObservation(s,1).public).includes("heroDamageTakenThisGame"));
});
test("v156 Golden Touch on an actual Tavern Pain Promoter doubles printed/history stats without double counting",()=>{
  let s=castDreamCoin(painState(1));const count=s.players[0].heroDamageTakenThisGame!;
  s=buyMissionSpell(s,GOLDEN_TOUCH_ID);s=refreshOnly(s,S15_PAIN_PROMOTER_ID,1,4);
  const card=s.players[0].shop[0],spell=s.players[0].hand.find(c=>c.definitionId===GOLDEN_TOUCH_ID)!;
  assert.deepEqual([card.attack,card.health],[6+count,3+count*2]);
  s=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:spell.instanceId});
  const current=s.players[0].shop.find(c=>c.instanceId===card.instanceId)!;
  assert.ok(current.golden);const history=s.players[0].heroDamageTakenThisGame!;
  checkPainCard(current,history);assert.deepEqual([current.attack,current.health],[12+2*history,6+4*history]);
  s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});const got=s.players[0].hand.find(c=>c.definitionId===S15_PAIN_PROMOTER_ID)!;
  assert.ok(got.kind==="minion"&&got.golden);checkPainCard(got,history);restoreSave(s);
});

test("v156 dead combat Pain Promoter is not revived by later damage growth; actual persistent card still grows",()=>{
  let s=painState(3,true);s=engineerAdd(s,S15_PAIN_PROMOTER_ID);s=engineerAdd(s,DREAM_RUNIC);s=engineerAdd(s,DREAM_BOOM);s=engineerAdd(s,DREAM_NEUTRAL);
  s.players[1].board=[s.players[0].board.pop()!];prepareTravelFight(s,1,100);
  const p=s.players[0],pain=host136(s,S15_PAIN_PROMOTER_ID),boom=host136(s,DREAM_BOOM),runic=host136(s,DREAM_RUNIC);
  p.board=[boom,runic,...p.board.filter(c=>c!==boom&&c!==runic)];
  for(const c of p.board){c.attack=20;c.health=100;}pain.health=1;p.gold=0;p.health=40;p.armor=2;
  s=gameReducer(s,{type:"END_TURN"});const battle=s.lastBattle!;
  const death=battle.events.find(e=>e.type==="death"&&e.actorInstanceId===pain.instanceId);
  const damage=battle.events.find(e=>e.type==="heroDamage"&&e.selfDamage&&e.actorPlayerId===p.id);
  assert.ok(death&&damage&&death.index<damage.index);
  assert.ok(!battle.events.some(e=>e.type==="buff"&&e.targetInstanceId===pain.instanceId&&e.index>death.index&&e.message.includes("痛苦汇集者随英雄真实受伤")));
  const after=host136(s,S15_PAIN_PROMOTER_ID);checkPainCard(after,4);assert.equal(s.players[0].heroDamageTakenThisGame,4);
});
test("v156 Bob Hero Power produces an actual original ordinary Pain Promoter copy using receiving player's history rather than the opponent history",()=>{
  let s=painState(1);s=castDreamCoin(s);s=engineerAdd(s,S15_PAIN_PROMOTER_ID,3);
  const p=s.players[0],other=s.players[1],source=host136(s,S15_PAIN_PROMOTER_ID);
  assert.ok(source.golden);checkPainCard(source,1);
  // Preserve an actual acquired Golden opponent body; its original owner
  // history differs from the recipient. Subsequent refresh is the real hero action.
  other.board=[source];other.heroDamageTakenThisGame=1;
  p.board=p.board.filter(c=>c!==source);
  s=castDreamCoin(castDreamCoin(s));
  const receiver=s.players[0];assert.equal(receiver.heroDamageTakenThisGame,3);
  receiver.lastOpponentId=other.id;receiver.heroPowerId="hero-power-tb_baconshop_hp_077";receiver.gold=10;
  s=gameReducer(s,{type:"ACTIVATE_HERO_POWER"});
  const copied=s.players[0].shop.find(c=>c.definitionId===S15_PAIN_PROMOTER_ID);
  assert.ok(copied&&!copied.golden&&copied.instanceId!==source.instanceId);
  checkPainCard(copied,3);assert.deepEqual([copied.cardId,copied.attack,copied.health,copied.poolCopies],["BG37_007",9,9,0]);
  assert.equal(s.players[1].board[0].instanceId,source.instanceId);checkPainCard(s.players[1].board[0],1);
});

test("v156 ghost keeps its frozen historical Pain Promoter stats but cannot take damage or persist updates",()=>{
  let s=castDreamCoin(painState(1,true));s=engineerAdd(s,S15_PAIN_PROMOTER_ID);s=engineerAdd(s,DREAM_RUNIC);s=engineerAdd(s,DREAM_NEUTRAL);
  s.players[1].board=[s.players[0].board.pop()!];prepareTravelFight(s,1,100);
  const human=s.players[0],ghost=s.players[3],d=host136(s,S15_DREAM_INQUISITOR_ID),runic=host136(s,DREAM_RUNIC),pain=host136(s,S15_PAIN_PROMOTER_ID);
  ghost.board=human.board.filter(c=>c===d||c===runic||c===pain).map(c=>({...c,poolCopies:0}));
  ghost.heroDamageTakenThisGame=human.heroDamageTakenThisGame;
  ghost.alive=false;ghost.eliminatedRound=7;ghost.health=0;ghost.armor=0;
  human.board=human.board.filter(c=>c!==d&&c!==runic&&c!==pain);human.gold=0;
  const third=s.players[2];third.alive=true;third.health=40;third.armor=0;third.gold=0;
  third.heroPowerId=null;third.trinketIds=[];third.board=[{...structuredClone(s.players[1].board[0]),instanceId:"v156-third-fixture",poolCopies:0}];
  third.shop=[];third.hand=[];third.spellShop=null;third.additionalSpellShop=[];
  const original=JSON.stringify(ghost.board),history=ghost.heroDamageTakenThisGame;
  const n=gameReducer(s,{type:"END_TURN"}),battle=n.lastRoundBattles.find(b=>b.isGhost&&b.playerBId===ghost.id);
  assert.ok(battle);assert.equal(battle.events.filter(e=>e.type==="tavernSpellCast"&&e.actorInstanceId===runic.instanceId).length,2);
  assert.equal(battle.events.filter(e=>e.type==="heroDamage"&&e.targetPlayerId===ghost.id).length,0);
  const initial=battle.initialBoards[ghost.id].find(c=>c.instanceId===pain.instanceId)!;
  assert.ok(initial.kind==="minion");checkPainCard(initial,history!);
  assert.equal(n.players[3].heroDamageTakenThisGame,history);assert.equal(JSON.stringify(n.players[3].board),original);
  assert.equal(battle.events.filter(e=>e.type==="buff"&&e.targetInstanceId===pain.instanceId&&e.message.includes("痛苦汇集者随英雄真实受伤")).length,0);
  restoreSave(n);
});

test("v156 Golden Arena real refresh rebases golden history after printed stats and does not triple-reward",()=>{
  let s=castDreamCoin(painState(1));const p=s.players[0],history=p.heroDamageTakenThisGame!;
  p.systemEventCounters.goldenArenaActive=1;
  s=refreshOnly(s,S15_PAIN_PROMOTER_ID,1,4);const offer=s.players[0].shop[0];
  assert.ok(offer.golden);checkPainCard(offer,history);
  assert.deepEqual([offer.attack,offer.health],[12+2*history,6+4*history]);
  assert.match(offer.description,/\+2\/\+4/u);
  s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});s=playMinion(s,S15_PAIN_PROMOTER_ID);
  const played=host136(s,S15_PAIN_PROMOTER_ID);checkPainCard(played,history);
  assert.deepEqual([played.attack,played.health],[12+2*history,6+4*history]);
  assert.ok(!s.players[0].hand.some(c=>c.kind==="tripleReward"));
  restoreSave(s);
});
test("v156 actual fifth refresh Treasure Seeker reward receives golden stats and damage history immediately in hand",()=>{
  let s=castDreamCoin(painState(1));const history=s.players[0].heroDamageTakenThisGame!;
  s.lobbySystemsEnabled=true;s.systemEventId="system-event-treasure-seeker";
  s.players[0].systemEventCounters.treasureSeeksRefreshes=4;
  s=refreshOnly(s,S15_PAIN_PROMOTER_ID,10,4);
  const reward=s.players[0].hand.find(c=>c.definitionId===S15_PAIN_PROMOTER_ID);
  assert.ok(reward&&reward.kind==="minion"&&reward.golden);checkPainCard(reward,history);
  assert.deepEqual([reward.attack,reward.health],[12+2*history,6+4*history]);
  assert.match(reward.description,/\+2\/\+4/u);
  assert.equal(s.players[0].systemEventCounters.treasureSeeksRefreshes,0);
});

/** Actual purchased physical support and filler bodies; a controlled formal
 * AI seat receives them before the recruit turn. No future shop is sampled. */
function healthWindowFixture(mode:"refresh-stop"|"refresh-paid"|"hasty-blocked"|"hasty-paid"):GameState{
  let s=createGame(123022,undefined,FROSTLAMP_SEASON_ID,S15_V156_ROSTER_VERSION);
  s.players[0].heroPowerId=null;s.players[0].trinketIds=[];s.lobbySystemsEnabled=false;s.systemEventId=null;
  // Draw one real opponent separately into hand before drafting all seven test bodies.
  s=buyCopies(s,"BG35_801");
  const foe=s.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId==="BG35_801")!;
  assert.ok(foe.kind==="minion");
  s.players[0].hand=s.players[0].hand.filter(c=>c!==foe);
  for(const id of [S15_PAIN_PROMOTER_ID,S15_REWINDER_ID,"BG27_002","BGS_131","BG23_318","BG25_354",
    mode.startsWith("refresh")?"s15-BG26_524":"BG35_801"])s=engineerAdd(s,id);
  let offer:GameState["players"][number]["spellShop"]=null;
  if(mode.startsWith("hasty")){
    s=spellOnly(s,"tavern-spell-hasty-excavation",6);
    offer=s.players[0].spellShop;assert.ok(offer);
  }
  const human=s.players[0],ai=s.players[1];
  const actualBoard=human.board;
  assert.equal(actualBoard.length,7);
  s.players[1].board=[foe];
  prepareTravelFight(s,1,1);
  human.board=[foe];ai.board=actualBoard;
  for(const c of ai.board){c.attack+=100;c.health+=100;}
  human.gold=0;human.shop=[];human.hand=[];human.spellShop=null;human.additionalSpellShop=[];
  ai.gold=mode==="refresh-paid"?3:0;ai.shop=[];ai.hand=[];ai.spellShop=offer;ai.additionalSpellShop=[];
  ai.tavernTier=6;ai.health=mode==="hasty-blocked"?4:40;ai.armor=0;ai.freeRefreshes=0;
  ai.heroPowerId=null;ai.trinketIds=[];ai.frozen=false;s.round=10;
  human.isHuman=false;
  for(const player of s.players)player.isHuman=false;
  for(const id of Object.keys(s.pool))s.pool[id]=0;
  for(const id of Object.keys(s.spellPool))s.spellPool[id]=0;
  return s;
}
test("R154 actual zero-gold late stop identifies finite paid refresh witness; observer is detached",async()=>{
  const {advanceHeadlessGameWithHealthResourceDiagnostics}=await import("../lib/game/engine.ts");
  const s=healthWindowFixture("refresh-stop");let observation:ImportHealthRow|undefined;
  const n=advanceHeadlessGameWithHealthResourceDiagnostics(s,row=>{if(row.seat==="player-1")observation=row;});
  assert.deepEqual(n,advanceHeadlessGame(s));
  const row=observation!;assert.ok(row);
  const terminal=row.healthWindows?.find(w=>w.stage==="terminal");
  assert.ok(terminal?.strictUnusedHealthRefresh);
  assert.equal(terminal.refresh?.definitionId,"s15-BG26_524");
  assert.equal(terminal.refresh?.remainingHealthRefreshes,2);
  assert.equal(terminal.gold,0);assert.equal(terminal.frozen,false);
  assert.equal(row.healthPayments?.length,0);
  // Real legal counterpart: one human refresh through the native reducer.
  // Keep the real board, instead of assuming the result of a hypothetical roll.
  const actual=structuredClone(s);actual.humanPlayerId="player-1";actual.players[1].isHuman=true;
  const p=actual.players[1],pain=p.board.find(c=>c.definitionId===S15_PAIN_PROMOTER_ID)!;
  const r=gameReducer(actual,{type:"REFRESH_SHOP"}),after=r.players[1],grown=after.board.find(c=>c.instanceId===pain.instanceId)!;
  assert.deepEqual([after.health,after.armor,after.gold,after.heroDamageTakenThisGame],[p.health,p.armor,p.gold,1]);
  assert.deepEqual([grown.attack-pain.attack,grown.health-pain.health],[1,2]);
});
type ImportHealthRow=import("../lib/game/engine.ts").AiRecruitFlowRow;
test("R154 actual health refresh receipts distinguish paid damage with rewind from free and future quotes",async()=>{
  const {advanceHeadlessGameWithHealthResourceDiagnostics}=await import("../lib/game/engine.ts");
  const s=healthWindowFixture("refresh-paid");let observation:ImportHealthRow|undefined;
  const n=advanceHeadlessGameWithHealthResourceDiagnostics(s,row=>{if(row.seat==="player-1")observation=row;});
  assert.deepEqual(n,advanceHeadlessGame(s));
  const receipts=observation!.healthPayments!.filter(r=>r.kind==="refresh");
  assert.equal(receipts.length,2);
  for(const r of receipts){assert.equal(r.definitionId,"s15-BG26_524");assert.equal(r.cost,1);
    assert.deepEqual([r.healthAfter,r.armorAfter,r.historyAfter-r.historyBefore],[r.healthBefore,r.armorBefore,1]);
    const pain=r.targets.find(t=>t.definitionId===S15_PAIN_PROMOTER_ID)!;assert.deepEqual([pain.attackAfter-pain.attackBefore,pain.healthAfter-pain.healthBefore],[1,2]);
  }
});
test("R154 actual low-health Hasty Excavation floor blocks native buy; healthy paid action receipts record real rewind and growth",async()=>{
  const {advanceHeadlessGameWithHealthResourceDiagnostics}=await import("../lib/game/engine.ts");
  for(const mode of ["hasty-blocked","hasty-paid"] as const){
    const s=healthWindowFixture(mode);let observation:ImportHealthRow|undefined;
    const n=advanceHeadlessGameWithHealthResourceDiagnostics(s,row=>{if(row.seat==="player-1")observation=row;});
    assert.deepEqual(n,advanceHeadlessGame(s));
    const row=observation!,offer=s.players[1].spellShop!;
    if(mode==="hasty-blocked"){
      const terminal=row.healthWindows?.find(w=>w.stage==="terminal");assert.ok(terminal);
      assert.deepEqual(terminal.strictHastyIds,[offer.instanceId]);assert.equal(row.healthPayments?.length,0);
      assert.equal(row.purchases.some(p=>p.instanceId===offer.instanceId),false);
    }else{
      const receipt=row.healthPayments?.find(r=>r.kind==="spell"&&r.instanceId===offer.instanceId);assert.ok(receipt);
      assert.equal(receipt.definitionId,"tavern-spell-hasty-excavation");assert.equal(receipt.cost,3);
      assert.equal(receipt.historyAfter-receipt.historyBefore,3);assert.equal(receipt.healthAfter,receipt.healthBefore);
      const pain=receipt.targets.find(t=>t.definitionId===S15_PAIN_PROMOTER_ID)!;
      assert.deepEqual([pain.attackAfter-pain.attackBefore,pain.healthAfter-pain.healthBefore],[3,6]);
      assert.equal(row.purchases.some(p=>p.instanceId===offer.instanceId),true);
    }
  }
});

function squirkyFixture(copies=1):GameState{
  let s=Array.from({length:40},(_,i)=>createGame(0x157+i,undefined,FROSTLAMP_SEASON_ID,S15_V157_ROSTER_VERSION)).find(g=>g.pool[S15_SQUIRKY_ID]>0&&g.pool["BG35_801"]>0&&g.activeTribes.includes("dragon"))!;assert.ok(s);
  s.players[0].heroPowerId=null;s.players[0].trinketIds=[];s.lobbySystemsEnabled=false;s.systemEventId=null;
  s=engineerAdd(s,S15_SQUIRKY_ID,copies);
  s=engineerAdd(s,"BG35_801");
  s.round=10;s.players[0].gold=10;
  return s;
}
function squirkySource(s:GameState){return s.players[0].board.find(c=>c.definitionId===S15_SQUIRKY_ID)!;}
function firstHeldSpell(s:GameState,id:string){
  const c=s.players[0].hand.find(c=>c.kind==="tavernSpell"&&c.definitionId===id);
  assert.ok(c?.kind==="tavernSpell");return c;
}
function activateSquirky(s:GameState,targetInstanceId:string,sourceInstanceId=squirkySource(s).instanceId){
  return gameReducer(s,{type:"ACTIVATE_MINION",sourceInstanceId,targetInstanceId});
}
function squirkyCast(s:GameState,spellId:string,targetInstanceId?:string){
  return gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:spellId,...(targetInstanceId?{targetInstanceId}:{})});
}
test("v157 Squirky actual print, one new recruit ID, old v156 and fixed spell pools preserved",()=>{
  const d=getMinionDefinition(S15_SQUIRKY_ID);
  assert.deepEqual([d.cardId,d.goldenCardId,d.name,d.tier,d.attack,d.health,d.tribes,d.activate],
    ["BG37_862","BG37_862_G","滑滑",3,4,3,["murloc"],{kind:"improveHeldTavernSpell",cost:0}]);
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(157,undefined,season,S15_V156_ROSTER_VERSION),now=createGame(157,undefined,season,S15_V157_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[S15_SQUIRKY_ID]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)),[]);
    assert.deepEqual(now.spellPool,old.spellPool);assert.ok(restoreSave(now));assert.ok(restoreSave(old));
    old.pool[S15_SQUIRKY_ID]=1;assert.equal(normalizePersistedGameState(old),null);
  }
  assert.equal(squirkyCanImproveSpell(getTavernSpellDefinition("tavern-spell-pointy-arrow")),true);
  for(const id of ["tavern-spell-tavern-coin","tavern-spell-hasty-excavation","tavern-spell-friendly-bounty","s15-BG36_880"])
    assert.equal(squirkyCanImproveSpell(getTavernSpellDefinition(id)),false);
});
test("v157 Squirky normal and golden enhance only one real held card; actual stat cast, once per round and save",()=>{
  for(const copies of [1,3]){
    let s=squirkyFixture(copies);
    s=buyMissionSpell(s,"tavern-spell-pointy-arrow");s=buyMissionSpell(s,"tavern-spell-pointy-arrow");
    s=buyMissionSpell(s,"tavern-spell-tavern-coin");
    const p=s.players[0],source=squirkySource(s),b=p.hand.filter(c=>c.kind==="tavernSpell"&&c.definitionId==="tavern-spell-pointy-arrow");
    assert.equal(b.length,2);const [first,second]=b,coin=firstHeldSpell(s,"tavern-spell-tavern-coin"),stats=copies===3?6:3;
    const quote=getMinionActivationQuote(s,p.id,source.instanceId)!;
    assert.deepEqual(quote.targetInstanceIds,[first.instanceId,second.instanceId]);assert.ok(quote.usable&&quote.affordable);
    assert.equal(activateSquirky(s,coin.instanceId),s);assert.equal(activateSquirky(s,source.instanceId),s);
    assert.equal(activateSquirky(s,p.spellShop?.instanceId??"missing"),s);
    const gold=p.gold,castCount=p.tavernSpellsCastThisTurn,rng=s.rngState,spent=p.goldSpentThisTurn;
    s=activateSquirky(s,first.instanceId);
    assert.equal(s.players[0].gold,gold);assert.equal(s.players[0].goldSpentThisTurn,spent);assert.equal(s.rngState,rng);
    assert.equal(s.players[0].tavernSpellsCastThisTurn,castCount);
    assert.equal(firstHeldSpell(s,"tavern-spell-pointy-arrow").squirkyStatBonus,stats);
    assert.equal(s.players[0].hand.find(c=>c.instanceId===second.instanceId)?.kind,"tavernSpell");
    const unbuffed=s.players[0].hand.find(c=>c.instanceId===second.instanceId);
    assert.ok(unbuffed?.kind==="tavernSpell"&&unbuffed.squirkyStatBonus===undefined);
    assert.equal(activateSquirky(s,second.instanceId),s);s=restoreSave(s);assert.equal(activateSquirky(s,second.instanceId),s);
    const target=s.players[0].board.find(c=>c.definitionId==="BG35_801")!,attack=target.attack,health=target.health;
    s=squirkyCast(s,first.instanceId,target.instanceId);
    const updated=s.players[0].board.find(c=>c.instanceId===target.instanceId)!;
    assert.deepEqual([updated.attack-attack,updated.health-health],[4+stats,stats]);
    s=squirkyCast(s,second.instanceId,target.instanceId);
    const after=s.players[0].board.find(c=>c.instanceId===target.instanceId)!;
    assert.deepEqual([after.attack-updated.attack,after.health-updated.health],[4,0]);
    assert.equal(s.players[0].tavernSpellAttackBonus,0);assert.equal(s.players[0].tavernSpellHealthBonus,0);
  }
});
test("v157 physical independent Squirkies stack and hand bonus is carried by actual Bloodfin spell copy",()=>{
  let s=squirkyFixture();
  s=engineerAdd(s,S15_SQUIRKY_ID);s=engineerAdd(s,S15_BLOODFIN_SCHOLAR_ID);
  s=buyMissionSpell(s,"tavern-spell-pointy-arrow");const spell=firstHeldSpell(s,"tavern-spell-pointy-arrow"),sources=s.players[0].board.filter(c=>c.definitionId===S15_SQUIRKY_ID);
  for(const source of sources)s=activateSquirky(s,spell.instanceId,source.instanceId);
  assert.equal(firstHeldSpell(s,"tavern-spell-pointy-arrow").squirkyStatBonus,6);
  const scholar=s.players[0].board.find(c=>c.definitionId===S15_BLOODFIN_SCHOLAR_ID)!;
  const foe=s.players[0].board.find(c=>c.definitionId==="BG35_801")!;
  s.players[1].board=[foe];s.players[0].board=s.players[0].board.filter(c=>c!==foe);
  prepareTravelFight(s,1,1);s.round=10;
  const after=gameReducer(s,{type:"END_TURN"}),updated=after.players[0].board.find(c=>c.instanceId===scholar.instanceId)!;
  assert.deepEqual([updated.attack-scholar.attack,updated.health-scholar.health],[10,6]);
  assert.equal(firstHeldSpell(after,"tavern-spell-pointy-arrow").squirkyStatBonus,6);
  assert.ok(restoreSave(after));
});
test("v157 Squirky warband pulses, recurring spell, shop permanent bonus, delayed choice settle with additive stats",()=>{
  let s=squirkyFixture();
  s=buyMissionSpell(s,"tavern-spell-azerite-empowerment");let spell=firstHeldSpell(s,"tavern-spell-azerite-empowerment");
  s=activateSquirky(s,spell.instanceId);
  const before=s.players[0].board.map(c=>[c.attack,c.health]);
  s=squirkyCast(s,spell.instanceId);
  assert.deepEqual(s.players[0].board.map((c,i)=>[c.attack-before[i][0],c.health-before[i][1]]),[[10,10],[10,10]]);
  s.round++;s=buyMissionSpell(s,S15_ECHOING_ROAR_ID);spell=firstHeldSpell(s,S15_ECHOING_ROAR_ID);
  s=activateSquirky(s,spell.instanceId);
  const source=squirkySource(s);
  s=squirkyCast(s,spell.instanceId,source.instanceId);
  assert.deepEqual(recurringGrowthStats(squirkySource(s)),{attack:6,health:6});
  s.round++;s=buyMissionSpell(s,"tavern-spell-staff-of-enrichment");spell=firstHeldSpell(s,"tavern-spell-staff-of-enrichment");
  s=activateSquirky(s,spell.instanceId);
  const oldShop=[s.players[0].tavernMinionAttackBonus,s.players[0].tavernMinionHealthBonus];
  s=squirkyCast(s,spell.instanceId);
  assert.deepEqual([s.players[0].tavernMinionAttackBonus-oldShop[0],s.players[0].tavernMinionHealthBonus-oldShop[1]],[5,5]);
  s.round++;s=buyMissionSpell(s,"tavern-spell-time-management");spell=firstHeldSpell(s,"tavern-spell-time-management");
  s=activateSquirky(s,spell.instanceId);s=squirkyCast(s,spell.instanceId);
  assert.equal(s.pendingInteraction?.kind,"tavernSpellChoice");
  assert.equal(s.pendingInteraction.squirkyStatBonus,3);
  s=restoreSave(s);const pending=s.pendingInteraction!;assert.equal(pending.kind,"tavernSpellChoice");
  const delayed=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:pending.interactionId,optionInstanceId:"timeManagementNextTurn"});
  assert.deepEqual([delayed.players[0].nextTurnBoardAttackBonus,delayed.players[0].nextTurnBoardHealthBonus,delayed.players[0].nextTurnBoardBuffPulses],[10,10,2]);
  const now=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:pending.interactionId,optionInstanceId:"timeManagementNow"});
  assert.deepEqual(now.players[0].board.map((c,i)=>[c.attack-s.players[0].board[i].attack,c.health-s.players[0].board[i].health]),[[5,5],[5,5]]);
});
test("v157 typed hand activation is authorized to the real physical spell in opaque AI training, not shop/opponent ids",()=>{
  let s=squirkyFixture();s=buyMissionSpell(s,"tavern-spell-pointy-arrow");s=buyMissionSpell(s,"tavern-spell-tavern-coin");
  for(const p of s.players)p.isHuman=false;
  const env=AiTrainingEnvironment.fromHeadlessState(s,0),a=env.legalActions().filter(x=>x.type==="ACTIVATE_MINION");
  assert.equal(a.length,1);assert.deepEqual(a[0].source,{zone:"board",index:0});
  assert.deepEqual(a[0].target,{zone:"hand",index:0});
  assert.doesNotMatch(JSON.stringify(a[0]),/sourceInstanceId|player-|rngState|spellPool/);
  const result=env.step(a[0].token);assert.ok(result.accepted);
  assert.equal(firstHeldSpell(env.snapshotForBenchmark(),"tavern-spell-pointy-arrow").squirkyStatBonus,3);
  assert.ok(!result.legalActions.some(x=>x.type==="ACTIVATE_MINION"));
});
test("v157 Squirky actual native AI activates before paying out a held stat spell",()=>{
  let s=squirkyFixture();s=buyMissionSpell(s,"tavern-spell-pointy-arrow");
  const h=s.players[0],ai=s.players[1],source=squirkySource(s),foe=h.board.find(c=>c.definitionId==="BG35_801")!;
  ai.board=[source];h.board=[foe];prepareTravelFight(s,1,1);ai.hand=h.hand;h.hand=[];
  ai.gold=0;ai.tavernTier=6;ai.heroPowerId=null;ai.trinketIds=[];ai.shop=[];ai.spellShop=null;ai.additionalSpellShop=[];
  h.gold=0;h.freeRefreshes=0;
  s.round=10;for(const p of s.players)p.isHuman=false;
  const rows:ImportHealthRow[]=[];
  const result=advanceHeadlessGameWithRecruitFlowDiagnostics(s,r=>rows.push(r));
  assert.deepEqual(result,advanceHeadlessGame(s));
  const row=rows.find(r=>r.seat===ai.id)!;
  assert.equal(row.activations?.filter(a=>a.sourceId===source.instanceId).length,1);
  assert.equal(row.activations?.find(a=>a.sourceId===source.instanceId)?.targetDefinitionId,"tavern-spell-pointy-arrow");
  const grown=row.afterActions.board.find(c=>c.instanceId===source.instanceId)!;
  assert.equal(grown.stats,row.before.board.find(c=>c.instanceId===source.instanceId)!.stats+10);
});

test("v157 Squirky rejects forged enhancement fields in old versions, non-stat cards, shop, and invalid amounts",()=>{
  let s=squirkyFixture();s=buyMissionSpell(s,"tavern-spell-pointy-arrow");s=buyMissionSpell(s,"tavern-spell-tavern-coin");
  const arrow=firstHeldSpell(s,"tavern-spell-pointy-arrow"),coin=firstHeldSpell(s,"tavern-spell-tavern-coin");
  s=activateSquirky(s,arrow.instanceId);
  for(const bad of [-3,0,2,1.5,Number.MAX_SAFE_INTEGER]){
    const state=structuredClone(s);
    firstHeldSpell(state,"tavern-spell-pointy-arrow").squirkyStatBonus=bad;
    assert.equal(normalizePersistedGameState(state),null);
  }
  const badCoin=structuredClone(s);firstHeldSpell(badCoin,coin.definitionId).squirkyStatBonus=3;
  assert.equal(normalizePersistedGameState(badCoin),null);
  const shop=structuredClone(s);
  const moved=firstHeldSpell(shop,"tavern-spell-pointy-arrow");
  shop.players[0].hand=shop.players[0].hand.filter(c=>c.instanceId!==moved.instanceId);
  shop.players[0].spellShop=moved;assert.equal(normalizePersistedGameState(shop),null);
  const old=createGame(0x157,undefined,FROSTLAMP_SEASON_ID,S15_V156_ROSTER_VERSION);
  const oldSpell=structuredClone(moved);old.players[0].hand.push(oldSpell);
  assert.equal(normalizePersistedGameState(old),null);
});
test("v157 Squirky direct temporary bonuses, fixed setting, and multipulse target bonus never leaks to another cast",()=>{
  let s=squirkyFixture();
  s=buyMissionSpell(s,"tavern-spell-fleeting-vigor");let spell=firstHeldSpell(s,"tavern-spell-fleeting-vigor");
  s=activateSquirky(s,spell.instanceId);s=squirkyCast(s,spell.instanceId);
  assert.deepEqual([s.players[0].nextCombatAttackBonus,s.players[0].nextCombatHealthBonus],[5,4]);
  s.round++;s=buyMissionSpell(s,S15_PERFECT_VISION_ID);spell=firstHeldSpell(s,S15_PERFECT_VISION_ID);
  s=activateSquirky(s,spell.instanceId);s=squirkyCast(s,spell.instanceId,squirkySource(s).instanceId);
  assert.deepEqual([squirkySource(s).attack,squirkySource(s).health],[23,23]);
  s.round++;s=buyMissionSpell(s,"s15-BG32_337");spell=firstHeldSpell(s,"s15-BG32_337");
  s=activateSquirky(s,spell.instanceId);
  const source=squirkySource(s),before=[source.attack,source.health];
  const keywords=new Set(s.players[0].board.flatMap(c=>[...(c.taunt?["taunt"]:[]),...(c.divineShield?["divineShield"]:[]),...(c.reborn?["reborn"]:[]),...(c.resilient?["resilient"]:[]),...(c.venomous?["venomous"]:[]),...(c.windfury?["windfury"]:[])]));
  s=squirkyCast(s,spell.instanceId,source.instanceId);
  assert.deepEqual([squirkySource(s).attack-before[0],squirkySource(s).health-before[1]],[4*(1+keywords.size),4*(1+keywords.size)]);
  assert.equal(s.players[0].tavernSpellAttackBonus,0);
});

test("v157 Squirky uses actual reserved leftmost Bloodfin spell, not a larger one-off hand buff",()=>{
  let s=squirkyFixture();s=engineerAdd(s,S15_BLOODFIN_SCHOLAR_ID);
  s=buyMissionSpell(s,"tavern-spell-pointy-arrow");s=buyMissionSpell(s,"tavern-spell-azerite-empowerment");
  const h=s.players[0],ai=s.players[1],source=squirkySource(s),scholar=h.board.find(c=>c.definitionId===S15_BLOODFIN_SCHOLAR_ID)!,foe=h.board.find(c=>c.definitionId==="BG35_801")!;
  const arrow=firstHeldSpell(s,"tavern-spell-pointy-arrow").instanceId;
  ai.board=[source,scholar];h.board=[foe];prepareTravelFight(s,1,1);ai.hand=h.hand;h.hand=[];
  ai.gold=0;ai.tavernTier=6;ai.heroPowerId=null;ai.trinketIds=[];ai.shop=[];ai.spellShop=null;ai.additionalSpellShop=[];
  h.gold=0;h.freeRefreshes=0;s.round=10;for(const p of s.players)p.isHuman=false;
  const rows:ImportHealthRow[]=[];
  const n=advanceHeadlessGameWithRecruitFlowDiagnostics(s,r=>rows.push(r));
  assert.deepEqual(n,advanceHeadlessGame(s));
  const row=rows.find(r=>r.seat===ai.id)!;
  assert.equal(row.activations?.find(a=>a.sourceId===source.instanceId)?.targetId,arrow);
  const copy=row.squirkyCasts?.find(c=>c.kind==="copy");assert.ok(copy);
  assert.deepEqual([copy.physicalHeldId,copy.bonus],[arrow,3]);
  assert.ok(n.players[1].hand.some(c=>c.instanceId===arrow&&c.kind==="tavernSpell"&&c.squirkyStatBonus===3));
});

function banditFixture(copies=1):GameState{
  let s=createGame(3,undefined,FROSTLAMP_SEASON_ID,S15_V158_ROSTER_VERSION);
  assert.ok(s.pool[S15_MANGLED_BANDIT_ID]>0&&s.activeTribes.includes("quilboar"));
  s.players[0].heroPowerId=null;s.players[0].trinketIds=[];s.lobbySystemsEnabled=false;s.systemEventId=null;
  s=engineerAdd(s,S15_MANGLED_BANDIT_ID,copies);
  s.round=10;s.players[0].gold=10;return s;
}
function banditSource(s:GameState){return s.players[0].board.find(c=>c.definitionId===S15_MANGLED_BANDIT_ID)!;}
function activateBandit(s:GameState,id?:string,sourceId=banditSource(s).instanceId){
  return gameReducer(s,{type:"ACTIVATE_MINION",sourceInstanceId:sourceId,targetInstanceId:id});
}
test("v158 Mangled Bandit fixed print, new active Quilboar pool only, legacy v157 save isolation",()=>{
  const d=getMinionDefinition(S15_MANGLED_BANDIT_ID);
  assert.deepEqual([d.cardId,d.goldenCardId,d.name,d.tier,d.attack,d.health,d.tribes,d.activate],
    ["BG28_582","BG28_582_G","重伤的强盗",3,3,3,["quilboar"],{kind:"discardHeldCardForBloodGems",cost:0}]);
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(3,undefined,season,S15_V157_ROSTER_VERSION),now=createGame(3,undefined,season,S15_V158_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[S15_MANGLED_BANDIT_ID]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)),[]);
    assert.ok(now.pool[S15_MANGLED_BANDIT_ID]>0&&restoreSave(now)&&restoreSave(old));
    assert.deepEqual(now.spellPool,old.spellPool);old.pool[S15_MANGLED_BANDIT_ID]=1;assert.equal(normalizePersistedGameState(old),null);
  }
  const off=Array.from({length:30},(_,i)=>createGame(i+1,undefined,FROSTLAMP_SEASON_ID,S15_V158_ROSTER_VERSION)).find(s=>!s.activeTribes.includes("quilboar"))!;
  assert.equal(off.pool[S15_MANGLED_BANDIT_ID],0);
});
test("v158 ordinary and golden Bandit discard one selected physical card, native no cast or gold cost, save",()=>{
  for(const copies of [1,3]){
    let s=banditFixture(copies);s=buyMissionSpell(s,"tavern-spell-pointy-arrow");s=buyMissionSpell(s,"tavern-spell-pointy-arrow");
    const p=s.players[0],source=banditSource(s),[first,second]=p.hand.filter(c=>c.kind==="tavernSpell");
    assert.equal(source.golden,copies===3);
    assert.deepEqual(getMinionActivationQuote(s,p.id,source.instanceId)?.targetInstanceIds,[first.instanceId,second.instanceId]);
    assert.equal(activateBandit(s,source.instanceId),s);assert.equal(activateBandit(s),s);assert.equal(activateBandit(s,"invalid"),s);
    const gold=p.gold,spent=p.goldSpentThisTurn,count=p.tavernSpellsCastThisTurn,rng=s.rngState,pool=structuredClone(s.spellPool);
    s=activateBandit(s,first.instanceId);
    const after=s.players[0];assert.equal(after.gold,gold);assert.equal(after.goldSpentThisTurn,spent);
    assert.equal(after.tavernSpellsCastThisTurn,count);assert.equal(s.rngState,rng);
    assert.deepEqual(s.spellPool,pool);assert.ok(after.hand.some(c=>c.instanceId===second.instanceId));assert.ok(!after.hand.some(c=>c.instanceId===first.instanceId));
    assert.equal(after.hand.filter(c=>c.kind==="bloodGem").length,copies===3?6:3);
    assert.equal(activateBandit(s,second.instanceId),s);
    s=restoreSave(s);assert.equal(activateBandit(s,second.instanceId),s);
    s.round++;assert.ok(getMinionActivationQuote(s,s.players[0].id,source.instanceId)?.usable);
  }
});
test("v158 discarding a purchased minion releases only actual ownership, no sale/battlecry/board change",()=>{
  let s=banditFixture();s=buyCopies(s,"BG20_100");
  const p=s.players[0],target=p.hand.find(c=>c.kind==="minion"&&c.definitionId==="BG20_100")!;
  assert.ok(target.kind==="minion"&&target.poolCopies===1);
  const pool=s.pool.BG20_100,board=structuredClone(p.board),gold=p.gold;
  s=activateBandit(s,target.instanceId);
  assert.equal(s.pool.BG20_100,pool+1);assert.equal(s.players[0].gold,gold);
  assert.equal(s.players[0].hand.filter(c=>c.kind==="bloodGem").length,3);
  const clean=structuredClone(s.players[0].board);delete clean[0].effectCounters?.s15ActivationUsedRound;
  delete board[0].effectCounters?.s15ActivationUsedRound;
  assert.deepEqual(clean,board);
  assert.ok(restoreSave(s));
});
test("v158 full hand frees only one slot, empty hand blocks, physical source independence and opaque training",()=>{
  let s=banditFixture();assert.equal(getMinionActivationQuote(s,s.players[0].id,banditSource(s).instanceId)?.usable,false);
  s=engineerAdd(s,S15_MANGLED_BANDIT_ID);
  for(let i=0;i<10;i++)s=buyMissionSpell(s,"tavern-spell-tavern-coin");
  const p=s.players[0],first=p.hand[0],sources=p.board.filter(c=>c.definitionId===S15_MANGLED_BANDIT_ID);
  assert.equal(p.hand.length,10);
  s=activateBandit(s,first.instanceId,sources[0].instanceId);
  assert.equal(s.players[0].hand.length,10);assert.equal(s.players[0].hand.filter(c=>c.kind==="bloodGem").length,1);
  assert.equal(getMinionActivationQuote(s,s.players[0].id,sources[0].instanceId)?.usable,false);
  assert.equal(getMinionActivationQuote(s,s.players[0].id,sources[1].instanceId)?.usable,true);
  for(const p of s.players)p.isHuman=false;
  const env=AiTrainingEnvironment.fromHeadlessState(s,0),actions=env.legalActions().filter(x=>x.type==="ACTIVATE_MINION");
  assert.equal(actions.length,10);assert.deepEqual(actions[0].source,{zone:"board",index:1});
  assert.ok(actions.every(a=>a.target?.zone==="hand"));assert.doesNotMatch(JSON.stringify(actions),/sourceInstanceId|player-|rngState|spellPool/);
  const result=env.step(actions[0].token);assert.ok(result.accepted);assert.ok(!result.legalActions.some(a=>a.type==="ACTIVATE_MINION"));
});
test("v158 actual native AI exchanges an ordinary held gem before casting, no paid/valuable-card discard",()=>{
  let s=banditFixture();s=engineerAdd(s,"BG20_100");
  const h=s.players[0],ai=s.players[1],source=banditSource(s),foe=h.board.find(c=>c.definitionId==="BG20_100")!;
  ai.board=[source];h.board=[foe];prepareTravelFight(s,1,1);ai.hand=h.hand;h.hand=[];
  ai.gold=0;ai.tavernTier=6;ai.heroPowerId=null;ai.trinketIds=[];ai.shop=[];ai.spellShop=null;ai.additionalSpellShop=[];
  h.gold=0;h.freeRefreshes=0;ai.bloodGemAttack=1;ai.bloodGemHealth=1;
  s.round=10;for(const p of s.players)p.isHuman=false;
  const rows:ImportHealthRow[]=[];const result=advanceHeadlessGameWithRecruitFlowDiagnostics(s,r=>rows.push(r));
  assert.deepEqual(result,advanceHeadlessGame(s));
  const row=rows.find(r=>r.seat===ai.id)!,a=row.activations?.find(a=>a.sourceId===source.instanceId);
  assert.ok(a);assert.equal(a.targetDefinitionId,"blood-gem");assert.equal(a.goldCost,0);
  assert.deepEqual(a.handAddedDefinitionIds,["blood-gem","blood-gem","blood-gem"]);
  assert.equal(row.afterActions.board.find(c=>c.instanceId===source.instanceId)!.stats,row.before.board.find(c=>c.instanceId===source.instanceId)!.stats+8);
});
test("v158 Bandit golden hand minion returns three actual pool copies; separate reward stays intact",()=>{
  let s=banditFixture();s=buyCopies(s,"BG20_100",3);
  const p=s.players[0],golden=p.hand.find(c=>c.kind==="minion"&&c.definitionId==="BG20_100")!;
  assert.ok(golden.kind==="minion"&&golden.golden&&golden.poolCopies===3);
  const pool=s.pool.BG20_100,other=p.hand.filter(c=>c.instanceId!==golden.instanceId).map(c=>c.instanceId);
  s=activateBandit(s,golden.instanceId);
  assert.equal(s.pool.BG20_100,pool+3);
  assert.ok(other.every(id=>s.players[0].hand.some(c=>c.instanceId===id)));
  assert.equal(s.players[0].hand.filter(c=>c.kind==="bloodGem").length,3);
  assert.ok(restoreSave(s));
});
test("v158 Bandit cannot inject a new card or its activation marker into old v157 games",()=>{
  let s=banditFixture();s=buyMissionSpell(s,"tavern-spell-pointy-arrow");s=activateBandit(s,s.players[0].hand[0].instanceId);
  const source=banditSource(s);assert.equal(source.effectCounters?.s15ActivationUsedRound,10);
  const old=createGame(3,undefined,FROSTLAMP_SEASON_ID,S15_V157_ROSTER_VERSION);
  old.players[0].board=[structuredClone(source)];
  assert.equal(getMinionActivationQuote(old,old.players[0].id,source.instanceId),null);
  assert.equal(normalizePersistedGameState(old),null);
  const foreign=structuredClone(s);foreign.players[0].board[0].definitionId="BG20_100";
  assert.equal(normalizePersistedGameState(foreign),null);
});
test("v158 Bandit does not consume a spell or ordinary hand reward as a cast; target is exact physical hand identity",()=>{
  let s=banditFixture();s=engineerAdd(s,"BG23_004");s=playMinion(buyCopies(s,"BG29_611",3),"BG29_611");
  const p=s.players[0],spell=p.hand.find(c=>c.kind==="spellcraft")!,reward=p.hand.find(c=>c.kind==="tripleReward")!;
  assert.ok(spell&&reward);
  const before=p.playerSpellsCast;
  s=activateBandit(s,spell.instanceId);assert.ok(!s.players[0].hand.some(c=>c.instanceId===spell.instanceId));
  assert.ok(s.players[0].hand.some(c=>c.instanceId===reward.instanceId));assert.equal(s.players[0].playerSpellsCast,before);
  s.round++;s=activateBandit(s,reward.instanceId);
  assert.equal(s.players[0].hand.filter(c=>c.kind==="bloodGem").length,6);
  assert.equal(s.players[0].playerSpellsCast,before);
  assert.ok(restoreSave(s));
});

function coinFixture(copies=1):GameState{
  let s=createGame(3,undefined,FROSTLAMP_SEASON_ID,S15_V159_ROSTER_VERSION);
  s.players[0].heroPowerId=null;s.players[0].trinketIds=[];s.lobbySystemsEnabled=false;s.systemEventId=null;
  s=engineerAdd(s,S15_MANGLED_BANDIT_ID,copies);
  s.round=10;return s;
}
test("v159 Corrupted Coin alone enters current tier-five Tavern spell pool; legacy and current saves isolated",()=>{
  const def=getTavernSpellDefinition(S15_CORRUPTED_COIN_ID);
  assert.deepEqual([def.cardId,def.name,def.tier,def.cost,def.effect,def.target],["BG36_303","腐蚀的铸币",5,2,"gainTwoGold","none"]);
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const a=createGame(3,undefined,season,S15_V158_ROSTER_VERSION),b=createGame(3,undefined,season,S15_V159_ROSTER_VERSION);
    assert.deepEqual(a.pool,b.pool);
    assert.deepEqual(Object.keys(b.spellPool).filter(k=>!Object.hasOwn(a.spellPool,k)),[S15_CORRUPTED_COIN_ID]);
    assert.ok(b.spellPool[S15_CORRUPTED_COIN_ID]>0);assert.ok(restoreSave(a)&&restoreSave(b));
    a.spellPool[S15_CORRUPTED_COIN_ID]=1;assert.equal(normalizePersistedGameState(a),null);
    delete b.spellPool[S15_CORRUPTED_COIN_ID];assert.equal(normalizePersistedGameState(b),null);
  }
});
test("v159 coin cast grants only two current Gold; genuine purchase and cast are mutually exclusive with discard",()=>{
  let s=coinFixture();s=buyMissionSpell(s,S15_CORRUPTED_COIN_ID);
  const p=s.players[0],c=p.hand.find(c=>c.definitionId===S15_CORRUPTED_COIN_ID)!;
  assert.ok(c);assert.equal(p.gold,7);
  const max=p.maxGold,casts=p.tavernSpellsCastThisTurn;
  s=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:c.instanceId});
  assert.equal(s.players[0].gold,9);assert.equal(s.players[0].maxGold,max);
  assert.equal(s.players[0].tavernSpellsCastThisTurn,casts+1);
  assert.equal(activateBandit(s,c.instanceId),s);assert.ok(restoreSave(s));
});
test("v159 exact discarded Coin grants +2 max Gold once with ordinary or Golden Bandit, never +2 current Gold or cast",()=>{
  for(const copies of [1,3]){
    let s=coinFixture(copies);s=buyMissionSpell(s,S15_CORRUPTED_COIN_ID);s=buyMissionSpell(s,S15_CORRUPTED_COIN_ID);
    const p=s.players[0],[first,second]=p.hand.filter(c=>c.definitionId===S15_CORRUPTED_COIN_ID);
    const stock=structuredClone(s.spellPool),gold=p.gold,max=p.maxGold,casts=p.tavernSpellsCastThisTurn;
    s=activateBandit(s,second.instanceId);const after=s.players[0];
    assert.equal(after.maxGold,max+2);assert.equal(after.gold,gold);assert.equal(after.tavernSpellsCastThisTurn,casts);
    assert.deepEqual(s.spellPool,stock);assert.ok(after.hand.some(c=>c.instanceId===first.instanceId));
    assert.ok(!after.hand.some(c=>c.instanceId===second.instanceId));
    assert.equal(after.hand.filter(c=>c.kind==="bloodGem").length,copies===3?6:3);
    assert.equal(activateBandit(s,first.instanceId),s);s=restoreSave(s);
    assert.equal(s.players[0].maxGold,max+2);assert.equal(recruitGoldCapacity(s,s.players[0]),max+2);
    s=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:first.instanceId});
    assert.equal(s.players[0].gold,gold+2);assert.equal(s.players[0].maxGold,max+2);
  }
});
test("v159 new Coin cannot be injected in a v158 physical hand or offered in the old pool",()=>{
  let s=coinFixture();s=buyMissionSpell(s,S15_CORRUPTED_COIN_ID);
  const coin=s.players[0].hand.find(c=>c.definitionId===S15_CORRUPTED_COIN_ID)!;
  const old=createGame(3,undefined,FROSTLAMP_SEASON_ID,S15_V158_ROSTER_VERSION);
  old.players[0].hand.push(coin);assert.equal(normalizePersistedGameState(old),null);
});

test("v159 real Coin cast observer distinguishes legal and spent Bandits, exact identity and native state parity",()=>{
  for(const copies of [1,3])for(const spent of [false,true]){
    let s=coinFixture(copies);s=buyMissionSpell(s,S15_CORRUPTED_COIN_ID);
    const gemIds=new Set<string>();
    if(spent){
      s=buyMissionSpell(s,"tavern-spell-pointy-arrow");
      const arrow=s.players[0].hand.find(c=>c.definitionId==="tavern-spell-pointy-arrow")!;
      const prior=new Set(s.players[0].hand.map(c=>c.instanceId));
      s=activateBandit(s,arrow.instanceId);
      for(const c of s.players[0].hand)if(c.kind==="bloodGem"&&!prior.has(c.instanceId))gemIds.add(c.instanceId);
    }
    s=engineerAdd(s,"BG20_100");const h=s.players[0],ai=s.players[1],source=banditSource(s);
    const coin=h.hand.find(c=>c.definitionId===S15_CORRUPTED_COIN_ID)!;
    ai.board=[source];h.board=[h.board.find(c=>c.definitionId==="BG20_100")!];
    prepareTravelFight(s,1,1);ai.hand=h.hand.filter(c=>c.instanceId===coin.instanceId||gemIds.has(c.instanceId));h.hand=[];
    ai.gold=0;ai.tavernTier=6;ai.heroPowerId=null;ai.trinketIds=[];ai.shop=[];ai.spellShop=null;ai.additionalSpellShop=[];
    h.gold=0;h.freeRefreshes=0;s.round=10;for(const p of s.players)p.isHuman=false;
    const rows:AiCoinDiscardSeatRound[]=[];
    const native=advanceHeadlessGameWithCoinDiscardDiagnostics(s,row=>rows.push(row));
    assert.deepEqual(native,advanceHeadlessGame(s));
    const row=rows.find(r=>r.seat===ai.id)!;
    assert.ok(row.initialBanditIds.includes(source.instanceId));
    const receipt=row.casts.find(c=>c.coinId===coin.instanceId)!;assert.ok(receipt);
    const opt=receipt.sources.find(c=>c.id===source.instanceId)!;assert.ok(opt);
    assert.deepEqual([opt.golden,opt.usedThisTurn,opt.usable,opt.affordable,opt.legalCoin],[copies===3,spent,!spent,true,true]);
    assert.equal(opt.gemCapacity,copies===3?(spent?4:6):3);
    assert.equal(receipt.ordinaryGemCount,spent?(copies===3?6:3):0);
    assert.equal(receipt.goldAfter-receipt.goldBefore,2);
    assert.equal(receipt.maxGoldAfter,receipt.maxGoldBefore);
    assert.equal(receipt.castsAfter-receipt.castsBefore,1);
  }
});


test("v160 removes six confirmed ordinary-pool retirees in every local season, preserving v159 and spell stock",()=>{
  for(const season of [undefined,FROSTLAMP_SEASON_ID,FROSTLAMP_V1_SEASON_ID]){
    const prior=createGame(0x16001,undefined,season,S15_V159_ROSTER_VERSION);
    const current=createGame(0x16001,undefined,season,S15_V160_ROSTER_VERSION);
    assert.deepEqual(Object.keys(prior.pool).filter(k=>!Object.hasOwn(current.pool,k)).sort(),[...S15_V160_RETIRED_MINION_IDS].sort());
    assert.deepEqual(Object.keys(current.pool).filter(k=>!Object.hasOwn(prior.pool,k)),[]);
    assert.deepEqual(prior.spellPool,current.spellPool);
    for(const id of S15_V160_RETIRED_MINION_IDS){
      assert.ok(getMinionDefinition(id));
      const forged=structuredClone(current);forged.pool[id]=0;
      assert.equal(normalizePersistedGameState(forged),null);
    }
    restoreSave(prior);restoreSave(current);
  }
});
test("v160 excludes retired minions from recruit and refuses forged ownership; ordinary and golden v159 saves remain playable",()=>{
  for(const id of S15_V160_RETIRED_MINION_IDS){
    for(const copies of [1,3]){
      let old=Array.from({length:32},(_,i)=>createGame(0x16000+i*65537,undefined,FROSTLAMP_SEASON_ID,S15_V159_ROSTER_VERSION)).find(s=>s.pool[id]>0);
      assert.ok(old);
      old.players[0].heroPowerId=null;old.players[0].trinketIds=[];old.lobbySystemsEnabled=false;old.systemEventId=null;
      old=engineerAdd(old,id,copies);
      const owned=[...old.players[0].board,...old.players[0].hand].filter(c=>c.kind==="minion"&&c.definitionId===id);
      assert.equal(owned.length,1);
      assert.equal(owned[0].kind==="minion"&&owned[0].golden,copies===3);
      restoreSave(old);
      const forged=structuredClone(old);forged.contentVersion=S15_V160_ROSTER_VERSION;
      for(const retired of S15_V160_RETIRED_MINION_IDS)delete forged.pool[retired];
      assert.equal(normalizePersistedGameState(forged),null);
    }
    const now=createGame(0x16002,undefined,FROSTLAMP_SEASON_ID,S15_V160_ROSTER_VERSION);
    const p=now.players[0];p.gold=20;p.tavernTier=6;
    const refreshed=gameReducer(now,{type:"REFRESH_SHOP"});
    assert.ok(refreshed.players[0].shop.length>0&&!refreshed.players[0].shop.some(c=>S15_V160_RETIRED_MINION_IDS.some(retired=>retired===c.definitionId)));
    restoreSave(refreshed);
  }
});

test("end activation diagnostic is opt-in, physical, detached and exactly parity preserving",()=>{
  for(const gold of [0,2]){
    const s=sovereignFixture();
    const sourceId=sovereign(s).instanceId;
    s.players[0].gold=gold;
    s.players[0].shop=[];s.players[0].spellShop=null;s.players[0].additionalSpellShop=[];
    bankerAllBots(s);
    const rows:ImportHealthRow[]=[];
    const without:ImportHealthRow[]=[];
    const plain=advanceHeadlessGame(s);
    const observed=advanceHeadlessGameWithRecruitFlowDiagnostics(s,r=>rows.push(r),false,false,undefined,undefined,undefined,undefined,undefined,false,undefined,false,undefined,undefined,false,false,true);
    const defaultObserved=advanceHeadlessGameWithRecruitFlowDiagnostics(s,r=>without.push(r));
    assert.deepEqual(observed,plain);assert.deepEqual(defaultObserved,plain);
    assert.ok(without.every(r=>r.endActivationWindows===undefined));
    const row=rows.find(r=>r.seat==="player-1")!;
    const quote=row.endActivationWindows?.find(w=>w.sourceId===sourceId);
    assert.ok(quote);assert.equal(quote.definitionId,S15_SCALED_SOVEREIGN_ID);
    assert.equal(quote.ability,"castDragonstorm");assert.equal(quote.cost,2);
    assert.equal(quote.targetIds,null);assert.equal(quote.affordable,row.afterActions.gold>=2);
    if(gold===0){assert.equal(quote.usable,true);assert.equal(quote.affordable,false);assert.equal(quote.nativePlan,null);}
    const saved=JSON.stringify(observed);
    quote.sourceId="detached";
    assert.equal(JSON.stringify(observed),saved);
  }
});

test("Skulker settlement diagnostic confines a rejected sacrifice to its detached clone",()=>{
  let s=skulkerFixture();
  s=engineerAdd(s,GARGOYLE141);s=engineerAdd(s,S15_THUNDERING_ABOMINATION_ID);
  const source=skulker(s).instanceId,target=host136(s,GARGOYLE141).instanceId,engine=abomination(s).instanceId;
  const spell=s.players[0].hand.find(c=>c.definitionId===RITUAL141)!;
  s=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:spell.instanceId,targetInstanceId:target});
  const p=s.players[0];p.gold=0;p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.hand=[];p.freeRefreshes=0;
  const expensive=p.board.find(c=>c.instanceId===target)!;expensive.attack=100;expensive.health=100;
  s=bankerAllBots(s);
  const seen:ImportHealthRow[]=[],defaults:ImportHealthRow[]=[];
  const observed=advanceHeadlessGameWithRecruitFlowDiagnostics(s,r=>seen.push(r),false,false,undefined,undefined,undefined,undefined,undefined,false,undefined,false,undefined,undefined,false,false,false,true);
  assert.deepEqual(observed,advanceHeadlessGame(s));
  assert.deepEqual(advanceHeadlessGameWithRecruitFlowDiagnostics(s,r=>defaults.push(r)),observed);
  assert.ok(defaults.every(r=>r.skulkerSettlementWindows===undefined));
  const row=seen.find(r=>r.seat==="player-1")!;
  const window=row.skulkerSettlementWindows?.find(w=>w.sourceId===source&&w.targetId===target);
  assert.ok(window?.settlement);assert.equal(window.nativeValue,0);assert.equal(window.settlement.goldDelta,2);
  assert.equal(window.settlement.rngUnchanged,true);assert.equal(window.settlement.sourceRetained,true);
  assert.ok(window.settlement.attackDelta<0);assert.ok(window.settlement.healthDelta<0);
  assert.ok(row.afterActions.board.some(c=>c.instanceId===target));assert.ok(observed.players[1].board.some(c=>c.instanceId===target));
  const protectedWindow=row.skulkerSettlementWindows?.find(w=>w.sourceId===source&&w.targetId===engine);
  assert.equal(protectedWindow?.protectedReason,"engine-or-pair");assert.equal(protectedWindow?.settlement,null);
  const serialized=JSON.stringify(observed);window.settlement.newBodyIds.push("detached");assert.equal(JSON.stringify(observed),serialized);
});

test("Skulker bundle diagnostic buys and plays the same newly affordable physical offer only in its clone",()=>{
  let s=skulkerFixture(3);
  const available=createGame(s.seed,undefined,FROSTLAMP_SEASON_ID,S15_V142_ROSTER_VERSION);
  const filler=Object.entries(available.pool).filter(([id,n])=>{
    const d=getMinionDefinition(id);
    return n>0&&d.collectible&&!d.tribes?.includes("undead")&&!d.activate&&!d.mission&&!d.battlecry&&!d.interactiveBattlecry&&!d.endOfTurn&&!d.deathrattle&&
      !d.afterFriendlyDied&&!d.afterFriendlySummoned&&!d.afterFriendlyPlayed&&!d.afterCardPurchased&&!d.afterCardPlayed&&!d.afterGoldSpent&&!d.afterCardAddedToHand;
  }).slice(0,6).map(([id])=>id);
  assert.equal(filler.length,6);
  s=engineerAdd(s,GARGOYLE141);
  for(const id of filler.slice(0,5))s=engineerAdd(s,id);
  const source=skulker(s).instanceId,victim=host136(s,GARGOYLE141).instanceId;
  s=refreshOnly(s,filler[5],1,6);
  const p=s.players[0],target=p.board.find(c=>c.instanceId===victim)!,offer=p.shop[0];
  target.attack=50;target.health=50;offer.attack=100;offer.health=100;
  p.hand=[];p.gold=0;p.spellShop=null;p.additionalSpellShop=[];p.freeRefreshes=0;
  const offerId=offer.instanceId;assert.equal(p.board.length,7);
  s=bankerAllBots(s);
  const rows:ImportHealthRow[]=[];
  const observed=advanceHeadlessGameWithRecruitFlowDiagnostics(s,r=>rows.push(r),false,false,undefined,undefined,undefined,undefined,undefined,false,undefined,false,undefined,undefined,false,false,false,false,true);
  assert.deepEqual(observed,advanceHeadlessGame(s));
  const row=rows.find(r=>r.seat==="player-1")!;
  const w=row.skulkerSettlementWindows?.find(w=>w.sourceId===source&&w.targetId===victim),b=w?.bundleProbes?.find(b=>b.offerId===offerId);
  assert.ok(b);assert.equal(w?.nativeValue,0);assert.equal(b.saleAlternative,"same-offer-unaffordable");
  assert.equal(b.outcome,"played");assert.ok(b.final?.physicalOfferOnBoard);assert.equal(b.final.boardSize,7);
  assert.equal(b.final.gold,1);assert.ok(b.final.attackDelta>=50&&b.final.healthDelta>=50);
  assert.ok(row.afterActions.board.some(c=>c.instanceId===victim));
  assert.ok(!row.afterActions.board.some(c=>c.instanceId===offerId));
});

function breadFixture():GameState{
  let s=createGame(123,undefined,FROSTLAMP_SEASON_ID,S15_V161_ROSTER_VERSION);
  s.players[0].heroPowerId=null;s.players[0].trinketIds=[];s.lobbySystemsEnabled=false;s.systemEventId=null;
  s=engineerAdd(s,"BG_LOE_077");
  const p=s.players[0],enemy=s.players[1],source=p.board[0];
  enemy.board=[{...structuredClone(source),instanceId:"bread-enemy",poolCopies:0}];
  source.attack=100;source.health=100;
  prepareTravelFight(s,1,1);
  return s;
}
function breadCast(s:GameState,id:string):GameState{
  const held=firstHeldSpell(s,S15_WINNERS_BREAD_ID);
  return squirkyCast(s,held.instanceId,id);
}
function breadAfterFight(s:GameState,result:"win"|"tie"|"loss"):GameState{
  const combat=gameReducer(s,{type:"END_TURN"});
  assert.equal(combat.phase,"combat");assert.equal(combat.lastBattle?.resultForHuman,result);
  return restoreSave(gameReducer(restoreSave(combat),{type:"CONTINUE"}));
}
test("v161 Winner's Bread alone enters both ordinary spell pools; old v160 remains isolated",()=>{
  const def=getTavernSpellDefinition(S15_WINNERS_BREAD_ID);
  assert.deepEqual([def.cardId,def.name,def.tier,def.cost,def.effect,def.target],["BG36_883","赢家的面包",2,2,"winnersBread","anyMinion"]);
  assert.ok(squirkyCanImproveSpell(def));
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(123,undefined,season,S15_V160_ROSTER_VERSION),now=createGame(123,undefined,season,S15_V161_ROSTER_VERSION);
    assert.deepEqual(old.pool,now.pool);assert.deepEqual(Object.keys(now.spellPool).filter(k=>!Object.hasOwn(old.spellPool,k)),[S15_WINNERS_BREAD_ID]);
    assert.ok(now.spellPool[S15_WINNERS_BREAD_ID]>0);
    restoreSave(old);restoreSave(now);
    old.spellPool[S15_WINNERS_BREAD_ID]=0;assert.equal(normalizePersistedGameState(old),null);
    delete now.spellPool[S15_WINNERS_BREAD_ID];assert.equal(normalizePersistedGameState(now),null);
  }
});
test("v161 Winner's Bread two real casts stack, survive save, and pay only on next recruit win",()=>{
  let s=breadFixture();
  s=buyMissionSpell(s,S15_WINNERS_BREAD_ID);s=buyMissionSpell(s,S15_WINNERS_BREAD_ID);
  const p=s.players[0],target=p.board[0],id=target.instanceId,castCount=p.tavernSpellsCastThisTurn;
  const first=firstHeldSpell(s,S15_WINNERS_BREAD_ID);
  assert.ok(breadLegalTargets(s,p.id,first).includes(id));
  assert.equal(breadCast(s,s.players[1].board[0].instanceId),s);
  s=breadCast(s,id);s=breadCast(s,id);
  assert.deepEqual([s.players[0].board[0].attack,s.players[0].board[0].health],[104,106]);
  assert.equal(s.players[0].tavernSpellsCastThisTurn,castCount+2);
  assert.deepEqual(pendingWinnersBread(s.players[0].board[0]),{attack:8,health:12});
  assert.match(breadDetailRules(s.players[0].board[0]).description,/下回合开始时获得\+8\/\+12/);
  s=restoreSave(s);
  const combat=gameReducer(s,{type:"END_TURN"});
  assert.equal(combat.lastBattle?.resultForHuman,"win");
  assert.deepEqual([combat.players[0].board[0].attack,combat.players[0].board[0].health],[104,106]);
  s=restoreSave(gameReducer(restoreSave(combat),{type:"CONTINUE"}));
  assert.deepEqual([s.players[0].board[0].attack,s.players[0].board[0].health],[112,118]);
  assert.deepEqual(pendingWinnersBread(s.players[0].board[0]),{attack:0,health:0});
  assert.doesNotMatch(breadDetailRules(s.players[0].board[0]).description,/下回合开始时获得/);
  s.players[1].board[0].attack=1;s.players[1].board[0].health=1; s.players[1].gold=0;
  s=breadAfterFight(s,"win");
  assert.deepEqual([s.players[0].board[0].attack,s.players[0].board[0].health],[112,118]);
});
test("v161 Winner's Bread does not pay on loss or tie, and never rolls the lost reward forward",()=>{
  for(const result of ["loss","tie"] as const){
    let s=breadFixture();s=buyMissionSpell(s,S15_WINNERS_BREAD_ID);s=breadCast(s,s.players[0].board[0].instanceId);
    const target=s.players[0].board[0],enemy=s.players[1].board[0];
    if(result==="loss"){enemy.attack=200;enemy.health=200;}else{target.attack=target.health=10;enemy.attack=enemy.health=10;}
    const stats=[target.attack,target.health];
    s=breadAfterFight(s,result);assert.deepEqual([s.players[0].board[0].attack,s.players[0].board[0].health],stats);
    assert.deepEqual(pendingWinnersBread(s.players[0].board[0]),{attack:0,health:0});
  }
});
test("v161 Winner's Bread follows the actual frozen Tavern card, not its name or a new offer",()=>{
  for(const frozen of [true,false]){
    let s=breadFixture();s=buyMissionSpell(s,S15_WINNERS_BREAD_ID);
    s=refreshOnly(s,"BG_LOE_077",2,6);
    const p=s.players[0],target=p.shop[0],untouched=p.shop[1],stats=[target.attack,target.health],other=[untouched.attack,untouched.health];
    const targetId=target.instanceId,otherId=untouched.instanceId;
    s=breadCast(s,targetId);assert.deepEqual(pendingWinnersBread(s.players[0].shop[0]),{attack:4,health:6});
    if(frozen)s=gameReducer(s,{type:"TOGGLE_FREEZE"});
    s=breadAfterFight(s,"win");
    const card=s.players[0].shop.find(c=>c.instanceId===targetId);
    if(frozen){
      assert.ok(card);assert.deepEqual([card.attack,card.health],[stats[0]+6,stats[1]+9]);
      const unbuffed=s.players[0].shop.find(c=>c.instanceId===otherId)!;assert.deepEqual([unbuffed.attack,unbuffed.health],other);
    }else{assert.equal(card,undefined);}
    assert.ok(s.players[0].shop.every(c=>pendingWinnersBread(c).attack===0));
  }
});
test("v161 Winner's Bread pending enchantment follows purchased Tavern instance through true triple, once",()=>{
  let s=breadFixture();s=buyMissionSpell(s,S15_WINNERS_BREAD_ID);
  s=refreshOnly(s,"BG_LOE_077",2,6);
  const target=s.players[0].shop[0];
  s=breadCast(s,target.instanceId);
  s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});
  const held=s.players[0].hand.find(c=>c.instanceId===target.instanceId);assert.ok(held?.kind==="minion");
  assert.deepEqual(pendingWinnersBread(held),{attack:4,health:6});
  s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});
  const golden=s.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId==="BG_LOE_077"&&c.golden)!;
  assert.ok(golden?.kind==="minion");assert.deepEqual(pendingWinnersBread(golden),{attack:4,health:6});
  s=playMinion(s,"BG_LOE_077");
  const before=s.players[0].board[0];assert.ok(before.golden);
  s=breadAfterFight(s,"win");
  assert.deepEqual([s.players[0].board[0].attack,s.players[0].board[0].health],[before.attack+4,before.health+6]);
  assert.deepEqual(pendingWinnersBread(s.players[0].board[0]),{attack:0,health:0});
});
test("v161 Winner's Bread rejects legacy, incomplete, non-positive and noninteger pending spell markers",()=>{
  let s=breadFixture();s=buyMissionSpell(s,S15_WINNERS_BREAD_ID);s=breadCast(s,s.players[0].board[0].instanceId);
  for(const value of [undefined,0,-1,1.5,"4"]){
    const forged=structuredClone(s);
    (forged.players[0].board[0].effectCounters as Record<string,unknown>)[WINNERS_BREAD_ATTACK_COUNTER]=value;
    assert.equal(normalizePersistedGameState(forged),null);
  }
  const old=structuredClone(s);old.contentVersion=S15_V160_ROSTER_VERSION;delete old.spellPool[S15_WINNERS_BREAD_ID];
  assert.equal(normalizePersistedGameState(old),null);
  const missing=structuredClone(s);delete missing.players[0].board[0].effectCounters?.[WINNERS_BREAD_HEALTH_COUNTER];
  assert.equal(normalizePersistedGameState(missing),null);
});
test("v161 Winner's Bread delayed stat pulse is fixed at actual cast, including held Squirky and spell bonus",()=>{
  let s=eligibleRotationState(S15_SQUIRKY_ID,S15_V161_ROSTER_VERSION);
  const p=s.players[0];p.heroPowerId=null;p.trinketIds=[];s.lobbySystemsEnabled=false;s.systemEventId=null;
  s=engineerAdd(s,S15_SQUIRKY_ID);s=engineerAdd(s,"BG_LOE_077");s=buyMissionSpell(s,S15_WINNERS_BREAD_ID);
  const source=s.players[0].board.find(c=>c.definitionId==="BG_LOE_077")!;
  const enemy=s.players[1];enemy.board=[{...structuredClone(source),instanceId:"bread-bonus-enemy",poolCopies:0}];
  source.attack=100;source.health=100;prepareTravelFight(s,1,1);
  s.players[0].tavernSpellAttackBonus=1;s.players[0].tavernSpellHealthBonus=2;
  s=activateSquirky(s,firstHeldSpell(s,S15_WINNERS_BREAD_ID).instanceId);
  assert.equal(firstHeldSpell(s,S15_WINNERS_BREAD_ID).squirkyStatBonus,3);
  s=breadCast(s,source.instanceId);
  const target=s.players[0].board.find(c=>c.instanceId===source.instanceId)!;
  assert.deepEqual([target.attack,target.health],[106,108]);
  assert.deepEqual(pendingWinnersBread(target),{attack:8,health:11});
  s.players[0].tavernSpellAttackBonus=20;s.players[0].tavernSpellHealthBonus=20;
  s=breadAfterFight(s,"win");
  const after=s.players[0].board.find(c=>c.instanceId===source.instanceId)!;
  assert.deepEqual([after.attack,after.health],[114,119]);
});
test("v161 Winner's Bread transfers an unsettled actual Magnetic offer to the host only once",()=>{
  let s=eligibleRotationState(S15_AUTO_ASSEMBLER_ID,S15_V161_ROSTER_VERSION);
  s.players[0].heroPowerId=null;s.players[0].trinketIds=[];s.lobbySystemsEnabled=false;s.systemEventId=null;
  s=engineerAdd(s,S15_AUTOMATON_ID);s=buyMissionSpell(s,S15_WINNERS_BREAD_ID);
  const host=s.players[0].board[0];
  s.players[1].board=[{...structuredClone(host),instanceId:"bread-magnetic-enemy",poolCopies:0}];
  host.attack=100;host.health=100;prepareTravelFight(s,1,1);
  s=refreshOnly(s,S15_AUTO_ASSEMBLER_ID,1,6);
  const offer=s.players[0].shop[0];assert.equal(offer.definitionId,S15_AUTO_ASSEMBLER_ID);
  s=breadCast(s,offer.instanceId);
  s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});
  s=gameReducer(s,{type:"MAGNETIZE_MINION",cardInstanceId:offer.instanceId,targetInstanceId:host.instanceId});
  assert.deepEqual(pendingWinnersBread(s.players[0].board[0]),{attack:4,health:6});
  assert.equal(s.players[0].board[0].attachments.length,1);
  s=breadAfterFight(s,"win");assert.deepEqual(pendingWinnersBread(s.players[0].board[0]),{attack:0,health:0});
  assert.equal(s.players[0].board[0].attachments.length,1);
});
test("v161 Winner's Bread stale snapshot enchantment cannot transfer to a later battle",()=>{
  let s=breadFixture();s=buyMissionSpell(s,S15_WINNERS_BREAD_ID);s=breadCast(s,s.players[0].board[0].instanceId);
  const c=s.players[0].board[0];c.effectCounters![WINNERS_BREAD_ROUND_COUNTER]=s.round-1;
  const stats=[c.attack,c.health];s=breadAfterFight(s,"win");
  assert.deepEqual([s.players[0].board[0].attack,s.players[0].board[0].health],stats);
  assert.deepEqual(pendingWinnersBread(s.players[0].board[0]),{attack:0,health:0});
});
test("v161 Winner's Bread triggers on a winning warband even when its recipient dies in combat",()=>{
  let s=breadFixture();s=engineerAdd(s,"BG_LOE_077");s=buyMissionSpell(s,S15_WINNERS_BREAD_ID);
  const p=s.players[0],target=p.board[0],other=p.board[1],enemy=s.players[1].board[0];
  target.attack=1;target.health=1;target.taunt=true;other.attack=100;other.health=100;
  enemy.attack=10;enemy.health=10;
  s=breadCast(s,target.instanceId);
  const combat=gameReducer(s,{type:"END_TURN"});
  assert.equal(combat.lastBattle?.resultForHuman,"win");
  assert.ok(combat.lastBattle!.events.some(e=>e.type==="death"&&e.targetInstanceId===target.instanceId)
    || !combat.lastBattle!.finalBoards[p.id].some(c=>c.instanceId===target.instanceId&&c.health>0));
  const current=gameReducer(combat,{type:"CONTINUE"}),after=current.players[0].board.find(c=>c.instanceId===target.instanceId)!;
  assert.deepEqual([after.attack,after.health],[7,10]);
  assert.deepEqual(pendingWinnersBread(after),{attack:0,health:0});
});
test("v161 Winner's Bread sold physical recipient never buffs a replacement with the same definition",()=>{
  let s=breadFixture();s=engineerAdd(s,"BG_LOE_077");s=buyMissionSpell(s,S15_WINNERS_BREAD_ID);
  const p=s.players[0],target=p.board[0],other=p.board[1];other.attack=100;other.health=100;
  s=breadCast(s,target.instanceId);s=gameReducer(s,{type:"SELL_MINION",boardIndex:0});
  assert.equal(s.players[0].board.length,1);assert.equal(s.players[0].board[0].instanceId,other.instanceId);
  s=breadAfterFight(s,"win");
  assert.deepEqual([s.players[0].board[0].attack,s.players[0].board[0].health],[100,100]);
  assert.deepEqual(pendingWinnersBread(s.players[0].board[0]),{attack:0,health:0});
});

// R171 historical controlled fixtures exercise the native effect on older pools.
test("native recruit keyword growth runs without diagnostics; individual golden pulses and self grants",()=>{
  const template=getMinionDefinition(S15_TEMPLE_KEEPER_ID);
  const old=template.afterFriendlyGainsBonusKeyword;
  try {
    for(const copies of [1,3]){
      const current=templeFixture(copies),source=templeSource(current),target=templeTarget(current);
      for(const [key,marker] of V117_KEYWORDS){target[key]=false;delete target[marker];}
      target.divineShield=true;
      template.afterFriendlyGainsBonusKeyword={attack:3,health:4};
      const before={attack:source.attack,health:source.health};
      const action={type:"ACTIVATE_MINION" as const,sourceInstanceId:source.instanceId,targetInstanceId:target.instanceId};
      const ordinary=gameReducer(current,action);
      const rows:import("../lib/game/engine.ts").AiBonusKeywordGainReceipt[]=[];
      const traced=gameTransitionWithBonusKeywordGainDiagnostics(current,action,row=>rows.push(row));
      assert.deepEqual(traced.state,ordinary);
      const grants=copies===3?4:2,pulses=grants*(copies===3?2:1);
      assert.equal(rows.filter(r=>r.targetId===target.instanceId).length,grants);
      assert.deepEqual([templeSource(ordinary).attack,templeSource(ordinary).health],[before.attack+3*pulses,before.health+4*pulses]);
      assert.deepEqual([source.attack,source.health],[before.attack,before.health]);
      assert.equal(gameReducer(ordinary,action),ordinary);
      const restored=restoreSave(ordinary);
      assert.deepEqual([templeSource(restored).attack,templeSource(restored).health],[before.attack+3*pulses,before.health+4*pulses]);
      assert.equal(temporaryCount(templeTarget(restored)),grants);
      delete template.afterFriendlyGainsBonusKeyword;
    }
    // A physical receiver is also a friendly watcher; an existing keyword
    // cannot produce an extra pulse, and unrelated enemy/hand watchers do not count.
    const current=templeFixture(),target=templeTarget(current);
    const self=getMinionDefinition(target.definitionId);
    const own=self.afterFriendlyGainsBonusKeyword;
    try {
      for(const [key,marker] of V117_KEYWORDS){target[key]=key!=="resilient";delete target[marker];}
      self.afterFriendlyGainsBonusKeyword={attack:3,health:4};
      const handCopy=structuredClone(target);handCopy.instanceId="controlled-keyword-hand";
      current.players[0].hand.push(handCopy);
      const enemyCopy=structuredClone(target);enemyCopy.instanceId="controlled-keyword-enemy";
      current.players[1].board=[enemyCopy];
      const result=templeActivate(current);
      assert.equal(templeTarget(result).attack,target.attack+3);
      assert.equal(templeTarget(result).health,target.health+4);
      assert.deepEqual(result.players[0].hand.find(c=>c.instanceId===handCopy.instanceId),handCopy);
      assert.deepEqual(result.players[1].board[0],enemyCopy);
    } finally {if(own)self.afterFriendlyGainsBonusKeyword=own;else delete self.afterFriendlyGainsBonusKeyword;}
  } finally {if(old)template.afterFriendlyGainsBonusKeyword=old;else delete template.afterFriendlyGainsBonusKeyword;}
});

test("native recruit keyword growth queues a genuine nested conditional shield, not a stale repair",()=>{
  const def=getMinionDefinition("BG35_814"),prior=def.afterFriendlyGainsBonusKeyword;
  try {
    for(const alreadyCrossed of [false,true]){
      let current=templeFixture();
      if(!current.activeTribes.includes("dragon"))current.activeTribes[0]="dragon";
      current=playMinion(buyCopies(current,"BG35_814"),"BG35_814");
      const watcher=current.players[0].board.find(c=>c.definitionId==="BG35_814")!;
      assert.equal(watcher.attack,3);
      const target=templeTarget(current);
      for(const [key,marker] of V117_KEYWORDS){target[key]=key!=="resilient";delete target[marker];}
      if(alreadyCrossed)watcher.attack=6; // deliberately stale controlled fixture
      const before={attack:watcher.attack,health:watcher.health};
      def.afterFriendlyGainsBonusKeyword={attack:3,health:4};
      const result=templeActivate(current),after=result.players[0].board.find(c=>c.instanceId===watcher.instanceId)!;
      const pulses=alreadyCrossed?1:2;
      assert.equal(after.divineShield,true);
      assert.deepEqual([after.attack,after.health],[before.attack+3*pulses,before.health+4*pulses]);
      assert.equal(watcher.divineShield,false);
      delete def.afterFriendlyGainsBonusKeyword;
    }
  } finally {if(prior)def.afterFriendlyGainsBonusKeyword=prior;else delete def.afterFriendlyGainsBonusKeyword;}
});

test("v162 Driftaway Djinni verified print, Elemental-only natural pool and old-roster exclusion",()=>{
  const d=getMinionDefinition(S15_DRIFTAWAY_DJINNI_ID);
  assert.deepEqual([d.cardId,d.goldenCardId,d.tier,d.tribe,d.attack,d.health,d.afterFriendlyGainsBonusKeyword],
    ["BG37_887","BG37_887_G",3,"elemental",6,5,{attack:3,health:4}]);
  assert.match(d.goldenDescription!,/触发两次/);
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(123,undefined,season,S15_V161_ROSTER_VERSION),now=createGame(123,undefined,season,S15_V162_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[S15_DRIFTAWAY_DJINNI_ID]);
    assert.deepEqual(now.spellPool,old.spellPool);
    assert.equal(now.pool[S15_DRIFTAWAY_DJINNI_ID]>0,now.activeTribes.includes("elemental"));
    restoreSave(old);restoreSave(now);
    old.pool[S15_DRIFTAWAY_DJINNI_ID]=0;assert.equal(normalizePersistedGameState(old),null);
    delete now.pool[S15_DRIFTAWAY_DJINNI_ID];assert.equal(normalizePersistedGameState(now),null);
  }
  const eligible=eligibleRotationState(S15_DRIFTAWAY_DJINNI_ID,S15_V162_ROSTER_VERSION);
  assert.ok(eligible.activeTribes.includes("elemental"));
  let absent:GameState|undefined;
  for(let seed=1;seed<100&&!absent;seed++){
    const s=createGame(seed,undefined,FROSTLAMP_SEASON_ID,S15_V162_ROSTER_VERSION);
    if(!s.activeTribes.includes("elemental"))absent=s;
  }
  assert.ok(absent);assert.equal(absent.pool[S15_DRIFTAWAY_DJINNI_ID],0);
});
function djinniFixture(copies=1,dragonRequired=false):GameState{
  let s=eligibleRotationState(S15_DRIFTAWAY_DJINNI_ID,S15_V162_ROSTER_VERSION);
  if(dragonRequired){
    for(let seed=1;seed<200;seed++){
      const candidate=createGame(seed,undefined,FROSTLAMP_SEASON_ID,S15_V162_ROSTER_VERSION);
      if(candidate.pool[S15_DRIFTAWAY_DJINNI_ID]>0&&candidate.pool.BG35_814>0){s=candidate;break;}
    }
    assert.ok(s.pool.BG35_814>0);
  }
  s.players[0].heroPowerId=null;s.players[0].trinketIds=[];s.lobbySystemsEnabled=false;s.systemEventId=null;
  s=engineerAdd(s,S15_DRIFTAWAY_DJINNI_ID,copies);
  return s;
}
function djinni(s:GameState){return s.players[0].board.find(c=>c.definitionId===S15_DRIFTAWAY_DJINNI_ID)!;}
test("v162 purchased normal and real triple Golden Djinni grow from a non-Elemental Temple target and self",()=>{
  for(const copies of [1,3]){
    let s=djinniFixture(copies);
    s=engineerAdd(s,S15_TEMPLE_KEEPER_ID);s=engineerAdd(s,"BG35_801");
    const grow=djinni(s),target=templeTarget(s),base=[grow.attack,grow.health];
    assert.equal(grow.golden,copies===3);
    assert.equal(grow.cardId,copies===3?"BG37_887_G":"BG37_887");
    assert.ok(!target.tribes.includes("elemental"));
    for(const [key,marker] of V117_KEYWORDS){target[key]=false;delete target[marker];}
    const action={type:"ACTIVATE_MINION" as const,sourceInstanceId:templeSource(s).instanceId,targetInstanceId:target.instanceId};
    const rows:import("../lib/game/engine.ts").AiBonusKeywordGainReceipt[]=[];
    const traced=gameTransitionWithBonusKeywordGainDiagnostics(s,action,row=>rows.push(row));
    const actual=gameReducer(s,action);assert.deepEqual(traced.state,actual);
    assert.equal(rows.filter(r=>r.origin==="temple").length,2);
    const factor=copies===3?2:1;
    s=restoreSave(actual);assert.deepEqual([djinni(s).attack,djinni(s).health],[base[0]+6*factor,base[1]+8*factor]);
    assert.equal(gameReducer(s,action),s);
    // A different physical Temple can award the grower itself.
    s=engineerAdd(s,S15_TEMPLE_KEEPER_ID);const second=s.players[0].board.filter(c=>c.definitionId===S15_TEMPLE_KEEPER_ID)[1];
    const before=[djinni(s).attack,djinni(s).health];
    s=gameReducer(s,{type:"ACTIVATE_MINION",sourceInstanceId:second.instanceId,targetInstanceId:djinni(s).instanceId});
    assert.deepEqual([djinni(s).attack,djinni(s).health],[before[0]+6*factor,before[1]+8*factor]);
    restoreSave(s);
  }
});
test("v162 Gem Confiscation real transferred adjacent gems cross Dragon mission threshold exactly once",()=>{
  for(const initial of [3,4]){
    let s=djinniFixture(1,true);
    s=engineerAdd(s,"BG35_814");s=engineerAdd(s,"BG35_801");
    const dragon=s.players[0].board[1],neighbor=s.players[0].board[2];
    assert.equal(dragon.definitionId,"BG35_814");
    dragon.attack=initial;dragon.divineShield=false;dragon.effectCounters={};
    neighbor.bloodGemAttack=3;neighbor.bloodGemHealth=3;neighbor.attack+=3;neighbor.health+=3;
    s.players[0].bloodGemAttack=1;s.players[0].bloodGemHealth=1;
    const base=[djinni(s).attack,djinni(s).health];const target=dragon.instanceId;
    s=castMissionSpell(s,"tavern-spell-gem-confiscation",target);
    assert.equal(s.players[0].board.find(c=>c.instanceId===target)?.divineShield,true);
    assert.deepEqual([djinni(s).attack,djinni(s).health],[base[0]+3,base[1]+4]);
    restoreSave(s);
  }
});

test("v162 AI legally spends zero Gold on a real Temple activation with a Djinni on board",()=>{
  let s=djinniFixture();
  s=engineerAdd(s,S15_TEMPLE_KEEPER_ID);s=engineerAdd(s,"BG35_801");
  const p=s.players[0];p.gold=0;p.freeRefreshes=0;
  for(const c of p.board)if(c.definitionId!==S15_TEMPLE_KEEPER_ID)for(const [k,marker] of V117_KEYWORDS){c[k]=false;delete c[marker];}
  s=bankerAllBots(s);
  const rows:import("../lib/game/engine.ts").AiRecruitFlowRow[]=[];
  const result=advanceHeadlessGameWithRecruitFlowDiagnostics(s,row=>rows.push(row));
  assert.deepEqual(result,advanceHeadlessGame(s));
  const actual=rows.find(r=>r.seat==="player-1")!;
  assert.ok(actual.activations?.some(r=>r.sourceDefinitionId===S15_TEMPLE_KEEPER_ID&&r.goldCost===0));
  const before=actual.before.board.find(c=>c.definitionId===S15_DRIFTAWAY_DJINNI_ID);
  const after=actual.afterActions.board.find(c=>c.definitionId===S15_DRIFTAWAY_DJINNI_ID);
  assert.ok(before&&after&&after.stats>=before.stats+14);
});

test("v163 Desert Duelist exact six-star print, Elemental pool and v162 isolation",()=>{
  const d=getMinionDefinition(S15_DESERT_DUELIST_ID);
  assert.deepEqual([d.cardId,d.goldenCardId,d.name,d.tier,d.tribe,d.attack,d.health,d.afterFriendlyGainsBonusKeyword],
    ["BG37_888","BG37_888_G","沙漠决斗者",6,"elemental",6,6,{attack:6,health:6,target:"allFriendly"}]);
  assert.match(d.goldenDescription!,/触发两次/);
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(123,undefined,season,S15_V162_ROSTER_VERSION),now=createGame(123,undefined,season,S15_V163_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[S15_DESERT_DUELIST_ID]);
    assert.deepEqual(now.spellPool,old.spellPool);
    assert.equal(now.pool[S15_DESERT_DUELIST_ID]>0,now.activeTribes.includes("elemental"));
    restoreSave(old);restoreSave(now);
    old.pool[S15_DESERT_DUELIST_ID]=0;assert.equal(normalizePersistedGameState(old),null);
    delete now.pool[S15_DESERT_DUELIST_ID];assert.equal(normalizePersistedGameState(now),null);
  }
});
function duelistFixture(copies=1,requiresDragon=false):GameState{
  let s=eligibleRotationState(S15_DESERT_DUELIST_ID,S15_V163_ROSTER_VERSION);
  if(requiresDragon){
    for(let seed=1;seed<200;seed++){
      const candidate=createGame(seed,undefined,FROSTLAMP_SEASON_ID,S15_V163_ROSTER_VERSION);
      if(candidate.pool[S15_DESERT_DUELIST_ID]>0&&candidate.pool.BG35_814>0){s=candidate;break;}
    }
    assert.ok(s.pool.BG35_814>0);
  }
  s.players[0].heroPowerId=null;s.players[0].trinketIds=[];s.lobbySystemsEnabled=false;s.systemEventId=null;
  s=engineerAdd(s,S15_DESERT_DUELIST_ID,copies);s=engineerAdd(s,S15_TEMPLE_KEEPER_ID);
  s=engineerAdd(s,"BG35_801");s.round=9;
  return s;
}
test("v163 actual Duelist ordinary/golden +6/+6 to every board minion per non-Elemental Temple keyword, not hand or enemy",()=>{
  for(const copies of [1,3]){
    let s=duelistFixture(copies);
    s=buyCopies(s,"BG35_801");
    const p=s.players[0],target=templeTarget(s),source=templeSource(s),own=p.board[0],before=p.board.map(c=>[c.instanceId,c.attack,c.health] as const);
    const held=p.hand.find(c=>c.definitionId==="BG35_801");assert.ok(held&&held.kind==="minion");
    const opponent=s.players[1].board;
    assert.equal(own.golden,copies===3);
    for(const [key,marker] of V117_KEYWORDS){target[key]=false;delete target[marker];}
    const action={type:"ACTIVATE_MINION" as const,sourceInstanceId:source.instanceId,targetInstanceId:target.instanceId};
    const actual=gameReducer(s,action);
    const rows:import("../lib/game/engine.ts").AiBonusKeywordGainReceipt[]=[];
    assert.deepEqual(gameTransitionWithBonusKeywordGainDiagnostics(s,action,row=>rows.push(row)).state,actual);
    assert.equal(rows.filter(r=>r.origin==="temple").length,2);
    const delta=copies===3?24:12;
    for(const [id,a,h] of before){
      const c=actual.players[0].board.find(c=>c.instanceId===id)!;
      assert.deepEqual([c.attack,c.health],[a+delta,h+delta]);
    }
    assert.deepEqual(actual.players[0].hand.find(c=>c.instanceId===held.instanceId),held);
    assert.deepEqual(actual.players[1].board,opponent);
    s=restoreSave(actual);assert.equal(gameReducer(s,action),s);
  }
});
test("v163 normal/golden Duelist nested Dragon mission grant and Djinni each fire once per physical keyword",()=>{
  for(const copies of [1,3]){
    let s=duelistFixture(copies,true);
    s=engineerAdd(s,"BG35_814");s=engineerAdd(s,S15_DRIFTAWAY_DJINNI_ID);
    const p=s.players[0],target=templeTarget(s),dragon=p.board.find(c=>c.definitionId==="BG35_814")!;
    for(const [key,marker] of V117_KEYWORDS){target[key]=key!=="resilient";delete target[marker];}
    dragon.attack=3;dragon.divineShield=false;dragon.effectCounters={};
    const before=p.board.map(c=>({id:c.instanceId,a:c.attack,h:c.health,definitionId:c.definitionId}));
    s=restoreSave(templeActivate(s,target.instanceId));
    const factor=copies===3?2:1;
    for(const row of before){
      const c=s.players[0].board.find(c=>c.instanceId===row.id)!;
      const ownExtra=row.definitionId===S15_DRIFTAWAY_DJINNI_ID;
      assert.deepEqual([c.attack,c.health],[row.a+12*factor+(ownExtra?6:0),row.h+12*factor+(ownExtra?8:0)]);
    }
    assert.equal(s.players[0].board.find(c=>c.instanceId===dragon.instanceId)?.divineShield,true);
  }
});
test("v163 all seven AI profiles legally activate a Temple with Duelist for actual full-team stats",()=>{
  for(let seat=1;seat<=7;seat++){
    let s=duelistFixture();
    s.players[0].gold=0;s.players[0].freeRefreshes=0;
    for(const c of s.players[0].board)if(c.definitionId!==S15_TEMPLE_KEEPER_ID)for(const [k,marker] of V117_KEYWORDS){c[k]=false;delete c[marker];}
    s=bankerAllBots(s);
    if(seat!==1){
      const previous=s.players[1],actual=s.players[seat];
      Object.assign(actual,{alive:true,health:40,armor:0,board:previous.board,hand:previous.hand,shop:previous.shop,spellShop:previous.spellShop,
        additionalSpellShop:previous.additionalSpellShop,gold:0,tavernTier:6,heroPowerId:null,trinketIds:[],freeRefreshes:0});
      Object.assign(previous,{alive:false,health:0,board:[],hand:[],shop:[],spellShop:null,additionalSpellShop:[]});
    }
    const rows:import("../lib/game/engine.ts").AiRecruitFlowRow[]=[];
    const result=advanceHeadlessGameWithRecruitFlowDiagnostics(s,row=>rows.push(row));
    assert.deepEqual(result,advanceHeadlessGame(s));
    const actual=rows.find(r=>r.seat==="player-"+seat)!;
    assert.ok(actual.activations?.some(r=>r.sourceDefinitionId===S15_TEMPLE_KEEPER_ID&&r.goldCost===0));
    for(const row of actual.before.board){
      const after=actual.afterActions.board.find(c=>c.instanceId===row.instanceId);
      assert.ok(after&&after.stats>=row.stats+24,actual.profile);
    }
  }
});

test("v164 Crafty Cookfire exact ordinary/golden print and isolated active pool",()=>{
  const d=getMinionDefinition(S15_CRAFTY_COOKFIRE_ID);
  assert.deepEqual([d.cardId,d.goldenCardId,d.name,d.tier,d.tribe,d.attack,d.health,d.mission],
    ["BG37_886","BG37_886_G","整蛊灶火",4,"elemental",7,7,{kind:"friendlyKeywordGainsGetMinion",gains:8,definitionId:COOKFIRE_REWARD_ID,count:1,goldenMode:"doubleCount"}]);
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(123,undefined,season,S15_V163_ROSTER_VERSION),now=createGame(123,undefined,season,S15_V164_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[S15_CRAFTY_COOKFIRE_ID]);
    assert.equal(now.pool[S15_CRAFTY_COOKFIRE_ID]>0,now.activeTribes.includes("elemental"));
    restoreSave(old);restoreSave(now);
    old.pool[S15_CRAFTY_COOKFIRE_ID]=0;assert.equal(normalizePersistedGameState(old),null);
    delete now.pool[S15_CRAFTY_COOKFIRE_ID];assert.equal(normalizePersistedGameState(now),null);
  }
});
function cookfireFixture(copies=1,progress=0,version:PlayableRosterVersion=S15_V164_ROSTER_VERSION):GameState{
  let s=eligibleRotationState(S15_CRAFTY_COOKFIRE_ID,version);
  const p=s.players[0];p.heroPowerId=null;p.trinketIds=[];s.lobbySystemsEnabled=false;s.systemEventId=null;
  s=engineerAdd(s,S15_CRAFTY_COOKFIRE_ID,copies);s=engineerAdd(s,S15_TEMPLE_KEEPER_ID);
  s=engineerAdd(s,"BG35_801");s.round=9;
  const owner=s.players[0],source=owner.board.find(c=>c.definitionId===S15_CRAFTY_COOKFIRE_ID)!;
  source.effectCounters![COOKFIRE_KEYWORD_GAINS_COUNTER]=progress;
  const target=owner.board.find(c=>c.definitionId==="BG35_801")!;
  for(const [key,marker] of V117_KEYWORDS){target[key]=false;delete target[marker];}
  return restoreSave(s);
}
test("v164 Cookfire gains exactly two native keywords, keeps progress on reload and rejects forged completion",()=>{
  let s=cookfireFixture();
  const source=s.players[0].board.find(c=>c.definitionId===S15_CRAFTY_COOKFIRE_ID)!;
  assert.match(source.description,/还剩8次/);
  const target=s.players[0].board.find(c=>c.definitionId==="BG35_801")!;
  const action={type:"ACTIVATE_MINION" as const,sourceInstanceId:templeSource(s).instanceId,targetInstanceId:target.instanceId};
  const before=JSON.stringify(s),rows:import("../lib/game/engine.ts").AiBonusKeywordGainReceipt[]=[];
  const actual=gameTransitionWithBonusKeywordGainDiagnostics(s,action,r=>rows.push(r)).state;
  assert.deepEqual(actual,gameReducer(s,action));assert.equal(JSON.stringify(s),before);
  assert.equal(rows.filter(r=>r.origin==="temple").length,2);
  s=restoreSave(actual);
  const owned=s.players[0].board.find(c=>c.instanceId===source.instanceId)!;
  assert.equal(owned.effectCounters![COOKFIRE_KEYWORD_GAINS_COUNTER],2);assert.match(owned.description,/还剩6次/);
  assert.equal(gameReducer(s,action),s);
  for(const [counter,done] of [[8,0],[7,1],[9,1],[-1,0],[2.5,0]]){
    const invalid=JSON.parse(JSON.stringify(s)) as GameState;
    const c=invalid.players[0].board.find(c=>c.instanceId===owned.instanceId)!;
    c.effectCounters![COOKFIRE_KEYWORD_GAINS_COUNTER]=counter;c.effectCounters!.missionCompleted=done;
    assert.equal(normalizePersistedGameState(invalid),null);
  }
});
test("v164 Cookfire eighth gain pays one ordinary Surprise or two for Golden, zero pool stock, no repeats",()=>{
  for(const copies of [1,3]){
    let s=cookfireFixture(copies,6);
    const p=s.players[0],target=p.board.find(c=>c.definitionId==="BG35_801")!,source=p.board.find(c=>c.definitionId===S15_CRAFTY_COOKFIRE_ID)!;
    const poolBefore=s.pool[COOKFIRE_REWARD_ID];
    assert.equal(source.golden,copies===3);
    s=templeActivate(s,target.instanceId);
    const after=s.players[0].board.find(c=>c.instanceId===source.instanceId)!;
    assert.equal(after.effectCounters![COOKFIRE_KEYWORD_GAINS_COUNTER],8);
    assert.equal(after.effectCounters!.missionCompleted,1);assert.match(after.description,/使命已完成/);
    const rewards=s.players[0].hand.filter(c=>c.definitionId===COOKFIRE_REWARD_ID);
    assert.equal(rewards.length,copies===3?2:1);
    assert.ok(rewards.every(c=>c.kind==="minion"&&!c.golden&&c.attack===8&&c.health===8&&c.divineShield&&c.poolCopies===0));
    assert.equal(new Set(rewards.map(c=>c.instanceId)).size,rewards.length);
    assert.equal(s.pool[COOKFIRE_REWARD_ID],poolBefore);
    s=restoreSave(s);
    s.round++;
    const t=s.players[0].board.find(c=>c.instanceId===target.instanceId)!;
    for(const [k,marker] of V117_KEYWORDS){t[k]=false;delete t[marker];}
    s=templeActivate(s,t.instanceId);
    assert.equal(s.players[0].hand.filter(c=>c.definitionId===COOKFIRE_REWARD_ID).length,rewards.length);
  }
});
test("v164 Cookfire golden completion respects a one-slot hand, and an ordinary reward completes a real Elemental pair",()=>{
  let s=cookfireFixture(3,7);
  const p=s.players[0];for(let i=0;i<9;i++)p.hand.push({...p.board.find(c=>c.definitionId==="BG35_801")!,instanceId:"held-block-"+i,golden:true});
  const target=p.board.find(c=>c.definitionId==="BG35_801")!;
  for(const [key,marker] of V117_KEYWORDS){target[key]=key!=="resilient";delete target[marker];}
  s=templeActivate(s,target.instanceId);
  assert.equal(s.players[0].hand.length,10);
  assert.equal(s.players[0].hand.filter(c=>c.definitionId===COOKFIRE_REWARD_ID).length,1);
  assert.equal(s.players[0].board.find(c=>c.definitionId===S15_CRAFTY_COOKFIRE_ID)?.effectCounters!.missionCompleted,1);
  // Use two genuine ordinary copies of another Elemental. The reward is
  // created from zero stock and the native wildcard triple consumes them.
  s=cookfireFixture(1,7);
  s=engineerAdd(s,S15_DRIFTAWAY_DJINNI_ID);s=buyCopies(s,S15_DRIFTAWAY_DJINNI_ID);
  const t=s.players[0].board.find(c=>c.definitionId==="BG35_801")!;
  for(const [key,marker] of V117_KEYWORDS){t[key]=key!=="resilient";delete t[marker];}
  s=templeActivate(s,t.instanceId);
  assert.ok(s.players[0].hand.some(c=>c.definitionId===S15_DRIFTAWAY_DJINNI_ID&&c.kind==="minion"&&c.golden));
  assert.equal(s.players[0].hand.filter(c=>c.definitionId===COOKFIRE_REWARD_ID).length,0);
  assert.equal(s.players[0].board.find(c=>c.definitionId===S15_CRAFTY_COOKFIRE_ID)?.effectCounters!.missionCompleted,1);
  restoreSave(s);
});
test("v164 Cookfire true triple retains greatest incomplete mission progress, not completed or sum",()=>{
  let s=cookfireFixture(1,3);
  const first=s.players[0].board.find(c=>c.definitionId===S15_CRAFTY_COOKFIRE_ID)!;
  first.effectCounters![COOKFIRE_KEYWORD_GAINS_COUNTER]=3;
  s=engineerAdd(s,S15_CRAFTY_COOKFIRE_ID);
  const second=s.players[0].board.find(c=>c.definitionId===S15_CRAFTY_COOKFIRE_ID&&c.instanceId!==first.instanceId)!;
  second.effectCounters![COOKFIRE_KEYWORD_GAINS_COUNTER]=5;
  s=buyCopies(s,S15_CRAFTY_COOKFIRE_ID);
  const golden=s.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===S15_CRAFTY_COOKFIRE_ID)!;
  assert.ok(golden.kind==="minion"&&golden.golden);
  assert.equal(golden.effectCounters![COOKFIRE_KEYWORD_GAINS_COUNTER],5);
  assert.notEqual(golden.effectCounters!.missionCompleted,1);
  assert.match(golden.description,/还剩3次/);
  restoreSave(s);
});

test("v164 Cookfire George quote remains detached while committed hero action delivers exactly one reward",async()=>{
  const {getHeroPowerActivationQuote}=await import("../lib/game/engine.ts");
  let s=cookfireFixture(1,7);
  const p=s.players[0],target=p.board.find(c=>c.definitionId==="BG35_801")!;
  p.heroPowerId="hero-power-tb_baconshop_hp_010";p.gold=10;
  const before=JSON.stringify(s);
  assert.ok(getHeroPowerActivationQuote(s,p.id,target.instanceId)?.usable);
  assert.equal(JSON.stringify(s),before);
  const a={type:"ACTIVATE_HERO_POWER" as const,targetInstanceId:target.instanceId};
  const rows:import("../lib/game/engine.ts").AiBonusKeywordGainReceipt[]=[];
  const result=gameTransitionWithBonusKeywordGainDiagnostics(s,a,r=>rows.push(r));
  assert.ok(result.accepted);assert.deepEqual(result.state,gameReducer(s,a));
  assert.equal(rows.filter(r=>r.origin==="hero-divine-shield").length,1);
  assert.equal(result.state.players[0].hand.filter(c=>c.definitionId===COOKFIRE_REWARD_ID).length,1);
  assert.equal(JSON.stringify(s),before);
  s=restoreSave(result.state);
  assert.equal(s.players[0].board.find(c=>c.definitionId===S15_CRAFTY_COOKFIRE_ID)?.effectCounters!.missionCompleted,1);
});
test("v164 Cookfire stops a multi-keyword grant when the first reward triples its physical target",()=>{
  let s=cookfireFixture(1,7);
  s=engineerAdd(s,S15_DRIFTAWAY_DJINNI_ID);s=buyCopies(s,S15_DRIFTAWAY_DJINNI_ID);
  const p=s.players[0],target=p.board.find(c=>c.definitionId===S15_DRIFTAWAY_DJINNI_ID)!;
  for(const [k,marker] of V117_KEYWORDS){target[k]=false;delete target[marker];}
  const action={type:"ACTIVATE_MINION" as const,sourceInstanceId:templeSource(s).instanceId,targetInstanceId:target.instanceId};
  const rows:import("../lib/game/engine.ts").AiBonusKeywordGainReceipt[]=[];
  const result=gameTransitionWithBonusKeywordGainDiagnostics(s,action,r=>rows.push(r));
  assert.ok(result.accepted);assert.deepEqual(result.state,gameReducer(s,action));
  assert.equal(rows.filter(r=>r.origin==="temple"&&r.targetId===target.instanceId).length,1);
  assert.ok(!result.state.players[0].board.some(c=>c.instanceId===target.instanceId));
  assert.ok(result.state.players[0].hand.some(c=>c.kind==="minion"&&c.definitionId===S15_DRIFTAWAY_DJINNI_ID&&c.golden));
  restoreSave(result.state);
});
test("v164 seven AI profiles legally use Temple to complete a Cookfire and receive a real reward",()=>{
  for(let seat=1;seat<=7;seat++){
    let s=cookfireFixture(1,6);
    s.players[0].gold=0;s.players[0].freeRefreshes=0;
    s=bankerAllBots(s);
    if(seat!==1){
      const previous=s.players[1],actual=s.players[seat];
      Object.assign(actual,{alive:true,health:40,armor:0,board:previous.board,hand:previous.hand,shop:previous.shop,spellShop:previous.spellShop,
        additionalSpellShop:previous.additionalSpellShop,gold:0,tavernTier:6,heroPowerId:null,trinketIds:[],freeRefreshes:0});
      Object.assign(previous,{alive:false,health:0,board:[],hand:[],shop:[],spellShop:null,additionalSpellShop:[]});
    }
    const rows:import("../lib/game/engine.ts").AiRecruitFlowRow[]=[];
    const result=advanceHeadlessGameWithRecruitFlowDiagnostics(s,row=>rows.push(row));
    assert.deepEqual(result,advanceHeadlessGame(s));
    const flow=rows.find(r=>r.seat==="player-"+seat)!;
    assert.ok(flow.activations?.some(r=>r.sourceDefinitionId===S15_TEMPLE_KEEPER_ID&&r.goldCost===0),flow.profile);
    const own=result.players[seat],cook=own.board.find(c=>c.definitionId===S15_CRAFTY_COOKFIRE_ID);
    assert.equal(cook?.effectCounters!.missionCompleted,1,flow.profile);
    assert.ok([...own.board,...own.hand].some(c=>c.definitionId===COOKFIRE_REWARD_ID),flow.profile);
  }
});

test("v165 Surprise is the sole removed ordinary pool entry across modes; old stock remains",()=>{
  const id=S15_GENERATED_SURPRISE_ID,print=getMinionDefinition(id);
  assert.deepEqual([print.cardId,print.goldenCardId,print.tier,print.attack,print.health,print.divineShield,print.tripleWildcardFor],
    [id,"BG26_175_G",6,8,8,true,"elemental"]);
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(123,undefined,season,S15_V164_ROSTER_VERSION);
    const now=createGame(123,undefined,season,S15_V165_ROSTER_VERSION);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)),[id]);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[]);
    assert.deepEqual(Object.entries(old.pool).filter(([k])=>k!==id),Object.entries(now.pool));
    assert.deepEqual(old.players.map(p=>p.shop),now.players.map(p=>p.shop));
    restoreSave(old);restoreSave(now);
    for(const copies of [0,1]){
      const bad=structuredClone(now);bad.pool[id]=copies;assert.equal(normalizePersistedGameState(bad),null);
    }
    // Even a poisoned in-memory stock entry cannot expose the retired print in
    // the ordinary shared-pool draw. Old-mode refresh still draws it normally.
    const fresh=refreshOnly(now,id,3,6);assert.equal(fresh.players[0].shop.length,0);
    old.activeTribes=["elemental","beast","mech","dragon","demon"];
    const legacy=buyCopies(old,id);const held=legacy.players[0].hand.find(c=>c.definitionId===id);assert.ok(held?.kind==="minion");assert.equal(held.poolCopies,1);
    const played=playMinion(legacy,id),sold=gameReducer(played,{type:"SELL_MINION",boardIndex:0});
    assert.equal(sold.pool[id],1);restoreSave(sold);
  }
});

test("v165 generated Cookfire rewards remain native and never create stock upon sale",()=>{
  for(const copies of [1,3]){
    let s=cookfireFixture(copies,6,S15_V165_ROSTER_VERSION);
    s=templeActivate(s,s.players[0].board.find(c=>c.definitionId==="BG35_801")!.instanceId);
    const cards=s.players[0].hand.filter(c=>c.definitionId===S15_GENERATED_SURPRISE_ID);
    assert.equal(cards.length,copies===3?2:1);
    assert.ok(cards.every(c=>c.kind==="minion"&&c.poolCopies===0&&c.divineShield));
    s=restoreSave(s);
    for(const card of cards){
      s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:card.instanceId});
      s=gameReducer(s,{type:"SELL_MINION",boardIndex:s.players[0].board.findIndex(c=>c.instanceId===card.instanceId)});
      assert.ok(!Object.hasOwn(s.pool,S15_GENERATED_SURPRISE_ID));
      s=restoreSave(s);
    }
  }
});

test("v165 genuine Surprise wildcard triple returns only the two physical Elemental stocks",()=>{
  let s=cookfireFixture(1,7,S15_V165_ROSTER_VERSION);
  s=engineerAdd(s,S15_DRIFTAWAY_DJINNI_ID);s=buyCopies(s,S15_DRIFTAWAY_DJINNI_ID);
  const t=s.players[0].board.find(c=>c.definitionId==="BG35_801")!;
  for(const [key,marker] of V117_KEYWORDS){t[key]=key!=="resilient";delete t[marker];}
  s=templeActivate(s,t.instanceId);
  const gold=s.players[0].hand.find(c=>c.definitionId===S15_DRIFTAWAY_DJINNI_ID&&c.kind==="minion"&&c.golden);
  assert.ok(gold?.kind==="minion");assert.equal(gold.poolCopies,2);
  assert.ok(!Object.hasOwn(s.pool,S15_GENERATED_SURPRISE_ID));
  const bad=structuredClone(s);const badGold=bad.players[0].hand.find(c=>c.instanceId===gold.instanceId)!;
  assert.ok(badGold.kind==="minion");badGold.poolCopiesByDefinitionId={[S15_GENERATED_SURPRISE_ID]:1,[S15_DRIFTAWAY_DJINNI_ID]:1};
  assert.equal(normalizePersistedGameState(bad),null);
  s=restoreSave(s);s=playMinion(s,S15_DRIFTAWAY_DJINNI_ID);
  s=gameReducer(s,{type:"SELL_MINION",boardIndex:s.players[0].board.findIndex(c=>c.instanceId===gold.instanceId)});
  assert.equal(s.pool[S15_DRIFTAWAY_DJINNI_ID],2);
  assert.ok(!Object.hasOwn(s.pool,S15_GENERATED_SURPRISE_ID));restoreSave(s);
});

test("v165 rejects fabricated shared ownership in generated hand, board or ghost snapshot",()=>{
  let s=cookfireFixture(1,6,S15_V165_ROSTER_VERSION);
  s=templeActivate(s,s.players[0].board.find(c=>c.definitionId==="BG35_801")!.instanceId);
  const reward=s.players[0].hand.find(c=>c.definitionId===S15_GENERATED_SURPRISE_ID)!;
  assert.ok(reward.kind==="minion");
  for(const field of ["hand","board","ghostHand"] as const){
    const bad=structuredClone(s);const p=bad.players[0];p.hand=p.hand.filter(c=>c.instanceId!==reward.instanceId);
    p[field].push({...reward,poolCopies:1});assert.equal(normalizePersistedGameState(bad),null);
  }
  const bad=structuredClone(s);const card=bad.players[0].hand.find(c=>c.instanceId===reward.instanceId)!;
  assert.ok(card.kind==="minion");card.poolCopiesOnPurchase=1;
  assert.equal(normalizePersistedGameState(bad),null);
});

test("v165 ordinary sixth-tier discover does not use Surprise even with fabricated stock",()=>{
  let s=eligibleRotationState(S15_CRAFTY_COOKFIRE_ID,S15_V165_ROSTER_VERSION);
  s.players[0].heroPowerId=null;s.players[0].trinketIds=[];s.lobbySystemsEnabled=false;s.systemEventId=null;
  // Earn a native tier-6 reward with a legal tier-5 triple.
  s=refreshOnly(s,S15_CRAFTY_COOKFIRE_ID,3,5);
  for(let i=0;i<3;i++)s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});
  s=playMinion(s,S15_CRAFTY_COOKFIRE_ID);
  const reward=s.players[0].hand.find(c=>c.kind==="tripleReward")!;
  assert.equal(reward.tier,6);
  for(const k of Object.keys(s.pool))s.pool[k]=0;
  // Deliberate hostile in-memory stock: roster membership still blocks discovery.
  s.pool[S15_GENERATED_SURPRISE_ID]=3;s.pool[S15_DESERT_DUELIST_ID]=2;
  s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:reward.instanceId});
  const pending=s.pendingInteraction;assert.ok(pending?.kind==="discover");
  assert.deepEqual(pending.options.map(c=>c.definitionId),[S15_DESERT_DUELIST_ID]);
});

test("v166 Geopriestess is the only new ordinary pool key, normal/golden print and old version isolation",()=>{
  const d=getMinionDefinition(S15_VOIDTOUCHED_GEOPRIESTESS_ID);
  assert.deepEqual([d.cardId,d.goldenCardId,d.name,d.tier,d.tribe,d.attack,d.health,d.afterFriendlyGainsBonusKeywordBloodGems],
    ["BG37_034","BG37_034_G","虚触大地祭司",5,"quilboar",6,7,{count:2}]);
  assert.match(d.goldenDescription!,/各使用4张/);
  const seed=eligibleRotationState(S15_VOIDTOUCHED_GEOPRIESTESS_ID,S15_V166_ROSTER_VERSION).seed;
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(seed,undefined,season,S15_V165_ROSTER_VERSION),now=createGame(seed,undefined,season,S15_V166_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[S15_VOIDTOUCHED_GEOPRIESTESS_ID]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)),[]);
    assert.deepEqual(now.spellPool,old.spellPool);assert.equal(now.pool[S15_VOIDTOUCHED_GEOPRIESTESS_ID]>0,now.activeTribes.includes("quilboar"));
    assert.ok(!Object.hasOwn(now.pool,S15_GENERATED_SURPRISE_ID));restoreSave(old);restoreSave(now);
    old.pool[S15_VOIDTOUCHED_GEOPRIESTESS_ID]=0;assert.equal(normalizePersistedGameState(old),null);
    delete now.pool[S15_VOIDTOUCHED_GEOPRIESTESS_ID];assert.equal(normalizePersistedGameState(now),null);
  }
});
function geopriestessFixture(copies=1):GameState{
  let s=eligibleRotationState(S15_VOIDTOUCHED_GEOPRIESTESS_ID,S15_V166_ROSTER_VERSION);
  s.players[0].heroPowerId=null;s.players[0].trinketIds=[];s.lobbySystemsEnabled=false;s.systemEventId=null;
  s=engineerAdd(s,S15_VOIDTOUCHED_GEOPRIESTESS_ID,copies);s=engineerAdd(s,S15_TEMPLE_KEEPER_ID);s=engineerAdd(s,"BG35_801");
  s.round=9;s.players[0].bloodGemAttack=2;s.players[0].bloodGemHealth=3;
  for(const c of s.players[0].board)if(c.definitionId!==S15_TEMPLE_KEEPER_ID)for(const [k,marker] of V117_KEYWORDS){c[k]=false;delete c[marker];}
  return restoreSave(s);
}
test("v166 actual normal/golden Geopriestess casts 2/4 real gems per fresh keyword, excludes self but includes recipient regardless of tribe",()=>{
  for(const copies of [1,3])for(const selfTarget of [false,true]){
    let s=geopriestessFixture(copies);s=buyCopies(s,"BG35_801");
    const p=s.players[0],priest=p.board.find(c=>c.definitionId===S15_VOIDTOUCHED_GEOPRIESTESS_ID)!,target=selfTarget?priest:templeTarget(s),before=JSON.stringify(s);
    const rows:import("../lib/game/engine.ts").AiBonusKeywordGainReceipt[]=[];
    const action={type:"ACTIVATE_MINION" as const,sourceInstanceId:templeSource(s).instanceId,targetInstanceId:target.instanceId};
    const result=gameTransitionWithBonusKeywordGainDiagnostics(s,action,r=>rows.push(r));
    assert.ok(result.accepted);assert.deepEqual(result.state,gameReducer(s,action));assert.equal(JSON.stringify(s),before);
    assert.equal(rows.filter(r=>r.origin==="temple").length,2);
    const n=copies===3?8:4;
    for(const c of p.board){const x=result.state.players[0].board.find(b=>b.instanceId===c.instanceId)!;const k=c===priest?0:n;
      assert.deepEqual([x.attack-c.attack,x.health-c.health,x.bloodGemAttack-c.bloodGemAttack,x.bloodGemHealth-c.bloodGemHealth],[2*k,3*k,2*k,3*k]);}
    assert.deepEqual(result.state.players[0].hand,p.hand);assert.deepEqual(result.state.players[1].board,s.players[1].board);
    s=restoreSave(result.state);assert.equal(gameReducer(s,action),s);
  }
});
test("v166 actual Gem-triggered Pufferfisher fresh Venomous is queued once; no duplicate on subsequent gems",()=>{
  let s=geopriestessFixture();s=engineerAdd(s,"BG25_039");
  const p=s.players[0],target=templeTarget(s),puffer=p.board.find(c=>c.definitionId==="BG25_039")!,priest=p.board.find(c=>c.definitionId===S15_VOIDTOUCHED_GEOPRIESTESS_ID)!;
  for(const [k,marker] of V117_KEYWORDS){target[k]=k!=="resilient";delete target[marker];}
  puffer.venomous=false;delete puffer.temporaryVenomous;
  const before=p.board.map(c=>({id:c.instanceId,a:c.bloodGemAttack,h:c.bloodGemHealth}));
  const rows:import("../lib/game/engine.ts").AiBonusKeywordGainReceipt[]=[];
  const action={type:"ACTIVATE_MINION" as const,sourceInstanceId:templeSource(s).instanceId,targetInstanceId:target.instanceId};
  const result=gameTransitionWithBonusKeywordGainDiagnostics(s,action,r=>rows.push(r));
  assert.deepEqual(result.state,gameReducer(s,action));assert.equal(rows.filter(r=>r.targetId===target.instanceId&&r.origin==="temple").length,1);
  assert.equal(rows.filter(r=>r.targetId===puffer.instanceId&&r.keyword==="venomous").length,1);
  for(const row of before){const c=result.state.players[0].board.find(x=>x.instanceId===row.id)!;const k=row.id===priest.instanceId?0:4;
    assert.deepEqual([c.bloodGemAttack-row.a,c.bloodGemHealth-row.h],[2*k,3*k]);}
  assert.ok(result.state.players[0].board.find(c=>c.instanceId===puffer.instanceId)?.venomous);restoreSave(result.state);
});
test("v166 seven AI seats legally activate Temple with Geopriestess for actual other-body gem growth",()=>{
  for(let seat=1;seat<=7;seat++){
    let s=geopriestessFixture();s.players[0].gold=0;s.players[0].freeRefreshes=0;s=bankerAllBots(s);
    if(seat!==1){const previous=s.players[1],actual=s.players[seat];
      Object.assign(actual,{alive:true,health:40,armor:0,board:previous.board,hand:previous.hand,shop:previous.shop,spellShop:previous.spellShop,
        additionalSpellShop:previous.additionalSpellShop,gold:0,tavernTier:6,heroPowerId:null,trinketIds:[],freeRefreshes:0,bloodGemAttack:2,bloodGemHealth:3});
      Object.assign(previous,{alive:false,health:0,board:[],hand:[],shop:[],spellShop:null,additionalSpellShop:[]});}
    s.players[seat].bloodGemAttack=2;s.players[seat].bloodGemHealth=3;
    const rows:import("../lib/game/engine.ts").AiRecruitFlowRow[]=[];
    const result=advanceHeadlessGameWithRecruitFlowDiagnostics(s,r=>rows.push(r));assert.deepEqual(result,advanceHeadlessGame(s));
    const actual=rows.find(r=>r.seat==="player-"+seat)!;assert.ok(actual.activations?.some(r=>r.sourceDefinitionId===S15_TEMPLE_KEEPER_ID&&r.goldCost===0));
    for(const c of actual.before.board.filter(c=>c.definitionId!==S15_VOIDTOUCHED_GEOPRIESTESS_ID)){
      const x=actual.afterActions.board.find(b=>b.instanceId===c.instanceId);assert.ok(x&&x.stats>=c.stats+20,actual.profile);}
  }
});

test("v166 two distinct physical Geopriestesses observe the same event independently, each excludes only itself",()=>{
  let s=geopriestessFixture();s=engineerAdd(s,S15_VOIDTOUCHED_GEOPRIESTESS_ID);
  const p=s.players[0],target=templeTarget(s);
  for(const [k,marker] of V117_KEYWORDS){target[k]=k!=="resilient";delete target[marker];}
  const before=p.board.map(c=>({id:c.instanceId,isPriest:c.definitionId===S15_VOIDTOUCHED_GEOPRIESTESS_ID,a:c.bloodGemAttack,h:c.bloodGemHealth}));
  const action={type:"ACTIVATE_MINION" as const,sourceInstanceId:templeSource(s).instanceId,targetInstanceId:target.instanceId};
  const next=gameReducer(s,action);assert.notEqual(next,s);
  for(const c of before){const after=next.players[0].board.find(x=>x.instanceId===c.id)!;const count=c.isPriest?2:4;
    assert.deepEqual([after.bloodGemAttack-c.a,after.bloodGemHealth-c.h],[count*2,count*3]);}
  restoreSave(next);
});

test("v166 Temple timing observer records actual keyword grants and exact synchronous Geopriestess gem pulses, no state drift",async()=>{
  const {advanceHeadlessGameWithTempleAcquisitionTimingDiagnostics}=await import("../lib/game/engine.ts");
  let s=geopriestessFixture();s.players[0].gold=0;s.players[0].freeRefreshes=0;s=bankerAllBots(s);
  s.players[1].bloodGemAttack=2;s.players[1].bloodGemHealth=3;
  const before=JSON.stringify(s),rows:import("../lib/game/engine.ts").AiTempleAcquisitionRow[]=[];
  const next=advanceHeadlessGameWithTempleAcquisitionTimingDiagnostics(s,row=>rows.push(row));
  assert.deepEqual(next,advanceHeadlessGame(s));assert.equal(JSON.stringify(s),before);
  const row=rows.find(r=>r.seat==="player-1")!;assert.ok(row);
  assert.equal(row.activations.length,1);
  const a=row.activations[0];assert.equal(a.actualTempleGains.length,2);assert.equal(new Set(a.actualTempleGains).size,2);
  assert.ok(a.native?.phase==="loop"||a.native?.phase==="final");
  assert.equal(a.beforePayoffs.length,1);assert.equal(a.beforePayoffs[0].definitionId,S15_VOIDTOUCHED_GEOPRIESTESS_ID);
  assert.equal(a.gemPulses.length,8);assert.ok(a.gemPulses.every(g=>g.sourceId===a.beforePayoffs[0].id&&g.targetId!==g.sourceId));
  assert.equal(a.gemPulses.reduce((n,g)=>n+g.gemAttackDelta+g.gemHealthDelta,0),40);
  const chosen=a.legalTargets.find(t=>t.id===a.targetId)!;assert.ok(chosen);assert.equal(chosen.freshCapacity,2);
  assert.equal(Math.max(...a.legalTargets.map(t=>t.freshCapacity)),2);
  assert.equal(chosen.id,[...a.legalTargets].filter(t=>t.nativeScore>0).sort((x,y)=>y.nativeScore-x.nativeScore||x.id.localeCompare(y.id))[0].id);
  assert.equal(a.purchasesBefore,0);assert.equal(row.purchases.length,0);assert.ok(row.afterEndTurn.board.some(c=>c.instanceId===a.beforePayoffs[0].id));
  const mutated=advanceHeadlessGameWithTempleAcquisitionTimingDiagnostics(s,r=>{r.activations.length=0;r.afterEndTurn.board.length=0;});
  assert.deepEqual(mutated,next);
});

const SLAB167="s15-BG34_950",SLAB_OLD="BG34_950";
function slab167Lobby(version:PlayableRosterVersion=S15_V167_ROSTER_VERSION){
  let s=createLobbyGame(55,undefined,FROSTLAMP_SEASON_ID,version);
  assert.equal(s.systemEventId,"system-event-norgannon");assert.ok(s.activeTribes.includes("elemental"));
  const offer=s.pendingInteraction;assert.ok(offer?.kind==="heroChoice");
  s=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:offer.interactionId,optionInstanceId:offer.optionIds[0]});
  const p=s.players[0];p.heroPowerId=null;p.trinketIds=[];p.spellShop=null;p.additionalSpellShop=[];
  return s;
}
function slab167Fixture(copies=1){
  let s=refreshOnly(slab167Lobby(),SLAB167,copies,7);
  assert.equal(s.players[0].shop.length,copies);
  for(let i=0;i<copies;i++)s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});
  s=playMinion(s,SLAB167);s.round=9;s.players[0].gold=10;
  s.players[0].hand=[];s.players[0].heroPowerId=null;s.players[0].spellShop=null;s.players[0].additionalSpellShop=[];
  return s;
}
const armSlab167=(s:GameState)=>gameReducer(s,{type:"ACTIVATE_MINION",sourceInstanceId:s.players[0].board.find(c=>c.definitionId===SLAB167)!.instanceId});
test("v167 replaces only the Tier 7 Slab identity, retains exact prior saved rules and excludes ordinary stock",()=>{
  const d=getMinionDefinition(SLAB167);
  assert.deepEqual([d.cardId,d.goldenCardId,d.tier,d.attack,d.health,d.collectible,d.activate],["BG34_950","BG34_950_G",7,10,10,false,{kind:"armSlabPurchase",cost:0}]);
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(55,undefined,season,S15_V166_ROSTER_VERSION),now=createGame(55,undefined,season,S15_V167_ROSTER_VERSION);
    assert.equal(old.pool[SLAB_OLD],0);assert.equal(now.pool[SLAB167],0);assert.equal(now.pool[SLAB_OLD],undefined);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[SLAB167]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)),[SLAB_OLD]);
    assert.deepEqual(now.spellPool,old.spellPool);restoreSave(old);restoreSave(now);
    const bad=structuredClone(now);bad.pool[SLAB167]=1;assert.equal(normalizePersistedGameState(bad),null);
  }
  assert.deepEqual(tierSevenDefinitionsForRosterVersion(S15_V167_ROSTER_VERSION).map(d=>d.id),tierSevenDefinitionsForRosterVersion(S15_V166_ROSTER_VERSION).map(d=>d.id===SLAB_OLD?SLAB167:d.id));
  assert.equal(slab167Lobby().pool[SLAB167],5);assert.equal(slab167Lobby(S15_V166_ROSTER_VERSION).pool[SLAB_OLD],5);
  assert.equal(refreshOnly(slab167Lobby(),SLAB167,1,6).players[0].shop.length,0);
});
test("v167 normal and Golden Slab require manual activation, add thirty then multiply the exact next purchase",()=>{
  for(const copies of [1,3]){
    let s=slab167Fixture(copies);
    const p=s.players[0],source=p.board.find(c=>c.definitionId===SLAB167)!;
    assert.equal(source.golden,copies===3);
    s=refreshOnly(s,"BG35_801",1,7);const first=s.players[0].shop[0];assert.ok(first);
    s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});
    const unarmed=s.players[0].hand.find(c=>c.instanceId===first.instanceId);assert.ok(unarmed?.kind==="minion");assert.equal(unarmed.attack,first.attack);
    s.players[0].hand=[];
    s=refreshOnly(s,"BG35_801",1,7);const target=s.players[0].shop[0];const before=s.players[0].gold;
    s=armSlab167(s);assert.equal(s.players[0].gold,before);
    const multiplier=copies===3?3:2;
    assert.deepEqual(s.players[0].slabPurchaseBuffs,{round:s.round,multipliers:[multiplier]});
    assert.ok(getMinionActivationQuote(s,s.players[0].id,source.instanceId)?.usedThisTurn);
    assert.equal(armSlab167(s),s);s=restoreSave(s);
    const view=createAiTrainingObservation(s,0);assert.deepEqual(view.own.slabPurchaseBuffs,s.players[0].slabPurchaseBuffs);assert.equal(Reflect.set(view.own.slabPurchaseBuffs!.multipliers,"length",0),false);assert.equal(s.players[0].slabPurchaseBuffs!.multipliers.length,1);
    assert.equal(Object.hasOwn(createAiTrainingObservation(s,1).own,"slabPurchaseBuffs"),false);
    const bad=structuredClone(s);bad.players[0].slabPurchaseBuffs!.multipliers=[4 as 2];assert.equal(normalizePersistedGameState(bad),null);
    s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});
    const bought=s.players[0].hand.find(c=>c.instanceId===target.instanceId);assert.ok(bought?.kind==="minion");
    assert.deepEqual([bought.attack,bought.health],[(target.attack+30)*multiplier,(target.health+30)*multiplier]);
    assert.equal(s.players[0].slabPurchaseBuffs,undefined);restoreSave(s);
  }
});
test("v167 player-bound enchant survives source sale, failed purchase and actual spell purchase, then expires on real turn end",()=>{
  let s=slab167Fixture();s=refreshOnly(s,"BG35_801",1,7);s=armSlab167(s);
  const source=s.players[0].board.find(c=>c.definitionId===SLAB167)!;
  const target=s.players[0].shop[0];s=gameReducer(s,{type:"SELL_MINION",boardIndex:s.players[0].board.findIndex(c=>c.instanceId===source.instanceId)});
  assert.ok(!s.players[0].board.some(c=>c.instanceId===source.instanceId));assert.ok(s.players[0].slabPurchaseBuffs);
  s.players[0].gold=0;assert.equal(gameReducer(s,{type:"BUY_MINION",shopIndex:0}),s);s.players[0].gold=10;
  const spell=bankerSpell(s,"tavern-spell-might-of-stormwind");s=gameReducer(s,{type:"BUY_TAVERN_SPELL",spellInstanceId:spell});
  assert.ok(s.players[0].hand.some(c=>c.instanceId===spell));assert.ok(s.players[0].slabPurchaseBuffs);
  s=restoreSave(s);s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});
  const card=s.players[0].hand.find(c=>c.instanceId===target.instanceId);assert.ok(card?.kind==="minion");assert.deepEqual([card.attack,card.health],[(target.attack+30)*2,(target.health+30)*2]);
  s=slab167Fixture();s=armSlab167(s);
  // Keep the board alive and avoid any end-of-turn card effect altering this proof.
  s.players[0].health=1000;s=gameReducer(s,{type:"END_TURN"});assert.equal(s.players[0].slabPurchaseBuffs,undefined);
  if(s.phase==="combat"){s=gameReducer(s,{type:"CONTINUE"});assert.equal(s.players[0].slabPurchaseBuffs,undefined);}
});
test("v167 native AI activates and buys the same real offer with inflated settled stats",async()=>{
  const {advanceHeadlessGameWithSlabDiagnostics}=await import("../lib/game/engine.ts");
  for(let seat=1;seat<8;seat++){
    let s=slab167Fixture();s=refreshOnly(s,"BG35_801",1,7);const h=s.players[0],b=s.players[seat],offer=h.shop[0];assert.ok(offer);
    Object.assign(b,{board:h.board,hand:[],shop:[offer],gold:3,tavernTier:7,heroPowerId:null,trinketIds:[],spellShop:null,additionalSpellShop:[],freeRefreshes:0});
    Object.assign(h,{board:[],hand:[],shop:[],gold:0,spellShop:null,additionalSpellShop:[],freeRefreshes:0});
    for(const other of s.players)if(other!==h&&other!==b)Object.assign(other,{alive:false,health:0,board:[],hand:[],shop:[],gold:0});
    for(const p of s.players)p.isHuman=false;
    const rows:import("../lib/game/engine.ts").AiRecruitFlowRow[]=[];
    const r=advanceHeadlessGameWithRecruitFlowDiagnostics(s,row=>rows.push(row));
    assert.deepEqual(r,advanceHeadlessGame(s));
    const row=rows.find(x=>x.seat===b.id)!;assert.ok(row);
    assert.equal(row.activations?.filter(x=>x.sourceDefinitionId===SLAB167).length,1);
    assert.equal(row.purchases.filter(x=>x.instanceId===offer.instanceId).length,1);
    const receipts:import("../lib/game/engine.ts").AiSlabPurchaseReceipt[]=[];
    const observed=advanceHeadlessGameWithSlabDiagnostics(s,x=>receipts.push(x));
    assert.deepEqual(observed,r);assert.equal(receipts.length,1);assert.deepEqual(receipts[0].multipliers,[2]);assert.equal(receipts[0].instanceId,offer.instanceId);
    assert.deepEqual([receipts[0].afterAttack,receipts[0].afterHealth],[(offer.attack+30)*2,(offer.health+30)*2]);
    const actual=r.players[seat].board.find(c=>c.instanceId===offer.instanceId);assert.ok(actual);
    assert.deepEqual([actual.attack,actual.health],[(offer.attack+30)*2,(offer.health+30)*2]);
    assert.equal(r.players[seat].slabPurchaseBuffs,undefined);
  }
});
test("v167 separate activations settle sequentially before true triple, with current local Elemental grant bonus",()=>{
  let s=slab167Fixture(3);
  s=refreshOnly(s,SLAB167,1,7);s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});s=playMinion(s,SLAB167);
  const [golden,ordinary]=s.players[0].board;assert.ok(golden.golden&&!ordinary.golden);
  s=gameReducer(s,{type:"ACTIVATE_MINION",sourceInstanceId:ordinary.instanceId});
  s=gameReducer(s,{type:"ACTIVATE_MINION",sourceInstanceId:golden.instanceId});
  assert.deepEqual(s.players[0].slabPurchaseBuffs?.multipliers,[2,3]);s=restoreSave(s);
  s.players[0].elementalGrantAttackBonus=2;s.players[0].elementalGrantHealthBonus=3;
  s=refreshOnly(s,"BG35_801",3,7);
  const target=s.players[0].shop[0],a=target.attack,h=target.health;
  s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});
  for(let i=0;i<2;i++)s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});
  const bought=s.players[0].hand.find(c=>c.definitionId==="BG35_801"&&c.kind==="minion"&&c.golden);
  assert.ok(bought?.kind==="minion");
  assert.deepEqual([bought.attack,bought.health],[((a+32)*2+32)*3+a,((h+33)*2+33)*3+h]);
  assert.equal(s.players[0].slabPurchaseBuffs,undefined);restoreSave(s);
});

test("v167 Slab fate observer captures the actual sale before an affordable physical purchase, without altering native decisions",async()=>{
  const {advanceHeadlessGameWithSlabFateDiagnostics}=await import("../lib/game/engine.ts");
  let s=slab167Fixture();
  for(const id of ["BG35_814","BGS_119","BG21_015","BG24_500","BG24_707","BG25_039"]){
    s=engineerAdd(s,id);
  }
  const h=s.players[0];assert.equal(h.board.length,7);
  const source=h.board.find(c=>c.definitionId===SLAB167)!;
  for(const card of h.board)if(card!==source){card.attack=100;card.health=100;}
  s=buyCopies(s,"BG35_801");
  const held=s.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId==="BG35_801");assert.ok(held?.kind==="minion");
  held.attack=300;held.health=300;
  s=refreshOnly(s,"BG31_816",1,6);const a=s.players[0],b=s.players[1],offer=a.shop[0];assert.ok(offer);
  offer.attack=400;offer.health=400;s.round=12;
  Object.assign(b,{board:a.board,hand:[held],shop:[offer],gold:3,tavernTier:6,heroPowerId:null,trinketIds:[],spellShop:null,additionalSpellShop:[],freeRefreshes:0});
  Object.assign(a,{board:[],hand:[],shop:[],gold:0,spellShop:null,additionalSpellShop:[],freeRefreshes:0});
  for(const other of s.players)if(other!==a&&other!==b)Object.assign(other,{alive:false,health:0,board:[],hand:[],shop:[],gold:0});
  for(const player of s.players)player.isHuman=false;
  const rows:import("../lib/game/engine.ts").AiSlabFateRow[]=[];
  const observed=advanceHeadlessGameWithSlabFateDiagnostics(s,row=>rows.push(row));
  assert.deepEqual(observed,advanceHeadlessGame(s));
  const row=rows.find(r=>r.seat===b.id)!;assert.ok(row);
  const sale=row.slabSales.find(x=>x.sourceId===source.instanceId);assert.ok(sale);
  assert.equal(sale.usable,true);assert.equal(sale.usedThisTurn,false);assert.equal(sale.pendingBefore,0);
  assert.ok(sale.afterOffers.some(o=>o.id===offer.instanceId&&o.canBuy&&o.safe));
  const later=row.purchases.slice(sale.purchasesBefore).find(p=>p.kind==="minion");assert.equal(later?.instanceId,offer.instanceId);
  assert.equal(row.receipts.length,0);assert.ok(row.afterEnd.board.some(c=>c.instanceId===offer.instanceId));
  const battle=observed.lastRoundBattles.find(i=>i.round===row.round&&(i.playerAId===row.seat||(!i.isGhost&&i.playerBId===row.seat)));
  assert.ok(battle);const {summarizeSlabFate}=await import("../scripts/diagnose-ai-slab-fate-v1.ts");
  const report=summarizeSlabFate([{seed:1,stratum:"unconditional",event:null,elemental:true,steps:1,allRows:1,sha256:"controlled",rows:[{...row,battle:true,ghost:battle.isGhost,battleIds:battle.initialBoards[row.seat].map(c=>c.instanceId)}]}]);
  assert.equal(report.strictSale,1);assert.equal(report.saleGate,false);
  const mutated=advanceHeadlessGameWithSlabFateDiagnostics(s,r=>{r.slabSales.length=0;r.afterEnd.board.length=0;});
  assert.deepEqual(mutated,observed);
});
test("v167 Slab fate observer keeps actual blocked full-board held choices separate from sale receipts",async()=>{
  const {advanceHeadlessGameWithSlabFateDiagnostics}=await import("../lib/game/engine.ts");
  let s=slab167Fixture();
  const p=s.players[0],slab=p.board.shift()!;p.hand.push(slab);
  for(const id of ["BG35_814","BGS_119","BG21_015","BG24_500","BG24_707","BG25_039","BG35_801"])s=engineerAdd(s,id);
  const a=s.players[0];assert.equal(a.board.length,7);assert.ok(a.hand.some(c=>c.instanceId===slab.instanceId));
  for(const card of a.board){card.attack=200;card.health=200;}
  s=refreshOnly(s,"BG31_816",1,6);const human=s.players[0],b=s.players[1];s.round=12;
  Object.assign(b,{board:human.board,hand:[slab],shop:human.shop,gold:3,tavernTier:6,heroPowerId:null,trinketIds:[],spellShop:null,additionalSpellShop:[],freeRefreshes:0});
  Object.assign(human,{board:[],hand:[],shop:[],gold:0,spellShop:null,additionalSpellShop:[],freeRefreshes:0});
  for(const other of s.players)if(other!==human&&other!==b)Object.assign(other,{alive:false,health:0,board:[],hand:[],shop:[],gold:0});
  for(const player of s.players)player.isHuman=false;
  const rows:import("../lib/game/engine.ts").AiSlabFateRow[]=[];
  const observed=advanceHeadlessGameWithSlabFateDiagnostics(s,r=>rows.push(r));assert.deepEqual(observed,advanceHeadlessGame(s));
  const row=rows.find(r=>r.seat===b.id)!;assert.ok(row);
  assert.ok(row.handWindows.some(w=>w.id===slab.instanceId&&w.eligible&&w.boardSize===7&&w.native===null&&w.options.length>0&&w.options.every(o=>o.gain<w.margin)));
  assert.ok(row.afterEnd.hand.some(c=>c.id===slab.instanceId));assert.equal(row.slabSales.length,0);
});

test("v168 Tier 7 prints replace the exact old identities, keep prior saves and native shared pool access",()=>{
  const ids=[S15_CHAMPION_ID,S15_RAVAGER_ID], retired=["BG27_016","BG27_017"];
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(55,undefined,season,S15_V167_ROSTER_VERSION),now=createGame(55,undefined,season,S15_V168_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),ids);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)),retired);
    assert.deepEqual(now.spellPool,old.spellPool);restoreSave(old);restoreSave(now);
    for(const id of ids){
      assert.equal(now.pool[id],0);
      const bad=structuredClone(now);bad.pool[id]=1;assert.equal(normalizePersistedGameState(bad),null);
      const badOld=structuredClone(old);badOld.pool[id]=0;assert.equal(normalizePersistedGameState(badOld),null);
    }
  }
  assert.deepEqual(tierSevenDefinitionsForRosterVersion(S15_V168_ROSTER_VERSION).map(d=>d.id),tierSevenDefinitionsForRosterVersion(S15_V167_ROSTER_VERSION).map(d=>d.id===retired[0]?ids[0]:d.id===retired[1]?ids[1]:d.id));
  const cases=[{id:ids[0],tribe:"demon",stats:[12,12]}, {id:ids[1],tribe:"dragon",stats:[11,11]}] as const;
  for(const {id,tribe,stats} of cases){
    const lobby=Array.from({length:150},(_,i)=>createLobbyGame(i+1,undefined,FROSTLAMP_SEASON_ID,S15_V168_ROSTER_VERSION)).find(s=>s.systemEventId==="system-event-norgannon"&&s.activeTribes.includes(tribe));
    assert.ok(lobby);const offer=lobby.pendingInteraction;assert.ok(offer?.kind==="heroChoice");
    let state=gameReducer(lobby,{type:"RESOLVE_INTERACTION",interactionId:offer.interactionId,optionInstanceId:offer.optionIds[0]});
    assert.equal(state.pool[id],5);
    state.players[0].heroPowerId=null;state.players[0].heroPowerCounters={};state.players[0].trinketIds=[];
    assert.equal(refreshOnly(structuredClone(state),id,1,6).players[0].shop.length,0);
    state=refreshOnly(state,id,3,7);
    assert.equal(state.players[0].shop.length,3);
    assert.deepEqual([state.players[0].shop[0].attack,state.players[0].shop[0].health],stats);
    for(let i=0;i<3;i++)state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
    const golden=state.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===id);assert.ok(golden?.kind==="minion"&&golden.golden);
    assert.deepEqual([golden.attack,golden.health],stats.map(x=>x*2));
    state.round=9;state.players[0].gold=10;state.players[0].spellShop=null;state.players[0].additionalSpellShop=[];
    restoreSave(state);
  }
});

test("v169 Kodo replaces only the historical Tier 7 identity, respects native shop and save boundaries",()=>{
  const id=S15_KODO_ID,oldId="BG34_322";
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(55,undefined,season,S15_V168_ROSTER_VERSION),now=createGame(55,undefined,season,S15_V169_ROSTER_VERSION);
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[id]);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)),[oldId]);
    assert.deepEqual(now.spellPool,old.spellPool);restoreSave(old);restoreSave(now);
    assert.equal(now.pool[id],0);const bad=structuredClone(now);bad.pool[id]=1;assert.equal(normalizePersistedGameState(bad),null);
    const badOld=structuredClone(old);badOld.pool[id]=0;assert.equal(normalizePersistedGameState(badOld),null);
  }
  assert.deepEqual(tierSevenDefinitionsForRosterVersion(S15_V169_ROSTER_VERSION).map(d=>d.id),tierSevenDefinitionsForRosterVersion(S15_V168_ROSTER_VERSION).map(d=>d.id===oldId?id:d.id));
  const lobby=Array.from({length:50},(_,i)=>createLobbyGame(1000003+i*7919,undefined,FROSTLAMP_SEASON_ID,S15_V169_ROSTER_VERSION)).find(s=>s.systemEventId==="system-event-norgannon"&&s.activeTribes.includes("beast"));
  assert.ok(lobby);const offer=lobby.pendingInteraction;assert.ok(offer?.kind==="heroChoice");
  let state=gameReducer(lobby,{type:"RESOLVE_INTERACTION",interactionId:offer.interactionId,optionInstanceId:offer.optionIds[0]});
  assert.equal(state.pool[id],5);state.players[0].heroPowerId=null;state.players[0].heroPowerCounters={};state.players[0].trinketIds=[];
  assert.equal(refreshOnly(structuredClone(state),id,1,6).players[0].shop.length,0);
  state=refreshOnly(state,id,3,7);assert.equal(state.players[0].shop.length,3);
  assert.deepEqual([state.players[0].shop[0].attack,state.players[0].shop[0].health],[15,30]);
  for(let i=0;i<3;i++)state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
  const golden=state.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===id);assert.ok(golden?.kind==="minion"&&golden.golden);
  assert.deepEqual([golden.attack,golden.health],[30,60]);state.round=9;state.players[0].gold=10;
  state.players[0].spellShop=null;state.players[0].additionalSpellShop=[];restoreSave(state);
  state=playMinion(state,id);state=refreshOnly(state,"BG35_801",1,7);
  state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});state=playMinion(state,"BG35_801");
  const recruit=state.players[0].board.find(c=>c.definitionId==="BG35_801")!;
  assert.deepEqual([recruit.attack,recruit.health],[2,3],"recruitment does not trigger combat observer");
  restoreSave(state);
});

test("v170 removes exactly twelve confirmed Beast/dual-Beast retirees from all new season pools, without changing spell or Tier 7 definitions",()=>{
  for(const season of [undefined,FROSTLAMP_SEASON_ID,FROSTLAMP_V1_SEASON_ID]){
    const old=createGame(0x17001,undefined,season,S15_V169_ROSTER_VERSION),now=createGame(0x17001,undefined,season,S15_V170_ROSTER_VERSION);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)).sort(),[...S15_V170_RETIRED_MINION_IDS].sort());
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[]);
    assert.deepEqual(old.spellPool,now.spellPool);
    assert.deepEqual(tierSevenDefinitionsForRosterVersion(S15_V170_ROSTER_VERSION),tierSevenDefinitionsForRosterVersion(S15_V169_ROSTER_VERSION));
    for(const id of S15_V170_RETIRED_MINION_IDS){assert.ok(getMinionDefinition(id));const forged=structuredClone(now);forged.pool[id]=0;assert.equal(normalizePersistedGameState(forged),null);}
    restoreSave(old);restoreSave(now);
  }
});
test("v170 historical normal/golden Beast retirees retain native acquisition/three copies and old save; forged v170 owned prints rejected",()=>{
  for(const id of S15_V170_RETIRED_MINION_IDS)for(const copies of [1,3]){
    let old=Array.from({length:32},(_,i)=>createGame(0x17000+i*65537,undefined,FROSTLAMP_SEASON_ID,S15_V169_ROSTER_VERSION)).find(s=>s.pool[id]>0);
    assert.ok(old);old.players[0].heroPowerId=null;old.players[0].trinketIds=[];old.lobbySystemsEnabled=false;old.systemEventId=null;
    old=engineerAdd(old,id,copies);const owned=[...old.players[0].board,...old.players[0].hand].filter(c=>c.kind==="minion"&&c.definitionId===id);
    assert.equal(owned.length,1);assert.equal(owned[0].kind==="minion"&&owned[0].golden,copies===3);restoreSave(old);
    const forged=structuredClone(old);forged.contentVersion=S15_V170_ROSTER_VERSION;for(const retired of S15_V170_RETIRED_MINION_IDS)delete forged.pool[retired];
    assert.equal(normalizePersistedGameState(forged),null);
  }
});
test("v170 current Beast lobby has positive ordinary stock in each tier and native shop never draws retirees",()=>{
  const n=Array.from({length:60},(_,i)=>createLobbyGame(1000003+i*7919,undefined,FROSTLAMP_SEASON_ID,S15_V170_ROSTER_VERSION)).find(s=>s.activeTribes.includes("beast")&&s.activeTribes.length===5);
  assert.ok(n);const choice=n.pendingInteraction;assert.ok(choice?.kind==="heroChoice");let s=gameReducer(n,{type:"RESOLVE_INTERACTION",interactionId:choice.interactionId,optionInstanceId:choice.optionIds[0]});
  const positive=Object.entries(s.pool).filter(([id,count])=>count>0&&getMinionDefinition(id).tribes?.includes("beast"));for(let tier=1;tier<=6;tier++)assert.ok(positive.some(([id])=>getMinionDefinition(id).tier===tier),"empty Beast tier "+tier);
  restoreSave(s); // natural lobby, before isolated shop probes
  s=createGame(n.seed,undefined,FROSTLAMP_SEASON_ID,S15_V170_ROSTER_VERSION);
  s.players[0].tavernTier=6;
  for(let i=0;i<30;i++){s.players[0].gold=10;s=gameReducer(s,{type:"REFRESH_SHOP"});assert.ok(s.players[0].shop.length>0&&!s.players[0].shop.some(c=>isV170RetiredMinion(c.definitionId)));}
  restoreSave(s);
});

test("v170 blocks coupled Rylak Portrait choice without spending and old v169 still grants actual historical minion",()=>{
  const id="lesser-trinket-bg35-magicitem-834";
  for(const version of [S15_V169_ROSTER_VERSION,S15_V170_ROSTER_VERSION] as const){
    const s=createGame(0x17020,undefined,FROSTLAMP_SEASON_ID,version),p=s.players[0];p.gold=10;s.round=6;
    s.pendingInteraction={kind:"trinketChoice",interactionId:"v170-portrait-source",playerId:p.id,sourceInstanceId:"v170-portrait",trinketTier:"lesser",optionIds:[id]};
    const next=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:"v170-portrait-source",optionInstanceId:id});
    if(version===S15_V169_ROSTER_VERSION){assert.ok(next.players[0].trinketIds.includes(id));assert.ok(next.players[0].hand.some(c=>c.definitionId==="BG26_801"));}
    else {assert.deepEqual(next,s);assert.equal(next.players[0].gold,10);assert.ok(!next.players[0].hand.some(c=>c.definitionId==="BG26_801"));}
  }
  const forged=createGame(0x17021,undefined,FROSTLAMP_SEASON_ID,S15_V170_ROSTER_VERSION);forged.players[0].trinketIds=[id];forged.players[0].trinketCounters={[id]:0};assert.equal(normalizePersistedGameState(forged),null);
});

test("v171 removes exactly five confirmed Elemental/dual-Elemental retirees from all new season pools, without changing spell or Tier 7 definitions",()=>{
  for(const season of [undefined,FROSTLAMP_SEASON_ID,FROSTLAMP_V1_SEASON_ID]){
    const old=createGame(0x17101,undefined,season,S15_V170_ROSTER_VERSION),now=createGame(0x17101,undefined,season,S15_V171_ROSTER_VERSION);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)).sort(),[...S15_V171_RETIRED_MINION_IDS].sort());
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[]);
    assert.deepEqual(old.spellPool,now.spellPool);
    assert.deepEqual(tierSevenDefinitionsForRosterVersion(S15_V171_ROSTER_VERSION),tierSevenDefinitionsForRosterVersion(S15_V170_ROSTER_VERSION));
    for(const id of S15_V171_RETIRED_MINION_IDS){assert.ok(getMinionDefinition(id));const forged=structuredClone(now);forged.pool[id]=0;assert.equal(normalizePersistedGameState(forged),null);}
    restoreSave(old);restoreSave(now);
  }
});
test("v171 historical normal/golden Elemental retirees retain native acquisition/three copies and old save; forged v171 owned prints rejected",()=>{
  for(const id of S15_V171_RETIRED_MINION_IDS)for(const copies of [1,3]){
    let old=Array.from({length:32},(_,i)=>createGame(0x17100+i*65537,undefined,FROSTLAMP_SEASON_ID,S15_V170_ROSTER_VERSION)).find(s=>s.pool[id]>0);
    assert.ok(old);old.players[0].heroPowerId=null;old.players[0].trinketIds=[];old.lobbySystemsEnabled=false;old.systemEventId=null;
    old=engineerAdd(old,id,copies);const owned=[...old.players[0].board,...old.players[0].hand].filter(c=>c.kind==="minion"&&c.definitionId===id);
    assert.equal(owned.length,1);assert.equal(owned[0].kind==="minion"&&owned[0].golden,copies===3);restoreSave(old);
    const forged=structuredClone(old);forged.contentVersion=S15_V171_ROSTER_VERSION;for(const retired of S15_V171_RETIRED_MINION_IDS)delete forged.pool[retired];
    assert.equal(normalizePersistedGameState(forged),null);
  }
});
test("v171 current Elemental lobby has positive ordinary stock in each tier and native shop never draws retirees",()=>{
  const n=Array.from({length:60},(_,i)=>createLobbyGame(1000003+i*7919,undefined,FROSTLAMP_SEASON_ID,S15_V171_ROSTER_VERSION)).find(s=>s.activeTribes.includes("elemental")&&s.activeTribes.length===5);
  assert.ok(n);const choice=n.pendingInteraction;assert.ok(choice?.kind==="heroChoice");let s=gameReducer(n,{type:"RESOLVE_INTERACTION",interactionId:choice.interactionId,optionInstanceId:choice.optionIds[0]});
  const positive=Object.entries(s.pool).filter(([id,count])=>count>0&&getMinionDefinition(id).tribes?.includes("elemental"));for(let tier=1;tier<=6;tier++)assert.ok(positive.some(([id])=>getMinionDefinition(id).tier===tier),"empty Elemental tier "+tier);
  restoreSave(s); // natural lobby, before isolated shop probes
  s=createGame(n.seed,undefined,FROSTLAMP_SEASON_ID,S15_V171_ROSTER_VERSION);
  s.players[0].tavernTier=6;
  for(let i=0;i<30;i++){s.players[0].gold=10;s=gameReducer(s,{type:"REFRESH_SHOP"});assert.ok(s.players[0].shop.length>0&&!s.players[0].shop.some(c=>isV171RetiredMinion(c.definitionId)));}
  restoreSave(s);
});

test("v171 blocks the coupled Felemental portrait without spending; v170 still grants its historical minion",()=>{
  const id="lesser-trinket-bg32-magicitem-830",card="BG25_041";
  for(const version of [S15_V170_ROSTER_VERSION,S15_V171_ROSTER_VERSION] as const){
    const s=createGame(0x17120,undefined,FROSTLAMP_SEASON_ID,version),p=s.players[0];p.gold=10;s.round=6;
    s.pendingInteraction={kind:"trinketChoice",interactionId:"v171-portrait-source",playerId:p.id,sourceInstanceId:"v171-portrait",trinketTier:"lesser",optionIds:[id]};
    const next=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:"v171-portrait-source",optionInstanceId:id});
    if(version===S15_V170_ROSTER_VERSION){assert.ok(next.players[0].trinketIds.includes(id));assert.ok(next.players[0].hand.some(c=>c.definitionId===card));}
    else {assert.deepEqual(next,s);assert.equal(next.players[0].gold,10);assert.ok(!next.players[0].hand.some(c=>c.definitionId===card));assert.equal(normalizePersistedGameState(s),null);}
  }
  const forged=createGame(0x17121,undefined,FROSTLAMP_SEASON_ID,S15_V171_ROSTER_VERSION);forged.players[0].trinketIds=[id];forged.players[0].trinketCounters={[id]:0};assert.equal(normalizePersistedGameState(forged),null);
});

test("v172 removes exactly eight confirmed Mech retirees from all new season pools, without changing spell or Tier 7 definitions",()=>{
  for(const season of [undefined,FROSTLAMP_SEASON_ID,FROSTLAMP_V1_SEASON_ID]){
    const old=createGame(0x17201,undefined,season,S15_V171_ROSTER_VERSION),now=createGame(0x17201,undefined,season,S15_V172_ROSTER_VERSION);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)).sort(),[...S15_V172_RETIRED_MINION_IDS].sort());
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[]);
    assert.deepEqual(old.spellPool,now.spellPool);
    assert.deepEqual(tierSevenDefinitionsForRosterVersion(S15_V172_ROSTER_VERSION),tierSevenDefinitionsForRosterVersion(S15_V171_ROSTER_VERSION));
    for(const id of S15_V172_RETIRED_MINION_IDS){assert.ok(getMinionDefinition(id));const forged=structuredClone(now);forged.pool[id]=0;assert.equal(normalizePersistedGameState(forged),null);}
    restoreSave(old);restoreSave(now);
  }
});
test("v172 historical normal/golden Mech retirees retain native acquisition/three copies and old save; forged v172 owned prints rejected",()=>{
  for(const id of S15_V172_RETIRED_MINION_IDS)for(const copies of [1,3]){
    let old=Array.from({length:32},(_,i)=>createGame(0x17200+i*65537,undefined,FROSTLAMP_SEASON_ID,S15_V171_ROSTER_VERSION)).find(s=>s.pool[id]>0);
    assert.ok(old);old.players[0].heroPowerId=null;old.players[0].trinketIds=[];old.lobbySystemsEnabled=false;old.systemEventId=null;
    old=engineerAdd(old,id,copies);const owned=[...old.players[0].board,...old.players[0].hand].filter(c=>c.kind==="minion"&&c.definitionId===id);
    assert.equal(owned.length,1);assert.equal(owned[0].kind==="minion"&&owned[0].golden,copies===3);restoreSave(old);
    const forged=structuredClone(old);forged.contentVersion=S15_V172_ROSTER_VERSION;for(const retired of S15_V172_RETIRED_MINION_IDS)delete forged.pool[retired];
    assert.equal(normalizePersistedGameState(forged),null);
  }
});
test("v172 current Mech lobby has positive ordinary stock in each tier and native shop never draws retirees",()=>{
  const n=Array.from({length:60},(_,i)=>createLobbyGame(1000003+i*7919,undefined,FROSTLAMP_SEASON_ID,S15_V172_ROSTER_VERSION)).find(s=>s.activeTribes.includes("mech")&&s.activeTribes.length===5);
  assert.ok(n);const choice=n.pendingInteraction;assert.ok(choice?.kind==="heroChoice");let s=gameReducer(n,{type:"RESOLVE_INTERACTION",interactionId:choice.interactionId,optionInstanceId:choice.optionIds[0]});
  const positive=Object.entries(s.pool).filter(([id,count])=>count>0&&getMinionDefinition(id).tribes?.includes("mech"));for(let tier=1;tier<=6;tier++)assert.ok(positive.some(([id])=>getMinionDefinition(id).tier===tier),"empty Mech tier "+tier);
  restoreSave(s); // natural lobby, before isolated shop probes
  s=createGame(n.seed,undefined,FROSTLAMP_SEASON_ID,S15_V172_ROSTER_VERSION);
  s.players[0].tavernTier=6;
  for(let i=0;i<30;i++){s.players[0].gold=10;s=gameReducer(s,{type:"REFRESH_SHOP"});assert.ok(s.players[0].shop.length>0&&!s.players[0].shop.some(c=>isV172RetiredMinion(c.definitionId)));}
  restoreSave(s);
});

test("v172 blocks two removed Mech portraits; v171 retains each real historical grant",()=>{
  for(const [id,card] of [["greater-trinket-bg32-magicitem-283","BG28_741"],["greater-trinket-bg35-magicitem-740","BG35_342"]] as const){
    for(const version of [S15_V171_ROSTER_VERSION,S15_V172_ROSTER_VERSION] as const){
      const s=createGame(0x17220,undefined,FROSTLAMP_SEASON_ID,version),p=s.players[0];p.gold=10;s.round=9;
      s.pendingInteraction={kind:"trinketChoice",interactionId:"v172-portrait-source",playerId:p.id,sourceInstanceId:"v172-portrait",trinketTier:"greater",optionIds:[id]};
      const next=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:"v172-portrait-source",optionInstanceId:id});
      if(version===S15_V171_ROSTER_VERSION){assert.ok(next.players[0].trinketIds.includes(id));assert.ok(next.players[0].hand.some(c=>c.definitionId===card));}
      else {assert.deepEqual(next,s);assert.equal(next.players[0].gold,10);assert.ok(!next.players[0].hand.some(c=>c.definitionId===card));assert.equal(normalizePersistedGameState(s),null);}
    }
    const forged=createGame(0x17221,undefined,FROSTLAMP_SEASON_ID,S15_V172_ROSTER_VERSION);forged.players[0].trinketIds=[id];forged.players[0].trinketCounters={[id]:0};assert.equal(normalizePersistedGameState(forged),null);
  }
});

test("v173 removes exactly eight confirmed Murloc retirees from all new season pools, without changing spell or Tier 7 definitions",()=>{
  for(const season of [undefined,FROSTLAMP_SEASON_ID,FROSTLAMP_V1_SEASON_ID]){
    const old=createGame(0x17301,undefined,season,S15_V172_ROSTER_VERSION),now=createGame(0x17301,undefined,season,S15_V173_ROSTER_VERSION);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)).sort(),[...S15_V173_RETIRED_MINION_IDS].sort());
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[]);
    assert.deepEqual(old.spellPool,now.spellPool);
    assert.deepEqual(tierSevenDefinitionsForRosterVersion(S15_V173_ROSTER_VERSION),tierSevenDefinitionsForRosterVersion(S15_V172_ROSTER_VERSION));
    for(const id of S15_V173_RETIRED_MINION_IDS){assert.ok(getMinionDefinition(id));const forged=structuredClone(now);forged.pool[id]=0;assert.equal(normalizePersistedGameState(forged),null);}
    restoreSave(old);restoreSave(now);
  }
});
test("v173 historical normal/golden Murloc retirees retain native acquisition/three copies and old save; forged v173 owned prints rejected",()=>{
  for(const id of S15_V173_RETIRED_MINION_IDS)for(const copies of [1,3]){
    let old=Array.from({length:32},(_,i)=>createGame(0x17300+i*65537,undefined,FROSTLAMP_SEASON_ID,S15_V172_ROSTER_VERSION)).find(s=>s.pool[id]>0);
    assert.ok(old);old.players[0].heroPowerId=null;old.players[0].trinketIds=[];old.lobbySystemsEnabled=false;old.systemEventId=null;
    old=engineerAdd(old,id,copies);const owned=[...old.players[0].board,...old.players[0].hand].filter(c=>c.kind==="minion"&&c.definitionId===id);
    assert.equal(owned.length,1);assert.equal(owned[0].kind==="minion"&&owned[0].golden,copies===3);restoreSave(old);
    const forged=structuredClone(old);forged.contentVersion=S15_V173_ROSTER_VERSION;for(const retired of S15_V173_RETIRED_MINION_IDS)delete forged.pool[retired];
    assert.equal(normalizePersistedGameState(forged),null);
  }
});
test("v173 current Murloc lobby has positive ordinary stock in each tier and native shop never draws retirees",()=>{
  const n=Array.from({length:60},(_,i)=>createLobbyGame(1000003+i*7919,undefined,FROSTLAMP_SEASON_ID,S15_V173_ROSTER_VERSION)).find(s=>s.activeTribes.includes("murloc")&&s.activeTribes.length===5);
  assert.ok(n);const choice=n.pendingInteraction;assert.ok(choice?.kind==="heroChoice");let s=gameReducer(n,{type:"RESOLVE_INTERACTION",interactionId:choice.interactionId,optionInstanceId:choice.optionIds[0]});
  const positive=Object.entries(s.pool).filter(([id,count])=>count>0&&getMinionDefinition(id).tribes?.includes("murloc"));for(let tier=1;tier<=6;tier++)assert.ok(positive.some(([id])=>getMinionDefinition(id).tier===tier),"empty Murloc tier "+tier);
  restoreSave(s); // natural lobby, before isolated shop probes
  s=createGame(n.seed,undefined,FROSTLAMP_SEASON_ID,S15_V173_ROSTER_VERSION);
  s.players[0].tavernTier=6;
  for(let i=0;i<30;i++){s.players[0].gold=10;s=gameReducer(s,{type:"REFRESH_SHOP"});assert.ok(s.players[0].shop.length>0&&!s.players[0].shop.some(c=>isV173RetiredMinion(c.definitionId)));}
  restoreSave(s);
});

test("v173 preserves the three retired-but-coupled Mrrglton family cards and original Errgl Sticker rule",()=>{
  const ids=["BG35_140","BG35_141","BG35_142"];
  const id="lesser-trinket-bg35-magicitem-309";
  const s=Array.from({length:64},(_,i)=>createGame(0x17320+i*65537,undefined,FROSTLAMP_SEASON_ID,S15_V173_ROSTER_VERSION)).find(g=>ids.every(c=>g.pool[c]>0));
  assert.ok(s);const p=s.players[0];p.gold=10;s.round=6;
  s.pendingInteraction={kind:"trinketChoice",interactionId:"v173-sticker-source",playerId:p.id,sourceInstanceId:"v173-sticker",trinketTier:"lesser",optionIds:[id]};
  const next=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:"v173-sticker-source",optionInstanceId:id});
  assert.ok(next.players[0].trinketIds.includes(id));assert.ok(next.players[0].hand.some(c=>c.definitionId==="BG35_140"||c.definitionId==="BG35_141"));
  restoreSave(next);
});

function neutralV174Fixture():GameState {
  const state=createGame(0x17456,undefined,FROSTLAMP_SEASON_ID,S15_V174_ROSTER_VERSION);
  state.lobbySystemsEnabled=false;state.systemEventId=null;
  for(const p of state.players){p.heroPowerId=null;p.trinketIds=[];}
  return state;
}
function playCopiesV174(state:GameState,id:string,count=1):GameState {
  const result=buyCopies(state,id,count);
  let next=result;
  const playCount=count===3?1:count;
  for(let i=0;i<playCount;i++) next=playMinion(next,id);
  return next;
}
test("v174 replaces exactly two original neutral prints only in expanded Frostlamp; art and historical saves remain",()=>{
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(0x17456,undefined,season,S15_V173_ROSTER_VERSION);
    const now=createGame(0x17456,undefined,season,S15_V174_ROSTER_VERSION);
    const live=season===FROSTLAMP_SEASON_ID;
    assert.deepEqual(Object.keys(old.pool).filter(id=>!Object.hasOwn(now.pool,id)).sort(),live?["frostlamp-lantern-guide","frostlamp-night-navigator"]:[]);
    assert.deepEqual(Object.keys(now.pool).filter(id=>!Object.hasOwn(old.pool,id)).sort(),live?[FROSTLAMP_V174_GUIDE_ID,FROSTLAMP_V174_NAVIGATOR_ID]:[]);
    assert.deepEqual(restoreSave(old).pool,old.pool);
    assert.deepEqual(restoreSave(now).pool,now.pool);
    const future=structuredClone(old);future.pool[FROSTLAMP_V174_GUIDE_ID]=1;
    assert.equal(normalizePersistedGameState(future),null);
    if(live){const prior=structuredClone(now);prior.pool["frostlamp-lantern-guide"]=1;assert.equal(normalizePersistedGameState(prior),null);}
  }
  for(const [oldId,newId] of [["frostlamp-lantern-guide",FROSTLAMP_V174_GUIDE_ID],["frostlamp-night-navigator",FROSTLAMP_V174_NAVIGATOR_ID]]){
    const old=getMinionDefinition(oldId),current=getMinionDefinition(newId);
    assert.equal(current.cardId,old.cardId);
    assert.equal(current.tier,old.tier);
    assert.ok(readFileSync(new URL(`../public/season-art/${current.cardId}.webp`,import.meta.url)).length>0);
    const early=refreshOnly(neutralV174Fixture(),newId,1,current.tier-1);
    assert.equal(early.players[0].shop.length,0);
    const live=playCopiesV174(neutralV174Fixture(),newId);
    const oldState=createGame(0x17456,undefined,FROSTLAMP_SEASON_ID,S15_V173_ROSTER_VERSION);
    assert.equal(restoreSave(live).players[0].board[0].definitionId,newId);
    const forged=structuredClone(oldState);
    forged.players[0].board=live.players[0].board;
    assert.equal(normalizePersistedGameState(forged),null);
    const historical=playCopiesV174(oldState,oldId);
    assert.equal(restoreSave(historical).players[0].board[0].definitionId,oldId);
    const reverse=structuredClone(live);
    reverse.players[0].board=historical.players[0].board;
    assert.equal(normalizePersistedGameState(reverse),null);
  }
});

test("v174 quadratic Guide gives every other true neutral its squared growth up to cap, no mixed or All buff",()=>{
  for(const [count,copies] of [[0,1],[1,1],[2,1],[4,1],[6,1],[2,3],[6,3]]){
    let state=playCopiesV174(neutralV174Fixture(),FROSTLAMP_V174_GUIDE_ID,copies);
    const fillers=["frostlamp-snow-courier","frostlamp-pass-quartermaster","frostlamp-lodge-warden"];
    for(let i=0;i<count;i+=2)state=playCopiesV174(state,fillers[i/2],Math.min(2,count-i));
    if(count<=4) {
      // Genuine typed and All/dual entities (actual type, not associated tags).
      state=playCopiesV174(state,"BG32_111");
      const wildcard=state.players[0].board.at(-1)!;assert.deepEqual(wildcard.tribes,["all"]);
      if(count<=3)state=playCopiesV174(state,"BG27_005");
    }
    const source=state.players[0].board.find(c=>c.definitionId===FROSTLAMP_V174_GUIDE_ID)!;
    assert.equal(source.golden,copies===3);
    const before=new Map(state.players[0].board.map(c=>[c.instanceId,{attack:c.attack,health:c.health,eligible:c!==source&&isFrostlampTypeless(c)}]));
    const actualCount=[...before.values()].filter(c=>c.eligible).length;
    const expected=frostlampNeutralQuadraticGain(actualCount,4,copies===3?2:1);
    assert.equal(expected,Math.min(actualCount,4)**2*(copies===3?2:1));
    isolateMissionFight(state);
    const next=gameReducer(state,{type:"END_TURN"});
    for(const card of next.players[0].board){
      const prior=before.get(card.instanceId)!;
      if(prior.eligible)assert.deepEqual([card.attack-prior.attack,card.health-prior.health],[expected,expected],card.definitionId);
      else assert.deepEqual([card.attack-prior.attack,card.health-prior.health],[0,0],card.definitionId);
    }
  }
});

test("v174 Guide uses actual Drakkari repetitions without squaring the pulse count",()=>{
  let state=playCopiesV174(neutralV174Fixture(),FROSTLAMP_V174_GUIDE_ID,3);
  state=playCopiesV174(state,"BG26_ICC_901");
  state=playCopiesV174(state,"frostlamp-lodge-warden");
  const recipients=state.players[0].board.filter(c=>c.definitionId!==FROSTLAMP_V174_GUIDE_ID&&isFrostlampTypeless(c));
  assert.equal(recipients.length,2);
  const before=recipients.map(c=>({id:c.instanceId,attack:c.attack,health:c.health}));
  isolateMissionFight(state);
  const next=gameReducer(state,{type:"END_TURN"});
  for(const b of before){const c=next.players[0].board.find(m=>m.instanceId===b.id)!;assert.deepEqual([c.attack-b.attack,c.health-b.health],[16,16]);}
});

test("v174 Navigator buffs only actual neutral recipients on each real Tavern cast, including self and golden",()=>{
  for(const count of [1,3]){
    let state=playCopiesV174(neutralV174Fixture(),FROSTLAMP_V174_NAVIGATOR_ID,count);
    state=playCopiesV174(state,"frostlamp-lodge-warden");
    state=playCopiesV174(state,"BG32_111");
    const target=state.players[0].board.at(-1)!;
    assert.deepEqual(target.tribes,["all"]);
    state=buyMissionSpell(state,FROSTLAMP_KINDLING_SPELL_ID);
    const spell=state.players[0].hand.find(c=>c.definitionId===FROSTLAMP_KINDLING_SPELL_ID)!;
    const before=new Map(state.players[0].board.map(c=>[c.instanceId,{attack:c.attack,health:c.health,eligible:isFrostlampTypeless(c)}]));
    const next=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:spell.instanceId,targetInstanceId:target.instanceId});
    const expected=count===3?8:4;
    for(const c of next.players[0].board){
      const b=before.get(c.instanceId)!;const ownSpell=c.instanceId===target.instanceId?2:0;
      const delta=(b.eligible?expected:0)+ownSpell;
      assert.deepEqual([c.attack-b.attack,c.health-b.health],[delta,delta]);
    }
    assert.equal(next.players[0].tavernSpellsCastThisTurn,state.players[0].tavernSpellsCastThisTurn+1);
  }
});

test("v174 AI values a true-neutral engine on actual eligible allies, not All or a fake tribe",()=>{
  const state=playCopiesV174(neutralV174Fixture(),FROSTLAMP_V174_GUIDE_ID);
  const more=playCopiesV174(state,"frostlamp-lodge-warden",2);
  const human=more.players[0];human.tavernTier=5;
  const first=aiCompositionValue(human);
  const mixed=human.board.map(c=>c.definitionId==="frostlamp-lodge-warden"?{...c,tribe:"all" as const,tribes:["all" as const]}:c);
  assert.ok(first>aiCompositionValue(human,mixed));
  const both=playCopiesV174(more,FROSTLAMP_V174_NAVIGATOR_ID);
  const p=both.players[0];
  const untyped=aiCompositionValue(p);
  const onlyEngines=p.board.map(c=>c.definitionId==="frostlamp-lodge-warden"?{...c,tribe:"beast" as const,tribes:["beast" as const]}:c);
  assert.ok(untyped>aiCompositionValue(p,onlyEngines));
});

test("v174 actual AI buys a legal visible Guide and grows its established neutral board",()=>{
  let state=playCopiesV174(neutralV174Fixture(),"frostlamp-lodge-warden",2);
  state=playCopiesV174(state,"frostlamp-snow-courier");
  state=refreshOnly(state,FROSTLAMP_V174_GUIDE_ID,1,6);
  const human=state.players[0],ai=state.players[1];
  ai.board=human.board;human.board=[];ai.hand=[];human.hand=[];
  ai.shop=human.shop;human.shop=[];
  ai.spellShop=null;ai.additionalSpellShop=[];ai.gold=3;ai.health=40;ai.armor=0;ai.tavernTier=6;
  state.round=10;state.pendingInteraction=null;
  const offered=ai.shop[0],before=ai.board.map(c=>({id:c.instanceId,a:c.attack,h:c.health}));
  const result=gameReducer(state,{type:"END_TURN"}),real=result.players[1];
  assert.ok(real.board.some(c=>c.instanceId===offered.instanceId&&c.definitionId===FROSTLAMP_V174_GUIDE_ID));
  for(const b of before){const c=real.board.find(m=>m.instanceId===b.id)!;assert.deepEqual([c.attack-b.a,c.health-b.h],[9,9]);}
});

test("v174 actual AI spends a held Kindling with Navigator and gains the neutral-only engine pulse",()=>{
  let state=playCopiesV174(neutralV174Fixture(),FROSTLAMP_V174_NAVIGATOR_ID);
  state=playCopiesV174(state,"frostlamp-lodge-warden");
  state=buyMissionSpell(state,FROSTLAMP_KINDLING_SPELL_ID);
  const human=state.players[0],ai=state.players[1];
  ai.board=human.board;human.board=[];ai.hand=human.hand;human.hand=[];
  ai.shop=[];ai.spellShop=null;ai.additionalSpellShop=[];ai.gold=0;ai.health=40;ai.armor=0;ai.tavernTier=6;
  state.round=10;state.pendingInteraction=null;
  const before=ai.board.map(c=>({id:c.instanceId,a:c.attack,h:c.health})),castCount=ai.tavernSpellsCastThisTurn;
  const held=ai.hand.filter(c=>c.definitionId===FROSTLAMP_KINDLING_SPELL_ID).length;
  assert.ok(held>0);
  const result=gameReducer(state,{type:"END_TURN"}),real=result.players[1];
  assert.equal(real.tavernSpellsCastThisTurn,castCount+held);
  assert.ok(!real.hand.some(c=>c.definitionId===FROSTLAMP_KINDLING_SPELL_ID));
  const deltas=before.map(b=>{const c=real.board.find(m=>m.instanceId===b.id)!;return [c.attack-b.a,c.health-b.h];});
  assert.ok(deltas.every(([a,h])=>a===h&&a>=4*held));
  assert.equal(deltas.reduce((sum,[a])=>sum+a,0),10*held);
});

test("v174 Navigator resolves real combat Tavern Spell pulses only on living untyped minions",()=>{
  let state=playCopiesV174(neutralV174Fixture(),FROSTLAMP_V174_NAVIGATOR_ID);
  state=playCopiesV174(state,"frostlamp-lodge-warden");
  state=playCopiesV174(state,"BG34_921");
  state=playCopiesV174(state,"BG32_111");
  const human=state.players[0],navigator=human.board.find(c=>c.definitionId===FROSTLAMP_V174_NAVIGATOR_ID)!;
  const prior=new Map(human.board.map(c=>[c.instanceId,{eligible:isFrostlampTypeless(c),attack:c.attack,health:c.health}]));
  isolateMissionFight(state);
  Object.assign(state.players[1].board[0],{attack:0,health:1});
  const result=gameReducer(state,{type:"END_TURN"}),battle=result.lastBattle;
  assert.ok(battle);
  const casts=battle.events.filter(e=>e.type==="tavernSpellCast");
  assert.ok(casts.length>0);
  const pulses=battle.events.filter(e=>e.type==="buff"&&e.actorInstanceId===navigator.instanceId);
  assert.ok(pulses.length>0);
  for(const pulse of pulses){
    assert.equal(prior.get(pulse.targetInstanceId!)?.eligible,true);
    assert.deepEqual([pulse.attackDelta,pulse.healthDelta],[4,4]);
  }
  const settled=result.players[0].board.find(c=>c.instanceId===navigator.instanceId)!;
  assert.deepEqual([settled.attack,settled.health],[navigator.attack,navigator.health],"ordinary combat pulse is not an unconditional permanent buff");
});

test("v174 Navigator AI projection counts one eligible neutral beside the source, not adjacent distance",()=>{
  for(const copies of [1,3]){
    let state=playCopiesV174(neutralV174Fixture(),FROSTLAMP_V174_NAVIGATOR_ID,copies);
    state=playCopiesV174(state,"frostlamp-lodge-warden");
    const p=state.players[0],navigator=p.board[0],other=p.board[1];
    p.tavernTier=6;p.health=1000;p.gold=0;p.maxGold=10;p.hand=[];p.spellShop=null;p.additionalSpellShop=[];
    navigator.effectCounters={...navigator.effectCounters,goldSpendProgress:0};
    const trueNeutral=aiCompositionValue(p);
    for(const tribes of [["all"],["dragon","pirate"]] as const){
      const nonNeutral={...other,tribe:tribes[0],tribes:[...tribes]};
      const altered=aiCompositionValue(p,[navigator,nonNeutral]);
      // One generated Kindling at projected five spend, two if Golden.
      // Actual source still qualifies; only the ally's exact marginal is lost.
      const expected=(copies===3?16*2:8)*1.25;
      assert.equal(trueNeutral-altered,expected);
    }
  }
});

test("v178 removes exactly four confirmed Dragon retirees from all new season pools, without changing spell or Tier 7 definitions",()=>{
  for(const season of [undefined,FROSTLAMP_SEASON_ID,FROSTLAMP_V1_SEASON_ID]){
    const old=createGame(0x17801,undefined,season,S15_V177_ROSTER_VERSION),now=createGame(0x17801,undefined,season,S15_V178_ROSTER_VERSION);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)).sort(),[...S15_V178_RETIRED_MINION_IDS].sort());
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[]);
    assert.deepEqual(old.spellPool,now.spellPool);
    assert.deepEqual(tierSevenDefinitionsForRosterVersion(S15_V178_ROSTER_VERSION),tierSevenDefinitionsForRosterVersion(S15_V177_ROSTER_VERSION));
    for(const id of S15_V178_RETIRED_MINION_IDS){assert.ok(getMinionDefinition(id));const forged=structuredClone(now);forged.pool[id]=0;assert.equal(normalizePersistedGameState(forged),null);}
    restoreSave(old);restoreSave(now);
  }
});
test("v178 historical normal/golden Dragon retirees retain native acquisition/three copies and old save; forged v178 owned prints rejected",()=>{
  for(const id of S15_V178_RETIRED_MINION_IDS)for(const copies of [1,3]){
    let old=Array.from({length:32},(_,i)=>createGame(0x17800+i*65537,undefined,FROSTLAMP_SEASON_ID,S15_V177_ROSTER_VERSION)).find(s=>s.pool[id]>0);
    assert.ok(old);old.players[0].heroPowerId=null;old.players[0].trinketIds=[];old.lobbySystemsEnabled=false;old.systemEventId=null;
    old=engineerAdd(old,id,copies);const owned=[...old.players[0].board,...old.players[0].hand].filter(c=>c.kind==="minion"&&c.definitionId===id);
    assert.equal(owned.length,1);assert.equal(owned[0].kind==="minion"&&owned[0].golden,copies===3);restoreSave(old);
    const forged=structuredClone(old);forged.contentVersion=S15_V178_ROSTER_VERSION;for(const retired of S15_V178_RETIRED_MINION_IDS)delete forged.pool[retired];
    assert.equal(normalizePersistedGameState(forged),null);
  }
});
test("v178 current Dragon lobby has positive ordinary stock in each tier and native shop never draws retirees",()=>{
  const n=Array.from({length:60},(_,i)=>createLobbyGame(1000003+i*7919,undefined,FROSTLAMP_SEASON_ID,S15_V178_ROSTER_VERSION)).find(s=>s.activeTribes.includes("dragon")&&s.activeTribes.length===5);
  assert.ok(n);const choice=n.pendingInteraction;assert.ok(choice?.kind==="heroChoice");let s=gameReducer(n,{type:"RESOLVE_INTERACTION",interactionId:choice.interactionId,optionInstanceId:choice.optionIds[0]});
  const positive=Object.entries(s.pool).filter(([id,count])=>count>0&&getMinionDefinition(id).tribes?.includes("dragon"));for(let tier=1;tier<=6;tier++)assert.ok(positive.some(([id])=>getMinionDefinition(id).tier===tier),"empty Dragon tier "+tier);
  restoreSave(s); // natural lobby, before isolated shop probes
  s=createGame(n.seed,undefined,FROSTLAMP_SEASON_ID,S15_V178_ROSTER_VERSION);
  s.players[0].tavernTier=6;
  for(let i=0;i<30;i++){s.players[0].gold=10;s=gameReducer(s,{type:"REFRESH_SHOP"});assert.ok(s.players[0].shop.length>0&&!s.players[0].shop.some(c=>isV178RetiredMinion(c.definitionId)));}
  restoreSave(s);
});

const V179_SPELL_PAIRS=[[S15_V179_EASTERLY_WINDS_OLD_ID,S15_V179_EASTERLY_WINDS_ID],[S15_V179_WAVE_OF_GOLD_OLD_ID,S15_V179_WAVE_OF_GOLD_ID]] as const;
function v179Fixture(version:PlayableRosterVersion):GameState {
  const s=createGame(1407253,undefined,FROSTLAMP_SEASON_ID,version);s.round=9;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
  for(const p of s.players){p.heroPowerId=null;p.trinketIds=[];}return s;
}
function v179Cast(s:GameState,id:string):GameState{
  s=buyMissionSpell(s,id);
  const c=s.players[0].hand.find(c=>c.definitionId===id);assert.ok(c);
  return gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:c.instanceId});
}
test("v179 exactly replaces two ordinary Tavern spell prints, exclusive save identity and all mode parity",()=>{
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(0x17901,undefined,season,S15_V178_ROSTER_VERSION),now=createGame(0x17901,undefined,season,S15_V179_ROSTER_VERSION);
    assert.deepEqual(now.pool,old.pool);
    assert.deepEqual(Object.keys(old.spellPool).filter(id=>!Object.hasOwn(now.spellPool,id)).sort(),V179_SPELL_PAIRS.map(row=>row[0]).sort());
    assert.deepEqual(Object.keys(now.spellPool).filter(id=>!Object.hasOwn(old.spellPool,id)).sort(),V179_SPELL_PAIRS.map(row=>row[1]).sort());
    for(const [oldId,newId] of V179_SPELL_PAIRS){
      const a=getTavernSpellDefinition(oldId),b=getTavernSpellDefinition(newId);
      assert.deepEqual([a.cardId,a.tier,a.cost,a.effect,a.target],[b.cardId,b.tier,b.cost,b.effect,b.target]);
      assert.equal(tavernSpellIdForRoster(oldId,S15_V179_ROSTER_VERSION),newId);
      assert.equal(tavernSpellIdForRoster(newId,S15_V178_ROSTER_VERSION),oldId);
      const forged=structuredClone(now);forged.spellPool[oldId]=1;assert.equal(normalizePersistedGameState(forged),null);
      const forgedOld=structuredClone(old);forgedOld.spellPool[newId]=1;assert.equal(normalizePersistedGameState(forgedOld),null);
    }
    restoreSave(old);restoreSave(now);
  }
});
test("v179 Easterly Winds purchases actual print, snapshots cast bonus, applies one real payout per refresh and persists; v178 unchanged",()=>{
  for(const version of [S15_V178_ROSTER_VERSION,S15_V179_ROSTER_VERSION] as const){
    const current=version===S15_V179_ROSTER_VERSION,id=current?S15_V179_EASTERLY_WINDS_ID:S15_V179_EASTERLY_WINDS_OLD_ID;
    let s=v179Fixture(version);s.players[0].tavernSpellAttackBonus=2;s.players[0].tavernSpellHealthBonus=1;
    s=v179Cast(s,id);const expected={attack:(current?10:6)+2,health:(current?10:6)+1};
    assert.deepEqual(s.players[0].rideTheWindBuffs,[expected]);assert.equal(s.players[0].tavernSpellsCast,1);
    s=restoreSave(s);s.players[0].tavernSpellAttackBonus=99;s.players[0].tavernSpellHealthBonus=99;
    const d=getMinionDefinition("BG24_500");
    s=refreshOnly(s,d.id,1,6);assert.deepEqual([s.players[0].shop[0].attack,s.players[0].shop[0].health],[d.attack+expected.attack,d.health+expected.health]);
    s=refreshOnly(s,d.id,1,6);assert.deepEqual([s.players[0].shop[0].attack,s.players[0].shop[0].health],[d.attack+expected.attack,d.health+expected.health]);restoreSave(s);
  }
});
test("v179 Wave of Gold settles one normal pulse and exactly two golden pulses including current bonuses, no buff to hand or shop; v178 unchanged",()=>{
  for(const version of [S15_V178_ROSTER_VERSION,S15_V179_ROSTER_VERSION] as const){
    const current=version===S15_V179_ROSTER_VERSION,id=current?S15_V179_WAVE_OF_GOLD_ID:S15_V179_WAVE_OF_GOLD_OLD_ID;
    let s=v179Fixture(version);s=engineerAdd(s,"BG24_500",3);s=engineerAdd(s,"BG24_500");
    s.players[0].tavernSpellAttackBonus=2;s.players[0].tavernSpellHealthBonus=1;
    s=buyMissionSpell(s,id);
    s=buyCopies(s,"BG24_500");s=refreshOnly(s,"BG24_500",1,6);
    const held=s.players[0].hand.find(c=>c.kind==="minion")!,offer=s.players[0].shop[0];assert.ok(held?.kind==="minion"&&offer);
    const unrelated=[held.instanceId,offer.instanceId],unrelatedStats=[held.attack,held.health,offer.attack,offer.health];
    const before=s.players[0].board.map(c=>({id:c.instanceId,attack:c.attack,health:c.health,golden:c.golden}));
    const spell=s.players[0].hand.find(c=>c.definitionId===id);assert.ok(spell);
    s=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:spell.instanceId});
    for(const d of before){const c=s.players[0].board.find(c=>c.instanceId===d.id)!;const n=d.golden?2:1;assert.equal(c.attack-d.attack,5*n);assert.equal(c.health-d.health,(current?4:3)*n);}
    const afterHeld=s.players[0].hand.find(c=>c.instanceId===unrelated[0]),afterOffer=s.players[0].shop.find(c=>c.instanceId===unrelated[1]);assert.ok(afterHeld?.kind==="minion"&&afterOffer);
    assert.deepEqual([afterHeld.attack,afterHeld.health,afterOffer.attack,afterOffer.health],unrelatedStats);
    assert.equal(before.filter(c=>c.golden).length,1);assert.equal(s.players[0].tavernSpellsCast,1);restoreSave(s);
  }
});
test("v179 Bag of Whistles native direct spell routes through new print while preserving one cast and multiple refresh effects",()=>{
  for(const version of [S15_V178_ROSTER_VERSION,S15_V179_ROSTER_VERSION] as const){
    let s=v179Fixture(version);const id="greater-trinket-bg35-magicitem-850t",p=s.players[0];p.gold=20;
    s.pendingInteraction={kind:"trinketChoice",interactionId:"v179-whistles",playerId:p.id,sourceInstanceId:"source-v179-whistles",trinketTier:"greater",optionIds:[id]};
    s=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:"v179-whistles",optionInstanceId:id});
    const q=s.players[0],amount=version===S15_V179_ROSTER_VERSION?10:6;
    assert.deepEqual(q.rideTheWindBuffs,Array.from({length:4},()=>({attack:amount,health:amount})));assert.equal(q.tavernSpellsCast,1);restoreSave(s);
  }
});
test("v179 actual ordinary and golden Bloodfin copy both updated spell identities without consuming held originals",()=>{
  for(const version of [S15_V178_ROSTER_VERSION,S15_V179_ROSTER_VERSION] as const)for(const copies of [1,3])for(const pair of V179_SPELL_PAIRS){
    const current=version===S15_V179_ROSTER_VERSION,id=pair[current?1:0];let s=v179Fixture(version);
    s=engineerAdd(s,S15_BLOODFIN_SCHOLAR_ID,copies);s=buyMissionSpell(s,id);
    const before=s.players[0],source=before.board[0],held=before.hand.find(c=>c.definitionId===id)!;assert.ok(held.kind==="tavernSpell");
    const count=copies===3?2:1;
    s=restoreSave(gameReducer(s,{type:"END_TURN"}));const after=s.players[0],actual=after.board.find(c=>c.instanceId===source.instanceId)!;
    assert.equal(after.tavernSpellsCastThisTurn-before.tavernSpellsCastThisTurn,count);assert.ok(after.hand.some(c=>c.instanceId===held.instanceId&&c.definitionId===id));
    if(pair[1]===S15_V179_EASTERLY_WINDS_ID)assert.deepEqual(after.rideTheWindBuffs,Array.from({length:count},()=>({attack:current?10:6,health:current?10:6})));
    else {assert.equal(actual.attack-source.attack,3*count*count);assert.equal(actual.health-source.health,(current?3:2)*count*count);}
  }
});

function v180Fixture(version:PlayableRosterVersion):GameState{
  const s=createGame(294916,undefined,FROSTLAMP_SEASON_ID,version);s.round=9;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
  for(const p of s.players){p.heroPowerId=null;p.trinketIds=[];}return s;
}
function v180Gem(s:GameState,targetId:string,id:string):GameState{
  s.players[0].hand.push({kind:"bloodGem",instanceId:id,definitionId:"blood-gem",cardId:"BG20_GEM",name:"鲜血宝石",description:"使一个友方随从获得+1/+1。",spellFamily:"bloodGem"});
  return gameReducer(s,{type:"CAST_BLOOD_GEM",cardInstanceId:id,targetInstanceId:targetId});
}
function v180Id(version:PlayableRosterVersion){return version===S15_V180_ROSTER_VERSION?S15_V180_GEM_CONFISCATION_ID:S15_V180_GEM_CONFISCATION_OLD_ID;}
test("v180 exactly replaces Gem Confiscation print across three modes, old and future IDs exclusive",()=>{
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const a=createGame(294916,undefined,season,S15_V179_ROSTER_VERSION),b=createGame(294916,undefined,season,S15_V180_ROSTER_VERSION);
    assert.deepEqual(a.pool,b.pool);
    assert.deepEqual(Object.keys(a.spellPool).filter(id=>!Object.hasOwn(b.spellPool,id)),[S15_V180_GEM_CONFISCATION_OLD_ID]);
    assert.deepEqual(Object.keys(b.spellPool).filter(id=>!Object.hasOwn(a.spellPool,id)),[S15_V180_GEM_CONFISCATION_ID]);
    const old=getTavernSpellDefinition(S15_V180_GEM_CONFISCATION_OLD_ID),now=getTavernSpellDefinition(S15_V180_GEM_CONFISCATION_ID);
    assert.deepEqual([old.cardId,old.tier,old.cost,old.target,old.associatedTribes,old.effect],[now.cardId,now.tier,now.cost,now.target,now.associatedTribes,now.effect]);
    assert.equal(tavernSpellIdForRoster(old.id,S15_V180_ROSTER_VERSION),now.id);assert.equal(tavernSpellIdForRoster(now.id,S15_V179_ROSTER_VERSION),old.id);restoreSave(a);restoreSave(b);
    const forged=structuredClone(b);forged.spellPool[old.id]=1;assert.equal(normalizePersistedGameState(forged),null);
    const forgedOld=structuredClone(a);forgedOld.spellPool[now.id]=1;assert.equal(normalizePersistedGameState(forgedOld),null);
  }
});
test("v180 actual bought Gem Confiscation plays exactly three gems even on golden, steals old suppressed and new adjacent gems without duplicated donor deductions",()=>{
  for(const version of [S15_V179_ROSTER_VERSION,S15_V180_ROSTER_VERSION] as const)for(const golden of [false,true]){
    let s=v180Fixture(version);s=engineerAdd(s,"BG24_500",golden?3:1);
    // Distinct donor IDs avoid an unintended triple when testing a normal target.
    s=engineerAdd(s,"BG24_500",1,0);s=engineerAdd(s,"BG35_801");
    const [left,target,right]=s.players[0].board;assert.equal(target.golden,golden);
    s.players[0].bloodGemAttack=2;s.players[0].bloodGemHealth=3;
    s=v180Gem(s,left.instanceId,"v180-gem-left");s=v180Gem(s,right.instanceId,"v180-gem-right-1");
    s=castMissionSpell(s,S15_PERFECT_VISION_ID,left.instanceId);
    const fixed=s.players[0].board.find(c=>c.instanceId===left.instanceId)!;assert.deepEqual([fixed.attack,fixed.health,fixed.suppressedBloodGemAttack,fixed.suppressedBloodGemHealth],[20,20,2,3]);
    s=v180Gem(s,left.instanceId,"v180-gem-left-new");s=v180Gem(s,right.instanceId,"v180-gem-right-2");
    s=buyMissionSpell(s,v180Id(version));const spell=s.players[0].hand.find(c=>c.definitionId===v180Id(version))!;
    const p=s.players[0],pre=p.board.map(c=>({id:c.instanceId,a:c.attack,h:c.health,ga:c.bloodGemAttack,gh:c.bloodGemHealth}));
    assert.ok(spell.kind==="tavernSpell");assert.ok(breadLegalTargets(s,p.id,spell).includes(target.instanceId));
    const denied=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:spell.instanceId,targetInstanceId:"not-a-legal-target"});assert.deepEqual(denied,s);
    s=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:spell.instanceId,targetInstanceId:target.instanceId});
    const [l,t,r]=s.players[0].board,n=version===S15_V180_ROSTER_VERSION?3:2;
    assert.deepEqual([l.attack,l.health,l.bloodGemAttack,l.bloodGemHealth,l.suppressedBloodGemAttack,l.suppressedBloodGemHealth],[20,20,0,0,0,0]);
    assert.deepEqual([r.attack,r.health,r.bloodGemAttack,r.bloodGemHealth],[pre[2].a-pre[2].ga,pre[2].h-pre[2].gh,0,0]);
    const movedAttack=pre[0].ga+pre[2].ga,movedHealth=pre[0].gh+pre[2].gh;
    assert.deepEqual([t.attack,t.health,t.bloodGemAttack,t.bloodGemHealth],[pre[1].a+n*2+movedAttack,pre[1].h+n*3+movedHealth,pre[1].ga+n*2+movedAttack,pre[1].gh+n*3+movedHealth]);
    assert.equal(s.players[0].hand.some(c=>c.instanceId===spell.instanceId),false);restoreSave(s);
  }
});
test("v180 shop targeting obeys actual interleaved spell blockers, receives all three fresh gems and transfers only contiguous physical neighbors",()=>{
  for(const version of [S15_V179_ROSTER_VERSION,S15_V180_ROSTER_VERSION] as const){
    let s=v180Fixture(version);s=buyMissionSpell(s,v180Id(version));s=refreshOnly(s,"BG24_500",3,6);
    const p=s.players[0],spell=p.hand.find(c=>c.definitionId===v180Id(version))!;assert.ok(spell.kind==="tavernSpell");
    assert.ok(p.spellShop);const physical=p.shop.map(c=>({kind:"minion",id:c.instanceId}));
    for(const card of [p.spellShop,...p.additionalSpellShop]){const position=[...card.instanceId].reduce((h,ch)=>(Math.imul(h,33)+ch.charCodeAt(0))>>>0,5381)%(physical.length+1);physical.splice(position,0,{kind:"spell",id:card.instanceId});}
    const target=p.shop.find(c=>{const i=physical.findIndex(o=>o.id===c.instanceId),near=[physical[i-1],physical[i+1]];return near.some(o=>o?.kind==="spell")&&near.some(o=>o?.kind==="minion");});assert.ok(target);
    const i=physical.findIndex(o=>o.id===target.instanceId),ids=[physical[i-1],physical[i+1]].filter(o=>o?.kind==="minion").map(o=>o.id);assert.equal(ids.length,1);
    p.bloodGemAttack=2;p.bloodGemHealth=3;for(const c of p.shop)if(c!==target){c.bloodGemAttack=4;c.bloodGemHealth=5;c.attack+=4;c.health+=5;}
    const before=p.shop.map(c=>({id:c.instanceId,a:c.attack,h:c.health,ga:c.bloodGemAttack,gh:c.bloodGemHealth}));
    assert.ok(breadLegalTargets(s,p.id,spell).includes(target.instanceId));
    s=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:spell.instanceId,targetInstanceId:target.instanceId});
    const n=version===S15_V180_ROSTER_VERSION?3:2;
    for(const c of s.players[0].shop){const b=before.find(x=>x.id===c.instanceId)!;
      if(c.instanceId===target.instanceId)assert.deepEqual([c.attack,c.health,c.bloodGemAttack,c.bloodGemHealth],[b.a+n*2+4,b.h+n*3+5,n*2+4,n*3+5]);
      else if(ids.includes(c.instanceId))assert.deepEqual([c.attack,c.health,c.bloodGemAttack,c.bloodGemHealth],[b.a-4,b.h-5,0,0]);
      else assert.deepEqual([c.attack,c.health,c.bloodGemAttack,c.bloodGemHealth],[b.a,b.h,b.ga,b.gh]);
    }restoreSave(s);
  }
});
test("v180 third real Gem Confiscation pulse alone completes Scarlet mission, not old two-pulse v179",()=>{
 for(const version of [S15_V179_ROSTER_VERSION,S15_V180_ROSTER_VERSION] as const){
  const current=version===S15_V180_ROSTER_VERSION;let s=v180Fixture(version);s=engineerAdd(s,S15_SCARLET_SURVIVOR_ID);s.players[0].bloodGemAttack=1;s.players[0].bloodGemHealth=1;
  const c=s.players[0].board[0];assert.equal(c.attack,3);assert.equal(c.divineShield,false);
  s=castMissionSpell(s,v180Id(version),c.instanceId);const next=s.players[0].board[0];assert.equal(next.attack,current?6:5);assert.equal(next.divineShield,current);assert.equal(next.effectCounters?.missionCompleted===1,current);restoreSave(s);
 }
});
test("v180 ordinary and golden Bloodfin copies each resolve exactly three real gems with held original intact",()=>{
 for(const version of [S15_V179_ROSTER_VERSION,S15_V180_ROSTER_VERSION] as const)for(const copies of [1,3]){
  let s=v180Fixture(version);s=engineerAdd(s,S15_BLOODFIN_SCHOLAR_ID,copies);s.players[0].bloodGemAttack=2;s.players[0].bloodGemHealth=3;s=buyMissionSpell(s,v180Id(version));
  const p=s.players[0],source=p.board[0],held=p.hand.find(c=>c.definitionId===v180Id(version))!,count=copies===3?2:1,n=version===S15_V180_ROSTER_VERSION?3:2;
  s=restoreSave(gameReducer(s,{type:"END_TURN"}));const q=s.players[0],after=q.board.find(c=>c.instanceId===source.instanceId)!;
  assert.ok(q.hand.some(c=>c.instanceId===held.instanceId&&c.definitionId===v180Id(version)));
  assert.deepEqual([after.attack-source.attack,after.health-source.health,after.bloodGemAttack-source.bloodGemAttack,after.bloodGemHealth-source.bloodGemHealth],[2*n*count,3*n*count,2*n*count,3*n*count]);assert.equal(q.tavernSpellsCastThisTurn-p.tavernSpellsCastThisTurn,count);
 }
});

test("v181 removes exactly seven confirmed Quilboar retirees from all new season pools, without changing spell or Tier 7 definitions",()=>{
  for(const season of [undefined,FROSTLAMP_SEASON_ID,FROSTLAMP_V1_SEASON_ID]){
    const old=createGame(0x18101,undefined,season,S15_V180_ROSTER_VERSION),now=createGame(0x18101,undefined,season,S15_V181_ROSTER_VERSION);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)).sort(),[...S15_V181_RETIRED_MINION_IDS].sort());
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[]);
    assert.deepEqual(old.spellPool,now.spellPool);
    assert.deepEqual(tierSevenDefinitionsForRosterVersion(S15_V181_ROSTER_VERSION),tierSevenDefinitionsForRosterVersion(S15_V180_ROSTER_VERSION));
    for(const id of S15_V181_RETIRED_MINION_IDS){assert.ok(getMinionDefinition(id));const forged=structuredClone(now);forged.pool[id]=0;assert.equal(normalizePersistedGameState(forged),null);}
    restoreSave(old);restoreSave(now);
  }
});
test("v181 historical normal/golden Quilboar retirees retain native acquisition/three copies and old save; forged v181 owned prints rejected",()=>{
  for(const id of S15_V181_RETIRED_MINION_IDS)for(const copies of [1,3]){
    let old=Array.from({length:32},(_,i)=>createGame(0x18100+i*65537,undefined,FROSTLAMP_SEASON_ID,S15_V180_ROSTER_VERSION)).find(s=>s.pool[id]>0);
    assert.ok(old);old.players[0].heroPowerId=null;old.players[0].trinketIds=[];old.lobbySystemsEnabled=false;old.systemEventId=null;
    old=engineerAdd(old,id,copies);const owned=[...old.players[0].board,...old.players[0].hand].filter(c=>c.kind==="minion"&&c.definitionId===id);
    assert.equal(owned.length,1);assert.equal(owned[0].kind==="minion"&&owned[0].golden,copies===3);restoreSave(old);
    const forged=structuredClone(old);forged.contentVersion=S15_V181_ROSTER_VERSION;for(const retired of S15_V181_RETIRED_MINION_IDS)delete forged.pool[retired];
    assert.equal(normalizePersistedGameState(forged),null);
  }
});
test("v181 current Quilboar lobby has positive ordinary stock in each tier and native shop never draws retirees",()=>{
  const n=Array.from({length:60},(_,i)=>createLobbyGame(1000003+i*7919,undefined,FROSTLAMP_SEASON_ID,S15_V181_ROSTER_VERSION)).find(s=>s.activeTribes.includes("quilboar")&&s.activeTribes.length===5);
  assert.ok(n);const choice=n.pendingInteraction;assert.ok(choice?.kind==="heroChoice");let s=gameReducer(n,{type:"RESOLVE_INTERACTION",interactionId:choice.interactionId,optionInstanceId:choice.optionIds[0]});
  const positive=Object.entries(s.pool).filter(([id,count])=>count>0&&getMinionDefinition(id).tribes?.includes("quilboar"));for(let tier=1;tier<=6;tier++)assert.ok(positive.some(([id])=>getMinionDefinition(id).tier===tier),"empty Quilboar tier "+tier);
  restoreSave(s); // natural lobby, before isolated shop probes
  s=createGame(n.seed,undefined,FROSTLAMP_SEASON_ID,S15_V181_ROSTER_VERSION);
  s.players[0].tavernTier=6;
  for(let i=0;i<30;i++){s.players[0].gold=10;s=gameReducer(s,{type:"REFRESH_SHOP"});assert.ok(s.players[0].shop.length>0&&!s.players[0].shop.some(c=>isV181RetiredMinion(c.definitionId)));}
  restoreSave(s);
});
test("v181 Surveyor Portrait is removed with its coupled minion; v180 historical real grant and current unrelated Scrapsmith are valid",()=>{
  const retired="greater-trinket-bg30-magicitem-943",retained="lesser-trinket-bg35-magicitem-430";
  for(const version of [S15_V180_ROSTER_VERSION,S15_V181_ROSTER_VERSION] as const){
    const s=createGame(294916,undefined,FROSTLAMP_SEASON_ID,version),p=s.players[0];s.round=9;p.gold=10;
    assert.equal(isV181TrinketAvailable(version,S15_V181_RETIRED_TRINKET_CARD_ID),version===S15_V180_ROSTER_VERSION);
    s.pendingInteraction={kind:"trinketChoice",interactionId:"v181-surveyor",playerId:p.id,sourceInstanceId:"v181-surveyor-source",trinketTier:"greater",optionIds:[retired]};
    const next=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:"v181-surveyor",optionInstanceId:retired});
    if(version===S15_V180_ROSTER_VERSION){assert.ok(next.players[0].trinketIds.includes(retired));assert.ok(next.players[0].hand.some(c=>c.definitionId==="BG30_121"));restoreSave(next);}
    else{assert.deepEqual(next,s);assert.equal(next.players[0].gold,10);assert.equal(normalizePersistedGameState(next),null);}
    const separate=createGame(294916,undefined,FROSTLAMP_SEASON_ID,version),q=separate.players[0];separate.round=6;q.gold=10;separate.pendingInteraction={kind:"trinketChoice",interactionId:"v181-scrapsmith",playerId:q.id,sourceInstanceId:"v181-scrapsmith-source",trinketTier:"lesser",optionIds:[retained]};
    const legal=gameReducer(separate,{type:"RESOLVE_INTERACTION",interactionId:"v181-scrapsmith",optionInstanceId:retained});assert.ok(legal.players[0].trinketIds.includes(retained));assert.ok(legal.players[0].hand.some(c=>c.definitionId==="BG24_707"));restoreSave(legal);
  }
  const forged=createGame(294916,undefined,FROSTLAMP_SEASON_ID,S15_V181_ROSTER_VERSION);forged.players[0].trinketIds=[retired];forged.players[0].trinketCounters={[retired]:0};assert.equal(normalizePersistedGameState(forged),null);
});
test("v181 keeps Pufferquil in legacy-compatible Naga pool and removes Felboar from both its Demon and Quilboar shared pools",()=>{
  let checkedDemon=false,checkedNaga=false;
  for(let i=0;i<60;i++){
    const seed=0x18131+i*65537,a=createGame(seed,undefined,FROSTLAMP_SEASON_ID,S15_V180_ROSTER_VERSION),b=createGame(seed,undefined,FROSTLAMP_SEASON_ID,S15_V181_ROSTER_VERSION);
    if(a.activeTribes.includes("demon")&&!a.activeTribes.includes("quilboar")){assert.ok(a.pool.BG28_633>0);assert.ok(!Object.hasOwn(b.pool,"BG28_633"));checkedDemon=true;}
    if(a.activeTribes.includes("naga")){assert.ok(a.pool.BG25_039>0);assert.equal(b.pool.BG25_039,a.pool.BG25_039);checkedNaga=true;}
    if(checkedDemon&&checkedNaga)break;
  }
  assert.ok(checkedDemon&&checkedNaga);
});


test("v186 removes exactly five retired Demon minions in all new modes while preserving v185",()=>{
  for(const season of [undefined,FROSTLAMP_SEASON_ID,FROSTLAMP_V1_SEASON_ID]){
    const old=createGame(0x18101,undefined,season,S15_V185_ROSTER_VERSION),now=createGame(0x18101,undefined,season,S15_V186_ROSTER_VERSION);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)).sort(),[...S15_V186_RETIRED_MINION_IDS].sort());
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[]);
    assert.deepEqual(old.spellPool,now.spellPool);
    assert.deepEqual(tierSevenDefinitionsForRosterVersion(S15_V185_ROSTER_VERSION),tierSevenDefinitionsForRosterVersion(S15_V186_ROSTER_VERSION));
    for(const id of S15_V186_RETIRED_MINION_IDS){assert.ok(getMinionDefinition(id));const forged=structuredClone(now);forged.pool[id]=0;assert.equal(normalizePersistedGameState(forged),null);}
    assert.equal(now.pool.BG35_151,old.pool.BG35_151);
    restoreSave(old);restoreSave(now);
  }
});
test("v186 old ordinary, native triples and frozen offers restore; forged new retired identities rejected",()=>{
  for(const id of S15_V186_RETIRED_MINION_IDS)for(const copies of [1,3]){
    let old=Array.from({length:12},(_,i)=>createGame(0x18100+i*65537,undefined,FROSTLAMP_SEASON_ID,S15_V185_ROSTER_VERSION)).find(s=>s.pool[id]>0);
    assert.ok(old);old.players[0].heroPowerId=null;old.players[0].trinketIds=[];old.lobbySystemsEnabled=false;old.systemEventId=null;
    old=engineerAdd(old,id,copies);const owned=[...old.players[0].board,...old.players[0].hand].filter(c=>c.kind==="minion"&&c.definitionId===id);
    assert.equal(owned.length,1);assert.equal(owned[0].kind==="minion"&&owned[0].golden,copies===3);
    old=refreshOnly(old,id,1,6);old=gameReducer(old,{type:"TOGGLE_FREEZE"});
    assert.ok(old.players[0].frozen&&old.players[0].shop.some(c=>c.definitionId===id));
    restoreSave(old);
    const forged=structuredClone(old);forged.contentVersion=S15_V186_ROSTER_VERSION;for(const retired of S15_V186_RETIRED_MINION_IDS)delete forged.pool[retired];
    assert.equal(normalizePersistedGameState(forged),null);
  }
});
test("v186 current Demon lobbies retain positive stock at every tier and no retired shop draws",()=>{
  const n=Array.from({length:60},(_,i)=>createLobbyGame(1000003+i*7919,undefined,FROSTLAMP_SEASON_ID,S15_V186_ROSTER_VERSION)).find(s=>s.activeTribes.includes("demon")&&s.activeTribes.length===5);
  assert.ok(n);const choice=n.pendingInteraction;assert.ok(choice?.kind==="heroChoice");let s=gameReducer(n,{type:"RESOLVE_INTERACTION",interactionId:choice.interactionId,optionInstanceId:choice.optionIds[0]});
  const positive=Object.entries(s.pool).filter(([id,count])=>count>0&&getMinionDefinition(id).tribes?.includes("demon"));for(let tier=1;tier<=6;tier++)assert.ok(positive.some(([id])=>getMinionDefinition(id).tier===tier),"empty Demon tier "+tier);
  restoreSave(s);
  s.players[0].tavernTier=6;
  for(let i=0;i<30;i++){s.players[0].gold=10;s=gameReducer(s,{type:"REFRESH_SHOP"});assert.ok(s.players[0].shop.length>0&&!s.players[0].shop.some(c=>isV186RetiredMinion(c.definitionId)));}
  restoreSave(s);
});
test("v186 retains both legal Defiler Portraits, their native grant and Fodder refresh chain",()=>{
  for(const version of [S15_V185_ROSTER_VERSION,S15_V186_ROSTER_VERSION] as const)for(const [tier,id] of [["lesser","lesser-trinket-bg35-magicitem-151"],["greater","greater-trinket-bg35-magicitem-151t"]] as const){
    let s=createGame(294916,undefined,FROSTLAMP_SEASON_ID,version);const p=s.players[0];s.round=tier==="lesser"?6:9;p.gold=30;
    s.pendingInteraction={kind:"trinketChoice",interactionId:"v186-defiler",playerId:p.id,sourceInstanceId:"v186-defiler-source",trinketTier:tier,optionIds:[id]};
    s=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:"v186-defiler",optionInstanceId:id});
    assert.ok(s.players[0].trinketIds.includes(id));const acquired=s.players[0].hand.find(c=>c.definitionId==="BG35_151");assert.ok(acquired);
    s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:acquired.instanceId});assert.ok(s.players[0].board.some(c=>c.definitionId==="BG35_151"));
    const before=s.players[0].board.find(c=>c.definitionId==="BG35_151")!;
    const stats=[before.attack,before.health];s.players[0].heroPowerId=null;s.lobbySystemsEnabled=false;s.systemEventId=null;
    restoreSave(s);
    s=gameReducer(s,{type:"END_TURN"});assert.equal(s.phase,"combat");assert.deepEqual(s.players[0].demonFodderRefreshQueue,[1,1,1]);restoreSave(s);
    s=gameReducer(s,{type:"CONTINUE"});assert.equal(s.phase,"recruit");
    const after=s.players[0].board.find(c=>c.instanceId===before.instanceId)!;
    const bonus=tier==="lesser"?4:15;
    assert.deepEqual([after.attack,after.health],[stats[0]+2+bonus,stats[1]+2+bonus]);
    assert.deepEqual(s.players[0].demonFodderRefreshQueue,[1,1]);restoreSave(s);
  }
});

test("v187 retires eight ordinary Undead from new modes but preserves old v186 definitions and tiers",()=>{
  for(const season of [undefined,FROSTLAMP_SEASON_ID,FROSTLAMP_V1_SEASON_ID]){
    const old=createGame(0x18101,undefined,season,S15_V186_ROSTER_VERSION),now=createGame(0x18101,undefined,season,S15_V187_ROSTER_VERSION);
    assert.deepEqual(Object.keys(old.pool).filter(k=>!Object.hasOwn(now.pool,k)).sort(),[...S15_V187_RETIRED_MINION_IDS].sort());
    assert.deepEqual(Object.keys(now.pool).filter(k=>!Object.hasOwn(old.pool,k)),[]);
    assert.ok(Object.hasOwn(now.pool,"BG25_008"),"Eternal Portrait's native generated identity retained");
    assert.equal(now.pool["BG_ICC_026t"],undefined,"Skeleton token stays generated only");
    assert.deepEqual(tierSevenDefinitionsForRosterVersion(S15_V186_ROSTER_VERSION),tierSevenDefinitionsForRosterVersion(S15_V187_ROSTER_VERSION));
    for(const id of S15_V187_RETIRED_MINION_IDS){assert.ok(getMinionDefinition(id));const forged=structuredClone(now);forged.pool[id]=0;assert.equal(normalizePersistedGameState(forged),null);}
    restoreSave(old);restoreSave(now);
  }
});
test("v187 old eight Undead native ordinary and golden triples / frozen shop restore; forged migrated identities rejected",()=>{
  for(const id of S15_V187_RETIRED_MINION_IDS)for(const copies of [1,3]){
    let old=Array.from({length:12},(_,i)=>createGame(0x18100+i*65537,undefined,FROSTLAMP_SEASON_ID,S15_V186_ROSTER_VERSION)).find(s=>s.pool[id]>0);
    assert.ok(old);old.players[0].heroPowerId=null;old.players[0].trinketIds=[];old.lobbySystemsEnabled=false;old.systemEventId=null;
    old=engineerAdd(old,id,copies);const owned=[...old.players[0].board,...old.players[0].hand].filter(c=>c.kind==="minion"&&c.definitionId===id);
    assert.equal(owned.length,1);assert.equal(owned[0].kind==="minion"&&owned[0].golden,copies===3);
    old=refreshOnly(old,id,1,6);old=gameReducer(old,{type:"TOGGLE_FREEZE"});
    assert.ok(old.players[0].frozen&&old.players[0].shop.some(c=>c.definitionId===id));restoreSave(old);
    const forged=structuredClone(old);forged.contentVersion=S15_V187_ROSTER_VERSION;for(const retired of S15_V187_RETIRED_MINION_IDS)delete forged.pool[retired];
    assert.equal(normalizePersistedGameState(forged),null);
  }
});
test("v187 current Undead lobbies retain positive stock throughout all six tiers and never draw retired identities",()=>{
  const n=Array.from({length:60},(_,i)=>createLobbyGame(1000003+i*7919,undefined,FROSTLAMP_SEASON_ID,S15_V187_ROSTER_VERSION)).find(s=>s.activeTribes.includes("undead")&&s.activeTribes.length===5);
  assert.ok(n);const choice=n.pendingInteraction;assert.ok(choice?.kind==="heroChoice");let s=gameReducer(n,{type:"RESOLVE_INTERACTION",interactionId:choice.interactionId,optionInstanceId:choice.optionIds[0]});
  const positive=Object.entries(s.pool).filter(([id,count])=>count>0&&getMinionDefinition(id).tribes?.includes("undead"));for(let tier=1;tier<=6;tier++)assert.ok(positive.some(([id])=>getMinionDefinition(id).tier===tier),"empty Undead tier "+tier);
  restoreSave(s);s.players[0].tavernTier=6;
  for(let i=0;i<30;i++){s.players[0].gold=10;s=gameReducer(s,{type:"REFRESH_SHOP"});assert.ok(s.players[0].shop.length>0&&!s.players[0].shop.some(c=>isV187RetiredMinion(c.definitionId)));}
  restoreSave(s);
});
test("v187 retained Eternal Portrait grants real Knight and activates taunt/reborn, including old saves",()=>{
  for(const version of [S15_V186_ROSTER_VERSION,S15_V187_ROSTER_VERSION] as const){
    let s=createGame(294916,undefined,FROSTLAMP_SEASON_ID,version);const p=s.players[0],id="lesser-trinket-bg30-magicitem-301";
    s.round=6;p.gold=30;
    s.pendingInteraction={kind:"trinketChoice",interactionId:"v187-eternal",playerId:p.id,sourceInstanceId:"v187-eternal-source",trinketTier:"lesser",optionIds:[id]};
    s=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:"v187-eternal",optionInstanceId:id});
    assert.ok(s.players[0].trinketIds.includes(id));const acquired=s.players[0].hand.find(c=>c.definitionId==="BG25_008");assert.ok(acquired);
    s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:acquired.instanceId});assert.ok(s.players[0].board.some(c=>c.definitionId==="BG25_008"));
    restoreSave(s);
    assert.equal(getTrinketDefinition(id).cardId,"BG30_MagicItem_301");
    s.players[0].heroPowerId=null;s.lobbySystemsEnabled=false;s.systemEventId=null;
    s=gameReducer(s,{type:"END_TURN"});
    assert.equal(s.phase,"combat");
    const buff=s.lastBattle?.events.find(event=>event.type==="buff"&&event.actorInstanceId===id&&event.targetInstanceId===acquired.instanceId);
    assert.equal(buff?.minion?.taunt,true);assert.equal(buff?.minion?.reborn,true);
    restoreSave(s);
  }
});

// R220: complete independent current Forest's Bounty, not an AI policy promotion.
function forestFixture():GameState{
  const initial=v179Fixture(S15_V189_ROSTER_VERSION);
  return engineerAdd(engineerAdd(initial,"BG24_500"),"BG35_801");
}
function forestBuy(s:GameState):GameState{
  s=spellOnly(s,S15_FOREST_BOUNTY_ID,5);const offer=s.players[0].spellShop!;
  assert.equal(offer.definitionId,S15_FOREST_BOUNTY_ID);const before=s.players[0].gold;
  s=gameReducer(s,{type:"BUY_TAVERN_SPELL",spellInstanceId:offer.instanceId});
  assert.equal(s.players[0].gold,before-2);return s;
}
function forestStart(s:GameState):GameState{
  const spell=s.players[0].hand.find(c=>c.definitionId===S15_FOREST_BOUNTY_ID)!;
  const next=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:spell.instanceId});
  assert.equal(next.pendingInteraction?.kind,"tavernSpellChoice");return next;
}
function forestResolve(s:GameState,option:string):GameState{
  assert.equal(s.pendingInteraction?.kind,"tavernSpellChoice");return gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction!.interactionId,optionInstanceId:option});
}
test("v189 Forest Bounty is a sole versioned Tier5 cost2 Tavern spell, historical pool/save and armor intact",()=>{
  const d=getTavernSpellDefinition(S15_FOREST_BOUNTY_ID);assert.deepEqual([d.cardId,d.tier,d.cost,d.effect,d.target,d.effectSupport],["BG31_886",5,2,"forestBounty","none","complete"]);assert.ok(tavernSpellGrantsStats(d));
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(0x22019,undefined,season,S15_V188_ROSTER_VERSION),now=createGame(0x22019,undefined,season,S15_V189_ROSTER_VERSION);
    assert.deepEqual(now.pool,old.pool);assert.deepEqual(Object.keys(now.spellPool).filter(id=>!Object.hasOwn(old.spellPool,id)),[S15_FOREST_BOUNTY_ID]);
    assert.deepEqual(Object.keys(old.spellPool).filter(id=>!Object.hasOwn(now.spellPool,id)),[]);
    assert.deepEqual(restoreSave(old).spellPool,old.spellPool);assert.deepEqual(restoreSave(now).spellPool,now.spellPool);
    const invalid=structuredClone(old);invalid.spellPool[S15_FOREST_BOUNTY_ID]=1;assert.equal(normalizePersistedGameState(invalid),null);
    const absent=structuredClone(now);delete absent.spellPool[S15_FOREST_BOUNTY_ID];assert.equal(normalizePersistedGameState(absent),null);
    assert.equal(spellOnly(now,S15_FOREST_BOUNTY_ID,4).players[0].spellShop,null);
  }
});
test("v189 Forest Bounty human choice survives save, identifies physical board/shop, blocks invalid stale actions, and settles exactly two pulses or current board only",()=>{
  let s=forestFixture();s=engineerAdd(s,S15_SQUIRKY_ID);s=forestBuy(s);
  const spell=s.players[0].hand.find(c=>c.definitionId===S15_FOREST_BOUNTY_ID)!;s=activateSquirky(s,spell.instanceId);
  s=refreshOnly(s,"BG24_500",1,6);const p=s.players[0];p.tavernSpellAttackBonus=2;p.tavernSpellHealthBonus=1;
  const before=structuredClone(p),target=p.board.find(c=>c.definitionId==="BG24_500")!,shop=p.shop[0];assert.ok(shop);
  s=forestStart(s);const f=s.pendingInteraction;assert.ok(f?.kind==="tavernSpellChoice");
  assert.equal(f.squirkyStatBonus,3);assert.deepEqual(f.forestBountyCast,{extraCasts:0,bonusAttack:2,bonusHealth:1});
  assert.deepEqual(f.optionIds,[FOREST_BOUNTY_ALL,...[...p.board,...p.shop].map(c=>forestBountyTargetOption(c.instanceId))]);
  assert.equal(s.players[0].tavernSpellsCastThisTurn,before.tavernSpellsCastThisTurn);assert.ok(!s.players[0].hand.some(c=>c.instanceId===spell.instanceId));
  assert.deepEqual(forestResolve(s,forestBountyTargetOption("player-7-unowned")),s);assert.deepEqual(gameReducer(s,{type:"REFRESH_SHOP"}),s);
  const spoiled=structuredClone(s);assert.ok(spoiled.pendingInteraction?.kind==="tavernSpellChoice");spoiled.pendingInteraction.optionIds.push(forestBountyTargetOption("fake"));assert.equal(normalizePersistedGameState(spoiled),null);
  const restored=restoreSave(s);assert.deepEqual(restored.pendingInteraction,s.pendingInteraction);
  const single=forestResolve(restored,forestBountyTargetOption(target.instanceId));const sp=single.players[0];
  assert.equal(single.pendingInteraction,null);assert.equal(sp.tavernSpellsCastThisTurn-before.tavernSpellsCastThisTurn,1);
  for(const c of sp.board){const prev=before.board.find(x=>x.instanceId===c.instanceId)!;assert.deepEqual([c.attack-prev.attack,c.health-prev.health],c.instanceId===target.instanceId?[22,20]:[0,0]);}
  const atShop=forestResolve(restored,forestBountyTargetOption(shop.instanceId));assert.deepEqual([atShop.players[0].shop[0].attack-shop.attack,atShop.players[0].shop[0].health-shop.health],[22,20]);
  assert.deepEqual(atShop.players[0].board.map(c=>[c.attack,c.health]),before.board.map(c=>[c.attack,c.health]));
  const all=forestResolve(restored,FOREST_BOUNTY_ALL);assert.equal(all.players[0].tavernSpellsCastThisTurn-before.tavernSpellsCastThisTurn,1);
  assert.deepEqual(all.players[0].board.map((c,i)=>[c.attack-before.board[i].attack,c.health-before.board[i].health]),before.board.map(()=>[7,6]));
  assert.deepEqual(all.players[0].shop.map(c=>[c.attack,c.health]),before.shop.map(c=>[c.attack,c.health]));restoreSave(all);
});
test("v189 Forest Bounty actual friendly targeted duplicate and Replica extra cast apply separate complete casts; group branch is not targeted",()=>{
  for(const copies of [1,3]){
    let s=forestFixture();s=engineerAdd(s,"BG35_883",copies);s=forestBuy(s);
    const p=s.players[0];p.trinketIds=["lesser-trinket-bg30-magicitem-434"];const target=p.board.find(c=>c.definitionId==="BG24_500")!;const before=p.tavernSpellsCastThisTurn;
    s=forestStart(s);assert.ok(s.pendingInteraction?.kind==="tavernSpellChoice");assert.equal(s.pendingInteraction.forestBountyCast?.extraCasts,1);
    const one=forestResolve(s,forestBountyTargetOption(target.instanceId));const count=(copies===3?3:2)+1;
    const after=one.players[0].board.find(c=>c.instanceId===target.instanceId)!;assert.deepEqual([after.attack-target.attack,after.health-target.health],[12*count,12*count]);
    assert.equal(one.players[0].tavernSpellsCastThisTurn-before,count);
    const group=forestResolve(s,FOREST_BOUNTY_ALL);assert.equal(group.players[0].tavernSpellsCastThisTurn-before,2);
    assert.deepEqual(group.players[0].board.map((c,i)=>[c.attack-p.board[i].attack,c.health-p.board[i].health]),p.board.map(()=>[4,4]));
  }
});
test("v189 Forest Bounty native seven physical AI seats use a legitimate held card, detached receipts match native game, no choice blocks",()=>{
  for(let seat=1;seat<=7;seat++){
    let s=forestFixture();s=forestBuy(s);const human=s.players[0],ai=s.players[seat],held=human.hand.find(c=>c.definitionId===S15_FOREST_BOUNTY_ID)!;
    ai.board=[...human.board];ai.hand=[held];ai.tavernTier=5;ai.gold=0;ai.freeRefreshes=0;ai.shop=[];ai.spellShop=null;ai.additionalSpellShop=[];
    human.board=[];human.hand=[];human.shop=[];human.spellShop=null;human.additionalSpellShop=[];human.gold=0;
    for(const p of s.players){p.isHuman=false;p.heroPowerId=null;p.trinketIds=[];if(p!==ai){p.gold=0;p.freeRefreshes=0;}}
    const rows:import("../lib/game/engine.ts").AiForestBountyReceipt[]=[];
    const next=advanceHeadlessGameWithForestBountyDiagnostics(s,r=>rows.push(r));assert.deepEqual(next,advanceHeadlessGame(s));
    const pulses=rows.filter(r=>r.kind==="pulse"&&r.seat===ai.id&&r.spellId===held.instanceId);assert.equal(pulses.length,2);
    for(const pulse of pulses){assert.equal(pulse.kind,"pulse");assert.equal(pulse.branch,"single");assert.equal(pulse.targets.length,1);assert.deepEqual([pulse.targets[0].attackDelta,pulse.targets[0].healthDelta],[6,6]);}
    assert.ok(!next.players[seat].hand.some(c=>c.instanceId===held.instanceId));assert.equal(next.pendingInteraction,null);
  }
});
test("v189 Forest Bounty true ordinary and golden Bloodfin auto copies select actual single or warband, retain original and no human pending",()=>{
  const branches=new Set<string>();
  for(const copies of [1,3])for(const rng of [1,2,3,4,0x12345678,0xdeadbeef]){
    let s=forestFixture();s=engineerAdd(s,S15_BLOODFIN_SCHOLAR_ID,copies);s=forestBuy(s);
    const p=s.players[0],enemy=s.players[1],source=p.board.find(c=>c.definitionId===S15_BLOODFIN_SCHOLAR_ID)!;
    enemy.board=[p.board.shift()!];prepareTravelFight(s,100,100);s.rngState=rng;
    const held=p.hand.find(c=>c.definitionId===S15_FOREST_BOUNTY_ID)!;
    const before=[source.attack,source.health],castCount=p.tavernSpellsCastThisTurn;
    const next=gameReducer(s,{type:"END_TURN"}),end=next.players[0],after=end.board.find(c=>c.instanceId===source.instanceId)!;
    const expected=copies===3?2:1,delta=after.attack-before[0];assert.equal(delta,after.health-before[1]);
    const permitted=expected===1?[2,12]:[4,14,24];assert.ok(permitted.includes(delta),`actual copy stats ${delta}`);
    if(delta===2||delta===4)branches.add("all");if(delta===12||delta===24)branches.add("single");if(delta===14) {branches.add("all");branches.add("single");}
    assert.equal(end.tavernSpellsCastThisTurn-castCount,expected);assert.ok(end.hand.some(c=>c.instanceId===held.instanceId));assert.equal(next.pendingInteraction,null);restoreSave(next);
  }
  assert.deepEqual([...branches].sort(),["all","single"]);
});

// R221: official hotfix excludes random casting, never random generation.
function tumultuousFixture():GameState{
  return engineerAdd(engineerAdd(v179Fixture(S15_V190_ROSTER_VERSION),"BG24_500"),"BG35_801");
}
function tumultuousBuy(s:GameState):GameState{
  s=spellOnly(s,S15_TUMULTUOUS_GROWTH_ID,4);const offer=s.players[0].spellShop!;
  assert.equal(offer.definitionId,S15_TUMULTUOUS_GROWTH_ID);const gold=s.players[0].gold;
  s=gameReducer(s,{type:"BUY_TAVERN_SPELL",spellInstanceId:offer.instanceId});
  assert.equal(s.players[0].gold,gold-2);return s;
}
function checkTumultuousRows(rows:AiTumultuousReceipt[]){
  for(const row of rows){
    if(row.kind==="selection"){
      if(row.randomCast)assert.ok(!row.eligibleIds.includes(S15_TUMULTUOUS_GROWTH_ID));
      if(row.definitionId)assert.ok(row.eligibleIds.includes(row.definitionId));
    }
    if(row.kind==="draw"){
      assert.ok(row.definitionId!==S15_TUMULTUOUS_GROWTH_ID);
      assert.equal(row.actualTargets.length,row.finishedCasts);
      assert.ok(row.actualTargets.every(t=>t===null||row.legalIds.includes(t)));
      if(row.legalIds.includes(row.preferredId))assert.ok(row.actualTargets.every(t=>t===null||t===row.preferredId));
    }
  }
}
test("v190 Tumultuous Growth is the only new ordinary Tier4 cost2 card, no direct stat tag, old three-mode save and pool exact",()=>{
  const d=getTavernSpellDefinition(S15_TUMULTUOUS_GROWTH_ID);
  assert.deepEqual([d.cardId,d.tier,d.cost,d.effect,d.target,d.effectSupport],["BG37_901",4,2,"tumultuousGrowth","anyMinion","complete"]);
  assert.equal(tavernSpellGrantsStats(d),false);
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(0x22119,undefined,season,S15_V189_ROSTER_VERSION),now=createGame(0x22119,undefined,season,S15_V190_ROSTER_VERSION);
    assert.deepEqual(now.pool,old.pool);
    assert.deepEqual(Object.keys(now.spellPool).filter(id=>!Object.hasOwn(old.spellPool,id)),[S15_TUMULTUOUS_GROWTH_ID]);
    assert.deepEqual(Object.keys(old.spellPool).filter(id=>!Object.hasOwn(now.spellPool,id)),[]);
    assert.deepEqual(restoreSave(old).spellPool,old.spellPool);assert.deepEqual(restoreSave(now).spellPool,now.spellPool);
    const invalid=structuredClone(old);invalid.spellPool[S15_TUMULTUOUS_GROWTH_ID]=1;assert.equal(normalizePersistedGameState(invalid),null);
    const currentPhysical=tumultuousBuy(tumultuousFixture()).players[0].hand.find(c=>c.definitionId===S15_TUMULTUOUS_GROWTH_ID)!;
    const invalidHand=structuredClone(old);invalidHand.players[0].hand.push(structuredClone(currentPhysical));assert.equal(normalizePersistedGameState(invalidHand),null);
    const invalidOffer=structuredClone(old);assert.ok(currentPhysical.kind==="tavernSpell");invalidOffer.players[0].spellShop=structuredClone(currentPhysical);assert.equal(normalizePersistedGameState(invalidOffer),null);
    assert.equal(spellOnly(now,S15_TUMULTUOUS_GROWTH_ID,3).players[0].spellShop,null);
  }
});
test("v190 human Tumultuous native two random selections, target board/shop, fallback, actual cast histories, no recursive random cast or pending choice",()=>{
  const base=refreshOnly(tumultuousBuy(tumultuousFixture()),"BG24_500",2,4);
  const held=base.players[0].hand.find((c):c is import("../lib/game/types.ts").TavernSpellInstance=>c.kind==="tavernSpell"&&c.definitionId===S15_TUMULTUOUS_GROWTH_ID)!;
  assert.ok(base.players[0].shop.length>0);
  const coverage=new Set<string>(),selectedDefs=new Set<string>();
  for(let i=1;i<=96;i++){
    const s=structuredClone(base),p=s.players[0];s.rngState=Math.imul(i,0x9e3779b1)>>>0;
    const target=i%2?p.board[0]:p.shop[0],before=p.tavernSpellsCastThisTurn;
    assert.ok(breadLegalTargets(s,p.id,held).includes(target.instanceId));
    const invalid=gameTransition(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:held.instanceId,targetInstanceId:"unowned"});assert.equal(invalid.accepted,false);
    const action={type:"CAST_TAVERN_SPELL" as const,cardInstanceId:held.instanceId,targetInstanceId:target.instanceId};
    const rows:AiTumultuousReceipt[]=[];
    const result=gameTransitionWithTumultuousDiagnostics(s,action,r=>rows.push(r));
    assert.equal(result.accepted,true);assert.deepEqual(result.state,gameReducer(s,action));checkTumultuousRows(rows);
    const draws=rows.filter(r=>r.kind==="draw");
    assert.deepEqual(draws.map(d=>d.pulse),[1,2]);assert.ok(draws.every(d=>d.spellId===held.instanceId&&d.preferredId===target.instanceId));
    const childCasts=draws.reduce((n,d)=>n+d.finishedCasts,0);
    assert.ok(result.state.players[0].tavernSpellsCastThisTurn-before>=1+childCasts);
    assert.equal(rows.filter(r=>r.kind==="completed").length,1);
    assert.equal(result.state.pendingInteraction,null);assert.ok(!result.state.players[0].hand.some(c=>c.instanceId===held.instanceId));
    for(const d of draws){
      if(d.definitionId)selectedDefs.add(d.definitionId);
      if(d.actualTargets.some(t=>t===target.instanceId))coverage.add("preferred");
      if(d.actualTargets.some(t=>t!==null&&t!==target.instanceId))coverage.add("fallback");
      if(d.actualTargets.includes(null))coverage.add("untargeted");
      if(d.failedCasts)coverage.add("failed");
    }
    if(i<=8)restoreSave(result.state);
  }
  assert.ok(selectedDefs.size>=12);assert.ok(coverage.has("preferred")&&coverage.has("fallback")&&coverage.has("untargeted")&&coverage.has("failed"),JSON.stringify([...coverage]));
});
test("v190 actual seven AI seats consume a held legal Tumultuous Growth without opening choice UI",()=>{
  for(let seat=1;seat<=7;seat++){
    const s=tumultuousBuy(tumultuousFixture()),human=s.players[0],ai=s.players[seat],held=human.hand.find(c=>c.definitionId===S15_TUMULTUOUS_GROWTH_ID)!;
    ai.board=[...human.board];ai.hand=[held];ai.tavernTier=4;ai.gold=0;ai.freeRefreshes=0;ai.shop=[];ai.spellShop=null;ai.additionalSpellShop=[];
    human.board=[];human.hand=[];human.shop=[];human.spellShop=null;human.additionalSpellShop=[];human.gold=0;
    for(const p of s.players){p.isHuman=false;p.heroPowerId=null;p.trinketIds=[];if(p!==ai){p.gold=0;p.freeRefreshes=0;}}
    const rows:AiTumultuousReceipt[]=[];
    const next=advanceHeadlessGameWithTumultuousDiagnostics(s,r=>rows.push(r));assert.deepEqual(next,advanceHeadlessGame(s));checkTumultuousRows(rows);
    const draws=rows.filter((r):r is Extract<AiTumultuousReceipt,{kind:"draw"}>=>r.kind==="draw"&&r.seat===ai.id&&r.spellId===held.instanceId);
    assert.deepEqual(draws.map(d=>d.pulse),[1,2]);assert.equal(rows.filter(r=>r.kind==="completed"&&r.seat===ai.id).length,1);
    assert.equal(next.pendingInteraction,null);assert.ok(!next.players[seat].hand.some(c=>c.instanceId===held.instanceId));
  }
});
test("v190 random child can remove the preferred entity; the second draw still settles legally and extra parent copies never use stale targets",()=>{
  const base=refreshOnly(tumultuousBuy(engineerAdd(tumultuousFixture(),"BG35_883")),"BG24_500",2,4);
  // Buying the parent refreshes shop; an ordinary Balinda plus replica gives
  // three potential parent casts. Actual target loss must stop the extras.
  base.players[0].trinketIds=["lesser-trinket-bg30-magicitem-434"];
  const held=base.players[0].hand.find((c):c is import("../lib/game/types.ts").TavernSpellInstance=>c.kind==="tavernSpell"&&c.definitionId===S15_TUMULTUOUS_GROWTH_ID)!;
  let disappearance=false,repeat=false,extraChild=false;
  for(let i=1;i<=128;i++){
    const s=structuredClone(base);s.rngState=Math.imul(i,0xc2b2ae35)>>>0;
    const target=s.players[0].board[0],rows:AiTumultuousReceipt[]=[];
    const a={type:"CAST_TAVERN_SPELL" as const,cardInstanceId:held.instanceId,targetInstanceId:target.instanceId};
    const next=gameTransitionWithTumultuousDiagnostics(s,a,r=>rows.push(r));assert.ok(next.accepted);assert.deepEqual(next.state,gameReducer(s,a));checkTumultuousRows(rows);
    const draws=rows.filter(r=>r.kind==="draw");const done=rows.filter(r=>r.kind==="completed");
    assert.equal(draws.length,2*done.length);assert.ok(done.length>=1&&done.length<=3);
    if(done.length===3)repeat=true;
    if(draws.some(d=>d.finishedCasts>1))extraChild=true;
    for(let j=0;j<draws.length;j+=2){
      assert.equal(draws[j].pulse,1);assert.equal(draws[j+1].pulse,2);
      if(draws[j].preferredPresentBefore&&!draws[j].preferredPresentAfter){
        disappearance=true;assert.equal(draws[j+1].preferredPresentBefore,false);
        assert.ok(!draws[j+1].actualTargets.includes(target.instanceId));
        assert.equal(j+2,draws.length);
      }
    }
  }
  assert.ok(disappearance&&repeat&&extraChild,JSON.stringify({disappearance,repeat,extraChild}));
});
test("v190 real Yogg wheel random-casting pool excludes Tumultuous; regular random generation can physically grant it",()=>{
  const base=tumultuousFixture();const generationBase=engineerAdd(tumultuousFixture(),"s15-BG28_595");const trinket="lesser-trinket-bg30-magicitem-994";
  let yogg=false;
  for(let i=1;i<=80&&!yogg;i++){
    const s=structuredClone(base);s.rngState=Math.imul(i,0x9e3779b1)>>>0;
    s.pendingInteraction={kind:"trinketChoice",interactionId:"v190-yogg",playerId:s.players[0].id,sourceInstanceId:"v190-yogg-offer",trinketTier:getTrinketDefinition(trinket).tier,optionIds:[trinket]};
    const a={type:"RESOLVE_INTERACTION" as const,interactionId:"v190-yogg",optionInstanceId:trinket};
    const rows:AiTumultuousReceipt[]=[];const result=gameTransitionWithTumultuousDiagnostics(s,a,r=>rows.push(r));
    assert.ok(result.accepted);assert.deepEqual(result.state,gameReducer(s,a));checkTumultuousRows(rows);
    const selections=rows.filter((r):r is Extract<AiTumultuousReceipt,{kind:"selection"}>=>r.kind==="selection"&&r.randomCast);
    if(selections.length){assert.equal(selections.length,4);assert.ok(selections.every(r=>!r.eligibleIds.includes(S15_TUMULTUOUS_GROWTH_ID)));yogg=true;}
  }
  assert.ok(yogg);
  let generated=false;
  for(let i=1;i<=160&&!generated;i++){
    const s=structuredClone(generationBase);s.rngState=Math.imul(i,0x9e3779b1)>>>0;
    s.players[1].board=[s.players[0].board.shift()!];prepareTravelFight(s,100,100);
    const a={type:"END_TURN" as const},rows:AiTumultuousReceipt[]=[];
    const result=gameTransitionWithTumultuousDiagnostics(s,a,r=>rows.push(r));assert.ok(result.accepted);assert.deepEqual(result.state,gameReducer(s,a));checkTumultuousRows(rows);
    const found=rows.filter(r=>r.kind==="selection"&&!r.randomCast&&r.definitionId===S15_TUMULTUOUS_GROWTH_ID);
    if(found.length){assert.ok(result.state.players[0].hand.some(c=>c.definitionId===S15_TUMULTUOUS_GROWTH_ID));generated=true;}
  }
  assert.ok(generated);
});
test("v190 explicit ordinary/golden Bloodfin copies really cast the parent, retain the physical held card and never recursively draw it",()=>{
  for(const copies of [1,3]){
    const base=tumultuousBuy(engineerAdd(tumultuousFixture(),S15_BLOODFIN_SCHOLAR_ID,copies));
    const p=base.players[0];base.players[1].board=[p.board.shift()!];prepareTravelFight(base,100,100);
    const held=p.hand.find(c=>c.definitionId===S15_TUMULTUOUS_GROWTH_ID)!;
    let witnessed=false;
    for(let i=1;i<=32&&!witnessed;i++){
      const s=structuredClone(base);s.rngState=Math.imul(i,0x9e3779b1)>>>0;
      const rows:AiTumultuousReceipt[]=[];const a={type:"END_TURN" as const},result=gameTransitionWithTumultuousDiagnostics(s,a,r=>rows.push(r));
      assert.deepEqual(result.state,gameReducer(s,a));checkTumultuousRows(rows);
      const done=rows.filter((r):r is Extract<AiTumultuousReceipt,{kind:"completed"}>=>r.kind==="completed"&&r.seat===p.id),draws=rows.filter(r=>r.kind==="draw"&&r.seat===p.id);
      if(done.length!==(copies===3?2:1))continue; // a real random spell may destroy the copy source
      assert.ok(done.every(r=>!r.fromHand&&!r.castByPlayer));assert.equal(draws.length,2*done.length);
      assert.ok(result.state.players[0].hand.some(c=>c.instanceId===held.instanceId));assert.equal(result.state.pendingInteraction,null);restoreSave(result.state);witnessed=true;
    }
    assert.ok(witnessed);
  }
});
test("v190 random Discover/choice child is automatically resolved, actual full hand stays bounded and no human queue is lost",()=>{
  let base=tumultuousBuy(tumultuousFixture());
  for(let i=0;i<9;i++)base=buyMissionSpell(base,"tavern-spell-tavern-coin");
  const p=base.players[0],held=p.hand.find(c=>c.definitionId===S15_TUMULTUOUS_GROWTH_ID)!;assert.equal(p.hand.length,10);
  // Restore an actual eligible shared Tier 1 pool for the controlled Discover.
  base.pool.BG35_801=3;
  let discover=false,choice=false;
  for(let i=1;i<=192&&!(discover&&choice);i++){
    const s=structuredClone(base);s.rngState=Math.imul(i,0x9e3779b1)>>>0;
    const rows:AiTumultuousReceipt[]=[];const a={type:"CAST_TAVERN_SPELL" as const,cardInstanceId:held.instanceId,targetInstanceId:p.board[0].instanceId};
    const result=gameTransitionWithTumultuousDiagnostics(s,a,r=>rows.push(r));assert.ok(result.accepted);assert.deepEqual(result.state,gameReducer(s,a));checkTumultuousRows(rows);
    const draws=rows.filter(r=>r.kind==="draw");
    assert.equal(draws.length,2);assert.equal(result.state.pendingInteraction,null);assert.equal(result.state.players[0].pendingTavernSpellDefinitionId,null);assert.ok(result.state.players[0].hand.length<=10);
    if(draws[0].definitionId&&getTavernSpellDefinition(draws[0].definitionId).effect==="discoverTierOne"){
      assert.equal(draws[0].finishedCasts,1);assert.ok(result.state.players[0].hand.some(c=>c.kind==="minion"&&c.definitionId==="BG35_801"));discover=true;
    }
    if(draws.some(d=>d.definitionId&&["timeManagement","forestBounty","unmaskedIdentity"].includes(getTavernSpellDefinition(d.definitionId).effect)))choice=true;
  }
  assert.ok(discover&&choice,JSON.stringify({discover,choice}));
});
test("v190 already-cast Eyes of the Earth Mother credits same-entity Thorn Witch mission after becoming golden; its extra copy is illegal",()=>{
  let base=createGame(294916,undefined,FROSTLAMP_SEASON_ID,S15_V190_ROSTER_VERSION);base.round=9;base.lobbySystemsEnabled=false;base.systemEventId=null;base.pendingInteraction=null;
  for(const p of base.players){p.heroPowerId=null;p.trinketIds=[];}
  assert.ok(base.pool[S15_THORN_WITCH_ID]>0&&base.pool.BG35_883>0);
  base=tumultuousBuy(engineerAdd(engineerAdd(base,S15_THORN_WITCH_ID),"BG35_883"));
  const initial=thornWitch(base),held=base.players[0].hand.find(c=>c.definitionId===S15_TUMULTUOUS_GROWTH_ID)!;
  assert.equal(initial.golden,false);assert.equal(witchProgress(base),0);
  let witness=false;
  for(let i=1;i<=512&&!witness;i++){
    const s=structuredClone(base);s.rngState=Math.imul(i,0x9e3779b1)>>>0;
    const rows:AiTumultuousReceipt[]=[];const a={type:"CAST_TAVERN_SPELL" as const,cardInstanceId:held.instanceId,targetInstanceId:initial.instanceId};
    const result=gameTransitionWithTumultuousDiagnostics(s,a,r=>rows.push(r));assert.ok(result.accepted);checkTumultuousRows(rows);
    const draws=rows.filter(r=>r.kind==="draw"),done=rows.filter(r=>r.kind==="completed");
    if(draws[0]?.definitionId!==S15_EYES_OF_EARTH_MOTHER_ID||!draws.every(r=>r.preferredPresentAfter))continue;
    const target=result.state.players[0].board.find(c=>c.instanceId===initial.instanceId);
    if(target?.definitionId!==S15_THORN_WITCH_ID||!target.golden)continue;
    assert.equal(draws[0].finishedCasts,1);assert.equal(draws[0].failedCasts,1);
    const earned=done.length+draws.reduce((n,d)=>n+d.actualTargets.filter(t=>t===initial.instanceId).length,0);
    assert.ok(earned<8);assert.equal(witchProgress(result.state),earned);assert.equal(target.instanceId,initial.instanceId);
    assert.deepEqual(result.state,gameReducer(s,a));restoreSave(result.state);witness=true;
  }
  assert.ok(witness,"No fixed controlled Eyes-of-Earth-Mother target transformation receipt");
});
test("v190 real two-health purchase of ordinary Tumultuous Growth through each existing dynamic currency trinket settles health not gold",()=>{
  for(const [id,progress] of [["lesser-trinket-bg32-magicitem-822",0],["greater-trinket-bg30-magicitem-701",3]] as const){
    let s=spellOnly(tumultuousFixture(),S15_TUMULTUOUS_GROWTH_ID,4);const p=s.players[0],offer=p.spellShop!;assert.ok(offer);
    p.trinketIds=[id];p.trinketCounters[id]=progress;p.gold=0;p.health=20;p.armor=0;
    const quote=getTavernSpellPurchaseQuote(s,p.id,offer.instanceId);assert.deepEqual(quote,{currency:"health",cost:2,affordable:true});
    const insufficient=structuredClone(s);insufficient.players[0].health=1;
    const a={type:"BUY_TAVERN_SPELL" as const,spellInstanceId:offer.instanceId};assert.equal(getTavernSpellPurchaseQuote(insufficient,p.id,offer.instanceId)?.affordable,false);
    assert.equal(gameTransition(insufficient,a).accepted,false);assert.deepEqual(gameReducer(insufficient,a),insufficient);
    const rows:AiTumultuousReceipt[]=[];const result=gameTransitionWithTumultuousDiagnostics(s,a,r=>rows.push(r));assert.ok(result.accepted);assert.deepEqual(result.state,gameReducer(s,a));
    const next=result.state.players[0];assert.equal(next.health,18);assert.equal(next.armor,0);assert.equal(next.gold,0);assert.ok(next.hand.some(c=>c.instanceId===offer.instanceId));
    assert.deepEqual(rows.filter(r=>r.kind==="purchase"),[{kind:"purchase",seat:p.id,round:s.round,spellId:offer.instanceId,currency:"health",cost:2}]);
    const updated=next.trinketCounters[id];s=spellOnly(result.state,S15_TUMULTUOUS_GROWTH_ID,4);s.players[0].trinketIds=[id];s.players[0].trinketCounters[id]=updated;
    assert.equal(getTavernSpellPurchaseQuote(s,p.id,s.players[0].spellShop!.instanceId)?.currency,"gold");
  }
});

// R222 observation only. A real group-vs-single alternative with the native
// Beast army trigger validates the instrument, not a formal AI improvement.
test("v190 Forest Bounty detached actual choice observation detects immediate own-board Moonbeast synergy and leaves native baseline identical",()=>{
  let s=v179Fixture(S15_V190_ROSTER_VERSION);
  for(const id of ["s15-BG37_328","s15-BG37_326","s15-BGS_078","s15-BG35_602","s15-BGS_018","s15-BG19_010","s15-BG26_800"])s=engineerAdd(s,id);
  s=forestBuy(s);const human=s.players[0],ai=s.players[1],held=human.hand.find(c=>c.definitionId===S15_FOREST_BOUNTY_ID)!;
  const source=human.board.find(c=>c.definitionId==="s15-BG37_328")!;assert.equal(human.board.length,7);
  ai.board=[...human.board];ai.hand=[held];ai.tavernTier=5;ai.gold=0;ai.freeRefreshes=0;ai.shop=[];ai.spellShop=null;ai.additionalSpellShop=[];
  human.board=[];human.hand=[];human.shop=[];human.spellShop=null;human.additionalSpellShop=[];human.gold=0;
  for(const p of s.players){p.isHuman=false;p.heroPowerId=null;p.trinketIds=[];if(p!==ai){p.gold=0;p.freeRefreshes=0;}}
  const rows:AiForestBountyChoiceObservation[]=[];
  const next=advanceHeadlessGameWithForestBountyChoiceObservation(s,r=>rows.push(r));assert.deepEqual(next,advanceHeadlessGame(s));
  const row=rows.find(r=>r.seat===ai.id&&r.spellId===held.instanceId);assert.ok(row);assert.equal(row.baselineTarget,null);
  const alt=row.alternatives.find(a=>a.target===source.instanceId);assert.ok(alt?.accepted);
  const sum=(b:typeof row.baseline.board)=>b.reduce((n,c)=>[n[0]+c.attack,n[1]+c.health],[0,0]);
  const a=sum(alt.settled.board),b=sum(row.baseline.board);
  assert.deepEqual([a[0]-b[0],a[1]-b[1]],[19,19]);
  assert.deepEqual(alt.settled.resources.beastArmyAttackBonus-row.baseline.resources.beastArmyAttackBonus,3);
  assert.equal(alt.settled.rng,row.before.rng);assert.equal(row.baseline.rng,row.before.rng);
  assert.equal(alt.settled.globalUnchanged,true);assert.equal(row.baseline.globalUnchanged,true);
  assert.equal(alt.settled.ownMeta,row.baseline.ownMeta);assert.deepEqual(alt.settled.cardMeta,row.baseline.cardMeta);
  assert.deepEqual(alt.settled.board.map(c=>c.id),row.baseline.board.map(c=>c.id));
});

// R222 ordinary pool-only Mrrglton retirement; retain explicit generated
// family cards and the mixed-season existing Sticker implementation.
const MRRGLTON_PARENT_IDS=["BG35_140","BG35_141"] as const;
const ERRGL_STICKER_ID="lesser-trinket-bg35-magicitem-309";
function acquireV191Sticker(state:GameState):GameState{
  const p=state.players[0];p.gold=30;state.round=Math.max(state.round,6);
  state.pendingInteraction={kind:"trinketChoice",interactionId:"v191-sticker",playerId:p.id,sourceInstanceId:"v191-sticker-source",trinketTier:"lesser",optionIds:[ERRGL_STICKER_ID]};
  const result=gameTransition(state,{type:"RESOLVE_INTERACTION",interactionId:"v191-sticker",optionInstanceId:ERRGL_STICKER_ID});assert.ok(result.accepted);
  assert.ok(result.state.players[0].trinketIds.includes(ERRGL_STICKER_ID));assert.equal(result.state.players[0].gold,24);return result.state;
}
test("v191 only three ordinary Murloc identities removed, all tiers retain positive stock, three modes and v190 historical ordinary/golden preserved",()=>{
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(1407253,undefined,season,S15_V190_ROSTER_VERSION),now=createGame(1407253,undefined,season,S15_V191_ROSTER_VERSION);
    assert.deepEqual(Object.keys(old.pool).filter(id=>!Object.hasOwn(now.pool,id)).sort(),[...S15_V191_RETIRED_MINION_IDS].sort());
    assert.deepEqual(Object.keys(now.pool).filter(id=>!Object.hasOwn(old.pool,id)),[]);assert.deepEqual(old.spellPool,now.spellPool);
    assert.ok(S15_V191_RETIRED_MINION_IDS.every(id=>old.pool[id]>0));
    const positive=Object.entries(now.pool).filter(([id,count])=>count>0&&getMinionDefinition(id).tribes?.includes("murloc"));
    for(let tier=1;tier<=6;tier++)assert.ok(positive.some(([id])=>getMinionDefinition(id).tier===tier));
    restoreSave(old);restoreSave(now);
    for(const id of S15_V191_RETIRED_MINION_IDS){const invalid=structuredClone(now);invalid.pool[id]=1;assert.equal(normalizePersistedGameState(invalid),null);}
  }
  for(const id of S15_V191_RETIRED_MINION_IDS)for(const copies of [1,3]){
    const old=engineerAdd(v179Fixture(S15_V190_ROSTER_VERSION),id,copies);
    const source=old.players[0].board.find(c=>c.definitionId===id)!;assert.equal(source.golden,copies===3);assert.equal(source.poolCopies,copies);restoreSave(old);
    const converted=structuredClone(old);converted.contentVersion=S15_V191_ROSTER_VERSION;for(const retired of S15_V191_RETIRED_MINION_IDS)delete converted.pool[retired];assert.equal(normalizePersistedGameState(converted),null);
  }
  let s=createGame(1407253,undefined,FROSTLAMP_SEASON_ID,S15_V191_ROSTER_VERSION);s.players[0].tavernTier=6;
  for(let i=0;i<30;i++){s.players[0].gold=10;s=gameReducer(s,{type:"REFRESH_SHOP"});assert.ok(s.players[0].shop.length>0&&!s.players[0].shop.some(c=>isV191RetiredMinion(c.definitionId)));}restoreSave(s);
});
test("v191 real retained Errgl Sticker both generated parents cost no shared copies, true triple and family battlecry, no pool reintroduction on selling",()=>{
  for(const [parent,rng] of [["BG35_140",1],["BG35_141",0xdeadbeef]] as const){
    // Find a fixed control RNG that selects this parent on actual acquisition.
    let s:GameState|undefined;
    for(const fixed of [rng,0x87654321,0xabcdef01,0x9e3779b1,0x12345678,0xfedcba98]){
      let trial=engineerAdd(v179Fixture(S15_V191_ROSTER_VERSION),"s15-BG31_149");trial.rngState=fixed;
      trial=acquireV191Sticker(trial);
      if(trial.players[0].hand.some(c=>c.definitionId===parent)){s=trial;break;}
    }
    assert.ok(s);const first=s.players[0].hand.find(c=>c.definitionId===parent)!;assert.ok(first.kind==="minion");assert.equal(first.poolCopies,0);restoreSave(s);
    const target=s.players[0].board[0],oldStats=[target.attack,target.health];s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:first.instanceId});
    const source=s.players[0].board.find(c=>c.instanceId===first.instanceId)!;assert.ok(source&&!source.golden);assert.equal(s.players[0].mrrgltonsPlayed,1);
    const retained=s.players[0].board.find(c=>c.instanceId===target.instanceId)!;
    assert.deepEqual([retained.attack-oldStats[0],retained.health-oldStats[1]],parent==="BG35_140"?[3,0]:[0,3]);
    // Native free warband copy refresh: generated parents can be shown by an
    // explicit copying effect but acquiring them must never create pool stock.
    const trinket="greater-trinket-bg35-magicitem-930";s.players[0].gold=30;s.pendingInteraction={kind:"trinketChoice",interactionId:"v191-refresh",playerId:s.players[0].id,sourceInstanceId:"v191-refresh-source",trinketTier:"greater",optionIds:[trinket]};
    s=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:"v191-refresh",optionInstanceId:trinket});assert.ok(s.players[0].trinketIds.includes(trinket));assert.equal(getTavernRefreshQuote(s,s.players[0].id)?.cost,0);
    s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].lastHelpfulRefreshKind,"warbandCopies");
    const copy=s.players[0].shop.find(c=>c.definitionId===parent)!;assert.ok(copy);assert.equal(copy.poolCopies,0);assert.equal(copy.poolCopiesOnPurchase,undefined);restoreSave(s);
    const index=s.players[0].shop.indexOf(copy);s.players[0].gold=30;s=gameReducer(s,{type:"BUY_MINION",shopIndex:index});
    assert.ok(s.players[0].hand.some(c=>c.kind==="minion"&&c.instanceId===copy.instanceId&&c.poolCopies===0));
    const invalid=structuredClone(s);const bad=invalid.players[0].hand.find(c=>c.kind==="minion"&&c.instanceId===copy.instanceId);assert.ok(bad?.kind==="minion");bad.poolCopies=1;assert.equal(normalizePersistedGameState(invalid),null);
    // Actual start-of-recruit grants continue; use the sufficient physical
    // two copies already owned and real random Sticker acquisitions to triple.
    const enemy=s.players[1];enemy.board=[structuredClone(s.players[0].board[0])];enemy.board[0].instanceId="v191-enemy-"+parent;enemy.board[0].poolCopies=0;enemy.board[0].attack=1;enemy.board[0].health=1;
    enemy.heroPowerId=null;enemy.trinketIds=[];enemy.gold=0;enemy.health=100;
    for(const p of s.players.slice(2)){p.alive=false;p.health=0;p.board=[];p.hand=[];p.shop=[];p.gold=0;}
    s.players[0].health=100;s.lobbySystemsEnabled=false;s.systemEventId=null;
    for(let i=0;i<12&&!s.players[0].hand.some(c=>c.kind==="minion"&&c.definitionId===parent&&c.golden);i++){
      s=gameReducer(s,{type:"END_TURN"});assert.equal(s.phase,"combat");s=gameReducer(s,{type:"CONTINUE"});assert.equal(s.phase,"recruit");
      assert.ok(!s.players[0].hand.some(c=>c.kind==="minion"&&MRRGLTON_PARENT_IDS.some(id=>id===c.definitionId)&&c.poolCopies>0));
      restoreSave(s);
    }
    const golden=s.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===parent&&c.golden);assert.ok(golden?.kind==="minion");assert.equal(golden.poolCopies,0);
    const before=s.players[0].mrrgltonsPlayed;s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:golden.instanceId});
    assert.equal(s.players[0].mrrgltonsPlayed,before+1);const at=s.players[0].board.findIndex(c=>c.definitionId===parent&&c.golden);assert.ok(at>=0);
    s=gameReducer(s,{type:"SELL_MINION",boardIndex:at});assert.ok(S15_V191_RETIRED_MINION_IDS.every(id=>!Object.hasOwn(s.pool,id)));restoreSave(s);
  }
});
test("v191 actual dynamic Murloc purchase classification: single printed tribe GreyMist and Brann typed only by retained Portrait",()=>{
  let s=v179Fixture(S15_V191_ROSTER_VERSION);
  const grey=getMinionDefinition(S15_GREYMIST_ID);assert.equal(grey.tribe,"murloc");assert.equal(grey.tribes,undefined);
  s=buyCopies(s,S15_GREYMIST_ID,1);
  const got=s.players[0].hand.find(c=>c.definitionId===S15_GREYMIST_ID);assert.ok(got?.kind==="minion"&&got.tribes.includes("murloc"));
  const id="greater-trinket-bg30-magicitem-418";s.players[0].gold=30;
  s.pendingInteraction={kind:"trinketChoice",interactionId:"v191-brann-portrait",playerId:s.players[0].id,sourceInstanceId:"v191-brann-source",trinketTier:"greater",optionIds:[id]};
  s=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:"v191-brann-portrait",optionInstanceId:id});assert.ok(s.players[0].trinketIds.includes(id));
  const printed=getMinionDefinition("BG_LOE_077");assert.equal(printed.tribe,"neutral");assert.deepEqual(printed.tribes,[]);
  s=refreshOnly(s,"BG_LOE_077",1,6);const offer=s.players[0].shop[0];assert.ok(offer);
  s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});const bought=s.players[0].hand.find(c=>c.instanceId===offer.instanceId);
  assert.ok(bought?.kind==="minion"&&bought.tribes.includes("murloc")&&bought.tribes.includes("dragon"));
  restoreSave(s);
});

// Fixed 260747 seven former ordinary Pirate prints; no named active generator.
test("v192 exactly removes seven ordinary Pirates in all three modes; old inventory and new tier coverage",()=>{
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(1407253,undefined,season,S15_V191_ROSTER_VERSION),now=createGame(1407253,undefined,season,S15_V192_ROSTER_VERSION);assert.ok(now.activeTribes.includes("pirate"));
    assert.deepEqual(Object.keys(old.pool).filter(id=>!Object.hasOwn(now.pool,id)).sort(),[...S15_V192_RETIRED_MINION_IDS].sort());assert.deepEqual(Object.keys(now.pool).filter(id=>!Object.hasOwn(old.pool,id)),[]);assert.deepEqual(now.spellPool,old.spellPool);
    assert.ok(S15_V192_RETIRED_MINION_IDS.every(id=>old.pool[id]>0));for(let t=1;t<=6;t++)assert.ok(Object.entries(now.pool).some(([id,n])=>n>0&&getMinionDefinition(id).tier===t&&getMinionDefinition(id).tribes?.includes("pirate")));
    restoreSave(old);restoreSave(now);for(const id of S15_V192_RETIRED_MINION_IDS){const invalid=structuredClone(now);invalid.pool[id]=0;assert.equal(normalizePersistedGameState(invalid),null);}
  }
});
test("v192 preserved old legal individual and true Golden owned Pirates, rejects forged cross-version physical entities",()=>{
  for(const id of S15_V192_RETIRED_MINION_IDS)for(const copies of [1,3]){
    const old=engineerAdd(v179Fixture(S15_V191_ROSTER_VERSION),id,copies);const source=old.players[0].board.find(c=>c.definitionId===id)!;
    assert.equal(source.golden,copies===3);assert.equal(source.poolCopies,copies);restoreSave(old);
    const invalid=structuredClone(old);invalid.contentVersion=S15_V192_ROSTER_VERSION;for(const retired of S15_V192_RETIRED_MINION_IDS)delete invalid.pool[retired];assert.equal(normalizePersistedGameState(invalid),null);
  }
});
test("v192 actual surviving new Pirate true triple, Bounty grants, actual random shops and legacy Gambler selling",()=>{
  let old=engineerAdd(v179Fixture(S15_V191_ROSTER_VERSION),"BGS_049",3);const before=old.players[0].gold;old=gameReducer(old,{type:"SELL_MINION",boardIndex:0});assert.equal(old.players[0].gold,before+6);assert.ok(old.pool.BGS_049>=3);restoreSave(old);
  let now=engineerAdd(v179Fixture(S15_V192_ROSTER_VERSION),"BG33_821",3);assert.ok(now.players[0].board.some(c=>c.definitionId==="BG33_821"&&c.golden&&c.poolCopies===3));assert.ok(now.players[0].hand.filter(c=>c.definitionId.startsWith("tavern-spell-")&&c.definitionId.endsWith("-bounty")).length>=2);
  restoreSave(now);now=v179Fixture(S15_V192_ROSTER_VERSION);now.players[0].tavernTier=6;for(let i=0;i<30;i++){now.players[0].gold=10;now=gameReducer(now,{type:"REFRESH_SHOP"});assert.ok(now.players[0].shop.length>0&&!now.players[0].shop.some(c=>isV192RetiredMinion(c.definitionId)));}restoreSave(now);
});

const V193_WISDOM="tavern-spell-knockoff-wisdomball",V193_AVALANCHE="tavern-spell-stacked-avalanche";
function acquireV193Greater(s:GameState,id:string):GameState{
  const p=s.players[0];p.gold=30;s.pendingInteraction={kind:"trinketChoice",interactionId:"v193-"+id,playerId:p.id,sourceInstanceId:"v193-trinket",trinketTier:"greater",optionIds:[id]};
  const next=gameTransition(s,{type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:id});assert.ok(next.accepted);assert.ok(next.state.players[0].trinketIds.includes(id));assert.equal(next.state.players[0].gold,30-getTrinketDefinition(id).cost);return next.state;
}
function castV193Held(s:GameState,id:string,targetInstanceId?:string):GameState{
  const held=s.players[0].hand.find(c=>c.definitionId===id);assert.ok(held?.kind==="tavernSpell");const result=gameTransition(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:held.instanceId,targetInstanceId});assert.ok(result.accepted);return result.state;
}
test("v193 exactly removes five ordinary spells in three modes; old purchase hand and frozen shop remain, new stock/offer forgery rejected",()=>{
  for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
    const old=createGame(1407253,undefined,season,S15_V192_ROSTER_VERSION),now=createGame(1407253,undefined,season,S15_V193_ROSTER_VERSION);assert.deepEqual(now.pool,old.pool);assert.deepEqual(Object.keys(old.spellPool).filter(id=>!Object.hasOwn(now.spellPool,id)).sort(),[...S15_V193_RETIRED_TAVERN_SPELL_IDS].sort());assert.deepEqual(Object.keys(now.spellPool).filter(id=>!Object.hasOwn(old.spellPool,id)),[]);restoreSave(old);restoreSave(now);
    for(const id of S15_V193_RETIRED_TAVERN_SPELL_IDS){assert.ok(getTavernSpellDefinition(id));const invalid=structuredClone(now);invalid.spellPool[id]=0;assert.equal(normalizePersistedGameState(invalid),null);const offered=spellOnly(structuredClone(old),id,6);assert.equal(offered.players[0].spellShop?.definitionId,id);const frozen=gameReducer(offered,{type:"TOGGLE_FREEZE"});assert.ok(restoreSave(frozen).players[0].frozen);
      const forged=structuredClone(now);forged.players[0].spellShop=offered.players[0].spellShop;assert.equal(normalizePersistedGameState(forged),null);const paid=gameReducer(offered,{type:"BUY_TAVERN_SPELL",spellInstanceId:offered.players[0].spellShop!.instanceId});assert.ok(restoreSave(paid).players[0].hand.some(c=>c.definitionId===id));}
  }
  let fresh=v179Fixture(S15_V193_ROSTER_VERSION);fresh.players[0].tavernTier=6;for(let i=0;i<30;i++){fresh.players[0].gold=10;fresh=gameReducer(fresh,{type:"REFRESH_SHOP"});assert.ok(fresh.players[0].spellShop&&!isV193RetiredTavernSpell(fresh.players[0].spellShop.definitionId));}restoreSave(fresh);
});
test("v193 actual new Wisdomball Supply generates, casts, current end-turn copy and repeat grant without shared spell stock",()=>{
  let s=engineerAdd(v179Fixture(S15_V193_ROSTER_VERSION),"BG35_123");s=acquireV193Greater(s,"greater-trinket-bg31-magicitem-903");assert.equal(s.players[0].hand.filter(c=>c.definitionId===V193_WISDOM).length,1);restoreSave(s);
  const before=s.players[0].helpfulRefreshes;s=castV193Held(s,V193_WISDOM);assert.equal(s.players[0].helpfulRefreshes,before+2);assert.equal(s.players[0].lastTavernSpellDefinitionId,V193_WISDOM);assert.ok(!Object.hasOwn(s.spellPool,V193_WISDOM));restoreSave(s);
  s.players[0].health=100;s=gameReducer(s,{type:"END_TURN"});assert.equal(s.phase,"combat");assert.equal(s.players[0].hand.filter(c=>c.definitionId===V193_WISDOM).length,1);restoreSave(s);
  s=gameReducer(s,{type:"CONTINUE"});assert.equal(s.phase,"recruit");assert.equal(s.players[0].hand.filter(c=>c.definitionId===V193_WISDOM).length,2);assert.ok(!Object.hasOwn(s.spellPool,V193_WISDOM));restoreSave(s);
});
test("v193 actual current Avalanche Sticker grant plus targeted sale transfers, four real sales repeat with no shared stock",()=>{
  let s=engineerAdd(v179Fixture(S15_V193_ROSTER_VERSION),"BGS_119");s=engineerAdd(s,"BG26_817");s=acquireV193Greater(s,"greater-trinket-bg35-magicitem-863");assert.equal(s.players[0].hand.filter(c=>c.definitionId===V193_AVALANCHE).length,1);
  const elemental=s.players[0].board[0],sold=s.players[0].board[1],before=[elemental.attack,elemental.health];s=castV193Held(s,V193_AVALANCHE,sold.instanceId);
  assert.ok(!s.players[0].board.some(c=>c.instanceId===sold.instanceId));assert.deepEqual([s.players[0].board[0].attack,s.players[0].board[0].health],[before[0]+sold.attack,before[1]+sold.health]);assert.ok(!Object.hasOwn(s.spellPool,V193_AVALANCHE));restoreSave(s);
  for(let i=0;i<3;i++){s=engineerAdd(s,"BG26_817");s=gameReducer(s,{type:"SELL_MINION",boardIndex:1});}assert.equal(s.players[0].hand.filter(c=>c.definitionId===V193_AVALANCHE).length,1);assert.ok(!Object.hasOwn(s.spellPool,V193_AVALANCHE));restoreSave(s);
});
test("v193 legacy Firelands Fugitive remains genuine generated Inferno in v56; ordinary spell Discover filters current retired IDs",()=>{
  let legacy=engineerAdd(v179Fixture(S15_V56_ROSTER_VERSION),"BG35_882");const before=legacy.players[0].board[0],gain=4+legacy.players[0].elementalsPlayedThisTurn;assert.ok(legacy.players[0].hand.some(c=>c.definitionId==="tavern-spell-blazing-inferno"));legacy=castV193Held(legacy,"tavern-spell-blazing-inferno",before.instanceId);assert.deepEqual([legacy.players[0].board[0].attack,legacy.players[0].board[0].health],[before.attack+gain,before.health+gain]);restoreSave(legacy);
  for(const fixed of [1,23,97,0x12345678,0xdeadbeef,0x87654321,0x1234abcd,0x9e3779b1]){let s=buyCopies(v179Fixture(S15_V193_ROSTER_VERSION),"BG28_550",1);s.rngState=fixed;s=playMinion(s,"BG28_550");assert.ok(s.pendingInteraction?.kind==="tavernSpellDiscover");const pending=s.pendingInteraction;assert.equal(pending.options.length,3);assert.ok(pending.options.every(c=>!isV193RetiredTavernSpell(c.definitionId)));restoreSave(s);
    const def=getTavernSpellDefinition(V193_WISDOM),forged=structuredClone(s);assert.ok(forged.pendingInteraction?.kind==="tavernSpellDiscover");forged.pendingInteraction.options[0]={...forged.pendingInteraction.options[0],definitionId:def.id,cardId:def.cardId,name:def.name,tier:def.tier,cost:def.cost,description:def.description,target:def.target};assert.equal(normalizePersistedGameState(forged),null);
    s=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:pending.interactionId,optionInstanceId:pending.options[0].instanceId});assert.ok(s.players[0].hand.some(c=>c.instanceId===pending.options[0].instanceId));restoreSave(s);
  }
});
test("v193 history retains old Fleeting Vigor and escalating Back to Back; current ordinary paid Pointy Arrow still resolves",()=>{
  let old=engineerAdd(v179Fixture(S15_V192_ROSTER_VERSION),"BG35_123");old=buyMissionSpell(old,"tavern-spell-fleeting-vigor");old=castV193Held(old,"tavern-spell-fleeting-vigor");assert.equal(old.players[0].nextCombatAttackBonus,2);assert.equal(old.players[0].nextCombatHealthBonus,1);
  for(const gain of [4,8]){old=buyMissionSpell(old,"tavern-spell-back-to-back");const before=old.players[0].board[0];old=castV193Held(old,"tavern-spell-back-to-back",before.instanceId);assert.deepEqual([old.players[0].board[0].attack,old.players[0].board[0].health],[before.attack+gain,before.health+gain]);}restoreSave(old);
  let current=engineerAdd(v179Fixture(S15_V193_ROSTER_VERSION),"BG35_123");current=buyMissionSpell(current,"tavern-spell-pointy-arrow");const before=current.players[0].board[0];current=castV193Held(current,"tavern-spell-pointy-arrow",before.instanceId);assert.deepEqual([current.players[0].board[0].attack,current.players[0].board[0].health],[before.attack+4,before.health]);assert.ok(S15_V193_RETIRED_TAVERN_SPELL_IDS.every(id=>!Object.hasOwn(current.spellPool,id)));restoreSave(current);
});

test("v193 native formal AI receives and casts its retained Wisdomball trinket grant, and plays a legal generated Avalanche",()=>{
  let s=v179Fixture(S15_V193_ROSTER_VERSION);for(const p of s.players){p.isHuman=false;p.health=100;p.gold=0;}s.players[1].trinketIds=["greater-trinket-bg31-magicitem-903"];
  const rows:AiV193SpellRetirementReceipt[]=[];s=advanceHeadlessGameWithV193SpellRetirementDiagnostics(s,r=>rows.push(r));assert.equal(s.phase,"combat");s=advanceHeadlessGameWithV193SpellRetirementDiagnostics(s,r=>rows.push(r));assert.equal(s.phase,"recruit");
  assert.ok(rows.some(r=>r.kind==="explicitGrant"&&r.seat==="player-1"&&r.definitionId===V193_WISDOM&&!r.poolPresent));assert.ok(s.players[1].hand.some(c=>c.definitionId===V193_WISDOM));s=advanceHeadlessGameWithV193SpellRetirementDiagnostics(s,r=>rows.push(r));assert.ok(rows.some(r=>r.kind==="cast"&&r.seat==="player-1"&&r.definitionId===V193_WISDOM&&r.fromHand));assert.ok(!Object.hasOwn(s.spellPool,V193_WISDOM));restoreSave(s);
  // Controlled ownership fixture: the spell and both bodies are actually
  // acquired by native actions, then transferred once to the formal test seat.
  let a=engineerAdd(v179Fixture(S15_V193_ROSTER_VERSION),"BGS_119");a=engineerAdd(a,"BG26_817");a=acquireV193Greater(a,"greater-trinket-bg35-magicitem-863");const human=a.players[0],ai=a.players[1];ai.board=human.board;human.board=[];ai.hand=human.hand;human.hand=[];ai.trinketIds=human.trinketIds;human.trinketIds=[];ai.trinketCounters=human.trinketCounters;human.trinketCounters={};for(const p of a.players){p.isHuman=false;p.gold=0;p.health=100;}ai.tavernTier=6;
  const castRows:AiV193SpellRetirementReceipt[]=[];a=advanceHeadlessGameWithV193SpellRetirementDiagnostics(a,r=>castRows.push(r));assert.ok(castRows.some(r=>r.kind==="cast"&&r.seat==="player-1"&&r.definitionId===V193_AVALANCHE&&r.fromHand));assert.ok(!Object.hasOwn(a.spellPool,V193_AVALANCHE));restoreSave(a);
});

// R265 independent save regression: originate temporary keywords through the
// normal purchase/cast API, then transform the same physical board instance.
for(const [seed,sourceId,spell,keyword,marker,replacementId] of [
    [117,"BG35_881",V114_FIRE,"reborn","temporaryReborn","s15-BG37_022"],
    [117,"BG35_881",V114_AIR,"windfury","temporaryWindfury","s15-BG37_022"],
    [117,"BG31_816",V114_FIRE,"reborn","temporaryReborn","s15-BG_DEEP_015"],
    [105,"BGS_126",V114_AIR,"windfury","temporaryWindfury","s15-BG25_016"],
  ] as const)test(`R265 Careful Mutation replaces temporary ${keyword} with ${replacementId}, preserving exact stats and pool`,()=>{
    let state=createGame(seed,undefined,FROSTLAMP_SEASON_ID,LIVE_ROSTER_VERSION);
    assert.ok(state.pool[sourceId]>0&&state.pool[replacementId]>0);
    state.lobbySystemsEnabled=false;state.systemEventId=null;
    state.players[0].heroPowerId=null;state.players[0].trinketIds=[];
    state=buyCopies(state,sourceId);state=playMinion(state,sourceId);
    const instanceId=state.players[0].board[0].instanceId;
    const invocation=buyInvocation(state,spell);
    state=restoreSave(gameReducer(invocation.state,{type:"CAST_TAVERN_SPELL",cardInstanceId:invocation.cardId,targetInstanceId:instanceId}));
    const source=state.players[0].board[0];assert.equal(source[keyword],true);assert.equal(source[marker],true);
    const originalStats=[source.attack,source.health];
    const mutation=buyInvocation(state,"tavern-spell-careful-mutation");
    state=mutation.state;
    for(const key of Object.keys(state.pool))state.pool[key]=0;
    state.pool[replacementId]=1;
    state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:mutation.cardId,targetInstanceId:instanceId});
    const transformed=state.players[0].board[0];
    assert.equal(transformed.definitionId,replacementId);assert.equal(transformed.instanceId,instanceId);
    assert.deepEqual([transformed.attack,transformed.health],originalStats);
    assert.equal(state.pool[sourceId],1);assert.equal(state.pool[replacementId],0);
    assert.equal(transformed[keyword],getMinionDefinition(replacementId)[keyword]===true);
    assert.notEqual(transformed[marker],true,"old temporary keyword must not survive replacement");
    state=restoreSave(state);
    assert.equal(state.players[0].board[0][keyword],getMinionDefinition(replacementId)[keyword]===true);
    const enemy=structuredClone(state.players[0].board[0]);enemy.instanceId="r265-enemy";enemy.poolCopies=0;
    state.players[1].board=[enemy];prepareTravelFight(state,1,1);state.players[0].gold=0;
    state=restoreSave(gameReducer(gameReducer(state,{type:"END_TURN"}),{type:"CONTINUE"}));
    assert.equal(state.players[0].board[0][keyword],getMinionDefinition(replacementId)[keyword]===true);
    assert.notEqual(state.players[0].board[0][marker],true);
});

for(const replacementId of ["s15-BG37_022","s15-BG37_006"] as const)test(`R265 Careful Mutation replaces temporary Resilient with printed ${replacementId} keyword`,()=>{
  let state=createGame(105,undefined,FROSTLAMP_SEASON_ID,LIVE_ROSTER_VERSION);
  state.lobbySystemsEnabled=false;state.systemEventId=null;state.players[0].heroPowerId=null;state.players[0].trinketIds=[];
  state=buyCopies(state,V117_BRISTLE);state=playMinion(state,V117_BRISTLE);
  const source=bristleSource(state);
  for(const [key] of V117_KEYWORDS)if(key!=="resilient")source[key]=true;
  state.players[0].gold=30;state.players[0].freeRefreshes=0;
  state=restoreSave(bristleRefresh(state,5));
  const granted=bristleSource(state);assert.equal(granted.resilient,true);assert.equal(granted.temporaryResilient,true);
  const originalStats=[granted.attack,granted.health],instanceId=granted.instanceId;
  const mutation=buyInvocation(state,"tavern-spell-careful-mutation");state=mutation.state;
  assert.ok(Object.hasOwn(state.pool,replacementId));
  for(const key of Object.keys(state.pool))state.pool[key]=0;
  state.pool[replacementId]=1;
  state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:mutation.cardId,targetInstanceId:instanceId});
  const transformed=state.players[0].board[0];assert.equal(transformed.definitionId,replacementId);
  assert.equal(transformed.instanceId,instanceId);assert.deepEqual([transformed.attack,transformed.health],originalStats);
  assert.equal(transformed.resilient===true,getMinionDefinition(replacementId).resilient===true);
  assert.notEqual(transformed.temporaryResilient,true);
  state=restoreSave(state);assert.equal(state.players[0].board[0].resilient===true,getMinionDefinition(replacementId).resilient===true);
  const enemy=structuredClone(state.players[0].board[0]);enemy.instanceId="r265-resilient-enemy";enemy.poolCopies=0;
  state.players[1].board=[enemy];prepareTravelFight(state,1,1);state.players[0].gold=0;
  state=restoreSave(gameReducer(gameReducer(state,{type:"END_TURN"}),{type:"CONTINUE"}));
  assert.equal(state.players[0].board[0].resilient===true,getMinionDefinition(replacementId).resilient===true);
});

for(const [spell,keyword,marker] of [[V114_FIRE,"reborn","temporaryReborn"],[V114_AIR,"windfury","temporaryWindfury"]] as const)test(`R265 Token of the Old Gods actual discover replaces old temporary ${keyword} provenance`,()=>{
  let state=createGame(117,undefined,FROSTLAMP_SEASON_ID,LIVE_ROSTER_VERSION);
  state.lobbySystemsEnabled=false;state.systemEventId=null;state.players[0].heroPowerId=null;state.players[0].trinketIds=[];
  state=buyCopies(state,"BG35_881");state=playMinion(state,"BG35_881");
  const id=state.players[0].board[0].instanceId;
  const purchased=buyInvocation(state,spell);state=restoreSave(gameReducer(purchased.state,{type:"CAST_TAVERN_SPELL",cardInstanceId:purchased.cardId,targetInstanceId:id}));
  assert.equal(state.players[0].board[0][marker],true);
  const trinketId="lesser-trinket-bg30-magicitem-416",player=state.players[0];player.gold=10;
  state.pendingInteraction={kind:"trinketChoice",interactionId:"r265-token",playerId:player.id,sourceInstanceId:"r265-offer",trinketTier:"lesser",optionIds:[trinketId]};
  state=gameReducer(state,{type:"RESOLVE_INTERACTION",interactionId:"r265-token",optionInstanceId:trinketId});
  const token=state.players[0].hand.find(c=>c.kind==="spellcraft"&&c.cardId==="BG30_MagicItem_416t");assert.ok(token);
  const replacements=["s15-BG37_022","s15-BG37_006","BG34_858"];
  for(const key of Object.keys(state.pool))state.pool[key]=replacements.includes(key)?2:0;
  state=gameReducer(state,{type:"CAST_SPELLCRAFT",cardInstanceId:token.instanceId,targetInstanceId:id});
  assert.ok(state.pendingInteraction?.kind==="discover");assert.equal(state.pendingInteraction.destination.kind,"transform");
  state=restoreSave(state);assert.ok(state.pendingInteraction?.kind==="discover");
  const choice=state.pendingInteraction.options.find(c=>c.definitionId==="s15-BG37_022");assert.ok(choice);
  state=gameReducer(state,{type:"RESOLVE_INTERACTION",interactionId:state.pendingInteraction.interactionId,optionInstanceId:choice.instanceId});
  const transformed=state.players[0].board[0];assert.equal(transformed.instanceId,id);assert.equal(transformed.definitionId,choice.definitionId);
  assert.deepEqual([transformed.attack,transformed.health],[choice.attack,choice.health]);
  assert.equal(transformed[keyword],false);assert.notEqual(transformed[marker],true);
  assert.equal(state.pool.BG35_881,1);assert.equal(state.pool[choice.definitionId],1);
  restoreSave(state);
});
