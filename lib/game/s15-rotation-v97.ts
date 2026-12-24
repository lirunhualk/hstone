import type { MinionDefinition, TavernSpellDefinition } from "./types.ts";
export const S15_V97_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v97";
export const S15_GORMLING_GOURMET_ID="s15-BG32_336";
export const S15_SEAFOOD_STEW_ID="s15-BG32_337";
export const S15_SEAFOOD_STEW:TavernSpellDefinition=Object.freeze<TavernSpellDefinition>({
  id:S15_SEAFOOD_STEW_ID,cardId:"BG32_337",name:"海鲜乱炖",tier:3,cost:2,
  description:"使一个随从获得+1/+1。你的战队中每有一个不同的额外关键词，重复一次。",
  effect:"seafoodStew",target:"anyMinion",associatedTribes:["murloc"],effectSupport:"complete",
});
export const S15_V97_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {
    id:S15_GORMLING_GOURMET_ID,cardId:"BG32_336",goldenCardId:"BG32_336_G",name:"戈姆蛴食客",
    tier:3,tribe:"murloc",tribes:["murloc"],attack:3,health:3,taunt:true,
    printedMechanics:["TAUNT","BATTLECRY","DEATHRATTLE"],
    description:"嘲讽。战吼，亡语：获取一张海鲜乱炖。",goldenDescription:"嘲讽。战吼，亡语：获取2张海鲜乱炖。",
    battlecry:[{kind:"gainTavernSpell",definitionId:S15_SEAFOOD_STEW_ID,count:1,goldenMode:"doubleCount"}],
    deathrattle:[{kind:"gainTavernSpell",definitionId:S15_SEAFOOD_STEW_ID,count:1,goldenMode:"doubleCount"}],
    effectSupport:"complete",collectible:true,
  },
]);
