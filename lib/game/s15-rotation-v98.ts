import type { MinionDefinition, TavernSpellDefinition } from "./types.ts";
export const S15_V98_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v98";
export const S15_IMP_LUSIONIST_ID="s15-BG36_731";
export const S15_METHODICAL_MADNESS_ID="s15-BG36_880";
export const S15_METHODICAL_MADNESS:TavernSpellDefinition=Object.freeze<TavernSpellDefinition>({
  id:S15_METHODICAL_MADNESS_ID,cardId:"BG36_880",name:"理性癫狂",tier:4,cost:3,
  description:"选择一个友方恶魔，使其吞食酒馆中的2个随机随从并获得其属性值和额外关键词。",
  effect:"methodicalMadness",target:"friendly",associatedTribes:["demon"],effectSupport:"complete",
});
export const S15_V98_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {
    id:S15_IMP_LUSIONIST_ID,cardId:"BG36_731",goldenCardId:"BG36_731_G",name:"鬼影幻术师",
    tier:4,tribe:"demon",tribes:["demon"],attack:4,health:2,printedMechanics:["DEATHRATTLE"],
    description:"亡语：获取一张理性癫狂。",goldenDescription:"亡语：获取2张理性癫狂。",
    deathrattle:[{kind:"gainTavernSpell",definitionId:S15_METHODICAL_MADNESS_ID,count:1,goldenMode:"doubleCount"}],
    effectSupport:"complete",collectible:true,
  },
]);
