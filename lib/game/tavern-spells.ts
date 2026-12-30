import {hasV193Rules,isV193RetiredTavernSpell} from "./s15-rotation-v193.ts";
import {hasV190Rules,S15_TUMULTUOUS_GROWTH,S15_TUMULTUOUS_GROWTH_ID} from "./s15-rotation-v190.ts";
import {hasV189Rules,S15_FOREST_BOUNTY,S15_FOREST_BOUNTY_ID} from "./s15-rotation-v189.ts";
import {hasV180Rules,S15_V180_GEM_CONFISCATION_ID,S15_V180_GEM_CONFISCATION_OLD_ID} from "./s15-rotation-v180.ts";
import {hasV179Rules,S15_V179_EASTERLY_WINDS_ID,S15_V179_WAVE_OF_GOLD_ID,S15_V179_EASTERLY_WINDS_OLD_ID,S15_V179_WAVE_OF_GOLD_OLD_ID} from "./s15-rotation-v179.ts";
import {hasV161Rules,S15_WINNERS_BREAD,S15_WINNERS_BREAD_ID} from "./s15-rotation-v161.ts";
import {hasV159Rules,S15_CORRUPTED_COIN,S15_CORRUPTED_COIN_ID} from "./s15-rotation-v159.ts";
import { hasV150Rules, S15_BUTCHERING_ID, S15_BLOOD_GEM_BARRAGE_ID, S15_V150_GENERATED_ONLY_PRINTS } from "./s15-rotation-v150.ts";
import { hasV149Rules, isV149RetiredTavernSpell } from "./s15-rotation-v149.ts";
import { hasV143Rules } from "./s15-rotation-v144.ts";
import { S15_V142_ROSTER_VERSION } from "./s15-rotation-v142.ts";
import { S15_V141_ROSTER_VERSION } from "./s15-rotation-v141.ts";
import { S15_V140_ROSTER_VERSION } from "./s15-rotation-v140.ts";
import { S15_V139_ROSTER_VERSION } from "./s15-rotation-v139.ts";
import { S15_V138_ROSTER_VERSION } from "./s15-rotation-v138.ts";
import { S15_V137_ROSTER_VERSION } from "./s15-rotation-v137.ts";
import { S15_V136_ROSTER_VERSION } from "./s15-rotation-v136.ts";
import { S15_V135_ROSTER_VERSION } from "./s15-rotation-v135.ts";
import { S15_V134_ROSTER_VERSION } from "./s15-rotation-v134.ts";
import { S15_V133_ROSTER_VERSION, S15_V133_TAVERN_SPELLS } from "./s15-rotation-v133.ts";
import { S15_V132_ROSTER_VERSION } from "./s15-rotation-v132.ts";
import { S15_V131_ROSTER_VERSION } from "./s15-rotation-v131.ts";
import { S15_V130_ROSTER_VERSION } from "./s15-rotation-v130.ts";
import { S15_V129_ROSTER_VERSION } from "./s15-rotation-v129.ts";
import { S15_V128_ROSTER_VERSION } from "./s15-rotation-v128.ts";
import { S15_V127_ROSTER_VERSION } from "./s15-rotation-v127.ts";
import { S15_V126_ROSTER_VERSION } from "./s15-rotation-v126.ts";
import { S15_V125_ROSTER_VERSION } from "./s15-rotation-v125.ts";
import { S15_V124_ROSTER_VERSION } from "./s15-rotation-v124.ts";
import { S15_V123_ROSTER_VERSION } from "./s15-rotation-v123.ts";
import { S15_V122_ROSTER_VERSION } from "./s15-rotation-v122.ts";
import { S15_V121_ROSTER_VERSION } from "./s15-rotation-v121.ts";
import { S15_V120_ROSTER_VERSION } from "./s15-rotation-v120.ts";
import { S15_V119_ROSTER_VERSION } from "./s15-rotation-v119.ts";
import { S15_V118_ROSTER_VERSION } from "./s15-rotation-v118.ts";
import { S15_V117_ROSTER_VERSION } from "./s15-rotation-v117.ts";
import { S15_V116_ROSTER_VERSION } from "./s15-rotation-v116.ts";
import { S15_V115_ROSTER_VERSION, S15_V115_TAVERN_SPELLS, S15_COMMAND_ELEMENTS_ID } from "./s15-rotation-v115.ts";
import { S15_V114_ROSTER_VERSION , S15_V114_TAVERN_SPELLS, S15_INVOCATION_FIRE_ID, S15_INVOCATION_AIR_ID } from "./s15-rotation-v114.ts";
import { S15_V113_ROSTER_VERSION, S15_V113_TAVERN_SPELLS, S15_INVOCATION_EARTH_ID, S15_INVOCATION_WATER_ID } from "./s15-rotation-v113.ts";
import { S15_V112_ROSTER_VERSION } from "./s15-rotation-v112.ts";
import { S15_V111_ROSTER_VERSION, S15_WEAPONS_FORGE, S15_WEAPONS_FORGE_ID } from "./s15-rotation-v111.ts";
import { S15_V110_ROSTER_VERSION } from "./s15-rotation-v110.ts";
import { S15_V109_ROSTER_VERSION } from "./s15-rotation-v109.ts";
import { S15_V108_ROSTER_VERSION } from "./s15-rotation-v108.ts";
import { S15_V107_ROSTER_VERSION } from "./s15-rotation-v107.ts";
import { S15_V106_ROSTER_VERSION } from "./s15-rotation-v106.ts";
import { S15_V105_ROSTER_VERSION } from "./s15-rotation-v105.ts";
import { S15_V104_ROSTER_VERSION } from "./s15-rotation-v104.ts";
import { S15_V103_ROSTER_VERSION } from "./s15-rotation-v103.ts";
import { S15_V102_ROSTER_VERSION, S15_MISPLACED_TEA_SET_ID } from "./s15-rotation-v102.ts";
import { S15_V101_ROSTER_VERSION } from "./s15-rotation-v101.ts";
import { S15_V100_ROSTER_VERSION } from "./s15-rotation-v100.ts";
import { S15_V99_ROSTER_VERSION } from "./s15-rotation-v99.ts";
import { S15_V98_ROSTER_VERSION, S15_METHODICAL_MADNESS, S15_METHODICAL_MADNESS_ID } from "./s15-rotation-v98.ts";
import { S15_V97_ROSTER_VERSION, S15_SEAFOOD_STEW, S15_SEAFOOD_STEW_ID } from "./s15-rotation-v97.ts";
import { S15_V96_ROSTER_VERSION, S15_REPAIR_JOB, S15_REPAIR_JOB_ID } from "./s15-rotation-v96.ts";
import pinnedSnapshot from "./generated/battlegrounds-36.0.3-247416.zhCN.json" with {
  type: "json",
};
import {
  FROSTLAMP_KINDLING_SPELL_ID,
  FROSTLAMP_SEASON_ID,
  type FrostlampSeasonId,
} from "./frostlamp-season.ts";
import { S15_V61_ROSTER_VERSION, S15_SANCTIFY_ID, S15_EYES_OF_EARTH_MOTHER_ID } from "./s15-rotation-v61.ts";
import { S15_V62_ROSTER_VERSION, S15_PERFECT_VISION_ID, S15_NATURAL_BLESSING_ID } from "./s15-rotation-v62.ts";
import { S15_V63_ROSTER_VERSION } from "./s15-rotation-v63.ts";
import { S15_V64_ROSTER_VERSION } from "./s15-rotation-v64.ts";
import { S15_V68_ROSTER_VERSION } from "./s15-rotation-v68.ts";
import { S15_V69_ROSTER_VERSION } from "./s15-rotation-v69.ts";
import { S15_V70_ROSTER_VERSION } from "./s15-rotation-v70.ts";
import { S15_V73_ROSTER_VERSION } from "./s15-rotation-v73.ts";
import { S15_V74_ROSTER_VERSION } from "./s15-rotation-v74.ts";
import { S15_V75_ROSTER_VERSION } from "./s15-rotation-v75.ts";
import { S15_V76_ROSTER_VERSION } from "./s15-rotation-v76.ts";
import { S15_V80_ROSTER_VERSION } from "./s15-rotation-v80.ts";
import { S15_V81_ROSTER_VERSION } from "./s15-rotation-v81.ts";
import { S15_V82_ROSTER_VERSION } from "./s15-rotation-v82.ts";
import { S15_V83_ROSTER_VERSION } from "./s15-rotation-v83.ts";
import { S15_V84_ROSTER_VERSION } from "./s15-rotation-v84.ts";
import { S15_V85_ROSTER_VERSION } from "./s15-rotation-v85.ts";
import { S15_V86_ROSTER_VERSION } from "./s15-rotation-v86.ts";
import { S15_V87_ROSTER_VERSION } from "./s15-rotation-v87.ts";
import { S15_V88_ROSTER_VERSION } from "./s15-rotation-v88.ts";
import { S15_V95_ROSTER_VERSION, S15_UNHOLY_RITUAL, S15_UNHOLY_RITUAL_ID } from "./s15-rotation-v95.ts";
import { S15_V94_ROSTER_VERSION } from "./s15-rotation-v94.ts";
import { S15_V93_ROSTER_VERSION } from "./s15-rotation-v93.ts";
import { S15_V92_ROSTER_VERSION } from "./s15-rotation-v92.ts";
import { S15_V91_ROSTER_VERSION } from "./s15-rotation-v91.ts";
import { S15_V90_ROSTER_VERSION,S15_GOLDRINN_BLESSING,S15_GOLDRINN_BLESSING_ID } from "./s15-rotation-v90.ts";
import { S15_V89_ROSTER_VERSION } from "./s15-rotation-v89.ts";
import { S15_V79_ROSTER_VERSION } from "./s15-rotation-v79.ts";
import { S15_V78_ROSTER_VERSION } from "./s15-rotation-v78.ts";
import { S15_V77_ROSTER_VERSION } from "./s15-rotation-v77.ts";
import { S15_V72_ROSTER_VERSION } from "./s15-rotation-v72.ts";
import { S15_V71_ROSTER_VERSION } from "./s15-rotation-v71.ts";
import { S15_V67_ROSTER_VERSION } from "./s15-rotation-v67.ts";
import { S15_V66_ROSTER_VERSION } from "./s15-rotation-v66.ts";
import { S15_V65_ROSTER_VERSION } from "./s15-rotation-v65.ts";
import { SYSTEM_TAVERN_SPELL_DEFINITIONS } from "./lobby-systems.ts";
import type {
  EffectSupport,
  TavernSpellDefinition,
  TavernSpellEffect,
  TavernSpellInstance,
  TavernSpellTarget,
  TavernTier,
  Tribe,
} from "./types.ts";

export { FROSTLAMP_KINDLING_SPELL_ID };

interface TavernSpellRule {
  id: string;
  cardId: string;
  effect: TavernSpellEffect;
  target: TavernSpellTarget;
  effectSupport?: EffectSupport;
  implementationNote?: string;
  purchaseCurrency?: "health";
}

/**
 * Only rules in this list may enter the playable shop pool. Printed card facts
 * come from the pinned 36.0.3 / build 247416 snapshot, keeping card data and
 * local effect support separate.
 */
