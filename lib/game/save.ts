import {S15_TIMEWARP_PAINTER_ID,S15_TIMEWARP_PAINTER_OLD_ID,hasV245Rules} from "./s15-rotation-v245.ts";
import {hasV242Rules,isV242RetiredMinion} from "./s15-rotation-v242.ts";
import {hasV241Rules,isV241RetiredMinion} from "./s15-rotation-v241.ts";
import {hasV219Rules,S15_GROUNDBREAKER_ID,S15_GROUNDBREAKER_OLD_ID} from "./s15-rotation-v219.ts";
import {hasV211Rules,isSpellThresholdTrinket,spellThresholdTrinketRules} from "./s15-rotation-v211.ts";
import {hasV210Rules,isDeathRewardTrinket,deathRewardTrinketRules} from "./s15-rotation-v210.ts";
import {hasV204Rules,S15_GREATER_BALLER_ID,greaterBallerThreshold} from "./s15-rotation-v204.ts";
import {hasV202Rules,S15_NAZJATAR_POSTCARD_ID,nazjatarPostcardThreshold} from "./s15-rotation-v202.ts";
import {hasV200Rules,S15_LAVA_LAMP_ID,lavaLampThreshold} from "./s15-rotation-v200.ts";
import {hasV199Rules,S15_SHARK_CANNON_ID,isV199SharkCannonCounter} from "./s15-rotation-v199.ts";
import {hasV196Rules,heartOfForestThreshold,S15_HEART_OF_FOREST_ID} from "./s15-rotation-v196.ts";
import {hasV195Rules,TAE_THELAN_POWER} from "./s15-rotation-v195.ts";
import {hasV194Rules,SAURFANG_POWER,RAKANISHU_POWER} from "./s15-rotation-v194.ts";
import {hasV193Rules,isV193RetiredTavernSpell} from "./s15-rotation-v193.ts";
import {hasV191Rules,isV191RetiredMinion} from "./s15-rotation-v191.ts";
import {hasV189Rules,S15_FOREST_BOUNTY_ID,FOREST_BOUNTY_ALL,forestBountyTargetOption} from "./s15-rotation-v189.ts";
import {hasV185Rules,S15_OTHAAR_POWER_ID} from "./s15-rotation-v185.ts";
import {hasV184Rules,S15_KRAGG_POWER_ID} from "./s15-rotation-v184.ts";
import {hasV183Rules,S15_RENO_POWER_ID} from "./s15-rotation-v183.ts";
import {hasV182Rules,isV182HeroLobbyAvailable} from "./s15-rotation-v182.ts";
import {S15_SCARLET_SURVIVOR_ID,hasV177Rules} from "./s15-rotation-v177.ts";
import {hasV176Rules} from "./s15-rotation-v176.ts";
import {hasV175Rules,VAULT_SYSTEM_EVENT_ID,VAULT_PENDING_ROUND_COUNTER} from "./s15-rotation-v175.ts";
import {hasV174Rules} from "./s15-rotation-v174.ts";
import {hasV170Rules,isV170TrinketAvailable} from "./s15-rotation-v170.ts";
import {hasV169Rules,S15_KODO_ID} from "./s15-rotation-v169.ts";
import {hasV168Rules,S15_V168_ADDITIONS} from "./s15-rotation-v168.ts";
import {hasV167Rules,S15_STONE_AGE_SLAB_ID} from "./s15-rotation-v167.ts";
import {hasV165Rules,S15_GENERATED_SURPRISE_ID} from "./s15-rotation-v165.ts";
import {hasV164Rules,S15_CRAFTY_COOKFIRE_ID,COOKFIRE_KEYWORD_GAINS_COUNTER,cookfireMissionDescription} from "./s15-rotation-v164.ts";
import {hasV158Rules,S15_MANGLED_BANDIT_ID} from "./s15-rotation-v158.ts";
import {hasV161Rules,S15_WINNERS_BREAD_ID} from "./s15-rotation-v161.ts";
import {WINNERS_BREAD_ATTACK_COUNTER,WINNERS_BREAD_HEALTH_COUNTER,WINNERS_BREAD_ROUND_COUNTER} from "./winners-bread.ts";
import {hasV157Rules,squirkyCanImproveSpell,S15_SQUIRKY_ID} from "./s15-rotation-v157.ts";
import { hasV156Rules } from "./s15-rotation-v156.ts";
import { hasV152Rules, S15_PATRON_GATHERER_ID } from "./s15-rotation-v152.ts";
import { hasV150Rules, S15_V150_GENERATED_ONLY_PRINTS } from "./s15-rotation-v150.ts";
import { hasV149Rules, isV149RetiredTavernSpell } from "./s15-rotation-v149.ts";
import { S15_REEF_EXPLORER_ID, hasV147Rules } from "./s15-rotation-v147.ts";
import { hasV146Rules, S15_MAW_CASTER_ID } from "./s15-rotation-v146.ts";
import { hasV145Rules, S15_DECOY_CONJURER_ID } from "./s15-rotation-v145.ts";
import { hasV143Rules } from "./s15-rotation-v144.ts";
import { S15_UNBOUND_TEMPEST_ID } from "./s15-rotation-v143.ts";
import { S15_V142_ROSTER_VERSION, S15_GRAVEYARD_SKULKER_ID } from "./s15-rotation-v142.ts";
import { S15_V141_ROSTER_VERSION, S15_SCARETAKER_ID } from "./s15-rotation-v141.ts";
import { S15_V140_ROSTER_VERSION } from "./s15-rotation-v140.ts";
import { S15_V139_ROSTER_VERSION, S15_OSSIFIER_ID, OSSIFIER_CASTS_COUNTER } from "./s15-rotation-v139.ts";
import { S15_V138_ROSTER_VERSION, S15_TEMPLE_KEEPER_ID } from "./s15-rotation-v138.ts";
import { S15_V137_ROSTER_VERSION, S15_CROOKED_BANKER_ID } from "./s15-rotation-v137.ts";
import { S15_V136_ROSTER_VERSION, S15_REVERBER_DRAKE_ID } from "./s15-rotation-v136.ts";
import { S15_V135_ROSTER_VERSION, S15_EFFICIENT_ENGINEER_ID } from "./s15-rotation-v135.ts";
import { S15_V134_ROSTER_VERSION, S15_SCALED_SOVEREIGN_ID, S15_ACTIVATION_USED_ROUND_COUNTER } from "./s15-rotation-v134.ts";
import { S15_ECHOING_ROAR_ID } from "./s15-rotation-v133.ts";
import { RECURRING_GROWTH_ATTACK_COUNTER, RECURRING_GROWTH_HEALTH_COUNTER, recurringGrowthDescription } from "./recurring-growth.ts";
import { S15_V133_ROSTER_VERSION } from "./s15-rotation-v133.ts";
import { S15_V132_ROSTER_VERSION, S15_AUREATE_LAUREATE_ID } from "./s15-rotation-v132.ts";
import { S15_V131_ROSTER_VERSION } from "./s15-rotation-v131.ts";
import { S15_V130_ROSTER_VERSION, S15_FUTUREFIN_ID } from "./s15-rotation-v130.ts";
import { S15_V129_ROSTER_VERSION, S15_GREYMIST_ID, GREYMIST_DAMAGE_COUNTER, S15_BIG_BRANN_PLAY_ID } from "./s15-rotation-v129.ts";
import { S15_V128_ROSTER_VERSION, S15_TREASURE_PARROT_ID, PARROT_DAMAGE_COUNTER } from "./s15-rotation-v128.ts";
import { S15_V127_ROSTER_VERSION, S15_LOTI_ID, LOTI_DAMAGE_COUNTER } from "./s15-rotation-v127.ts";
import { S15_V126_ROSTER_VERSION } from "./s15-rotation-v126.ts";
import { S15_V125_ROSTER_VERSION, S15_BOT_LAUNCHER_ID, BOT_LAUNCHER_SHIELD_LOSSES_COUNTER } from "./s15-rotation-v125.ts";
import { S15_V124_ROSTER_VERSION, S15_THORN_WITCH_ID, THORN_WITCH_SPELLS_COUNTER } from "./s15-rotation-v124.ts";
import { S15_V123_ROSTER_VERSION, S15_IMPERIAL_ID, IMPERIAL_ATTACKS_COUNTER } from "./s15-rotation-v123.ts";
import { S15_V122_ROSTER_VERSION, S15_CRYPT_CRAWLER_ID, CRAWLER_DEATHS_COUNTER } from "./s15-rotation-v122.ts";
import { S15_V121_ROSTER_VERSION } from "./s15-rotation-v121.ts";
import { S15_V120_ROSTER_VERSION, S15_OBSESSIVE_ARTISAN_ID, ARTISAN_PURCHASES_COUNTER, ARTISAN_PENDING_DISCOVERS_COUNTER } from "./s15-rotation-v120.ts";
import { S15_V119_ROSTER_VERSION } from "./s15-rotation-v119.ts";
import { S15_FREE_TRAVEL_WINNER_ID } from "./s15-rotation-v112.ts";
import { S15_AMBITIOUS_CANNONEER_ID } from "./s15-rotation-v110.ts";
import { S15_UNHOLY_RITUAL_DEATHRATTLE_ID } from "./s15-rotation-v95.ts";
import {
  CURRENT_ROSTER_VERSION,
  S15_V94_ROSTER_VERSION,
  S15_V95_ROSTER_VERSION,
  S15_V96_ROSTER_VERSION,
  S15_V97_ROSTER_VERSION,
  S15_V98_ROSTER_VERSION,
  S15_V102_ROSTER_VERSION,
  S15_V117_ROSTER_VERSION,
  S15_V118_ROSTER_VERSION,
  S15_V116_ROSTER_VERSION,
  S15_V115_ROSTER_VERSION,
  S15_V114_ROSTER_VERSION,
  S15_V113_ROSTER_VERSION,
  S15_V112_ROSTER_VERSION,
  S15_V111_ROSTER_VERSION,
  S15_V110_ROSTER_VERSION,
  S15_V109_ROSTER_VERSION,
  S15_V108_ROSTER_VERSION,
  S15_V107_ROSTER_VERSION,
  S15_V106_ROSTER_VERSION,
  S15_V105_ROSTER_VERSION,
  S15_V104_ROSTER_VERSION,
  S15_V103_ROSTER_VERSION,
  S15_V101_ROSTER_VERSION,
  S15_V100_ROSTER_VERSION,
  S15_V99_ROSTER_VERSION,
  isS15RotationRosterVersion,
  rosterRotationEligibility,
  isPlayableRosterVersion,
  TIER_SEVEN_MINION_DEFINITIONS,
  TIMEWARP_MINION_DEFINITIONS,
  TRIBE_NAMES,
  getMinionDefinition,
} from "./content.ts";
import {
  FROSTLAMP_EXPANSION_MINION_DEFINITIONS,
  FROSTLAMP_V174_ADDITIONS,
  FROSTLAMP_V176_ACCOUNTANT_ID,FROSTLAMP_ACCOUNTANT_LEGACY_ID,FROSTLAMP_V176_MINION_DEFINITIONS,
  FROSTLAMP_V174_MINION_DEFINITIONS,
  FROSTLAMP_V174_REPLACED_IDS,
  FROSTLAMP_MINION_DEFINITIONS,
  FROSTLAMP_SEASON_ID,
  FROSTLAMP_V1_MINION_DEFINITIONS,
  isFrostlampSeason,
} from "./frostlamp-season.ts";
import {
  TAVERN_SPELL_DEFINITIONS,
  getTavernSpellDefinition,
  tavernSpellDefinitionsForSeason,
  tavernSpellRotationEligibility,
  tavernSpellIsAvailable,
} from "./tavern-spells.ts";
import {
  DEFAULT_INITIAL_HEALTH,
  isValidInitialHealth,
} from "./setup.ts";
import {
  HERO_POWER_COUNTER_KEYS,
  createInitialHeroPowerCounters,
  isHeroDefinitionId,
  isHeroPowerDefinitionId,
} from "./hero-powers.ts";
import { isHeroSecretDefinitionId } from "./hero-secrets.ts";
import { refreshTimewarpDescription } from "./timewarp.ts";
import {
  GREATER_TRINKET_ROUND,
  LESSER_TRINKET_ROUND,
  areOwnedTrinketDefinitionIdsValid,
  getTrinketAliasKind,
  getTrinketDefinition,
  isSystemEventDefinitionId,
  isSystemTavernSpellDefinitionId,
  isTrinketDefinitionId,
  trinketCanBeOfferedWithHeroPower,
} from "./lobby-systems.ts";
import {
  areTrinketOfferCandidatesValid,
  type TrinketOfferBoardUnit,
} from "./trinket-offers.ts";
import type {
  TavernSpellDefinition,
  TavernSpellInstance,
  TavernTier,
  Tribe,
} from "./types.ts";

export const LEGACY_SCHEMA_5_CONTENT_VERSION =
  "battlegrounds-36.0.3-247416-v9";
export const LEGACY_SCHEMA_6_CONTENT_VERSION =
  "battlegrounds-36.0.3-247416-v10";
export const LEGACY_SCHEMA_7_CONTENT_VERSION =
  "battlegrounds-36.0.3-247416-v11";
export const LEGACY_SCHEMA_8_CONTENT_VERSION =
  "battlegrounds-36.0.3-247416-v12";
export const LEGACY_SCHEMA_9_CONTENT_VERSION =
  "battlegrounds-36.0.3-247416-v13";
export const LEGACY_SCHEMA_10_CONTENT_VERSION =
  "battlegrounds-36.0.3-247416-v14";
export const LEGACY_SCHEMA_11_CONTENT_VERSION =
  "battlegrounds-36.0.3-247416-v15";
export const LEGACY_SCHEMA_11_CONTENT_VERSION_V16 =
  "battlegrounds-36.0.3-247416-v16";
export const LEGACY_SCHEMA_11_CONTENT_VERSION_V17 =
  "battlegrounds-36.0.3-247416-v17";
export const LEGACY_SCHEMA_11_CONTENT_VERSION_V18 =
  "battlegrounds-36.0.3-247416-v18";
export const LEGACY_SCHEMA_11_CONTENT_VERSION_V19 =
  "battlegrounds-36.0.3-247416-v19";
export const LEGACY_SCHEMA_11_CONTENT_VERSION_V20 =
  "battlegrounds-36.0.3-247416-v20";
export const LEGACY_SCHEMA_11_CONTENT_VERSION_V21 =
  "battlegrounds-36.0.3-247416-v21";
export const LEGACY_SCHEMA_11_CONTENT_VERSION_V22 =
  "battlegrounds-36.0.3-247416-v22";
export const LEGACY_SCHEMA_11_CONTENT_VERSION_V23 =
  "battlegrounds-36.0.3-247416-v23";
export const LEGACY_SCHEMA_11_CONTENT_VERSION_V24 =
  "battlegrounds-36.0.3-247416-v24";
export const LEGACY_SCHEMA_11_CONTENT_VERSION_V25 =
  "battlegrounds-36.0.3-247416-v25";
export const LEGACY_SCHEMA_11_CONTENT_VERSION_V26 =
  "battlegrounds-36.0.3-247416-v26";
export const LEGACY_SCHEMA_11_CONTENT_VERSION_V27 =
  "battlegrounds-36.0.3-247416-v27";
export const LEGACY_SCHEMA_11_CONTENT_VERSION_V28 =
  "battlegrounds-36.0.3-247416-v28";
export const LEGACY_SCHEMA_11_CONTENT_VERSION_V29 =
  "battlegrounds-36.0.3-247416-v29";
export const LEGACY_SCHEMA_11_CONTENT_VERSION_V30 =
  "battlegrounds-36.0.3-247416-v30";
export const LEGACY_SCHEMA_11_CONTENT_VERSION_V31 =
  "battlegrounds-36.0.3-247416-v31";
export const LEGACY_SCHEMA_11_CONTENT_VERSION_V32 =
  "battlegrounds-36.0.3-247416-v32";
export const LEGACY_SCHEMA_11_CONTENT_VERSION_V33 =
  "battlegrounds-36.0.3-247416-v33";
export const LEGACY_SCHEMA_11_CONTENT_VERSION_V34 =
  "battlegrounds-36.0.3-247416-v34";
export const LEGACY_SCHEMA_11_CONTENT_VERSION_V35 =
  "battlegrounds-36.0.3-247416-v35";
export const LEGACY_SCHEMA_11_CONTENT_VERSION_V36 =
  "battlegrounds-36.0.3-247416-v36";
export const LEGACY_SCHEMA_11_CONTENT_VERSION_V37 =
  "battlegrounds-36.0.3-247416-v37";
export const LEGACY_SCHEMA_11_CONTENT_VERSION_V38 =
  "battlegrounds-36.0.3-247416-v38";
export const LEGACY_SCHEMA_11_CONTENT_VERSION_V39 =
  "battlegrounds-36.0.3-247416-v39";
export const LEGACY_SCHEMA_11_CONTENT_VERSION_V40 =
  "battlegrounds-36.0.3-247416-v40";
export const LEGACY_SCHEMA_11_CONTENT_VERSION_V41 =
  "battlegrounds-36.0.3-247416-v41";
export const LEGACY_SCHEMA_11_CONTENT_VERSION_V42 =
  "battlegrounds-36.0.3-247416-v42";
export const LEGACY_SCHEMA_11_CONTENT_VERSION_V43 =
  "battlegrounds-36.0.3-247416-v43";
export const LEGACY_SCHEMA_11_CONTENT_VERSION_V44 =
  "battlegrounds-36.0.3-247416-v44";
export const LEGACY_SCHEMA_11_CONTENT_VERSION_V45 =
  "battlegrounds-36.0.3-247416-v45";
export const LEGACY_SCHEMA_11_CONTENT_VERSION_V46 =
  "battlegrounds-36.0.3-247416-v46";
export const LEGACY_SCHEMA_11_CONTENT_VERSION_V47 =
  "battlegrounds-36.0.3-247416-v47";
export const LEGACY_SCHEMA_11_CONTENT_VERSION_V48 =
  "battlegrounds-36.0.3-247416-v48";
export const LEGACY_SCHEMA_11_CONTENT_VERSION_V49 =
  "battlegrounds-36.0.3-247416-v49";
export const LEGACY_SCHEMA_11_CONTENT_VERSION_V50 =
  "battlegrounds-36.0.3-247416-v50";
export const LEGACY_SCHEMA_11_CONTENT_VERSION_V51 =
  "battlegrounds-36.0.3-247416-v51";

const SPELL_POOL_COPIES_BY_TIER = [0, 5, 7, 9, 11, 7, 5] as const;
const NORGANNON_TIER_SEVEN_POOL_COPIES = 5;
const TIER_SEVEN_MINION_DEFINITION_IDS = new Set(
  TIER_SEVEN_MINION_DEFINITIONS.map((definition) => definition.id),
);
const HERO_POWER_COUNTER_KEY_SET = new Set<string>(
  Object.values(HERO_POWER_COUNTER_KEYS),
);

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object";
}

function isTribe(value: unknown): value is Tribe {
  return typeof value === "string" && Object.hasOwn(TRIBE_NAMES, value);
}

function tierSevenDefinitionMatchesActiveTribes(
  definition: (typeof TIER_SEVEN_MINION_DEFINITIONS)[number],
  activeTribes: readonly Tribe[],
): boolean {
  const cardTribes =
    definition.tribes ??
    (definition.tribe === "neutral" ? [] : [definition.tribe]);
  const associatedTribes = definition.associatedTribes ?? [];
  if (cardTribes.length === 0 && associatedTribes.length === 0) {
    return true;
  }
  if (cardTribes.includes("all")) {
    return true;
  }
  return [...cardTribes, ...associatedTribes].some((tribe) =>
    activeTribes.includes(tribe),
  );
}

function hasSharedTierSevenPoolOwnership(value: unknown): boolean {
  const pending: unknown[] = [value];
  while (pending.length > 0) {
    const current = pending.pop();
    if (Array.isArray(current)) {
      pending.push(...current);
      continue;
    }
    if (!isRecord(current)) {
      continue;
    }
    const ownership = current.poolCopiesByDefinitionId;
    if (
      isRecord(ownership) &&
      !Array.isArray(ownership) &&
      Object.entries(ownership).some(
        ([definitionId, copies]) =>
          TIER_SEVEN_MINION_DEFINITION_IDS.has(definitionId) &&
          typeof copies === "number" &&
          copies > 0,
      )
    ) {
      return true;
    }
    if (
      typeof current.definitionId === "string" &&
      TIER_SEVEN_MINION_DEFINITION_IDS.has(current.definitionId) &&
      typeof current.poolCopies === "number" &&
      current.poolCopies > 0
    ) {
      return true;
    }
    pending.push(...Object.values(current));
  }
  return false;
}

function repairLegacyV51NorgannonTierSevenPool(
  value: Record<string, unknown>,
): boolean {
  if (
    value.lobbySystemsEnabled !== true ||
    value.systemEventId !== "system-event-norgannon"
  ) {
    return true;
  }
  const pool = value.pool;
  const activeTribes = value.activeTribes;
  if (
    !isRecord(pool) ||
    Array.isArray(pool) ||
    !Array.isArray(activeTribes) ||
    !activeTribes.every(isTribe)
  ) {
    return false;
  }
  const tierSevenPoolCounts = TIER_SEVEN_MINION_DEFINITIONS.map(
    (definition) => pool[definition.id],
  );
  if (
    tierSevenPoolCounts.some(
      (count) =>
        typeof count !== "number" ||
        !Number.isInteger(count) ||
        count < 0,
    )
  ) {
    return false;
  }

  // Published v51 Norgannon games initialized every shared Tier 7 count to
  // zero, so they could not acquire a pool-owned Tier 7. Any non-zero pool
  // count or ownership metadata is evidence of a valid ledger and is retained.
  if (
    tierSevenPoolCounts.some((count) => (count as number) > 0) ||
    hasSharedTierSevenPoolOwnership(value)
  ) {
    return true;
  }
  for (const definition of TIER_SEVEN_MINION_DEFINITIONS) {
    if (tierSevenDefinitionMatchesActiveTribes(definition, activeTribes)) {
      pool[definition.id] = NORGANNON_TIER_SEVEN_POOL_COPIES;
    }
  }
  return true;
}

function isTrinketOfferBoardUnit(
  value: unknown,
): value is TrinketOfferBoardUnit {
  return (
    isRecord(value) &&
    isTribe(value.tribe) &&
    Array.isArray(value.tribes) &&
    value.tribes.every(isTribe)
  );
}

function migrateLegacyLobbySystems(
  value: Record<string, unknown>,
): boolean {
  if (
    !Array.isArray(value.players) ||
    !value.players.every(isRecord)
  ) {
    return false;
  }
  value.lobbySystemsEnabled = false;
  value.systemEventId = null;
  if (
    isRecord(value.pendingInteraction) &&
    (value.pendingInteraction.kind === "heroChoice" ||
      value.pendingInteraction.kind === "trinketChoice")
  ) {
    value.pendingInteraction = null;
  }
  for (const player of value.players) {
    if (!Array.isArray(player.hand)) {
      return false;
    }
    player.hand = player.hand.filter(
      (card) =>
        !isRecord(card) ||
        typeof card.definitionId !== "string" ||
        !isSystemTavernSpellDefinitionId(card.definitionId),
    );
    player.heroId = null;
    player.heroPowerCounters = {};
    player.trinketIds = [];
    player.trinketCounters = {};
    player.systemEventCounters = {};
    player.trinketSelections = {};
    player.pendingMysteryCubeReplacementIds = [];
    player.pendingSystemSpellIds = [];
    player.freeTavernSpellPurchases = 0;
    player.heroRefreshAvailable = false;
  }
  return true;
}

