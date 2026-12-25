/** Reproducible compatibility smokes, not independent AI promotion tests.
 * These diagnostic seeds are permanently excluded from benchmark selection.
 * Default reproduces the v53 smoke; --v54 and --v55 select later fixed batches.
 */
import { createAiLateGameBenchmarkGame, aiLateGamePoolIdentity } from "./benchmark-ai-late-game.ts";
import { advanceHeadlessGame } from "../lib/game/engine.ts";
import { tavernSpellRotationEligibility } from "../lib/game/tavern-spells.ts";
import { getAiStrategyProfile } from "../lib/game/ai.ts";
import { S15_V116_ROSTER_VERSION, S15_V115_ROSTER_VERSION, S15_V114_ROSTER_VERSION, S15_V113_ROSTER_VERSION, S15_V112_ROSTER_VERSION, S15_V111_ROSTER_VERSION, S15_V110_ROSTER_VERSION, S15_V109_ROSTER_VERSION, S15_V108_ROSTER_VERSION, S15_V107_ROSTER_VERSION, S15_V106_ROSTER_VERSION, S15_V105_ROSTER_VERSION, S15_V104_ROSTER_VERSION, S15_V103_ROSTER_VERSION, S15_V102_ROSTER_VERSION, S15_V101_ROSTER_VERSION, S15_V100_ROSTER_VERSION, S15_V99_ROSTER_VERSION, S15_V98_ROSTER_VERSION, S15_V97_ROSTER_VERSION, S15_V96_ROSTER_VERSION, S15_V53_ROSTER_VERSION, S15_V54_ROSTER_VERSION, S15_V55_ROSTER_VERSION, S15_V56_ROSTER_VERSION, S15_V57_ROSTER_VERSION, S15_V58_ROSTER_VERSION, S15_V59_ROSTER_VERSION, S15_V60_ROSTER_VERSION, S15_V61_ROSTER_VERSION, S15_V62_ROSTER_VERSION, S15_V63_ROSTER_VERSION, S15_V64_ROSTER_VERSION, S15_V65_ROSTER_VERSION, S15_V66_ROSTER_VERSION, S15_V67_ROSTER_VERSION, S15_V68_ROSTER_VERSION, S15_V69_ROSTER_VERSION, S15_V70_ROSTER_VERSION, S15_V71_ROSTER_VERSION, S15_V72_ROSTER_VERSION, S15_V73_ROSTER_VERSION, S15_V74_ROSTER_VERSION, S15_V75_ROSTER_VERSION, S15_V76_ROSTER_VERSION, S15_V77_ROSTER_VERSION, S15_V78_ROSTER_VERSION, S15_V79_ROSTER_VERSION, S15_V80_ROSTER_VERSION, S15_V81_ROSTER_VERSION, S15_V82_ROSTER_VERSION, S15_V83_ROSTER_VERSION, S15_V84_ROSTER_VERSION, S15_V85_ROSTER_VERSION, S15_V86_ROSTER_VERSION, S15_V87_ROSTER_VERSION, S15_V88_ROSTER_VERSION, S15_V89_ROSTER_VERSION, S15_V90_ROSTER_VERSION, S15_V91_ROSTER_VERSION, S15_V92_ROSTER_VERSION, S15_V93_ROSTER_VERSION, S15_V94_ROSTER_VERSION, S15_V95_ROSTER_VERSION, rosterRotationEligibility } from "../lib/game/content.ts";

