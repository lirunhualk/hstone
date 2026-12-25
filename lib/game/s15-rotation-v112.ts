import type { MinionDefinition } from "./types.ts";

/** 37.2.2, fixed build 260747. Survival Mission, not the pre-S15 removal effect. */
export const S15_V112_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v112";
export const S15_FREE_TRAVEL_WINNER_ID = "s15-BG30_103";
export const S15_V112_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: S15_FREE_TRAVEL_WINNER_ID, cardId: "BG30_103", goldenCardId: "BG30_103_G",
    name: "旅游大奖得主", tier: 2, tribe: "neutral", tribes: [], attack: 2, health: 2,
    printedMechanics: ["BACON_MISSION", "TRIGGER_VISUAL"],
    description: "使命：一旦本随从在战斗中存活，获取一份三连奖励。",
    goldenDescription: "使命：一旦本随从在战斗中存活，获取2份三连奖励。",
    mission: { kind: "surviveCombatTripleReward", count: 1, goldenMode: "doubleCount" },
    effectSupport: "complete", collectible: true,
  },
]);
