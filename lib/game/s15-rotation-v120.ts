import type { MinionDefinition } from "./types.ts";

/** S15 37.2.2 build 260747: Obsessive Artisan is a Tier 2 3/3. */
export const S15_V120_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v120";
export const S15_OBSESSIVE_ARTISAN_ID = "s15-BG37_001";
export const ARTISAN_PURCHASES_COUNTER = "missionCardPurchases";
export const ARTISAN_PENDING_DISCOVERS_COUNTER = "artisanPendingDiscovers";
export const S15_V120_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: S15_OBSESSIVE_ARTISAN_ID, cardId: "BG37_001", goldenCardId: "BG37_001_G",
    name: "着魔的工匠", tier: 2, tribe: "neutral", tribes: [], attack: 3, health: 3,
    printedMechanics: ["BACON_MISSION", "TRIGGER_VISUAL"],
    description: "使命：购买5张牌，即可发现一个等级4的随从。（还剩5张！）",
    goldenDescription: "使命：购买5张牌，即可发现两个等级4的随从。（还剩5张！）",
    mission: {kind:"buyCardsDiscover",purchases:5,tier:4,count:1,goldenMode:"doubleCount"},
    effectSupport: "complete", collectible: true,
  },
]);
