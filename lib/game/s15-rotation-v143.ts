import type { MinionDefinition } from "./types.ts";

/** Official current 37.0.2 / S15 / build 260747: actual three Elemental plays. */
export const S15_V143_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v143";
export const S15_UNBOUND_TEMPEST_ID="s15-BG36_352";
export const S15_V143_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {id:S15_UNBOUND_TEMPEST_ID,cardId:"BG36_352",goldenCardId:"BG36_352_G",
    name:"无羁雷暴",tier:6,tribe:"elemental",tribes:["elemental"],attack:3,health:9,
    description:"在你使用3张元素牌后，获得酒馆中生命值最高的随从的属性值。（还剩3张！）",
    goldenDescription:"在你使用3张元素牌后，获得酒馆中生命值最高的随从的双倍属性值。（还剩3张！）",
    afterCardPlayed:{filter:{cardKind:"minion",tribe:"elemental"},threshold:3,effects:[{kind:"gainHighestHealthShopStats"}]},
    effectSupport:"complete",collectible:true},
]);
