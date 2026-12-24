import type { MinionDefinition } from "./types.ts";

/** Effective build 260747 Quilboar Rally Gem recruits. */
export const S15_V80_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v80";
export const S15_TUSKED_CAMPER_ID = "s15-BG33_886";
export const S15_BONKER_ID = "s15-BG20_104";
export const S15_RAZORFEN_VINEWEAVER_ID = "s15-BG33_883";
export const S15_V80_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: S15_TUSKED_CAMPER_ID, cardId: "BG33_886", goldenCardId: "BG33_886_G",
    name: "獠牙露营者", tier: 1, tribe: "quilboar", tribes: ["quilboar"],
    attack: 2, health: 3, printedMechanics: ["BACON_RALLY"],
    description: "进击：本随从对自身使用一张鲜血宝石。",
    goldenDescription: "进击：本随从对自身使用2张鲜血宝石。",
    rally: [{kind:"playRallyBloodGems",target:"self",count:1}],
    effectSupport:"complete",collectible:true,
  },
  {
    id: S15_BONKER_ID, cardId: "BG20_104", goldenCardId: "BG20_104_G",
    name: "狂棍野猪人", tier: 4, tribe: "quilboar", tribes: ["quilboar"],
    attack: 2, health: 7, windfury:true, printedMechanics:["BACON_RALLY","WINDFURY"],
    description:"风怒。进击：本随从对你的所有其他随从各使用一张鲜血宝石。",
    goldenDescription:"风怒。进击：本随从对你的所有其他随从各使用2张鲜血宝石。",
    rally:[{kind:"playRallyBloodGems",target:"otherFriendly",count:1}],
    effectSupport:"complete",collectible:true,
  },
  {
    id: S15_RAZORFEN_VINEWEAVER_ID, cardId: "BG33_883", goldenCardId: "BG33_883_G",
    name: "剃刀沼泽织藤者", tier:5,tribe:"quilboar",tribes:["quilboar"],
    attack:4,health:4,printedMechanics:["BACON_RALLY"],
    description:"进击：本随从对自身使用4张永久的鲜血宝石。",
    goldenDescription:"进击：本随从对自身使用8张永久的鲜血宝石。",
    rally:[{kind:"playRallyBloodGems",target:"self",count:4,permanent:true}],
    effectSupport:"complete",collectible:true,
  },
]);
