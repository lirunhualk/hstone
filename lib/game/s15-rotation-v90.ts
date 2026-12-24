import type { MinionDefinition, TavernSpellDefinition } from "./types.ts";
export const S15_V90_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v90";
export const S15_WOLF_CUB_ID="s15-BG37_322";
export const S15_GOLDRINN_BLESSING_ID="s15-BG37_320";
export const S15_GOLDRINN_BLESSING: TavernSpellDefinition={
  id:S15_GOLDRINN_BLESSING_ID,cardId:"BG37_320",name:"戈德林的祝福",
  tier:4,cost:1,description:"在本局对战中，你的野兽拥有+2/+2（无论它们在哪）。",
  effect:"goldrinnBlessing",target:"none",associatedTribes:["beast"],effectSupport:"complete",
};
export const S15_V90_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {
    id:S15_WOLF_CUB_ID,cardId:"BG37_322",goldenCardId:"BG37_322_G",name:"巨狼幼崽",
    tier:3,tribe:"beast",tribes:["beast"],attack:4,health:5,printedMechanics:["BATTLECRY"],
    description:"战吼：获取一张戈德林的祝福。",goldenDescription:"战吼：获取2张戈德林的祝福。",
    battlecry:[{kind:"gainTavernSpell",definitionId:S15_GOLDRINN_BLESSING_ID,count:1,goldenMode:"doubleCount"}],
    effectSupport:"complete",collectible:true,
  },
]);
