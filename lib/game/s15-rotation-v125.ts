import type { MinionDefinition } from "./types.ts";

/** S15 37.2.2 build 260747: ordinary solo Mech print. */
export const S15_V125_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v125";
export const S15_BOT_LAUNCHER_ID = "s15-BG37_180";
export const BOT_LAUNCHER_SHIELD_LOSSES_COUNTER = "botLauncherShieldLosses";
export const S15_V125_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id: S15_BOT_LAUNCHER_ID, cardId: "BG37_180", goldenCardId: "BG37_180_G",
    name: "机器人发射机", tier: 3, tribe: "mech", tribes: ["mech"], attack: 3, health: 1, divineShield: true,
    printedMechanics: ["BACON_MISSION", "DIVINE_SHIELD", "TRIGGER_VISUAL"],
    description: "圣盾。使命：一旦5个友方随从失去圣盾，随机获取两张磁力机械牌。（还剩5个！）",
    goldenDescription: "圣盾。使命：一旦5个友方随从失去圣盾，随机获取四张磁力机械牌。（还剩5个！）",
    mission: {kind: "friendlyShieldLossesGetMagneticMechs", losses: 5, count: 2, goldenMode: "doubleCount"},
    effectSupport: "complete", collectible: true,
  },
]);
