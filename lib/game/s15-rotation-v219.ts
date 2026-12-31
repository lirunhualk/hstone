import {hasV220Rules} from "./s15-rotation-v220.ts";
import type {MinionDefinition} from "./types.ts";
/** Fixed 260747 printed minion is no longer ordinary stock. Its explicit
 * Portrait generation remains supported in this existing mixed-rule mode. */
export const S15_V219_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v219";
export function hasV219Rules(version:unknown):boolean{return version===S15_V219_ROSTER_VERSION||hasV220Rules(version);}
export const S15_GROUNDBREAKER_OLD_ID="BG31_035";
export const S15_GROUNDBREAKER_ID="s15-BG31_035";
export const S15_GROUNDBREAKER_PORTRAIT_ID="BG35_MagicItem_924";
export function groundbreakerId(version:unknown):string{return hasV219Rules(version)?S15_GROUNDBREAKER_ID:S15_GROUNDBREAKER_OLD_ID;}
export function groundbreakerPortraitPrice(version:unknown):number{return hasV219Rules(version)?6:3;}
export const S15_V219_GROUNDBREAKER:MinionDefinition=Object.freeze({
 id:S15_GROUNDBREAKER_ID,cardId:"BG31_035",goldenCardId:"BG31_035_G",
 name:"碎地者",tier:6,tribe:"naga",tribes:["naga"],attack:6,health:4,
 description:"在你使用一张纳迦牌后，获得+1/+1。（在本局对战中，你每施放3个法术都会提升！）",
 goldenDescription:"在你使用一张纳迦牌后，获得+2/+2。（在本局对战中，你每施放3个法术都会提升！）",
 printedMechanics:["TRIGGER_VISUAL"],afterCardPlayed:{filter:{tribe:"naga"},includeSource:true,effects:[{kind:"buffSelfByPlayerSpellHistory",attack:1,health:1,spellsPerUpgrade:3}]},
 effectSupport:"complete",collectible:false,
} satisfies MinionDefinition);
