import type { MinionDefinition } from "./types.ts";

/** 37.2.2 fixed build 260747; first fully implemented Mission card. */
export const S15_V110_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v110";
export const S15_AMBITIOUS_CANNONEER_ID = "s15-BG37_314";
export const S15_V110_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: S15_AMBITIOUS_CANNONEER_ID, cardId: "BG37_314", goldenCardId: "BG37_314_G",
    name: "豪壮的火炮手", tier: 2, tribe: "pirate", tribes: ["pirate"], attack: 1, health: 7,
    printedMechanics: ["BACON_MISSION", "TRIGGER_VISUAL"],
    description: "使命：在你的回合结束时本随从具有6点或以上攻击力，即可使你的铸币上限提高1枚。",
    goldenDescription: "使命：在你的回合结束时本随从具有6点或以上攻击力，即可使你的铸币上限提高2枚。",
    mission: { kind: "endTurnAttackMaxGold", minimumAttack: 6, amount: 1, goldenMode: "doubleAmount" },
    effectSupport: "complete", collectible: true,
  },
]);
