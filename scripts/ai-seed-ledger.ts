import { AI_POLICY_TRAINING_SCREEN_REGISTRATION_ID } from "./ai-training-screen-registration.ts";
import {
  AI_COOPERATIVE_CEM_PROTOCOL_SHA256,
  AI_COOPERATIVE_CEM_REGISTERED_RUN_CONFIRMATION,
  AI_COOPERATIVE_CEM_TRAINING_RESERVATION_ID,
  AI_COOPERATIVE_CEM_TRAINING_RESERVATION_MODE,
} from "./ai-cooperative-cem-registration.ts";
import { AI_COOPERATIVE_CEM_IMPLEMENTATION_SHA256 } from "./ai-cooperative-cem-implementation-integrity.ts";
import {
  AI_COOPERATIVE_CEM_SELECTION_IMPLEMENTATION_SHA256,
} from "./ai-cooperative-cem-selection-implementation-integrity.ts";
import {
  AI_COOPERATIVE_CEM_SELECTION_PROTOCOL_SHA256,
  AI_COOPERATIVE_CEM_SELECTION_RESERVATION_ID,
  AI_COOPERATIVE_CEM_SELECTION_RESERVATION_MODE,
  AI_COOPERATIVE_CEM_SELECTION_RUN_CONFIRMATION,
} from "./ai-cooperative-cem-selection-registration.ts";
import { AI_COOPERATIVE_CEM_PINNED_TRAINING_RESULT_SHA256 } from "./ai-cooperative-cem-training-result.ts";

export const AI_TRAINING_SCREEN_SEED_RESERVATION_ID =
  AI_POLICY_TRAINING_SCREEN_REGISTRATION_ID;
export const AI_COOPERATIVE_CEM_SEED_RESERVATION_ID =
  AI_COOPERATIVE_CEM_TRAINING_RESERVATION_ID;
export const AI_COOPERATIVE_CEM_SEED_RESERVATION_MODE =
  AI_COOPERATIVE_CEM_TRAINING_RESERVATION_MODE;
export const AI_COOPERATIVE_CEM_SEED_RESERVATION_PROTOCOL_SHA256 =
  AI_COOPERATIVE_CEM_PROTOCOL_SHA256;
export const AI_COOPERATIVE_CEM_SEED_RESERVATION_IMPLEMENTATION_SHA256 =
  AI_COOPERATIVE_CEM_IMPLEMENTATION_SHA256;
export const AI_COOPERATIVE_CEM_SEED_RESERVATION_CONFIRMATION =
  AI_COOPERATIVE_CEM_REGISTERED_RUN_CONFIRMATION;
export const AI_COOPERATIVE_CEM_SELECTION_SEED_RESERVATION_ID =
  AI_COOPERATIVE_CEM_SELECTION_RESERVATION_ID;
export const AI_COOPERATIVE_CEM_SELECTION_SEED_RESERVATION_MODE =
  AI_COOPERATIVE_CEM_SELECTION_RESERVATION_MODE;
export const AI_COOPERATIVE_CEM_SELECTION_SEED_RESERVATION_PROTOCOL_SHA256 =
  AI_COOPERATIVE_CEM_SELECTION_PROTOCOL_SHA256;
export const AI_COOPERATIVE_CEM_SELECTION_SEED_RESERVATION_IMPLEMENTATION_SHA256 =
  AI_COOPERATIVE_CEM_SELECTION_IMPLEMENTATION_SHA256;
export const AI_COOPERATIVE_CEM_SELECTION_SEED_RESERVATION_CONFIRMATION =
  AI_COOPERATIVE_CEM_SELECTION_RUN_CONFIRMATION;
export const AI_COOPERATIVE_CEM_SELECTION_SEED_RESERVATION_TRAINING_RESULT_SHA256 =
  AI_COOPERATIVE_CEM_PINNED_TRAINING_RESULT_SHA256;

export type AiBenchmarkSeedReservationMode =
  | "training-screen"
  | typeof AI_COOPERATIVE_CEM_TRAINING_RESERVATION_MODE
  | typeof AI_COOPERATIVE_CEM_SELECTION_RESERVATION_MODE;

interface ConsumedAiSeedLedgerEntry {
  readonly id: string;
  readonly disposition: "consumed";
  readonly startSeed: number;
  readonly endSeed: number;
  readonly retirementReason: string;
}

interface ReservedAiSeedLedgerEntry {
  readonly id: string;
  readonly disposition: "reserved";
  readonly startSeed: number;
  readonly endSeed: number;
  readonly reservationId: string;
  readonly reservationMode: AiBenchmarkSeedReservationMode;
  readonly reservationProtocolSha256: string;
  readonly reservationImplementationSha256: string;
  readonly reservationConfirmation: string;
  readonly reservationTrainingResultSha256?: string;
}

interface SealedAiSeedLedgerEntry {
  readonly id:
    | "power-level-final-conversion-confirmation-30200001-sealed-v1"
    | "power-level-next-training-cycle-30400001-sealed-v1"
    | "ai-policy-next-confirmation-cycle-30500001-sealed-v1"
    | "capital-sale-settled-warband-v6-confirmation-92310001-sealed-v1"
    | "cooperative-cem-roster-final-93200001-sealed-v1"
    | "frostlamp-v136-102490001-grant-fate-unrun-sealed-v1";
  readonly disposition: "sealed";
  readonly startSeed: number;
  readonly endSeed: number;
}

export type AiSeedLedgerEntry =
  | ConsumedAiSeedLedgerEntry
  | ReservedAiSeedLedgerEntry
  | SealedAiSeedLedgerEntry;

