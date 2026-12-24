import type { MinionDefinition } from "./types.ts";
export const S15_V93_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v93";
export const S15_GORLOC_GARDENER_ID="s15-BG37_022";
export const S15_V93_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {
    id:S15_GORLOC_GARDENER_ID,cardId:"BG37_022",goldenCardId:"BG37_022_G",name:"鳄鱼人园丁",
    tier:5,tribe:"murloc",tribes:["murloc"],attack:4,health:6,printedMechanics:["TRIGGER_VISUAL"],
    description:"在你使用3张随从牌后，随机获取一张等级3的酒馆法术牌。（还剩3张！）",
    goldenDescription:"在你使用3张随从牌后，随机获取两张等级3的酒馆法术牌。（还剩3张！）",
    afterCardPlayed:{filter:{cardKind:"minion"},threshold:3,effects:[{kind:"gainRandomTavernSpell",count:1,filter:{exactTier:3},goldenMode:"doubleCount"}]},
    effectSupport:"complete",collectible:true,
  },
]);