function repairTrinketSelections(
  value: Record<string, unknown>,
): boolean {
  if (!Array.isArray(value.players)) {
    return false;
  }
  for (const player of value.players) {
    if (!isRecord(player)) {
      return false;
    }
    if(hasV211Rules(value.contentVersion)&&Array.isArray(player.trinketIds)){
      for(const id of player.trinketIds){
        if(typeof id!=="string"||!isTrinketDefinitionId(id))continue;
        const cardId=getTrinketDefinition(id).cardId;
        if(!isSpellThresholdTrinket(cardId))continue;
        const rule=spellThresholdTrinketRules(cardId,value.contentVersion),counter=isRecord(player.trinketCounters)?player.trinketCounters[id]:undefined;
        if(typeof counter!=="number"||!Number.isSafeInteger(counter)||counter<0||counter>rule.threshold||(!rule.once&&counter===rule.threshold))return false;
      }
    }
    if(hasV210Rules(value.contentVersion)&&Array.isArray(player.trinketIds)){
      for(const id of player.trinketIds){
        if(typeof id!=="string"||!isTrinketDefinitionId(id))continue;
        const cardId=getTrinketDefinition(id).cardId;
        if(!isDeathRewardTrinket(cardId))continue;
        const counter=isRecord(player.trinketCounters)?player.trinketCounters[id]:undefined;
        if(typeof counter!=="number"||!Number.isSafeInteger(counter)||counter<0||counter>=deathRewardTrinketRules(cardId,value.contentVersion).threshold)return false;
      }
    }
    if(hasV204Rules(value.contentVersion)&&Array.isArray(player.trinketIds)){
      for(const id of player.trinketIds){
        if(typeof id!=="string"||!isTrinketDefinitionId(id)||getTrinketDefinition(id).cardId!==S15_GREATER_BALLER_ID)continue;
        const counter=isRecord(player.trinketCounters)?player.trinketCounters[id]:undefined;
        if(typeof counter!=="number"||!Number.isSafeInteger(counter)||counter<0||counter>=greaterBallerThreshold(value.contentVersion))return false;
      }
    }
    if(hasV202Rules(value.contentVersion)&&Array.isArray(player.trinketIds)){
      for(const id of player.trinketIds){
        if(typeof id!=="string"||!isTrinketDefinitionId(id)||getTrinketDefinition(id).cardId!==S15_NAZJATAR_POSTCARD_ID)continue;
        const counter=isRecord(player.trinketCounters)?player.trinketCounters[id]:undefined;
        if(typeof counter!=="number"||!Number.isSafeInteger(counter)||counter<0||counter>=nazjatarPostcardThreshold(value.contentVersion))return false;
      }
    }
    if(hasV200Rules(value.contentVersion)&&Array.isArray(player.trinketIds)){
      for(const id of player.trinketIds){
        if(typeof id!=="string"||!isTrinketDefinitionId(id)||getTrinketDefinition(id).cardId!==S15_LAVA_LAMP_ID)continue;
        const counter=isRecord(player.trinketCounters)?player.trinketCounters[id]:undefined;
        if(typeof counter!=="number"||!Number.isSafeInteger(counter)||counter<0||counter>=lavaLampThreshold(value.contentVersion))return false;
      }
    }
    if(hasV199Rules(value.contentVersion)&&Array.isArray(player.trinketIds)){
      for(const id of player.trinketIds){
        if(typeof id!=="string"||!isTrinketDefinitionId(id)||getTrinketDefinition(id).cardId!==S15_SHARK_CANNON_ID)continue;
        if(!isV199SharkCannonCounter(isRecord(player.trinketCounters)?player.trinketCounters[id]:undefined))return false;
      }
    }
    if(hasV196Rules(value.contentVersion)&&Array.isArray(player.trinketIds)){
      for(const id of player.trinketIds){
        if(typeof id!=="string"||!isTrinketDefinitionId(id)||getTrinketDefinition(id).cardId!==S15_HEART_OF_FOREST_ID)continue;
        const counter=isRecord(player.trinketCounters)?player.trinketCounters[id]:undefined;
        if(typeof counter!=="number"||!Number.isSafeInteger(counter)||counter<0||counter>=heartOfForestThreshold(value.contentVersion))return false;
      }
    }
    if (player.trinketSelections === undefined) {
      player.trinketSelections = {};
    }
    if (
      !isRecord(player.trinketSelections) ||
      Array.isArray(player.trinketSelections)
    ) {
      return false;
    }
  }
  return true;
}

function repairPendingMysteryCubeReplacements(
  value: Record<string, unknown>,
): boolean {
  if (!Array.isArray(value.players)) {
    return false;
  }
  for (const player of value.players) {
    if (!isRecord(player)) {
      return false;
    }
    if (player.pendingMysteryCubeReplacementIds === undefined) {
      player.pendingMysteryCubeReplacementIds = [];
    }
  }
  return true;
}

function repairHeroSecrets(value: Record<string, unknown>): boolean {
  if (!Array.isArray(value.players)) {
    return false;
  }
  for (const player of value.players) {
    if (!isRecord(player)) {
      return false;
    }
    if (player.secretIds === undefined) {
      player.secretIds = [];
      continue;
    }
    if (
      !Array.isArray(player.secretIds) ||
      !player.secretIds.every(
        (id) => typeof id === "string" && isHeroSecretDefinitionId(id),
      )
    ) {
      return false;
    }
  }
  return true;
}

function repairSystemEventCounters(
  value: Record<string, unknown>,
): boolean {
  if (!Array.isArray(value.players)) {
    return false;
  }
  for (const player of value.players) {
    if (!isRecord(player)) {
      return false;
    }
    if (player.systemEventCounters === undefined) {
      player.systemEventCounters = {};
      continue;
    }
    if (
      !isRecord(player.systemEventCounters) ||
      Array.isArray(player.systemEventCounters) ||
      !Object.values(player.systemEventCounters).every(
        (count) =>
          typeof count === "number" &&
          Number.isInteger(count) &&
          count >= 0,
      )
    ) {
      return false;
    }
  }
  return true;
}

function isMysteryCubeTrinketSlotId(id: string): boolean {
  return (
    getTrinketAliasKind(id) === "mysteryCubeReplacement" ||
    getTrinketDefinition(id).cardId === "BG30_MagicItem_703"
  );
}

function repairHeroPowerCounters(
  value: Record<string, unknown>,
): boolean {
  if (!Array.isArray(value.players)) {
    return false;
  }
  for (const player of value.players) {
    if (!isRecord(player)) {
      return false;
    }
    if(hasV185Rules(value.contentVersion)&&player.heroPowerId===S15_OTHAAR_POWER_ID&&
      (typeof player.nextTavernSpellDiscount!=="number"||!Number.isSafeInteger(player.nextTavernSpellDiscount)||player.nextTavernSpellDiscount<0))return false;
    if(hasV184Rules(value.contentVersion)&&player.heroPowerId===S15_KRAGG_POWER_ID){
      const counters=player.heroPowerCounters;
      if(!isRecord(counters)||(counters.kraggUsed!==0&&counters.kraggUsed!==1)||
        typeof counters.kraggBonus!=="number"||!Number.isSafeInteger(counters.kraggBonus)||counters.kraggBonus<0||
        typeof value.round!=="number"||counters.kraggBonus>value.round-1||
        (player.alive===true&&counters.kraggUsed===0&&counters.kraggBonus!==value.round-1))return false;
    }
    if (hasV183Rules(value.contentVersion) && player.heroPowerId===S15_RENO_POWER_ID &&
      (!isRecord(player.heroPowerCounters) || (player.heroPowerCounters.renoUsed!==0 && player.heroPowerCounters.renoUsed!==1))) return false;
    if(hasV195Rules(value.contentVersion)&&player.heroPowerId===TAE_THELAN_POWER){
      const c=player.heroPowerCounters;
      if(!isRecord(c)||c.taethelanInterval!==3||typeof c.taethelanSpells!=="number"||!Number.isSafeInteger(c.taethelanSpells)||c.taethelanSpells<0||c.taethelanSpells>2)return false;
    }
    if(hasV194Rules(value.contentVersion)&&(player.heroPowerId===SAURFANG_POWER||player.heroPowerId===RAKANISHU_POWER)){
      const c=player.heroPowerCounters;
      if(!isRecord(c))return false;
      const positive=(x:unknown):x is number=>typeof x==="number"&&Number.isSafeInteger(x)&&x>0;
      if(player.heroPowerId===SAURFANG_POWER&&(!positive(c.saurfangBuys)||c.saurfangBuys>3||!positive(c.saurfangBuff)))return false;
      if(player.heroPowerId===RAKANISHU_POWER&&(!positive(c.rakanishuTurns)||c.rakanishuTurns%3!==0||!positive(c.rakanishuBonus)))return false;
    }
    if (player.heroPowerCounters === undefined) {
      player.heroPowerCounters = createInitialHeroPowerCounters(
        typeof player.heroPowerId === "string" &&
          isHeroPowerDefinitionId(player.heroPowerId)
          ? player.heroPowerId
          : null,value.contentVersion,
      );
      continue;
    }
    if (
      !isRecord(player.heroPowerCounters) ||
      Array.isArray(player.heroPowerCounters) ||
      !Object.entries(player.heroPowerCounters).every(
        ([definitionId, count]) =>
          HERO_POWER_COUNTER_KEY_SET.has(definitionId) &&
          typeof count === "number" &&
          Number.isInteger(count) &&
          count >= 0,
      )
    ) {
      return false;
    }
    const expectedCounters = createInitialHeroPowerCounters(
      typeof player.heroPowerId === "string" &&
        isHeroPowerDefinitionId(player.heroPowerId)
        ? player.heroPowerId
        : null,value.contentVersion,
    );
    if (
      Object.keys(player.heroPowerCounters).some(
        (key) => !(key in expectedCounters),
      )
    ) {
      return false;
    }
    for (const [key, fallback] of Object.entries(expectedCounters)) {
      if (player.heroPowerCounters[key] === undefined) {
        player.heroPowerCounters[key] = fallback;
      }
    }
  }
  return true;
}

function repairHeroRefreshAvailability(
  value: Record<string, unknown>,
): boolean {
  if (!Array.isArray(value.players)) {
    return false;
  }
  for (const player of value.players) {
    if (!isRecord(player)) {
      return false;
    }
    if (typeof player.heroRefreshAvailable === "boolean") {
      continue;
    }
    if (player.heroRefreshAvailable !== undefined) {
      return false;
    }
    const isNozdormu =
      player.heroPowerId === "hero-power-see-the-future";
    const savedFreeRefreshes =
      typeof player.freeRefreshes === "number" &&
      Number.isInteger(player.freeRefreshes) &&
      player.freeRefreshes >= 0
        ? player.freeRefreshes
        : 0;
    player.heroRefreshAvailable =
      isNozdormu && (value.round === 1 || savedFreeRefreshes > 0);
    if (isNozdormu && savedFreeRefreshes > 0) {
      player.freeRefreshes = savedFreeRefreshes - 1;
    }
  }
  return true;
}

function repairStaleLobbyInteraction(
  value: Record<string, unknown>,
): boolean {
  const pending = value.pendingInteraction;
  if (
    !isRecord(pending) ||
    (pending.kind !== "heroChoice" && pending.kind !== "trinketChoice")
  ) {
    return true;
  }
  if (!Array.isArray(value.players)) {
    return false;
  }
  const player = value.players.find(
    (candidate) =>
      isRecord(candidate) &&
      candidate.id === pending.playerId,
  );
  if (!isRecord(player)) {
    return false;
  }
  if (value.lobbySystemsEnabled !== true || player.isHuman !== true) {
    value.pendingInteraction = null;
    return true;
  }
  if (pending.kind === "heroChoice") {
    if (hasV182Rules(value.contentVersion) && (
      !Array.isArray(value.activeTribes) || !value.activeTribes.every(isTribe) ||
      !Array.isArray(pending.optionIds) ||
      !pending.optionIds.every(id => typeof id === "string" && isV182HeroLobbyAvailable(value.contentVersion, id, value.activeTribes as Tribe[]))
    )) return false;
    if (
      !Array.isArray(pending.optionIds) ||
      pending.optionIds.length !== 4 ||
      new Set(pending.optionIds).size !== pending.optionIds.length ||
      !pending.optionIds.every(
        (definitionId) =>
          typeof definitionId === "string" &&
          isHeroDefinitionId(definitionId),
      )
    ) {
      return false;
    }
    if (
      player.heroId !== null ||
      value.phase !== "recruit" ||
      value.round !== 1
    ) {
      value.pendingInteraction = null;
    }
    return true;
  }
  const replacementId = pending.replaceTrinketId;
  const additionalTrinketSourceId = pending.additionalTrinketSourceId;
  const isMysteryCubeReplacement =
    typeof replacementId === "string" &&
    Array.isArray(player.trinketIds) &&
    player.trinketIds.includes(replacementId) &&
    isTrinketDefinitionId(replacementId) &&
    isMysteryCubeTrinketSlotId(replacementId) &&
    pending.trinketTier === "lesser";
  const expectedOptionCount = isMysteryCubeReplacement ? 2 : 4;
  const eligibleHeroPowerId =
    typeof player.heroPowerId === "string" &&
    isHeroPowerDefinitionId(player.heroPowerId)
      ? player.heroPowerId
      : null;
  if (
    (pending.trinketTier !== "lesser" &&
      pending.trinketTier !== "greater") ||
    !Array.isArray(pending.optionIds) ||
    !pending.optionIds.every(
      (definitionId) =>
        typeof definitionId === "string" &&
        isTrinketDefinitionId(definitionId) &&
        getTrinketAliasKind(definitionId) === null &&
        trinketCanBeOfferedWithHeroPower(
          getTrinketDefinition(definitionId),
          eligibleHeroPowerId,
        ),
    ) ||
    !Array.isArray(player.board) ||
    !player.board.every(isTrinketOfferBoardUnit) ||
    !Array.isArray(value.activeTribes) ||
    !value.activeTribes.every(isTribe) ||
    !areTrinketOfferCandidatesValid({
      tier: pending.trinketTier,
      candidates: pending.optionIds.map(getTrinketDefinition),
      board: player.board,
      activeTribes: value.activeTribes,
      count: expectedOptionCount,
    })
  ) {
    return false;
  }
  if (!Array.isArray(player.trinketIds)) {
    return false;
  }
  const ownsRawTier = player.trinketIds.some(
    (definitionId) => {
      if (
        typeof definitionId !== "string" ||
        !isTrinketDefinitionId(definitionId)
      ) {
        return false;
      }
      const aliasKind = getTrinketAliasKind(definitionId);
      return (
        (aliasKind === null || aliasKind === "mysteryCubeReplacement") &&
        getTrinketDefinition(definitionId).tier === pending.trinketTier
      );
    },
  );
  const trinketCounters = isRecord(player.trinketCounters)
    ? player.trinketCounters
    : null;
  const isTripVouchersReplacement =
    typeof replacementId === "string" &&
    player.trinketIds.includes(replacementId) &&
    isTrinketDefinitionId(replacementId) &&
    getTrinketDefinition(replacementId).cardId === "BG30_MagicItem_891" &&
    trinketCounters !== null &&
    typeof trinketCounters[replacementId] === "number" &&
    trinketCounters[replacementId] >= 2 &&
    pending.trinketTier === "greater" &&
    value.round === LESSER_TRINKET_ROUND + 2;
  if (
    replacementId !== undefined &&
    !isTripVouchersReplacement &&
    !isMysteryCubeReplacement
  ) {
    return false;
  }
  if (isMysteryCubeReplacement) {
    const ownedCardIds = new Set(
      player.trinketIds
        .filter(
          (definitionId): definitionId is string =>
            typeof definitionId === "string" &&
            isTrinketDefinitionId(definitionId),
        )
        .map((definitionId) => getTrinketDefinition(definitionId).cardId),
    );
    if (
      additionalTrinketSourceId !== undefined ||
      pending.optionIds.some((definitionId) => {
        const cardId = getTrinketDefinition(definitionId).cardId;
        return cardId === "BG30_MagicItem_703" || ownedCardIds.has(cardId);
      })
    ) {
      return false;
    }
  }
  const isMysteriousOrbAdditional =
    typeof additionalTrinketSourceId === "string" &&
    replacementId === undefined &&
    player.trinketIds.includes(additionalTrinketSourceId) &&
    isTrinketDefinitionId(additionalTrinketSourceId) &&
    getTrinketDefinition(additionalTrinketSourceId).cardId ===
      "BG35_MagicItem_818" &&
    trinketCounters !== null &&
    trinketCounters[additionalTrinketSourceId] === 1 &&
    pending.trinketTier === "lesser" &&
    value.round === GREATER_TRINKET_ROUND &&
    pending.optionIds.every(
      (definitionId) =>
        !(player.trinketIds as unknown[]).includes(definitionId),
    );
  if (
    additionalTrinketSourceId !== undefined &&
    !isMysteriousOrbAdditional
  ) {
    return false;
  }
  const hasDueOrnateClock =
    pending.trinketTier === "greater" &&
    value.round === LESSER_TRINKET_ROUND + 1 &&
    trinketCounters !== null &&
    player.trinketIds.some(
      (definitionId) =>
        typeof definitionId === "string" &&
        isTrinketDefinitionId(definitionId) &&
        getTrinketDefinition(definitionId).cardId ===
          "BG32_MagicItem_271" &&
        typeof trinketCounters[definitionId] === "number" &&
        trinketCounters[definitionId] >= 1,
    );
  // v175 can carry a deferred Vault choice behind Marin's real early offer.
  // Preserve that turn-five interaction across save/reload instead of treating
  // it as a stale regular turn-six offer.
  const isMarinEarlyOffer=hasV175Rules(value.contentVersion)&&pending.trinketTier==="lesser"&&value.round===5&&
    pending.sourceInstanceId==="turn-5-marin-lesser-trinket-offer"&&eligibleHeroPowerId==="hero-power-bg30_hero_304p"&&
    isRecord(player.heroPowerCounters)&&player.heroPowerCounters.marinRound===0;
  const isRegularOffer =
    replacementId === undefined &&
    additionalTrinketSourceId === undefined &&
    (isMarinEarlyOffer || (pending.trinketTier === "lesser" &&
      value.round === LESSER_TRINKET_ROUND) ||
      (pending.trinketTier === "greater" &&
        (value.round === GREATER_TRINKET_ROUND ||
          hasDueOrnateClock)));
  if (
    (!isTripVouchersReplacement &&
      !isMysteryCubeReplacement &&
      !isMysteriousOrbAdditional &&
      ownsRawTier) ||
    value.phase !== "recruit" ||
    (!isTripVouchersReplacement &&
      !isMysteryCubeReplacement &&
      !isMysteriousOrbAdditional &&
      !isRegularOffer)
  ) {
    if(hasV175Rules(value.contentVersion)&&isRecord(player.systemEventCounters)&&player.systemEventCounters[VAULT_PENDING_ROUND_COUNTER]!==undefined)return false;
    value.pendingInteraction = null;
  }
  return true;
}

function hasValidLobbySystemPlayerState(value: unknown): boolean {
  if (!isRecord(value)) {
    return false;
  }
  if (
    value.heroId !== null &&
    (typeof value.heroId !== "string" ||
      !isHeroDefinitionId(value.heroId))
  ) {
    return false;
  }
  if (
    value.heroPowerId !== null &&
    (typeof value.heroPowerId !== "string" ||
      !isHeroPowerDefinitionId(value.heroPowerId))
  ) {
    return false;
  }
  if (
    !isRecord(value.heroPowerCounters) ||
    Array.isArray(value.heroPowerCounters) ||
    !Object.entries(value.heroPowerCounters).every(
      ([definitionId, count]) =>
        HERO_POWER_COUNTER_KEY_SET.has(definitionId) &&
        typeof count === "number" &&
        Number.isInteger(count) &&
        count >= 0,
    )
  ) {
    return false;
  }
  const trinketIds = value.trinketIds;
  if (
    !Array.isArray(trinketIds) ||
    !areOwnedTrinketDefinitionIdsValid(trinketIds)
  ) {
    return false;
  }
  const normalizedTrinketIds = trinketIds as string[];
  if (
    !isRecord(value.trinketCounters) ||
    Array.isArray(value.trinketCounters) ||
    !Object.entries(value.trinketCounters).every(
      ([definitionId, count]) =>
        normalizedTrinketIds.includes(definitionId) &&
        typeof count === "number" &&
        Number.isInteger(count) &&
        count >= 0,
    )
  ) {
    return false;
  }
  if (
    !isRecord(value.trinketSelections) ||
    Array.isArray(value.trinketSelections) ||
    !Object.entries(value.trinketSelections).every(
      ([definitionId, selectedMinionDefinitionId]) => {
        if (
          !normalizedTrinketIds.includes(definitionId) ||
          typeof selectedMinionDefinitionId !== "string"
        ) {
          return false;
        }
        try {
          getMinionDefinition(selectedMinionDefinitionId);
          return true;
        } catch {
          return false;
        }
      },
    )
  ) {
    return false;
  }
  if (
    !Array.isArray(value.pendingMysteryCubeReplacementIds) ||
    new Set(value.pendingMysteryCubeReplacementIds).size !==
      value.pendingMysteryCubeReplacementIds.length ||
    !value.pendingMysteryCubeReplacementIds.every(
      (definitionId) =>
        typeof definitionId === "string" &&
        normalizedTrinketIds.includes(definitionId) &&
        isTrinketDefinitionId(definitionId) &&
        isMysteryCubeTrinketSlotId(definitionId),
    )
  ) {
    return false;
  }
  return (
    Array.isArray(value.pendingSystemSpellIds) &&
    value.pendingSystemSpellIds.every(
      (definitionId) =>
        typeof definitionId === "string" &&
        isSystemTavernSpellDefinitionId(definitionId),
    ) &&
    typeof value.freeTavernSpellPurchases === "number" &&
    Number.isInteger(value.freeTavernSpellPurchases) &&
    value.freeTavernSpellPurchases >= 0 &&
    typeof value.heroRefreshAvailable === "boolean"
  );
}

function hasValidLobbySystemState(
  value: Record<string, unknown>,
): boolean {
  const maximumTavernTier =
    value.lobbySystemsEnabled === true &&
    value.systemEventId === "system-event-norgannon"
      ? 7
      : 6;
  return (
    typeof value.lobbySystemsEnabled === "boolean" &&
    (value.lobbySystemsEnabled
      ? typeof value.systemEventId === "string" &&
        isSystemEventDefinitionId(value.systemEventId)
      : value.systemEventId === null) &&
    Array.isArray(value.players) &&
    value.players.every(
      (player) =>
        hasValidLobbySystemPlayerState(player) &&
        isRecord(player) &&
        typeof player.tavernTier === "number" &&
        Number.isInteger(player.tavernTier) &&
        player.tavernTier >= 1 &&
        player.tavernTier <= maximumTavernTier,
    )
  );
}

function repairInitialHealth(value: Record<string, unknown>): boolean {
  if (value.initialHealth === undefined) {
    value.initialHealth = DEFAULT_INITIAL_HEALTH;
    return true;
  }
  return isValidInitialHealth(value.initialHealth);
}

function hasZeroAttachmentPoolOwnership(value: unknown): boolean {
  return (
    isRecord(value) &&
    value.poolCopies === 0 &&
    Array.isArray(value.attachments) &&
    value.attachments.every(hasZeroAttachmentPoolOwnership)
  );
}

function repairGhostHandSnapshots(
  value: Record<string, unknown>,
): boolean {
  if (!Array.isArray(value.players)) {
    return false;
  }
  for (const player of value.players) {
    if (!isRecord(player)) {
      return false;
    }
    if (player.ghostHand === undefined) {
      player.ghostHand = [];
    }
    if (
      !Array.isArray(player.ghostHand) ||
      player.ghostHand.some(
        (card) =>
          !isRecord(card) ||
          card.kind !== "minion" ||
          card.poolCopies !== 0 ||
          card.poolCopiesOnPurchase !== undefined ||
          card.poolCopiesByDefinitionId !== undefined ||
          !Array.isArray(card.attachments) ||
          !card.attachments.every(hasZeroAttachmentPoolOwnership),
      )
    ) {
      return false;
    }
  }
  return true;
}

function hasValidPoolOwnershipMap(card: unknown): boolean {
  if (!isRecord(card) || card.kind !== "minion") {
    return true;
  }
  const ownership = card.poolCopiesByDefinitionId;
  if (ownership === undefined) {
    return true;
  }
  if (!isRecord(ownership) || Array.isArray(ownership)) {
    return false;
  }
  let total = 0;
  for (const [definitionId, copies] of Object.entries(ownership)) {
    try {
      getMinionDefinition(definitionId);
    } catch {
      return false;
    }
    if (
      typeof copies !== "number" ||
      !Number.isInteger(copies) ||
      copies < 0
    ) {
      return false;
    }
    total += copies;
  }
  return (
    typeof card.poolCopies === "number" &&
    Number.isInteger(card.poolCopies) &&
    card.poolCopies >= 0 &&
    total === card.poolCopies
  );
}

function hasValidOptionalUniqueStringArray(value: unknown): boolean {
  return (
    value === undefined ||
    (Array.isArray(value) &&
      value.length > 0 &&
      value.every(
        (entry) => typeof entry === "string" && entry.length > 0,
      ) &&
      new Set(value).size === value.length)
  );
}

function repairSpellcraftRewardTier(value: unknown): void {
  if (!isRecord(value) || value.rewardTier === undefined) {
    return;
  }
  if (
    typeof value.rewardTier !== "number" ||
    !Number.isInteger(value.rewardTier) ||
    value.rewardTier < 1 ||
    value.rewardTier > 6
  ) {
    delete value.rewardTier;
  }
}