export const TAVERN_SPELL_RULES = [
  {
    id: "tavern-spell-new-sprout",
    cardId: "BG33_101",
    effect: "discoverTierOne",
    target: "none",
  },
  {
    id: "tavern-spell-enchanted-lasso",
    cardId: "BG28_512",
    effect: "stealRandomShopMinion",
    target: "none",
  },
  {
    id: "tavern-spell-fortify",
    cardId: "BG28_503",
    effect: "fortify",
    target: "anyMinion",
  },
  {
    id: "tavern-spell-pointy-arrow",
    cardId: "EBG_Spell_014",
    effect: "pointyArrow",
    target: "anyMinion",
  },
  {
    id: "tavern-spell-recruit-a-trainee",
    cardId: "BG28_504",
    effect: "recruitTrainee",
    target: "none",
  },
  {
    id: "tavern-spell-tavern-coin",
    cardId: "BG28_810",
    effect: "gainOneGold",
    target: "none",
  },
  {
    id: "tavern-spell-tavern-dish-banana",
    cardId: "BG28_897",
    effect: "tavernDishBanana",
    target: "anyMinion",
  },
  {
    id: "tavern-spell-them-apples",
    cardId: "BG28_966",
    effect: "themApples",
    target: "none",
  },
  {
    id: "tavern-spell-chefs-choice",
    cardId: "BG28_518",
    effect: "chefsChoice",
    target: "anyMinion",
  },
  {
    id: "tavern-spell-hasty-excavation",
    cardId: "BG28_571",
    effect: "hastyExcavation",
    target: "none",
    purchaseCurrency: "health",
  },
  {
    id: "tavern-spell-leaf-through-the-pages",
    cardId: "BG28_827",
    effect: "freeRefreshes",
    target: "none",
  },
  {
    id: "tavern-spell-might-of-stormwind",
    cardId: "BG35_951",
    effect: "mightOfStormwind",
    target: "none",
  },
  {
    id: "tavern-spell-strike-oil",
    cardId: "BG28_805",
    effect: "increaseMaxGold",
    target: "none",
  },
  {
    id: "tavern-spell-search-the-past",
    cardId: "BG34_330",
    effect: "searchThePast",
    target: "none",
  },
  {
    id: "tavern-spell-careful-investment",
    cardId: "BG28_800",
    effect: "carefulInvestment",
    target: "none",
  },
  {
    id: "tavern-spell-fleeting-vigor",
    cardId: "BG28_519",
    effect: "fleetingVigor",
    target: "none",
  },
  {
    id: "tavern-spell-friendly-bounty",
    cardId: "BG33_814",
    effect: "friendlyBounty",
    target: "none",
  },
  {
    id: "tavern-spell-healthy-bounty",
    cardId: "BG33_811",
    effect: "healthyBounty",
    target: "none",
  },
  {
    id: "tavern-spell-hostile-bounty",
    cardId: "BG33_812",
    effect: "hostileBounty",
    target: "none",
  },
  {
    id: "tavern-spell-selfish-bounty",
    cardId: "BG33_813",
    effect: "selfishBounty",
    target: "none",
  },
  {
    id: "tavern-spell-shiny-ring",
    cardId: "BG28_168",
    effect: "shinyRing",
    target: "none",
  },
  {
    id: "tavern-spell-staff-of-enrichment",
    cardId: "BG28_886",
    effect: "staffOfEnrichment",
    target: "none",
  },
  {
    id: "tavern-spell-tricky-trousers",
    cardId: "BG28_520",
    effect: "trickyTrousers",
    target: "anyMinion",
  },
  {
    id: "tavern-spell-wealthy-bounty",
    cardId: "BG33_815",
    effect: "gainTwoGold",
    target: "none",
  },
  {
    id: "tavern-spell-planar-telescope",
    cardId: "BG28_521",
    effect: "planarTelescope",
    target: "none",
  },
  {
    id: "tavern-spell-hubris",
    cardId: "BG28_884",
    effect: "hubris",
    target: "none",
  },
  {
    id: "tavern-spell-careful-mutation",
    cardId: "BG30_804",
    effect: "carefulMutation",
    target: "anyMinion",
  },
  {
    id: "tavern-spell-time-management",
    cardId: "BG31_881",
    effect: "timeManagement",
    target: "none",
  },
  {
    id: "tavern-spell-stacked-avalanche",
    cardId: "BG33_899",
    effect: "stackedAvalanche",
    target: "friendly",
  },
  {
    id: "tavern-spell-blood-gem-barrage",
    cardId: "BG34_689",
    effect: "bloodGemBarrage",
    target: "none",
  },
  {
    id: "tavern-spell-clone-horn",
    cardId: "BG28_601",
    effect: "cloneHorn",
    target: "none",
  },
  {
    id: "tavern-spell-beetle-blessing",
    cardId: "BG28_603",
    effect: "beetleBlessing",
    target: "none",
  },
  {
    id: "tavern-spell-slimy-seafood",
    cardId: "BG28_606",
    effect: "slimySeafood",
    target: "none",
  },
  {
    id: "tavern-spell-gem-confiscation",
    cardId: "BG28_698",
    effect: "gemConfiscation",
    target: "anyMinion",
  },
  {
    id: "tavern-spell-back-to-back",
    cardId: "BG35_952",
    effect: "backToBack",
    target: "anyMinion",
  },
  {
    id: "tavern-spell-deepwater-clan",
    cardId: "BG35_149",
    effect: "deepwaterClan",
    target: "anyMinion",
  },
  {
    id: "tavern-spell-defenders-rites",
    cardId: "BG28_825",
    effect: "defendersRites",
    target: "friendly",
  },
  {
    id: "tavern-spell-misplaced-tea-set",
    cardId: "BG28_888",
    effect: "misplacedTeaSet",
    target: "none",
  },
  {
    id: "tavern-spell-natural-blessing",
    cardId: "BG28_845",
    effect: "naturalBlessing",
    target: "anyMinion",
  },
  {
    id: "tavern-spell-shifting-tide",
    cardId: "BG32_815",
    effect: "shiftingTide",
    target: "anyMinion",
  },
  {
    id: "tavern-spell-temperature-shift",
    cardId: "BG31_819",
    effect: "temperatureShift",
    target: "none",
  },
  {
    id: "tavern-spell-ride-the-wind",
    cardId: "BG34_444",
    effect: "rideTheWind",
    target: "none",
  },
  {
    id: "tavern-spell-stir-the-graveyard",
    cardId: "BG34_888",
    effect: "stirTheGraveyard",
    target: "none",
  },
  {
    id: "tavern-spell-blazing-inferno",
    cardId: "BG35_910",
    effect: "blazingInferno",
    target: "anyMinion",
  },
  {
    id: "tavern-spell-arcane-absorption",
    cardId: "BG35_911",
    effect: "arcaneAbsorption",
    target: "friendly",
  },
  {
    id: "tavern-spell-eonars-favor",
    cardId: "BG35_912",
    effect: "eonarsFavor",
    target: "anyMinion",
  },
  {
    id: "tavern-spell-armor-stash",
    cardId: "BG28_500",
    effect: "armorStash",
    target: "none",
  },
  {
    id: "tavern-spell-overpowered",
    cardId: "BG28_573",
    effect: "overpowered",
    target: "none",
  },
  {
    id: "tavern-spell-slaughter",
    cardId: "BG28_604",
    effect: "slaughter",
    target: "friendly",
  },
  {
    id: "tavern-spell-corrupted-cupcakes",
    cardId: "BG28_607",
    effect: "corruptedCupcakes",
    target: "friendly",
  },
  {
    id: "tavern-spell-golden-touch",
    cardId: "BG28_830",
    effect: "goldenTouch",
    target: "none",
  },
  {
    id: "tavern-spell-saloons-finest",
    cardId: "BG28_849",
    effect: "saloonsFinest",
    target: "none",
  },
  {
    id: "tavern-spell-reserved-corpse",
    cardId: "BG28_882",
    effect: "reservedCorpse",
    target: "none",
  },
  {
    id: "tavern-spell-headhunter",
    cardId: "BG28_GIL_836",
    effect: "headhunter",
    target: "none",
  },
  {
    id: "tavern-spell-nozdormus-progeny",
    cardId: "BG34_889",
    effect: "nozdormusProgeny",
    target: "none",
  },
  {
    id: "tavern-spell-invoke-the-devourer",
    cardId: "EBG_Spell_032",
    effect: "invokeTheDevourer",
    target: "friendly",
  },
  {
    id: "tavern-spell-unmasked-identity",
    cardId: "EBG_Spell_037",
    effect: "unmaskedIdentity",
    target: "none",
  },
  {
    id: "tavern-spell-queens-command",
    cardId: "BG35_922",
    effect: "queensCommand",
    target: "none",
  },
  {
    id: "tavern-spell-sanctify",
    cardId: "BG33_817",
    effect: "sanctify",
    target: "none",
  },
  {
    id: "tavern-spell-wave-of-gold",
    cardId: "BG34_990",
    effect: "waveOfGold",
    target: "none",
  },
  {
    id: "tavern-spell-azerite-empowerment",
    cardId: "BG28_169",
    effect: "azeriteEmpowerment",
    target: "none",
  },
  {
    id: "tavern-spell-perfect-vision",
    cardId: "BG28_838",
    effect: "perfectVision",
    target: "anyMinion",
  },
  {
    id: "tavern-spell-knockoff-wisdomball",
    cardId: "BG30_802",
    effect: "knockoffWisdomball",
    target: "none",
  },
  {
    id: "tavern-spell-eyes-of-earth-mother",
    cardId: "EBG_Spell_017",
    effect: "eyesOfTheEarthMother",
    target: "friendly",
  },
  {
    id: "tavern-spell-lost-staff-of-hamuul",
    cardId: "EBG_Spell_038",
    effect: "lostStaffOfHamuul",
    target: "anyMinion",
  },
] as const satisfies readonly TavernSpellRule[];

/**
 * Build 247416 cards tagged by Blizzard as direct stat-granting Tavern
 * Spells. Frostscale Priestess's Rime or Reason samples only this set.
 */
export const RIME_OR_REASON_STAT_GRANTING_CARD_IDS = [
  "BG28_168",
  "BG28_169",
  "BG28_503",
  "BG28_519",
  "BG28_520",
  "BG28_825",
  "BG28_838",
  "BG28_845",
  "BG28_886",
  "BG28_888",
  "BG28_897",
  "BG28_966",
  "BG31_881",
  "BG32_815",
  "BG33_811",
  "BG33_812",
  "BG33_813",
  "BG33_817",
  "BG33_899",
  "BG34_444",
  "BG34_990",
  "BG35_149",
  "BG35_910",
  "BG35_911",
  "BG35_912",
  "BG35_922",
  "BG35_951",
  "BG35_952",
  "EBG_Spell_014",
  "EBG_Spell_032",
] as const;

const STAT_GRANTING_TAVERN_SPELL_CARD_IDS = new Set<string>([
  ...RIME_OR_REASON_STAT_GRANTING_CARD_IDS,
  FROSTLAMP_KINDLING_SPELL_ID,
  "BG36_624",
  "BG32_337",
  "BG36_880",
  "BG37_891", "BG37_890", "BG37_892", "BG37_893",
  "BG28_814", "BG37_311", "BG31_886",
]);

export function tavernSpellGrantsStats(
  spell: Pick<TavernSpellDefinition, "cardId">,
): boolean {
  return STAT_GRANTING_TAVERN_SPELL_CARD_IDS.has(spell.cardId);
}

const SOURCE_TRIBES: Readonly<Record<string, Tribe>> = {
  BEAST: "beast",
  MECHANICAL: "mech",
  DEMON: "demon",
  MURLOC: "murloc",
  DRAGON: "dragon",
  PIRATE: "pirate",
  ELEMENTAL: "elemental",
  NAGA: "naga",
  QUILBOAR: "quilboar",
  UNDEAD: "undead",
  ALL: "all",
};

const READABLE_TEXT_OVERRIDES: Readonly<Record<string, string>> = {
  BG28_503: "使一个随从获得+3生命值和嘲讽。",
  EBG_Spell_014: "使一个随从获得+4攻击力。",
  BG33_811: "使四个友方随从获得+4生命值。",
  BG33_812: "使四个友方随从获得+4攻击力。",
  BG33_817: "使你具有圣盾的随从获得+6攻击力。",
  BG34_330:
    "发现一张你当前等级的随从牌，将其锁入你的手牌1个回合。",
  BG28_606: "随机获取3张塑造法术的法术牌。",
  BG28_825: "使一个友方随从获得+6/+6和嘲讽。",
  BG35_911:
    "使一个友方元素获得酒馆中生命值最高的随从的一半属性值。",
  BG28_169: "使你的随从获得+2/+2，触发两次。",
  BG30_802: "你的下2次刷新均为有用的刷新！（还剩2次！）",
  BG28_604:
    "消灭一个友方亡灵。在本局对战中，你的亡灵拥有+5攻击力（无论它们在哪）。",
  BG28_849: "刷新酒馆，使其中变为酒馆法术牌。",
};

function plainText(html: string): string {
  return html
    .replace(/<br\s*\/?>/giu, "\n")
    .replace(/<[^>]+>/gu, "")
    .replaceAll("&nbsp;", " ")
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replace(/\r/gu, "")
    .replace(/[ \t]+\n/gu, "\n")
    .replace(/\n[ \t]+/gu, "\n")
    .replace(/\n+/gu, " ")
    .replace(/[ \t]{2,}/gu, " ")
    .trim();
}

const PINNED_SPELL_BY_CARD_ID = new Map(
  pinnedSnapshot.tavernSpells.map((spell) => [spell.id, spell]),
);

function mapAssociatedTribes(rawTribes: readonly string[]): Tribe[] {
  return rawTribes.map((rawTribe) => {
    const tribe = SOURCE_TRIBES[rawTribe];
    if (!tribe) {
      throw new Error(`Unknown Tavern Spell associated race: ${rawTribe}`);
    }
    return tribe;
  });
}

export const TAVERN_SPELL_DEFINITIONS: readonly TavernSpellDefinition[] =
  TAVERN_SPELL_RULES.map((rule: TavernSpellRule) => {
    const printed = PINNED_SPELL_BY_CARD_ID.get(rule.cardId);
    if (!printed) {
      throw new Error(
        `Playable Tavern Spell ${rule.id} is absent from the pinned Solo pool`,
      );
    }
    if (
      !Number.isInteger(printed.tier) ||
      printed.tier < 1 ||
      printed.tier > 6
    ) {
      throw new Error(
        `Playable Tavern Spell ${rule.id} has invalid Tier ${printed.tier}`,
      );
    }
    return {
      id: rule.id,
      cardId: printed.id,
      name: printed.name,
      tier: printed.tier as TavernTier,
      cost: printed.cost,
      description:
        READABLE_TEXT_OVERRIDES[printed.id] ??
        plainText(printed.text),
      effectSupport: rule.effectSupport ?? "complete",
      ...(rule.implementationNote
        ? { implementationNote: rule.implementationNote }
        : {}),
      effect: rule.effect,
      target: rule.target,
      ...(rule.purchaseCurrency
        ? { purchaseCurrency: rule.purchaseCurrency }
        : {}),
      associatedTribes: mapAssociatedTribes(printed.associatedRaces),
    };
  });

const FROSTLAMP_KINDLING: TavernSpellDefinition = {
  id: FROSTLAMP_KINDLING_SPELL_ID,
  cardId: FROSTLAMP_KINDLING_SPELL_ID,
  name: "引灯火种",
  tier: 3,
  cost: 1,
  description: "使一个友方随从获得+2/+2。",
  effectSupport: "complete",
  effect: "frostlampKindling",
  target: "friendly",
};

const FROSTLAMP_TAVERN_SPELL_DEFINITIONS = Object.freeze([
  ...TAVERN_SPELL_DEFINITIONS,
  FROSTLAMP_KINDLING,
]);

const S15_SPELL_REPLACEMENTS_V61 = [
  { oldId:"tavern-spell-sanctify", newId:S15_SANCTIFY_ID, tier:4 as const, cost:1,
    description:"使你具有圣盾的随从获得+4/+2。" },
  { oldId:"tavern-spell-eyes-of-earth-mother", newId:S15_EYES_OF_EARTH_MOTHER_ID, tier:6 as const, cost:5,
    description:"选择一个等级4或以下的友方随从，将其变为金色。" },
] as const;
const S15_SPELL_REPLACEMENTS_V62 = [
  { oldId:"tavern-spell-perfect-vision", newId:S15_PERFECT_VISION_ID, tier:6 as const, cost:1,
    description:"将一个随从的属性值变为20/20。" },
  { oldId:"tavern-spell-natural-blessing", newId:S15_NATURAL_BLESSING_ID, tier:4 as const, cost:2,
    description:"选择一个随从，使所有该类型的随从获得+2/+2。" },
] as const;
const S15_SPELL_REPLACEMENTS_V102 = [
  { oldId:"tavern-spell-misplaced-tea-set", newId:S15_MISPLACED_TEA_SET_ID, tier:4 as const, cost:2,
    description:"使每个类型的各一个友方随从获得+3/+3。" },
] as const;
const S15_SPELL_REPLACEMENTS_V179=[
  {oldId:S15_V179_EASTERLY_WINDS_OLD_ID,newId:S15_V179_EASTERLY_WINDS_ID,tier:4 as const,cost:1,
    description:"在本局对战中，在酒馆刷新后，使酒馆中一个随机随从获得+10/+10。"},
  {oldId:S15_V179_WAVE_OF_GOLD_OLD_ID,newId:S15_V179_WAVE_OF_GOLD_ID,tier:5 as const,cost:2,
    description:"使你的随从获得+3/+3。使你的金色随从额外获得+3/+3。"},
] as const;
const S15_SPELL_REPLACEMENTS_V180=[
  {oldId:S15_V180_GEM_CONFISCATION_OLD_ID,newId:S15_V180_GEM_CONFISCATION_ID,tier:4 as const,cost:1,
    description:"本牌对一个随从使用3张鲜血宝石，并使其偷取相邻随从的所有鲜血宝石。"},
] as const;
const S15_SPELL_REPLACEMENTS = [...S15_SPELL_REPLACEMENTS_V61,...S15_SPELL_REPLACEMENTS_V62,...S15_SPELL_REPLACEMENTS_V102,...S15_SPELL_REPLACEMENTS_V179,...S15_SPELL_REPLACEMENTS_V180];

type SpellReplacement = (typeof S15_SPELL_REPLACEMENTS)[number];
function spellReplacementDefinitions(rows:readonly SpellReplacement[]):readonly TavernSpellDefinition[] {
  return Object.freeze(rows.map(({oldId,newId,...patch})=>{
    const previous=TAVERN_SPELL_DEFINITIONS.find(definition=>definition.id===oldId);
    if(!previous)throw new Error(`Missing historical spell ${oldId}`);
    return {...previous,...patch,id:newId};
  }));
}
export const S15_V61_TAVERN_SPELL_DEFINITIONS = spellReplacementDefinitions(S15_SPELL_REPLACEMENTS_V61);
export const S15_V62_TAVERN_SPELL_DEFINITIONS = spellReplacementDefinitions(S15_SPELL_REPLACEMENTS_V62);
const V61_CLASSIC_TAVERN_SPELLS = Object.freeze(TAVERN_SPELL_DEFINITIONS.map(definition=>{
  const replacement=S15_SPELL_REPLACEMENTS_V61.find(row=>row.oldId===definition.id);
  return replacement ? S15_V61_TAVERN_SPELL_DEFINITIONS.find(row=>row.id===replacement.newId)! : definition;
}));
const V62_CLASSIC_TAVERN_SPELLS = Object.freeze(V61_CLASSIC_TAVERN_SPELLS.map(definition=>{
  const replacement=S15_SPELL_REPLACEMENTS_V62.find(row=>row.oldId===definition.id);
  return replacement ? S15_V62_TAVERN_SPELL_DEFINITIONS.find(row=>row.id===replacement.newId)! : definition;
}));
const V61_FROSTLAMP_TAVERN_SPELLS=Object.freeze([...V61_CLASSIC_TAVERN_SPELLS,FROSTLAMP_KINDLING]);
const V62_FROSTLAMP_TAVERN_SPELLS=Object.freeze([...V62_CLASSIC_TAVERN_SPELLS,FROSTLAMP_KINDLING]);

