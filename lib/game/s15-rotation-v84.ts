import type { MinionDefinition } from "./types.ts";

/** Effective build 260747: three permanent Tavern-spell growth cards. */
export const S15_V84_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v84";
export const S15_BLUE_WHELP_ID="s15-BG33_924";
export const S15_LIGHT_GENERATOR_ID="s15-BG37_178";
export const S15_RIBBITING_MAGICIAN_ID="s15-BG37_323";
export const S15_V84_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {
    id:S15_BLUE_WHELP_ID,cardId:"BG33_924",goldenCardId:"BG33_924_G",
    name:"蓝色雏龙",tier:3,tribe:"dragon",tribes:["dragon"],attack:1,health:5,
    printedMechanics:["BACON_RALLY"],
    description:"进击：在本局对战中，你的酒馆法术使随从额外获得+1生命值。",
    goldenDescription:"进击：在本局对战中，你的酒馆法术使随从额外获得+2生命值。",
    rally:[{kind:"improveTavernSpellBuffs",attack:0,health:1}],
    effectSupport:"complete",collectible:true,
  },
  {
    id:S15_LIGHT_GENERATOR_ID,cardId:"BG37_178",goldenCardId:"BG37_178_G",
    name:"明光生成机",tier:6,tribe:"mech",tribes:["mech"],attack:6,health:6,
    printedMechanics:["TRIGGER_VISUAL"],
    description:"在一个友方随从失去圣盾后，你的酒馆法术在本局对战中使随从额外获得+2攻击力。",
    goldenDescription:"在一个友方随从失去圣盾后，你的酒馆法术在本局对战中使随从额外获得+4攻击力。",
    afterFriendlyShieldLostSpellBonus:{attack:2,health:0},effectSupport:"complete",collectible:true,
  },
  {
    id:S15_RIBBITING_MAGICIAN_ID,cardId:"BG37_323",goldenCardId:"BG37_323_G",
    name:"蛙鸣魔法师",tier:5,tribe:"beast",tribes:["beast"],attack:3,health:9,
    printedMechanics:["AVENGE"],
    description:"复仇（3）：你的酒馆法术在本局对战中使随从额外获得+2/+1。",
    goldenDescription:"复仇（3）：你的酒馆法术在本局对战中使随从额外获得+4/+2。",
    avenge:{threshold:3,effects:[{kind:"improveTavernSpellBuffs",attack:2,health:1}]},
    effectSupport:"complete",collectible:true,
  },
]);