function repairMinionEffectCounters(value: unknown): void {
  if (!isRecord(value) || value.kind !== "minion") {
    return;
  }
  const counters = isRecord(value.effectCounters)
    ? value.effectCounters
    : {};
  value.effectCounters = counters;
  const repairInteger = (
    key: string,
    fallback: number,
    minimum: number,
    maximum = Number.POSITIVE_INFINITY,
  ): void => {
    const current = counters[key];
    counters[key] =
      typeof current === "number" &&
      Number.isInteger(current) &&
      current >= minimum &&
      current <= maximum
        ? current
        : fallback;
  };
  if (value.definitionId === "BG28_633") {
    repairInteger("playerSpellProgress", 0, 0, 2);
  } else if (value.definitionId === "BG35_895") {
    repairInteger("tavernSpellAuraCardsPlayedThisTurn", 0, 0, 1);
    repairInteger("tavernSpellAuraAttackBonusThisTurn", 0, 0);
    repairInteger("tavernSpellAuraHealthBonusThisTurn", 0, 0);
  } else if (value.definitionId === "BG31_920") {
    repairInteger("evolvingSpellcraftRewardTier", 1, 1, 6);
  } else if (value.definitionId === "BG28_HERO_800_Buddy") {
    repairInteger("tavernSpellCopyUsedThisTurn", 0, 0, 1);
    value.effectSupport = getMinionDefinition(value.definitionId).effectSupport;
  } else if (value.definitionId === "BG33_891") {
    repairInteger(
      "tavernSpellPurchasesObservedThisTurn",
      0,
      0,
      value.golden === true ? 2 : 1,
    );
  } else if (value.definitionId === "BG34_950") {
    repairInteger("stoneAgeSlabPurchaseUsedThisTurn", 0, 0, 1);
  } else if (value.definitionId === "BG31_826") {
    repairInteger("pirateCardsAcquired", 0, 0, 3);
    const definition = getMinionDefinition(value.definitionId);
    value.effectSupport = definition.effectSupport;
    const description =
      value.golden === true
        ? definition.goldenDescription ?? definition.description
        : definition.description;
    value.description = description.replace(
      /（还剩\d+张！）/u,
      `（还剩${4 - (counters.pirateCardsAcquired as number)}张！）`,
    );
  }
}