const V90_CLASSIC_TAVERN_SPELLS=Object.freeze([...V62_CLASSIC_TAVERN_SPELLS,S15_GOLDRINN_BLESSING]);
const V90_FROSTLAMP_TAVERN_SPELLS=Object.freeze([...V62_FROSTLAMP_TAVERN_SPELLS,S15_GOLDRINN_BLESSING]);

const V95_CLASSIC_TAVERN_SPELLS=Object.freeze([...V90_CLASSIC_TAVERN_SPELLS,S15_UNHOLY_RITUAL]);
const V95_FROSTLAMP_TAVERN_SPELLS=Object.freeze([...V90_FROSTLAMP_TAVERN_SPELLS,S15_UNHOLY_RITUAL]);

const V96_CLASSIC_TAVERN_SPELLS=Object.freeze([...V95_CLASSIC_TAVERN_SPELLS,S15_REPAIR_JOB]);
const V96_FROSTLAMP_TAVERN_SPELLS=Object.freeze([...V95_FROSTLAMP_TAVERN_SPELLS,S15_REPAIR_JOB]);

const V97_CLASSIC_TAVERN_SPELLS=Object.freeze([...V96_CLASSIC_TAVERN_SPELLS,S15_SEAFOOD_STEW]);
const V97_FROSTLAMP_TAVERN_SPELLS=Object.freeze([...V96_FROSTLAMP_TAVERN_SPELLS,S15_SEAFOOD_STEW]);

const V98_CLASSIC_TAVERN_SPELLS=Object.freeze([...V97_CLASSIC_TAVERN_SPELLS,S15_METHODICAL_MADNESS]);
const V98_FROSTLAMP_TAVERN_SPELLS=Object.freeze([...V97_FROSTLAMP_TAVERN_SPELLS,S15_METHODICAL_MADNESS]);

const S15_V102_TAVERN_SPELL_DEFINITIONS = spellReplacementDefinitions(S15_SPELL_REPLACEMENTS_V102);
const V102_CLASSIC_TAVERN_SPELLS = Object.freeze(V98_CLASSIC_TAVERN_SPELLS.map(definition=>
  definition.id===S15_SPELL_REPLACEMENTS_V102[0].oldId ? S15_V102_TAVERN_SPELL_DEFINITIONS[0] : definition));
const V102_FROSTLAMP_TAVERN_SPELLS = Object.freeze(V98_FROSTLAMP_TAVERN_SPELLS.map(definition=>
  definition.id===S15_SPELL_REPLACEMENTS_V102[0].oldId ? S15_V102_TAVERN_SPELL_DEFINITIONS[0] : definition));
