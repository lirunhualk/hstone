import {hasV178Rules} from "./s15-rotation-v178.ts";
import type {MinionDefinition} from "./types.ts";
/** Official 37.2.2 / client 260747: the Scarlet Survivor mission is permanent. */
export const S15_V177_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v177";
export function hasV177Rules(version:unknown):boolean{return version===S15_V177_ROSTER_VERSION||hasV178Rules(version);}
export const S15_SCARLET_SURVIVOR_ID="s15-BG35_814-v177";
export const S15_SCARLET_SURVIVOR_OLD_ID="BG35_814";
export const S15_V177_SCARLET_SURVIVOR:MinionDefinition=Object.freeze({
  id:S15_SCARLET_SURVIVOR_ID,cardId:"BG35_814",goldenCardId:"BG35_814_G",
  name:"血色幸存飞龙",tier:1,tribe:"dragon",tribes:["dragon"],attack:3,health:3,
  description:"使命：一旦本随从的攻击力达到6点，永久获得圣盾。",
  goldenDescription:"使命：一旦本随从的攻击力达到6点，永久获得圣盾。",
  printedMechanics:["BACON_MISSION","TRIGGER_VISUAL"],
  conditionalKeyword:{attackAtLeast:6,keyword:"divineShield"},
  mission:{kind:"attackThresholdPermanentShield",minimumAttack:6},
  effectSupport:"complete",collectible:true,
} satisfies MinionDefinition);
