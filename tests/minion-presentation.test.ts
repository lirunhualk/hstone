import assert from "node:assert/strict";
import test from "node:test";

import { activeMinionKeywordVisuals, minionActivationStatus, minionActivationEffectLabel, minionActivationRefreshText, minionDetailRules } from "../lib/game/minion-presentation.ts";
import { addRecurringGrowth } from "../lib/game/recurring-growth.ts";
import type { MinionKeywordVisualState } from "../lib/game/minion-presentation.ts";

function keywordState(
  overrides: Partial<MinionKeywordVisualState> = {},
): MinionKeywordVisualState {
  return {
    stealth: false,
    divineShield: false,
    taunt: false,
    poisonous: false,
    venomous: false,
    windfury: false,
    reborn: false,
    cleave: false,
    ...overrides,
  };
}

test("minion presentation exposes a distinct visual layer for every requested keyword", () => {
  assert.deepEqual(
    activeMinionKeywordVisuals(
      keywordState({
        stealth: true,
        divineShield: true,
        taunt: true,
        poisonous: true,
        windfury: true,
        reborn: true,
      }),
    ),
    [
      { kind: "taunt", label: "嘲讽" },
      { kind: "stealth", label: "潜行" },
      { kind: "divine-shield", label: "圣盾" },
      { kind: "poisonous", label: "剧毒" },
      { kind: "windfury", label: "风怒" },
      { kind: "reborn", label: "复生" },
    ],
  );
});

test("stealth visual follows the current combat snapshot", () => {
  assert.deepEqual(
    activeMinionKeywordVisuals(keywordState({ stealth: true })),
    [{ kind: "stealth", label: "潜行" }],
  );
  assert.deepEqual(
    activeMinionKeywordVisuals(keywordState({ stealth: false })),
    [],
  );
});

test("poisonous and one-use venomous retain separate visual identities", () => {
  assert.deepEqual(
    activeMinionKeywordVisuals(
      keywordState({ poisonous: true, venomous: true }),
    ),
    [
      { kind: "poisonous", label: "剧毒" },
      { kind: "venomous", label: "烈毒" },
    ],
  );
});

test("consumed Divine Shield and Reborn state removes their persistent visuals", () => {
  assert.deepEqual(
    activeMinionKeywordVisuals(
      keywordState({
        divineShield: false,
        reborn: false,
        taunt: true,
      }),
    ),
    [{ kind: "taunt", label: "嘲讽" }],
  );
});

test("activation readiness and visible failure labels come only from the engine quote", () => {
  const quote = {cost:2, affordable:true, usable:true, usedThisTurn:false};
  assert.deepEqual(minionActivationStatus(quote,false), {state:"ready",label:"可发动（2金）"});
  assert.equal(minionActivationStatus({...quote,usable:false,usedThisTurn:true},false).state,"used");
  assert.equal(minionActivationStatus({...quote,usable:false,targetInstanceIds:[]},false).state,"no-target");
  assert.deepEqual(minionActivationStatus({...quote,affordable:false},false),{state:"poor",label:"金币不足（需2金）"});
  assert.equal(minionActivationStatus(quote,true).state,"locked");
  assert.equal(minionActivationStatus({...quote,usable:false},false).state,"locked");
  assert.deepEqual(minionActivationStatus({...quote,usable:false,unavailableReason:"hand-full"},false),{state:"no-target",label:"手牌已满"});
  assert.deepEqual(minionActivationStatus({...quote,usable:false,unavailableReason:"empty-tavern"},false),{state:"no-target",label:"酒馆无随从"});
  assert.match(minionActivationEffectLabel({kind:"stealHighestAttackMinions",cost:2}),/攻击力最高.*金色2张/);
  assert.deepEqual(minionActivationStatus({...quote,cost:0,targetInstanceIds:["other"]},false),{state:"ready",label:"可发动（0金）"});
});

test("only the explicit Dragon activation re-arms on actual Dragon play", () => {
  assert.match(minionActivationRefreshText({kind:"castDragonstorm",cost:2,refreshAfterPlayedTribe:"dragon"}),/实际打出另一张龙牌.*购买或召唤不算/);
  assert.match(minionActivationRefreshText({kind:"triggerEndOfTurn",cost:1}),/下个招募回合恢复/);
  assert.match(minionActivationEffectLabel({kind:"destroyUndeadForGold",cost:0}),/消灭/);
  assert.equal(minionActivationEffectLabel({kind:"castDragonstorm",cost:2}),"施放巨龙风暴");
});

test("detail rules split live recurring growth from printed text, without losing the inspection suffix", () => {
  const unit={description:"发动（2）：施放巨龙风暴。",
    effectCounters:{}, learnedDeathrattles:[]};
  assert.deepEqual(minionDetailRules(unit),{description:unit.description,grantedGrowth:null});
  addRecurringGrowth(unit,{attack:2,health:2});
  addRecurringGrowth(unit,{attack:4,health:4});
  const original=unit.description;
  assert.match(original,/【附魔】回合结束时获得\+6\/\+6/);
  assert.deepEqual(minionDetailRules(unit),{description:"发动（2）：施放巨龙风暴。",grantedGrowth:{attack:6,health:6}});
  assert.equal(unit.description,original);
});