const V111_CLASSIC_TAVERN_SPELLS = Object.freeze([...V102_CLASSIC_TAVERN_SPELLS,S15_WEAPONS_FORGE]);
const V111_FROSTLAMP_TAVERN_SPELLS = Object.freeze([...V102_FROSTLAMP_TAVERN_SPELLS,S15_WEAPONS_FORGE]);
const V113_CLASSIC_TAVERN_SPELLS=Object.freeze([...V111_CLASSIC_TAVERN_SPELLS,...S15_V113_TAVERN_SPELLS]);
const V113_FROSTLAMP_TAVERN_SPELLS=Object.freeze([...V111_FROSTLAMP_TAVERN_SPELLS,...S15_V113_TAVERN_SPELLS]);
const V114_CLASSIC_TAVERN_SPELLS=Object.freeze([...V113_CLASSIC_TAVERN_SPELLS,...S15_V114_TAVERN_SPELLS]);
const V114_FROSTLAMP_TAVERN_SPELLS=Object.freeze([...V113_FROSTLAMP_TAVERN_SPELLS,...S15_V114_TAVERN_SPELLS]);
const V115_CLASSIC_TAVERN_SPELLS=Object.freeze([...V114_CLASSIC_TAVERN_SPELLS,...S15_V115_TAVERN_SPELLS]);
const V115_FROSTLAMP_TAVERN_SPELLS=Object.freeze([...V114_FROSTLAMP_TAVERN_SPELLS,...S15_V115_TAVERN_SPELLS]);
const V133_CLASSIC_TAVERN_SPELLS=Object.freeze([...V115_CLASSIC_TAVERN_SPELLS,...S15_V133_TAVERN_SPELLS]);
const V133_FROSTLAMP_TAVERN_SPELLS=Object.freeze([...V115_FROSTLAMP_TAVERN_SPELLS,...S15_V133_TAVERN_SPELLS]);
const V149_CLASSIC_TAVERN_SPELLS=Object.freeze(V133_CLASSIC_TAVERN_SPELLS.filter(d=>!isV149RetiredTavernSpell(d.id)));
const V149_FROSTLAMP_TAVERN_SPELLS=Object.freeze(V133_FROSTLAMP_TAVERN_SPELLS.filter(d=>!isV149RetiredTavernSpell(d.id)));
const V159_CLASSIC_TAVERN_SPELLS=Object.freeze([...V149_CLASSIC_TAVERN_SPELLS,S15_CORRUPTED_COIN]);
const V159_FROSTLAMP_TAVERN_SPELLS=Object.freeze([...V149_FROSTLAMP_TAVERN_SPELLS,S15_CORRUPTED_COIN]);
const V161_CLASSIC_TAVERN_SPELLS=Object.freeze([...V159_CLASSIC_TAVERN_SPELLS,S15_WINNERS_BREAD]);
const V161_FROSTLAMP_TAVERN_SPELLS=Object.freeze([...V159_FROSTLAMP_TAVERN_SPELLS,S15_WINNERS_BREAD]);
const V179_TAVERN_SPELL_DEFINITIONS=spellReplacementDefinitions(S15_SPELL_REPLACEMENTS_V179);
const replace179=(pool:readonly TavernSpellDefinition[])=>Object.freeze(pool.map(d=>{
  const replacement=S15_SPELL_REPLACEMENTS_V179.find(row=>row.oldId===d.id);
  return replacement?V179_TAVERN_SPELL_DEFINITIONS.find(row=>row.id===replacement.newId)!:d;
}));
const V179_CLASSIC_TAVERN_SPELLS=replace179(V161_CLASSIC_TAVERN_SPELLS);
const V179_FROSTLAMP_TAVERN_SPELLS=replace179(V161_FROSTLAMP_TAVERN_SPELLS);
const V180_TAVERN_SPELL_DEFINITIONS=spellReplacementDefinitions(S15_SPELL_REPLACEMENTS_V180);
const replace180=(pool:readonly TavernSpellDefinition[])=>Object.freeze(pool.map(d=>d.id===S15_V180_GEM_CONFISCATION_OLD_ID?V180_TAVERN_SPELL_DEFINITIONS[0]:d));
const V180_CLASSIC_TAVERN_SPELLS=replace180(V179_CLASSIC_TAVERN_SPELLS);
const V180_FROSTLAMP_TAVERN_SPELLS=replace180(V179_FROSTLAMP_TAVERN_SPELLS);
const V189_CLASSIC_TAVERN_SPELLS=Object.freeze([...V180_CLASSIC_TAVERN_SPELLS,S15_FOREST_BOUNTY]);
const V189_FROSTLAMP_TAVERN_SPELLS=Object.freeze([...V180_FROSTLAMP_TAVERN_SPELLS,S15_FOREST_BOUNTY]);
const V190_CLASSIC_TAVERN_SPELLS=Object.freeze([...V189_CLASSIC_TAVERN_SPELLS,S15_TUMULTUOUS_GROWTH]);
const V190_FROSTLAMP_TAVERN_SPELLS=Object.freeze([...V189_FROSTLAMP_TAVERN_SPELLS,S15_TUMULTUOUS_GROWTH]);
const V193_CLASSIC_TAVERN_SPELLS=Object.freeze(V190_CLASSIC_TAVERN_SPELLS.filter(d=>!isV193RetiredTavernSpell(d.id)));
const V193_FROSTLAMP_TAVERN_SPELLS=Object.freeze(V190_FROSTLAMP_TAVERN_SPELLS.filter(d=>!isV193RetiredTavernSpell(d.id)));
export function tavernSpellDefinitionsForSeason(
  season?: FrostlampSeasonId,
  rosterVersion?: string,
): readonly TavernSpellDefinition[] {
  if(hasV193Rules(rosterVersion))return season===FROSTLAMP_SEASON_ID?V193_FROSTLAMP_TAVERN_SPELLS:V193_CLASSIC_TAVERN_SPELLS;
  if(hasV190Rules(rosterVersion))return season===FROSTLAMP_SEASON_ID?V190_FROSTLAMP_TAVERN_SPELLS:V190_CLASSIC_TAVERN_SPELLS;
  if(hasV189Rules(rosterVersion))return season===FROSTLAMP_SEASON_ID?V189_FROSTLAMP_TAVERN_SPELLS:V189_CLASSIC_TAVERN_SPELLS;
  if(hasV180Rules(rosterVersion))return season===FROSTLAMP_SEASON_ID?V180_FROSTLAMP_TAVERN_SPELLS:V180_CLASSIC_TAVERN_SPELLS;
  if(hasV179Rules(rosterVersion))return season===FROSTLAMP_SEASON_ID?V179_FROSTLAMP_TAVERN_SPELLS:V179_CLASSIC_TAVERN_SPELLS;
  if(hasV161Rules(rosterVersion))return season===FROSTLAMP_SEASON_ID?V161_FROSTLAMP_TAVERN_SPELLS:V161_CLASSIC_TAVERN_SPELLS;
  if(hasV159Rules(rosterVersion))return season===FROSTLAMP_SEASON_ID?V159_FROSTLAMP_TAVERN_SPELLS:V159_CLASSIC_TAVERN_SPELLS;
  if(hasV149Rules(rosterVersion))return season===FROSTLAMP_SEASON_ID?V149_FROSTLAMP_TAVERN_SPELLS:V149_CLASSIC_TAVERN_SPELLS;
  if((rosterVersion === S15_V133_ROSTER_VERSION || (rosterVersion === S15_V134_ROSTER_VERSION || (rosterVersion === S15_V135_ROSTER_VERSION || (rosterVersion === S15_V136_ROSTER_VERSION || (rosterVersion === S15_V137_ROSTER_VERSION || (rosterVersion === S15_V138_ROSTER_VERSION || (rosterVersion === S15_V139_ROSTER_VERSION || (rosterVersion === S15_V140_ROSTER_VERSION || (rosterVersion === S15_V141_ROSTER_VERSION || (rosterVersion === S15_V142_ROSTER_VERSION || hasV143Rules(rosterVersion))))))))))))return season===FROSTLAMP_SEASON_ID?V133_FROSTLAMP_TAVERN_SPELLS:V133_CLASSIC_TAVERN_SPELLS;
  if((rosterVersion === S15_V115_ROSTER_VERSION || (rosterVersion === S15_V116_ROSTER_VERSION || (rosterVersion === S15_V117_ROSTER_VERSION || (rosterVersion === S15_V118_ROSTER_VERSION || (rosterVersion === S15_V119_ROSTER_VERSION || (rosterVersion === S15_V120_ROSTER_VERSION || (rosterVersion === S15_V121_ROSTER_VERSION || (rosterVersion === S15_V122_ROSTER_VERSION || (rosterVersion === S15_V123_ROSTER_VERSION || (rosterVersion === S15_V124_ROSTER_VERSION || (rosterVersion === S15_V125_ROSTER_VERSION || (rosterVersion === S15_V126_ROSTER_VERSION || (rosterVersion === S15_V127_ROSTER_VERSION || (rosterVersion === S15_V128_ROSTER_VERSION || (rosterVersion === S15_V129_ROSTER_VERSION || (rosterVersion === S15_V130_ROSTER_VERSION || (rosterVersion === S15_V131_ROSTER_VERSION || (rosterVersion === S15_V132_ROSTER_VERSION || (rosterVersion === S15_V133_ROSTER_VERSION || (rosterVersion === S15_V134_ROSTER_VERSION || (rosterVersion === S15_V135_ROSTER_VERSION || (rosterVersion === S15_V136_ROSTER_VERSION || (rosterVersion === S15_V137_ROSTER_VERSION || (rosterVersion === S15_V138_ROSTER_VERSION || (rosterVersion === S15_V139_ROSTER_VERSION || (rosterVersion === S15_V140_ROSTER_VERSION || (rosterVersion === S15_V141_ROSTER_VERSION || (rosterVersion === S15_V142_ROSTER_VERSION || hasV143Rules(rosterVersion))))))))))))))))))))))))))))))return season===FROSTLAMP_SEASON_ID?V115_FROSTLAMP_TAVERN_SPELLS:V115_CLASSIC_TAVERN_SPELLS;
  if(rosterVersion===S15_V114_ROSTER_VERSION)return season===FROSTLAMP_SEASON_ID?V114_FROSTLAMP_TAVERN_SPELLS:V114_CLASSIC_TAVERN_SPELLS;
  if(rosterVersion===S15_V113_ROSTER_VERSION)return season===FROSTLAMP_SEASON_ID?V113_FROSTLAMP_TAVERN_SPELLS:V113_CLASSIC_TAVERN_SPELLS;
  if((rosterVersion === S15_V111_ROSTER_VERSION || (rosterVersion === S15_V112_ROSTER_VERSION || (rosterVersion === S15_V113_ROSTER_VERSION || (rosterVersion === S15_V114_ROSTER_VERSION || (rosterVersion === S15_V115_ROSTER_VERSION || (rosterVersion === S15_V116_ROSTER_VERSION || (rosterVersion === S15_V117_ROSTER_VERSION || (rosterVersion === S15_V118_ROSTER_VERSION || (rosterVersion === S15_V119_ROSTER_VERSION || (rosterVersion === S15_V120_ROSTER_VERSION || (rosterVersion === S15_V121_ROSTER_VERSION || (rosterVersion === S15_V122_ROSTER_VERSION || (rosterVersion === S15_V123_ROSTER_VERSION || (rosterVersion === S15_V124_ROSTER_VERSION || (rosterVersion === S15_V125_ROSTER_VERSION || (rosterVersion === S15_V126_ROSTER_VERSION || (rosterVersion === S15_V127_ROSTER_VERSION || (rosterVersion === S15_V128_ROSTER_VERSION || (rosterVersion === S15_V129_ROSTER_VERSION || (rosterVersion === S15_V130_ROSTER_VERSION || (rosterVersion === S15_V131_ROSTER_VERSION || (rosterVersion === S15_V132_ROSTER_VERSION || (rosterVersion === S15_V133_ROSTER_VERSION || (rosterVersion === S15_V134_ROSTER_VERSION || (rosterVersion === S15_V135_ROSTER_VERSION || (rosterVersion === S15_V136_ROSTER_VERSION || (rosterVersion === S15_V137_ROSTER_VERSION || (rosterVersion === S15_V138_ROSTER_VERSION || (rosterVersion === S15_V139_ROSTER_VERSION || (rosterVersion === S15_V140_ROSTER_VERSION || (rosterVersion === S15_V141_ROSTER_VERSION || (rosterVersion === S15_V142_ROSTER_VERSION || hasV143Rules(rosterVersion))))))))))))))))))))))))))))))))))return season===FROSTLAMP_SEASON_ID?V111_FROSTLAMP_TAVERN_SPELLS:V111_CLASSIC_TAVERN_SPELLS;
  if((rosterVersion === S15_V102_ROSTER_VERSION || (rosterVersion === S15_V103_ROSTER_VERSION || (rosterVersion === S15_V104_ROSTER_VERSION || (rosterVersion === S15_V105_ROSTER_VERSION || (rosterVersion === S15_V106_ROSTER_VERSION || (rosterVersion === S15_V107_ROSTER_VERSION || (rosterVersion === S15_V108_ROSTER_VERSION || (rosterVersion === S15_V109_ROSTER_VERSION || (rosterVersion === S15_V110_ROSTER_VERSION || (rosterVersion === S15_V111_ROSTER_VERSION || (rosterVersion === S15_V112_ROSTER_VERSION || (rosterVersion === S15_V113_ROSTER_VERSION || (rosterVersion === S15_V114_ROSTER_VERSION || (rosterVersion === S15_V115_ROSTER_VERSION || (rosterVersion === S15_V116_ROSTER_VERSION || (rosterVersion === S15_V117_ROSTER_VERSION || (rosterVersion === S15_V118_ROSTER_VERSION || (rosterVersion === S15_V119_ROSTER_VERSION || (rosterVersion === S15_V120_ROSTER_VERSION || (rosterVersion === S15_V121_ROSTER_VERSION || (rosterVersion === S15_V122_ROSTER_VERSION || (rosterVersion === S15_V123_ROSTER_VERSION || (rosterVersion === S15_V124_ROSTER_VERSION || (rosterVersion === S15_V125_ROSTER_VERSION || (rosterVersion === S15_V126_ROSTER_VERSION || (rosterVersion === S15_V127_ROSTER_VERSION || (rosterVersion === S15_V128_ROSTER_VERSION || (rosterVersion === S15_V129_ROSTER_VERSION || (rosterVersion === S15_V130_ROSTER_VERSION || (rosterVersion === S15_V131_ROSTER_VERSION || (rosterVersion === S15_V132_ROSTER_VERSION || (rosterVersion === S15_V133_ROSTER_VERSION || (rosterVersion === S15_V134_ROSTER_VERSION || (rosterVersion === S15_V135_ROSTER_VERSION || (rosterVersion === S15_V136_ROSTER_VERSION || (rosterVersion === S15_V137_ROSTER_VERSION || (rosterVersion === S15_V138_ROSTER_VERSION || (rosterVersion === S15_V139_ROSTER_VERSION || (rosterVersion === S15_V140_ROSTER_VERSION || (rosterVersion === S15_V141_ROSTER_VERSION || (rosterVersion === S15_V142_ROSTER_VERSION || hasV143Rules(rosterVersion)))))))))))))))))))))))))))))))))))))))))))return season===FROSTLAMP_SEASON_ID?V102_FROSTLAMP_TAVERN_SPELLS:V102_CLASSIC_TAVERN_SPELLS;
  if((rosterVersion===S15_V98_ROSTER_VERSION||(rosterVersion===S15_V99_ROSTER_VERSION||(rosterVersion===S15_V100_ROSTER_VERSION || (rosterVersion===S15_V101_ROSTER_VERSION || (rosterVersion === S15_V102_ROSTER_VERSION || (rosterVersion === S15_V103_ROSTER_VERSION || (rosterVersion === S15_V104_ROSTER_VERSION || (rosterVersion === S15_V105_ROSTER_VERSION || (rosterVersion === S15_V106_ROSTER_VERSION || (rosterVersion === S15_V107_ROSTER_VERSION || (rosterVersion === S15_V108_ROSTER_VERSION || (rosterVersion === S15_V109_ROSTER_VERSION || (rosterVersion === S15_V110_ROSTER_VERSION || (rosterVersion === S15_V111_ROSTER_VERSION || (rosterVersion === S15_V112_ROSTER_VERSION || (rosterVersion === S15_V113_ROSTER_VERSION || (rosterVersion === S15_V114_ROSTER_VERSION || (rosterVersion === S15_V115_ROSTER_VERSION || (rosterVersion === S15_V116_ROSTER_VERSION || (rosterVersion === S15_V117_ROSTER_VERSION || (rosterVersion === S15_V118_ROSTER_VERSION || (rosterVersion === S15_V119_ROSTER_VERSION || (rosterVersion === S15_V120_ROSTER_VERSION || (rosterVersion === S15_V121_ROSTER_VERSION || (rosterVersion === S15_V122_ROSTER_VERSION || (rosterVersion === S15_V123_ROSTER_VERSION || (rosterVersion === S15_V124_ROSTER_VERSION || (rosterVersion === S15_V125_ROSTER_VERSION || (rosterVersion === S15_V126_ROSTER_VERSION || (rosterVersion === S15_V127_ROSTER_VERSION || (rosterVersion === S15_V128_ROSTER_VERSION || (rosterVersion === S15_V129_ROSTER_VERSION || (rosterVersion === S15_V130_ROSTER_VERSION || (rosterVersion === S15_V131_ROSTER_VERSION || (rosterVersion === S15_V132_ROSTER_VERSION || (rosterVersion === S15_V133_ROSTER_VERSION || (rosterVersion === S15_V134_ROSTER_VERSION || (rosterVersion === S15_V135_ROSTER_VERSION || (rosterVersion === S15_V136_ROSTER_VERSION || (rosterVersion === S15_V137_ROSTER_VERSION || (rosterVersion === S15_V138_ROSTER_VERSION || (rosterVersion === S15_V139_ROSTER_VERSION || (rosterVersion === S15_V140_ROSTER_VERSION || (rosterVersion === S15_V141_ROSTER_VERSION || (rosterVersion === S15_V142_ROSTER_VERSION || hasV143Rules(rosterVersion)))))))))))))))))))))))))))))))))))))))))))))))return season===FROSTLAMP_SEASON_ID?V98_FROSTLAMP_TAVERN_SPELLS:V98_CLASSIC_TAVERN_SPELLS;
  if(rosterVersion===S15_V97_ROSTER_VERSION)return season===FROSTLAMP_SEASON_ID?V97_FROSTLAMP_TAVERN_SPELLS:V97_CLASSIC_TAVERN_SPELLS;
  if(rosterVersion===S15_V96_ROSTER_VERSION)return season===FROSTLAMP_SEASON_ID?V96_FROSTLAMP_TAVERN_SPELLS:V96_CLASSIC_TAVERN_SPELLS;
  if(rosterVersion===S15_V95_ROSTER_VERSION)return season===FROSTLAMP_SEASON_ID?V95_FROSTLAMP_TAVERN_SPELLS:V95_CLASSIC_TAVERN_SPELLS;
  if(rosterVersion===S15_V90_ROSTER_VERSION||rosterVersion===S15_V91_ROSTER_VERSION||rosterVersion===S15_V92_ROSTER_VERSION||rosterVersion===S15_V93_ROSTER_VERSION||rosterVersion===S15_V94_ROSTER_VERSION||(rosterVersion===S15_V95_ROSTER_VERSION||(rosterVersion===S15_V96_ROSTER_VERSION||(rosterVersion===S15_V97_ROSTER_VERSION||(rosterVersion===S15_V98_ROSTER_VERSION||(rosterVersion===S15_V99_ROSTER_VERSION||(rosterVersion===S15_V100_ROSTER_VERSION || (rosterVersion===S15_V101_ROSTER_VERSION || (rosterVersion === S15_V102_ROSTER_VERSION || (rosterVersion === S15_V103_ROSTER_VERSION || (rosterVersion === S15_V104_ROSTER_VERSION || (rosterVersion === S15_V105_ROSTER_VERSION || (rosterVersion === S15_V106_ROSTER_VERSION || (rosterVersion === S15_V107_ROSTER_VERSION || (rosterVersion === S15_V108_ROSTER_VERSION || (rosterVersion === S15_V109_ROSTER_VERSION || (rosterVersion === S15_V110_ROSTER_VERSION || (rosterVersion === S15_V111_ROSTER_VERSION || (rosterVersion === S15_V112_ROSTER_VERSION || (rosterVersion === S15_V113_ROSTER_VERSION || (rosterVersion === S15_V114_ROSTER_VERSION || (rosterVersion === S15_V115_ROSTER_VERSION || (rosterVersion === S15_V116_ROSTER_VERSION || (rosterVersion === S15_V117_ROSTER_VERSION || (rosterVersion === S15_V118_ROSTER_VERSION || (rosterVersion === S15_V119_ROSTER_VERSION || (rosterVersion === S15_V120_ROSTER_VERSION || (rosterVersion === S15_V121_ROSTER_VERSION || (rosterVersion === S15_V122_ROSTER_VERSION || (rosterVersion === S15_V123_ROSTER_VERSION || (rosterVersion === S15_V124_ROSTER_VERSION || (rosterVersion === S15_V125_ROSTER_VERSION || (rosterVersion === S15_V126_ROSTER_VERSION || (rosterVersion === S15_V127_ROSTER_VERSION || (rosterVersion === S15_V128_ROSTER_VERSION || (rosterVersion === S15_V129_ROSTER_VERSION || (rosterVersion === S15_V130_ROSTER_VERSION || (rosterVersion === S15_V131_ROSTER_VERSION || (rosterVersion === S15_V132_ROSTER_VERSION || (rosterVersion === S15_V133_ROSTER_VERSION || (rosterVersion === S15_V134_ROSTER_VERSION || (rosterVersion === S15_V135_ROSTER_VERSION || (rosterVersion === S15_V136_ROSTER_VERSION || (rosterVersion === S15_V137_ROSTER_VERSION || (rosterVersion === S15_V138_ROSTER_VERSION || (rosterVersion === S15_V139_ROSTER_VERSION || (rosterVersion === S15_V140_ROSTER_VERSION || (rosterVersion === S15_V141_ROSTER_VERSION || (rosterVersion === S15_V142_ROSTER_VERSION || hasV143Rules(rosterVersion))))))))))))))))))))))))))))))))))))))))))))))))))return season===FROSTLAMP_SEASON_ID?V90_FROSTLAMP_TAVERN_SPELLS:V90_CLASSIC_TAVERN_SPELLS;
  if(rosterVersion===S15_V62_ROSTER_VERSION||rosterVersion===S15_V63_ROSTER_VERSION||rosterVersion===S15_V64_ROSTER_VERSION||rosterVersion===S15_V65_ROSTER_VERSION||rosterVersion===S15_V66_ROSTER_VERSION||rosterVersion===S15_V67_ROSTER_VERSION||rosterVersion===S15_V68_ROSTER_VERSION||rosterVersion===S15_V69_ROSTER_VERSION||rosterVersion===S15_V70_ROSTER_VERSION||rosterVersion===S15_V71_ROSTER_VERSION||rosterVersion===S15_V72_ROSTER_VERSION||(rosterVersion===S15_V73_ROSTER_VERSION||(rosterVersion===S15_V74_ROSTER_VERSION||(rosterVersion===S15_V75_ROSTER_VERSION||(rosterVersion===S15_V76_ROSTER_VERSION||rosterVersion===S15_V77_ROSTER_VERSION||rosterVersion===S15_V78_ROSTER_VERSION||rosterVersion===S15_V79_ROSTER_VERSION||rosterVersion===S15_V80_ROSTER_VERSION||(rosterVersion===S15_V81_ROSTER_VERSION||(rosterVersion===S15_V82_ROSTER_VERSION||(rosterVersion===S15_V83_ROSTER_VERSION||rosterVersion===S15_V84_ROSTER_VERSION||rosterVersion===S15_V85_ROSTER_VERSION||(rosterVersion===S15_V86_ROSTER_VERSION||rosterVersion===S15_V87_ROSTER_VERSION||rosterVersion===S15_V88_ROSTER_VERSION||rosterVersion===S15_V89_ROSTER_VERSION||rosterVersion===S15_V90_ROSTER_VERSION||rosterVersion===S15_V91_ROSTER_VERSION||rosterVersion===S15_V92_ROSTER_VERSION||rosterVersion===S15_V93_ROSTER_VERSION||rosterVersion===S15_V94_ROSTER_VERSION||(rosterVersion===S15_V95_ROSTER_VERSION||(rosterVersion===S15_V96_ROSTER_VERSION||(rosterVersion===S15_V97_ROSTER_VERSION||(rosterVersion===S15_V98_ROSTER_VERSION||(rosterVersion===S15_V99_ROSTER_VERSION||(rosterVersion===S15_V100_ROSTER_VERSION || (rosterVersion===S15_V101_ROSTER_VERSION || (rosterVersion === S15_V102_ROSTER_VERSION || (rosterVersion === S15_V103_ROSTER_VERSION || (rosterVersion === S15_V104_ROSTER_VERSION || (rosterVersion === S15_V105_ROSTER_VERSION || (rosterVersion === S15_V106_ROSTER_VERSION || (rosterVersion === S15_V107_ROSTER_VERSION || (rosterVersion === S15_V108_ROSTER_VERSION || (rosterVersion === S15_V109_ROSTER_VERSION || (rosterVersion === S15_V110_ROSTER_VERSION || (rosterVersion === S15_V111_ROSTER_VERSION || (rosterVersion === S15_V112_ROSTER_VERSION || (rosterVersion === S15_V113_ROSTER_VERSION || (rosterVersion === S15_V114_ROSTER_VERSION || (rosterVersion === S15_V115_ROSTER_VERSION || (rosterVersion === S15_V116_ROSTER_VERSION || (rosterVersion === S15_V117_ROSTER_VERSION || (rosterVersion === S15_V118_ROSTER_VERSION || (rosterVersion === S15_V119_ROSTER_VERSION || (rosterVersion === S15_V120_ROSTER_VERSION || (rosterVersion === S15_V121_ROSTER_VERSION || (rosterVersion === S15_V122_ROSTER_VERSION || (rosterVersion === S15_V123_ROSTER_VERSION || (rosterVersion === S15_V124_ROSTER_VERSION || (rosterVersion === S15_V125_ROSTER_VERSION || (rosterVersion === S15_V126_ROSTER_VERSION || (rosterVersion === S15_V127_ROSTER_VERSION || (rosterVersion === S15_V128_ROSTER_VERSION || (rosterVersion === S15_V129_ROSTER_VERSION || (rosterVersion === S15_V130_ROSTER_VERSION || (rosterVersion === S15_V131_ROSTER_VERSION || (rosterVersion === S15_V132_ROSTER_VERSION || (rosterVersion === S15_V133_ROSTER_VERSION || (rosterVersion === S15_V134_ROSTER_VERSION || (rosterVersion === S15_V135_ROSTER_VERSION || (rosterVersion === S15_V136_ROSTER_VERSION || (rosterVersion === S15_V137_ROSTER_VERSION || (rosterVersion === S15_V138_ROSTER_VERSION || (rosterVersion === S15_V139_ROSTER_VERSION || (rosterVersion === S15_V140_ROSTER_VERSION || (rosterVersion === S15_V141_ROSTER_VERSION || (rosterVersion === S15_V142_ROSTER_VERSION || hasV143Rules(rosterVersion))))))))))))))))))))))))))))))))))))))))))))))))))))))))))return season===FROSTLAMP_SEASON_ID
    ? V62_FROSTLAMP_TAVERN_SPELLS:V62_CLASSIC_TAVERN_SPELLS;
  if(rosterVersion===S15_V61_ROSTER_VERSION)return season===FROSTLAMP_SEASON_ID
    ? V61_FROSTLAMP_TAVERN_SPELLS:V61_CLASSIC_TAVERN_SPELLS;
  return season === FROSTLAMP_SEASON_ID
    ? FROSTLAMP_TAVERN_SPELL_DEFINITIONS
    : TAVERN_SPELL_DEFINITIONS;
}

