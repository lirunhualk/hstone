import type { MinionDefinition } from "./types.ts";
import { S15_ECHOING_ROAR_ID } from "./s15-rotation-v133.ts";

/** 37.2.2 / build 260747: ordinary solo Dragon, not Timewarped variant. */
export const S15_V136_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v136";
export const S15_REVERBER_DRAKE_ID="s15-BG31_300";
export const S15_V136_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {id:S15_REVERBER_DRAKE_ID,cardId:"BG31_300",goldenCardId:"BG31_300_G",
    name:"混响幼龙",tier:3,tribe:"dragon",tribes:["dragon"],attack:2,health:2,
    description:"战吼：对一个友方随从施放回响咆哮。",
    goldenDescription:"战吼：对一个友方随从施放回响咆哮，触发两次。",
    interactiveBattlecry:{kind:"targetedFixedTavernSpell",definitionId:S15_ECHOING_ROAR_ID,goldenMode:"repeat"},
    printedMechanics:["BATTLECRY"],effectSupport:"complete",collectible:true},
]);
