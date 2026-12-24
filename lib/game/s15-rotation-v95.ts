import type { MinionDefinition, TavernSpellDefinition } from "./types.ts";
export const S15_V95_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v95";
export const S15_PATROLLING_GARGOYLE_ID="s15-BG37_041";
export const S15_UNHOLY_RITUAL_ID="s15-BG37_900";
export const S15_UNHOLY_RITUAL_DEATHRATTLE_ID="s15-BG37_900e";
// Non-card registry payload for the existing learned Deathrattle machinery.
// Never present in a minion roster, shop, discover, or the shared minion pool.
export const S15_UNHOLY_RITUAL_DEATHRATTLE:MinionDefinition=Object.freeze<MinionDefinition>({
  id:S15_UNHOLY_RITUAL_DEATHRATTLE_ID,cardId:"BG37_900e",name:"邪恶仪式（附魔）",
  tier:1,tribe:"neutral",tribes:[],attack:0,health:1,collectible:false,
  description:"亡语：召唤一个1/1的骷髅。",
  deathrattle:[{kind:"summon",definitionId:"live-skeleton-token",count:1}],
  effectSupport:"complete",
});
export const S15_UNHOLY_RITUAL:TavernSpellDefinition=Object.freeze<TavernSpellDefinition>({
  id:S15_UNHOLY_RITUAL_ID,cardId:"BG37_900",name:"邪恶仪式",tier:3,cost:1,
  description:"使一个亡灵获得“亡语：召唤一个1/1的骷髅。”",
  effect:"unholyRitual",target:"friendly",associatedTribes:["undead"],effectSupport:"complete",
});
export const S15_V95_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {
    id:S15_PATROLLING_GARGOYLE_ID,cardId:"BG37_041",goldenCardId:"BG37_041_G",name:"巡逻石像鬼",
    tier:2,tribe:"undead",tribes:["undead"],attack:3,health:3,printedMechanics:["BATTLECRY"],
    description:"战吼：获取一张邪恶仪式。",
    goldenDescription:"战吼：获取2张邪恶仪式。",
    battlecry:[{kind:"gainTavernSpell",definitionId:S15_UNHOLY_RITUAL_ID,count:1,goldenMode:"doubleCount"}],
    effectSupport:"complete",collectible:true,
  },
]);