export const AI_BENCHMARK_SEED_LEDGER: readonly AiSeedLedgerEntry[] =
  Object.freeze([
    Object.freeze({
      id: "power-level-offset0-confirmation-51001-consumed-v1",
      disposition: "consumed",
      startSeed: 51_001,
      endSeed: 51_096,
      retirementReason: "completed-confirmation-consumed",
    }),
    Object.freeze({
      id: "power-level-offset0-final-conversion-screen-30100001-aborted-unobserved-v1",
      disposition: "consumed",
      startSeed: 30_100_001,
      endSeed: 30_100_064,
      retirementReason:
        "external-interruption-no-output-unobserved-not-evidence",
    }),
    Object.freeze({
      id: "power-level-final-conversion-confirmation-30200001-sealed-v1",
      disposition: "sealed",
      startSeed: 30_200_001,
      endSeed: 30_200_096,
    }),
    Object.freeze({
      id: "power-level-offset0-final-conversion-screen-30300001-claimed-consumed-v1",
      disposition: "consumed",
      startSeed: 30_300_001,
      endSeed: 30_300_064,
      retirementReason: "task-scheduler-one-shot-claim-created-formal-screen",
    }),
    Object.freeze({
      id: "power-level-next-training-cycle-30400001-sealed-v1",
      disposition: "sealed",
      startSeed: 30_400_001,
      endSeed: 30_400_064,
    }),
    Object.freeze({
      id: "ai-policy-next-confirmation-cycle-30500001-sealed-v1",
      disposition: "sealed",
      startSeed: 30_500_001,
      endSeed: 30_500_096,
    }),
    Object.freeze({
      id: "capital-sale-settled-warband-v6-development-screen-92300001-consumed-v1",
      disposition: "consumed",
      startSeed: 92_300_001,
      endSeed: 92_300_008,
      retirementReason: "completed-development-screen-rejected",
    }),
    Object.freeze({
      id: "capital-sale-settled-warband-v6-confirmation-92310001-sealed-v1",
      disposition: "sealed",
      startSeed: 92_310_001,
      endSeed: 92_310_024,
    }),
    Object.freeze({
      id: "cooperative-cem-power-level-training-93000001-quarantined-v1",
      disposition: "consumed",
      startSeed: 93_000_001,
      endSeed: 93_000_008,
      retirementReason:
        "infrastructure-smoke-path-exposed-before-protocol-contract",
    }),
    Object.freeze({
      id: "cooperative-cem-power-level-training-93010001-consumed-v1",
      disposition: "consumed",
      startSeed: 93_010_001,
      endSeed: 93_010_008,
      retirementReason:
        "completed-registered-training-artifact-21cd6816bf562c12e0a2b313a58fd77368c074921521acb7f580b53378c0f8b8",
    }),
    Object.freeze({
      id: "cooperative-cem-power-level-selection-93100001-consumed-v1",
      disposition: "consumed",
      startSeed: 93_100_001,
      endSeed: 93_100_024,
      retirementReason:
        "completed-registered-selection-gate-rejected-artifact-d3cfa2193d0ebcf9c3258591404a34596e83cb6b871b147d9105cf322001077b",
    }),
    Object.freeze({
      id: "cooperative-cem-roster-final-93200001-sealed-v1",
      disposition: "sealed",
      startSeed: 93_200_001,
      endSeed: 93_200_096,
    }),
    Object.freeze({
      id: "late-game-v6-development-94000001-consumed-v1",
      disposition: "consumed",
      startSeed: 94_000_001,
      endSeed: 94_600_040,
      retirementReason: "late-game-v6-diagnostics-and-mixed-lobby-tuning",
    }),
    Object.freeze({
      id: "late-game-v6-validation-95000001-consumed-v1",
      disposition: "consumed",
      startSeed: 95_000_001,
      endSeed: 95_000_200,
      retirementReason: "completed-late-game-v6-mixed-lobby-validation",
    }),
    Object.freeze({
      id: "late-game-v7-search-96010001-consumed-v1",
      disposition: "consumed",
      startSeed: 96_010_001,
      endSeed: 96_010_024,
      retirementReason: "completed-development-or-validation-screen-no-production-promotion",
    }),
    Object.freeze({
      id: "late-game-v7-marginal-spend-96020001-consumed-v1",
      disposition: "consumed",
      startSeed: 96_020_001,
      endSeed: 96_020_032,
      retirementReason: "completed-development-or-validation-screen-no-production-promotion",
    }),
    Object.freeze({
      id: "late-game-v7-combat-tech-96030001-consumed-v1",
      disposition: "consumed",
      startSeed: 96_030_001,
      endSeed: 96_030_032,
      retirementReason: "completed-development-or-validation-screen-no-production-promotion",
    }),
    Object.freeze({
      id: "late-game-v7-growth-horizon-96040001-consumed-v1",
      disposition: "consumed",
      startSeed: 96_040_001,
      endSeed: 96_040_048,
      retirementReason: "completed-development-or-validation-screen-no-production-promotion",
    }),
    Object.freeze({
      id: "late-game-v7-spell-engine-96050001-consumed-v1",
      disposition: "consumed",
      startSeed: 96_050_001,
      endSeed: 96_050_048,
      retirementReason: "completed-development-or-validation-screen-no-production-promotion",
    }),
    Object.freeze({
      id: "late-game-v7-discover-timing-96060001-consumed-v1",
      disposition: "consumed",
      startSeed: 96_060_001,
      endSeed: 96_060_048,
      retirementReason: "completed-development-or-validation-screen-no-production-promotion",
    }),
    Object.freeze({
      id: "late-game-v7-discover-fit-development-96070001-consumed-v1",
      disposition: "consumed",
      startSeed: 96_070_001,
      endSeed: 96_070_048,
      retirementReason: "completed-development-or-validation-screen-no-production-promotion",
    }),
    Object.freeze({
      id: "late-game-v7-discover-fit-validation-96100001-consumed-v1",
      disposition: "consumed",
      startSeed: 96_100_001,
      endSeed: 96_100_200,
      retirementReason: "completed-development-or-validation-screen-no-production-promotion",
    }),
    Object.freeze({
      id: "late-game-frostlamp-calibration-98120001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_120_001,
      endSeed: 98_120_024,
      retirementReason: "production-mode-v3-calibration-not-independent-promotion",
    }),
    Object.freeze({
      id: "late-game-gold-trigger-v7-98130001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_130_001,
      endSeed: 98_130_048,
      retirementReason: "completed-production-development-screen-rejected-no-validation",
    }),
    Object.freeze({
      id: "late-game-marginal-purchase-v7-98150001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_150_001,
      endSeed: 98_150_048,
      retirementReason: "completed-production-development-screen-rejected-no-validation",
    }),
    Object.freeze({
      id: "frostlamp-v53-rotation-smoke-98300001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_300_001,
      endSeed: 98_300_012,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v54-rotation-smoke-98310001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_310_001,
      endSeed: 98_310_012,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v54-recruit-stop-98320001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_320_001,
      endSeed: 98_320_016,
      retirementReason: "actual-recruit-stop-diagnostic-not-independent-promotion",
    }),
    Object.freeze({
      id: "late-game-spell-refresh-v7-98170001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_170_001,
      endSeed: 98_170_048,
      retirementReason: "completed-development-screen-no-reuse",
    }),
    Object.freeze({
      id: "late-game-spell-refresh-v7-98180001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_180_001,
      endSeed: 98_180_200,
      retirementReason: "completed-frozen-independent-confirmation-rejected-no-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v55-rotation-smoke-98330001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_330_001,
      endSeed: 98_330_012,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v55-hand-pressure-98340001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_340_001,
      endSeed: 98_340_024,
      retirementReason: "production-hand-pressure-diagnostic-not-independent-promotion",
    }),
    Object.freeze({
      id: "late-game-baller-cycle-v7-98190001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_190_001,
      endSeed: 98_190_048,
      retirementReason: "completed-development-screen-rejected-no-validation",
    }),
    Object.freeze({
      id: "late-game-spent-economy-v7-98210001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_210_001,
      endSeed: 98_210_048,
      retirementReason: "completed-development-screen-rejected-no-validation",
    }),
    Object.freeze({
      id: "frostlamp-v56-rotation-smoke-98350001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_350_001,
      endSeed: 98_350_012,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v56-hero-power-stop-98360001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_360_001,
      endSeed: 98_360_024,
      retirementReason: "diagnostic-only-not-promotion",
    }),
    Object.freeze({
      id: "late-game-rally-tempo-v7-98230001-invalid-evaluator-consumed-v1",
      disposition: "consumed",
      startSeed: 98_230_001,
      endSeed: 98_230_048,
      retirementReason: "completed-invalid-combat-override-not-promotion",
    }),
    Object.freeze({
      id: "late-game-rally-tempo-v7-98250001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_250_001,
      endSeed: 98_250_048,
      retirementReason: "completed-development-screen",
    }),
    Object.freeze({
      id: "late-game-rally-tempo-v7-98260001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_260_001,
      endSeed: 98_260_200,
      retirementReason: "completed-independent-validation",
    }),
    Object.freeze({
      id: "frostlamp-v57-rotation-smoke-98370001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_370_001,
      endSeed: 98_370_012,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "late-game-golden-marginal-v7-98270001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_270_001,
      endSeed: 98_270_048,
      retirementReason: "completed-development-screen-rejected-no-validation",
    }),
    Object.freeze({
      id: "frostlamp-v58-rotation-smoke-98390001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_390_001,
      endSeed: 98_390_006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v58-rotation-smoke-98410001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_410_001,
      endSeed: 98_410_006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v58-initialization-only-98430001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_430_001,
      endSeed: 98_430_006,
      retirementReason: "initial-lobby-tribe-coverage-audit-no-battles-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v59-rotation-smoke-98450001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_450_001,
      endSeed: 98_450_006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v59-rotation-smoke-98470001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_470_001,
      endSeed: 98_470_006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v59-trinket-offers-98520001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_520_001,
      endSeed: 98_520_024,
      retirementReason: "actual-trinket-offer-diagnostics-not-independent-promotion",
    }),
    Object.freeze({
      id: "late-game-trinket-resource-v7-98500001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_500_001,
      endSeed: 98_500_048,
      retirementReason: "completed-development-screen-rejected-no-validation",
    }),
    Object.freeze({
      id: "frostlamp-v60-initialization-only-98490001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_490_001,
      endSeed: 98_490_006,
      retirementReason: "initial-lobby-tribe-coverage-audit-no-battles-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v60-rotation-smoke-98560001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_560_001,
      endSeed: 98_560_006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v60-rotation-smoke-98570001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_570_001,
      endSeed: 98_570_006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v60-costless-refresh-98550001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_550_001,
      endSeed: 98_550_024,
      retirementReason: "actual-recruit-costless-refresh-stop-diagnostics-not-promotion",
    }),
    Object.freeze({
      id: "late-game-costless-refresh-v7-98530001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_530_001,
      endSeed: 98_530_048,
      retirementReason: "completed-development-screen",
    }),
    Object.freeze({
      id: "late-game-costless-refresh-v7-98540001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_540_001,
      endSeed: 98_540_200,
      retirementReason: "completed-independent-confirmation",
    }),
    Object.freeze({
      id: "frostlamp-v61-rotation-smoke-98610001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_610_001,
      endSeed: 98_610_006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v61-rotation-smoke-98620001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_620_001,
      endSeed: 98_620_006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v61-spellcraft-targets-98600001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_600_001,
      endSeed: 98_600_024,
      retirementReason: "actual-spellcraft-target-diagnostics-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v61-spellcraft-naga-init-98630001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_630_001,
      endSeed: 98_630_012,
      retirementReason: "Naga-stratified-initialization-and-diagnostic-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v61-spellcraft-naga-init-98640001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_640_001,
      endSeed: 98_640_012,
      retirementReason: "Naga-stratified-initialization-and-diagnostic-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v61-spellcraft-naga-init-98650001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_650_001,
      endSeed: 98_650_012,
      retirementReason: "Naga-stratified-initialization-and-diagnostic-not-promotion",
    }),
    Object.freeze({
      id: "late-game-spellcraft-target-v7-98580001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_580_001,
      endSeed: 98_580_048,
      retirementReason: "completed-development-rejected",
    }),
    Object.freeze({
      id: "frostlamp-v62-rotation-smoke-98660001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_660_001,
      endSeed: 98_660_012,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v62-natural-blessing-targets-98670001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_670_001,
      endSeed: 98_670_024,
      retirementReason: "actual-natural-blessing-target-diagnostic-not-promotion",
    }),
    Object.freeze({
      id: "late-game-natural-blessing-target-v7-98680001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_680_001,
      endSeed: 98_680_048,
      retirementReason: "completed-development-rejected",
    }),
    Object.freeze({
      id: "frostlamp-v63-rotation-smoke-98710001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_710_001,
      endSeed: 98_710_006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v63-rotation-smoke-98720001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_720_001,
      endSeed: 98_720_006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v63-assembler-mech-init-98730001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_730_001,
      endSeed: 98_730_012,
      retirementReason: "initialized-and-mech-stratified-attachment-diagnostic-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v63-assembler-mech-init-98740001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_740_001,
      endSeed: 98_740_012,
      retirementReason: "initialized-and-mech-stratified-attachment-diagnostic-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v63-assembler-mech-init-98750001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_750_001,
      endSeed: 98_750_012,
      retirementReason: "initialized-and-mech-stratified-attachment-diagnostic-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v63-open-slot-growth-order-98780001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_780_001,
      endSeed: 98_780_024,
      retirementReason: "actual-open-slot-growth-order-diagnostic-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v64-rotation-smoke-98790001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_790_001,
      endSeed: 98_790_006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v64-rotation-smoke-98800001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_800_001,
      endSeed: 98_800_006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v64-growth-replacement-98810001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_810_001,
      endSeed: 98_810_024,
      retirementReason: "actual-owned-growth-replacement-diagnostic-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v65-rotation-smoke-98840001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_840_001,
      endSeed: 98_840_006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v65-rotation-smoke-98850001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_850_001,
      endSeed: 98_850_006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v65-upgrade-pressure-98860001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_860_001,
      endSeed: 98_860_024,
      retirementReason: "actual-own-battle-upgrade-diagnostic-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v65-recent-damage-upgrade-v7-98870001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_870_001,
      endSeed: 98_870_048,
      retirementReason: "completed-development-rejected",
    }),
    Object.freeze({
      id: "frostlamp-v66-rotation-smoke-98890001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_890_001,
      endSeed: 98_890_006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v66-rotation-smoke-98900001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_900_001,
      endSeed: 98_900_006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v66-realizable-battlecry-v7-98920001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_920_001,
      endSeed: 98_920_048,
      retirementReason: "completed-development-rejected",
    }),
    Object.freeze({
      id: "frostlamp-v67-rotation-smoke-98940001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_940_001,
      endSeed: 98_940_006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v67-rotation-smoke-98950001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_950_001,
      endSeed: 98_950_006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v67-refresh-conversion-v1-98960001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_960_001,
      endSeed: 98_960_024,
      retirementReason: "actual-manual-refresh-pulse-diagnostic-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v67-refresh-conversion-v2-98965001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_965_001,
      endSeed: 98_965_024,
      retirementReason: "actual-competing-gold-action-diagnostic-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v67-last-buy-tempo-v7-98970001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_970_001,
      endSeed: 98_970_048,
      retirementReason: "completed-development-rejected",
    }),
    Object.freeze({
      id: "frostlamp-v68-rotation-smoke-98990001-consumed-v1",
      disposition: "consumed",
      startSeed: 98_990_001,
      endSeed: 98_990_006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v68-rotation-smoke-99000001-consumed-v1",
      disposition: "consumed",
      startSeed: 99_000_001,
      endSeed: 99_000_006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v68-visible-spell-stats-v7-99020001-consumed-v1",
      disposition: "consumed",
      startSeed: 99_020_001,
      endSeed: 99_020_048,
      retirementReason: "completed-development-rejected",
    }),
    Object.freeze({
      id: "frostlamp-v69-rotation-smoke-99040001-consumed-v1",
      disposition: "consumed",
      startSeed: 99_040_001,
      endSeed: 99_040_006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v69-rotation-smoke-99050001-consumed-v1",
      disposition: "consumed",
      startSeed: 99_050_001,
      endSeed: 99_050_006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v69-resource-spell-diagnostic-99060001-consumed-v1",
      disposition: "consumed",
      startSeed: 99_060_001,
      endSeed: 99_060_024,
      retirementReason: "actual-resource-purchase-and-cast-diagnostic-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v69-liquidity-hasty-deferral-v7-99070001-consumed-v1",
      disposition: "consumed",
      startSeed: 99_070_001,
      endSeed: 99_070_048,
      retirementReason: "invalid-interrupted-development-missing-generation-trinket-dispatch",
    }),
    Object.freeze({
      id: "frostlamp-v69-liquidity-hasty-deferral-v7-99090001-consumed-v1",
      disposition: "consumed",
      startSeed: 99_090_001,
      endSeed: 99_090_048,
      retirementReason: "completed-development-rejected",
    }),
    Object.freeze({
      id: "frostlamp-v70-rotation-smoke-99100001-consumed-v1",
      disposition: "consumed",
      startSeed: 99_100_001,
      endSeed: 99_100_006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v70-rotation-smoke-99110001-consumed-v1",
      disposition: "consumed",
      startSeed: 99_110_001,
      endSeed: 99_110_006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v70-minion-resource-v1-99120001-consumed-v1",
      disposition: "consumed",
      startSeed: 99_120_001,
      endSeed: 99_120_024,
      retirementReason: "actual-acquisition-lifecycle-diagnostic-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v70-minion-resource-paid-v2-99125001-consumed-v1",
      disposition: "consumed",
      startSeed: 99_125_001,
      endSeed: 99_125_024,
      retirementReason: "actual-paid-cast-linked-diagnostic-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v70-hand-capacity-resource-v7-99130001-consumed-v1",
      disposition: "consumed",
      startSeed: 99_130_001,
      endSeed: 99_130_048,
      retirementReason: "completed-development-rejected",
    }),
    Object.freeze({
      id: "frostlamp-v71-rotation-smoke-99150001-consumed-v1",
      disposition: "consumed",
      startSeed: 99_150_001,
      endSeed: 99_150_006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v71-rotation-smoke-99160001-consumed-v1",
      disposition: "consumed",
      startSeed: 99_160_001,
      endSeed: 99_160_006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v71-minion-journey-v1-99170001-consumed-v1",
      disposition: "consumed",
      startSeed: 99_170_001,
      endSeed: 99_170_024,
      retirementReason: "actual-cross-round-lifecycle-diagnostic-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v71-delayed-discovery-runway-v7-99180001-consumed-v1",
      disposition: "consumed",
      startSeed: 99_180_001,
      endSeed: 99_180_048,
      retirementReason: "completed-development-rejected",
    }),
    Object.freeze({
      id: "frostlamp-v72-rotation-smoke-99200001-consumed-v1",
      disposition: "consumed",
      startSeed: 99200001,
      endSeed: 99200006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v72-rotation-smoke-99210001-consumed-v1",
      disposition: "consumed",
      startSeed: 99210001,
      endSeed: 99210006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v72-visible-triple-bundle-99220001-consumed-v1",
      disposition: "consumed",
      startSeed: 99220001,
      endSeed: 99220024,
      retirementReason: "visible-triple-bundle-diagnostic-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v72-visible-triple-bundle-99230001-consumed-v1",
      disposition: "consumed",
      startSeed: 99230001,
      endSeed: 99230048,
      retirementReason: "completed-development-rejected",
    }),
    Object.freeze({
      id: "frostlamp-v73-rotation-smoke-99250001-consumed-v1",
      disposition: "consumed",
      startSeed: 99250001,
      endSeed: 99250006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v73-rotation-smoke-99260001-consumed-v1",
      disposition: "consumed",
      startSeed: 99260001,
      endSeed: 99260006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v73-two-replacement-99270001-consumed-v1",
      disposition: "consumed",
      startSeed: 99270001,
      endSeed: 99270024,
      retirementReason: "aborted-real-scout-sale-crash-entire-attempt-retired",
    }),
    Object.freeze({
      id: "frostlamp-v73-two-replacement-99271001-consumed-v1",
      disposition: "consumed",
      startSeed: 99271001,
      endSeed: 99271024,
      retirementReason: "actual-static-two-replacement-diagnostic-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v74-rotation-smoke-99300001-consumed-v1",
      disposition: "consumed",
      startSeed: 99300001,
      endSeed: 99300006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v74-rotation-smoke-99310001-consumed-v1",
      disposition: "consumed",
      startSeed: 99310001,
      endSeed: 99310006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v74-shared-profile-a-99350001-consumed-v1",
      disposition: "consumed",
      startSeed: 99350001,
      endSeed: 99350024,
      retirementReason: "completed-training-screen-rejected-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v74-shared-profile-b-99360001-consumed-v1",
      disposition: "consumed",
      startSeed: 99360001,
      endSeed: 99360024,
      retirementReason: "completed-training-screen-rejected-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v74-shared-profile-c-99370001-consumed-v1",
      disposition: "consumed",
      startSeed: 99370001,
      endSeed: 99370024,
      retirementReason: "completed-training-screen-rejected-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v75-rotation-smoke-99380001-consumed-v1",
      disposition: "consumed",
      startSeed: 99380001,
      endSeed: 99380006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v75-rotation-smoke-99390001-consumed-v1",
      disposition: "consumed",
      startSeed: 99390001,
      endSeed: 99390006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v75-healthy-late-budget-99400001-consumed-v1",
      disposition: "consumed",
      startSeed: 99400001,
      endSeed: 99400048,
      retirementReason: "completed-development-rejected",
    }),
    Object.freeze({
      id: "frostlamp-v76-rotation-smoke-99420001-consumed-v1",
      disposition: "consumed",
      startSeed: 99420001,
      endSeed: 99420006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v76-rotation-smoke-99430001-consumed-v1",
      disposition: "consumed",
      startSeed: 99430001,
      endSeed: 99430006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v76-realizable-spell-engines-99450001-consumed-v1",
      disposition: "consumed",
      startSeed: 99450001,
      endSeed: 99450048,
      retirementReason: "completed-development-rejected",
    }),
    Object.freeze({
      id: "frostlamp-v77-rotation-smoke-99470001-consumed-v1",
      disposition: "consumed",
      startSeed: 99470001,
      endSeed: 99470006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v77-rotation-smoke-99480001-consumed-v1",
      disposition: "consumed",
      startSeed: 99480001,
      endSeed: 99480006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v77-hand-sale-settlement-99490001-consumed-v1",
      disposition: "consumed",
      startSeed: 99490001,
      endSeed: 99490024,
      retirementReason: "actual-hand-sale-settlement-diagnostic-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v78-rotation-smoke-99520001-consumed-v1",
      disposition: "consumed",
      startSeed: 99520001,
      endSeed: 99520006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v78-rotation-smoke-99530001-consumed-v1",
      disposition: "consumed",
      startSeed: 99530001,
      endSeed: 99530006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v78-freeze-settlement-99540001-consumed-v1",
      disposition: "consumed",
      startSeed: 99540001,
      endSeed: 99540024,
      retirementReason: "actual-frozen-shop-settlement-diagnostic-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v79-rotation-smoke-99570001-consumed-v1",
      disposition: "consumed",
      startSeed: 99570001,
      endSeed: 99570006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v79-rotation-smoke-99580001-consumed-v1",
      disposition: "consumed",
      startSeed: 99580001,
      endSeed: 99580006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v79-opening-combat-99600001-consumed-v1",
      disposition: "consumed",
      startSeed: 99600001,
      endSeed: 99600048,
      retirementReason: "completed-development-rejected",
    }),
    Object.freeze({
      id: "frostlamp-v80-rotation-smoke-99620001-consumed-v1",
      disposition: "consumed",
      startSeed: 99620001,
      endSeed: 99620006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v80-rotation-smoke-99630001-consumed-v1",
      disposition: "consumed",
      startSeed: 99630001,
      endSeed: 99630006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v80-opening-pressure-99640001-consumed-v1",
      disposition: "consumed",
      startSeed: 99640001,
      endSeed: 99640024,
      retirementReason: "actual-opening-pressure-coverage-diagnostic-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v81-rotation-smoke-99670001-consumed-v1",
      disposition: "consumed",
      startSeed: 99670001,
      endSeed: 99670006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v81-rotation-smoke-99680001-consumed-v1",
      disposition: "consumed",
      startSeed: 99680001,
      endSeed: 99680006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v81-balanced-body-development-99700001-consumed-v1",
      disposition: "consumed",
      startSeed: 99700001,
      endSeed: 99700096,
      retirementReason: "rejected-development-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v82-rotation-smoke-99720001-consumed-v1",
      disposition: "consumed",
      startSeed: 99720001,
      endSeed: 99720006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v82-rotation-smoke-99730001-consumed-v1",
      disposition: "consumed",
      startSeed: 99730001,
      endSeed: 99730006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v82-end-turn-tempo-development-99750001-consumed-v1",
      disposition: "consumed",
      startSeed: 99750001,
      endSeed: 99750096,
      retirementReason: "rejected-development-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v83-rotation-smoke-99770001-consumed-v1",
      disposition: "consumed",
      startSeed: 99770001,
      endSeed: 99770006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v83-rotation-smoke-99780001-consumed-v1",
      disposition: "consumed",
      startSeed: 99780001,
      endSeed: 99780006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v83-one-action-recruit-diagnostic-99790001-consumed-v1",
      disposition: "consumed",
      startSeed: 99790001,
      endSeed: 99790024,
      retirementReason: "offline-real-recruit-trajectory-diagnostic-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v84-rotation-smoke-99820001-consumed-v1",
      disposition: "consumed",
      startSeed: 99820001,
      endSeed: 99820006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v84-rotation-smoke-99830001-consumed-v1",
      disposition: "consumed",
      startSeed: 99830001,
      endSeed: 99830006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v84-one-action-residual-data-99840001-consumed-v1",
      disposition: "consumed",
      startSeed: 99840001,
      endSeed: 99840024,
      retirementReason: "offline-seed-grouped-train-dev-recruit-trajectory-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v84-one-action-residual-data-99840025-consumed-v1",
      disposition: "consumed",
      startSeed: 99840025,
      endSeed: 99840048,
      retirementReason: "offline-seed-grouped-train-dev-recruit-trajectory-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v85-rotation-smoke-99870001-consumed-v1",
      disposition: "consumed",
      startSeed: 99870001,
      endSeed: 99870006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v85-rotation-smoke-99880001-consumed-v1",
      disposition: "consumed",
      startSeed: 99880001,
      endSeed: 99880006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v85-resource-rally-lead-99890001-consumed-v1",
      disposition: "consumed",
      startSeed: 99890001,
      endSeed: 99890012,
      retirementReason: "offline-mirrored-rally-development-unique-rank-gate-failed",
    }),
    Object.freeze({
      id: "frostlamp-v85-resource-rally-lead-99890013-consumed-v1",
      disposition: "consumed",
      startSeed: 99890013,
      endSeed: 99890024,
      retirementReason: "offline-mirrored-rally-development-unique-rank-gate-failed",
    }),
    Object.freeze({
      id: "frostlamp-v86-rotation-smoke-99920001-consumed-v1",
      disposition: "consumed",
      startSeed: 99920001,
      endSeed: 99920006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v86-rotation-smoke-99930001-consumed-v1",
      disposition: "consumed",
      startSeed: 99930001,
      endSeed: 99930006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v87-seven-seat-placebo-99940001-consumed-v1",
      disposition: "consumed",
      startSeed: 99940001,
      endSeed: 99940002,
      retirementReason: "seven-seat-infrastructure-placebo-not-strength-evidence",
    }),
    Object.freeze({
      id: "frostlamp-v87-rotation-smoke-99970001-consumed-v1",
      disposition: "consumed",
      startSeed: 99970001,
      endSeed: 99970006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v87-rotation-smoke-99980001-consumed-v1",
      disposition: "consumed",
      startSeed: 99980001,
      endSeed: 99980006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v88-rotation-smoke-100020001-consumed-v1",
      disposition: "consumed",
      startSeed: 100020001,
      endSeed: 100020006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v88-rotation-smoke-100030001-consumed-v1",
      disposition: "consumed",
      startSeed: 100030001,
      endSeed: 100030006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v88-viable-spell-fallback-100060001-consumed-v1",
      disposition: "consumed",
      startSeed: 100060001,
      endSeed: 100060012,
      retirementReason: "completed-seven-seat-development-rejected",
    }),
    Object.freeze({
      id: "frostlamp-v89-late-planner-prefix-100080001-consumed-v1",
      disposition: "consumed",
      startSeed: 100080001,
      endSeed: 100080008,
      retirementReason: "completed-broad-prefix-seven-seat-development-rejected",
    }),
    Object.freeze({
      id: "frostlamp-v89-rotation-smoke-100120001-consumed-v1",
      disposition: "consumed",
      startSeed: 100120001,
      endSeed: 100120006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v89-rotation-smoke-100130001-consumed-v1",
      disposition: "consumed",
      startSeed: 100130001,
      endSeed: 100130006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v90-prefix-labels-100140001-aborted-v1",
      disposition: "consumed",
      startSeed: 100140001,
      endSeed: 100140036,
      retirementReason: "two-completed-before-card-review-abort-no-model-or-dataset",
    }),
    Object.freeze({
      id: "frostlamp-v90-prereview-smoke-100170001-consumed-v1",
      disposition: "consumed",
      startSeed: 100170001,
      endSeed: 100170006,
      retirementReason: "pre-review-smoke-superseded-spell-bonus-fix",
    }),
    Object.freeze({
      id: "frostlamp-v90-prereview-smoke-100180001-consumed-v1",
      disposition: "consumed",
      startSeed: 100180001,
      endSeed: 100180006,
      retirementReason: "pre-review-smoke-superseded-spell-bonus-fix",
    }),
    Object.freeze({
      id: "frostlamp-v90-rotation-smoke-100190001-consumed-v1",
      disposition: "consumed",
      startSeed: 100190001,
      endSeed: 100190006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v90-rotation-smoke-100200001-consumed-v1",
      disposition: "consumed",
      startSeed: 100200001,
      endSeed: 100200006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v90-public-prefix-labels-100210001-consumed-v1",
      disposition: "consumed",
      startSeed: 100210001,
      endSeed: 100210012,
      retirementReason: "offline-prefix-label-collection-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v90-public-prefix-labels-100210013-consumed-v1",
      disposition: "consumed",
      startSeed: 100210013,
      endSeed: 100210024,
      retirementReason: "offline-prefix-label-collection-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v90-public-prefix-labels-100210025-consumed-v1",
      disposition: "consumed",
      startSeed: 100210025,
      endSeed: 100210036,
      retirementReason: "offline-prefix-label-collection-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v91-rotation-smoke-100230001-consumed-v1",
      disposition: "consumed",
      startSeed: 100230001,
      endSeed: 100230006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v91-rotation-smoke-100240001-consumed-v1",
      disposition: "consumed",
      startSeed: 100240001,
      endSeed: 100240006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v91-poison-shield-100250001-consumed-v1",
      disposition: "consumed",
      startSeed: 100250001,
      endSeed: 100250024,
      retirementReason: "offline-diagnostic-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v91-scouting-history-100260001-consumed-v1",
      disposition: "consumed",
      startSeed: 100260001,
      endSeed: 100260024,
      retirementReason: "offline-diagnostic-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v92-rotation-smoke-100270001-consumed-v1",
      disposition: "consumed",
      startSeed: 100270001,
      endSeed: 100270006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v92-rotation-smoke-100280001-consumed-v1",
      disposition: "consumed",
      startSeed: 100280001,
      endSeed: 100280006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v92-personal-shield-scout-100290001-consumed-v1",
      disposition: "consumed",
      startSeed: 100290001,
      endSeed: 100290012,
      retirementReason: "seven-seat-scout-development-rejected",
    }),
    Object.freeze({
      id: "frostlamp-v93-aborted-rotation-smoke-100310001-consumed-v1",
      disposition: "consumed",
      startSeed: 100310001,
      endSeed: 100310006,
      retirementReason: "aborted-on-gold-spend-reference-error-no-report",
    }),
    Object.freeze({
      id: "frostlamp-v93-aborted-rotation-smoke-100320001-consumed-v1",
      disposition: "consumed",
      startSeed: 100320001,
      endSeed: 100320006,
      retirementReason: "aborted-on-gold-spend-reference-error-no-report",
    }),
    Object.freeze({
      id: "frostlamp-v93-cleave-opportunity-100330001-consumed-v1",
      disposition: "consumed",
      startSeed: 100330001,
      endSeed: 100330024,
      retirementReason: "actual-cleave-opportunity-diagnostic-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v93-rotation-smoke-100350001-consumed-v1",
      disposition: "consumed",
      startSeed: 100350001,
      endSeed: 100350006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v93-rotation-smoke-100360001-consumed-v1",
      disposition: "consumed",
      startSeed: 100360001,
      endSeed: 100360006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v94-rotation-smoke-100370001-consumed-v1",
      disposition: "consumed",
      startSeed: 100370001,
      endSeed: 100370006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v94-rotation-smoke-100380001-consumed-v1",
      disposition: "consumed",
      startSeed: 100380001,
      endSeed: 100380006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v94-early-cleave-invest-100390001-consumed-v1",
      disposition: "consumed",
      startSeed: 100390001,
      endSeed: 100390024,
      retirementReason: "actual-early-cleave-retention-diagnostic-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v95-rotation-smoke-100400001-consumed-v1",
      disposition: "consumed",
      startSeed: 100400001,
      endSeed: 100400006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v95-rotation-smoke-100410001-consumed-v1",
      disposition: "consumed",
      startSeed: 100410001,
      endSeed: 100410006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v95-balanced-initialization-demo-100420001-consumed-v1",
      disposition: "consumed",
      startSeed: 100420001,
      endSeed: 100430000,
      retirementReason: "initial-tribe-sampling-demonstration-envelope-retired-no-played-games",
    }),
    Object.freeze({
      id: "frostlamp-v95-balanced-initialization-demo-100440001-consumed-v1",
      disposition: "consumed",
      startSeed: 100440001,
      endSeed: 100450000,
      retirementReason: "initial-tribe-sampling-demonstration-envelope-retired-no-played-games",
    }),
    Object.freeze({
      id: "frostlamp-v96-rotation-smoke-100460001-consumed-v1",
      disposition: "consumed",
      startSeed: 100460001,
      endSeed: 100460006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v96-rotation-smoke-100470001-consumed-v1",
      disposition: "consumed",
      startSeed: 100470001,
      endSeed: 100470006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v95-cash-neutral-first-balanced-development-100480001-consumed-v1",
      disposition: "consumed",
      startSeed: 100480001,
      endSeed: 100490000,
      retirementReason: "whole-public-initialization-envelope-retired-24-actual-seven-seat-development-seeds-not-holdout",
    }),
    Object.freeze({
      id: "frostlamp-v97-rotation-smoke-100510001-consumed-v1",
      disposition: "consumed",
      startSeed: 100510001,
      endSeed: 100510006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v97-rotation-smoke-100520001-consumed-v1",
      disposition: "consumed",
      startSeed: 100520001,
      endSeed: 100520006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v96-owned-stat-target-balanced-development-100530001-consumed-v1",
      disposition: "consumed",
      startSeed: 100530001,
      endSeed: 100540000,
      retirementReason: "whole-public-initialization-envelope-retired-24-actual-seven-seat-development-seeds-not-holdout",
    }),
    Object.freeze({
      id: "frostlamp-v98-rotation-smoke-100560001-consumed-v1",
      disposition: "consumed",
      startSeed: 100560001,
      endSeed: 100560006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v98-rotation-smoke-100570001-consumed-v1",
      disposition: "consumed",
      startSeed: 100570001,
      endSeed: 100570006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v97-recruit-flow-balanced-diagnostic-100580001-consumed-v1",
      disposition: "consumed",
      startSeed: 100580001,
      endSeed: 100590000,
      retirementReason: "whole-initialization-envelope-retired-24-actual-flow-games-and-equivalence-replays-not-holdout",
    }),
    Object.freeze({
      id: "frostlamp-v99-rotation-smoke-100600001-consumed-v1",
      disposition: "consumed",
      startSeed: 100600001,
      endSeed: 100600006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v99-rotation-smoke-100610001-consumed-v1",
      disposition: "consumed",
      startSeed: 100610001,
      endSeed: 100610006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v98-three-gold-stop-balanced-development-100620001-consumed-v1",
      disposition: "consumed",
      startSeed: 100620001,
      endSeed: 100630000,
      retirementReason: "whole-public-initialization-envelope-retired-24-actual-seven-seat-development-seeds-not-holdout",
    }),
    Object.freeze({
      id: "frostlamp-v100-rotation-smoke-100650001-consumed-v1",
      disposition: "consumed",
      startSeed: 100650001,
      endSeed: 100650006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v100-rotation-smoke-100660001-consumed-v1",
      disposition: "consumed",
      startSeed: 100660001,
      endSeed: 100660006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v99-end-turn-sources-balanced-diagnostic-100670001-consumed-v1",
      disposition: "consumed",
      startSeed: 100670001,
      endSeed: 100680000,
      retirementReason: "whole-initialization-envelope-retired-24-actual-source-attribution-games-and-equivalence-replays-not-holdout",
    }),
    Object.freeze({
      id: "frostlamp-v99-visible-growth-inputs-balanced-diagnostic-100690001-consumed-v1",
      disposition: "consumed",
      startSeed: 100690001,
      endSeed: 100700000,
      retirementReason: "whole-initialization-envelope-retired-24-actual-visible-input-games-and-equivalence-replays-not-holdout",
    }),
    Object.freeze({
      id: "frostlamp-v100-hand-capacity-balanced-diagnostic-100730001-consumed-v1",
      disposition: "consumed",
      startSeed: 100730001,
      endSeed: 100740000,
      retirementReason: "whole-initialization-envelope-retired-24-actual-capacity-games-and-equivalence-replays-not-holdout",
    }),
    Object.freeze({
      id: "frostlamp-v100-full-hand-unlock-balanced-development-100750001-consumed-v1",
      disposition: "consumed",
      startSeed: 100750001,
      endSeed: 100760000,
      retirementReason: "whole-initialization-envelope-retired-24-seed-seven-seat-development-screen-not-holdout",
    }),
    Object.freeze({
      id: "frostlamp-v100-baller-sale-value-balanced-development-100810001-consumed-v1",
      disposition: "consumed",
      startSeed: 100810001,
      endSeed: 100820000,
      retirementReason: "whole-initialization-envelope-retired-24-seed-seven-seat-development-screen-not-holdout",
    }),
    Object.freeze({
      id: "frostlamp-v101-rotation-smoke-100850001-consumed-v1",
      disposition: "consumed",
      startSeed: 100850001,
      endSeed: 100850006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v101-rotation-smoke-100860001-consumed-v1",
      disposition: "consumed",
      startSeed: 100860001,
      endSeed: 100860006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v101-macaw-full-board-diagnostic-100870001-consumed-v1",
      disposition: "consumed",
      startSeed: 100870001,
      endSeed: 100872000,
      retirementReason: "whole-initialization-envelope-retired-24-real-combat-diagnostic-games-not-holdout",
    }),
    Object.freeze({
      id: "frostlamp-v101-resource-avenge-diagnostic-100890001-consumed-v1",
      disposition: "consumed",
      startSeed: 100890001,
      endSeed: 100892000,
      retirementReason: "whole-initialization-envelope-retired-24-real-combat-diagnostic-games-not-holdout",
    }),
    Object.freeze({
      id: "frostlamp-v102-rotation-smoke-100910001-consumed-v1",
      disposition: "consumed",
      startSeed: 100910001,
      endSeed: 100910006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v102-rotation-smoke-100920001-consumed-v1",
      disposition: "consumed",
      startSeed: 100920001,
      endSeed: 100920006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v102-target-spell-conversion-lost-100930001-consumed-v1",
      disposition: "consumed",
      startSeed: 100930001,
      endSeed: 100932000,
      retirementReason: "whole-initialization-envelope-retired-executor-reprovision-lost-artifacts-not-reproducible-evidence",
    }),
    Object.freeze({
      id: "frostlamp-v102-tavern-conversion-recovery-100940001-consumed-v1",
      disposition: "consumed",
      startSeed: 100940001,
      endSeed: 100942000,
      retirementReason: "whole-initialization-envelope-retired-24-real-target-conversion-diagnostic-games-not-holdout",
    }),
    Object.freeze({
      id: "frostlamp-v102-tavern-conversion-v7-dev-100950001-consumed-v1",
      disposition: "consumed",
      startSeed: 100950001,
      endSeed: 100952000,
      retirementReason: "whole-initialization-envelope-retired-192-game-seven-seat-development-rejected",
    }),
    Object.freeze({
      id: "frostlamp-v103-rotation-smoke-100970001-consumed-v1",
      disposition: "consumed",
      startSeed: 100970001,
      endSeed: 100970006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v103-rotation-smoke-100980001-consumed-v1",
      disposition: "consumed",
      startSeed: 100980001,
      endSeed: 100980006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v104-rotation-smoke-100990001-consumed-v1",
      disposition: "consumed",
      startSeed: 100990001,
      endSeed: 100990006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v104-rotation-smoke-101000001-consumed-v1",
      disposition: "consumed",
      startSeed: 101000001,
      endSeed: 101000006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v104-actual-spell-engine-sequence-101010001-consumed-v1",
      disposition: "consumed",
      startSeed: 101010001,
      endSeed: 101012000,
      retirementReason: "initialization-envelope-and-actual-diagnostic-exposure-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v104-historical-compat-101030001-consumed-v1",
      disposition: "consumed",
      startSeed: 101030001,
      endSeed: 101030006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v105-rotation-smoke-101040001-consumed-v1",
      disposition: "consumed",
      startSeed: 101040001,
      endSeed: 101040006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v105-rotation-smoke-101050001-consumed-v1",
      disposition: "consumed",
      startSeed: 101050001,
      endSeed: 101050006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v106-historical-compatibility-101060001-consumed-v1",
      disposition: "consumed",
      startSeed: 101060001,
      endSeed: 101060006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v106-rotation-smoke-101070001-consumed-v1",
      disposition: "consumed",
      startSeed: 101070001,
      endSeed: 101070006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v106-rotation-smoke-101080001-consumed-v1",
      disposition: "consumed",
      startSeed: 101080001,
      endSeed: 101080006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v107-historical-compatibility-101090001-consumed-v1",
      disposition: "consumed",
      startSeed: 101090001,
      endSeed: 101090006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v107-rotation-smoke-101100001-consumed-v1",
      disposition: "consumed",
      startSeed: 101100001,
      endSeed: 101100006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v107-rotation-smoke-101110001-consumed-v1",
      disposition: "consumed",
      startSeed: 101110001,
      endSeed: 101110006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v108-rotation-smoke-101120001-consumed-v1",
      disposition: "consumed",
      startSeed: 101120001,
      endSeed: 101120006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v108-rotation-smoke-101130001-consumed-v1",
      disposition: "consumed",
      startSeed: 101130001,
      endSeed: 101130006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v108-rotation-smoke-101140001-consumed-v1",
      disposition: "consumed",
      startSeed: 101140001,
      endSeed: 101140006,
      retirementReason: "live-rotation-compatibility-smoke-not-independent-promotion",
    }),
    Object.freeze({
      id: "held-battlecry-cycle-v1-initialization-envelope-consumed",
      disposition: "consumed",
      startSeed: 101150001,
      endSeed: 101152000,
      retirementReason: "actual-recruit-diagnostic-not-independent-promotion",
    }),
    Object.freeze({
      id: "visible-recurring-growth-v7-initialization-envelope-consumed",
      disposition: "consumed",
      startSeed: 101190001,
      endSeed: 101192000,
      retirementReason: "rejected-seven-seat-development-not-independent-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v109-101160001-consumed-v1",
      disposition: "consumed",
      startSeed: 101160001,
      endSeed: 101160006,
      retirementReason: "historical-v108-before-after-compatibility-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v109-101170001-consumed-v1",
      disposition: "consumed",
      startSeed: 101170001,
      endSeed: 101170006,
      retirementReason: "v109-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v109-101180001-consumed-v1",
      disposition: "consumed",
      startSeed: 101180001,
      endSeed: 101180006,
      retirementReason: "v109-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v110-101220001-consumed-v1",
      disposition: "consumed",
      startSeed: 101220001,
      endSeed: 101220006,
      retirementReason: "historical-v109-before-after-compatibility-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v110-101230001-consumed-v1",
      disposition: "consumed",
      startSeed: 101230001,
      endSeed: 101230006,
      retirementReason: "v110-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v110-101240001-consumed-v1",
      disposition: "consumed",
      startSeed: 101240001,
      endSeed: 101240006,
      retirementReason: "v110-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v110-mission-economy-101280001-consumed-v1",
      disposition: "consumed",
      startSeed: 101280001,
      endSeed: 101282000,
      retirementReason: "observational-mission-economy-initialization-envelope-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v111-101250001-consumed-v1",
      disposition: "consumed",
      startSeed: 101250001,
      endSeed: 101250006,
      retirementReason: "historical-v110-before-after-compatibility-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v111-101260001-consumed-v1",
      disposition: "consumed",
      startSeed: 101260001,
      endSeed: 101260006,
      retirementReason: "v111-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v111-101270001-consumed-v1",
      disposition: "consumed",
      startSeed: 101270001,
      endSeed: 101270006,
      retirementReason: "v111-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v111-recruit-combat-lineage-101290001-consumed-v1",
      disposition: "consumed",
      startSeed: 101290001,
      endSeed: 101292000,
      retirementReason: "recruit-combat-lineage-initialization-envelope-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v112-101310001-consumed-v1",
      disposition: "consumed",
      startSeed: 101310001,
      endSeed: 101310006,
      retirementReason: "historical-v111-compatibility-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v112-101320001-consumed-v1",
      disposition: "consumed",
      startSeed: 101320001,
      endSeed: 101320006,
      retirementReason: "v112-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v112-101330001-consumed-v1",
      disposition: "consumed",
      startSeed: 101330001,
      endSeed: 101330006,
      retirementReason: "v112-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v112-paid-minion-journey-101300001-consumed-v1",
      disposition: "consumed",
      startSeed: 101300001,
      endSeed: 101302000,
      retirementReason: "paid-minion-journey-initialization-envelope-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v113-101340001-consumed-v1",
      disposition: "consumed",
      startSeed: 101340001,
      endSeed: 101340006,
      retirementReason: "historical-v112-compatibility-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v113-101350001-consumed-v1",
      disposition: "consumed",
      startSeed: 101350001,
      endSeed: 101350006,
      retirementReason: "v113-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v113-101360001-consumed-v1",
      disposition: "consumed",
      startSeed: 101360001,
      endSeed: 101360006,
      retirementReason: "v113-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v114-101370001-consumed-v1",
      disposition: "consumed",
      startSeed: 101370001,
      endSeed: 101370006,
      retirementReason: "historical-v113-compatibility-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v114-101380001-consumed-v1",
      disposition: "consumed",
      startSeed: 101380001,
      endSeed: 101380006,
      retirementReason: "v114-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v114-101390001-consumed-v1",
      disposition: "consumed",
      startSeed: 101390001,
      endSeed: 101390006,
      retirementReason: "v114-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v114-paid-cycle-value-101430001-consumed-v1",
      disposition: "consumed",
      startSeed: 101430001,
      endSeed: 101432000,
      retirementReason: "paid-cycle-value-initialization-envelope-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v115-101400001-consumed-v1",
      disposition: "consumed",
      startSeed: 101400001,
      endSeed: 101400006,
      retirementReason: "historical-v114-compatibility-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v115-101410001-consumed-v1",
      disposition: "consumed",
      startSeed: 101410001,
      endSeed: 101410006,
      retirementReason: "v115-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v115-101420001-consumed-v1",
      disposition: "consumed",
      startSeed: 101420001,
      endSeed: 101420006,
      retirementReason: "v115-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v116-101440001-consumed-v1",
      disposition: "consumed",
      startSeed: 101440001,
      endSeed: 101440006,
      retirementReason: "historical-v115-compatibility-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v116-101450001-consumed-v1",
      disposition: "consumed",
      startSeed: 101450001,
      endSeed: 101450006,
      retirementReason: "v116-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v116-101460001-consumed-v1",
      disposition: "consumed",
      startSeed: 101460001,
      endSeed: 101460006,
      retirementReason: "v116-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v116-battlecry-discounts-101470001-consumed-v1",
      disposition: "consumed",
      startSeed: 101470001,
      endSeed: 101472000,
      retirementReason: "battlecry-discount-initialization-envelope-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v117-101490001-consumed-v1",
      disposition: "consumed",
      startSeed: 101490001,
      endSeed: 101490006,
      retirementReason: "historical-v116-compatibility-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v117-101500001-consumed-v1",
      disposition: "consumed",
      startSeed: 101500001,
      endSeed: 101500006,
      retirementReason: "v117-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v117-101510001-consumed-v1",
      disposition: "consumed",
      startSeed: 101510001,
      endSeed: 101510006,
      retirementReason: "v117-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v117-local-prefix-101530001-consumed-v1",
      disposition: "consumed",
      startSeed: 101530001,
      endSeed: 101530012,
      retirementReason: "single-recruit-planning-prefix-development-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v118-101550001-consumed-v1",
      disposition: "consumed",
      startSeed: 101550001,
      endSeed: 101550006,
      retirementReason: "historical-v117-compatibility-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v118-101560001-consumed-v1",
      disposition: "consumed",
      startSeed: 101560001,
      endSeed: 101560006,
      retirementReason: "v118-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v118-101570001-consumed-v1",
      disposition: "consumed",
      startSeed: 101570001,
      endSeed: 101570006,
      retirementReason: "v118-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v118-beast-spells-101590001-consumed-v1",
      disposition: "consumed",
      startSeed: 101590001,
      endSeed: 101592000,
      retirementReason: "public-initialization-selected-beast-spell-diagnostic-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v119-101610001-consumed-v1",
      disposition: "consumed",
      startSeed: 101610001,
      endSeed: 101610006,
      retirementReason: "historical-v118-compatibility-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v119-101620001-consumed-v1",
      disposition: "consumed",
      startSeed: 101620001,
      endSeed: 101620006,
      retirementReason: "v119-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v119-101630001-consumed-v1",
      disposition: "consumed",
      startSeed: 101630001,
      endSeed: 101630006,
      retirementReason: "v119-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v119-high-tier-starts-101650001-consumed-v1",
      disposition: "consumed",
      startSeed: 101650001,
      endSeed: 101650024,
      retirementReason: "natural-first-high-tier-decision-start-diagnostic-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v120-101670001-consumed-v1",
      disposition: "consumed",
      startSeed: 101670001,
      endSeed: 101670006,
      retirementReason: "historical-v119-compatibility-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v120-101680001-consumed-v1",
      disposition: "consumed",
      startSeed: 101680001,
      endSeed: 101680006,
      retirementReason: "v120-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v120-101690001-consumed-v1",
      disposition: "consumed",
      startSeed: 101690001,
      endSeed: 101690006,
      retirementReason: "v120-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v120-high-tier-growth-chain-101710001-consumed-v1",
      disposition: "consumed",
      startSeed: 101710001,
      endSeed: 101710024,
      retirementReason: "single-recruit-growth-chain-development-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v121-101740001-consumed-v1",
      disposition: "consumed",
      startSeed: 101740001,
      endSeed: 101740006,
      retirementReason: "historical-v120-compatibility-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v121-101750001-consumed-v1",
      disposition: "consumed",
      startSeed: 101750001,
      endSeed: 101750006,
      retirementReason: "v121-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v121-101760001-consumed-v1",
      disposition: "consumed",
      startSeed: 101760001,
      endSeed: 101760006,
      retirementReason: "v121-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v121-edge-battlecry-101770001-consumed-v1",
      disposition: "consumed",
      startSeed: 101770001,
      endSeed: 101770024,
      retirementReason: "seven-seat-development-no-actual-divergence-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v122-101800001-consumed-v1",
      disposition: "consumed",
      startSeed: 101800001,
      endSeed: 101800006,
      retirementReason: "historical-v121-compatibility-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v122-101810001-consumed-v1",
      disposition: "consumed",
      startSeed: 101810001,
      endSeed: 101810006,
      retirementReason: "v122-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v122-101820001-consumed-v1",
      disposition: "consumed",
      startSeed: 101820001,
      endSeed: 101820006,
      retirementReason: "v122-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v122-targeted-buff-retention-101830001-consumed-v1",
      disposition: "consumed",
      startSeed: 101830001,
      endSeed: 101830024,
      retirementReason: "actual-targeted-buff-retention-diagnostic-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-historical-v122-101840001-consumed-v1",
      disposition: "consumed",
      startSeed: 101840001,
      endSeed: 101840006,
      retirementReason: "historical-v122-compatibility-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v123-101850001-consumed-v1",
      disposition: "consumed",
      startSeed: 101850001,
      endSeed: 101850006,
      retirementReason: "v123-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v123-101860001-consumed-v1",
      disposition: "consumed",
      startSeed: 101860001,
      endSeed: 101860006,
      retirementReason: "v123-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v123-late-multi-replan-101870001-consumed-v1",
      disposition: "consumed",
      startSeed: 101870001,
      endSeed: 101870012,
      retirementReason: "bounded-late-multi-replan-development-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-historical-v123-101880001-consumed-v1",
      disposition: "consumed",
      startSeed: 101880001,
      endSeed: 101880006,
      retirementReason: "historical-v123-compatibility-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v124-101890001-consumed-v1",
      disposition: "consumed",
      startSeed: 101890001,
      endSeed: 101890006,
      retirementReason: "v124-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v124-101900001-consumed-v1",
      disposition: "consumed",
      startSeed: 101900001,
      endSeed: 101900006,
      retirementReason: "v124-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v124-visible-choice-bridge-101910001-consumed-v1",
      disposition: "consumed",
      startSeed: 101910001,
      endSeed: 101910012,
      retirementReason: "visible-choice-bridge-engineering-coverage-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-historical-v124-101920001-consumed-v1",
      disposition: "consumed",
      startSeed: 101920001,
      endSeed: 101920006,
      retirementReason: "historical-v124-compatibility-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v125-101930001-consumed-v1",
      disposition: "consumed",
      startSeed: 101930001,
      endSeed: 101930006,
      retirementReason: "v125-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v125-101940001-consumed-v1",
      disposition: "consumed",
      startSeed: 101940001,
      endSeed: 101940006,
      retirementReason: "v125-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v125-combat-generated-settlement-101950001-consumed-v1",
      disposition: "consumed",
      startSeed: 101950001,
      endSeed: 101950024,
      retirementReason: "actual-combat-generated-reward-settlement-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-historical-v125-101960001-consumed-v1",
      disposition: "consumed",
      startSeed: 101960001,
      endSeed: 101960006,
      retirementReason: "historical-v125-compatibility-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v126-101970001-consumed-v1",
      disposition: "consumed",
      startSeed: 101970001,
      endSeed: 101970006,
      retirementReason: "v126-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v126-101980001-consumed-v1",
      disposition: "consumed",
      startSeed: 101980001,
      endSeed: 101980006,
      retirementReason: "v126-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v126-chromadrake-replacement-101990001-consumed-v1",
      disposition: "consumed",
      startSeed: 101990001,
      endSeed: 101990024,
      retirementReason: "natural-chromadrake-stop-diagnostic-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-historical-v126-102000001-consumed-v1",
      disposition: "consumed",
      startSeed: 102000001,
      endSeed: 102000006,
      retirementReason: "historical-v126-compatibility-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v127-102010001-consumed-v1",
      disposition: "consumed",
      startSeed: 102010001,
      endSeed: 102010006,
      retirementReason: "v127-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v127-102020001-consumed-v1",
      disposition: "consumed",
      startSeed: 102020001,
      endSeed: 102020006,
      retirementReason: "v127-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-historical-v127-102030001-consumed-v1",
      disposition: "consumed",
      startSeed: 102030001,
      endSeed: 102030006,
      retirementReason: "historical-v127-compatibility-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v128-102040001-consumed-v1",
      disposition: "consumed",
      startSeed: 102040001,
      endSeed: 102040006,
      retirementReason: "v128-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v128-102050001-consumed-v1",
      disposition: "consumed",
      startSeed: 102050001,
      endSeed: 102050006,
      retirementReason: "v128-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v128-102060001-consumed-v1",
      disposition: "consumed",
      startSeed: 102060001,
      endSeed: 102060024,
      retirementReason: "v128-golden-touch-settlement-diagnostic-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-historical-v128-102070001-consumed-v1",
      disposition: "consumed",
      startSeed: 102070001,
      endSeed: 102070006,
      retirementReason: "historical-v128-compatibility-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v129-102080001-consumed-v1",
      disposition: "consumed",
      startSeed: 102080001,
      endSeed: 102080006,
      retirementReason: "v129-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v129-102090001-consumed-v1",
      disposition: "consumed",
      startSeed: 102090001,
      endSeed: 102090006,
      retirementReason: "v129-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v129-102100001-consumed-v1",
      disposition: "consumed",
      startSeed: 102100001,
      endSeed: 102100024,
      retirementReason: "v129-golden-touch-timing-diagnostic-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v129-102110001-consumed-v1",
      disposition: "consumed",
      startSeed: 102110001,
      endSeed: 102110006,
      retirementReason: "historical-v129-compatibility-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v130-102120001-consumed-v1",
      disposition: "consumed",
      startSeed: 102120001,
      endSeed: 102120006,
      retirementReason: "v130-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v130-102130001-consumed-v1",
      disposition: "consumed",
      startSeed: 102130001,
      endSeed: 102130006,
      retirementReason: "v130-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v130-102140001-consumed-v1",
      disposition: "consumed",
      startSeed: 102140001,
      endSeed: 102140006,
      retirementReason: "historical-v130-compatibility-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v131-102150001-consumed-v1",
      disposition: "consumed",
      startSeed: 102150001,
      endSeed: 102150006,
      retirementReason: "v131-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v131-102160001-consumed-v1",
      disposition: "consumed",
      startSeed: 102160001,
      endSeed: 102160006,
      retirementReason: "v131-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "bloodfin-timing-v1-102170001-consumed-v1",
      disposition: "consumed",
      startSeed: 102170001,
      endSeed: 102170048,
      retirementReason: "actual-cast-timing-diagnostic-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v131-102180001-consumed-v1",
      disposition: "consumed",
      startSeed: 102180001,
      endSeed: 102180006,
      retirementReason: "historical-v131-compatibility-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v132-102190001-consumed-v1",
      disposition: "consumed",
      startSeed: 102190001,
      endSeed: 102190006,
      retirementReason: "v132-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v132-102200001-consumed-v1",
      disposition: "consumed",
      startSeed: 102200001,
      endSeed: 102200006,
      retirementReason: "v132-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "discover-route-v1-102210001-consumed-v1",
      disposition: "consumed",
      startSeed: 102210001,
      endSeed: 102210028,
      retirementReason: "single-seat-development-screen-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v133-102220001-retired-cloud-loss",
      disposition: "consumed",
      startSeed: 102220001,
      endSeed: 102220006,
      retirementReason: "previous-v133-development-workspace-lost-never-reuse",
    }),
    Object.freeze({
      id: "frostlamp-v133-102230001-retired-cloud-loss",
      disposition: "consumed",
      startSeed: 102230001,
      endSeed: 102230006,
      retirementReason: "previous-v133-development-workspace-lost-never-reuse",
    }),
    Object.freeze({
      id: "frostlamp-v133-102240001-retired-cloud-loss",
      disposition: "consumed",
      startSeed: 102240001,
      endSeed: 102240006,
      retirementReason: "previous-v133-development-workspace-lost-never-reuse",
    }),
    Object.freeze({
      id: "frostlamp-v133-102250001-retired-cloud-loss",
      disposition: "consumed",
      startSeed: 102250001,
      endSeed: 102250006,
      retirementReason: "previous-v133-development-workspace-lost-never-reuse",
    }),
    Object.freeze({
      id: "frostlamp-v133-102260001-retired-cloud-loss",
      disposition: "consumed",
      startSeed: 102260001,
      endSeed: 102260006,
      retirementReason: "previous-v133-development-workspace-lost-never-reuse",
    }),
    Object.freeze({
      id: "frostlamp-v133-102270001-retired-cloud-loss",
      disposition: "consumed",
      startSeed: 102270001,
      endSeed: 102270003,
      retirementReason: "previous-v133-development-workspace-lost-never-reuse",
    }),
    Object.freeze({
      id: "frostlamp-v133-102280001-retired-cloud-loss",
      disposition: "consumed",
      startSeed: 102280001,
      endSeed: 102280006,
      retirementReason: "previous-v133-development-workspace-lost-never-reuse",
    }),
    Object.freeze({
      id: "frostlamp-v133-102290001-retired-cloud-loss",
      disposition: "consumed",
      startSeed: 102290001,
      endSeed: 102290006,
      retirementReason: "previous-v133-development-workspace-lost-never-reuse",
    }),
    Object.freeze({
      id: "frostlamp-v133-102300001-retired-cloud-loss",
      disposition: "consumed",
      startSeed: 102300001,
      endSeed: 102300003,
      retirementReason: "previous-v133-development-workspace-lost-never-reuse",
    }),
    Object.freeze({
      id: "frostlamp-v133-102310001-rebuild-consumed",
      disposition: "consumed",
      startSeed: 102310001,
      endSeed: 102310003,
      retirementReason: "historical-compatibility-or-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v133-102320001-rebuild-consumed",
      disposition: "consumed",
      startSeed: 102320001,
      endSeed: 102320006,
      retirementReason: "historical-compatibility-or-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v133-102330001-rebuild-consumed",
      disposition: "consumed",
      startSeed: 102330001,
      endSeed: 102330006,
      retirementReason: "historical-compatibility-or-rotation-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v133-102340001-final-consumed",
      disposition: "consumed",
      startSeed: 102340001,
      endSeed: 102340003,
      retirementReason: "final-description-fix-rotation-compatibility-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v133-102350001-final-consumed",
      disposition: "consumed",
      startSeed: 102350001,
      endSeed: 102350006,
      retirementReason: "final-description-fix-rotation-compatibility-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v133-102360001-final-consumed",
      disposition: "consumed",
      startSeed: 102360001,
      endSeed: 102360006,
      retirementReason: "final-description-fix-rotation-compatibility-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v134-102370001-consumed-v1",
      disposition: "consumed",
      startSeed: 102370001,
      endSeed: 102370003,
      retirementReason: "native-activation-rotation-compatibility-or-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v134-102380001-consumed-v1",
      disposition: "consumed",
      startSeed: 102380001,
      endSeed: 102380006,
      retirementReason: "native-activation-rotation-compatibility-or-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v134-102390001-consumed-v1",
      disposition: "consumed",
      startSeed: 102390001,
      endSeed: 102390006,
      retirementReason: "native-activation-rotation-compatibility-or-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v135-102400001-consumed-v1",
      disposition: "consumed",
      startSeed: 102400001,
      endSeed: 102400003,
      retirementReason: "targeted-activation-compatibility-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v135-102410001-consumed-v1",
      disposition: "consumed",
      startSeed: 102410001,
      endSeed: 102410012,
      retirementReason: "targeted-activation-preliminary-rule-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v135-102420001-consumed-v1",
      disposition: "consumed",
      startSeed: 102420001,
      endSeed: 102420012,
      retirementReason: "targeted-activation-preliminary-rule-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v135-102430001-consumed-v1",
      disposition: "consumed",
      startSeed: 102430001,
      endSeed: 102430006,
      retirementReason: "targeted-activation-final-rule-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v135-102440001-consumed-v1",
      disposition: "consumed",
      startSeed: 102440001,
      endSeed: 102440006,
      retirementReason: "targeted-activation-final-rule-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v136-102450001-consumed-v1",
      disposition: "consumed",
      startSeed: 102450001,
      endSeed: 102450003,
      retirementReason: "fixed-target-battlecry-compatibility-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v136-102460001-consumed-v1",
      disposition: "consumed",
      startSeed: 102460001,
      endSeed: 102460012,
      retirementReason: "fixed-target-battlecry-natural-rule-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v136-102470001-consumed-v1",
      disposition: "consumed",
      startSeed: 102470001,
      endSeed: 102470012,
      retirementReason: "fixed-target-battlecry-natural-rule-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v136-102480001-grant-fate-consumed-v1",
      disposition: "consumed",
      startSeed: 102480001,
      endSeed: 102480032,
      retirementReason: "natural-end-turn-grant-fate-diagnostic-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v136-102490001-grant-fate-unrun-sealed-v1",
      disposition: "sealed",
      startSeed: 102490001,
      endSeed: 102490200,
    }),
    Object.freeze({
      id: "frostlamp-v137-102500001-consumed-v1",
      disposition: "consumed",
      startSeed: 102500001,
      endSeed: 102500003,
      retirementReason: "banker-previous-roster-compatibility-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v137-102510001-consumed-v1",
      disposition: "consumed",
      startSeed: 102510001,
      endSeed: 102510024,
      retirementReason: "banker-native-offer-discount-rule-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v137-102520001-consumed-v1",
      disposition: "consumed",
      startSeed: 102520001,
      endSeed: 102520008,
      retirementReason: "banker-final-overflow-guard-rule-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v137-102530001-cheap-purchase-growth-consumed-v1",
      disposition: "consumed",
      startSeed: 102530001,
      endSeed: 102530048,
      retirementReason: "natural-cheap-purchase-growth-diagnostic-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v137-102540001-compat-consumed-v1",
      disposition: "consumed",
      startSeed: 102540001,
      endSeed: 102540003,
      retirementReason: "temple-previous-roster-compatibility-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v138-102550001-smoke-consumed-v1",
      disposition: "consumed",
      startSeed: 102550001,
      endSeed: 102550024,
      retirementReason: "temple-zero-gold-activation-rule-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v138-102560001-temple-keyword-growth-consumed-v1",
      disposition: "consumed",
      startSeed: 102560001,
      endSeed: 102560048,
      retirementReason: "actual-temple-keyword-growth-observation-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v138-102570001-compat-consumed-v1",
      disposition: "consumed",
      startSeed: 102570001,
      endSeed: 102570003,
      retirementReason: "ossifier-previous-roster-compatibility-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v139-102580001-smoke-consumed-v1",
      disposition: "consumed",
      startSeed: 102580001,
      endSeed: 102580032,
      retirementReason: "ossifier-real-summon-rule-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v139-102590001-compat-consumed-v1",
      disposition: "consumed",
      startSeed: 102590001,
      endSeed: 102590003,
      retirementReason: "typed-summon-previous-roster-compatibility-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v140-102600001-smoke-consumed-v1",
      disposition: "consumed",
      startSeed: 102600001,
      endSeed: 102600032,
      retirementReason: "abomination-actual-summon-rule-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v140-102610001-compat-consumed-v1",
      disposition: "consumed",
      startSeed: 102610001,
      endSeed: 102610003,
      retirementReason: "scaretaker-previous-roster-compatibility-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v141-102620001-smoke-consumed-v1",
      disposition: "consumed",
      startSeed: 102620001,
      endSeed: 102620032,
      retirementReason: "scaretaker-actual-ritual-rule-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v141-102630001-summon-overflow-growth-consumed-v1",
      disposition: "consumed",
      startSeed: 102630001,
      endSeed: 102630048,
      retirementReason: "actual-summon-growth-and-rally-observation-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v141-102640001-compat-consumed-v1",
      disposition: "consumed",
      startSeed: 102640001,
      endSeed: 102640003,
      retirementReason: "graveyard-skulker-previous-roster-compatibility-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v142-102650001-smoke-consumed-v1",
      disposition: "consumed",
      startSeed: 102650001,
      endSeed: 102650032,
      retirementReason: "graveyard-skulker-actual-destruction-and-gold-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v142-102660001-compat-consumed-v1",
      disposition: "consumed",
      startSeed: 102660001,
      endSeed: 102660003,
      retirementReason: "unbound-tempest-previous-roster-compatibility-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v143-102670001-smoke-consumed-v1",
      disposition: "consumed",
      startSeed: 102670001,
      endSeed: 102670048,
      retirementReason: "unbound-tempest-actual-elemental-play-and-stat-copy-smoke-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v143-102680001-resilient-exchange-consumed-v1",
      disposition: "consumed",
      startSeed: 102680001,
      endSeed: 102680048,
      retirementReason: "actual-resilient-exchange-gate-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v143-102690001-resilient-role-development-consumed-v1",
      disposition: "consumed",
      startSeed: 102690001,
      endSeed: 102690032,
      retirementReason: "independent-seven-seat-resilient-role-development-rejected",
    }),
    Object.freeze({
      id: "frostlamp-v143-102710001-bonus-keyword-gain-diagnostic-consumed-v1",
      disposition: "consumed",
      startSeed: 102710001,
      endSeed: 102710048,
      retirementReason: "actual-audited-bonus-keyword-gain-observation-and-prior-source-parity-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v143-102720001-bonus-keyword-gain-stage2-consumed-v1",
      disposition: "consumed",
      startSeed: 102720001,
      endSeed: 102720032,
      retirementReason: "stage2-actual-recruit-keyword-grant-and-ordered-prior-receipt-parity-diagnostic-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v144-102730001-mission-rule-smoke-consumed-v1",
      disposition: "consumed",
      startSeed: 102730001,
      endSeed: 102730016,
      retirementReason: "paired-natural-game-mission-rule-compatibility-smoke-not-ai-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v144-102740001-bonus-keyword-combat-stage3-consumed-v1",
      disposition: "consumed",
      startSeed: 102740001,
      endSeed: 102740032,
      retirementReason: "stage3-actual-direct-combat-keyword-grant-and-prior-receipt-parity-not-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v145-102750001-decoy-conjurer-native-smoke-consumed-v1",
      disposition: "consumed",
      startSeed: 102750001,
      endSeed: 102750048,
      retirementReason: "native-decoy-visible-shop-transfer-and-phase-parity-not-ai-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v144-102751001-retained-source-compat-consumed-v1",
      disposition: "consumed",
      startSeed: 102751001,
      endSeed: 102751008,
      retirementReason: "v145-update-exact-prior-v144-source-compatibility",
    }),
    Object.freeze({
      id: "frostlamp-v146-102760001-maw-caster-native-smoke-consumed-v1",
      disposition: "consumed",
      startSeed: 102760001,
      endSeed: 102760048,
      retirementReason: "native-maw-caster-actual-sacrifice-discover-and-phase-parity-not-ai-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v145-102761001-retained-source-compat-consumed-v1",
      disposition: "consumed",
      startSeed: 102761001,
      endSeed: 102761008,
      retirementReason: "v146-update-exact-prior-v145-source-compatibility",
    }),
    Object.freeze({
      id: "frostlamp-v146-102770001-maw-caster-final-smoke-consumed-v1",
      disposition: "consumed",
      startSeed: 102770001,
      endSeed: 102770032,
      retirementReason: "final-native-single-sacrifice-after-war-drum-and-recurring-engine-review-not-ai-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v145-102771001-final-retained-source-compat-consumed-v1",
      disposition: "consumed",
      startSeed: 102771001,
      endSeed: 102771008,
      retirementReason: "v146-final-after-review-exact-prior-v145-source-compatibility",
    }),
    Object.freeze({
      id: "frostlamp-v146-102780001-bonus-keyword-stage4-consumed-v1",
      disposition: "consumed",
      startSeed: 102780001,
      endSeed: 102780032,
      retirementReason: "same-pool-native-conditional-shield-targeted-venomous-diagnostic-not-ai-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v147-102790001-reef-explorer-native-smoke-consumed-v1",
      disposition: "consumed",
      startSeed: 102790001,
      endSeed: 102790032,
      retirementReason: "native-reef-explorer-discovery-legal-type-smoke-not-ai-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v146-102791001-reef-explorer-retained-compat-consumed-v1",
      disposition: "consumed",
      startSeed: 102791001,
      endSeed: 102791008,
      retirementReason: "v147-exact-prior-v146-compatibility",
    }),
    Object.freeze({
      id: "frostlamp-v147-102800001-multistrike-order-development-consumed-v1",
      disposition: "consumed",
      startSeed: 102800001,
      endSeed: 102800049,
      retirementReason: "pre-registered-single-seat-multistrike-order-development-screen-not-formal-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v148-102810001-prototype-builder-native-smoke-consumed-v1",
      disposition: "consumed",
      startSeed: 102810001,
      endSeed: 102810032,
      retirementReason: "native-prototype-builder-summon-smoke-not-ai-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v147-102811001-prototype-builder-retained-compat-consumed-v1",
      disposition: "consumed",
      startSeed: 102811001,
      endSeed: 102811008,
      retirementReason: "v148-exact-prior-v147-compatibility",
    }),
    Object.freeze({
      id: "frostlamp-v149-102820001-post-opening-space-retired-spells-smoke-consumed-v1",
      disposition: "consumed",
      startSeed: 102820001,
      endSeed: 102820032,
      retirementReason: "native-space-summon-timing-and-three-spell-retirement-smoke-not-ai-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v148-102821001-space-timing-retained-compat-consumed-v1",
      disposition: "consumed",
      startSeed: 102821001,
      endSeed: 102821008,
      retirementReason: "v149-exact-prior-v148-compatibility",
    }),
    Object.freeze({
      id: "frostlamp-v150-102830001-generated-only-prints-smoke-consumed-v1",
      disposition: "consumed",
      startSeed: 102830001,
      endSeed: 102830032,
      retirementReason: "native-generated-only-spell-prints-not-ai-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v149-102831001-generated-prints-retained-compat-consumed-v1",
      disposition: "consumed",
      startSeed: 102831001,
      endSeed: 102831008,
      retirementReason: "v150-exact-prior-v149-compatibility",
    }),
    Object.freeze({
      id: "frostlamp-v151-102840001-retired-source-minions-smoke-consumed-v1",
      disposition: "consumed",
      startSeed: 102840001,
      endSeed: 102840032,
      retirementReason: "native-source-minion-retirement-not-ai-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v150-102841001-retired-source-minions-retained-compat-consumed-v1",
      disposition: "consumed",
      startSeed: 102841001,
      endSeed: 102841008,
      retirementReason: "v151-exact-prior-v150-compatibility",
    }),
    Object.freeze({
      id: "frostlamp-v151-102850001-permanent-deathrattle-activation-consumed-v1",
      disposition: "consumed",
      startSeed: 102850001,
      endSeed: 102850048,
      retirementReason: "native-permanent-deathrattle-observation-not-ai-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v152-102860001-patron-gatherer-smoke-consumed-v1",
      disposition: "consumed",
      startSeed: 102860001,
      endSeed: 102860032,
      retirementReason: "v152-native-card-smoke-not-ai-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v151-102861001-patron-compatibility-consumed-v1",
      disposition: "consumed",
      startSeed: 102861001,
      endSeed: 102861008,
      retirementReason: "exact-prior-v151-compatibility",
    }),
    Object.freeze({
      id: "frostlamp-v153-102870001-combat-self-damage-smoke-consumed-v1",
      disposition: "consumed",
      startSeed: 102870001,
      endSeed: 102870048,
      retirementReason: "versioned-native-combat-self-damage-not-ai-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v152-102871001-self-damage-compatibility-consumed-v1",
      disposition: "consumed",
      startSeed: 102871001,
      endSeed: 102871008,
      retirementReason: "exact-prior-v152-compatibility",
    }),
    Object.freeze({
      id: "frostlamp-v154-102880001-dream-inquisitor-smoke-consumed-v1",
      disposition: "consumed",
      startSeed: 102880001,
      endSeed: 102880048,
      retirementReason: "native-dream-inquisitor-rules-and-safety-smoke-not-ai-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v153-102881001-dream-compatibility-consumed-v1",
      disposition: "consumed",
      startSeed: 102881001,
      endSeed: 102881008,
      retirementReason: "exact-prior-v153-compatibility",
    }),
    Object.freeze({
      id: "frostlamp-v154-102890001-dream-acquisition-consumed-v1",
      disposition: "consumed",
      startSeed: 102890001,
      endSeed: 102890064,
      retirementReason: "native-visible-dream-acquisition-diagnostic-not-ai-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v155-102891001-earring-cycle-smoke-consumed-v1",
      disposition: "consumed",
      startSeed: 102891001,
      endSeed: 102891032,
      retirementReason: "native-fixed-earring-cycle-rules-and-dream-window-smoke-not-ai-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v154-102892001-earring-cycle-compatibility-consumed-v1",
      disposition: "consumed",
      startSeed: 102892001,
      endSeed: 102892008,
      retirementReason: "ordinary-stable-prior-v154-compatibility",
    }),
    Object.freeze({
      id: "frostlamp-v156-102900001-pain-promoter-smoke-consumed-v1",
      disposition: "consumed",
      startSeed: 102900001,
      endSeed: 102900048,
      retirementReason: "frozen-first-pain-promoter-smoke-aborted-on-confirmed-golden-anomaly-defect",
    }),
    Object.freeze({
      id: "frostlamp-v155-102901001-pain-promoter-compatibility-consumed-v1",
      disposition: "consumed",
      startSeed: 102901001,
      endSeed: 102901008,
      retirementReason: "first-pain-promoter-compatibility-range-retired-unrun-after-abort",
    }),
    Object.freeze({
      id: "frostlamp-v156-102902001-pain-promoter-fixed-smoke-consumed-v1",
      disposition: "consumed",
      startSeed: 102902001,
      endSeed: 102902032,
      retirementReason: "independent-actual-damage-history-and-golden-anomaly-fix-not-ai-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v155-102903001-pain-promoter-fixed-compatibility-consumed-v1",
      disposition: "consumed",
      startSeed: 102903001,
      endSeed: 102903008,
      retirementReason: "exact-prior-v155-compatibility",
    }),
    Object.freeze({
      id: "frostlamp-v156-102910001-health-resource-v1-consumed",
      disposition: "consumed",
      startSeed: 102910001,
      endSeed: 102910048,
      retirementReason: "frozen-native-health-resource-diagnostic-only-no-policy-candidate",
    }),
    Object.freeze({
      id: "frostlamp-v157-102920001-squirky-native-smoke-consumed",
      disposition: "consumed",
      startSeed: 102920001,
      endSeed: 102920032,
      retirementReason: "frozen-actual-new-card-rule-smoke-no-ai-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v156-102921001-squirky-compatibility-consumed",
      disposition: "consumed",
      startSeed: 102921001,
      endSeed: 102921008,
      retirementReason: "exact-prior-v156-compatibility",
    }),
    Object.freeze({
      id: "frostlamp-v157-102930001-squirky-shop-v1-consumed",
      disposition: "consumed",
      startSeed: 102930001,
      endSeed: 102930048,
      retirementReason: "frozen-natural-same-shop-squirky-diagnostic-no-policy-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v157-102940001-squirky-full-board-v1-consumed",
      disposition: "consumed",
      startSeed: 102940001,
      endSeed: 102940064,
      retirementReason: "frozen-natural-squirky-full-board-replacement-diagnostic-no-policy-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v157-102950001-squirky-conditional-v1-envelope-consumed",
      disposition: "consumed",
      startSeed: 102950001,
      endSeed: 102960000,
      retirementReason: "frozen-initial-public-tribe-conditional-envelope-48-outcome-games-no-policy-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v158-102960001-bandit-native-smoke-consumed",
      disposition: "consumed",
      startSeed: 102960001,
      endSeed: 102960032,
      retirementReason: "frozen-natural-bandit-rules-smoke-no-policy-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v157-102961001-bandit-compatibility-consumed",
      disposition: "consumed",
      startSeed: 102961001,
      endSeed: 102961008,
      retirementReason: "frozen-v157-native-compatibility-check",
    }),
    Object.freeze({
      id: "frostlamp-v159-102970001-coin-native-smoke-consumed",
      disposition: "consumed",
      startSeed: 102970001,
      endSeed: 102970032,
      retirementReason: "frozen-natural-coin-resource-smoke-no-policy-promotion",
    }),
    Object.freeze({
      id: "frostlamp-v158-102971001-coin-compatibility-consumed",
      disposition: "consumed",
      startSeed: 102971001,
      endSeed: 102971008,
      retirementReason: "frozen-v158-native-compatibility-check",
    }),
    Object.freeze({
      id: "frostlamp-v159-102980001-coin-discard-conditional-initialization-consumed",
      disposition: "consumed",
      startSeed: 102980001,
      endSeed: 102980128,
      retirementReason: "frozen-public-tribe-initialization-envelope-and-natural-coin-discard-opportunity-diagnostic",
    }),
    Object.freeze({
      id: "frostlamp-v159-102990001-coin-discard-hashed-conditional-consumed",
      disposition: "consumed",
      startSeed: 102990001,
      endSeed: 103000000,
      retirementReason: "frozen-hash-spaced-public-tribe-initialization-envelope-and-native-coin-discard-diagnostic",
    }),
    Object.freeze({
      id: "frostlamp-v160-103010001-six-retirements-natural-smoke-consumed",
      disposition: "consumed",
      startSeed: 103010001,
      endSeed: 103010032,
      retirementReason: "frozen-natural-v160-ordinary-pool-removal-and-save-diagnostic",
    }),
    Object.freeze({
      id: "frostlamp-v159-103011001-v160-legacy-parity-consumed",
      disposition: "consumed",
      startSeed: 103011001,
      endSeed: 103011008,
      retirementReason: "frozen-historical-v159-exact-state-parity-with-v160",
    }),
    Object.freeze({
      id: "frostlamp-v160-103020001-end-activation-window-consumed",
      disposition: "consumed",
      startSeed: 103020001,
      endSeed: 103020048,
      retirementReason: "frozen-native-post-recruit-activation-quote-diagnostic",
    }),
    Object.freeze({
      id: "frostlamp-v160-103030001-skulker-settlement-consumed",
      disposition: "consumed",
      startSeed: 103030001,
      endSeed: 103030032,
      retirementReason: "frozen-native-end-action-skulker-own-board-settlement-diagnostic",
    }),
    Object.freeze({
      id: "frostlamp-v160-103040001-skulker-bundle-consumed",
      disposition: "consumed",
      startSeed: 103040001,
      endSeed: 103040032,
      retirementReason: "frozen-native-destroy-buy-play-same-offer-bundle-diagnostic",
    }),
    Object.freeze({
      id: "frostlamp-v161-103050001-winners-bread-smoke-consumed",
      disposition: "consumed",
      startSeed: 103050001,
      endSeed: 103050032,
      retirementReason: "frozen-native-winners-bread-physical-cast-and-battle-result-settlement-smoke",
    }),
    Object.freeze({
      id: "frostlamp-v160-103051001-winners-bread-legacy-parity-consumed",
      disposition: "consumed",
      startSeed: 103051001,
      endSeed: 103051008,
      retirementReason: "frozen-legacy-v160-whole-state-compatibility-parity",
    }),
    Object.freeze({
      id: "frostlamp-v161-103060001-recruit-keyword-growth-parity-consumed",
      disposition: "consumed",
      startSeed: 103060001,
      endSeed: 103060032,
      retirementReason: "frozen-native-recruit-keyword-growth-three-path-parity",
    }),
    Object.freeze({
      id: "frostlamp-v161-103070001-combat-keyword-growth-parity-consumed",
      disposition: "consumed",
      startSeed: 103070001,
      endSeed: 103070032,
      retirementReason: "frozen-native-combat-keyword-growth-three-path-parity",
    }),
  ]);

