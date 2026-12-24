import type { MinionDefinition } from "./types.ts";

/** Effective build 260747: shop growth and combat-generated Beast resources. */
export const S15_V85_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v85";
export const S15_LIVING_AZERITE_ID="s15-BG28_707";
export const S15_HEADHUNTER_GRYPHON_ID="s15-BG36_204";
export const S15_V85_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {
    id:S15_LIVING_AZERITE_ID,cardId:"BG28_707",goldenCardId:"BG28_707_G",
    name:"活化艾泽里特",tier:5,tribe:"elemental",tribes:["elemental"],attack:6,health:6,
    printedMechanics:["TRIGGER_VISUAL"],
    description:"每当你施放一个酒馆法术，使酒馆中的元素在本局对战中获得+3/+3。",
    goldenDescription:"每当你施放一个酒馆法术，使酒馆中的元素在本局对战中获得+3/+3，触发两次。",
    afterTavernSpellCast:[{kind:"buffTavernType",tribe:"elemental",attack:3,health:3,goldenMode:"repeat"}],
    effectSupport:"complete",collectible:true,
  },
  {
    id:S15_HEADHUNTER_GRYPHON_ID,cardId:"BG36_204",goldenCardId:"BG36_204_G",
    name:"猎头狮鹫",tier:4,tribe:"beast",tribes:["beast"],attack:3,health:5,
    printedMechanics:["BACON_RALLY"],
    description:"进击：随机获取一张野兽牌。",
    goldenDescription:"进击：随机获取2张野兽牌。",
    rally:[{kind:"getRandomMinion",count:1,filter:{tribe:"beast"},maximumTier:"ownerTavern",source:"sharedPool",goldenMode:"doubleCount"}],
    effectSupport:"complete",collectible:true,
  },
]);
