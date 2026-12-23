import type { MinionDefinition } from "./types.ts";

/** Fixed 37.2.2 build 260747 prints, with legacy pool history intact. */
export const S15_RETIRED_V57=Object.freeze(["BG26_529","BG35_882"]);
export const S15_ROTATION_V57=Object.freeze<readonly MinionDefinition[]>([
  {
    id:"s15-BG28_590",cardId:"BG28_590",goldenCardId:"BG28_590_G",
    name:"翡翠始祖雏龙",tier:1,tribe:"dragon",tribes:["dragon"],attack:0,health:3,
    description:"在你的回合结束时，获得+1/+1。",goldenDescription:"在你的回合结束时，获得+2/+2。",
    printedMechanics:["END_OF_TURN_TRIGGER"],
    endOfTurn:{kind:"buff",target:"self",attack:1,health:1},
    effectSupport:"complete",collectible:true,
  },
  {
    id:"s15-BGS_121",cardId:"BGS_121",goldenCardId:"TB_BaconUps_165",
    name:"温和的灯神",tier:5,tribe:"elemental",tribes:["elemental"],attack:5,health:6,
    description:"嘲讽。亡语：随机获取一张元素牌。",goldenDescription:"嘲讽。亡语：随机获取2张元素牌。",
    printedMechanics:["DEATHRATTLE","TAUNT"],taunt:true,
    deathrattle:[{kind:"getRandomMinion",count:1,filter:{tribe:"elemental"},maximumTier:"ownerTavern",source:"sharedPool",goldenMode:"doubleCount"}],
    effectSupport:"complete",collectible:true,
  },
]);