export interface AiBenchmarkSeedAccessRequest {
  readonly startSeed: number;
  readonly seeds: number;
  readonly reservationId?: string;
  readonly reservationMode?: AiBenchmarkSeedReservationMode;
  readonly reservationProtocolSha256?: string;
  readonly reservationImplementationSha256?: string;
  readonly reservationConfirmation?: string;
  readonly reservationTrainingResultSha256?: string;
}

export interface AiBenchmarkSeedAccessDecision {
  readonly allowed: boolean;
  readonly ledgerEntryId: string | null;
  readonly reason: string | null;
}

function decision(
  allowed: boolean,
  ledgerEntryId: string | null,
  reason: string | null,
): Readonly<AiBenchmarkSeedAccessDecision> {
  return Object.freeze({ allowed, ledgerEntryId, reason });
}

/**
 * Pure seed-access decision used by every benchmark caller. A reservation is
 * deliberately capability-like: both its id and mode must match, and it only
 * grants the complete registered interval. Consumed intervals are never
 * reusable.
 */
export function evaluateAiBenchmarkSeedAccess(
  request: AiBenchmarkSeedAccessRequest,
): Readonly<AiBenchmarkSeedAccessDecision> {
  if (!Number.isSafeInteger(request.startSeed)) {
    return decision(false, null, "startSeed must be a safe integer");
  }
  if (!Number.isSafeInteger(request.seeds) || request.seeds <= 0) {
    return decision(false, null, "seeds must be a positive safe integer");
  }
  const endSeed = request.startSeed + request.seeds - 1;
  if (!Number.isSafeInteger(endSeed)) {
    return decision(false, null, "seed range must contain safe integers");
  }
  if (
    (request.reservationId === undefined) !==
    (request.reservationMode === undefined)
  ) {
    return decision(
      false,
      null,
      "reservationId and reservationMode must be supplied together",
    );
  }
  const cooperativeReservationRequested =
    request.reservationMode === AI_COOPERATIVE_CEM_TRAINING_RESERVATION_MODE ||
    request.reservationId === AI_COOPERATIVE_CEM_TRAINING_RESERVATION_ID ||
    request.reservationProtocolSha256 !== undefined ||
    request.reservationImplementationSha256 !== undefined ||
    request.reservationConfirmation !== undefined ||
    request.reservationTrainingResultSha256 !== undefined;
  if (
    cooperativeReservationRequested &&
    (request.reservationId === undefined ||
      request.reservationMode === undefined ||
      request.reservationProtocolSha256 === undefined ||
      request.reservationImplementationSha256 === undefined ||
      request.reservationConfirmation === undefined)
  ) {
    return decision(
      false,
      null,
      "cooperative CEM reservation id, mode, protocol, implementation, and confirmation must be supplied together",
    );
  }
  const cooperativeSelectionRequested =
    request.reservationMode === AI_COOPERATIVE_CEM_SELECTION_RESERVATION_MODE ||
    request.reservationId === AI_COOPERATIVE_CEM_SELECTION_RESERVATION_ID ||
    request.reservationTrainingResultSha256 !== undefined;
  if (
    cooperativeSelectionRequested &&
    request.reservationTrainingResultSha256 === undefined
  ) {
    return decision(
      false,
      null,
      "cooperative CEM selection requires the pinned training result SHA-256",
    );
  }

  const overlapping = AI_BENCHMARK_SEED_LEDGER.filter(
    (entry) =>
      request.startSeed <= entry.endSeed && endSeed >= entry.startSeed,
  );
  if (overlapping.length === 0) {
    if (
      request.reservationId !== undefined ||
      request.reservationMode !== undefined ||
      request.reservationProtocolSha256 !== undefined ||
      request.reservationImplementationSha256 !== undefined ||
      request.reservationConfirmation !== undefined ||
      request.reservationTrainingResultSha256 !== undefined
    ) {
      return decision(
        false,
        null,
        "a seed reservation may only be used for its registered interval",
      );
    }
    return decision(true, null, null);
  }
  if (overlapping.length !== 1) {
    return decision(
      false,
      null,
      "seed range overlaps multiple protected ledger entries",
    );
  }

  const entry = overlapping[0];
  if (entry.disposition === "consumed") {
    return decision(
      false,
      entry.id,
      `seed range overlaps consumed ledger entry ${entry.id}`,
    );
  }
  if (entry.disposition === "sealed") {
    return decision(
      false,
      entry.id,
      `seed range overlaps sealed ledger entry ${entry.id}; no execution capability exists yet`,
    );
  }
  const exactRange =
    request.startSeed === entry.startSeed && endSeed === entry.endSeed;
  if (!exactRange) {
    return decision(
      false,
      entry.id,
      `reserved ledger entry ${entry.id} requires its exact full seed range`,
    );
  }
  if (
    request.reservationId !== entry.reservationId ||
    request.reservationMode !== entry.reservationMode ||
    request.reservationProtocolSha256 !== entry.reservationProtocolSha256 ||
    request.reservationImplementationSha256 !==
      entry.reservationImplementationSha256 ||
    request.reservationConfirmation !== entry.reservationConfirmation
    || request.reservationTrainingResultSha256 !==
      entry.reservationTrainingResultSha256
  ) {
    return decision(
      false,
      entry.id,
      `reserved ledger entry ${entry.id} requires the exact registered CEM capability`,
    );
  }
  return decision(true, entry.id, null);
}

export function assertAiBenchmarkSeedAccess(
  request: AiBenchmarkSeedAccessRequest,
): void {
  const result = evaluateAiBenchmarkSeedAccess(Object.freeze({ ...request }));
  if (!result.allowed) {
    throw new Error(`AI benchmark seed ledger rejected access: ${result.reason}`);
  }
}
