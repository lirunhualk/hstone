import { hasV153Rules } from "./s15-rotation-v153.ts";
import type { MinionDefinition } from "./types.ts";

/** S15 fixed build 260747: the printed one-time fill-warband Mission. */
export const S15_V152_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v152";
export function hasV152Rules(version:unknown):boolean{return version===S15_V152_ROSTER_VERSION||hasV153Rules(version);}
export const S15_PATRON_GATHERER_ID="s15-BG37_400";
export const S15_V152_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {id:S15_PATRON_GATHERER_ID,cardId:"BG37_400",goldenCardId:"BG37_400_G",
    name:"聚集的奴隶主",tier:1,tribe:"neutral",tribes:[],attack:2,health:3,printedMechanics:["BACON_MISSION","TRIGGER_VISUAL"],
    description:"使命：填满你的战队，即可使你的随从永久获得+2/+1。",
    goldenDescription:"使命：填满你的战队，即可使你的随从永久获得+4/+2。",
    mission:{kind:"fillWarbandPermanentBuff",attack:2,health:1,goldenMode:"doubleAmount"},effectSupport:"complete",collectible:true},
]);