function spellReplacementIsActive(row:SpellReplacement,rosterVersion:unknown):boolean{
  if(row.newId===S15_V180_GEM_CONFISCATION_ID)return hasV180Rules(rosterVersion);
  if(row.newId===S15_V179_EASTERLY_WINDS_ID||row.newId===S15_V179_WAVE_OF_GOLD_ID)return hasV179Rules(rosterVersion);
  if(row.newId===S15_MISPLACED_TEA_SET_ID)return (rosterVersion === S15_V102_ROSTER_VERSION || (rosterVersion === S15_V103_ROSTER_VERSION || (rosterVersion === S15_V104_ROSTER_VERSION || (rosterVersion === S15_V105_ROSTER_VERSION || (rosterVersion === S15_V106_ROSTER_VERSION || (rosterVersion === S15_V107_ROSTER_VERSION || (rosterVersion === S15_V108_ROSTER_VERSION || (rosterVersion === S15_V109_ROSTER_VERSION || (rosterVersion === S15_V110_ROSTER_VERSION || (rosterVersion === S15_V111_ROSTER_VERSION || (rosterVersion === S15_V112_ROSTER_VERSION || (rosterVersion === S15_V113_ROSTER_VERSION || (rosterVersion === S15_V114_ROSTER_VERSION || (rosterVersion === S15_V115_ROSTER_VERSION || (rosterVersion === S15_V116_ROSTER_VERSION || (rosterVersion === S15_V117_ROSTER_VERSION || (rosterVersion === S15_V118_ROSTER_VERSION || (rosterVersion === S15_V119_ROSTER_VERSION || (rosterVersion === S15_V120_ROSTER_VERSION || (rosterVersion === S15_V121_ROSTER_VERSION || (rosterVersion === S15_V122_ROSTER_VERSION || (rosterVersion === S15_V123_ROSTER_VERSION || (rosterVersion === S15_V124_ROSTER_VERSION || (rosterVersion === S15_V125_ROSTER_VERSION || (rosterVersion === S15_V126_ROSTER_VERSION || (rosterVersion === S15_V127_ROSTER_VERSION || (rosterVersion === S15_V128_ROSTER_VERSION || (rosterVersion === S15_V129_ROSTER_VERSION || (rosterVersion === S15_V130_ROSTER_VERSION || (rosterVersion === S15_V131_ROSTER_VERSION || (rosterVersion === S15_V132_ROSTER_VERSION || (rosterVersion === S15_V133_ROSTER_VERSION || (rosterVersion === S15_V134_ROSTER_VERSION || (rosterVersion === S15_V135_ROSTER_VERSION || (rosterVersion === S15_V136_ROSTER_VERSION || (rosterVersion === S15_V137_ROSTER_VERSION || (rosterVersion === S15_V138_ROSTER_VERSION || (rosterVersion === S15_V139_ROSTER_VERSION || (rosterVersion === S15_V140_ROSTER_VERSION || (rosterVersion === S15_V141_ROSTER_VERSION || (rosterVersion === S15_V142_ROSTER_VERSION || hasV143Rules(rosterVersion))))))))))))))))))))))))))))))))))))))))));
  return rosterVersion===S15_V62_ROSTER_VERSION || rosterVersion===S15_V63_ROSTER_VERSION || rosterVersion===S15_V64_ROSTER_VERSION || rosterVersion===S15_V65_ROSTER_VERSION || rosterVersion===S15_V66_ROSTER_VERSION || rosterVersion===S15_V67_ROSTER_VERSION || rosterVersion===S15_V68_ROSTER_VERSION || rosterVersion===S15_V69_ROSTER_VERSION || rosterVersion===S15_V70_ROSTER_VERSION || rosterVersion===S15_V71_ROSTER_VERSION || rosterVersion===S15_V72_ROSTER_VERSION || (rosterVersion===S15_V73_ROSTER_VERSION||(rosterVersion===S15_V74_ROSTER_VERSION||(rosterVersion===S15_V75_ROSTER_VERSION||(rosterVersion===S15_V76_ROSTER_VERSION||rosterVersion===S15_V77_ROSTER_VERSION||rosterVersion===S15_V78_ROSTER_VERSION||rosterVersion===S15_V79_ROSTER_VERSION||rosterVersion===S15_V80_ROSTER_VERSION||(rosterVersion===S15_V81_ROSTER_VERSION||(rosterVersion===S15_V82_ROSTER_VERSION||(rosterVersion===S15_V83_ROSTER_VERSION||rosterVersion===S15_V84_ROSTER_VERSION||rosterVersion===S15_V85_ROSTER_VERSION||(rosterVersion===S15_V86_ROSTER_VERSION||rosterVersion===S15_V87_ROSTER_VERSION||rosterVersion===S15_V88_ROSTER_VERSION||rosterVersion===S15_V89_ROSTER_VERSION||rosterVersion===S15_V90_ROSTER_VERSION||rosterVersion===S15_V91_ROSTER_VERSION||rosterVersion===S15_V92_ROSTER_VERSION||rosterVersion===S15_V93_ROSTER_VERSION||rosterVersion===S15_V94_ROSTER_VERSION||(rosterVersion===S15_V95_ROSTER_VERSION||(rosterVersion===S15_V96_ROSTER_VERSION||(rosterVersion===S15_V97_ROSTER_VERSION||(rosterVersion===S15_V98_ROSTER_VERSION||(rosterVersion===S15_V99_ROSTER_VERSION||(rosterVersion===S15_V100_ROSTER_VERSION || (rosterVersion===S15_V101_ROSTER_VERSION || (rosterVersion === S15_V102_ROSTER_VERSION || (rosterVersion === S15_V103_ROSTER_VERSION || (rosterVersion === S15_V104_ROSTER_VERSION || (rosterVersion === S15_V105_ROSTER_VERSION || (rosterVersion === S15_V106_ROSTER_VERSION || (rosterVersion === S15_V107_ROSTER_VERSION || (rosterVersion === S15_V108_ROSTER_VERSION || (rosterVersion === S15_V109_ROSTER_VERSION || (rosterVersion === S15_V110_ROSTER_VERSION || (rosterVersion === S15_V111_ROSTER_VERSION || (rosterVersion === S15_V112_ROSTER_VERSION || (rosterVersion === S15_V113_ROSTER_VERSION || (rosterVersion === S15_V114_ROSTER_VERSION || (rosterVersion === S15_V115_ROSTER_VERSION || (rosterVersion === S15_V116_ROSTER_VERSION || (rosterVersion === S15_V117_ROSTER_VERSION || (rosterVersion === S15_V118_ROSTER_VERSION || (rosterVersion === S15_V119_ROSTER_VERSION || (rosterVersion === S15_V120_ROSTER_VERSION || (rosterVersion === S15_V121_ROSTER_VERSION || (rosterVersion === S15_V122_ROSTER_VERSION || (rosterVersion === S15_V123_ROSTER_VERSION || (rosterVersion === S15_V124_ROSTER_VERSION || (rosterVersion === S15_V125_ROSTER_VERSION || (rosterVersion === S15_V126_ROSTER_VERSION || (rosterVersion === S15_V127_ROSTER_VERSION || (rosterVersion === S15_V128_ROSTER_VERSION || (rosterVersion === S15_V129_ROSTER_VERSION || (rosterVersion === S15_V130_ROSTER_VERSION || (rosterVersion === S15_V131_ROSTER_VERSION || (rosterVersion === S15_V132_ROSTER_VERSION || (rosterVersion === S15_V133_ROSTER_VERSION || (rosterVersion === S15_V134_ROSTER_VERSION || (rosterVersion === S15_V135_ROSTER_VERSION || (rosterVersion === S15_V136_ROSTER_VERSION || (rosterVersion === S15_V137_ROSTER_VERSION || (rosterVersion === S15_V138_ROSTER_VERSION || (rosterVersion === S15_V139_ROSTER_VERSION || (rosterVersion === S15_V140_ROSTER_VERSION || (rosterVersion === S15_V141_ROSTER_VERSION || (rosterVersion === S15_V142_ROSTER_VERSION || hasV143Rules(rosterVersion))))))))))))))))))))))))))))))))))))))))))))))))))))))))) ||
    (rosterVersion===S15_V61_ROSTER_VERSION && S15_SPELL_REPLACEMENTS_V61.some(old=>old.newId===row.newId));
}
/** Static registry includes both prints, but a match may use exactly one. */
export function tavernSpellRotationEligibility(rosterVersion:unknown): {
  required: readonly string[]; excluded: readonly string[];
}{
  return {
    required:[...(hasV190Rules(rosterVersion)?[S15_TUMULTUOUS_GROWTH_ID]:[]),...(hasV189Rules(rosterVersion)?[S15_FOREST_BOUNTY_ID]:[]),...(hasV161Rules(rosterVersion)?[S15_WINNERS_BREAD_ID]:[]),...(hasV159Rules(rosterVersion)?[S15_CORRUPTED_COIN_ID]:[]),...((rosterVersion === S15_V133_ROSTER_VERSION || (rosterVersion === S15_V134_ROSTER_VERSION || (rosterVersion === S15_V135_ROSTER_VERSION || (rosterVersion === S15_V136_ROSTER_VERSION || (rosterVersion === S15_V137_ROSTER_VERSION || (rosterVersion === S15_V138_ROSTER_VERSION || (rosterVersion === S15_V139_ROSTER_VERSION || (rosterVersion === S15_V140_ROSTER_VERSION || (rosterVersion === S15_V141_ROSTER_VERSION || (rosterVersion === S15_V142_ROSTER_VERSION || hasV143Rules(rosterVersion)))))))))))?S15_V133_TAVERN_SPELLS.map(s=>s.id):[]),...((rosterVersion === S15_V115_ROSTER_VERSION || (rosterVersion === S15_V116_ROSTER_VERSION || (rosterVersion === S15_V117_ROSTER_VERSION || (rosterVersion === S15_V118_ROSTER_VERSION || (rosterVersion === S15_V119_ROSTER_VERSION || (rosterVersion === S15_V120_ROSTER_VERSION || (rosterVersion === S15_V121_ROSTER_VERSION || (rosterVersion === S15_V122_ROSTER_VERSION || (rosterVersion === S15_V123_ROSTER_VERSION || (rosterVersion === S15_V124_ROSTER_VERSION || (rosterVersion === S15_V125_ROSTER_VERSION || (rosterVersion === S15_V126_ROSTER_VERSION || (rosterVersion === S15_V127_ROSTER_VERSION || (rosterVersion === S15_V128_ROSTER_VERSION || (rosterVersion === S15_V129_ROSTER_VERSION || (rosterVersion === S15_V130_ROSTER_VERSION || (rosterVersion === S15_V131_ROSTER_VERSION || (rosterVersion === S15_V132_ROSTER_VERSION || (rosterVersion === S15_V133_ROSTER_VERSION || (rosterVersion === S15_V134_ROSTER_VERSION || (rosterVersion === S15_V135_ROSTER_VERSION || (rosterVersion === S15_V136_ROSTER_VERSION || (rosterVersion === S15_V137_ROSTER_VERSION || (rosterVersion === S15_V138_ROSTER_VERSION || (rosterVersion === S15_V139_ROSTER_VERSION || (rosterVersion === S15_V140_ROSTER_VERSION || (rosterVersion === S15_V141_ROSTER_VERSION || (rosterVersion === S15_V142_ROSTER_VERSION || hasV143Rules(rosterVersion)))))))))))))))))))))))))))))?[S15_COMMAND_ELEMENTS_ID]:[]),...((rosterVersion === S15_V114_ROSTER_VERSION || (rosterVersion === S15_V115_ROSTER_VERSION || (rosterVersion === S15_V116_ROSTER_VERSION || (rosterVersion === S15_V117_ROSTER_VERSION || (rosterVersion === S15_V118_ROSTER_VERSION || (rosterVersion === S15_V119_ROSTER_VERSION || (rosterVersion === S15_V120_ROSTER_VERSION || (rosterVersion === S15_V121_ROSTER_VERSION || (rosterVersion === S15_V122_ROSTER_VERSION || (rosterVersion === S15_V123_ROSTER_VERSION || (rosterVersion === S15_V124_ROSTER_VERSION || (rosterVersion === S15_V125_ROSTER_VERSION || (rosterVersion === S15_V126_ROSTER_VERSION || (rosterVersion === S15_V127_ROSTER_VERSION || (rosterVersion === S15_V128_ROSTER_VERSION || (rosterVersion === S15_V129_ROSTER_VERSION || (rosterVersion === S15_V130_ROSTER_VERSION || (rosterVersion === S15_V131_ROSTER_VERSION || (rosterVersion === S15_V132_ROSTER_VERSION || (rosterVersion === S15_V133_ROSTER_VERSION || (rosterVersion === S15_V134_ROSTER_VERSION || (rosterVersion === S15_V135_ROSTER_VERSION || (rosterVersion === S15_V136_ROSTER_VERSION || (rosterVersion === S15_V137_ROSTER_VERSION || (rosterVersion === S15_V138_ROSTER_VERSION || (rosterVersion === S15_V139_ROSTER_VERSION || (rosterVersion === S15_V140_ROSTER_VERSION || (rosterVersion === S15_V141_ROSTER_VERSION || (rosterVersion === S15_V142_ROSTER_VERSION || hasV143Rules(rosterVersion))))))))))))))))))))))))))))))?[S15_INVOCATION_FIRE_ID,S15_INVOCATION_AIR_ID]:[]),...((rosterVersion === S15_V113_ROSTER_VERSION || (rosterVersion === S15_V114_ROSTER_VERSION || (rosterVersion === S15_V115_ROSTER_VERSION || (rosterVersion === S15_V116_ROSTER_VERSION || (rosterVersion === S15_V117_ROSTER_VERSION || (rosterVersion === S15_V118_ROSTER_VERSION || (rosterVersion === S15_V119_ROSTER_VERSION || (rosterVersion === S15_V120_ROSTER_VERSION || (rosterVersion === S15_V121_ROSTER_VERSION || (rosterVersion === S15_V122_ROSTER_VERSION || (rosterVersion === S15_V123_ROSTER_VERSION || (rosterVersion === S15_V124_ROSTER_VERSION || (rosterVersion === S15_V125_ROSTER_VERSION || (rosterVersion === S15_V126_ROSTER_VERSION || (rosterVersion === S15_V127_ROSTER_VERSION || (rosterVersion === S15_V128_ROSTER_VERSION || (rosterVersion === S15_V129_ROSTER_VERSION || (rosterVersion === S15_V130_ROSTER_VERSION || (rosterVersion === S15_V131_ROSTER_VERSION || (rosterVersion === S15_V132_ROSTER_VERSION || (rosterVersion === S15_V133_ROSTER_VERSION || (rosterVersion === S15_V134_ROSTER_VERSION || (rosterVersion === S15_V135_ROSTER_VERSION || (rosterVersion === S15_V136_ROSTER_VERSION || (rosterVersion === S15_V137_ROSTER_VERSION || (rosterVersion === S15_V138_ROSTER_VERSION || (rosterVersion === S15_V139_ROSTER_VERSION || (rosterVersion === S15_V140_ROSTER_VERSION || (rosterVersion === S15_V141_ROSTER_VERSION || (rosterVersion === S15_V142_ROSTER_VERSION || hasV143Rules(rosterVersion)))))))))))))))))))))))))))))))?[S15_INVOCATION_EARTH_ID,S15_INVOCATION_WATER_ID]:[]),...((rosterVersion === S15_V111_ROSTER_VERSION || (rosterVersion === S15_V112_ROSTER_VERSION || (rosterVersion === S15_V113_ROSTER_VERSION || (rosterVersion === S15_V114_ROSTER_VERSION || (rosterVersion === S15_V115_ROSTER_VERSION || (rosterVersion === S15_V116_ROSTER_VERSION || (rosterVersion === S15_V117_ROSTER_VERSION || (rosterVersion === S15_V118_ROSTER_VERSION || (rosterVersion === S15_V119_ROSTER_VERSION || (rosterVersion === S15_V120_ROSTER_VERSION || (rosterVersion === S15_V121_ROSTER_VERSION || (rosterVersion === S15_V122_ROSTER_VERSION || (rosterVersion === S15_V123_ROSTER_VERSION || (rosterVersion === S15_V124_ROSTER_VERSION || (rosterVersion === S15_V125_ROSTER_VERSION || (rosterVersion === S15_V126_ROSTER_VERSION || (rosterVersion === S15_V127_ROSTER_VERSION || (rosterVersion === S15_V128_ROSTER_VERSION || (rosterVersion === S15_V129_ROSTER_VERSION || (rosterVersion === S15_V130_ROSTER_VERSION || (rosterVersion === S15_V131_ROSTER_VERSION || (rosterVersion === S15_V132_ROSTER_VERSION || (rosterVersion === S15_V133_ROSTER_VERSION || (rosterVersion === S15_V134_ROSTER_VERSION || (rosterVersion === S15_V135_ROSTER_VERSION || (rosterVersion === S15_V136_ROSTER_VERSION || (rosterVersion === S15_V137_ROSTER_VERSION || (rosterVersion === S15_V138_ROSTER_VERSION || (rosterVersion === S15_V139_ROSTER_VERSION || (rosterVersion === S15_V140_ROSTER_VERSION || (rosterVersion === S15_V141_ROSTER_VERSION || (rosterVersion === S15_V142_ROSTER_VERSION || hasV143Rules(rosterVersion)))))))))))))))))))))))))))))))))?[S15_WEAPONS_FORGE_ID]:[]),...S15_SPELL_REPLACEMENTS.filter(row=>spellReplacementIsActive(row,rosterVersion)).map(row=>row.newId),...(rosterVersion===S15_V90_ROSTER_VERSION||rosterVersion===S15_V91_ROSTER_VERSION||rosterVersion===S15_V92_ROSTER_VERSION||rosterVersion===S15_V93_ROSTER_VERSION||rosterVersion===S15_V94_ROSTER_VERSION||(rosterVersion===S15_V95_ROSTER_VERSION||(rosterVersion===S15_V96_ROSTER_VERSION||(rosterVersion===S15_V97_ROSTER_VERSION||(rosterVersion===S15_V98_ROSTER_VERSION||(rosterVersion===S15_V99_ROSTER_VERSION||(rosterVersion===S15_V100_ROSTER_VERSION || (rosterVersion===S15_V101_ROSTER_VERSION || (rosterVersion === S15_V102_ROSTER_VERSION || (rosterVersion === S15_V103_ROSTER_VERSION || (rosterVersion === S15_V104_ROSTER_VERSION || (rosterVersion === S15_V105_ROSTER_VERSION || (rosterVersion === S15_V106_ROSTER_VERSION || (rosterVersion === S15_V107_ROSTER_VERSION || (rosterVersion === S15_V108_ROSTER_VERSION || (rosterVersion === S15_V109_ROSTER_VERSION || (rosterVersion === S15_V110_ROSTER_VERSION || (rosterVersion === S15_V111_ROSTER_VERSION || (rosterVersion === S15_V112_ROSTER_VERSION || (rosterVersion === S15_V113_ROSTER_VERSION || (rosterVersion === S15_V114_ROSTER_VERSION || (rosterVersion === S15_V115_ROSTER_VERSION || (rosterVersion === S15_V116_ROSTER_VERSION || (rosterVersion === S15_V117_ROSTER_VERSION || (rosterVersion === S15_V118_ROSTER_VERSION || (rosterVersion === S15_V119_ROSTER_VERSION || (rosterVersion === S15_V120_ROSTER_VERSION || (rosterVersion === S15_V121_ROSTER_VERSION || (rosterVersion === S15_V122_ROSTER_VERSION || (rosterVersion === S15_V123_ROSTER_VERSION || (rosterVersion === S15_V124_ROSTER_VERSION || (rosterVersion === S15_V125_ROSTER_VERSION || (rosterVersion === S15_V126_ROSTER_VERSION || (rosterVersion === S15_V127_ROSTER_VERSION || (rosterVersion === S15_V128_ROSTER_VERSION || (rosterVersion === S15_V129_ROSTER_VERSION || (rosterVersion === S15_V130_ROSTER_VERSION || (rosterVersion === S15_V131_ROSTER_VERSION || (rosterVersion === S15_V132_ROSTER_VERSION || (rosterVersion === S15_V133_ROSTER_VERSION || (rosterVersion === S15_V134_ROSTER_VERSION || (rosterVersion === S15_V135_ROSTER_VERSION || (rosterVersion === S15_V136_ROSTER_VERSION || (rosterVersion === S15_V137_ROSTER_VERSION || (rosterVersion === S15_V138_ROSTER_VERSION || (rosterVersion === S15_V139_ROSTER_VERSION || (rosterVersion === S15_V140_ROSTER_VERSION || (rosterVersion === S15_V141_ROSTER_VERSION || (rosterVersion === S15_V142_ROSTER_VERSION || hasV143Rules(rosterVersion)))))))))))))))))))))))))))))))))))))))))))))))))?[S15_GOLDRINN_BLESSING_ID]:[]),...((rosterVersion===S15_V95_ROSTER_VERSION||(rosterVersion===S15_V96_ROSTER_VERSION||(rosterVersion===S15_V97_ROSTER_VERSION||(rosterVersion===S15_V98_ROSTER_VERSION||(rosterVersion===S15_V99_ROSTER_VERSION||(rosterVersion===S15_V100_ROSTER_VERSION || (rosterVersion===S15_V101_ROSTER_VERSION || (rosterVersion === S15_V102_ROSTER_VERSION || (rosterVersion === S15_V103_ROSTER_VERSION || (rosterVersion === S15_V104_ROSTER_VERSION || (rosterVersion === S15_V105_ROSTER_VERSION || (rosterVersion === S15_V106_ROSTER_VERSION || (rosterVersion === S15_V107_ROSTER_VERSION || (rosterVersion === S15_V108_ROSTER_VERSION || (rosterVersion === S15_V109_ROSTER_VERSION || (rosterVersion === S15_V110_ROSTER_VERSION || (rosterVersion === S15_V111_ROSTER_VERSION || (rosterVersion === S15_V112_ROSTER_VERSION || (rosterVersion === S15_V113_ROSTER_VERSION || (rosterVersion === S15_V114_ROSTER_VERSION || (rosterVersion === S15_V115_ROSTER_VERSION || (rosterVersion === S15_V116_ROSTER_VERSION || (rosterVersion === S15_V117_ROSTER_VERSION || (rosterVersion === S15_V118_ROSTER_VERSION || (rosterVersion === S15_V119_ROSTER_VERSION || (rosterVersion === S15_V120_ROSTER_VERSION || (rosterVersion === S15_V121_ROSTER_VERSION || (rosterVersion === S15_V122_ROSTER_VERSION || (rosterVersion === S15_V123_ROSTER_VERSION || (rosterVersion === S15_V124_ROSTER_VERSION || (rosterVersion === S15_V125_ROSTER_VERSION || (rosterVersion === S15_V126_ROSTER_VERSION || (rosterVersion === S15_V127_ROSTER_VERSION || (rosterVersion === S15_V128_ROSTER_VERSION || (rosterVersion === S15_V129_ROSTER_VERSION || (rosterVersion === S15_V130_ROSTER_VERSION || (rosterVersion === S15_V131_ROSTER_VERSION || (rosterVersion === S15_V132_ROSTER_VERSION || (rosterVersion === S15_V133_ROSTER_VERSION || (rosterVersion === S15_V134_ROSTER_VERSION || (rosterVersion === S15_V135_ROSTER_VERSION || (rosterVersion === S15_V136_ROSTER_VERSION || (rosterVersion === S15_V137_ROSTER_VERSION || (rosterVersion === S15_V138_ROSTER_VERSION || (rosterVersion === S15_V139_ROSTER_VERSION || (rosterVersion === S15_V140_ROSTER_VERSION || (rosterVersion === S15_V141_ROSTER_VERSION || (rosterVersion === S15_V142_ROSTER_VERSION || hasV143Rules(rosterVersion)))))))))))))))))))))))))))))))))))))))))))))))))?[S15_UNHOLY_RITUAL_ID]:[]),...((rosterVersion===S15_V96_ROSTER_VERSION||(rosterVersion===S15_V97_ROSTER_VERSION||(rosterVersion===S15_V98_ROSTER_VERSION||(rosterVersion===S15_V99_ROSTER_VERSION||(rosterVersion===S15_V100_ROSTER_VERSION || (rosterVersion===S15_V101_ROSTER_VERSION || (rosterVersion === S15_V102_ROSTER_VERSION || (rosterVersion === S15_V103_ROSTER_VERSION || (rosterVersion === S15_V104_ROSTER_VERSION || (rosterVersion === S15_V105_ROSTER_VERSION || (rosterVersion === S15_V106_ROSTER_VERSION || (rosterVersion === S15_V107_ROSTER_VERSION || (rosterVersion === S15_V108_ROSTER_VERSION || (rosterVersion === S15_V109_ROSTER_VERSION || (rosterVersion === S15_V110_ROSTER_VERSION || (rosterVersion === S15_V111_ROSTER_VERSION || (rosterVersion === S15_V112_ROSTER_VERSION || (rosterVersion === S15_V113_ROSTER_VERSION || (rosterVersion === S15_V114_ROSTER_VERSION || (rosterVersion === S15_V115_ROSTER_VERSION || (rosterVersion === S15_V116_ROSTER_VERSION || (rosterVersion === S15_V117_ROSTER_VERSION || (rosterVersion === S15_V118_ROSTER_VERSION || (rosterVersion === S15_V119_ROSTER_VERSION || (rosterVersion === S15_V120_ROSTER_VERSION || (rosterVersion === S15_V121_ROSTER_VERSION || (rosterVersion === S15_V122_ROSTER_VERSION || (rosterVersion === S15_V123_ROSTER_VERSION || (rosterVersion === S15_V124_ROSTER_VERSION || (rosterVersion === S15_V125_ROSTER_VERSION || (rosterVersion === S15_V126_ROSTER_VERSION || (rosterVersion === S15_V127_ROSTER_VERSION || (rosterVersion === S15_V128_ROSTER_VERSION || (rosterVersion === S15_V129_ROSTER_VERSION || (rosterVersion === S15_V130_ROSTER_VERSION || (rosterVersion === S15_V131_ROSTER_VERSION || (rosterVersion === S15_V132_ROSTER_VERSION || (rosterVersion === S15_V133_ROSTER_VERSION || (rosterVersion === S15_V134_ROSTER_VERSION || (rosterVersion === S15_V135_ROSTER_VERSION || (rosterVersion === S15_V136_ROSTER_VERSION || (rosterVersion === S15_V137_ROSTER_VERSION || (rosterVersion === S15_V138_ROSTER_VERSION || (rosterVersion === S15_V139_ROSTER_VERSION || (rosterVersion === S15_V140_ROSTER_VERSION || (rosterVersion === S15_V141_ROSTER_VERSION || (rosterVersion === S15_V142_ROSTER_VERSION || hasV143Rules(rosterVersion))))))))))))))))))))))))))))))))))))))))))))))))?[S15_REPAIR_JOB_ID]:[]),...((rosterVersion===S15_V97_ROSTER_VERSION||(rosterVersion===S15_V98_ROSTER_VERSION||(rosterVersion===S15_V99_ROSTER_VERSION||(rosterVersion===S15_V100_ROSTER_VERSION || (rosterVersion===S15_V101_ROSTER_VERSION || (rosterVersion === S15_V102_ROSTER_VERSION || (rosterVersion === S15_V103_ROSTER_VERSION || (rosterVersion === S15_V104_ROSTER_VERSION || (rosterVersion === S15_V105_ROSTER_VERSION || (rosterVersion === S15_V106_ROSTER_VERSION || (rosterVersion === S15_V107_ROSTER_VERSION || (rosterVersion === S15_V108_ROSTER_VERSION || (rosterVersion === S15_V109_ROSTER_VERSION || (rosterVersion === S15_V110_ROSTER_VERSION || (rosterVersion === S15_V111_ROSTER_VERSION || (rosterVersion === S15_V112_ROSTER_VERSION || (rosterVersion === S15_V113_ROSTER_VERSION || (rosterVersion === S15_V114_ROSTER_VERSION || (rosterVersion === S15_V115_ROSTER_VERSION || (rosterVersion === S15_V116_ROSTER_VERSION || (rosterVersion === S15_V117_ROSTER_VERSION || (rosterVersion === S15_V118_ROSTER_VERSION || (rosterVersion === S15_V119_ROSTER_VERSION || (rosterVersion === S15_V120_ROSTER_VERSION || (rosterVersion === S15_V121_ROSTER_VERSION || (rosterVersion === S15_V122_ROSTER_VERSION || (rosterVersion === S15_V123_ROSTER_VERSION || (rosterVersion === S15_V124_ROSTER_VERSION || (rosterVersion === S15_V125_ROSTER_VERSION || (rosterVersion === S15_V126_ROSTER_VERSION || (rosterVersion === S15_V127_ROSTER_VERSION || (rosterVersion === S15_V128_ROSTER_VERSION || (rosterVersion === S15_V129_ROSTER_VERSION || (rosterVersion === S15_V130_ROSTER_VERSION || (rosterVersion === S15_V131_ROSTER_VERSION || (rosterVersion === S15_V132_ROSTER_VERSION || (rosterVersion === S15_V133_ROSTER_VERSION || (rosterVersion === S15_V134_ROSTER_VERSION || (rosterVersion === S15_V135_ROSTER_VERSION || (rosterVersion === S15_V136_ROSTER_VERSION || (rosterVersion === S15_V137_ROSTER_VERSION || (rosterVersion === S15_V138_ROSTER_VERSION || (rosterVersion === S15_V139_ROSTER_VERSION || (rosterVersion === S15_V140_ROSTER_VERSION || (rosterVersion === S15_V141_ROSTER_VERSION || (rosterVersion === S15_V142_ROSTER_VERSION || hasV143Rules(rosterVersion)))))))))))))))))))))))))))))))))))))))))))))))?[S15_SEAFOOD_STEW_ID]:[]),...((rosterVersion===S15_V98_ROSTER_VERSION||(rosterVersion===S15_V99_ROSTER_VERSION||(rosterVersion===S15_V100_ROSTER_VERSION || (rosterVersion===S15_V101_ROSTER_VERSION || (rosterVersion === S15_V102_ROSTER_VERSION || (rosterVersion === S15_V103_ROSTER_VERSION || (rosterVersion === S15_V104_ROSTER_VERSION || (rosterVersion === S15_V105_ROSTER_VERSION || (rosterVersion === S15_V106_ROSTER_VERSION || (rosterVersion === S15_V107_ROSTER_VERSION || (rosterVersion === S15_V108_ROSTER_VERSION || (rosterVersion === S15_V109_ROSTER_VERSION || (rosterVersion === S15_V110_ROSTER_VERSION || (rosterVersion === S15_V111_ROSTER_VERSION || (rosterVersion === S15_V112_ROSTER_VERSION || (rosterVersion === S15_V113_ROSTER_VERSION || (rosterVersion === S15_V114_ROSTER_VERSION || (rosterVersion === S15_V115_ROSTER_VERSION || (rosterVersion === S15_V116_ROSTER_VERSION || (rosterVersion === S15_V117_ROSTER_VERSION || (rosterVersion === S15_V118_ROSTER_VERSION || (rosterVersion === S15_V119_ROSTER_VERSION || (rosterVersion === S15_V120_ROSTER_VERSION || (rosterVersion === S15_V121_ROSTER_VERSION || (rosterVersion === S15_V122_ROSTER_VERSION || (rosterVersion === S15_V123_ROSTER_VERSION || (rosterVersion === S15_V124_ROSTER_VERSION || (rosterVersion === S15_V125_ROSTER_VERSION || (rosterVersion === S15_V126_ROSTER_VERSION || (rosterVersion === S15_V127_ROSTER_VERSION || (rosterVersion === S15_V128_ROSTER_VERSION || (rosterVersion === S15_V129_ROSTER_VERSION || (rosterVersion === S15_V130_ROSTER_VERSION || (rosterVersion === S15_V131_ROSTER_VERSION || (rosterVersion === S15_V132_ROSTER_VERSION || (rosterVersion === S15_V133_ROSTER_VERSION || (rosterVersion === S15_V134_ROSTER_VERSION || (rosterVersion === S15_V135_ROSTER_VERSION || (rosterVersion === S15_V136_ROSTER_VERSION || (rosterVersion === S15_V137_ROSTER_VERSION || (rosterVersion === S15_V138_ROSTER_VERSION || (rosterVersion === S15_V139_ROSTER_VERSION || (rosterVersion === S15_V140_ROSTER_VERSION || (rosterVersion === S15_V141_ROSTER_VERSION || (rosterVersion === S15_V142_ROSTER_VERSION || hasV143Rules(rosterVersion))))))))))))))))))))))))))))))))))))))))))))))?[S15_METHODICAL_MADNESS_ID]:[])],
    excluded:[...(hasV190Rules(rosterVersion)?[]:[S15_TUMULTUOUS_GROWTH_ID]),...(hasV189Rules(rosterVersion)?[]:[S15_FOREST_BOUNTY_ID]),...(hasV161Rules(rosterVersion)?[]:[S15_WINNERS_BREAD_ID]),...(hasV159Rules(rosterVersion)?[]:[S15_CORRUPTED_COIN_ID]),...((rosterVersion === S15_V133_ROSTER_VERSION || (rosterVersion === S15_V134_ROSTER_VERSION || (rosterVersion === S15_V135_ROSTER_VERSION || (rosterVersion === S15_V136_ROSTER_VERSION || (rosterVersion === S15_V137_ROSTER_VERSION || (rosterVersion === S15_V138_ROSTER_VERSION || (rosterVersion === S15_V139_ROSTER_VERSION || (rosterVersion === S15_V140_ROSTER_VERSION || (rosterVersion === S15_V141_ROSTER_VERSION || (rosterVersion === S15_V142_ROSTER_VERSION || hasV143Rules(rosterVersion)))))))))))?[]:S15_V133_TAVERN_SPELLS.map(s=>s.id)),...((rosterVersion === S15_V115_ROSTER_VERSION || (rosterVersion === S15_V116_ROSTER_VERSION || (rosterVersion === S15_V117_ROSTER_VERSION || (rosterVersion === S15_V118_ROSTER_VERSION || (rosterVersion === S15_V119_ROSTER_VERSION || (rosterVersion === S15_V120_ROSTER_VERSION || (rosterVersion === S15_V121_ROSTER_VERSION || (rosterVersion === S15_V122_ROSTER_VERSION || (rosterVersion === S15_V123_ROSTER_VERSION || (rosterVersion === S15_V124_ROSTER_VERSION || (rosterVersion === S15_V125_ROSTER_VERSION || (rosterVersion === S15_V126_ROSTER_VERSION || (rosterVersion === S15_V127_ROSTER_VERSION || (rosterVersion === S15_V128_ROSTER_VERSION || (rosterVersion === S15_V129_ROSTER_VERSION || (rosterVersion === S15_V130_ROSTER_VERSION || (rosterVersion === S15_V131_ROSTER_VERSION || (rosterVersion === S15_V132_ROSTER_VERSION || (rosterVersion === S15_V133_ROSTER_VERSION || (rosterVersion === S15_V134_ROSTER_VERSION || (rosterVersion === S15_V135_ROSTER_VERSION || (rosterVersion === S15_V136_ROSTER_VERSION || (rosterVersion === S15_V137_ROSTER_VERSION || (rosterVersion === S15_V138_ROSTER_VERSION || (rosterVersion === S15_V139_ROSTER_VERSION || (rosterVersion === S15_V140_ROSTER_VERSION || (rosterVersion === S15_V141_ROSTER_VERSION || (rosterVersion === S15_V142_ROSTER_VERSION || hasV143Rules(rosterVersion)))))))))))))))))))))))))))))?[]:[S15_COMMAND_ELEMENTS_ID]),...((rosterVersion === S15_V114_ROSTER_VERSION || (rosterVersion === S15_V115_ROSTER_VERSION || (rosterVersion === S15_V116_ROSTER_VERSION || (rosterVersion === S15_V117_ROSTER_VERSION || (rosterVersion === S15_V118_ROSTER_VERSION || (rosterVersion === S15_V119_ROSTER_VERSION || (rosterVersion === S15_V120_ROSTER_VERSION || (rosterVersion === S15_V121_ROSTER_VERSION || (rosterVersion === S15_V122_ROSTER_VERSION || (rosterVersion === S15_V123_ROSTER_VERSION || (rosterVersion === S15_V124_ROSTER_VERSION || (rosterVersion === S15_V125_ROSTER_VERSION || (rosterVersion === S15_V126_ROSTER_VERSION || (rosterVersion === S15_V127_ROSTER_VERSION || (rosterVersion === S15_V128_ROSTER_VERSION || (rosterVersion === S15_V129_ROSTER_VERSION || (rosterVersion === S15_V130_ROSTER_VERSION || (rosterVersion === S15_V131_ROSTER_VERSION || (rosterVersion === S15_V132_ROSTER_VERSION || (rosterVersion === S15_V133_ROSTER_VERSION || (rosterVersion === S15_V134_ROSTER_VERSION || (rosterVersion === S15_V135_ROSTER_VERSION || (rosterVersion === S15_V136_ROSTER_VERSION || (rosterVersion === S15_V137_ROSTER_VERSION || (rosterVersion === S15_V138_ROSTER_VERSION || (rosterVersion === S15_V139_ROSTER_VERSION || (rosterVersion === S15_V140_ROSTER_VERSION || (rosterVersion === S15_V141_ROSTER_VERSION || (rosterVersion === S15_V142_ROSTER_VERSION || hasV143Rules(rosterVersion))))))))))))))))))))))))))))))?[]:[S15_INVOCATION_FIRE_ID,S15_INVOCATION_AIR_ID]),...((rosterVersion === S15_V113_ROSTER_VERSION || (rosterVersion === S15_V114_ROSTER_VERSION || (rosterVersion === S15_V115_ROSTER_VERSION || (rosterVersion === S15_V116_ROSTER_VERSION || (rosterVersion === S15_V117_ROSTER_VERSION || (rosterVersion === S15_V118_ROSTER_VERSION || (rosterVersion === S15_V119_ROSTER_VERSION || (rosterVersion === S15_V120_ROSTER_VERSION || (rosterVersion === S15_V121_ROSTER_VERSION || (rosterVersion === S15_V122_ROSTER_VERSION || (rosterVersion === S15_V123_ROSTER_VERSION || (rosterVersion === S15_V124_ROSTER_VERSION || (rosterVersion === S15_V125_ROSTER_VERSION || (rosterVersion === S15_V126_ROSTER_VERSION || (rosterVersion === S15_V127_ROSTER_VERSION || (rosterVersion === S15_V128_ROSTER_VERSION || (rosterVersion === S15_V129_ROSTER_VERSION || (rosterVersion === S15_V130_ROSTER_VERSION || (rosterVersion === S15_V131_ROSTER_VERSION || (rosterVersion === S15_V132_ROSTER_VERSION || (rosterVersion === S15_V133_ROSTER_VERSION || (rosterVersion === S15_V134_ROSTER_VERSION || (rosterVersion === S15_V135_ROSTER_VERSION || (rosterVersion === S15_V136_ROSTER_VERSION || (rosterVersion === S15_V137_ROSTER_VERSION || (rosterVersion === S15_V138_ROSTER_VERSION || (rosterVersion === S15_V139_ROSTER_VERSION || (rosterVersion === S15_V140_ROSTER_VERSION || (rosterVersion === S15_V141_ROSTER_VERSION || (rosterVersion === S15_V142_ROSTER_VERSION || hasV143Rules(rosterVersion)))))))))))))))))))))))))))))))?[]:[S15_INVOCATION_EARTH_ID,S15_INVOCATION_WATER_ID]),...((rosterVersion === S15_V111_ROSTER_VERSION || (rosterVersion === S15_V112_ROSTER_VERSION || (rosterVersion === S15_V113_ROSTER_VERSION || (rosterVersion === S15_V114_ROSTER_VERSION || (rosterVersion === S15_V115_ROSTER_VERSION || (rosterVersion === S15_V116_ROSTER_VERSION || (rosterVersion === S15_V117_ROSTER_VERSION || (rosterVersion === S15_V118_ROSTER_VERSION || (rosterVersion === S15_V119_ROSTER_VERSION || (rosterVersion === S15_V120_ROSTER_VERSION || (rosterVersion === S15_V121_ROSTER_VERSION || (rosterVersion === S15_V122_ROSTER_VERSION || (rosterVersion === S15_V123_ROSTER_VERSION || (rosterVersion === S15_V124_ROSTER_VERSION || (rosterVersion === S15_V125_ROSTER_VERSION || (rosterVersion === S15_V126_ROSTER_VERSION || (rosterVersion === S15_V127_ROSTER_VERSION || (rosterVersion === S15_V128_ROSTER_VERSION || (rosterVersion === S15_V129_ROSTER_VERSION || (rosterVersion === S15_V130_ROSTER_VERSION || (rosterVersion === S15_V131_ROSTER_VERSION || (rosterVersion === S15_V132_ROSTER_VERSION || (rosterVersion === S15_V133_ROSTER_VERSION || (rosterVersion === S15_V134_ROSTER_VERSION || (rosterVersion === S15_V135_ROSTER_VERSION || (rosterVersion === S15_V136_ROSTER_VERSION || (rosterVersion === S15_V137_ROSTER_VERSION || (rosterVersion === S15_V138_ROSTER_VERSION || (rosterVersion === S15_V139_ROSTER_VERSION || (rosterVersion === S15_V140_ROSTER_VERSION || (rosterVersion === S15_V141_ROSTER_VERSION || (rosterVersion === S15_V142_ROSTER_VERSION || hasV143Rules(rosterVersion)))))))))))))))))))))))))))))))))?[]:[S15_WEAPONS_FORGE_ID]),...S15_SPELL_REPLACEMENTS.map(row=>spellReplacementIsActive(row,rosterVersion)?row.oldId:row.newId),...(rosterVersion===S15_V90_ROSTER_VERSION||rosterVersion===S15_V91_ROSTER_VERSION||rosterVersion===S15_V92_ROSTER_VERSION||rosterVersion===S15_V93_ROSTER_VERSION||rosterVersion===S15_V94_ROSTER_VERSION||(rosterVersion===S15_V95_ROSTER_VERSION||(rosterVersion===S15_V96_ROSTER_VERSION||(rosterVersion===S15_V97_ROSTER_VERSION||(rosterVersion===S15_V98_ROSTER_VERSION||(rosterVersion===S15_V99_ROSTER_VERSION||(rosterVersion===S15_V100_ROSTER_VERSION || (rosterVersion===S15_V101_ROSTER_VERSION || (rosterVersion === S15_V102_ROSTER_VERSION || (rosterVersion === S15_V103_ROSTER_VERSION || (rosterVersion === S15_V104_ROSTER_VERSION || (rosterVersion === S15_V105_ROSTER_VERSION || (rosterVersion === S15_V106_ROSTER_VERSION || (rosterVersion === S15_V107_ROSTER_VERSION || (rosterVersion === S15_V108_ROSTER_VERSION || (rosterVersion === S15_V109_ROSTER_VERSION || (rosterVersion === S15_V110_ROSTER_VERSION || (rosterVersion === S15_V111_ROSTER_VERSION || (rosterVersion === S15_V112_ROSTER_VERSION || (rosterVersion === S15_V113_ROSTER_VERSION || (rosterVersion === S15_V114_ROSTER_VERSION || (rosterVersion === S15_V115_ROSTER_VERSION || (rosterVersion === S15_V116_ROSTER_VERSION || (rosterVersion === S15_V117_ROSTER_VERSION || (rosterVersion === S15_V118_ROSTER_VERSION || (rosterVersion === S15_V119_ROSTER_VERSION || (rosterVersion === S15_V120_ROSTER_VERSION || (rosterVersion === S15_V121_ROSTER_VERSION || (rosterVersion === S15_V122_ROSTER_VERSION || (rosterVersion === S15_V123_ROSTER_VERSION || (rosterVersion === S15_V124_ROSTER_VERSION || (rosterVersion === S15_V125_ROSTER_VERSION || (rosterVersion === S15_V126_ROSTER_VERSION || (rosterVersion === S15_V127_ROSTER_VERSION || (rosterVersion === S15_V128_ROSTER_VERSION || (rosterVersion === S15_V129_ROSTER_VERSION || (rosterVersion === S15_V130_ROSTER_VERSION || (rosterVersion === S15_V131_ROSTER_VERSION || (rosterVersion === S15_V132_ROSTER_VERSION || (rosterVersion === S15_V133_ROSTER_VERSION || (rosterVersion === S15_V134_ROSTER_VERSION || (rosterVersion === S15_V135_ROSTER_VERSION || (rosterVersion === S15_V136_ROSTER_VERSION || (rosterVersion === S15_V137_ROSTER_VERSION || (rosterVersion === S15_V138_ROSTER_VERSION || (rosterVersion === S15_V139_ROSTER_VERSION || (rosterVersion === S15_V140_ROSTER_VERSION || (rosterVersion === S15_V141_ROSTER_VERSION || (rosterVersion === S15_V142_ROSTER_VERSION || hasV143Rules(rosterVersion)))))))))))))))))))))))))))))))))))))))))))))))))?[]:[S15_GOLDRINN_BLESSING_ID]),...((rosterVersion===S15_V95_ROSTER_VERSION||(rosterVersion===S15_V96_ROSTER_VERSION||(rosterVersion===S15_V97_ROSTER_VERSION||(rosterVersion===S15_V98_ROSTER_VERSION||(rosterVersion===S15_V99_ROSTER_VERSION||(rosterVersion===S15_V100_ROSTER_VERSION || (rosterVersion===S15_V101_ROSTER_VERSION || (rosterVersion === S15_V102_ROSTER_VERSION || (rosterVersion === S15_V103_ROSTER_VERSION || (rosterVersion === S15_V104_ROSTER_VERSION || (rosterVersion === S15_V105_ROSTER_VERSION || (rosterVersion === S15_V106_ROSTER_VERSION || (rosterVersion === S15_V107_ROSTER_VERSION || (rosterVersion === S15_V108_ROSTER_VERSION || (rosterVersion === S15_V109_ROSTER_VERSION || (rosterVersion === S15_V110_ROSTER_VERSION || (rosterVersion === S15_V111_ROSTER_VERSION || (rosterVersion === S15_V112_ROSTER_VERSION || (rosterVersion === S15_V113_ROSTER_VERSION || (rosterVersion === S15_V114_ROSTER_VERSION || (rosterVersion === S15_V115_ROSTER_VERSION || (rosterVersion === S15_V116_ROSTER_VERSION || (rosterVersion === S15_V117_ROSTER_VERSION || (rosterVersion === S15_V118_ROSTER_VERSION || (rosterVersion === S15_V119_ROSTER_VERSION || (rosterVersion === S15_V120_ROSTER_VERSION || (rosterVersion === S15_V121_ROSTER_VERSION || (rosterVersion === S15_V122_ROSTER_VERSION || (rosterVersion === S15_V123_ROSTER_VERSION || (rosterVersion === S15_V124_ROSTER_VERSION || (rosterVersion === S15_V125_ROSTER_VERSION || (rosterVersion === S15_V126_ROSTER_VERSION || (rosterVersion === S15_V127_ROSTER_VERSION || (rosterVersion === S15_V128_ROSTER_VERSION || (rosterVersion === S15_V129_ROSTER_VERSION || (rosterVersion === S15_V130_ROSTER_VERSION || (rosterVersion === S15_V131_ROSTER_VERSION || (rosterVersion === S15_V132_ROSTER_VERSION || (rosterVersion === S15_V133_ROSTER_VERSION || (rosterVersion === S15_V134_ROSTER_VERSION || (rosterVersion === S15_V135_ROSTER_VERSION || (rosterVersion === S15_V136_ROSTER_VERSION || (rosterVersion === S15_V137_ROSTER_VERSION || (rosterVersion === S15_V138_ROSTER_VERSION || (rosterVersion === S15_V139_ROSTER_VERSION || (rosterVersion === S15_V140_ROSTER_VERSION || (rosterVersion === S15_V141_ROSTER_VERSION || (rosterVersion === S15_V142_ROSTER_VERSION || hasV143Rules(rosterVersion)))))))))))))))))))))))))))))))))))))))))))))))))?[]:[S15_UNHOLY_RITUAL_ID]),...((rosterVersion===S15_V96_ROSTER_VERSION||(rosterVersion===S15_V97_ROSTER_VERSION||(rosterVersion===S15_V98_ROSTER_VERSION||(rosterVersion===S15_V99_ROSTER_VERSION||(rosterVersion===S15_V100_ROSTER_VERSION || (rosterVersion===S15_V101_ROSTER_VERSION || (rosterVersion === S15_V102_ROSTER_VERSION || (rosterVersion === S15_V103_ROSTER_VERSION || (rosterVersion === S15_V104_ROSTER_VERSION || (rosterVersion === S15_V105_ROSTER_VERSION || (rosterVersion === S15_V106_ROSTER_VERSION || (rosterVersion === S15_V107_ROSTER_VERSION || (rosterVersion === S15_V108_ROSTER_VERSION || (rosterVersion === S15_V109_ROSTER_VERSION || (rosterVersion === S15_V110_ROSTER_VERSION || (rosterVersion === S15_V111_ROSTER_VERSION || (rosterVersion === S15_V112_ROSTER_VERSION || (rosterVersion === S15_V113_ROSTER_VERSION || (rosterVersion === S15_V114_ROSTER_VERSION || (rosterVersion === S15_V115_ROSTER_VERSION || (rosterVersion === S15_V116_ROSTER_VERSION || (rosterVersion === S15_V117_ROSTER_VERSION || (rosterVersion === S15_V118_ROSTER_VERSION || (rosterVersion === S15_V119_ROSTER_VERSION || (rosterVersion === S15_V120_ROSTER_VERSION || (rosterVersion === S15_V121_ROSTER_VERSION || (rosterVersion === S15_V122_ROSTER_VERSION || (rosterVersion === S15_V123_ROSTER_VERSION || (rosterVersion === S15_V124_ROSTER_VERSION || (rosterVersion === S15_V125_ROSTER_VERSION || (rosterVersion === S15_V126_ROSTER_VERSION || (rosterVersion === S15_V127_ROSTER_VERSION || (rosterVersion === S15_V128_ROSTER_VERSION || (rosterVersion === S15_V129_ROSTER_VERSION || (rosterVersion === S15_V130_ROSTER_VERSION || (rosterVersion === S15_V131_ROSTER_VERSION || (rosterVersion === S15_V132_ROSTER_VERSION || (rosterVersion === S15_V133_ROSTER_VERSION || (rosterVersion === S15_V134_ROSTER_VERSION || (rosterVersion === S15_V135_ROSTER_VERSION || (rosterVersion === S15_V136_ROSTER_VERSION || (rosterVersion === S15_V137_ROSTER_VERSION || (rosterVersion === S15_V138_ROSTER_VERSION || (rosterVersion === S15_V139_ROSTER_VERSION || (rosterVersion === S15_V140_ROSTER_VERSION || (rosterVersion === S15_V141_ROSTER_VERSION || (rosterVersion === S15_V142_ROSTER_VERSION || hasV143Rules(rosterVersion))))))))))))))))))))))))))))))))))))))))))))))))?[]:[S15_REPAIR_JOB_ID]),...((rosterVersion===S15_V97_ROSTER_VERSION||(rosterVersion===S15_V98_ROSTER_VERSION||(rosterVersion===S15_V99_ROSTER_VERSION||(rosterVersion===S15_V100_ROSTER_VERSION || (rosterVersion===S15_V101_ROSTER_VERSION || (rosterVersion === S15_V102_ROSTER_VERSION || (rosterVersion === S15_V103_ROSTER_VERSION || (rosterVersion === S15_V104_ROSTER_VERSION || (rosterVersion === S15_V105_ROSTER_VERSION || (rosterVersion === S15_V106_ROSTER_VERSION || (rosterVersion === S15_V107_ROSTER_VERSION || (rosterVersion === S15_V108_ROSTER_VERSION || (rosterVersion === S15_V109_ROSTER_VERSION || (rosterVersion === S15_V110_ROSTER_VERSION || (rosterVersion === S15_V111_ROSTER_VERSION || (rosterVersion === S15_V112_ROSTER_VERSION || (rosterVersion === S15_V113_ROSTER_VERSION || (rosterVersion === S15_V114_ROSTER_VERSION || (rosterVersion === S15_V115_ROSTER_VERSION || (rosterVersion === S15_V116_ROSTER_VERSION || (rosterVersion === S15_V117_ROSTER_VERSION || (rosterVersion === S15_V118_ROSTER_VERSION || (rosterVersion === S15_V119_ROSTER_VERSION || (rosterVersion === S15_V120_ROSTER_VERSION || (rosterVersion === S15_V121_ROSTER_VERSION || (rosterVersion === S15_V122_ROSTER_VERSION || (rosterVersion === S15_V123_ROSTER_VERSION || (rosterVersion === S15_V124_ROSTER_VERSION || (rosterVersion === S15_V125_ROSTER_VERSION || (rosterVersion === S15_V126_ROSTER_VERSION || (rosterVersion === S15_V127_ROSTER_VERSION || (rosterVersion === S15_V128_ROSTER_VERSION || (rosterVersion === S15_V129_ROSTER_VERSION || (rosterVersion === S15_V130_ROSTER_VERSION || (rosterVersion === S15_V131_ROSTER_VERSION || (rosterVersion === S15_V132_ROSTER_VERSION || (rosterVersion === S15_V133_ROSTER_VERSION || (rosterVersion === S15_V134_ROSTER_VERSION || (rosterVersion === S15_V135_ROSTER_VERSION || (rosterVersion === S15_V136_ROSTER_VERSION || (rosterVersion === S15_V137_ROSTER_VERSION || (rosterVersion === S15_V138_ROSTER_VERSION || (rosterVersion === S15_V139_ROSTER_VERSION || (rosterVersion === S15_V140_ROSTER_VERSION || (rosterVersion === S15_V141_ROSTER_VERSION || (rosterVersion === S15_V142_ROSTER_VERSION || hasV143Rules(rosterVersion)))))))))))))))))))))))))))))))))))))))))))))))?[]:[S15_SEAFOOD_STEW_ID]),...((rosterVersion===S15_V98_ROSTER_VERSION||(rosterVersion===S15_V99_ROSTER_VERSION||(rosterVersion===S15_V100_ROSTER_VERSION || (rosterVersion===S15_V101_ROSTER_VERSION || (rosterVersion === S15_V102_ROSTER_VERSION || (rosterVersion === S15_V103_ROSTER_VERSION || (rosterVersion === S15_V104_ROSTER_VERSION || (rosterVersion === S15_V105_ROSTER_VERSION || (rosterVersion === S15_V106_ROSTER_VERSION || (rosterVersion === S15_V107_ROSTER_VERSION || (rosterVersion === S15_V108_ROSTER_VERSION || (rosterVersion === S15_V109_ROSTER_VERSION || (rosterVersion === S15_V110_ROSTER_VERSION || (rosterVersion === S15_V111_ROSTER_VERSION || (rosterVersion === S15_V112_ROSTER_VERSION || (rosterVersion === S15_V113_ROSTER_VERSION || (rosterVersion === S15_V114_ROSTER_VERSION || (rosterVersion === S15_V115_ROSTER_VERSION || (rosterVersion === S15_V116_ROSTER_VERSION || (rosterVersion === S15_V117_ROSTER_VERSION || (rosterVersion === S15_V118_ROSTER_VERSION || (rosterVersion === S15_V119_ROSTER_VERSION || (rosterVersion === S15_V120_ROSTER_VERSION || (rosterVersion === S15_V121_ROSTER_VERSION || (rosterVersion === S15_V122_ROSTER_VERSION || (rosterVersion === S15_V123_ROSTER_VERSION || (rosterVersion === S15_V124_ROSTER_VERSION || (rosterVersion === S15_V125_ROSTER_VERSION || (rosterVersion === S15_V126_ROSTER_VERSION || (rosterVersion === S15_V127_ROSTER_VERSION || (rosterVersion === S15_V128_ROSTER_VERSION || (rosterVersion === S15_V129_ROSTER_VERSION || (rosterVersion === S15_V130_ROSTER_VERSION || (rosterVersion === S15_V131_ROSTER_VERSION || (rosterVersion === S15_V132_ROSTER_VERSION || (rosterVersion === S15_V133_ROSTER_VERSION || (rosterVersion === S15_V134_ROSTER_VERSION || (rosterVersion === S15_V135_ROSTER_VERSION || (rosterVersion === S15_V136_ROSTER_VERSION || (rosterVersion === S15_V137_ROSTER_VERSION || (rosterVersion === S15_V138_ROSTER_VERSION || (rosterVersion === S15_V139_ROSTER_VERSION || (rosterVersion === S15_V140_ROSTER_VERSION || (rosterVersion === S15_V141_ROSTER_VERSION || (rosterVersion === S15_V142_ROSTER_VERSION || hasV143Rules(rosterVersion))))))))))))))))))))))))))))))))))))))))))))))?[]:[S15_METHODICAL_MADNESS_ID])],
  };
}

