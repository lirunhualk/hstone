import type { MinionDefinition } from "./types.ts";

export const S15_V131_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v131";
export const S15_BLOODFIN_SCHOLAR_ID = "s15-BG37_023";

/** 37.2 preview and actual 37.2.2 client build 260747. */
export const S15_V131_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: S15_BLOODFIN_SCHOLAR_ID, cardId: "BG37_023", goldenCardId: "BG37_023_G",
    name: "血鳍智者", tier: 5, tribe: "murloc", tribes: ["murloc"], attack: 6, health: 8,
    description: "在你的回合结束时，施放你手牌中最左边的酒馆法术牌的一张复制（尽可能以本随从为目标）。",
    goldenDescription: "在你的回合结束时，施放你手牌中最左边的酒馆法术牌的一张复制，触发两次（尽可能以本随从为目标）。",
    endOfTurn: { kind: "castCopyOfLeftmostTavernSpell" },
    printedMechanics: ["END_OF_TURN_TRIGGER"], effectSupport: "complete",
  },
]);
