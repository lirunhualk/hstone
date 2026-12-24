import type { MinionDefinition } from "./types.ts";
import { S15_SANCTIFY_ID } from "./s15-rotation-v61.ts";

export const S15_V103_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v103";
export const S15_SURGING_SANCTIFIER_ID = "s15-BG37_173";
export const S15_V103_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id:S15_SURGING_SANCTIFIER_ID,cardId:"BG37_173",goldenCardId:"BG37_173_G",
    name:"电涌圣洁庇护机",tier:6,tribe:"mech",tribes:["mech"],attack:4,health:8,
    divineShield:true,printedMechanics:["DIVINE_SHIELD","TRIGGER_VISUAL"],
    description:"圣盾。在你对本随从施放法术后，施放圣洁庇护。",
    goldenDescription:"圣盾。在你对本随从施放法术后，施放圣洁庇护，触发两次。",
    afterTargetedSpellCastTavernSpell:{kind:"castTavernSpell",definitionId:S15_SANCTIFY_ID,goldenMode:"repeat"},
    effectSupport:"complete",collectible:true,
  },
]);
