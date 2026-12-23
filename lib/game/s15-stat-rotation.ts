import type { MinionDefinition } from "./types.ts";

/** Second incremental batch from the pinned 37.2.2 build 260747 audit.
 * Normal and golden text/effects are unchanged from the underlying v52 print.
 * The active version has its own internal ID; earlier games keep their print.
 */
type StatRotation = Pick<MinionDefinition, "tier" | "attack" | "health" | "goldenCardId" | "goldenDescription"> & {
  sourceId: string;
};

export const S15_STAT_ROTATION_V54: readonly StatRotation[] = Object.freeze([
  { sourceId: "BG31_815", tier: 1, attack: 3, health: 3, goldenCardId: "BG31_815_G",
    goldenDescription: "战吼：使酒馆中的元素在本局对战中获得+1/+1，触发两次。" },
  { sourceId: "BG29_300", tier: 2, attack: 2, health: 6, goldenCardId: "BG29_300_G",
    goldenDescription: "嘲讽。每当本随从受到伤害，使你手牌中的一张随从牌获得+4/+2。" },
  { sourceId: "BG28_595", tier: 5, attack: 8, health: 8, goldenCardId: "BG28_595_G",
    goldenDescription: "在你的回合结束时，随机获取4张酒馆法术牌。" },
  { sourceId: "BG_BOT_911", tier: 2, attack: 2, health: 4, goldenCardId: "TB_BaconUps_099",
    goldenDescription: "磁力。圣盾。嘲讽。" },
  { sourceId: "BG_DEEP_015", tier: 3, attack: 3, health: 1, goldenCardId: "BG_DEEP_015_G",
    goldenDescription: "磁力。复生。可以磁力吸附在机械或亡灵上。" },
  { sourceId: "BG34_175", tier: 5, attack: 5, health: 5, goldenCardId: "BG34_175_G",
    goldenDescription: "在你磁力吸附一个随从后，使你的随从获得+10/+10。" },
  { sourceId: "BG32_821", tier: 6, attack: 8, health: 7, goldenCardId: "BG32_821_G",
    goldenDescription: "在你的回合结束时，你的酒馆法术在本局对战中使随从额外获得+2/+2。" },
]);

/** v59: two Demon prints with identical normal/golden effect text and IDs. */
export const S15_STAT_ROTATION_V59: readonly StatRotation[] = Object.freeze([
  { sourceId: "BG32_873", tier: 4, attack: 8, health: 8, goldenCardId: "BG32_873_G",
    goldenDescription: "在你的英雄受到伤害后，回溯该伤害并使酒馆中的随从在本回合中获得+2/+2。" },
  { sourceId: "BG32_891", tier: 4, attack: 4, health: 3, goldenCardId: "BG32_891_G",
    goldenDescription: "嘲讽。亡语：获取2张富足之杖。" },
]);

/** v60: text unchanged; version-aware runtime lookups preserve related effects. */
export const S15_STAT_ROTATION_V60: readonly StatRotation[] = Object.freeze([
  { sourceId: "BG26_524", tier: 3, attack: 4, health: 3, goldenCardId: "BG26_524_G",
    goldenDescription: "每回合中，有四次刷新会消耗生命值，而非铸币。（还剩4次！）" },
  { sourceId: "BGS_078", tier: 4, attack: 4, health: 3, goldenCardId: "TB_BaconUps_135",
    goldenDescription: "进击：触发你最左边的亡语（本随从的除外），触发两次。" },
]);
