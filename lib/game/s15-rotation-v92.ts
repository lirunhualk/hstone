import type { MinionDefinition } from "./types.ts";
export const S15_V92_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v92";
export const S15_MOONBEAST_ID="s15-BG37_328";
export const S15_V92_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {
    id:S15_MOONBEAST_ID,cardId:"BG37_328",goldenCardId:"BG37_328_G",name:"年迈的枭兽",
    tier:6,tribe:"beast",tribes:["beast"],attack:12,health:8,printedMechanics:["TRIGGER_VISUAL"],
    description:"每当你对本随从施放法术，使你的野兽在本局对战中获得+3/+3（无论它们在哪）。",
    goldenDescription:"每当你对本随从施放法术，使你的野兽在本局对战中获得+6/+6（无论它们在哪）。",
    afterTargetedSpellCastBeastArmy:3,effectSupport:"complete",collectible:true,
  },
]);
