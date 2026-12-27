import {hasV165Rules} from "./s15-rotation-v165.ts";
import type { MinionDefinition } from "./types.ts";

/** Build 260747 ordinary/golden both require eight real friendly keyword gains. */
export const S15_V164_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v164";
export const S15_CRAFTY_COOKFIRE_ID="s15-BG37_886";
export const COOKFIRE_KEYWORD_GAINS_COUNTER="cookfireKeywordGains";
export const COOKFIRE_REWARD_ID="BG26_175";
export function hasV164Rules(version:unknown):boolean{return version===S15_V164_ROSTER_VERSION||hasV165Rules(version);}
export function cookfireMissionDescription(printed:string,progress:number):string{
  return printed.replace(/（还剩\d+次！）/u,progress===8?"（使命已完成。）":`（还剩${8-progress}次！）`);
}
export const S15_V164_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {id:S15_CRAFTY_COOKFIRE_ID,cardId:"BG37_886",goldenCardId:"BG37_886_G",name:"整蛊灶火",
    tier:4,tribe:"elemental",tribes:["elemental"],attack:7,health:7,
    description:"使命：一旦友方随从获得额外关键词总计8次，获取一张惊喜元素。（还剩8次！）",
    goldenDescription:"使命：一旦友方随从获得额外关键词总计8次，获取两张惊喜元素。（还剩8次！）",
    mission:{kind:"friendlyKeywordGainsGetMinion",gains:8,definitionId:COOKFIRE_REWARD_ID,count:1,goldenMode:"doubleCount"},
    effectSupport:"complete",collectible:true},
]);