function repairLearnedDeathrattles(value: unknown): void {
  if (!isRecord(value) || value.kind !== "minion") {
    return;
  }
  if (!Array.isArray(value.learnedDeathrattles)) {
    delete value.learnedDeathrattles;
    return;
  }
  const seen = new Set<string>();
  const repaired = value.learnedDeathrattles.filter((entry) => {
    if (
      !isRecord(entry) ||
      typeof entry.sourceInstanceId !== "string" ||
      typeof entry.definitionId !== "string" ||
      typeof entry.golden !== "boolean" ||
      (entry.count !== undefined &&
        (typeof entry.count !== "number" || !Number.isSafeInteger(entry.count) || entry.count < 1))
    ) {
      return false;
    }
    if (entry.definitionId===S15_UNHOLY_RITUAL_DEATHRATTLE_ID && (entry.golden!==false || !/^ritual-\d+$/u.test(entry.sourceInstanceId))) return false;
    // Fish and Hurricane Mech copy arbitrary Deathrattles. Other minions can
    // acquire Leapfrogger's inherited payload, not unrelated fabricated text.
    if (value.definitionId !== "TB_BaconShop_HP_105t" &&
      value.definitionId !== "BG34_Giant_599" && entry.definitionId !== "BG34_Giant_031" && entry.definitionId !== S15_UNHOLY_RITUAL_DEATHRATTLE_ID) {
      return false;
    }
    let definition: ReturnType<typeof getMinionDefinition>;
    try {
      definition = getMinionDefinition(entry.definitionId);
    } catch {
      return false;
    }
    if (
      (definition.deathrattle?.length ?? 0) === 0 &&
      definition.printedMechanics?.includes("DEATHRATTLE") !== true
    ) {
      return false;
    }
    const key = `${entry.sourceInstanceId}\u0000${entry.definitionId}\u0000${entry.golden}`;
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
  if (repaired.length > 0) {
    value.learnedDeathrattles = repaired;
  } else {
    delete value.learnedDeathrattles;
  }
}

function repairTaughtTavernSpell(value: unknown): void {
  if (
    !isRecord(value) ||
    value.kind !== "minion" ||
    typeof value.definitionId !== "string"
  ) {
    return;
  }
  let definition: ReturnType<typeof getMinionDefinition>;
  try {
    definition = getMinionDefinition(value.definitionId);
  } catch {
    delete value.taughtTavernSpellDefinitionId;
    return;
  }
  const printedDescription =
    value.golden === true
      ? (definition.goldenDescription ?? definition.description)
      : definition.description;
  if (!definition.battlecryCastsTaughtTavernSpell) {
    delete value.taughtTavernSpellDefinitionId;
    return;
  }
  if (typeof value.taughtTavernSpellDefinitionId !== "string") {
    delete value.taughtTavernSpellDefinitionId;
    value.description = printedDescription;
    return;
  }
  try {
    const taught = getTavernSpellDefinition(
      value.taughtTavernSpellDefinitionId,
    );
    value.description =
      `战吼：施放“${taught.name}”。（${taught.description}）`;
  } catch {
    delete value.taughtTavernSpellDefinitionId;
    value.description = printedDescription;
  }
}

function repairSuppressedBloodGemStats(value: unknown): boolean {
  if (Array.isArray(value)) {
    return value.every(repairSuppressedBloodGemStats);
  }
  if (!isRecord(value)) {
    return true;
  }
  if (value.kind === "minion" || value.kind === "tripleReward") {
    for (const [suppressedField, totalField] of [
      ["suppressedBloodGemAttack", "bloodGemAttack"],
      ["suppressedBloodGemHealth", "bloodGemHealth"],
    ] as const) {
      if (value[suppressedField] === undefined) {
        value[suppressedField] = 0;
      }
      const suppressed = value[suppressedField];
      const total = value[totalField];
      if (
        typeof suppressed !== "number" ||
        !Number.isFinite(suppressed) ||
        suppressed < 0 ||
        typeof total !== "number" ||
        !Number.isFinite(total) ||
        total < 0 ||
        suppressed > total
      ) {
        return false;
      }
    }
  }
  return Object.values(value).every(repairSuppressedBloodGemStats);
}

function repairV42State(value: Record<string, unknown>): boolean {
  if (!Array.isArray(value.players)) {
    return false;
  }
  for (const player of value.players) {
    if (!isRecord(player)) {
      return false;
    }
    // A legacy state cannot reconstruct historic damage after rewinds or armor
    // changes. New version saves must carry their real counter.
    if (hasV156Rules(value.contentVersion)) {
      if (typeof player.heroDamageTakenThisGame !== "number" ||
          !Number.isSafeInteger(player.heroDamageTakenThisGame) ||
          player.heroDamageTakenThisGame < 0) return false;
    } else if (player.heroDamageTakenThisGame !== undefined) {
      return false;
    }
    for (const field of [
      "mrrgltonsPlayed",
      "tavernMinionAttackBonusThisTurn",
      "tavernMinionHealthBonusThisTurn",
      "tavernRefreshesThisTurn",
      "playerSpellsCast",
      "battlecriesTriggered",
      "heroPowerExtraTriggers",
      "darkmoonReservePricesDiscount",
      "pendingTickatusTagPrizes",
      "elementalGrantAttackBonus",
      "elementalGrantHealthBonus",
      "deathrattlesTriggered",
      "magnetizationsThisGame",
    ] as const) {
      if (player[field] === undefined) {
        player[field] = 0;
      }
      if (
        typeof player[field] !== "number" ||
        !Number.isInteger(player[field]) ||
        player[field] < 0
      ) {
        return false;
      }
    }
    for (const zone of ["board", "hand", "ghostHand", "shop"] as const) {
      const cards = player[zone];
      if (!Array.isArray(cards) || !cards.every(hasValidPoolOwnershipMap)) {
        return false;
      }
      for (const card of cards) {
        if (
          isRecord(card) &&
          (!hasValidOptionalUniqueStringArray(
            card.deathlyStrikerLineageIds,
          ) ||
            !hasValidOptionalUniqueStringArray(
              card.deathlyStrikerCreatorIds,
            ))
        ) {
          return false;
        }
        repairSpellcraftRewardTier(card);
        repairMinionEffectCounters(card);
        repairLearnedDeathrattles(card);
        repairTaughtTavernSpell(card);
      }
    }
    if (Array.isArray(player.pendingSpellcraft)) {
      for (const pending of player.pendingSpellcraft) {
        repairSpellcraftRewardTier(pending);
      }
    }
  }
  const playerIds = value.players
    .filter(isRecord)
    .map((player) => player.id)
    .filter((id): id is string => typeof id === "string");
  if (value.deferredTriplePlayerIds === undefined) {
    value.deferredTriplePlayerIds =
      value.phase === "combat"
        ? value.players
            .filter(
              (player): player is Record<string, unknown> =>
                isRecord(player) &&
                player.alive === true &&
                typeof player.id === "string",
            )
            .map((player) => player.id as string)
        : [];
  }
  if (
    !Array.isArray(value.deferredTriplePlayerIds) ||
    value.deferredTriplePlayerIds.some(
      (playerId) =>
        typeof playerId !== "string" || !playerIds.includes(playerId),
    ) ||
    new Set(value.deferredTriplePlayerIds).size !==
      value.deferredTriplePlayerIds.length
  ) {
    return false;
  }
  return repairSuppressedBloodGemStats(value);
}

function migrateBloodGemBarrageState(
  player: Record<string, unknown>,
): void {
  const legacyBarrageAttack =
    typeof player.tavernBloodGemBarrageAttack === "number"
      ? Math.max(0, player.tavernBloodGemBarrageAttack)
      : 0;
  const legacyBarrageHealth =
    typeof player.tavernBloodGemBarrageHealth === "number"
      ? Math.max(0, player.tavernBloodGemBarrageHealth)
      : 0;
  const hadLegacyBarrage =
    legacyBarrageAttack > 0 || legacyBarrageHealth > 0;
  const currentBloodGemAttack =
    typeof player.bloodGemAttack === "number"
      ? Math.max(0, player.bloodGemAttack)
      : 1;
  const currentBloodGemHealth =
    typeof player.bloodGemHealth === "number"
      ? Math.max(0, player.bloodGemHealth)
      : 1;
  player.tavernBloodGemBarrageCount = hadLegacyBarrage ? 1 : 0;
  player.tavernBloodGemBarrageAttack = hadLegacyBarrage
    ? Math.max(0, legacyBarrageAttack - currentBloodGemAttack)
    : 0;
  player.tavernBloodGemBarrageHealth = hadLegacyBarrage
    ? Math.max(0, legacyBarrageHealth - currentBloodGemHealth)
    : 0;
}

function migrateBeetleBonusState(
  player: Record<string, unknown>,
): void {
  player.beetleAttackBonus =
    typeof player.beetleAttackBonus === "number"
      ? Math.max(0, player.beetleAttackBonus)
      : 0;
  player.beetleHealthBonus =
    typeof player.beetleHealthBonus === "number"
      ? Math.max(0, player.beetleHealthBonus)
      : 0;
}

function repairHumanScoutingReports(
  value: Record<string, unknown>,
): boolean {
  if (value.humanScoutingReports === undefined) {
    const reports: Record<string, unknown> = {};
    const humanPlayerId =
      typeof value.humanPlayerId === "string"
        ? value.humanPlayerId
        : null;
    const battleCandidates = [
      value.lastBattle,
      ...(Array.isArray(value.lastRoundBattles)
        ? value.lastRoundBattles
        : []),
    ];
    const battle = battleCandidates.find(
      (candidate) =>
        humanPlayerId !== null &&
        isRecord(candidate) &&
        (candidate.playerAId === humanPlayerId ||
          candidate.playerBId === humanPlayerId),
    );
    if (
      humanPlayerId !== null &&
      isRecord(battle) &&
      typeof battle.playerAId === "string" &&
      typeof battle.playerBId === "string" &&
      typeof battle.round === "number" &&
      Number.isInteger(battle.round) &&
      typeof battle.isGhost === "boolean" &&
      isRecord(battle.initialBoards)
    ) {
      const opponentId =
        battle.playerAId === humanPlayerId
          ? battle.playerBId
          : battle.playerAId;
      const board = battle.initialBoards[opponentId];
      const resultForHuman =
        battle.resultForHuman === "win" ||
        battle.resultForHuman === "loss" ||
        battle.resultForHuman === "tie"
          ? battle.resultForHuman
          : battle.winnerId === null
            ? "tie"
            : battle.winnerId === humanPlayerId
              ? "win"
              : "loss";
      if (Array.isArray(board)) {
        reports[opponentId] = {
          opponentId,
          observedRound: battle.round,
          resultForHuman,
          isGhost: battle.isGhost,
          board: JSON.parse(JSON.stringify(board)),
        };
      }
    }
    value.humanScoutingReports = reports;
    return true;
  }
  return isRecord(value.humanScoutingReports);
}

function rebuildSpellPool(
  value: Record<string, unknown>,
  definitions: readonly TavernSpellDefinition[],
): boolean {
  if (
    !Array.isArray(value.activeTribes) ||
    !Array.isArray(value.players)
  ) {
    return false;
  }
  const activeTribes = value.activeTribes.filter(
    (tribe): tribe is Tribe => typeof tribe === "string",
  );
  if (activeTribes.length !== value.activeTribes.length) {
    return false;
  }
  const spellPool: Record<string, number> = {};
  for (const definition of definitions) {
    spellPool[definition.id] = tavernSpellIsAvailable(
      definition,
      activeTribes,
    )
      ? SPELL_POOL_COPIES_BY_TIER[definition.tier]
      : 0;
  }
  for (const player of value.players) {
    if (!isRecord(player)) {
      return false;
    }
    const offers = [
      player.spellShop,
      ...(Array.isArray(player.additionalSpellShop)
        ? player.additionalSpellShop
        : []),
    ];
    for (const offer of offers) {
      if (
        !isRecord(offer) ||
        offer.kind !== "tavernSpell" ||
        typeof offer.definitionId !== "string" ||
        !(offer.definitionId in spellPool)
      ) {
        continue;
      }
      spellPool[offer.definitionId] = Math.max(
        0,
        spellPool[offer.definitionId] - 1,
      );
    }
  }
  value.spellPool = spellPool;
  return true;
}

function hasValidSpellPool(
  value: Record<string, unknown>,
  definitions: readonly TavernSpellDefinition[],
): boolean {
  if (
    !isRecord(value.spellPool) ||
    !Array.isArray(value.activeTribes)
  ) {
    return false;
  }
  const activeTribes = value.activeTribes.filter(
    (tribe): tribe is Tribe => typeof tribe === "string",
  );
  if (activeTribes.length !== value.activeTribes.length) {
    return false;
  }
  const expectedIds = new Set(definitions.map((definition) => definition.id));
  if (
    Object.keys(value.spellPool).length !== expectedIds.size ||
    Object.keys(value.spellPool).some((id) => !expectedIds.has(id))
  ) {
    return false;
  }
  let remainingCopies = 0;
  for (const definition of definitions) {
    const copies = value.spellPool[definition.id];
    const maximum = tavernSpellIsAvailable(definition, activeTribes)
      ? SPELL_POOL_COPIES_BY_TIER[definition.tier]
      : 0;
    if (
      typeof copies !== "number" ||
      !Number.isInteger(copies) ||
      copies < 0 ||
      copies > maximum
    ) {
      return false;
    }
    remainingCopies += copies;
  }
  return remainingCopies > 0;
}

function repairSpellPool(value: Record<string, unknown>): boolean {
  const definitions = tavernSpellDefinitionsForSeason(
    isFrostlampSeason(value.season) ? value.season : undefined,
    typeof value.contentVersion==="string"?value.contentVersion:undefined,
  );
  return hasValidSpellPool(value, definitions) || rebuildSpellPool(value, definitions);
}

function refreshMinionSupport(
  value: unknown,
  preservePersistentFields = false,
  preserveCurrentFields = false,
): void {
  if (
    !isRecord(value) ||
    value.kind !== "minion" ||
    typeof value.definitionId !== "string"
  ) {
    return;
  }
  const definition = getMinionDefinition(value.definitionId);
  value.effectSupport = definition.effectSupport ?? "complete";
  if (!preservePersistentFields) {
    value.whereverAttackBonus = 0;
    value.whereverHealthBonus = 0;
    value.astralAutomatonSummoned = false;
    value.ancientSoulFriendlyDeaths = 0;
  }
  if (!preserveCurrentFields) {
    value.effectCounters = {};
    value.temporaryGoldenCrabDeathrattles = 0;
  }
  value.crabDeathrattles =
    typeof value.crabDeathrattles === "number"
      ? value.crabDeathrattles
      : 0;
  repairLearnedDeathrattles(value);
  value.goldenCrabDeathrattles =
    typeof value.goldenCrabDeathrattles === "number"
      ? value.goldenCrabDeathrattles
      : 0;
  value.temporaryVenomous =
    typeof value.temporaryVenomous === "boolean"
      ? value.temporaryVenomous
      : false;
  if (
    definition.conditionalKeyword?.keyword === "divineShield" &&
    (definition.mission?.kind!=="attackThresholdPermanentShield"||(typeof value.health==="number"&&value.health>0)) &&
    typeof value.attack === "number" &&
    value.attack >= definition.conditionalKeyword.attackAtLeast
  ) {
    const counters = isRecord(value.effectCounters)
      ? value.effectCounters
      : {};
    value.effectCounters = counters;
    const alreadyTriggered =
      typeof counters.conditionalKeywordTriggered === "number" &&
      counters.conditionalKeywordTriggered > 0;
    if (!alreadyTriggered) {
      counters.conditionalKeywordTriggered = 1;
      if(definition.mission?.kind==="attackThresholdPermanentShield")counters.missionCompleted=1;
      value.divineShield = true;
      value.temporaryDivineShield = false;
    }
  }
  if (definition.stealth === true) {
    value.stealth = true;
  }
  if (value.golden === true) {
    value.cardId = definition.goldenCardId ?? value.cardId;
    value.description =
      definition.goldenDescription ?? value.description;
  }
  if(definition.mission?.kind==="attackThresholdPermanentShield"){
    const counters=isRecord(value.effectCounters)?value.effectCounters:{};
    const printed=value.golden===true?(definition.goldenDescription??definition.description):definition.description;
    value.description=printed+(counters.missionCompleted===1?"（使命已完成。）":"");
  }
  const growingStartOfCombat = definition.startOfCombat?.find(
    (effect) => effect.kind === "growingTribeBuff",
  );
  if (growingStartOfCombat?.kind === "growingTribeBuff") {
    const counters = isRecord(value.effectCounters)
      ? value.effectCounters
      : {};
    const attackBonus =
      typeof counters.startOfCombatAttackBonus === "number"
        ? counters.startOfCombatAttackBonus
        : 0;
    const healthBonus =
      typeof counters.startOfCombatHealthBonus === "number"
        ? counters.startOfCombatHealthBonus
        : 0;
    const scale =
      value.golden === true &&
      growingStartOfCombat.goldenMode === "doubleStats"
        ? 2
        : 1;
    value.description =
      `战斗开始时：使你的龙获得+` +
      `${growingStartOfCombat.attack * scale + attackBonus}/+` +
      `${growingStartOfCombat.health * scale + healthBonus}。` +
      "在你施放一个酒馆法术后永久提升此效果。";
  }
  const upgradingSatellites = definition.endOfTurn;
  if (
    upgradingSatellites?.kind ===
    "gainUpgradingMagneticSatellites"
  ) {
    const counters = isRecord(value.effectCounters)
      ? value.effectCounters
      : {};
    value.effectCounters = counters;
    const attackBonus =
      typeof counters.magneticSatelliteAttackBonus === "number"
        ? counters.magneticSatelliteAttackBonus
        : 0;
    const healthBonus =
      typeof counters.magneticSatelliteHealthBonus === "number"
        ? counters.magneticSatelliteHealthBonus
        : 0;
    counters.magneticSatelliteAttackBonus = attackBonus;
    counters.magneticSatelliteHealthBonus = healthBonus;
    const scale =
      value.golden === true &&
      upgradingSatellites.goldenMode === "doubleStats"
        ? 2
        : 1;
    value.description =
      `在你的回合结束时，获取两张` +
      `${upgradingSatellites.attack * scale + attackBonus}/` +
      `${upgradingSatellites.health * scale + healthBonus}的磁力卫星` +
      "并提升此效果。";
  }
  const growingSummon = definition.afterFriendlySummoned;
  if (growingSummon?.permanentAttackGrowth !== undefined) {
    const counters = isRecord(value.effectCounters)
      ? value.effectCounters
      : {};
    const attackBonus =
      typeof counters.summonAttackGrowth === "number"
        ? counters.summonAttackGrowth
        : 0;
    const scale = value.golden === true ? 2 : 1;
    value.description =
      `每当你召唤野兽时，使其获得+` +
      `${(growingSummon.attack ?? 0) * scale + attackBonus}攻击力` +
      "并永久提升此效果。";
  }
}

function refreshOwnedMinions(
  migrated: Record<string, unknown>,
  preservePendingSpellcraft = false,
  preservePersistentFields = false,
  preserveCurrentFields = false,
): boolean {
  if (!Array.isArray(migrated.players)) {
    return false;
  }
  for (const player of migrated.players) {
    if (!isRecord(player)) {
      return false;
    }
    if (preservePendingSpellcraft) {
      if (!Array.isArray(player.pendingSpellcraft)) {
        return false;
      }
    } else {
      // v16 and earlier had no deferred Spellcraft state, so no queue from
      // those payloads is trustworthy or meaningful.
      player.pendingSpellcraft = [];
    }
    if (!preservePersistentFields) {
      player.astralAutomatonsSummoned = 0;
      player.eternalKnightsDied = 0;
    }
    if (!preserveCurrentFields) {
      player.nextTavernSpellDiscount = 0;
    }
    if (player.ghostHand === undefined) {
      player.ghostHand = [];
    }
    for (const zone of [
      "board",
      "hand",
      "ghostHand",
      "shop",
    ] as const) {
      const cards = player[zone];
      if (!Array.isArray(cards)) {
        return false;
      }
      cards.forEach((card) =>
        refreshMinionSupport(
          card,
          preservePersistentFields,
          preserveCurrentFields,
        ),
      );
    }
  }
  if (
    isRecord(migrated.pendingInteraction) &&
    migrated.pendingInteraction.kind === "discover" &&
    Array.isArray(migrated.pendingInteraction.options)
  ) {
    migrated.pendingInteraction.options.forEach((option) =>
      refreshMinionSupport(
        option,
        preservePersistentFields,
        preserveCurrentFields,
      ),
    );
  }
  return true;
}

function refreshSchema8Minions(value: unknown): void {
  if (Array.isArray(value)) {
    value.forEach(refreshSchema8Minions);
    return;
  }
  if (!isRecord(value)) {
    return;
  }
  if (value.kind === "minion" || value.kind === "tripleReward") {
    value.bloodGemAttack =
      typeof value.bloodGemAttack === "number"
        ? value.bloodGemAttack
        : 0;
    value.bloodGemHealth =
      typeof value.bloodGemHealth === "number"
        ? value.bloodGemHealth
        : 0;
    value.temporaryAttack =
      typeof value.temporaryAttack === "number"
        ? value.temporaryAttack
        : 0;
    value.temporaryHealth =
      typeof value.temporaryHealth === "number"
        ? value.temporaryHealth
        : 0;
    value.temporaryTaunt =
      typeof value.temporaryTaunt === "boolean"
        ? value.temporaryTaunt
        : false;
    value.temporaryDivineShield =
      typeof value.temporaryDivineShield === "boolean"
        ? value.temporaryDivineShield
        : false;
    value.temporaryVenomous =
      typeof value.temporaryVenomous === "boolean"
        ? value.temporaryVenomous
        : false;
    value.temporaryCrabDeathrattles =
      typeof value.temporaryCrabDeathrattles === "number"
        ? value.temporaryCrabDeathrattles
        : 0;
    if (
      value.playableFromRound !== undefined &&
      typeof value.playableFromRound !== "number"
    ) {
      delete value.playableFromRound;
    }
    if (
      value.destroyAfterPlayThroughRound !== undefined &&
      typeof value.destroyAfterPlayThroughRound !== "number"
    ) {
      delete value.destroyAfterPlayThroughRound;
    }
    if (
      value.kind === "minion" &&
      typeof value.definitionId === "string"
    ) {
      value.effectSupport =
        getMinionDefinition(value.definitionId).effectSupport ??
        "complete";
    }
  }
  Object.values(value).forEach(refreshSchema8Minions);
}

function createMigratedSpellOffer(
  definition: TavernSpellDefinition,
  nextInstanceId: number,
): TavernSpellInstance {
  return {
    kind: "tavernSpell",
    instanceId: `card-${nextInstanceId}`,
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

function migrateSchema5To6(value: unknown): unknown {
  if (
    !isRecord(value) ||
    value.version !== 5 ||
    value.contentVersion !== LEGACY_SCHEMA_5_CONTENT_VERSION ||
    !Array.isArray(value.players)
  ) {
    return null;
  }
  try {
    const migrated: unknown = JSON.parse(JSON.stringify(value));
    if (
      !isRecord(migrated) ||
      !Array.isArray(migrated.players) ||
      !refreshOwnedMinions(migrated)
    ) {
      return null;
    }
    migrated.version = 6;
    migrated.contentVersion = LEGACY_SCHEMA_6_CONTENT_VERSION;
    for (const player of migrated.players) {
      if (!isRecord(player)) {
        return null;
      }
      player.bloodGemAttack = 1;
      player.bloodGemHealth = 1;
    }
    return migrated;
  } catch {
    return null;
  }
}

function migrateSchema6To7(value: unknown): unknown {
  if (
    !isRecord(value) ||
    value.version !== 6 ||
    value.contentVersion !== LEGACY_SCHEMA_6_CONTENT_VERSION ||
    !Array.isArray(value.players) ||
    typeof value.nextInstanceId !== "number" ||
    typeof value.round !== "number"
  ) {
    return null;
  }
  try {
    const migrated: unknown = JSON.parse(JSON.stringify(value));
    if (
      !isRecord(migrated) ||
      !Array.isArray(migrated.players) ||
      !refreshOwnedMinions(migrated)
    ) {
      return null;
    }

    migrated.version = 7;
    migrated.contentVersion = LEGACY_SCHEMA_7_CONTENT_VERSION;
    const spellPool: Record<string, number> = {};
    for (const definition of TAVERN_SPELL_DEFINITIONS) {
      spellPool[definition.id] =
        SPELL_POOL_COPIES_BY_TIER[definition.tier];
    }

    let nextInstanceId = migrated.nextInstanceId as number;
    const round = migrated.round as number;
    for (
      let playerIndex = 0;
      playerIndex < migrated.players.length;
      playerIndex += 1
    ) {
      const player = migrated.players[playerIndex];
      if (
        !isRecord(player) ||
        typeof player.alive !== "boolean" ||
        typeof player.tavernTier !== "number" ||
        player.tavernTier < 1 ||
        player.tavernTier > 6
      ) {
        return null;
      }
      player.maxGold = 10;
      player.pendingNextTurnGold = 0;
      player.freeRefreshes = 0;
      player.tavernMinionAttackBonus = 0;
      player.tavernMinionHealthBonus = 0;
      player.nextCombatAttackBonus = 0;
      player.nextCombatHealthBonus = 0;
      player.backToBackBonus = 0;
      player.spellShop = null;

      if (!player.alive) {
        continue;
      }

      const eligible = TAVERN_SPELL_DEFINITIONS.filter(
        (definition) =>
          definition.tier <= (player.tavernTier as TavernTier) &&
          spellPool[definition.id] > 0,
      );
      const definition =
        eligible[(round + playerIndex) % eligible.length];
      player.spellShop = createMigratedSpellOffer(
        definition,
        nextInstanceId,
      );
      nextInstanceId += 1;
      spellPool[definition.id] -= 1;
    }
    migrated.nextInstanceId = nextInstanceId;
    migrated.spellPool = spellPool;
    return migrated;
  } catch {
    return null;
  }
}

function refreshMigratedSpell(
  value: Record<string, unknown>,
  definition: TavernSpellDefinition,
): void {
  value.definitionId = definition.id;
  value.cardId = definition.cardId;
  value.name = definition.name;
  value.tier = definition.tier;
  value.cost = definition.cost;
  value.description = definition.description;
  value.target = definition.target;
  value.spellFamily = "tavern";
}

function migrateSchema7To8(value: unknown): unknown {
  if (
    !isRecord(value) ||
    value.version !== 7 ||
    value.contentVersion !== LEGACY_SCHEMA_7_CONTENT_VERSION ||
    !Array.isArray(value.players) ||
    !Array.isArray(value.activeTribes) ||
    !value.activeTribes.every((tribe) => typeof tribe === "string") ||
    typeof value.nextInstanceId !== "number" ||
    typeof value.round !== "number"
  ) {
    return null;
  }
  try {
    const migrated: unknown = JSON.parse(JSON.stringify(value));
    if (
      !isRecord(migrated) ||
      !Array.isArray(migrated.players) ||
      !Array.isArray(migrated.activeTribes)
    ) {
      return null;
    }
    refreshSchema8Minions(migrated);
    const activeTribes = migrated.activeTribes as Tribe[];
    const spellPool: Record<string, number> = {};
    for (const definition of TAVERN_SPELL_DEFINITIONS) {
      spellPool[definition.id] = tavernSpellIsAvailable(
        definition,
        activeTribes,
      )
        ? SPELL_POOL_COPIES_BY_TIER[definition.tier]
        : 0;
    }

    let nextInstanceId = migrated.nextInstanceId as number;
    const round = migrated.round as number;
    for (
      let playerIndex = 0;
      playerIndex < migrated.players.length;
      playerIndex += 1
    ) {
      const player = migrated.players[playerIndex];
      if (
        !isRecord(player) ||
        typeof player.alive !== "boolean" ||
        typeof player.tavernTier !== "number" ||
        player.tavernTier < 1 ||
        player.tavernTier > 6
      ) {
        return null;
      }

      player.nextCombatWinGold = 0;
      player.nextCombatTieGold = 0;
      player.nextTurnBoardAttackBonus = 0;
      player.nextTurnBoardHealthBonus = 0;
      player.nextTurnBoardBuffPulses = 0;
      player.tavernBloodGemBarrageAttack = 0;
      player.tavernBloodGemBarrageHealth = 0;

      let reserved = false;
      if (isRecord(player.spellShop)) {
        try {
          const definition = getTavernSpellDefinition(
            String(player.spellShop.definitionId),
          );
          if (
            player.alive &&
            definition.tier <= (player.tavernTier as TavernTier) &&
            tavernSpellIsAvailable(definition, activeTribes) &&
            spellPool[definition.id] > 0
          ) {
            refreshMigratedSpell(player.spellShop, definition);
            spellPool[definition.id] -= 1;
            reserved = true;
          }
        } catch {
          // An obsolete offer is replaced deterministically below.
        }
      }
      if (!reserved) {
        player.spellShop = null;
      }
      if (!player.alive || reserved) {
        continue;
      }

      const eligible = TAVERN_SPELL_DEFINITIONS.filter(
        (definition) =>
          definition.tier <= (player.tavernTier as TavernTier) &&
          tavernSpellIsAvailable(definition, activeTribes) &&
          spellPool[definition.id] > 0,
      );
      if (eligible.length === 0) {
        continue;
      }
      const definition =
        eligible[(round + playerIndex) % eligible.length];
      player.spellShop = createMigratedSpellOffer(
        definition,
        nextInstanceId,
      );
      nextInstanceId += 1;
      spellPool[definition.id] -= 1;
    }

    migrated.version = 8;
    migrated.contentVersion = LEGACY_SCHEMA_8_CONTENT_VERSION;
    migrated.nextInstanceId = nextInstanceId;
    migrated.spellPool = spellPool;
    return migrated;
  } catch {
    return null;
  }
}

function migrateSchema8To9(value: unknown): unknown {
  if (
    !isRecord(value) ||
    value.version !== 8 ||
    value.contentVersion !== LEGACY_SCHEMA_8_CONTENT_VERSION ||
    !Array.isArray(value.players) ||
    !Array.isArray(value.activeTribes) ||
    !value.activeTribes.every((tribe) => typeof tribe === "string")
  ) {
    return null;
  }
  try {
    const migrated: unknown = JSON.parse(JSON.stringify(value));
    if (
      !isRecord(migrated) ||
      !Array.isArray(migrated.players) ||
      !Array.isArray(migrated.activeTribes)
    ) {
      return null;
    }
    refreshSchema8Minions(migrated);
    const activeTribes = migrated.activeTribes as Tribe[];
    const spellPool: Record<string, number> = {};
    for (const definition of TAVERN_SPELL_DEFINITIONS) {
      spellPool[definition.id] = tavernSpellIsAvailable(
        definition,
        activeTribes,
      )
        ? SPELL_POOL_COPIES_BY_TIER[definition.tier]
        : 0;
    }

    for (const player of migrated.players) {
      if (!isRecord(player)) {
        return null;
      }
      player.tavernSpellAttackBonus = 0;
      player.tavernSpellHealthBonus = 0;
      player.tavernTypeBuffs = [];
      player.rideTheWindBuffs = [];
      player.elementalsPlayedThisTurn = 0;
      player.nextCombatBeetles = 0;
      player.ballerAttackBonus = 1;
      player.ballerHealthBonus = 1;
      player.deepBlueBonus = 0;

      if (!isRecord(player.spellShop)) {
        player.spellShop = null;
        continue;
      }
      try {
        const definition = getTavernSpellDefinition(
          String(player.spellShop.definitionId),
        );
        if (
          player.alive === true &&
          tavernSpellIsAvailable(definition, activeTribes) &&
          spellPool[definition.id] > 0
        ) {
          refreshMigratedSpell(player.spellShop, definition);
          spellPool[definition.id] -= 1;
        } else {
          player.spellShop = null;
        }
      } catch {
        player.spellShop = null;
      }
    }

    migrated.version = 9;
    migrated.contentVersion = LEGACY_SCHEMA_9_CONTENT_VERSION;
    migrated.spellPool = spellPool;
    return migrated;
  } catch {
    return null;
  }
}

function refreshLegacyBattleArmor(value: unknown): void {
  if (!isRecord(value)) {
    return;
  }
  value.playerAArmorBefore =
    typeof value.playerAArmorBefore === "number"
      ? value.playerAArmorBefore
      : 0;
  value.playerBArmorBefore =
    typeof value.playerBArmorBefore === "number"
      ? value.playerBArmorBefore
      : 0;
  value.playerAArmorAfter =
    typeof value.playerAArmorAfter === "number"
      ? value.playerAArmorAfter
      : 0;
  value.playerBArmorAfter =
    typeof value.playerBArmorAfter === "number"
      ? value.playerBArmorAfter
      : 0;
}

function migrateSchema9To10(value: unknown): unknown {
  if (
    !isRecord(value) ||
    value.version !== 9 ||
    value.contentVersion !== LEGACY_SCHEMA_9_CONTENT_VERSION ||
    !Array.isArray(value.players) ||
    !Array.isArray(value.activeTribes) ||
    !value.activeTribes.every((tribe) => typeof tribe === "string")
  ) {
    return null;
  }
  try {
    const migrated: unknown = JSON.parse(JSON.stringify(value));
    if (
      !isRecord(migrated) ||
      !Array.isArray(migrated.players) ||
      !Array.isArray(migrated.activeTribes)
    ) {
      return null;
    }
    const activeTribes = migrated.activeTribes as Tribe[];
    const spellPool: Record<string, number> = {};
    for (const definition of TAVERN_SPELL_DEFINITIONS) {
      spellPool[definition.id] = tavernSpellIsAvailable(
        definition,
        activeTribes,
      )
        ? SPELL_POOL_COPIES_BY_TIER[definition.tier]
        : 0;
    }

    for (const player of migrated.players) {
      if (!isRecord(player)) {
        return null;
      }
      player.armor = 0;
      player.heroPowerId = null;
      player.additionalSpellShop = [];
      player.spellOnlyRefreshActive = false;
      player.nextCombatSetEnemyHealthToOne = 0;
      player.nextCombatDoubleLeftmostAttack = [];
      player.undeadArmyAttackBonus = 0;
      player.undeadArmyHealthBonus = 0;

      if (!isRecord(player.spellShop)) {
        player.spellShop = null;
        continue;
      }
      try {
        const definition = getTavernSpellDefinition(
          String(player.spellShop.definitionId),
        );
        if (
          player.alive === true &&
          typeof player.tavernTier === "number" &&
          definition.tier <= player.tavernTier &&
          tavernSpellIsAvailable(definition, activeTribes) &&
          spellPool[definition.id] > 0
        ) {
          refreshMigratedSpell(player.spellShop, definition);
          spellPool[definition.id] -= 1;
        } else {
          player.spellShop = null;
        }
      } catch {
        player.spellShop = null;
      }
    }

    refreshLegacyBattleArmor(migrated.lastBattle);
    if (Array.isArray(migrated.lastRoundBattles)) {
      migrated.lastRoundBattles.forEach(refreshLegacyBattleArmor);
    }
    migrated.version = 10;
    migrated.contentVersion = LEGACY_SCHEMA_10_CONTENT_VERSION;
    migrated.spellPool = spellPool;
    return migrated;
  } catch {
    return null;
  }
}

export function migrateSchema10GameState(value: unknown): unknown {
  if (
    !isRecord(value) ||
    value.version !== 10 ||
    value.contentVersion !== LEGACY_SCHEMA_10_CONTENT_VERSION ||
    !Array.isArray(value.players) ||
    !Array.isArray(value.activeTribes) ||
    !value.activeTribes.every((tribe) => typeof tribe === "string")
  ) {
    return null;
  }
  try {
    const migrated: unknown = JSON.parse(JSON.stringify(value));
    if (
      !isRecord(migrated) ||
      !Array.isArray(migrated.players) ||
      !Array.isArray(migrated.activeTribes) ||
      !refreshOwnedMinions(migrated)
    ) {
      return null;
    }
    const activeTribes = migrated.activeTribes as Tribe[];
    const spellPool: Record<string, number> = {};
    for (const definition of TAVERN_SPELL_DEFINITIONS) {
      spellPool[definition.id] = tavernSpellIsAvailable(
        definition,
        activeTribes,
      )
        ? SPELL_POOL_COPIES_BY_TIER[definition.tier]
        : 0;
    }

    for (const player of migrated.players) {
      if (
        !isRecord(player) ||
        typeof player.alive !== "boolean" ||
        typeof player.tavernTier !== "number" ||
        player.tavernTier < 1 ||
        player.tavernTier > 6
      ) {
        return null;
      }
      player.helpfulRefreshes = 0;
      player.lastHelpfulRefreshKind = null;
      player.tavernTierBuffs = [];
      player.tavernSpellsCast = 0;
      migrateBeetleBonusState(player);
      migrateBloodGemBarrageState(player);

      const reserveOffer = (offer: unknown): Record<string, unknown> | null => {
        if (!isRecord(offer) || !player.alive) {
          return null;
        }
        try {
          const definition = getTavernSpellDefinition(
            String(offer.definitionId),
          );
          if (
            definition.tier > (player.tavernTier as TavernTier) ||
            !tavernSpellIsAvailable(definition, activeTribes) ||
            spellPool[definition.id] <= 0
          ) {
            return null;
          }
          refreshMigratedSpell(offer, definition);
          spellPool[definition.id] -= 1;
          return offer;
        } catch {
          return null;
        }
      };

      player.spellShop = reserveOffer(player.spellShop);
      const additionalOffers = Array.isArray(player.additionalSpellShop)
        ? player.additionalSpellShop
        : [];
      player.additionalSpellShop = additionalOffers
        .map(reserveOffer)
        .filter((offer): offer is Record<string, unknown> => offer !== null);
      if (
        player.spellShop === null &&
        (player.additionalSpellShop as unknown[]).length === 0
      ) {
        player.spellOnlyRefreshActive = false;
      }
    }

    if (!migrateLegacyLobbySystems(migrated)) {
      return null;
    }

    migrated.version = 11;
    migrated.contentVersion = CURRENT_ROSTER_VERSION;
    migrated.spellPool = spellPool;
    if (
      !repairInitialHealth(migrated) ||
      !repairHumanScoutingReports(migrated)
    ) {
      return null;
    }
    return migrated;
  } catch {
    return null;
  }
}

export function migrateSchema11GameState(value: unknown): unknown {
  if (
    !isRecord(value) ||
    value.version !== 11 ||
    (value.contentVersion !== LEGACY_SCHEMA_11_CONTENT_VERSION &&
      value.contentVersion !== LEGACY_SCHEMA_11_CONTENT_VERSION_V16 &&
      value.contentVersion !== LEGACY_SCHEMA_11_CONTENT_VERSION_V17 &&
      value.contentVersion !== LEGACY_SCHEMA_11_CONTENT_VERSION_V18 &&
      value.contentVersion !== LEGACY_SCHEMA_11_CONTENT_VERSION_V19 &&
      value.contentVersion !== LEGACY_SCHEMA_11_CONTENT_VERSION_V20 &&
      value.contentVersion !== LEGACY_SCHEMA_11_CONTENT_VERSION_V21 &&
      value.contentVersion !== LEGACY_SCHEMA_11_CONTENT_VERSION_V22 &&
      value.contentVersion !== LEGACY_SCHEMA_11_CONTENT_VERSION_V23 &&
      value.contentVersion !== LEGACY_SCHEMA_11_CONTENT_VERSION_V24 &&
      value.contentVersion !== LEGACY_SCHEMA_11_CONTENT_VERSION_V25 &&
      value.contentVersion !== LEGACY_SCHEMA_11_CONTENT_VERSION_V26 &&
      value.contentVersion !== LEGACY_SCHEMA_11_CONTENT_VERSION_V27 &&
      value.contentVersion !== LEGACY_SCHEMA_11_CONTENT_VERSION_V28 &&
      value.contentVersion !== LEGACY_SCHEMA_11_CONTENT_VERSION_V29 &&
      value.contentVersion !== LEGACY_SCHEMA_11_CONTENT_VERSION_V30 &&
      value.contentVersion !== LEGACY_SCHEMA_11_CONTENT_VERSION_V31 &&
      value.contentVersion !== LEGACY_SCHEMA_11_CONTENT_VERSION_V32 &&
      value.contentVersion !== LEGACY_SCHEMA_11_CONTENT_VERSION_V33 &&
      value.contentVersion !== LEGACY_SCHEMA_11_CONTENT_VERSION_V34 &&
      value.contentVersion !== LEGACY_SCHEMA_11_CONTENT_VERSION_V35 &&
      value.contentVersion !== LEGACY_SCHEMA_11_CONTENT_VERSION_V36 &&
      value.contentVersion !== LEGACY_SCHEMA_11_CONTENT_VERSION_V37 &&
      value.contentVersion !== LEGACY_SCHEMA_11_CONTENT_VERSION_V38 &&
      value.contentVersion !== LEGACY_SCHEMA_11_CONTENT_VERSION_V39 &&
      value.contentVersion !== LEGACY_SCHEMA_11_CONTENT_VERSION_V40 &&
      value.contentVersion !== LEGACY_SCHEMA_11_CONTENT_VERSION_V41 &&
      value.contentVersion !== LEGACY_SCHEMA_11_CONTENT_VERSION_V42 &&
      value.contentVersion !== LEGACY_SCHEMA_11_CONTENT_VERSION_V43 &&
      value.contentVersion !== LEGACY_SCHEMA_11_CONTENT_VERSION_V44 &&
      value.contentVersion !== LEGACY_SCHEMA_11_CONTENT_VERSION_V45 &&
      value.contentVersion !== LEGACY_SCHEMA_11_CONTENT_VERSION_V46 &&
      value.contentVersion !== LEGACY_SCHEMA_11_CONTENT_VERSION_V47 &&
      value.contentVersion !== LEGACY_SCHEMA_11_CONTENT_VERSION_V48 &&
      value.contentVersion !== LEGACY_SCHEMA_11_CONTENT_VERSION_V49 &&
      value.contentVersion !== LEGACY_SCHEMA_11_CONTENT_VERSION_V50 &&
      value.contentVersion !== LEGACY_SCHEMA_11_CONTENT_VERSION_V51) ||
    !Array.isArray(value.players)
  ) {
    return null;
  }
  try {
    const preservePersistentFields = [
      LEGACY_SCHEMA_11_CONTENT_VERSION_V18,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V19,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V20,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V21,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V22,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V23,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V24,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V25,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V26,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V27,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V28,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V29,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V30,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V31,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V32,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V33,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V34,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V35,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V36,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V37,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V38,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V39,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V40,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V41,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V42,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V43,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V44,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V45,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V46,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V47,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V48,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V49,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V50,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V51,
    ].includes(value.contentVersion as string);
    const preserveCurrentFields = [
      LEGACY_SCHEMA_11_CONTENT_VERSION_V19,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V20,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V21,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V22,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V23,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V24,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V25,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V26,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V27,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V28,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V29,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V30,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V31,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V32,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V33,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V34,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V35,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V36,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V37,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V38,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V39,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V40,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V41,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V42,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V43,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V44,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V45,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V46,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V47,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V48,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V49,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V50,
      LEGACY_SCHEMA_11_CONTENT_VERSION_V51,
    ].includes(value.contentVersion as string);
    const preserveTavernTierBuffs =
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V35 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V36 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V37 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V38 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V39 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V40 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V41 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V42 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V43 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V44 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V45 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V46 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V47 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V48 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V49 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V50 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V51;
    const preservePendingSpellcraft =
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V17 ||
      preservePersistentFields;
    const preserveTavernSpellHistory =
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V39 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V40 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V41 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V42 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V43 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V44 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V45 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V46 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V47 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V48 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V49 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V50 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V51;
    const preserveLobbySystems =
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V40 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V41 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V42 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V43 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V44 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V45 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V46 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V47 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V48 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V49 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V50 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V51;
    const preservePlayerSpellHistory =
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V45 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V46 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V47 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V48 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V49 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V50 ||
      value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V51;
    const migrated: unknown = JSON.parse(JSON.stringify(value));
    if (
      !isRecord(migrated) ||
      !refreshOwnedMinions(
        migrated,
        preservePendingSpellcraft,
        preservePersistentFields,
        preserveCurrentFields,
      ) ||
      !repairSpellPool(migrated)
    ) {
      return null;
    }
    if (!Array.isArray(migrated.players)) {
      return null;
    }
    for (const player of migrated.players) {
      if (!isRecord(player)) {
        return null;
      }
      player.cardsPlayedThisTurn = 0;
      player.goldSpentThisTurn = 0;
      player.mrrgltonsPlayed = 0;
      player.tavernMinionAttackBonusThisTurn = 0;
      player.tavernMinionHealthBonusThisTurn = 0;
      player.pendingCardPlayed = null;
      const lastTavernSpellDefinitionId =
        player.lastTavernSpellDefinitionId;
      player.lastTavernSpellDefinitionId = null;
      if (
        preserveTavernSpellHistory &&
        typeof lastTavernSpellDefinitionId === "string"
      ) {
        try {
          getTavernSpellDefinition(lastTavernSpellDefinitionId);
          player.lastTavernSpellDefinitionId =
            lastTavernSpellDefinitionId;
        } catch {
          // Invalid legacy identifiers are dropped so copy-last-spell effects
          // cannot crash after the save is resumed.
        }
      }
      player.pendingTavernSpellDefinitionId = null;
      player.tavernSpellsCast =
        preserveTavernSpellHistory &&
        typeof player.tavernSpellsCast === "number"
          ? Math.max(0, Math.floor(player.tavernSpellsCast))
          : 0;
      player.playerSpellsCast =
        preservePlayerSpellHistory &&
        typeof player.playerSpellsCast === "number" &&
        Number.isFinite(player.playerSpellsCast)
          ? Math.max(0, Math.floor(player.playerSpellsCast))
          : 0;
      player.demonFodderRefreshQueue = [];
      player.tavernTierBuffs =
        preserveTavernTierBuffs &&
        Array.isArray(player.tavernTierBuffs)
          ? player.tavernTierBuffs
          : [];
      migrateBeetleBonusState(player);
      migrateBloodGemBarrageState(player);
    }
    if (
      (!preserveLobbySystems && !migrateLegacyLobbySystems(migrated)) ||
      !repairInitialHealth(migrated) ||
      !repairHumanScoutingReports(migrated) ||
      !repairV42State(migrated) ||
      !repairSystemEventCounters(migrated) ||
      (value.contentVersion === LEGACY_SCHEMA_11_CONTENT_VERSION_V51 &&
        !repairLegacyV51NorgannonTierSevenPool(migrated))
    ) {
      return null;
    }
    migrated.contentVersion = CURRENT_ROSTER_VERSION;
    return migrated;
  } catch {
    return null;
  }
}

export function migrateSchema9GameState(value: unknown): unknown {
  const schema10 = migrateSchema9To10(value);
  return schema10 ? migrateSchema10GameState(schema10) : null;
}

export function migrateSchema8GameState(value: unknown): unknown {
  const schema9 = migrateSchema8To9(value);
  return schema9 ? migrateSchema9GameState(schema9) : null;
}

export function migrateSchema7GameState(value: unknown): unknown {
  const schema8 = migrateSchema7To8(value);
  return schema8 ? migrateSchema8GameState(schema8) : null;
}

export function migrateSchema6GameState(value: unknown): unknown {
  const schema7 = migrateSchema6To7(value);
  return schema7 ? migrateSchema7GameState(schema7) : null;
}

/**
 * Kept as a public compatibility entry point for existing tests and older
 * installs. It now performs the complete v5 -> v6 -> ... -> v10 chain.
 */
export function migrateSchema5GameState(value: unknown): unknown {
  const schema6 = migrateSchema5To6(value);
  return schema6 ? migrateSchema6GameState(schema6) : null;
}

export function migrateLegacyGameState(value: unknown): unknown {
  if (!isRecord(value)) {
    return null;
  }
  if (value.version === 5) {
    return migrateSchema5GameState(value);
  }
  if (value.version === 6) {
    return migrateSchema6GameState(value);
  }
  if (value.version === 7) {
    return migrateSchema7GameState(value);
  }
  if (value.version === 8) {
    return migrateSchema8GameState(value);
  }
  if (value.version === 9) {
    return migrateSchema9GameState(value);
  }
  if (value.version === 10) {
    return migrateSchema10GameState(value);
  }
  if (value.version === 11) {
    return migrateSchema11GameState(value);
  }
  return null;
}

const TIMEWARP_RUNTIME_IDS = new Set([
  ...TIMEWARP_MINION_DEFINITIONS.map((definition) => definition.id),S15_TIMEWARP_PAINTER_ID,
  "BG34_Giant_031", "BG34_Giant_314",
]);

/** Rule-only changes retain v52 saves and refresh presentation, not ownership. */
function repairTimewarpMetadata(value: Record<string, unknown>): boolean {
  if (!Array.isArray(value.players)) return false;
  const repair = (card: unknown): void => {
    if (!isRecord(card)) return;
    if (isRecord(card.effectCounters)) {
      for (const [key, count] of Object.entries(card.effectCounters)) {
        if (key.startsWith("timewarp") &&
          (typeof count !== "number" || !Number.isSafeInteger(count) || count < 0)) {
          card.effectCounters[key] = 0;
        }
      }
    }
    if(card.definitionId===S15_CRAFTY_COOKFIRE_ID){
      const definition=getMinionDefinition(card.definitionId);
      const progress=isRecord(card.effectCounters)?Number(card.effectCounters[COOKFIRE_KEYWORD_GAINS_COUNTER]??0):0;
      const printed=card.golden===true?definition.goldenDescription??definition.description:definition.description;
      card.description=cookfireMissionDescription(printed,progress);
    }
    if (card.definitionId === "s15-BG37_022"||card.definitionId===S15_UNBOUND_TEMPEST_ID) {
      const definition = getMinionDefinition(card.definitionId);
      const threshold = definition.afterCardPlayed?.threshold ?? 3;
      const raw = isRecord(card.effectCounters) ? card.effectCounters.cardPlayedProgress : undefined;
      const progress = typeof raw === "number" && Number.isSafeInteger(raw) && raw >= 0 ? raw % threshold : 0;
      card.effectCounters = { ...(isRecord(card.effectCounters) ? card.effectCounters : {}), cardPlayedProgress: progress };
      const printed = card.golden === true ? definition.goldenDescription ?? definition.description : definition.description;
      card.description = printed.replace(/（还剩\d+张！）/u, `（还剩${threshold-progress}张！）`);
    }
    if (typeof card.definitionId !== "string" || !TIMEWARP_RUNTIME_IDS.has(card.definitionId)) return;
    const definition = getMinionDefinition(card.definitionId);
    card.effectSupport = definition.effectSupport ?? "complete";
    const presentation = {
      definitionId: card.definitionId,
      description: card.golden === true ? definition.goldenDescription ?? definition.description : definition.description,
      golden: card.golden === true,
      effectCounters: isRecord(card.effectCounters) ? card.effectCounters : undefined,
    };
    if (refreshTimewarpDescription(presentation, typeof value.round === "number" ? value.round : undefined)) {
      card.description = presentation.description;
    }
    if (definition.afterSpellcraftCast) {
      const rawProgress = isRecord(card.effectCounters) ? card.effectCounters.spellcraftCastProgress : undefined;
      const progress = typeof rawProgress === "number" && Number.isSafeInteger(rawProgress) && rawProgress >= 0
        ? rawProgress % definition.afterSpellcraftCast.threshold : 0;
      card.effectCounters = { ...(isRecord(card.effectCounters) ? card.effectCounters : {}), spellcraftCastProgress: progress };
      const printed = card.golden === true ? definition.goldenDescription ?? definition.description : definition.description;
      card.description = printed.replace(/（还剩\d+个！）/u, `（还剩${definition.afterSpellcraftCast.threshold - progress}个！）`);
    }
  };
  for (const player of value.players) {
    if (!isRecord(player)) continue;
    for (const key of ["beastArmyAttackBonus", "beastArmyHealthBonus"]) {
      if (player[key] === undefined) player[key] = 0;
      if (typeof player[key] !== "number" || !Number.isSafeInteger(player[key]) || player[key] < 0) return false;
    }
    for (const field of ["board", "hand", "shop", "ghostHand"]) {
      const cards = player[field];
      if (Array.isArray(cards)) cards.forEach(repair);
    }
  }
  if (isRecord(value.pendingInteraction) && value.pendingInteraction.kind === "discover" && Array.isArray(value.pendingInteraction.options)) {
    value.pendingInteraction.options.forEach(repair);
  }
  return true;
}

/** New portrait print is never ordinary stock, including Wisdomball or mixed triples. */
function invalidGroundbreakerVersionedOwnership(value:unknown,newVersion:boolean):boolean{
 const pending:unknown[]=[value];
 while(pending.length){
  const row=pending.pop();
  if(Array.isArray(row)){pending.push(...row);continue;}
  if(!isRecord(row))continue;
  const ownership=row.poolCopiesByDefinitionId;
  if(row.definitionId===(newVersion?S15_GROUNDBREAKER_OLD_ID:S15_GROUNDBREAKER_ID))return true;
  if(isRecord(ownership)&&Object.entries(ownership).some(([id,copies])=>
     (id===S15_GROUNDBREAKER_ID||(newVersion&&id===S15_GROUNDBREAKER_OLD_ID))&&copies!==0))return true;
  if(newVersion&&row.definitionId===S15_GROUNDBREAKER_ID&&
     ((typeof row.poolCopies==="number"&&row.poolCopies>0&&!isRecord(ownership))||
      (typeof row.poolCopiesOnPurchase==="number"&&row.poolCopiesOnPurchase>0)))return true;
  pending.push(...Object.values(row));
 }
 return false;
}
function invalidVersionedPainter(value:unknown,current:boolean):boolean{
 const pending:unknown[]=[value],wrong=current?S15_TIMEWARP_PAINTER_OLD_ID:S15_TIMEWARP_PAINTER_ID;
 while(pending.length){
  const row=pending.pop();
  if(Array.isArray(row)){pending.push(...row);continue;}
  if(!isRecord(row))continue;
  if(row.definitionId===wrong)return true;
  const ownership=row.poolCopiesByDefinitionId;
  if(isRecord(ownership)&&Object.entries(ownership).some(([id,copies])=>(id===wrong||(current&&id===S15_TIMEWARP_PAINTER_ID))&&copies!==0))return true;
  if(current&&row.definitionId===S15_TIMEWARP_PAINTER_ID&&((typeof row.poolCopies==="number"&&row.poolCopies>0&&!isRecord(ownership))||(typeof row.poolCopiesOnPurchase==="number"&&row.poolCopiesOnPurchase>0)))return true;
  pending.push(...Object.values(row));
 }
 return false;
}
function hasRetiredMinionPoolOwnership(value:unknown,isRetired:(id:unknown)=>boolean):boolean{
  const pending:unknown[]=[value];
  while(pending.length){
    const row=pending.pop();
    if(Array.isArray(row)){pending.push(...row);continue;}
    if(!isRecord(row))continue;
    const ownership=row.poolCopiesByDefinitionId;
    if(isRecord(ownership)&&Object.entries(ownership).some(([id,copies])=>isRetired(id)&&copies!==0))return true;
    if(isRetired(row.definitionId)&&
      ((typeof row.poolCopies==="number"&&row.poolCopies>0&&!isRecord(ownership))||
       (typeof row.poolCopiesOnPurchase==="number"&&row.poolCopiesOnPurchase>0)))return true;
    pending.push(...Object.values(row));
  }
  return false;
}
function hasGeneratedSurprisePoolOwnership(value:unknown):boolean{
  const pending:unknown[]=[value];
  while(pending.length){
    const row=pending.pop();
    if(Array.isArray(row)){pending.push(...row);continue;}
    if(!isRecord(row))continue;
    const ownership=row.poolCopiesByDefinitionId;
    if(isRecord(ownership)&&Object.hasOwn(ownership,S15_GENERATED_SURPRISE_ID)&&
       ownership[S15_GENERATED_SURPRISE_ID]!==0)return true;
    if(row.definitionId===S15_GENERATED_SURPRISE_ID&&
       ((typeof row.poolCopies==="number"&&row.poolCopies>0&&!isRecord(ownership))||
        (typeof row.poolCopiesOnPurchase==="number"&&row.poolCopiesOnPurchase>0)))return true;
    pending.push(...Object.values(row));
  }
  return false;
}

function hasValidSeasonState(value: Record<string, unknown>): boolean {
  const pool = value.pool;
  const vaultPending=value.pendingInteraction;
  const players=Array.isArray(value.players)?value.players.filter(isRecord):[];
  for(const player of players){
    const counters=player.systemEventCounters;
    if(!isRecord(counters)||counters[VAULT_PENDING_ROUND_COUNTER]===undefined)continue;
    const due=counters[VAULT_PENDING_ROUND_COUNTER];
    if(!hasV175Rules(value.contentVersion)||value.systemEventId!==VAULT_SYSTEM_EVENT_ID||value.lobbySystemsEnabled!==true||
      value.phase!=="recruit"||typeof due!=="number"||!Number.isInteger(due)||due<3||due>7||due!==value.round||
      counters.vaultRoundUsed!==due||player.isHuman!==true||player.alive!==true||!isRecord(vaultPending)||
      vaultPending.playerId!==player.id||vaultPending.kind==="heroChoice"||vaultPending.sourceDefinitionId===VAULT_SYSTEM_EVENT_ID)return false;
  }
  if(isRecord(vaultPending)&&vaultPending.sourceDefinitionId===VAULT_SYSTEM_EVENT_ID){
    const owner=players.find(p=>p.id===vaultPending.playerId),filter=vaultPending.filter,destination=vaultPending.destination,options=vaultPending.options;
    if(!hasV175Rules(value.contentVersion)||value.systemEventId!==VAULT_SYSTEM_EVENT_ID||value.lobbySystemsEnabled!==true||value.phase!=="recruit"||
      typeof value.round!=="number"||value.round<3||value.round>7||!Number.isInteger(value.round)||vaultPending.kind!=="discover"||
      !owner||owner.isHuman!==true||owner.alive!==true||!isRecord(owner.systemEventCounters)||owner.systemEventCounters.vaultRoundUsed!==value.round||
      owner.systemEventCounters[VAULT_PENDING_ROUND_COUNTER]!==undefined||!Array.isArray(owner.hand)||owner.hand.length>=10||
      vaultPending.sourceInstanceId!==`${VAULT_SYSTEM_EVENT_ID}:${value.round}:${String(owner.id)}`||vaultPending.remainingDiscoveries!==1||
      vaultPending.selectionEffect!==undefined||vaultPending.completionSource!==undefined||vaultPending.battlecry!==undefined||
      !isRecord(filter)||filter.exactTier!==value.round||filter.usesSharedPool!==true||Object.keys(filter).some(k=>k!=="exactTier"&&k!=="usesSharedPool")||
      !isRecord(destination)||destination.kind!=="hand"||Object.keys(destination).length!==1||
      !Array.isArray(options)||options.length<1||options.length>3||new Set(options.map(c=>isRecord(c)?c.definitionId:null)).size!==options.length||
      new Set(options.map(c=>isRecord(c)?c.instanceId:null)).size!==options.length||
      options.some(c=>!isRecord(c)||c.kind!=="minion"||c.tier!==value.round||c.golden!==true||c.grantsTripleReward!==false||c.poolCopies!==1||c.sellValue!==1))return false;
  }
  if(hasV170Rules(value.contentVersion)){
    const retiredTrinket=(id:unknown)=>typeof id==="string"&&isTrinketDefinitionId(id)&&!isV170TrinketAvailable(value.contentVersion,getTrinketDefinition(id).cardId);
    if(Array.isArray(value.players)&&value.players.some(p=>isRecord(p)&&Array.isArray(p.trinketIds)&&p.trinketIds.some(retiredTrinket)))return false;
    if(isRecord(value.pendingInteraction)&&value.pendingInteraction.kind==="trinketChoice"&&Array.isArray(value.pendingInteraction.optionIds)&&value.pendingInteraction.optionIds.some(retiredTrinket))return false;
  }
  const rotation = isS15RotationRosterVersion(value.contentVersion);
  const eligibility = rosterRotationEligibility(value.contentVersion);
  const spellEligibility=tavernSpellRotationEligibility(value.contentVersion);
  const excluded = new Set([...eligibility.excluded,...spellEligibility.excluded]);
  if(!hasV177Rules(value.contentVersion)){
    excluded.add(S15_SCARLET_SURVIVOR_ID);
    if(isRecord(pool)&&Object.hasOwn(pool,S15_SCARLET_SURVIVOR_ID))return false;
  }
  const newNeutralPrints=hasV174Rules(value.contentVersion)&&value.season===FROSTLAMP_SEASON_ID;
  const newAccountant=hasV176Rules(value.contentVersion)&&value.season===FROSTLAMP_SEASON_ID;
  const unavailableNeutralIds=[...(newNeutralPrints?FROSTLAMP_V174_REPLACED_IDS:FROSTLAMP_V174_ADDITIONS.map(d=>d.id)),newAccountant?FROSTLAMP_ACCOUNTANT_LEGACY_ID:FROSTLAMP_V176_ACCOUNTANT_ID];
  for(const id of unavailableNeutralIds)excluded.add(id);
  if(isRecord(pool)&&unavailableNeutralIds.some(id=>Object.hasOwn(pool,id)))return false;
  // Generated-only current prints are never ordinary offers; historical
  // owned entities may only use the print belonging to their saved match.
  for(const row of S15_V150_GENERATED_ONLY_PRINTS)excluded.add(hasV150Rules(value.contentVersion)?row.oldId:row.newId);
  const generatedOnly=(id:unknown)=>S15_V150_GENERATED_ONLY_PRINTS.some(row=>row.newId===id);
  if(isRecord(value.spellPool)&&Object.keys(value.spellPool).some(generatedOnly))return false;
  if(Array.isArray(value.players)&&value.players.some(who=>isRecord(who)&&
    [who.spellShop,...(Array.isArray(who.additionalSpellShop)?who.additionalSpellShop:[])]
      .some(offer=>isRecord(offer)&&generatedOnly(offer.definitionId))))return false;
  // Generated Surprise may be held, played, copied by an explicit source,
  // tripled or seen in a ghost/battle snapshot. It may never own shared stock.
  // A mixed triple can own stock of its other Elementals; inspect the map
  // rather than assuming every copy belongs to the resulting definition.
  if(hasV165Rules(value.contentVersion)&&hasGeneratedSurprisePoolOwnership(value))return false;
  if(hasV191Rules(value.contentVersion)&&hasRetiredMinionPoolOwnership(value,isV191RetiredMinion))return false;
  if(hasV241Rules(value.contentVersion)&&hasRetiredMinionPoolOwnership(value,isV241RetiredMinion))return false;
  if(hasV242Rules(value.contentVersion)&&hasRetiredMinionPoolOwnership(value,isV242RetiredMinion))return false;
  if(invalidGroundbreakerVersionedOwnership(value,hasV219Rules(value.contentVersion)))return false;
  const newPainter=hasV245Rules(value.contentVersion);
  if(isRecord(pool)&&(Object.hasOwn(pool,newPainter?S15_TIMEWARP_PAINTER_OLD_ID:S15_TIMEWARP_PAINTER_ID)||(newPainter&&pool[S15_TIMEWARP_PAINTER_ID]!==0)))return false;
  if(invalidVersionedPainter(value,newPainter))return false;
  if(Array.isArray(value.players)&&value.players.some(p=>isRecord(p)&&p.slabPurchaseBuffs!==undefined&&
    (!hasV167Rules(value.contentVersion)||!isRecord(p.slabPurchaseBuffs)||p.slabPurchaseBuffs.round!==value.round||
      !Array.isArray(p.slabPurchaseBuffs.multipliers)||p.slabPurchaseBuffs.multipliers.length===0||
      !p.slabPurchaseBuffs.multipliers.every(x=>x===2||x===3))))return false;
  if(hasV169Rules(value.contentVersion)&&isRecord(pool)&&typeof pool[S15_KODO_ID]==="number"&&
    pool[S15_KODO_ID]>0&&!(value.lobbySystemsEnabled===true&&value.systemEventId==="system-event-norgannon"))return false;
  if(hasV168Rules(value.contentVersion)&&isRecord(pool)&&
    S15_V168_ADDITIONS.some(d=>typeof pool[d.id]==="number"&&Number(pool[d.id])>0)&&
    !(value.lobbySystemsEnabled===true&&value.systemEventId==="system-event-norgannon"))return false;
  if(hasV167Rules(value.contentVersion)&&isRecord(pool)&&typeof pool[S15_STONE_AGE_SLAB_ID]==="number"&&
    pool[S15_STONE_AGE_SLAB_ID]>0&&!(value.lobbySystemsEnabled===true&&value.systemEventId==="system-event-norgannon"))return false;
  const poolExcluded = new Set(eligibility.poolExcluded);
  if (isRecord(pool) && Object.keys(pool).some((id) => poolExcluded.has(id))) return false;
  if ((value.contentVersion === S15_V130_ROSTER_VERSION || (value.contentVersion === S15_V131_ROSTER_VERSION || (value.contentVersion === S15_V132_ROSTER_VERSION || (value.contentVersion === S15_V133_ROSTER_VERSION || (value.contentVersion === S15_V134_ROSTER_VERSION || (value.contentVersion === S15_V135_ROSTER_VERSION || (value.contentVersion === S15_V136_ROSTER_VERSION || (value.contentVersion === S15_V137_ROSTER_VERSION || (value.contentVersion === S15_V138_ROSTER_VERSION || (value.contentVersion === S15_V139_ROSTER_VERSION || (value.contentVersion === S15_V140_ROSTER_VERSION || (value.contentVersion === S15_V141_ROSTER_VERSION || (value.contentVersion === S15_V142_ROSTER_VERSION || hasV143Rules(value.contentVersion)))))))))))))) && isRecord(pool) &&
      typeof pool[S15_FUTUREFIN_ID] === "number" && pool[S15_FUTUREFIN_ID] > 0 &&
      !(value.lobbySystemsEnabled === true && value.systemEventId === "system-event-norgannon")) return false;
  if (isRecord(value.spellPool)&&Object.keys(value.spellPool).some(id=>spellEligibility.excluded.includes(id)))return false;
  // This retirement is pool-only: explicit printed generation remains valid
  // in hand/combat, but neither shared copies nor shop offers can reintroduce it.
  if(hasV193Rules(value.contentVersion)){
    if(isRecord(value.spellPool)&&Object.keys(value.spellPool).some(isV193RetiredTavernSpell))return false;
    if(Array.isArray(value.players)&&value.players.some(who=>isRecord(who)&&
      [who.spellShop,...(Array.isArray(who.additionalSpellShop)?who.additionalSpellShop:[])]
        .some(offer=>isRecord(offer)&&isV193RetiredTavernSpell(offer.definitionId))))return false;
    // These Discover options are from the ordinary pool, unlike explicit
    // generated or copied hand cards and target interactions for them.
    if(isRecord(value.pendingInteraction)&&value.pendingInteraction.kind==="tavernSpellDiscover"&&Array.isArray(value.pendingInteraction.options)&&value.pendingInteraction.options.some(offer=>isRecord(offer)&&isV193RetiredTavernSpell(offer.definitionId)))return false;
  }
  if(hasV149Rules(value.contentVersion)){
    if(isRecord(value.spellPool)&&Object.keys(value.spellPool).some(isV149RetiredTavernSpell))return false;
    if(Array.isArray(value.players)&&value.players.some(who=>isRecord(who)&&
      [who.spellShop,...(Array.isArray(who.additionalSpellShop)?who.additionalSpellShop:[])]
        .some(offer=>isRecord(offer)&&isV149RetiredTavernSpell(offer.definitionId))))return false;
  }

  if(spellEligibility.required.length&&!isRecord(value.spellPool)) return false;
  if(isRecord(value.spellPool)&&spellEligibility.required.some(id=>!Object.hasOwn(value.spellPool as Record<string,unknown>,id)))return false;
  if (rotation) {
    if (!isRecord(pool)) return false;
    for (const id of eligibility.required) {
      const count = pool[id];
      if (typeof count !== "number" || !Number.isSafeInteger(count) || count < 0) return false;
    }
  }
  // Fixed printed targeted spell Battlecries reuse the historical spell-target
  // observation wire kind, but the source is not a taught-spell minion.
  const pending=value.pendingInteraction;
  const validSquirkyBonus=(n:unknown):boolean=>typeof n==="number"&&Number.isSafeInteger(n)&&n>0&&n%3===0;
  const invalidVersionedSpellCard=(card:unknown,hand:boolean):boolean=> {
    if(!isRecord(card))return false;
    if(card.definitionId===S15_FOREST_BOUNTY_ID&&!hasV189Rules(value.contentVersion))return true;
    if(card.definitionId===S15_WINNERS_BREAD_ID&&!hasV161Rules(value.contentVersion))return true;
    if(card.squirkyStatBonus!==undefined){
      if(!hand||!hasV157Rules(value.contentVersion)||card.kind!=="tavernSpell"||
        typeof card.definitionId!=="string"||!validSquirkyBonus(card.squirkyStatBonus))return true;
      try { if(!squirkyCanImproveSpell(getTavernSpellDefinition(card.definitionId)))return true; }catch{return true;}
    }
    return Array.isArray(card.attachments)&&card.attachments.some(c=>invalidVersionedSpellCard(c,false));
  };
  if(Array.isArray(value.players)&&value.players.some(player=>isRecord(player)&&(
    invalidVersionedSpellCard(player.spellShop,false)||["shop","additionalSpellShop","board","hand","ghostHand"].some(field=>
      Array.isArray(player[field])&&player[field].some(card=>invalidVersionedSpellCard(card,field==="hand"))))))return false;
  if(isRecord(pending)){
    if(Array.isArray(pending.options)&&pending.options.some(c=>invalidVersionedSpellCard(c,false)))return false;
    if(pending.squirkyStatBonus!==undefined&&(!hasV157Rules(value.contentVersion)||pending.kind!=="tavernSpellChoice"||
      (pending.definitionId!=="tavern-spell-time-management"&&pending.definitionId!==S15_FOREST_BOUNTY_ID)||!validSquirkyBonus(pending.squirkyStatBonus)))return false;
    if(pending.definitionId===S15_FOREST_BOUNTY_ID||pending.forestBountyCast!==undefined){
      if(!hasV189Rules(value.contentVersion)||pending.kind!=="tavernSpellChoice"||pending.definitionId!==S15_FOREST_BOUNTY_ID||
        value.phase!=="recruit"||!Array.isArray(value.players)||!isRecord(pending.forestBountyCast))return false;
      const owner=value.players.find(p=>isRecord(p)&&p.id===pending.playerId),f=pending.forestBountyCast;
      if(!isRecord(owner)||owner.isHuman!==true||!Array.isArray(owner.board)||!Array.isArray(owner.shop)||!Array.isArray(owner.hand)||!Array.isArray(owner.trinketIds)||
        owner.pendingTavernSpellDefinitionId!==S15_FOREST_BOUNTY_ID||!isRecord(owner.pendingCardPlayed)||owner.pendingCardPlayed.sourceInstanceId!==pending.sourceInstanceId||
        owner.hand.some(c=>isRecord(c)&&c.instanceId===pending.sourceInstanceId))return false;
      if(typeof f.extraCasts!=="number"||!Number.isSafeInteger(f.extraCasts)||f.extraCasts<0||f.extraCasts>owner.trinketIds.length||
        ![f.bonusAttack,f.bonusHealth].every(n=>typeof n==="number"&&Number.isSafeInteger(n)&&n>=0))return false;
      const expected=[FOREST_BOUNTY_ALL,...[...owner.board,...owner.shop].flatMap(c=>isRecord(c)&&typeof c.health==="number"&&c.health>0&&typeof c.instanceId==="string"?[forestBountyTargetOption(c.instanceId)]:[])];
      if(!Array.isArray(pending.optionIds)||new Set(expected).size!==expected.length||JSON.stringify(pending.optionIds)!==JSON.stringify(expected))return false;
    }
  }

  // The new Discover criterion is source-bound and cannot be injected into
  // other menus or archived versions. Check the current controlled types.
  if(isRecord(pending)&&(pending.sourceDefinitionId===S15_REEF_EXPLORER_ID||
    (isRecord(pending.filter)&&pending.filter.uncontrolledTribes!==undefined))){
    if(!hasV147Rules(value.contentVersion)||pending.kind!=="discover"||
      pending.sourceDefinitionId!==S15_REEF_EXPLORER_ID||!isRecord(pending.filter)||
      !Array.isArray(value.activeTribes)||!Array.isArray(value.players))return false;
    const owner=value.players.find(p=>isRecord(p)&&p.id===pending.playerId);
    if(!isRecord(owner)||!Array.isArray(owner.board)||!isRecord(owner.pendingCardPlayed)||
      owner.pendingCardPlayed.sourceInstanceId!==pending.sourceInstanceId||
      !owner.board.some(c=>isRecord(c)&&c.instanceId===pending.sourceInstanceId&&c.definitionId===S15_REEF_EXPLORER_ID)||
      pending.battlecry!==true||!isRecord(pending.destination)||pending.destination.kind!=="hand"||
      pending.filter.maximumTier!==owner.tavernTier||Object.keys(pending.filter).some(k=>k!=="maximumTier"&&k!=="uncontrolledTribes")||
      !Array.isArray(pending.filter.uncontrolledTribes)||!Array.isArray(pending.options)||
      pending.options.length<1||pending.options.length>3||
      new Set(pending.options.map(c=>isRecord(c)?c.definitionId:null)).size!==pending.options.length||
      new Set(pending.options.map(c=>isRecord(c)?c.instanceId:null)).size!==pending.options.length)return false;
    const claims=(card:unknown,tribe:unknown)=>isRecord(card)&&Array.isArray(card.tribes)&&
      (card.tribes.includes("all")||card.tribes.includes(tribe));
    const board=owner.board;
    const expected=value.activeTribes.filter(t=>t!=="neutral"&&t!=="all"&&
      !board.some(c=>isRecord(c)&&typeof c.health==="number"&&c.health>0&&claims(c,t)));
    if(JSON.stringify(pending.filter.uncontrolledTribes)!==JSON.stringify(expected)||
      pending.options.some(c=>{
        if(!isRecord(c)||typeof c.definitionId!=="string"||!isRecord(pool)||!Object.hasOwn(pool,c.definitionId)||
          c.kind!=="minion"||c.golden!==false||c.poolCopies!==1||typeof owner.tavernTier!=="number")return true;
        try{
          const d=getMinionDefinition(c.definitionId),tribes=d.tribes??(d.tribe==="neutral"?[]:[d.tribe]);
          return d.tier!==c.tier||d.tier>owner.tavernTier||!expected.some(t=>tribes.includes("all")||tribes.includes(t as Tribe))||
            JSON.stringify(tribes)!==JSON.stringify(c.tribes);
        }catch{return true;}
      }))return false;
  }
  if(isRecord(pending)&&pending.kind==="target"&&isRecord(pending.resolution)&&
      pending.resolution.kind==="castTaughtTavernSpell"&&Array.isArray(value.players)){
    const owner=value.players.find(p=>isRecord(p)&&p.id===pending.playerId);
    if(isRecord(owner)&&Array.isArray(owner.board)){
      const source=owner.board.find(c=>isRecord(c)&&c.instanceId===pending.sourceInstanceId);
      if((value.contentVersion === S15_V136_ROSTER_VERSION || (value.contentVersion === S15_V137_ROSTER_VERSION || (value.contentVersion === S15_V138_ROSTER_VERSION || (value.contentVersion === S15_V139_ROSTER_VERSION || (value.contentVersion === S15_V140_ROSTER_VERSION || (value.contentVersion === S15_V141_ROSTER_VERSION || (value.contentVersion === S15_V142_ROSTER_VERSION || hasV143Rules(value.contentVersion))))))))&&
        (!isRecord(source)||(source.definitionId!==S15_REVERBER_DRAKE_ID&&source.taughtTavernSpellDefinitionId!==pending.resolution.definitionId)))return false;
      if(isRecord(source)&&source.definitionId===S15_REVERBER_DRAKE_ID){
        const candidates=owner.board.filter(c=>isRecord(c)&&typeof c.health==="number"&&c.health>0).map(c=>c.instanceId);
        const options=pending.optionInstanceIds;
        if((value.contentVersion !== S15_V136_ROSTER_VERSION && (value.contentVersion !== S15_V137_ROSTER_VERSION && (value.contentVersion !== S15_V138_ROSTER_VERSION && (value.contentVersion !== S15_V139_ROSTER_VERSION && (value.contentVersion !== S15_V140_ROSTER_VERSION && (value.contentVersion !== S15_V141_ROSTER_VERSION && (value.contentVersion !== S15_V142_ROSTER_VERSION && !hasV143Rules(value.contentVersion))))))))||pending.resolution.definitionId!==S15_ECHOING_ROAR_ID||
          !isRecord(owner.pendingCardPlayed)||owner.pendingCardPlayed.sourceInstanceId!==source.instanceId||
          pending.battlecry!==true||!Number.isSafeInteger(pending.battlecryTriggerCount)||Number(pending.battlecryTriggerCount)<=0||
          pending.repetitions!==Number(pending.battlecryTriggerCount)*(source.golden===true?2:1)||
          pending.attack!==0||pending.health!==0||!Array.isArray(options)||options.length!==candidates.length||
          new Set(options).size!==options.length||options.some(id=>!candidates.includes(id))) return false;
      }
    }
  }
  if(isRecord(pending)&&pending.kind==="target"&&isRecord(pending.resolution)&&pending.resolution.kind==="destroyUndeadAndDiscover"){
    if(!hasV146Rules(value.contentVersion)||!Array.isArray(value.players))return false;
    const owner=value.players.find(p=>isRecord(p)&&p.id===pending.playerId);
    if(!isRecord(owner)||!Array.isArray(owner.board)||!isRecord(owner.pendingCardPlayed))return false;
    const source=owner.board.find(c=>isRecord(c)&&c.instanceId===pending.sourceInstanceId);
    if(!isRecord(source)||source.definitionId!==S15_MAW_CASTER_ID||
      owner.pendingCardPlayed.sourceInstanceId!==source.instanceId||pending.battlecry!==true||pending.battlecryTriggerCount!==1||
      pending.repetitions!==(source.golden===true?2:1)||pending.attack!==0||pending.health!==0)return false;
    const candidates=owner.board.filter(c=>isRecord(c)&&c.instanceId!==source.instanceId&&typeof c.health==="number"&&c.health>0&&
      Array.isArray(c.tribes)&&(c.tribes.includes("all")||c.tribes.includes("undead"))).map(c=>c.instanceId);
    const options=pending.optionInstanceIds;
    if(!Array.isArray(options)||!options.length||options.length!==candidates.length||new Set(options).size!==options.length||
      options.some(id=>!candidates.includes(id)))return false;
  }
  const invalidShopDiscount = (card: unknown, shop: boolean): boolean => isRecord(card) &&
    card.shopPriceReduction !== undefined &&
    (!shop || (value.contentVersion !== S15_V94_ROSTER_VERSION && value.contentVersion !== S15_V95_ROSTER_VERSION && value.contentVersion !== S15_V96_ROSTER_VERSION && value.contentVersion !== S15_V97_ROSTER_VERSION && value.contentVersion !== S15_V98_ROSTER_VERSION && value.contentVersion !== S15_V99_ROSTER_VERSION && (value.contentVersion !== S15_V100_ROSTER_VERSION && (value.contentVersion !== S15_V101_ROSTER_VERSION && (value.contentVersion !== S15_V102_ROSTER_VERSION && (value.contentVersion !== S15_V103_ROSTER_VERSION && (value.contentVersion !== S15_V104_ROSTER_VERSION && (value.contentVersion !== S15_V105_ROSTER_VERSION && (value.contentVersion !== S15_V106_ROSTER_VERSION && (value.contentVersion !== S15_V107_ROSTER_VERSION && (value.contentVersion !== S15_V108_ROSTER_VERSION && (value.contentVersion !== S15_V109_ROSTER_VERSION && (value.contentVersion !== S15_V110_ROSTER_VERSION && (value.contentVersion !== S15_V111_ROSTER_VERSION && (value.contentVersion !== S15_V112_ROSTER_VERSION && (value.contentVersion !== S15_V113_ROSTER_VERSION && (value.contentVersion !== S15_V114_ROSTER_VERSION && (value.contentVersion !== S15_V115_ROSTER_VERSION && (value.contentVersion !== S15_V116_ROSTER_VERSION && (value.contentVersion !== S15_V117_ROSTER_VERSION && (value.contentVersion !== S15_V118_ROSTER_VERSION && (value.contentVersion !== S15_V119_ROSTER_VERSION && (value.contentVersion !== S15_V120_ROSTER_VERSION && (value.contentVersion !== S15_V121_ROSTER_VERSION && (value.contentVersion !== S15_V122_ROSTER_VERSION && (value.contentVersion !== S15_V123_ROSTER_VERSION && (value.contentVersion !== S15_V124_ROSTER_VERSION && (value.contentVersion !== S15_V125_ROSTER_VERSION && (value.contentVersion !== S15_V126_ROSTER_VERSION && (value.contentVersion !== S15_V127_ROSTER_VERSION && (value.contentVersion !== S15_V128_ROSTER_VERSION && (value.contentVersion !== S15_V129_ROSTER_VERSION && (value.contentVersion !== S15_V130_ROSTER_VERSION && (value.contentVersion !== S15_V131_ROSTER_VERSION && (value.contentVersion !== S15_V132_ROSTER_VERSION && (value.contentVersion !== S15_V133_ROSTER_VERSION && (value.contentVersion !== S15_V134_ROSTER_VERSION && (value.contentVersion !== S15_V135_ROSTER_VERSION && (value.contentVersion !== S15_V136_ROSTER_VERSION && (value.contentVersion !== S15_V137_ROSTER_VERSION && (value.contentVersion !== S15_V138_ROSTER_VERSION && (value.contentVersion !== S15_V139_ROSTER_VERSION && (value.contentVersion !== S15_V140_ROSTER_VERSION && (value.contentVersion !== S15_V141_ROSTER_VERSION && (value.contentVersion !== S15_V142_ROSTER_VERSION && !hasV143Rules(value.contentVersion))))))))))))))))))))))))))))))))))))))))))))) ||
      (card.kind !== "minion" && card.kind !== "tavernSpell") ||
      typeof card.shopPriceReduction !== "number" || !Number.isSafeInteger(card.shopPriceReduction) || card.shopPriceReduction < 0);
  const invalidBankerDiscount=(card:unknown,shop:boolean):boolean=>isRecord(card)&&(
    (card.shopGoldPriceReduction!==undefined&&
      (!shop||(value.contentVersion!==S15_V137_ROSTER_VERSION && (value.contentVersion !== S15_V138_ROSTER_VERSION && (value.contentVersion !== S15_V139_ROSTER_VERSION && (value.contentVersion !== S15_V140_ROSTER_VERSION && (value.contentVersion !== S15_V141_ROSTER_VERSION && (value.contentVersion !== S15_V142_ROSTER_VERSION && !hasV143Rules(value.contentVersion)))))))||
        (card.kind!=="minion"&&card.kind!=="tavernSpell")||
        typeof card.shopGoldPriceReduction!=="number"||!Number.isSafeInteger(card.shopGoldPriceReduction)||card.shopGoldPriceReduction<=0))||
    (Array.isArray(card.attachments)&&card.attachments.some(c=>invalidBankerDiscount(c,false))));
  if(Array.isArray(value.players)&&value.players.some(player=>isRecord(player)&&
    (invalidBankerDiscount(player.spellShop,true)||["shop","additionalSpellShop","board","hand","ghostHand"].some(field=>
      Array.isArray(player[field])&&player[field].some(card=>invalidBankerDiscount(card,field==="shop"||field==="additionalSpellShop"))))))return false;
  if(isRecord(value.pendingInteraction)&&Array.isArray(value.pendingInteraction.options)&&
    value.pendingInteraction.options.some(card=>invalidBankerDiscount(card,false)))return false;
  if (Array.isArray(value.players) && value.players.some(player => isRecord(player) &&
    (invalidShopDiscount(player.spellShop,true) || ["shop","additionalSpellShop","board","hand","ghostHand"].some(field =>
      Array.isArray(player[field]) && player[field].some(card=>invalidShopDiscount(card,field==="shop"||field==="additionalSpellShop")))))) return false;
  if (Array.isArray(value.players) && value.players.some(player => isRecord(player) &&
    player.extraBattlecriesThisTurn !== undefined &&
    ((value.contentVersion !== S15_V129_ROSTER_VERSION && (value.contentVersion !== S15_V130_ROSTER_VERSION && (value.contentVersion !== S15_V131_ROSTER_VERSION && (value.contentVersion !== S15_V132_ROSTER_VERSION && (value.contentVersion !== S15_V133_ROSTER_VERSION && (value.contentVersion !== S15_V134_ROSTER_VERSION && (value.contentVersion !== S15_V135_ROSTER_VERSION && (value.contentVersion !== S15_V136_ROSTER_VERSION && (value.contentVersion !== S15_V137_ROSTER_VERSION && (value.contentVersion !== S15_V138_ROSTER_VERSION && (value.contentVersion !== S15_V139_ROSTER_VERSION && (value.contentVersion !== S15_V140_ROSTER_VERSION && (value.contentVersion !== S15_V141_ROSTER_VERSION && (value.contentVersion !== S15_V142_ROSTER_VERSION && !hasV143Rules(value.contentVersion))))))))))))))) || typeof player.extraBattlecriesThisTurn !== "number" ||
      !Number.isSafeInteger(player.extraBattlecriesThisTurn) || player.extraBattlecriesThisTurn <= 0))) return false;
  if (Array.isArray(value.players) && value.players.some(player => isRecord(player) &&
    player.nextBattlecryMinionDiscounts !== undefined &&
    ((value.contentVersion !== S15_V116_ROSTER_VERSION && (value.contentVersion !== S15_V117_ROSTER_VERSION && (value.contentVersion !== S15_V118_ROSTER_VERSION && (value.contentVersion !== S15_V119_ROSTER_VERSION && (value.contentVersion !== S15_V120_ROSTER_VERSION && (value.contentVersion !== S15_V121_ROSTER_VERSION && (value.contentVersion !== S15_V122_ROSTER_VERSION && (value.contentVersion !== S15_V123_ROSTER_VERSION && (value.contentVersion !== S15_V124_ROSTER_VERSION && (value.contentVersion !== S15_V125_ROSTER_VERSION && (value.contentVersion !== S15_V126_ROSTER_VERSION && (value.contentVersion !== S15_V127_ROSTER_VERSION && (value.contentVersion !== S15_V128_ROSTER_VERSION && (value.contentVersion !== S15_V129_ROSTER_VERSION && (value.contentVersion !== S15_V130_ROSTER_VERSION && (value.contentVersion !== S15_V131_ROSTER_VERSION && (value.contentVersion !== S15_V132_ROSTER_VERSION && (value.contentVersion !== S15_V133_ROSTER_VERSION && (value.contentVersion !== S15_V134_ROSTER_VERSION && (value.contentVersion !== S15_V135_ROSTER_VERSION && (value.contentVersion !== S15_V136_ROSTER_VERSION && (value.contentVersion !== S15_V137_ROSTER_VERSION && (value.contentVersion !== S15_V138_ROSTER_VERSION && (value.contentVersion !== S15_V139_ROSTER_VERSION && (value.contentVersion !== S15_V140_ROSTER_VERSION && (value.contentVersion !== S15_V141_ROSTER_VERSION && (value.contentVersion !== S15_V142_ROSTER_VERSION && !hasV143Rules(value.contentVersion)))))))))))))))))))))))))))) || typeof player.nextBattlecryMinionDiscounts !== "number" ||
      !Number.isSafeInteger(player.nextBattlecryMinionDiscounts) || player.nextBattlecryMinionDiscounts <= 0))) return false;
  if (Array.isArray(value.players) && value.players.some(player => isRecord(player) &&
    isRecord(player.systemEventCounters) && player.systemEventCounters[ARTISAN_PENDING_DISCOVERS_COUNTER] !== undefined &&
    ((value.contentVersion !== S15_V120_ROSTER_VERSION && (value.contentVersion !== S15_V121_ROSTER_VERSION && (value.contentVersion !== S15_V122_ROSTER_VERSION && (value.contentVersion !== S15_V123_ROSTER_VERSION && (value.contentVersion !== S15_V124_ROSTER_VERSION && (value.contentVersion !== S15_V125_ROSTER_VERSION && (value.contentVersion !== S15_V126_ROSTER_VERSION && (value.contentVersion !== S15_V127_ROSTER_VERSION && (value.contentVersion !== S15_V128_ROSTER_VERSION && (value.contentVersion !== S15_V129_ROSTER_VERSION && (value.contentVersion !== S15_V130_ROSTER_VERSION && (value.contentVersion !== S15_V131_ROSTER_VERSION && (value.contentVersion !== S15_V132_ROSTER_VERSION && (value.contentVersion !== S15_V133_ROSTER_VERSION && (value.contentVersion !== S15_V134_ROSTER_VERSION && (value.contentVersion !== S15_V135_ROSTER_VERSION && (value.contentVersion !== S15_V136_ROSTER_VERSION && (value.contentVersion !== S15_V137_ROSTER_VERSION && (value.contentVersion !== S15_V138_ROSTER_VERSION && (value.contentVersion !== S15_V139_ROSTER_VERSION && (value.contentVersion !== S15_V140_ROSTER_VERSION && (value.contentVersion !== S15_V141_ROSTER_VERSION && (value.contentVersion !== S15_V142_ROSTER_VERSION && !hasV143Rules(value.contentVersion)))))))))))))))))))))))) || player.isHuman !== true || !isRecord(value.pendingInteraction) ||
      typeof player.systemEventCounters[ARTISAN_PENDING_DISCOVERS_COUNTER] !== "number" ||
      !Number.isSafeInteger(player.systemEventCounters[ARTISAN_PENDING_DISCOVERS_COUNTER]) ||
      player.systemEventCounters[ARTISAN_PENDING_DISCOVERS_COUNTER] <= 0 || player.systemEventCounters[ARTISAN_PENDING_DISCOVERS_COUNTER] > 14))) return false;
  if (isRecord(value.pendingInteraction) && value.pendingInteraction.sourceDefinitionId === S15_OBSESSIVE_ARTISAN_ID &&
    ((value.contentVersion !== S15_V120_ROSTER_VERSION && (value.contentVersion !== S15_V121_ROSTER_VERSION && (value.contentVersion !== S15_V122_ROSTER_VERSION && (value.contentVersion !== S15_V123_ROSTER_VERSION && (value.contentVersion !== S15_V124_ROSTER_VERSION && (value.contentVersion !== S15_V125_ROSTER_VERSION && (value.contentVersion !== S15_V126_ROSTER_VERSION && (value.contentVersion !== S15_V127_ROSTER_VERSION && (value.contentVersion !== S15_V128_ROSTER_VERSION && (value.contentVersion !== S15_V129_ROSTER_VERSION && (value.contentVersion !== S15_V130_ROSTER_VERSION && (value.contentVersion !== S15_V131_ROSTER_VERSION && (value.contentVersion !== S15_V132_ROSTER_VERSION && (value.contentVersion !== S15_V133_ROSTER_VERSION && (value.contentVersion !== S15_V134_ROSTER_VERSION && (value.contentVersion !== S15_V135_ROSTER_VERSION && (value.contentVersion !== S15_V136_ROSTER_VERSION && (value.contentVersion !== S15_V137_ROSTER_VERSION && (value.contentVersion !== S15_V138_ROSTER_VERSION && (value.contentVersion !== S15_V139_ROSTER_VERSION && (value.contentVersion !== S15_V140_ROSTER_VERSION && (value.contentVersion !== S15_V141_ROSTER_VERSION && (value.contentVersion !== S15_V142_ROSTER_VERSION && !hasV143Rules(value.contentVersion)))))))))))))))))))))))) || value.pendingInteraction.kind !== "discover" ||
    !isRecord(value.pendingInteraction.filter) || value.pendingInteraction.filter.exactTier !== 4 ||
    !isRecord(value.pendingInteraction.destination) || value.pendingInteraction.destination.kind !== "hand")) return false;
  if ((value.contentVersion === S15_V121_ROSTER_VERSION || (value.contentVersion === S15_V122_ROSTER_VERSION || (value.contentVersion === S15_V123_ROSTER_VERSION || (value.contentVersion === S15_V124_ROSTER_VERSION || (value.contentVersion === S15_V125_ROSTER_VERSION || (value.contentVersion === S15_V126_ROSTER_VERSION || (value.contentVersion === S15_V127_ROSTER_VERSION || (value.contentVersion === S15_V128_ROSTER_VERSION || (value.contentVersion === S15_V129_ROSTER_VERSION || (value.contentVersion === S15_V130_ROSTER_VERSION || (value.contentVersion === S15_V131_ROSTER_VERSION || (value.contentVersion === S15_V132_ROSTER_VERSION || (value.contentVersion === S15_V133_ROSTER_VERSION || (value.contentVersion === S15_V134_ROSTER_VERSION || (value.contentVersion === S15_V135_ROSTER_VERSION || (value.contentVersion === S15_V136_ROSTER_VERSION || (value.contentVersion === S15_V137_ROSTER_VERSION || (value.contentVersion === S15_V138_ROSTER_VERSION || (value.contentVersion === S15_V139_ROSTER_VERSION || (value.contentVersion === S15_V140_ROSTER_VERSION || (value.contentVersion === S15_V141_ROSTER_VERSION || (value.contentVersion === S15_V142_ROSTER_VERSION || hasV143Rules(value.contentVersion))))))))))))))))))))))) && Array.isArray(value.players) &&
    value.players.some(player => isRecord(player) &&
      ["ballerAttackBonus","ballerHealthBonus"].some(field =>
        typeof player[field] !== "number" || !Number.isSafeInteger(player[field]) || player[field] < 1))) return false;
  // Existing pieces and pending Discover options must belong to this match,
  // even though historical definitions remain available for old saves.
  const invalidCard = (card: unknown): boolean => isRecord(card) && (
    (card.definitionId===S15_SCARLET_SURVIVOR_ID&&isRecord(card.effectCounters)&&
      (![undefined,0,1].includes(card.effectCounters.missionCompleted as number|undefined)||
       ![undefined,0,1].includes(card.effectCounters.conditionalKeywordTriggered as number|undefined)||
       (card.effectCounters.missionCompleted===1)!==(card.effectCounters.conditionalKeywordTriggered===1))) ||

    (card.definitionId===S15_UNBOUND_TEMPEST_ID&&isRecord(card.effectCounters)&&card.effectCounters.cardPlayedProgress!==undefined&&
      (!hasV143Rules(value.contentVersion)||card.kind!=="minion"||typeof card.effectCounters.cardPlayedProgress!=="number"||
      !Number.isSafeInteger(card.effectCounters.cardPlayedProgress)||Number(card.effectCounters.cardPlayedProgress)<0||Number(card.effectCounters.cardPlayedProgress)>=3)) ||

    (isRecord(card.effectCounters)&&card.effectCounters[OSSIFIER_CASTS_COUNTER]!==undefined&&
      ((value.contentVersion!==S15_V139_ROSTER_VERSION && (value.contentVersion !== S15_V140_ROSTER_VERSION && (value.contentVersion !== S15_V141_ROSTER_VERSION && (value.contentVersion !== S15_V142_ROSTER_VERSION && !hasV143Rules(value.contentVersion)))))||card.definitionId!==S15_OSSIFIER_ID||card.kind!=="minion"||
       typeof card.effectCounters[OSSIFIER_CASTS_COUNTER]!=="number"||!Number.isSafeInteger(card.effectCounters[OSSIFIER_CASTS_COUNTER])||
       Number(card.effectCounters[OSSIFIER_CASTS_COUNTER])<0||Number(card.effectCounters[OSSIFIER_CASTS_COUNTER])>3)) ||
    (isRecord(card.effectCounters)&&card.effectCounters[S15_ACTIVATION_USED_ROUND_COUNTER]!==undefined&&
      ((value.contentVersion!==S15_V134_ROSTER_VERSION && (value.contentVersion!==S15_V135_ROSTER_VERSION && (value.contentVersion !== S15_V136_ROSTER_VERSION && (value.contentVersion !== S15_V137_ROSTER_VERSION && (value.contentVersion !== S15_V138_ROSTER_VERSION && (value.contentVersion !== S15_V139_ROSTER_VERSION && (value.contentVersion !== S15_V140_ROSTER_VERSION && (value.contentVersion !== S15_V141_ROSTER_VERSION && (value.contentVersion !== S15_V142_ROSTER_VERSION && !hasV143Rules(value.contentVersion))))))))))||(!(card.definitionId===S15_STONE_AGE_SLAB_ID&&hasV167Rules(value.contentVersion))&&!(card.definitionId===S15_MANGLED_BANDIT_ID&&hasV158Rules(value.contentVersion))&&!(card.definitionId===S15_SQUIRKY_ID&&hasV157Rules(value.contentVersion))&&!(card.definitionId===S15_DECOY_CONJURER_ID&&hasV145Rules(value.contentVersion))&&!(card.definitionId===S15_GRAVEYARD_SKULKER_ID&&(value.contentVersion === S15_V142_ROSTER_VERSION || hasV143Rules(value.contentVersion)))&&!(card.definitionId===S15_SCARETAKER_ID&&(value.contentVersion === S15_V141_ROSTER_VERSION || (value.contentVersion === S15_V142_ROSTER_VERSION || hasV143Rules(value.contentVersion))))&&card.definitionId!==S15_SCALED_SOVEREIGN_ID&&!(card.definitionId===S15_TEMPLE_KEEPER_ID&&(value.contentVersion===S15_V138_ROSTER_VERSION || (value.contentVersion === S15_V139_ROSTER_VERSION || (value.contentVersion === S15_V140_ROSTER_VERSION || (value.contentVersion === S15_V141_ROSTER_VERSION || (value.contentVersion === S15_V142_ROSTER_VERSION || hasV143Rules(value.contentVersion)))))))&&!(card.definitionId===S15_CROOKED_BANKER_ID&&(value.contentVersion===S15_V137_ROSTER_VERSION || (value.contentVersion === S15_V138_ROSTER_VERSION || (value.contentVersion === S15_V139_ROSTER_VERSION || (value.contentVersion === S15_V140_ROSTER_VERSION || (value.contentVersion === S15_V141_ROSTER_VERSION || (value.contentVersion === S15_V142_ROSTER_VERSION || hasV143Rules(value.contentVersion))))))))&&((value.contentVersion!==S15_V135_ROSTER_VERSION && (value.contentVersion !== S15_V136_ROSTER_VERSION && (value.contentVersion !== S15_V137_ROSTER_VERSION && (value.contentVersion !== S15_V138_ROSTER_VERSION && (value.contentVersion !== S15_V139_ROSTER_VERSION && (value.contentVersion !== S15_V140_ROSTER_VERSION && (value.contentVersion !== S15_V141_ROSTER_VERSION && (value.contentVersion !== S15_V142_ROSTER_VERSION && !hasV143Rules(value.contentVersion)))))))))||card.definitionId!==S15_EFFICIENT_ENGINEER_ID))||card.kind!=="minion"||
       typeof card.effectCounters[S15_ACTIVATION_USED_ROUND_COUNTER]!=="number"||
       !Number.isSafeInteger(card.effectCounters[S15_ACTIVATION_USED_ROUND_COUNTER])||
       Number(card.effectCounters[S15_ACTIVATION_USED_ROUND_COUNTER])<1||
       Number(card.effectCounters[S15_ACTIVATION_USED_ROUND_COUNTER])>Number(value.round))) ||
    (isRecord(card.effectCounters) &&
      (card.effectCounters[WINNERS_BREAD_ATTACK_COUNTER]!==undefined||card.effectCounters[WINNERS_BREAD_HEALTH_COUNTER]!==undefined||card.effectCounters[WINNERS_BREAD_ROUND_COUNTER]!==undefined)&&
      (!hasV161Rules(value.contentVersion)||card.kind!=="minion"||
       ![card.effectCounters[WINNERS_BREAD_ATTACK_COUNTER],card.effectCounters[WINNERS_BREAD_HEALTH_COUNTER],card.effectCounters[WINNERS_BREAD_ROUND_COUNTER]].every(v=>typeof v==="number"&&Number.isSafeInteger(v)&&v>0)||
       Number(card.effectCounters[WINNERS_BREAD_ROUND_COUNTER])>Number(value.round))) ||
    (isRecord(card.effectCounters) &&
      (card.effectCounters[RECURRING_GROWTH_ATTACK_COUNTER] !== undefined || card.effectCounters[RECURRING_GROWTH_HEALTH_COUNTER] !== undefined) &&
      ((value.contentVersion !== S15_V133_ROSTER_VERSION && (value.contentVersion !== S15_V134_ROSTER_VERSION && (value.contentVersion !== S15_V135_ROSTER_VERSION && (value.contentVersion !== S15_V136_ROSTER_VERSION && (value.contentVersion !== S15_V137_ROSTER_VERSION && (value.contentVersion !== S15_V138_ROSTER_VERSION && (value.contentVersion !== S15_V139_ROSTER_VERSION && (value.contentVersion !== S15_V140_ROSTER_VERSION && (value.contentVersion !== S15_V141_ROSTER_VERSION && (value.contentVersion !== S15_V142_ROSTER_VERSION && !hasV143Rules(value.contentVersion))))))))))) || card.kind !== "minion" ||
       ![card.effectCounters[RECURRING_GROWTH_ATTACK_COUNTER],card.effectCounters[RECURRING_GROWTH_HEALTH_COUNTER]].every(v=>typeof v==="number"&&Number.isSafeInteger(v)&&v>0) ||
       typeof card.description !== "string" ||
       recurringGrowthDescription(card.description,{attack:Number(card.effectCounters[RECURRING_GROWTH_ATTACK_COUNTER]),health:Number(card.effectCounters[RECURRING_GROWTH_HEALTH_COUNTER])})!==card.description)) ||
    (card.definitionId === S15_AUREATE_LAUREATE_ID &&
      (card.kind !== "minion" || card.golden !== true || card.cardId !== "BG32_236_G" ||
       card.grantsTripleReward !== false || typeof card.poolCopies !== "number" ||
       !Number.isInteger(card.poolCopies) || card.poolCopies < 0 || card.poolCopies > 1)) ||
    (card.definitionId === S15_BIG_BRANN_PLAY_ID &&
      ((value.contentVersion !== S15_V129_ROSTER_VERSION && (value.contentVersion !== S15_V130_ROSTER_VERSION && (value.contentVersion !== S15_V131_ROSTER_VERSION && (value.contentVersion !== S15_V132_ROSTER_VERSION && (value.contentVersion !== S15_V133_ROSTER_VERSION && (value.contentVersion !== S15_V134_ROSTER_VERSION && (value.contentVersion !== S15_V135_ROSTER_VERSION && (value.contentVersion !== S15_V136_ROSTER_VERSION && (value.contentVersion !== S15_V137_ROSTER_VERSION && (value.contentVersion !== S15_V138_ROSTER_VERSION && (value.contentVersion !== S15_V139_ROSTER_VERSION && (value.contentVersion !== S15_V140_ROSTER_VERSION && (value.contentVersion !== S15_V141_ROSTER_VERSION && (value.contentVersion !== S15_V142_ROSTER_VERSION && !hasV143Rules(value.contentVersion))))))))))))))) || card.kind !== "spellcraft" ||
        card.spellFamily !== "generated" || card.cardId !== "BGS_Treasures_030" || card.target !== "none" || card.effectMultiplier !== 1)) ||
    (isRecord(card.effectCounters) && card.effectCounters[GREYMIST_DAMAGE_COUNTER] !== undefined &&
      ((value.contentVersion !== S15_V129_ROSTER_VERSION && (value.contentVersion !== S15_V130_ROSTER_VERSION && (value.contentVersion !== S15_V131_ROSTER_VERSION && (value.contentVersion !== S15_V132_ROSTER_VERSION && (value.contentVersion !== S15_V133_ROSTER_VERSION && (value.contentVersion !== S15_V134_ROSTER_VERSION && (value.contentVersion !== S15_V135_ROSTER_VERSION && (value.contentVersion !== S15_V136_ROSTER_VERSION && (value.contentVersion !== S15_V137_ROSTER_VERSION && (value.contentVersion !== S15_V138_ROSTER_VERSION && (value.contentVersion !== S15_V139_ROSTER_VERSION && (value.contentVersion !== S15_V140_ROSTER_VERSION && (value.contentVersion !== S15_V141_ROSTER_VERSION && (value.contentVersion !== S15_V142_ROSTER_VERSION && !hasV143Rules(value.contentVersion))))))))))))))) || card.definitionId !== S15_GREYMIST_ID ||
        typeof card.effectCounters[GREYMIST_DAMAGE_COUNTER] !== "number" ||
        !Number.isInteger(card.effectCounters[GREYMIST_DAMAGE_COUNTER]) ||
        card.effectCounters[GREYMIST_DAMAGE_COUNTER] < 0 || card.effectCounters[GREYMIST_DAMAGE_COUNTER] > 15 ||
        (card.effectCounters[GREYMIST_DAMAGE_COUNTER] === 15) !== (card.effectCounters.missionCompleted === 1))) ||
    (card.definitionId === S15_GREYMIST_ID && isRecord(card.effectCounters) &&
      card.effectCounters.missionCompleted === 1 && card.effectCounters[GREYMIST_DAMAGE_COUNTER] !== 15) ||
    (card.temporaryResilient !== undefined &&
      ((value.contentVersion !== S15_V117_ROSTER_VERSION && (value.contentVersion !== S15_V118_ROSTER_VERSION && (value.contentVersion !== S15_V119_ROSTER_VERSION && (value.contentVersion !== S15_V120_ROSTER_VERSION && (value.contentVersion !== S15_V121_ROSTER_VERSION && (value.contentVersion !== S15_V122_ROSTER_VERSION && (value.contentVersion !== S15_V123_ROSTER_VERSION && (value.contentVersion !== S15_V124_ROSTER_VERSION && (value.contentVersion !== S15_V125_ROSTER_VERSION && (value.contentVersion !== S15_V126_ROSTER_VERSION && (value.contentVersion !== S15_V127_ROSTER_VERSION && (value.contentVersion !== S15_V128_ROSTER_VERSION && (value.contentVersion !== S15_V129_ROSTER_VERSION && (value.contentVersion !== S15_V130_ROSTER_VERSION && (value.contentVersion !== S15_V131_ROSTER_VERSION && (value.contentVersion !== S15_V132_ROSTER_VERSION && (value.contentVersion !== S15_V133_ROSTER_VERSION && (value.contentVersion !== S15_V134_ROSTER_VERSION && (value.contentVersion !== S15_V135_ROSTER_VERSION && (value.contentVersion !== S15_V136_ROSTER_VERSION && (value.contentVersion !== S15_V137_ROSTER_VERSION && (value.contentVersion !== S15_V138_ROSTER_VERSION && (value.contentVersion !== S15_V139_ROSTER_VERSION && (value.contentVersion !== S15_V140_ROSTER_VERSION && (value.contentVersion !== S15_V141_ROSTER_VERSION && (value.contentVersion !== S15_V142_ROSTER_VERSION && !hasV143Rules(value.contentVersion))))))))))))))))))))))))))) || card.kind !== "minion" ||
        card.temporaryResilient !== true || card.resilient !== true)) ||
    (["temporaryReborn","temporaryWindfury"] as const).some(field =>
      card[field] !== undefined && ((value.contentVersion !== S15_V114_ROSTER_VERSION && (value.contentVersion !== S15_V115_ROSTER_VERSION && (value.contentVersion !== S15_V116_ROSTER_VERSION && (value.contentVersion !== S15_V117_ROSTER_VERSION && (value.contentVersion !== S15_V118_ROSTER_VERSION && (value.contentVersion !== S15_V119_ROSTER_VERSION && (value.contentVersion !== S15_V120_ROSTER_VERSION && (value.contentVersion !== S15_V121_ROSTER_VERSION && (value.contentVersion !== S15_V122_ROSTER_VERSION && (value.contentVersion !== S15_V123_ROSTER_VERSION && (value.contentVersion !== S15_V124_ROSTER_VERSION && (value.contentVersion !== S15_V125_ROSTER_VERSION && (value.contentVersion !== S15_V126_ROSTER_VERSION && (value.contentVersion !== S15_V127_ROSTER_VERSION && (value.contentVersion !== S15_V128_ROSTER_VERSION && (value.contentVersion !== S15_V129_ROSTER_VERSION && (value.contentVersion !== S15_V130_ROSTER_VERSION && (value.contentVersion !== S15_V131_ROSTER_VERSION && (value.contentVersion !== S15_V132_ROSTER_VERSION && (value.contentVersion !== S15_V133_ROSTER_VERSION && (value.contentVersion !== S15_V134_ROSTER_VERSION && (value.contentVersion !== S15_V135_ROSTER_VERSION && (value.contentVersion !== S15_V136_ROSTER_VERSION && (value.contentVersion !== S15_V137_ROSTER_VERSION && (value.contentVersion !== S15_V138_ROSTER_VERSION && (value.contentVersion !== S15_V139_ROSTER_VERSION && (value.contentVersion !== S15_V140_ROSTER_VERSION && (value.contentVersion !== S15_V141_ROSTER_VERSION && (value.contentVersion !== S15_V142_ROSTER_VERSION && !hasV143Rules(value.contentVersion)))))))))))))))))))))))))))))) ||
        card.kind !== "minion" || card[field] !== true ||
        card[field === "temporaryReborn" ? "reborn" : "windfury"] !== true)) ||
    (isRecord(card.effectCounters) && card.effectCounters[PARROT_DAMAGE_COUNTER] !== undefined &&
      ((value.contentVersion !== S15_V128_ROSTER_VERSION && (value.contentVersion !== S15_V129_ROSTER_VERSION && (value.contentVersion !== S15_V130_ROSTER_VERSION && (value.contentVersion !== S15_V131_ROSTER_VERSION && (value.contentVersion !== S15_V132_ROSTER_VERSION && (value.contentVersion !== S15_V133_ROSTER_VERSION && (value.contentVersion !== S15_V134_ROSTER_VERSION && (value.contentVersion !== S15_V135_ROSTER_VERSION && (value.contentVersion !== S15_V136_ROSTER_VERSION && (value.contentVersion !== S15_V137_ROSTER_VERSION && (value.contentVersion !== S15_V138_ROSTER_VERSION && (value.contentVersion !== S15_V139_ROSTER_VERSION && (value.contentVersion !== S15_V140_ROSTER_VERSION && (value.contentVersion !== S15_V141_ROSTER_VERSION && (value.contentVersion !== S15_V142_ROSTER_VERSION && !hasV143Rules(value.contentVersion)))))))))))))))) || card.definitionId !== S15_TREASURE_PARROT_ID ||
        typeof card.effectCounters[PARROT_DAMAGE_COUNTER] !== "number" ||
        !Number.isInteger(card.effectCounters[PARROT_DAMAGE_COUNTER]) ||
        card.effectCounters[PARROT_DAMAGE_COUNTER] < 0 || card.effectCounters[PARROT_DAMAGE_COUNTER] > 30 ||
        (card.effectCounters[PARROT_DAMAGE_COUNTER] === 30) !== (card.effectCounters.missionCompleted === 1))) ||
    (card.definitionId === S15_TREASURE_PARROT_ID && isRecord(card.effectCounters) &&
      card.effectCounters.missionCompleted === 1 && card.effectCounters[PARROT_DAMAGE_COUNTER] !== 30) ||
    (isRecord(card.effectCounters) && card.effectCounters[LOTI_DAMAGE_COUNTER] !== undefined &&
      ((value.contentVersion !== S15_V127_ROSTER_VERSION && (value.contentVersion !== S15_V128_ROSTER_VERSION && (value.contentVersion !== S15_V129_ROSTER_VERSION && (value.contentVersion !== S15_V130_ROSTER_VERSION && (value.contentVersion !== S15_V131_ROSTER_VERSION && (value.contentVersion !== S15_V132_ROSTER_VERSION && (value.contentVersion !== S15_V133_ROSTER_VERSION && (value.contentVersion !== S15_V134_ROSTER_VERSION && (value.contentVersion !== S15_V135_ROSTER_VERSION && (value.contentVersion !== S15_V136_ROSTER_VERSION && (value.contentVersion !== S15_V137_ROSTER_VERSION && (value.contentVersion !== S15_V138_ROSTER_VERSION && (value.contentVersion !== S15_V139_ROSTER_VERSION && (value.contentVersion !== S15_V140_ROSTER_VERSION && (value.contentVersion !== S15_V141_ROSTER_VERSION && (value.contentVersion !== S15_V142_ROSTER_VERSION && !hasV143Rules(value.contentVersion))))))))))))))))) || card.definitionId !== S15_LOTI_ID ||
        typeof card.effectCounters[LOTI_DAMAGE_COUNTER] !== "number" ||
        !Number.isInteger(card.effectCounters[LOTI_DAMAGE_COUNTER]) ||
        card.effectCounters[LOTI_DAMAGE_COUNTER] < 0 || card.effectCounters[LOTI_DAMAGE_COUNTER] > 40 ||
        (card.effectCounters[LOTI_DAMAGE_COUNTER] === 40) !== (card.effectCounters.missionCompleted === 1))) ||
    (card.definitionId === S15_LOTI_ID && isRecord(card.effectCounters) &&
      card.effectCounters.missionCompleted === 1 && card.effectCounters[LOTI_DAMAGE_COUNTER] !== 40) ||
    (isRecord(card.effectCounters) && card.effectCounters[BOT_LAUNCHER_SHIELD_LOSSES_COUNTER] !== undefined &&
      ((value.contentVersion !== S15_V125_ROSTER_VERSION && (value.contentVersion !== S15_V126_ROSTER_VERSION && (value.contentVersion !== S15_V127_ROSTER_VERSION && (value.contentVersion !== S15_V128_ROSTER_VERSION && (value.contentVersion !== S15_V129_ROSTER_VERSION && (value.contentVersion !== S15_V130_ROSTER_VERSION && (value.contentVersion !== S15_V131_ROSTER_VERSION && (value.contentVersion !== S15_V132_ROSTER_VERSION && (value.contentVersion !== S15_V133_ROSTER_VERSION && (value.contentVersion !== S15_V134_ROSTER_VERSION && (value.contentVersion !== S15_V135_ROSTER_VERSION && (value.contentVersion !== S15_V136_ROSTER_VERSION && (value.contentVersion !== S15_V137_ROSTER_VERSION && (value.contentVersion !== S15_V138_ROSTER_VERSION && (value.contentVersion !== S15_V139_ROSTER_VERSION && (value.contentVersion !== S15_V140_ROSTER_VERSION && (value.contentVersion !== S15_V141_ROSTER_VERSION && (value.contentVersion !== S15_V142_ROSTER_VERSION && !hasV143Rules(value.contentVersion))))))))))))))))))) || card.definitionId !== S15_BOT_LAUNCHER_ID ||
        typeof card.effectCounters[BOT_LAUNCHER_SHIELD_LOSSES_COUNTER] !== "number" ||
        !Number.isInteger(card.effectCounters[BOT_LAUNCHER_SHIELD_LOSSES_COUNTER]) ||
        card.effectCounters[BOT_LAUNCHER_SHIELD_LOSSES_COUNTER] < 0 || card.effectCounters[BOT_LAUNCHER_SHIELD_LOSSES_COUNTER] > 5 ||
        (card.effectCounters[BOT_LAUNCHER_SHIELD_LOSSES_COUNTER] === 5) !== (card.effectCounters.missionCompleted === 1))) ||
    (card.definitionId === S15_BOT_LAUNCHER_ID && isRecord(card.effectCounters) &&
      card.effectCounters.missionCompleted === 1 && card.effectCounters[BOT_LAUNCHER_SHIELD_LOSSES_COUNTER] !== 5) ||
    (isRecord(card.effectCounters) && card.effectCounters[THORN_WITCH_SPELLS_COUNTER] !== undefined &&
      ((value.contentVersion !== S15_V124_ROSTER_VERSION && (value.contentVersion !== S15_V125_ROSTER_VERSION && (value.contentVersion !== S15_V126_ROSTER_VERSION && (value.contentVersion !== S15_V127_ROSTER_VERSION && (value.contentVersion !== S15_V128_ROSTER_VERSION && (value.contentVersion !== S15_V129_ROSTER_VERSION && (value.contentVersion !== S15_V130_ROSTER_VERSION && (value.contentVersion !== S15_V131_ROSTER_VERSION && (value.contentVersion !== S15_V132_ROSTER_VERSION && (value.contentVersion !== S15_V133_ROSTER_VERSION && (value.contentVersion !== S15_V134_ROSTER_VERSION && (value.contentVersion !== S15_V135_ROSTER_VERSION && (value.contentVersion !== S15_V136_ROSTER_VERSION && (value.contentVersion !== S15_V137_ROSTER_VERSION && (value.contentVersion !== S15_V138_ROSTER_VERSION && (value.contentVersion !== S15_V139_ROSTER_VERSION && (value.contentVersion !== S15_V140_ROSTER_VERSION && (value.contentVersion !== S15_V141_ROSTER_VERSION && (value.contentVersion !== S15_V142_ROSTER_VERSION && !hasV143Rules(value.contentVersion)))))))))))))))))))) || card.definitionId !== S15_THORN_WITCH_ID ||
        typeof card.effectCounters[THORN_WITCH_SPELLS_COUNTER] !== "number" ||
        !Number.isInteger(card.effectCounters[THORN_WITCH_SPELLS_COUNTER]) ||
        card.effectCounters[THORN_WITCH_SPELLS_COUNTER] < 0 || card.effectCounters[THORN_WITCH_SPELLS_COUNTER] > 8 ||
        (card.effectCounters[THORN_WITCH_SPELLS_COUNTER] === 8) !== (card.effectCounters.missionCompleted === 1))) ||
    (card.definitionId === S15_THORN_WITCH_ID && isRecord(card.effectCounters) &&
      card.effectCounters.missionCompleted === 1 && card.effectCounters[THORN_WITCH_SPELLS_COUNTER] !== 8) ||
    (isRecord(card.effectCounters) && card.effectCounters[IMPERIAL_ATTACKS_COUNTER] !== undefined &&
      ((value.contentVersion !== S15_V123_ROSTER_VERSION && (value.contentVersion !== S15_V124_ROSTER_VERSION && (value.contentVersion !== S15_V125_ROSTER_VERSION && (value.contentVersion !== S15_V126_ROSTER_VERSION && (value.contentVersion !== S15_V127_ROSTER_VERSION && (value.contentVersion !== S15_V128_ROSTER_VERSION && (value.contentVersion !== S15_V129_ROSTER_VERSION && (value.contentVersion !== S15_V130_ROSTER_VERSION && (value.contentVersion !== S15_V131_ROSTER_VERSION && (value.contentVersion !== S15_V132_ROSTER_VERSION && (value.contentVersion !== S15_V133_ROSTER_VERSION && (value.contentVersion !== S15_V134_ROSTER_VERSION && (value.contentVersion !== S15_V135_ROSTER_VERSION && (value.contentVersion !== S15_V136_ROSTER_VERSION && (value.contentVersion !== S15_V137_ROSTER_VERSION && (value.contentVersion !== S15_V138_ROSTER_VERSION && (value.contentVersion !== S15_V139_ROSTER_VERSION && (value.contentVersion !== S15_V140_ROSTER_VERSION && (value.contentVersion !== S15_V141_ROSTER_VERSION && (value.contentVersion !== S15_V142_ROSTER_VERSION && !hasV143Rules(value.contentVersion))))))))))))))))))))) || card.definitionId !== S15_IMPERIAL_ID ||
        typeof card.effectCounters[IMPERIAL_ATTACKS_COUNTER] !== "number" ||
        !Number.isInteger(card.effectCounters[IMPERIAL_ATTACKS_COUNTER]) ||
        card.effectCounters[IMPERIAL_ATTACKS_COUNTER] < 0 || card.effectCounters[IMPERIAL_ATTACKS_COUNTER] > 5 ||
        (card.effectCounters[IMPERIAL_ATTACKS_COUNTER] === 5) !== (card.effectCounters.missionCompleted === 1))) ||
    (card.definitionId === S15_IMPERIAL_ID && isRecord(card.effectCounters) &&
      card.effectCounters.missionCompleted === 1 && card.effectCounters[IMPERIAL_ATTACKS_COUNTER] !== 5) ||
    (isRecord(card.effectCounters) && card.effectCounters[CRAWLER_DEATHS_COUNTER] !== undefined &&
      ((value.contentVersion !== S15_V122_ROSTER_VERSION && (value.contentVersion !== S15_V123_ROSTER_VERSION && (value.contentVersion !== S15_V124_ROSTER_VERSION && (value.contentVersion !== S15_V125_ROSTER_VERSION && (value.contentVersion !== S15_V126_ROSTER_VERSION && (value.contentVersion !== S15_V127_ROSTER_VERSION && (value.contentVersion !== S15_V128_ROSTER_VERSION && (value.contentVersion !== S15_V129_ROSTER_VERSION && (value.contentVersion !== S15_V130_ROSTER_VERSION && (value.contentVersion !== S15_V131_ROSTER_VERSION && (value.contentVersion !== S15_V132_ROSTER_VERSION && (value.contentVersion !== S15_V133_ROSTER_VERSION && (value.contentVersion !== S15_V134_ROSTER_VERSION && (value.contentVersion !== S15_V135_ROSTER_VERSION && (value.contentVersion !== S15_V136_ROSTER_VERSION && (value.contentVersion !== S15_V137_ROSTER_VERSION && (value.contentVersion !== S15_V138_ROSTER_VERSION && (value.contentVersion !== S15_V139_ROSTER_VERSION && (value.contentVersion !== S15_V140_ROSTER_VERSION && (value.contentVersion !== S15_V141_ROSTER_VERSION && (value.contentVersion !== S15_V142_ROSTER_VERSION && !hasV143Rules(value.contentVersion)))))))))))))))))))))) || card.definitionId !== S15_CRYPT_CRAWLER_ID ||
        typeof card.effectCounters[CRAWLER_DEATHS_COUNTER] !== "number" ||
        !Number.isInteger(card.effectCounters[CRAWLER_DEATHS_COUNTER]) ||
        card.effectCounters[CRAWLER_DEATHS_COUNTER] < 0 || card.effectCounters[CRAWLER_DEATHS_COUNTER] > 15 ||
        (card.effectCounters[CRAWLER_DEATHS_COUNTER] === 15) !== (card.effectCounters.missionCompleted === 1))) ||
    (card.definitionId === S15_CRYPT_CRAWLER_ID && isRecord(card.effectCounters) &&
      card.effectCounters.missionCompleted === 1 && card.effectCounters[CRAWLER_DEATHS_COUNTER] !== 15) ||
    (isRecord(card.effectCounters) && card.effectCounters[ARTISAN_PURCHASES_COUNTER] !== undefined &&
      ((value.contentVersion !== S15_V120_ROSTER_VERSION && (value.contentVersion !== S15_V121_ROSTER_VERSION && (value.contentVersion !== S15_V122_ROSTER_VERSION && (value.contentVersion !== S15_V123_ROSTER_VERSION && (value.contentVersion !== S15_V124_ROSTER_VERSION && (value.contentVersion !== S15_V125_ROSTER_VERSION && (value.contentVersion !== S15_V126_ROSTER_VERSION && (value.contentVersion !== S15_V127_ROSTER_VERSION && (value.contentVersion !== S15_V128_ROSTER_VERSION && (value.contentVersion !== S15_V129_ROSTER_VERSION && (value.contentVersion !== S15_V130_ROSTER_VERSION && (value.contentVersion !== S15_V131_ROSTER_VERSION && (value.contentVersion !== S15_V132_ROSTER_VERSION && (value.contentVersion !== S15_V133_ROSTER_VERSION && (value.contentVersion !== S15_V134_ROSTER_VERSION && (value.contentVersion !== S15_V135_ROSTER_VERSION && (value.contentVersion !== S15_V136_ROSTER_VERSION && (value.contentVersion !== S15_V137_ROSTER_VERSION && (value.contentVersion !== S15_V138_ROSTER_VERSION && (value.contentVersion !== S15_V139_ROSTER_VERSION && (value.contentVersion !== S15_V140_ROSTER_VERSION && (value.contentVersion !== S15_V141_ROSTER_VERSION && (value.contentVersion !== S15_V142_ROSTER_VERSION && !hasV143Rules(value.contentVersion)))))))))))))))))))))))) || card.definitionId !== S15_OBSESSIVE_ARTISAN_ID ||
        typeof card.effectCounters[ARTISAN_PURCHASES_COUNTER] !== "number" ||
        !Number.isInteger(card.effectCounters[ARTISAN_PURCHASES_COUNTER]) ||
        card.effectCounters[ARTISAN_PURCHASES_COUNTER] < 0 || card.effectCounters[ARTISAN_PURCHASES_COUNTER] > 5 ||
        (card.effectCounters[ARTISAN_PURCHASES_COUNTER] === 5) !== (card.effectCounters.missionCompleted === 1))) ||
    (card.definitionId === S15_OBSESSIVE_ARTISAN_ID && isRecord(card.effectCounters) &&
      card.effectCounters.missionCompleted === 1 && card.effectCounters[ARTISAN_PURCHASES_COUNTER] !== 5) ||
    (isRecord(card.effectCounters)&&card.effectCounters[COOKFIRE_KEYWORD_GAINS_COUNTER]!==undefined&&
      (!hasV164Rules(value.contentVersion)||card.kind!=="minion"||card.definitionId!==S15_CRAFTY_COOKFIRE_ID||
       typeof card.effectCounters[COOKFIRE_KEYWORD_GAINS_COUNTER]!=="number"||
       !Number.isSafeInteger(card.effectCounters[COOKFIRE_KEYWORD_GAINS_COUNTER])||
       Number(card.effectCounters[COOKFIRE_KEYWORD_GAINS_COUNTER])<0||
       Number(card.effectCounters[COOKFIRE_KEYWORD_GAINS_COUNTER])>8||
       (card.effectCounters[COOKFIRE_KEYWORD_GAINS_COUNTER]===8)!==(card.effectCounters.missionCompleted===1)))||
    (card.definitionId===S15_CRAFTY_COOKFIRE_ID&&isRecord(card.effectCounters)&&
       card.effectCounters.missionCompleted===1&&card.effectCounters[COOKFIRE_KEYWORD_GAINS_COUNTER]!==8)||
    (isRecord(card.effectCounters) && card.effectCounters.missionCompleted !== undefined &&
      (!((card.definitionId===S15_SCARLET_SURVIVOR_ID&&hasV177Rules(value.contentVersion)) || (card.definitionId===S15_CRAFTY_COOKFIRE_ID&&hasV164Rules(value.contentVersion)) || (card.definitionId === S15_PATRON_GATHERER_ID && hasV152Rules(value.contentVersion)) || (card.definitionId === S15_GREYMIST_ID && (value.contentVersion === S15_V129_ROSTER_VERSION || (value.contentVersion === S15_V130_ROSTER_VERSION || (value.contentVersion === S15_V131_ROSTER_VERSION || (value.contentVersion === S15_V132_ROSTER_VERSION || (value.contentVersion === S15_V133_ROSTER_VERSION || (value.contentVersion === S15_V134_ROSTER_VERSION || (value.contentVersion === S15_V135_ROSTER_VERSION || (value.contentVersion === S15_V136_ROSTER_VERSION || (value.contentVersion === S15_V137_ROSTER_VERSION || (value.contentVersion === S15_V138_ROSTER_VERSION || (value.contentVersion === S15_V139_ROSTER_VERSION || (value.contentVersion === S15_V140_ROSTER_VERSION || (value.contentVersion === S15_V141_ROSTER_VERSION || (value.contentVersion === S15_V142_ROSTER_VERSION || hasV143Rules(value.contentVersion)))))))))))))))) || (card.definitionId === S15_TREASURE_PARROT_ID && (value.contentVersion === S15_V128_ROSTER_VERSION || (value.contentVersion === S15_V129_ROSTER_VERSION || (value.contentVersion === S15_V130_ROSTER_VERSION || (value.contentVersion === S15_V131_ROSTER_VERSION || (value.contentVersion === S15_V132_ROSTER_VERSION || (value.contentVersion === S15_V133_ROSTER_VERSION || (value.contentVersion === S15_V134_ROSTER_VERSION || (value.contentVersion === S15_V135_ROSTER_VERSION || (value.contentVersion === S15_V136_ROSTER_VERSION || (value.contentVersion === S15_V137_ROSTER_VERSION || (value.contentVersion === S15_V138_ROSTER_VERSION || (value.contentVersion === S15_V139_ROSTER_VERSION || (value.contentVersion === S15_V140_ROSTER_VERSION || (value.contentVersion === S15_V141_ROSTER_VERSION || (value.contentVersion === S15_V142_ROSTER_VERSION || hasV143Rules(value.contentVersion))))))))))))))))) || (card.definitionId === S15_LOTI_ID && (value.contentVersion === S15_V127_ROSTER_VERSION || (value.contentVersion === S15_V128_ROSTER_VERSION || (value.contentVersion === S15_V129_ROSTER_VERSION || (value.contentVersion === S15_V130_ROSTER_VERSION || (value.contentVersion === S15_V131_ROSTER_VERSION || (value.contentVersion === S15_V132_ROSTER_VERSION || (value.contentVersion === S15_V133_ROSTER_VERSION || (value.contentVersion === S15_V134_ROSTER_VERSION || (value.contentVersion === S15_V135_ROSTER_VERSION || (value.contentVersion === S15_V136_ROSTER_VERSION || (value.contentVersion === S15_V137_ROSTER_VERSION || (value.contentVersion === S15_V138_ROSTER_VERSION || (value.contentVersion === S15_V139_ROSTER_VERSION || (value.contentVersion === S15_V140_ROSTER_VERSION || (value.contentVersion === S15_V141_ROSTER_VERSION || (value.contentVersion === S15_V142_ROSTER_VERSION || hasV143Rules(value.contentVersion)))))))))))))))))) || (card.definitionId === S15_BOT_LAUNCHER_ID && (value.contentVersion === S15_V125_ROSTER_VERSION || (value.contentVersion === S15_V126_ROSTER_VERSION || (value.contentVersion === S15_V127_ROSTER_VERSION || (value.contentVersion === S15_V128_ROSTER_VERSION || (value.contentVersion === S15_V129_ROSTER_VERSION || (value.contentVersion === S15_V130_ROSTER_VERSION || (value.contentVersion === S15_V131_ROSTER_VERSION || (value.contentVersion === S15_V132_ROSTER_VERSION || (value.contentVersion === S15_V133_ROSTER_VERSION || (value.contentVersion === S15_V134_ROSTER_VERSION || (value.contentVersion === S15_V135_ROSTER_VERSION || (value.contentVersion === S15_V136_ROSTER_VERSION || (value.contentVersion === S15_V137_ROSTER_VERSION || (value.contentVersion === S15_V138_ROSTER_VERSION || (value.contentVersion === S15_V139_ROSTER_VERSION || (value.contentVersion === S15_V140_ROSTER_VERSION || (value.contentVersion === S15_V141_ROSTER_VERSION || (value.contentVersion === S15_V142_ROSTER_VERSION || hasV143Rules(value.contentVersion)))))))))))))))))))) || (card.definitionId === S15_THORN_WITCH_ID && (value.contentVersion === S15_V124_ROSTER_VERSION || (value.contentVersion === S15_V125_ROSTER_VERSION || (value.contentVersion === S15_V126_ROSTER_VERSION || (value.contentVersion === S15_V127_ROSTER_VERSION || (value.contentVersion === S15_V128_ROSTER_VERSION || (value.contentVersion === S15_V129_ROSTER_VERSION || (value.contentVersion === S15_V130_ROSTER_VERSION || (value.contentVersion === S15_V131_ROSTER_VERSION || (value.contentVersion === S15_V132_ROSTER_VERSION || (value.contentVersion === S15_V133_ROSTER_VERSION || (value.contentVersion === S15_V134_ROSTER_VERSION || (value.contentVersion === S15_V135_ROSTER_VERSION || (value.contentVersion === S15_V136_ROSTER_VERSION || (value.contentVersion === S15_V137_ROSTER_VERSION || (value.contentVersion === S15_V138_ROSTER_VERSION || (value.contentVersion === S15_V139_ROSTER_VERSION || (value.contentVersion === S15_V140_ROSTER_VERSION || (value.contentVersion === S15_V141_ROSTER_VERSION || (value.contentVersion === S15_V142_ROSTER_VERSION || hasV143Rules(value.contentVersion))))))))))))))))))))) || (card.definitionId === S15_IMPERIAL_ID && (value.contentVersion === S15_V123_ROSTER_VERSION || (value.contentVersion === S15_V124_ROSTER_VERSION || (value.contentVersion === S15_V125_ROSTER_VERSION || (value.contentVersion === S15_V126_ROSTER_VERSION || (value.contentVersion === S15_V127_ROSTER_VERSION || (value.contentVersion === S15_V128_ROSTER_VERSION || (value.contentVersion === S15_V129_ROSTER_VERSION || (value.contentVersion === S15_V130_ROSTER_VERSION || (value.contentVersion === S15_V131_ROSTER_VERSION || (value.contentVersion === S15_V132_ROSTER_VERSION || (value.contentVersion === S15_V133_ROSTER_VERSION || (value.contentVersion === S15_V134_ROSTER_VERSION || (value.contentVersion === S15_V135_ROSTER_VERSION || (value.contentVersion === S15_V136_ROSTER_VERSION || (value.contentVersion === S15_V137_ROSTER_VERSION || (value.contentVersion === S15_V138_ROSTER_VERSION || (value.contentVersion === S15_V139_ROSTER_VERSION || (value.contentVersion === S15_V140_ROSTER_VERSION || (value.contentVersion === S15_V141_ROSTER_VERSION || (value.contentVersion === S15_V142_ROSTER_VERSION || hasV143Rules(value.contentVersion)))))))))))))))))))))) || (card.definitionId === S15_CRYPT_CRAWLER_ID && (value.contentVersion === S15_V122_ROSTER_VERSION || (value.contentVersion === S15_V123_ROSTER_VERSION || (value.contentVersion === S15_V124_ROSTER_VERSION || (value.contentVersion === S15_V125_ROSTER_VERSION || (value.contentVersion === S15_V126_ROSTER_VERSION || (value.contentVersion === S15_V127_ROSTER_VERSION || (value.contentVersion === S15_V128_ROSTER_VERSION || (value.contentVersion === S15_V129_ROSTER_VERSION || (value.contentVersion === S15_V130_ROSTER_VERSION || (value.contentVersion === S15_V131_ROSTER_VERSION || (value.contentVersion === S15_V132_ROSTER_VERSION || (value.contentVersion === S15_V133_ROSTER_VERSION || (value.contentVersion === S15_V134_ROSTER_VERSION || (value.contentVersion === S15_V135_ROSTER_VERSION || (value.contentVersion === S15_V136_ROSTER_VERSION || (value.contentVersion === S15_V137_ROSTER_VERSION || (value.contentVersion === S15_V138_ROSTER_VERSION || (value.contentVersion === S15_V139_ROSTER_VERSION || (value.contentVersion === S15_V140_ROSTER_VERSION || (value.contentVersion === S15_V141_ROSTER_VERSION || (value.contentVersion === S15_V142_ROSTER_VERSION || hasV143Rules(value.contentVersion))))))))))))))))))))))) || (card.definitionId === S15_OBSESSIVE_ARTISAN_ID && (value.contentVersion === S15_V120_ROSTER_VERSION || (value.contentVersion === S15_V121_ROSTER_VERSION || (value.contentVersion === S15_V122_ROSTER_VERSION || (value.contentVersion === S15_V123_ROSTER_VERSION || (value.contentVersion === S15_V124_ROSTER_VERSION || (value.contentVersion === S15_V125_ROSTER_VERSION || (value.contentVersion === S15_V126_ROSTER_VERSION || (value.contentVersion === S15_V127_ROSTER_VERSION || (value.contentVersion === S15_V128_ROSTER_VERSION || (value.contentVersion === S15_V129_ROSTER_VERSION || (value.contentVersion === S15_V130_ROSTER_VERSION || (value.contentVersion === S15_V131_ROSTER_VERSION || (value.contentVersion === S15_V132_ROSTER_VERSION || (value.contentVersion === S15_V133_ROSTER_VERSION || (value.contentVersion === S15_V134_ROSTER_VERSION || (value.contentVersion === S15_V135_ROSTER_VERSION || (value.contentVersion === S15_V136_ROSTER_VERSION || (value.contentVersion === S15_V137_ROSTER_VERSION || (value.contentVersion === S15_V138_ROSTER_VERSION || (value.contentVersion === S15_V139_ROSTER_VERSION || (value.contentVersion === S15_V140_ROSTER_VERSION || (value.contentVersion === S15_V141_ROSTER_VERSION || (value.contentVersion === S15_V142_ROSTER_VERSION || hasV143Rules(value.contentVersion))))))))))))))))))))))))) || (card.definitionId === S15_AMBITIOUS_CANNONEER_ID && (value.contentVersion === S15_V110_ROSTER_VERSION || value.contentVersion === S15_V111_ROSTER_VERSION || (value.contentVersion === S15_V112_ROSTER_VERSION || (value.contentVersion === S15_V113_ROSTER_VERSION || (value.contentVersion === S15_V114_ROSTER_VERSION || (value.contentVersion === S15_V115_ROSTER_VERSION || (value.contentVersion === S15_V116_ROSTER_VERSION || (value.contentVersion === S15_V117_ROSTER_VERSION || (value.contentVersion === S15_V118_ROSTER_VERSION || (value.contentVersion === S15_V119_ROSTER_VERSION || (value.contentVersion === S15_V120_ROSTER_VERSION || (value.contentVersion === S15_V121_ROSTER_VERSION || (value.contentVersion === S15_V122_ROSTER_VERSION || (value.contentVersion === S15_V123_ROSTER_VERSION || (value.contentVersion === S15_V124_ROSTER_VERSION || (value.contentVersion === S15_V125_ROSTER_VERSION || (value.contentVersion === S15_V126_ROSTER_VERSION || (value.contentVersion === S15_V127_ROSTER_VERSION || (value.contentVersion === S15_V128_ROSTER_VERSION || (value.contentVersion === S15_V129_ROSTER_VERSION || (value.contentVersion === S15_V130_ROSTER_VERSION || (value.contentVersion === S15_V131_ROSTER_VERSION || (value.contentVersion === S15_V132_ROSTER_VERSION || (value.contentVersion === S15_V133_ROSTER_VERSION || (value.contentVersion === S15_V134_ROSTER_VERSION || (value.contentVersion === S15_V135_ROSTER_VERSION || (value.contentVersion === S15_V136_ROSTER_VERSION || (value.contentVersion === S15_V137_ROSTER_VERSION || (value.contentVersion === S15_V138_ROSTER_VERSION || (value.contentVersion === S15_V139_ROSTER_VERSION || (value.contentVersion === S15_V140_ROSTER_VERSION || (value.contentVersion === S15_V141_ROSTER_VERSION || (value.contentVersion === S15_V142_ROSTER_VERSION || hasV143Rules(value.contentVersion)))))))))))))))))))))))))))))))))) ||
        (card.definitionId === S15_FREE_TRAVEL_WINNER_ID && (value.contentVersion === S15_V112_ROSTER_VERSION || (value.contentVersion === S15_V113_ROSTER_VERSION || (value.contentVersion === S15_V114_ROSTER_VERSION || (value.contentVersion === S15_V115_ROSTER_VERSION || (value.contentVersion === S15_V116_ROSTER_VERSION || (value.contentVersion === S15_V117_ROSTER_VERSION || (value.contentVersion === S15_V118_ROSTER_VERSION || (value.contentVersion === S15_V119_ROSTER_VERSION || (value.contentVersion === S15_V120_ROSTER_VERSION || (value.contentVersion === S15_V121_ROSTER_VERSION || (value.contentVersion === S15_V122_ROSTER_VERSION || (value.contentVersion === S15_V123_ROSTER_VERSION || (value.contentVersion === S15_V124_ROSTER_VERSION || (value.contentVersion === S15_V125_ROSTER_VERSION || (value.contentVersion === S15_V126_ROSTER_VERSION || (value.contentVersion === S15_V127_ROSTER_VERSION || (value.contentVersion === S15_V128_ROSTER_VERSION || (value.contentVersion === S15_V129_ROSTER_VERSION || (value.contentVersion === S15_V130_ROSTER_VERSION || (value.contentVersion === S15_V131_ROSTER_VERSION || (value.contentVersion === S15_V132_ROSTER_VERSION || (value.contentVersion === S15_V133_ROSTER_VERSION || (value.contentVersion === S15_V134_ROSTER_VERSION || (value.contentVersion === S15_V135_ROSTER_VERSION || (value.contentVersion === S15_V136_ROSTER_VERSION || (value.contentVersion === S15_V137_ROSTER_VERSION || (value.contentVersion === S15_V138_ROSTER_VERSION || (value.contentVersion === S15_V139_ROSTER_VERSION || (value.contentVersion === S15_V140_ROSTER_VERSION || (value.contentVersion === S15_V141_ROSTER_VERSION || (value.contentVersion === S15_V142_ROSTER_VERSION || hasV143Rules(value.contentVersion)))))))))))))))))))))))))))))))))) ||
       (card.effectCounters.missionCompleted !== 0 && card.effectCounters.missionCompleted !== 1))) ||
    (typeof card.definitionId === "string" && (excluded.has(card.definitionId)||card.definitionId===S15_UNHOLY_RITUAL_DEATHRATTLE_ID)) ||
    (value.contentVersion!==S15_V95_ROSTER_VERSION && value.contentVersion!==S15_V96_ROSTER_VERSION && value.contentVersion!==S15_V97_ROSTER_VERSION && value.contentVersion!==S15_V98_ROSTER_VERSION && value.contentVersion!==S15_V99_ROSTER_VERSION && (value.contentVersion!==S15_V100_ROSTER_VERSION && (value.contentVersion!==S15_V101_ROSTER_VERSION && (value.contentVersion !== S15_V102_ROSTER_VERSION && (value.contentVersion !== S15_V103_ROSTER_VERSION && (value.contentVersion !== S15_V104_ROSTER_VERSION && (value.contentVersion !== S15_V105_ROSTER_VERSION && (value.contentVersion !== S15_V106_ROSTER_VERSION && (value.contentVersion !== S15_V107_ROSTER_VERSION && (value.contentVersion !== S15_V108_ROSTER_VERSION && (value.contentVersion !== S15_V109_ROSTER_VERSION && (value.contentVersion !== S15_V110_ROSTER_VERSION && (value.contentVersion !== S15_V111_ROSTER_VERSION && (value.contentVersion !== S15_V112_ROSTER_VERSION && (value.contentVersion !== S15_V113_ROSTER_VERSION && (value.contentVersion !== S15_V114_ROSTER_VERSION && (value.contentVersion !== S15_V115_ROSTER_VERSION && (value.contentVersion !== S15_V116_ROSTER_VERSION && (value.contentVersion !== S15_V117_ROSTER_VERSION && (value.contentVersion !== S15_V118_ROSTER_VERSION && (value.contentVersion !== S15_V119_ROSTER_VERSION && (value.contentVersion !== S15_V120_ROSTER_VERSION && (value.contentVersion !== S15_V121_ROSTER_VERSION && (value.contentVersion !== S15_V122_ROSTER_VERSION && (value.contentVersion !== S15_V123_ROSTER_VERSION && (value.contentVersion !== S15_V124_ROSTER_VERSION && (value.contentVersion !== S15_V125_ROSTER_VERSION && (value.contentVersion !== S15_V126_ROSTER_VERSION && (value.contentVersion !== S15_V127_ROSTER_VERSION && (value.contentVersion !== S15_V128_ROSTER_VERSION && (value.contentVersion !== S15_V129_ROSTER_VERSION && (value.contentVersion !== S15_V130_ROSTER_VERSION && (value.contentVersion !== S15_V131_ROSTER_VERSION && (value.contentVersion !== S15_V132_ROSTER_VERSION && (value.contentVersion !== S15_V133_ROSTER_VERSION && (value.contentVersion !== S15_V134_ROSTER_VERSION && (value.contentVersion !== S15_V135_ROSTER_VERSION && (value.contentVersion !== S15_V136_ROSTER_VERSION && (value.contentVersion !== S15_V137_ROSTER_VERSION && (value.contentVersion !== S15_V138_ROSTER_VERSION && (value.contentVersion !== S15_V139_ROSTER_VERSION && (value.contentVersion !== S15_V140_ROSTER_VERSION && (value.contentVersion !== S15_V141_ROSTER_VERSION && (value.contentVersion !== S15_V142_ROSTER_VERSION && !hasV143Rules(value.contentVersion)))))))))))))))))))))))))))))))))))))))))))) && Array.isArray(card.learnedDeathrattles) &&
      card.learnedDeathrattles.some(r=>isRecord(r)&&r.definitionId===S15_UNHOLY_RITUAL_DEATHRATTLE_ID)) ||
    (!rotation && card.resilient === true) ||
    (Array.isArray(card.attachments) && card.attachments.some(invalidCard)));
  if (Array.isArray(value.players) && value.players.some((player) => isRecord(player) &&
    (invalidCard(player.spellShop)||["board", "hand", "shop", "ghostHand","additionalSpellShop"].some((field) =>
      Array.isArray(player[field]) && player[field].some(invalidCard))))) return false;
  if (isRecord(value.pendingInteraction) && Array.isArray(value.pendingInteraction.options) &&
      value.pendingInteraction.options.some(invalidCard)) return false;
  if (value.season === undefined) {
    return !isRecord(pool) ||
      FROSTLAMP_MINION_DEFINITIONS.every(({ id }) => !Object.hasOwn(pool, id));
  }
  if (!isFrostlampSeason(value.season) || !isRecord(pool)) return false;
  const expanded = value.season === FROSTLAMP_SEASON_ID;
  if (!expanded && FROSTLAMP_EXPANSION_MINION_DEFINITIONS.some(({ id }) => Object.hasOwn(pool, id))) {
    return false;
  }
  const definitions = expanded ? (newAccountant?FROSTLAMP_V176_MINION_DEFINITIONS:newNeutralPrints?FROSTLAMP_V174_MINION_DEFINITIONS:FROSTLAMP_MINION_DEFINITIONS) : FROSTLAMP_V1_MINION_DEFINITIONS;
  return definitions.every(({ id }) => {
    const copies = pool[id];
    return typeof copies === "number" && Number.isSafeInteger(copies) && copies >= 0;
  });
}

export function normalizePersistedGameState(value: unknown): unknown {
  if (
    isRecord(value) &&
    value.version === 11 &&
    isPlayableRosterVersion(value.contentVersion)
  ) {
    return hasValidSeasonState(value) &&
      repairInitialHealth(value) &&
      repairGhostHandSnapshots(value) &&
      repairV42State(value) &&
      repairSpellPool(value) &&
      repairHumanScoutingReports(value) &&
      repairHeroSecrets(value) &&
      repairSystemEventCounters(value) &&
      repairHeroPowerCounters(value) &&
      repairHeroRefreshAvailability(value) &&
      repairTrinketSelections(value) &&
      repairPendingMysteryCubeReplacements(value) &&
      repairStaleLobbyInteraction(value) &&
      repairTimewarpMetadata(value) &&
      hasValidLobbySystemState(value)
      ? value
      : null;
  }
  const migrated = migrateLegacyGameState(value);
  return isRecord(migrated) &&
    migrated.season === undefined &&
    hasValidSeasonState(migrated) &&
    repairInitialHealth(migrated) &&
    repairGhostHandSnapshots(migrated) &&
    repairV42State(migrated) &&
    repairHeroSecrets(migrated) &&
    repairSystemEventCounters(migrated) &&
    repairHeroPowerCounters(migrated) &&
    repairHeroRefreshAvailability(migrated) &&
    repairTrinketSelections(migrated) &&
    repairPendingMysteryCubeReplacements(migrated) &&
    repairStaleLobbyInteraction(migrated) &&
    repairTimewarpMetadata(migrated) &&
    hasValidLobbySystemState(migrated)
    ? migrated
    : null;
}
