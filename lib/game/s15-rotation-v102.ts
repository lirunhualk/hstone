import type { MinionDefinition } from "./types.ts";

export const S15_V102_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v102";
export const S15_GATEKEEPER_AMALGAM_ID = "s15-BG36_640";
export const S15_MISPLACED_TEA_SET_ID = "s15-tavern-spell-misplaced-tea-set";
export const S15_V102_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: S15_GATEKEEPER_AMALGAM_ID, cardId: "BG36_640", goldenCardId: "BG36_640_G",
    name: "守门融合怪", tier: 6, tribe: "all", tribes: ["all"],
    attack: 6, health: 6, printedMechanics: ["TRIGGER_VISUAL"],
    description: "每当你对本随从施放一个法术，本随从施放乱放的茶具。",
    goldenDescription: "每当你对本随从施放一个法术，本随从施放乱放的茶具，触发两次。",
    afterTargetedSpellCastTavernSpell: {kind:"castTavernSpell",definitionId:S15_MISPLACED_TEA_SET_ID,goldenMode:"repeat"},
    effectSupport: "complete", collectible: true,
  },
]);
