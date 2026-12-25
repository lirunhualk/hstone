import type { MinionDefinition, SpellcraftDefinition } from "./types.ts";

/** S15 37.2.2 build 260747: damage DEALT, not the superseded damage-taken mission. */
export const S15_V129_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v129";
export const S15_GREYMIST_ID = "s15-BG37_863";
export const GREYMIST_DAMAGE_COUNTER = "greymistDamageDealt";
export const S15_BIG_BRANN_PLAY_ID = "generated-big-brann-play";
export const S15_BIG_BRANN_PLAY: SpellcraftDefinition = Object.freeze({
  id: S15_BIG_BRANN_PLAY_ID, cardId: "BGS_Treasures_030", name: "布莱恩的好戏",
  description: "在本回合中，你的战吼额外触发一次。",
  sourceTier: 2, effect: "bigBrannPlay", target: "none",
  spellFamily: "generated", randomlyGeneratable: false,
});
export const S15_V129_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: S15_GREYMIST_ID, cardId: "BG37_863", goldenCardId: "BG37_863_G",
    name: "灰雾渗透者", tier: 4, tribe: "murloc", attack: 5, health: 6,
    description: "使命：一旦本随从造成15点伤害，获取一张布莱恩的好戏。（还剩15点！）",
    goldenDescription: "使命：一旦本随从造成15点伤害，获取两张布莱恩的好戏。（还剩15点！）",
    mission: {kind:"dealDamageGetGeneratedSpell",damage:15,definitionId:S15_BIG_BRANN_PLAY_ID,count:1,goldenMode:"doubleCount"},
    effectSupport: "complete", collectible: true,
  },
]);
