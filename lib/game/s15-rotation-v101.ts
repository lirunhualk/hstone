import type { MinionDefinition } from "./types.ts";

export const S15_V101_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v101";
export const S15_BLOODSNOUT_WARLORD_ID = "s15-BG33_884";
export const S15_V101_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: S15_BLOODSNOUT_WARLORD_ID, cardId: "BG33_884", goldenCardId: "BG33_884_G",
    name: "血吻督军", tier: 6, tribe: "quilboar", tribes: ["quilboar"],
    attack: 5, health: 5, printedMechanics: ["TRIGGER_VISUAL"],
    description: "每当一个友方进击随从攻击，本随从对你的所有随从各使用3张鲜血宝石。",
    goldenDescription: "每当一个友方进击随从攻击，本随从对你的所有随从各使用6张鲜血宝石。",
    afterFriendlyAttacks: [{ kind: "playBloodGemsOnRallyAttack", count: 3 }],
    effectSupport: "complete", collectible: true,
  },
]);
