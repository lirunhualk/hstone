import { S15_UNHOLY_RITUAL_DEATHRATTLE_ID } from "./s15-rotation-v95.ts";
import type { MinionDefinition, MinionInstance } from "./types";
import type { MinionActivationQuote } from "./engine.ts";
import { pendingWinnersBread } from "./winners-bread.ts";
import { recurringGrowthDescription, recurringGrowthStats } from "./recurring-growth.ts";

export type MinionKeywordVisualKind =
  | "divine-shield"
  | "taunt"
  | "stealth"
  | "poisonous"
  | "venomous"
  | "windfury"
  | "reborn"
  | "cleave";

export interface MinionKeywordVisual {
  kind: MinionKeywordVisualKind;
  label: string;
}

export type MinionKeywordVisualState = Pick<
  MinionInstance,
  | "divineShield"
  | "taunt"
  | "stealth"
  | "poisonous"
  | "venomous"
  | "windfury"
  | "reborn"
  | "cleave"
>;

const KEYWORD_VISUALS: ReadonlyArray<{
  kind: MinionKeywordVisualKind;
  field: keyof MinionKeywordVisualState;
  label: string;
}> = [
  { kind: "taunt", field: "taunt", label: "嘲讽" },
  { kind: "stealth", field: "stealth", label: "潜行" },
  {
    kind: "divine-shield",
    field: "divineShield",
    label: "圣盾",
  },
  { kind: "poisonous", field: "poisonous", label: "剧毒" },
  { kind: "venomous", field: "venomous", label: "烈毒" },
  { kind: "windfury", field: "windfury", label: "风怒" },
  { kind: "reborn", field: "reborn", label: "复生" },
  { kind: "cleave", field: "cleave", label: "顺劈" },
];

/**
 * Converts live minion state into presentation-only visual layers. Combat
 * playback feeds projected snapshots into this function, so consumed keywords
 * such as Divine Shield and Reborn disappear without parsing event text.
 */
export function activeMinionKeywordVisuals(
  minion: MinionKeywordVisualState,
): MinionKeywordVisual[] {
  return KEYWORD_VISUALS.filter(({ field }) => minion[field]).map(
    ({ kind, label }) => ({ kind, label }),
  );
}

/** Show each permanent spell-granted Deathrattle without overwriting dynamic printed text. */
export function minionDescriptionWithRitual(unit:Pick<MinionInstance,"description"|"learnedDeathrattles"|"effectCounters">):string{
  const count=(unit.learnedDeathrattles??[]).filter(r=>r.definitionId===S15_UNHOLY_RITUAL_DEATHRATTLE_ID).reduce((sum,r)=>sum+(r.count??1),0);
  const printed=count? `${unit.description} 额外亡语：召唤一个1/1的骷髅（${count}次）。`:unit.description;
  const bread=pendingWinnersBread(unit);
  return bread.attack||bread.health?printed+` 【附魔】若赢得下一场战斗，下回合开始时获得+${bread.attack}/+${bread.health}。`:printed;
}

/** The quote is the authoritative live rule; presentation must not infer readiness
 * from printed text, counters, or a card's tier. */
export function minionActivationStatus(quote: MinionActivationQuote, interactionLocked: boolean) {
  if (quote.usedThisTurn) return { state: "used", label: "本回合已发动" } as const;
  if(quote.unavailableReason==="hand-full")return {state:"no-target",label:"手牌已满"} as const;
  if(quote.unavailableReason==="empty-tavern")return {state:"no-target",label:"酒馆无随从"} as const;
  if (quote.targetInstanceIds?.length === 0) return { state: "no-target", label: "无可用目标" } as const;
  if (!quote.affordable) return { state: "poor", label: `金币不足（需${quote.cost}金）` } as const;
  if (interactionLocked || !quote.usable) return { state: "locked", label: "暂不可发动，请先完成当前操作" } as const;
  return { state: "ready", label: `可发动（${quote.cost}金）` } as const;
}

type ActivationAbility = NonNullable<MinionDefinition["activate"]>;
export function minionActivationEffectLabel(ability: ActivationAbility): string {
  switch (ability.kind) {
    case "castDragonstorm": return "施放巨龙风暴";
    case "triggerEndOfTurn": return "触发所选随从的回合结束时效果";
    case "discountCurrentTavern": return "降低当前酒馆卡牌的铸币价格";
    case "grantTemporaryBonusKeywords": return "使所选随从获得随机额外关键词，直到下回合";
    case "castUnholyRitual": return "对所选另一个亡灵施放邪恶仪式";
    case "destroyUndeadForGold": return "消灭所选另一个亡灵以获得铸币";
    case "stealHighestAttackMinions": return "偷取酒馆攻击力最高的随从（普通1张、金色2张）";
    case "improveHeldTavernSpell": return "强化所选手牌酒馆法术（普通+3/+3，金色+6/+6）";
    case "armSlabPurchase": return "本回合购买的下一个随从+30/+30，再乘2（金色乘3）";
    case "discardHeldCardForBloodGems": return "弃掉所选手牌，获取3张鲜血宝石（金色6张，受手牌容量限制）";
  }
}
export function minionActivationRefreshText(ability: ActivationAbility): string {
  return ability.refreshAfterPlayedTribe === "dragon"
    ? "每个招募回合可发动一次。实际打出另一张龙牌会复原此效果，购买或召唤不算。"
    : "每个招募回合可发动一次，下个招募回合恢复。";
}

/** Keep printed/other granted abilities and passive recurring growth distinct in
 * the details pane, while preserving the complete description on card inspection. */
export function minionDetailRules(unit: Pick<MinionInstance, "description" | "learnedDeathrattles" | "effectCounters">) {
  const growth = recurringGrowthStats(unit);
  const grantedGrowth = growth.attack > 0 || growth.health > 0 ? growth : null;
  const description = grantedGrowth
    ? recurringGrowthDescription(unit.description, {attack: 0, health: 0})
    : unit.description;
  return { description: minionDescriptionWithRitual({...unit, description}), grantedGrowth };
}