const v54 = process.argv.includes("--v54");
const v55 = process.argv.includes("--v55");
const v56 = process.argv.includes("--v56");
const v57 = process.argv.includes("--v57");
const v58 = process.argv.includes("--v58");
const v59 = process.argv.includes("--v59");
const v60 = process.argv.includes("--v60");
const v61 = process.argv.includes("--v61");
const v62 = process.argv.includes("--v62");
const v63 = process.argv.includes("--v63");
const v64 = process.argv.includes("--v64");
const v65 = process.argv.includes("--v65");
const v66 = process.argv.includes("--v66");
const v67 = process.argv.includes("--v67");
const v68 = process.argv.includes("--v68");
const v69 = process.argv.includes("--v69");
const v70 = process.argv.includes("--v70");
const v71 = process.argv.includes("--v71");
const v72 = process.argv.includes("--v72");
const v73 = process.argv.includes("--v73");
const v74 = process.argv.includes("--v74");
const v75 = process.argv.includes("--v75");
const v76 = process.argv.includes("--v76");
const v77 = process.argv.includes("--v77");
const v78 = process.argv.includes("--v78");
const v79 = process.argv.includes("--v79");
const v80 = process.argv.includes("--v80");
const v81 = process.argv.includes("--v81");
const v82 = process.argv.includes("--v82");
const v83 = process.argv.includes("--v83");
const v84 = process.argv.includes("--v84");
const v85 = process.argv.includes("--v85");
const v86 = process.argv.includes("--v86");
const v87 = process.argv.includes("--v87");
const v88 = process.argv.includes("--v88");
const v89 = process.argv.includes("--v89");
const v90 = process.argv.includes("--v90");
const v91 = process.argv.includes("--v91");
const v92 = process.argv.includes("--v92");
const v93=process.argv.includes("--v93");
const v94=process.argv.includes("--v94");
const v95=process.argv.includes("--v95");
const v96=process.argv.includes("--v96");
const v97=process.argv.includes("--v97");
const v98=process.argv.includes("--v98");
const v116=process.argv.includes("--v116");
const v115=process.argv.includes("--v115");
const v114=process.argv.includes("--v114");
const v113=process.argv.includes("--v113");
const v112=process.argv.includes("--v112");
const v111=process.argv.includes("--v111");
const v110=process.argv.includes("--v110");
const v109=process.argv.includes("--v109");
const v108=process.argv.includes("--v108");
const v107=process.argv.includes("--v107");
const v106=process.argv.includes("--v106");
const v105=process.argv.includes("--v105");
const v104=process.argv.includes("--v104");
const v103=process.argv.includes("--v103");
const v102=process.argv.includes("--v102");
const v101=process.argv.includes("--v101");
const v100=process.argv.includes("--v100");
const v99=process.argv.includes("--v99");
const version = v116 ? S15_V116_ROSTER_VERSION : v115 ? S15_V115_ROSTER_VERSION : v114 ? S15_V114_ROSTER_VERSION : v113 ? S15_V113_ROSTER_VERSION : v112 ? S15_V112_ROSTER_VERSION : v111 ? S15_V111_ROSTER_VERSION : v110 ? S15_V110_ROSTER_VERSION : v109 ? S15_V109_ROSTER_VERSION : v108 ? S15_V108_ROSTER_VERSION : v107 ? S15_V107_ROSTER_VERSION : v106 ? S15_V106_ROSTER_VERSION : v105 ? S15_V105_ROSTER_VERSION : v104 ? S15_V104_ROSTER_VERSION : v103 ? S15_V103_ROSTER_VERSION : v102 ? S15_V102_ROSTER_VERSION : v101 ? S15_V101_ROSTER_VERSION : v100 ? S15_V100_ROSTER_VERSION : v99 ? S15_V99_ROSTER_VERSION : v98 ? S15_V98_ROSTER_VERSION : v97 ? S15_V97_ROSTER_VERSION : v96 ? S15_V96_ROSTER_VERSION : v95 ? S15_V95_ROSTER_VERSION : v94 ? S15_V94_ROSTER_VERSION : v93 ? S15_V93_ROSTER_VERSION : v92 ? S15_V92_ROSTER_VERSION : v91 ? S15_V91_ROSTER_VERSION : v90 ? S15_V90_ROSTER_VERSION : v89 ? S15_V89_ROSTER_VERSION : v88 ? S15_V88_ROSTER_VERSION : v87 ? S15_V87_ROSTER_VERSION : v86 ? S15_V86_ROSTER_VERSION : v85 ? S15_V85_ROSTER_VERSION : v84 ? S15_V84_ROSTER_VERSION : v83 ? S15_V83_ROSTER_VERSION : v82 ? S15_V82_ROSTER_VERSION : v81 ? S15_V81_ROSTER_VERSION : v80 ? S15_V80_ROSTER_VERSION : v79 ? S15_V79_ROSTER_VERSION : v78 ? S15_V78_ROSTER_VERSION : v77 ? S15_V77_ROSTER_VERSION : v76 ? S15_V76_ROSTER_VERSION : v75 ? S15_V75_ROSTER_VERSION : v74 ? S15_V74_ROSTER_VERSION : v73 ? S15_V73_ROSTER_VERSION : v72 ? S15_V72_ROSTER_VERSION : v71 ? S15_V71_ROSTER_VERSION : v70 ? S15_V70_ROSTER_VERSION : v69 ? S15_V69_ROSTER_VERSION : v68 ? S15_V68_ROSTER_VERSION : v67 ? S15_V67_ROSTER_VERSION : v66 ? S15_V66_ROSTER_VERSION : v65 ? S15_V65_ROSTER_VERSION : v64 ? S15_V64_ROSTER_VERSION : v63 ? S15_V63_ROSTER_VERSION : v62 ? S15_V62_ROSTER_VERSION : v61 ? S15_V61_ROSTER_VERSION : v60 ? S15_V60_ROSTER_VERSION : v59 ? S15_V59_ROSTER_VERSION : v58 ? S15_V58_ROSTER_VERSION : v57 ? S15_V57_ROSTER_VERSION : v56 ? S15_V56_ROSTER_VERSION : v55 ? S15_V55_ROSTER_VERSION : v54 ? S15_V54_ROSTER_VERSION : S15_V53_ROSTER_VERSION;
const rules = aiLateGamePoolIdentity("frostlamp", version);
const eligibility = rosterRotationEligibility(version);
const ids = eligibility.required;
const excluded = new Set(eligibility.excluded);
const poolExcluded = new Set(eligibility.poolExcluded);
type Counts = Record<string, Record<"shop" | "board" | "hand", number>>;
const perProfile: Record<string, Counts> = {};
const spellEligibility=tavernSpellRotationEligibility(version);
const spellCounts=Object.fromEntries(spellEligibility.required.map(id=>[id,{shop:0,hand:0}]));
let completed = 0;
let truncated = 0;
let steps = 0;
const startSeed = v116 ? 101_450_001 : v115 ? 101_410_001 : v114 ? 101_380_001 : v113 ? 101_350_001 : v112 ? 101_320_001 : v111 ? 101_260_001 : v110 ? 101_230_001 : v109 ? 101_170_001 : v108 ? 101_130_001 : v107 ? 101_100_001 : v106 ? 101_070_001 : v105 ? 101_040_001 : v104 ? 100_990_001 : v103 ? 100_970_001 : v102 ? 100_910_001 : v101 ? 100_850_001 : v100 ? 100_650_001 : v99 ? 100_600_001 : v98 ? 100_560_001 : v97 ? 100_510_001 : v96 ? 100_460_001 : v95 ? 100_400_001 : v94 ? 100_370_001 : v93 ? 100_350_001 : v92 ? 100_270_001 : v91 ? 100_230_001 : v90 ? 100_190_001 : v89 ? 100_120_001 : v88 ? 100_020_001 : v87 ? 99_970_001 : v86 ? 99_920_001 : v85 ? 99_870_001 : v84 ? 99_820_001 : v83 ? 99_770_001 : v82 ? 99_720_001 : v81 ? 99_670_001 : v80 ? 99_620_001 : v79 ? 99_570_001 : v78 ? 99_520_001 : v77 ? 99_470_001 : v76 ? 99_420_001 : v75 ? 99_380_001 : v74 ? 99_300_001 : v73 ? 99_250_001 : v72 ? 99_200_001 : v71 ? 99_150_001 : v70 ? 99_100_001 : v69 ? 99_040_001 : v68 ? 98_990_001 : v67 ? 98_940_001 : v66 ? 98_890_001 : v65 ? 98_840_001 : v64 ? 98_790_001 : v63 ? 98_710_001 : v62 ? 98_660_001 : v61 ? 98_610_001 : v60 ? 98_560_001 : v59 ? 98_450_001 : v58 ? 98_390_001 : v57 ? 98_370_001 : v56 ? 98_350_001 : v55 ? 98_330_001 : v54 ? 98_310_001 : 98_300_001;
const seeds = 12;
// v58 uses two initialization-only chosen blocks to cover all ten tribes.
const seedRanges=v116?[{startSeed:101_450_001,seeds:6},{startSeed:101_460_001,seeds:6}]:v115?[{startSeed:101_410_001,seeds:6},{startSeed:101_420_001,seeds:6}]:v114?[{startSeed:101_380_001,seeds:6},{startSeed:101_390_001,seeds:6}]:v113?[{startSeed:101_350_001,seeds:6},{startSeed:101_360_001,seeds:6}]:v112?[{startSeed:101_320_001,seeds:6},{startSeed:101_330_001,seeds:6}]:v111?[{startSeed:101_260_001,seeds:6},{startSeed:101_270_001,seeds:6}]:v110?[{startSeed:101_230_001,seeds:6},{startSeed:101_240_001,seeds:6}]:v109?[{startSeed:101_170_001,seeds:6},{startSeed:101_180_001,seeds:6}]:v108?[{startSeed:101_130_001,seeds:6},{startSeed:101_140_001,seeds:6}]:v107?[{startSeed:101_100_001,seeds:6},{startSeed:101_110_001,seeds:6}]:v106?[{startSeed:101_070_001,seeds:6},{startSeed:101_080_001,seeds:6}]:v105?[{startSeed:101_040_001,seeds:6},{startSeed:101_050_001,seeds:6}]:v104?[{startSeed:100_990_001,seeds:6},{startSeed:101_000_001,seeds:6}]:v103?[{startSeed:100_970_001,seeds:6},{startSeed:100_980_001,seeds:6}]:v102?[{startSeed:100_910_001,seeds:6},{startSeed:100_920_001,seeds:6}]:v101?[{startSeed:100_850_001,seeds:6},{startSeed:100_860_001,seeds:6}]:v100?[{startSeed:100_650_001,seeds:6},{startSeed:100_660_001,seeds:6}]:v99?[{startSeed:100_600_001,seeds:6},{startSeed:100_610_001,seeds:6}]:v98?[{startSeed:100_560_001,seeds:6},{startSeed:100_570_001,seeds:6}]:v97?[{startSeed:100_510_001,seeds:6},{startSeed:100_520_001,seeds:6}]:v96?[{startSeed:100_460_001,seeds:6},{startSeed:100_470_001,seeds:6}]:v95?[{startSeed:100_400_001,seeds:6},{startSeed:100_410_001,seeds:6}]:v94?[{startSeed:100_370_001,seeds:6},{startSeed:100_380_001,seeds:6}]:v93?[{startSeed:100_350_001,seeds:6},{startSeed:100_360_001,seeds:6}]:v92?[{startSeed:100_270_001,seeds:6},{startSeed:100_280_001,seeds:6}]:v91?[{startSeed:100_230_001,seeds:6},{startSeed:100_240_001,seeds:6}]:v90?[{startSeed:100_190_001,seeds:6},{startSeed:100_200_001,seeds:6}]:v89?[{startSeed:100_120_001,seeds:6},{startSeed:100_130_001,seeds:6}]:v88?[{startSeed:100_020_001,seeds:6},{startSeed:100_030_001,seeds:6}]:v87?[{startSeed:99_970_001,seeds:6},{startSeed:99_980_001,seeds:6}]:v86?[{startSeed:99_920_001,seeds:6},{startSeed:99_930_001,seeds:6}]:v85?[{startSeed:99_870_001,seeds:6},{startSeed:99_880_001,seeds:6}]:v84?[{startSeed:99_820_001,seeds:6},{startSeed:99_830_001,seeds:6}]:v83?[{startSeed:99_770_001,seeds:6},{startSeed:99_780_001,seeds:6}]:v82?[{startSeed:99_720_001,seeds:6},{startSeed:99_730_001,seeds:6}]:v81?[{startSeed:99_670_001,seeds:6},{startSeed:99_680_001,seeds:6}]:v80?[{startSeed:99_620_001,seeds:6},{startSeed:99_630_001,seeds:6}]:v79?[{startSeed:99_570_001,seeds:6},{startSeed:99_580_001,seeds:6}]:v78?[{startSeed:99_520_001,seeds:6},{startSeed:99_530_001,seeds:6}]:v77?[{startSeed:99_470_001,seeds:6},{startSeed:99_480_001,seeds:6}]:v76?[{startSeed:99_420_001,seeds:6},{startSeed:99_430_001,seeds:6}]:v75?[{startSeed:99_380_001,seeds:6},{startSeed:99_390_001,seeds:6}]:v74?[{startSeed:99_300_001,seeds:6},{startSeed:99_310_001,seeds:6}]:v73?[{startSeed:99_250_001,seeds:6},{startSeed:99_260_001,seeds:6}]:v72?[{startSeed:99_200_001,seeds:6},{startSeed:99_210_001,seeds:6}]:v71?[{startSeed:99_150_001,seeds:6},{startSeed:99_160_001,seeds:6}]:v70?[{startSeed:99_100_001,seeds:6},{startSeed:99_110_001,seeds:6}]:v69?[{startSeed:99_040_001,seeds:6},{startSeed:99_050_001,seeds:6}]:v68?[{startSeed:98_990_001,seeds:6},{startSeed:99_000_001,seeds:6}]:v67?[{startSeed:98_940_001,seeds:6},{startSeed:98_950_001,seeds:6}]:v66?[{startSeed:98_890_001,seeds:6},{startSeed:98_900_001,seeds:6}]:v65?[{startSeed:98_840_001,seeds:6},{startSeed:98_850_001,seeds:6}]:v64?[{startSeed:98_790_001,seeds:6},{startSeed:98_800_001,seeds:6}]:v63?[{startSeed:98_710_001,seeds:6},{startSeed:98_720_001,seeds:6}]:v62?[{startSeed:98_660_001,seeds:12}]:v61?[{startSeed:98_610_001,seeds:6},{startSeed:98_620_001,seeds:6}]:v60?[{startSeed:98_560_001,seeds:6},{startSeed:98_570_001,seeds:6}]:v59?[{startSeed:98_450_001,seeds:6},{startSeed:98_470_001,seeds:6}]:v58?[{startSeed:98_390_001,seeds:6},{startSeed:98_410_001,seeds:6}]:[{startSeed,seeds}];
const selectedSeeds=seedRanges.flatMap(range=>Array.from({length:range.seeds},(_,i)=>range.startSeed+i));
for (const seed of selectedSeeds) {
  let state = createAiLateGameBenchmarkGame("frostlamp", seed, version);
  let rounds = 0;
  while (state.phase !== "gameOver" && rounds < 60) {
    if (Object.keys(state.pool).some((id) => poolExcluded.has(id))) throw new Error(`Retired or future print in pool ${seed}`);
    if(Object.keys(state.spellPool).some(id=>spellEligibility.excluded.includes(id)))throw new Error(`Retired or future spell in pool ${seed}`);
    if(spellEligibility.required.some(id=>!Object.hasOwn(state.spellPool,id)))throw new Error(`Missing spell print ${seed}`);
    for (const player of state.players) {
      for(const [zone,cards] of [
        ["shop",[player.spellShop,...player.additionalSpellShop].filter(card=>card!==null)],
        ["hand",player.hand],
      ] as const){
        for(const card of cards){
          if(spellEligibility.excluded.includes(card.definitionId)) throw new Error(`Retired or future spell recruited ${seed}`);
          if(spellCounts[card.definitionId])spellCounts[card.definitionId][zone]++;
        }
      }
      const key = getAiStrategyProfile(player.id).id;
      const counts = perProfile[key] ??= Object.fromEntries(ids.map((id) => [id, { shop: 0, board: 0, hand: 0 }]));
      for (const zone of ["shop", "board", "hand"] as const) {
        for (const card of player[zone]) {
          if (excluded.has(card.definitionId)) throw new Error(`Retired or future print recruited ${seed}`);
          for (const id of ids) if (card.definitionId === id) counts[id][zone] += 1;
        }
      }
    }
    state = advanceHeadlessGame(state);
    rounds += 1;
  }
  if (state.phase === "gameOver") completed += 1;
  else truncated += 1;
  steps += rounds;
}
console.log(JSON.stringify({ rules, startSeed, seeds, ...((v58||v59||v60||v61||v62||v63||v64||v65||v66||v67||v68||v69||v70||v71||v72||v73||v74||v75||v76||v77||v78||v79||v80||v81||v82||v83||v84||v85||v86||v87||v88||v89||v90||v91||v92||v93||v94||v95||v96||v97||v98||v99||v100||v101||v102||v103||v104||v105||v106||v107||v108||v109||v110||v111||v112||v113||v114||v115||v116)?{seedRanges}:{}), completed, truncated, steps, perProfile,...((v61||v62||v63||v64||v65||v66||v67||v68||v69||v70||v71||v72||v73||v74||v75||v76||v77||v78||v79||v80||v81||v82||v83||v84||v85||v86||v87||v88||v89||v90||v91||v92||v93||v94||v95||v96||v97||v98||v99||v100||v101||v102||v103||v104||v105||v106||v107||v108||v109||v110||v111||v112||v113||v114||v115||v116)?{spellCounts}:{}) }, null, 2));
if (truncated) process.exitCode = 1;