export function tavernSpellIdForRoster(id:string,rosterVersion:string):string{
  const generated=S15_V150_GENERATED_ONLY_PRINTS.find(row=>row.oldId===id||row.newId===id);
  if(generated)return hasV150Rules(rosterVersion)?generated.newId:generated.oldId;
  const row=S15_SPELL_REPLACEMENTS.find(row=>row.oldId===id||row.newId===id);
  return row ? (spellReplacementIsActive(row,rosterVersion)?row.newId:row.oldId) : id;
}

const V150_GENERATED_SPELLS: readonly TavernSpellDefinition[] = Object.freeze([
  {...TAVERN_SPELL_DEFINITIONS.find(d=>d.id==="tavern-spell-slaughter")!, id:S15_BUTCHERING_ID,
    cost:3, tier:5, description:"消灭一个友方亡灵。在本局对战中，你的亡灵拥有+8攻击力（无论它们在哪）。"},
  {...TAVERN_SPELL_DEFINITIONS.find(d=>d.id==="tavern-spell-blood-gem-barrage")!, id:S15_BLOOD_GEM_BARRAGE_ID,
    cost:1, tier:4, description:"在本局对战中，在酒馆刷新后，使其中的随从获得+2/+2的鲜血宝石。"},
]);
const TAVERN_SPELL_BY_ID = new Map<string, TavernSpellDefinition>(
  [
    ...FROSTLAMP_TAVERN_SPELL_DEFINITIONS,
    ...S15_V61_TAVERN_SPELL_DEFINITIONS,
    ...S15_V62_TAVERN_SPELL_DEFINITIONS,
    ...S15_V102_TAVERN_SPELL_DEFINITIONS,
    S15_GOLDRINN_BLESSING,
    S15_UNHOLY_RITUAL,
    S15_REPAIR_JOB,
    S15_SEAFOOD_STEW,
    S15_METHODICAL_MADNESS,
    S15_WEAPONS_FORGE,
    ...S15_V113_TAVERN_SPELLS,
    ...S15_V114_TAVERN_SPELLS,
    ...S15_V115_TAVERN_SPELLS,
    ...S15_V133_TAVERN_SPELLS,
    ...V150_GENERATED_SPELLS,
    S15_CORRUPTED_COIN,
    S15_WINNERS_BREAD,
    ...V179_TAVERN_SPELL_DEFINITIONS,
    ...V180_TAVERN_SPELL_DEFINITIONS,
    S15_FOREST_BOUNTY,
    S15_TUMULTUOUS_GROWTH,
    ...SYSTEM_TAVERN_SPELL_DEFINITIONS,
  ].map((definition) => [definition.id, definition]),
);

