import type { MinionDefinition } from "./types.ts";

/** Versioned verified 37.2.2 build 260747 two-star prints. */
export const S15_RETIRED_V58=Object.freeze(["BG33_241","BG20_203"]);
export const S15_ROTATION_V58=Object.freeze<readonly MinionDefinition[]>([
  {
    id:"s15-BG26_963",cardId:"BG26_963",goldenCardId:"BG26_963_G",
    name:"电音合成师",tier:2,tribe:"dragon",tribes:["dragon"],attack:3,health:4,
    description:"战吼，战斗开始时：使你的其他龙获得+1/+1。",
    goldenDescription:"战吼，战斗开始时：使你的其他龙获得+2/+2。",
    printedMechanics:["BATTLECRY","TRIGGER_VISUAL"],
    battlecry:[{kind:"buff",target:"otherFriendlyTribe",tribe:"dragon",attack:1,health:1}],
    startOfCombat:[{kind:"buff",target:"otherFriendlyTribe",tribe:"dragon",attack:1,health:1}],
    effectSupport:"complete",collectible:true,
  },
  {
    id:"s15-BG20_101",cardId:"BG20_101",goldenCardId:"BG20_101_G",
    name:"路霸野猪人",tier:2,tribe:"quilboar",tribes:["quilboar"],attack:2,health:5,
    description:"进击：获取一张鲜血宝石。",goldenDescription:"进击：获取2张鲜血宝石。",
    printedMechanics:["BACON_RALLY"],rally:[{kind:"gainBloodGems",count:1,goldenCount:2}],
    effectSupport:"complete",collectible:true,
  },
]);
