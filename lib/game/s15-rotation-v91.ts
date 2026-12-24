import type { MinionDefinition } from "./types.ts";
import { S15_GOLDRINN_BLESSING_ID } from "./s15-rotation-v90.ts";
export const S15_V91_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v91";
export const S15_DIREWOLF_ID="s15-BG37_327";
export const S15_V91_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {
    id:S15_DIREWOLF_ID,cardId:"BG37_327",goldenCardId:"BG37_327_G",name:"巨硕恐狼",
    tier:4,tribe:"beast",tribes:["beast"],attack:6,health:6,printedMechanics:["BACON_RALLY"],
    description:"进击：获取一张戈德林的祝福。",goldenDescription:"进击：获取2张戈德林的祝福。",
    rally:[{kind:"gainTavernSpell",definitionId:S15_GOLDRINN_BLESSING_ID,count:1,goldenMode:"doubleCount"}],
    effectSupport:"complete",collectible:true,
  },
]);
