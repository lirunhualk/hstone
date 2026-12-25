import type { MinionDefinition } from "./types.ts";

/** S15 37.2.2 build 260747: Thorn-witch after its actual balance changes. */
export const S15_V124_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v124";
export const S15_THORN_WITCH_ID = "s15-BG37_037";
export const THORN_WITCH_SPELLS_COUNTER = "thornWitchSpells";
export const S15_V124_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: S15_THORN_WITCH_ID, cardId: "BG37_037", goldenCardId: "BG37_037_G",
    name: "顽强的棘刺女巫", tier: 3, tribe: "quilboar", tribes: ["quilboar"], attack: 5, health: 6,
    printedMechanics: ["BACON_MISSION", "TRIGGER_VISUAL"],
    description: "使命：一旦对本随从施放8个法术，你的鲜血宝石在本局对战中使随从额外获得+2/+2。（还剩8个！）",
    goldenDescription: "使命：一旦对本随从施放8个法术，你的鲜血宝石在本局对战中使随从额外获得+4/+4。（还剩8个！）",
    mission: {kind: "targetedSpellsImproveBloodGems", spells: 8, attack: 2, health: 2, goldenMode: "doubleAmount"},
    effectSupport: "complete", collectible: true,
  },
]);
