import type { GainTavernSpellEffect, MinionDefinition, TavernSpellDefinition } from "./types.ts";

export const S15_V133_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v133";
export const S15_ECHOING_ROAR_ID = "s15-BG28_814";
export const S15_DRAGONSTORM_ID = "s15-BG37_311";
export const S15_TIMELESS_MOUNT_ID = "s15-BG37_304";
export const S15_V133_RETIRED = Object.freeze(["BG34_632"]);
export const S15_V133_TAVERN_SPELLS = Object.freeze<readonly TavernSpellDefinition[]>([
  {id:S15_ECHOING_ROAR_ID,cardId:"BG28_814",name:"回响咆哮",tier:3,cost:2,
    description:"使一个友方随从获得“在你的回合结束时，获得+3/+3。”",effect:"echoingRoar",target:"friendly",effectSupport:"complete"},
  {id:S15_DRAGONSTORM_ID,cardId:"BG37_311",name:"巨龙风暴",tier:6,cost:3,
    description:"使你的龙获得“在你的回合结束时，获得+2/+2。”",effect:"dragonstorm",target:"none",associatedTribes:["dragon"],effectSupport:"complete"},
]);
const echoReward:GainTavernSpellEffect={kind:"gainTavernSpell",definitionId:S15_ECHOING_ROAR_ID,count:1,goldenMode:"doubleCount"};
export const S15_V133_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {id:S15_TIMELESS_MOUNT_ID,cardId:"BG37_304",goldenCardId:"BG37_304_G",name:"越时坐骑",tier:4,tribe:"dragon",tribes:["dragon"],
    attack:4,health:6,description:"亡语，进击：获取一张回响咆哮。",goldenDescription:"亡语，进击：获取2张回响咆哮。",
    printedMechanics:["BACON_RALLY","DEATHRATTLE"],deathrattle:[echoReward],rally:[echoReward],effectSupport:"complete",collectible:true},
]);
