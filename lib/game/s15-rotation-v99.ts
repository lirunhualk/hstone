import type { MinionDefinition } from "./types.ts";
export const S15_V99_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v99";
export const S15_DEVILISH_DISTRACTOR_ID="s15-BG36_762";
export const S15_V99_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {
    id:S15_DEVILISH_DISTRACTOR_ID,cardId:"BG36_762",goldenCardId:"BG36_762_G",name:"恶魔干扰者",
    tier:5,tribe:"demon",tribes:["demon"],attack:4,health:8,printedMechanics:["TRIGGER_VISUAL"],
    description:"每当你对本随从施放法术，使酒馆中的随从在本局对战中获得+1/+2。",
    goldenDescription:"每当你对本随从施放法术，使酒馆中的随从在本局对战中获得+2/+4。",
    afterTargetedSpellCastTavernBuff:{attack:1,health:2},effectSupport:"complete",collectible:true,
  },
]);