/** All registered definitions, including rotated and generated spells, for local art caching. */
export function registeredTavernSpellDefinitions():readonly TavernSpellDefinition[]{
  return [...TAVERN_SPELL_BY_ID.values()];
}

export function getTavernSpellDefinition(
  definitionId: string,
): TavernSpellDefinition {
  const definition = TAVERN_SPELL_BY_ID.get(definitionId);
  if (!definition) {
    throw new Error(`Unknown Tavern Spell definition: ${definitionId}`);
  }
  return definition;
}

export function isTavernSpellDefinitionId(
  definitionId: string,
): boolean {
  return TAVERN_SPELL_BY_ID.has(definitionId);
}

export function tavernSpellIsAvailable(
  spell: TavernSpellDefinition | TavernSpellInstance,
  activeTribes: readonly Tribe[],
): boolean {
  const definition =
    "kind" in spell
      ? getTavernSpellDefinition(spell.definitionId)
      : spell;
  const associatedTribes = definition.associatedTribes ?? [];
  return (
    associatedTribes.length === 0 ||
    associatedTribes.some((tribe) => activeTribes.includes(tribe))
  );
}

export function tavernSpellPurchaseCurrency(
  spell: TavernSpellDefinition | TavernSpellInstance,
): "gold" | "health" {
  const definition =
    "kind" in spell
      ? getTavernSpellDefinition(spell.definitionId)
      : spell;
  return definition.purchaseCurrency ?? "gold";
}

export function tavernSpellNeedsTarget(
  spell: TavernSpellDefinition | TavernSpellInstance,
): boolean {
  const target =
    "kind" in spell
      ? getTavernSpellDefinition(spell.definitionId).target
      : spell.target;
  return target !== "none";
}

export function tavernSpellCanTargetShop(
  spell: TavernSpellDefinition | TavernSpellInstance,
): boolean {
  const target =
    "kind" in spell
      ? getTavernSpellDefinition(spell.definitionId).target
      : spell.target;
  return target === "anyMinion";
}
