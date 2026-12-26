import { hasV149Rules } from "./s15-rotation-v149.ts";
import type { MinionDefinition } from "./types.ts";

/** S15 fixed build 260747: Prototype Builder after the Tier 4 balance patch. */
export const S15_V148_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v148";
export function hasV148Rules(version:unknown):boolean { return version===S15_V148_ROSTER_VERSION||hasV149Rules(version); }
export const S15_PROTOTYPE_BUILDER_ID="s15-BG37_018";
export const S15_V148_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {id:S15_PROTOTYPE_BUILDER_ID,cardId:"BG37_018",goldenCardId:"BG37_018_G",
    name:"原型构筑机",tier:4,tribe:"mech",tribes:["mech"],attack:2,health:6,printedMechanics:["TRIGGER_VISUAL"],
    description:"每场战斗中，一旦你有空位，召唤一个星元自动机，并使其获得本随从的额外关键词。",
    goldenDescription:"每场战斗中，一旦你有空位，召唤一个金色星元自动机，并使其获得本随从的额外关键词。",
    effectSupport:"complete",collectible:true},
]);
