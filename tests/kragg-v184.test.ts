import assert from "node:assert/strict";
import test from "node:test";
import {createLobbyGame,createHeadlessLobbyGame,createGame,gameReducer,advanceHeadlessGame,advanceHeadlessGameWithKraggGoldDiagnostics,getHeroPowerActivationQuote,heroPowerHasAvailableUse,getUpgradeCost,type GameState,type AiKraggGoldReceipt} from "../lib/game/engine.ts";
import {getHeroDefinition,getHeroPowerDefinition,heroPowerIsPlayable,heroPowerCanBeManuallyActivated,heroesAvailableForTribes,identityEligibleHeroPowers,getHeroPowerProgressText} from "../lib/game/hero-powers.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V183_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v183.ts";
import {S15_V184_ROSTER_VERSION as NEW,S15_KRAGG_HERO_ID as HERO,S15_KRAGG_POWER_ID as POWER,S15_KRAGG_DESCRIPTION} from "../lib/game/s15-rotation-v184.ts";
const restored=(s:GameState)=>normalizePersistedGameState(structuredClone(s)) as GameState|null;
const tribes=["beast","dragon","elemental","mech","pirate"] as const;
function actualHuman(){
  for(let i=0;i<180;i++){
    const g=createLobbyGame((0x184000+Math.imul(i,0x9e3779b1))>>>0,undefined,F,NEW),offer=g.pendingInteraction;
    if(offer?.kind!=="heroChoice"||!offer.optionIds.includes(HERO))continue;
    const s=gameReducer(g,{type:"RESOLVE_INTERACTION",interactionId:offer.interactionId,optionInstanceId:HERO});
    if(!s.pendingInteraction)return s;
  }
  throw Error("no deterministic actual Kragg offer");
}
function actualAi(){
  for(let i=0;i<180;i++){const s=createHeadlessLobbyGame((0x184100+Math.imul(i,0x9e3779b1))>>>0,undefined,F,NEW);
    if(s.players.some(p=>p.heroId===HERO&&p.id!=="player-0"))return s;
  }
  throw Error("no actual seven-seat AI Kragg");
}
function cast(s:GameState){return gameReducer(s,{type:"ACTIVATE_HERO_POWER"});}
test("Kragg official active cost zero and solo armor 14, old hero remains unavailable and identity theft cannot reacquire this one-shot",()=>{
  assert.equal(heroPowerIsPlayable(POWER,OLD),false);assert.equal(heroPowerCanBeManuallyActivated(POWER,OLD),false);
  assert.equal(heroPowerIsPlayable(POWER,NEW),true);assert.equal(heroPowerCanBeManuallyActivated(POWER,NEW),true);
  assert.equal(getHeroPowerDefinition(POWER,NEW).description,S15_KRAGG_DESCRIPTION);
  assert.equal(getHeroDefinition(HERO,NEW).armor,14);
  assert.deepEqual(heroesAvailableForTribes(tribes,NEW).filter(h=>h.id!==HERO),heroesAvailableForTribes(tribes,OLD));
  assert.ok(!identityEligibleHeroPowers(null,tribes).some(p=>p.id===POWER));
  const s=actualHuman(),p=s.players[0];assert.equal(p.heroId,HERO);assert.equal(p.armor,14);
  assert.deepEqual(p.heroPowerCounters,{kraggUsed:0,kraggBonus:0});assert.ok(restored(s));
});
test("actual R1 and R2: 2 then 3 gold, no automatic cash-in, targetless zero-cost and unchanged capacity",()=>{
  let s=actualHuman(),p=s.players[0];
  assert.equal(getHeroPowerProgressText(POWER,p.heroPowerCounters,s.round,NEW),"可获得2枚铸币");
  assert.deepEqual(getHeroPowerActivationQuote(s,p.id),{cost:0,affordable:true,usable:true,targetKind:null});
  assert.equal(gameReducer(s,{type:"ACTIVATE_HERO_POWER",targetInstanceId:p.shop[0].instanceId}),s);
  const first=cast(s);assert.equal(first.players[0].gold,p.gold+2);assert.equal(first.players[0].maxGold,p.maxGold);assert.equal(first.players[0].goldSpentThisTurn,p.goldSpentThisTurn);
  assert.equal(cast(first),first);
  // Do not use the original power, apply native end-recruit and continue to next recruit.
  s=gameReducer(s,{type:"END_TURN"});assert.equal(s.phase,"combat");
  s=gameReducer(s,{type:"CONTINUE"});p=s.players[0];assert.equal(s.round,2);
  assert.equal(p.heroPowerCounters.kraggBonus,1);assert.equal(p.heroPowerCounters.kraggUsed,0);
  assert.equal(getHeroPowerProgressText(POWER,p.heroPowerCounters,s.round,NEW),"可获得3枚铸币");
  const next=cast(s);assert.equal(next.players[0].gold,p.gold+3);assert.equal(next.players[0].goldSpentThisTurn,p.goldSpentThisTurn);assert.ok(restored(next));
});
test("late bank exceeds 10, preserves all current gold, persists used across turns and rejects corrupt counters",()=>{
  let s=actualHuman();s.round=12;const p=s.players[0];p.heroPowerCounters.kraggBonus=11;p.gold=8;p.maxGold=10;
  assert.ok(restored(s));
  const next=cast(s);const q=next.players[0];assert.equal(q.gold,21);assert.equal(q.maxGold,10);assert.equal(q.goldSpentThisTurn,p.goldSpentThisTurn);
  assert.equal(q.heroPowerCounters.kraggUsed,1);assert.equal(heroPowerHasAvailableUse(next,q.id),false);
  assert.equal(getHeroPowerProgressText(POWER,q.heroPowerCounters,next.round,NEW),"本局已使用");
  assert.equal(cast(next),next);s=restored(next)!;assert.ok(s);
  s.round++;s.players[0].heroPowerActiveThisTurn=false;assert.equal(cast(s),s);assert.equal(heroPowerHasAvailableUse(s,q.id),false);
  for(const counters of [{kraggUsed:2,kraggBonus:11},{kraggUsed:0,kraggBonus:99},{kraggUsed:0,kraggBonus:0},{kraggUsed:1,kraggBonus:-1},{kraggUsed:1}]){
    const invalid=structuredClone(s);invalid.players[0].heroPowerCounters=counters as Record<string,number>;assert.equal(restored(invalid),null);
  }
  const extra=structuredClone(s);extra.players[0].trinketIds=["lesser-trinket-bg35-magicitem-801"];extra.players[0].trinketCounters={"lesser-trinket-bg35-magicitem-801":0};assert.equal(cast(extra),extra);
});
test("single use may have native extra trigger but no extra hero activation; no spent-gold increment",()=>{
  const s=actualHuman(),p=s.players[0];p.heroPowerExtraTriggers=1;p.gold=0;
  const next=cast(s);assert.equal(next.players[0].gold,4);assert.equal(next.players[0].goldSpentThisTurn,p.goldSpentThisTurn);
  assert.equal(next.players[0].heroPowerCounters.kraggUsed,1);assert.equal(cast(next),next);
  const labeled=actualHuman(),q=labeled.players[0];q.gold=0;
  q.trinketIds=["lesser-trinket-bg35-magicitem-801"];q.trinketCounters={"lesser-trinket-bg35-magicitem-801":0};
  const paid=cast(labeled);assert.equal(paid.players[0].gold,3);assert.equal(paid.players[0].heroPowerCounters.kraggUsed,1);
  assert.equal(heroPowerHasAvailableUse(paid,q.id),false);assert.equal(cast(paid),paid);
});
test("ordinary old v183 synthetic power has no manual activation, real old hero pool unchanged",()=>{
  const old=createGame(0x184183,undefined,F,OLD),p=old.players[0];p.heroId=HERO;p.heroPowerId=POWER;p.heroPowerCounters={kraggUsed:0,kraggBonus:0};
  assert.equal(getHeroPowerActivationQuote(old,p.id),null);assert.equal(cast(old),old);
  assert.ok(!heroesAvailableForTribes(tribes,OLD).some(h=>h.id===HERO));
});
test("seven-seat AI waits in healthy early recruit and uses a real midgame grant before native purchase/upgrade; observer parity",()=>{
  const s=actualAi(),seat=s.players.find(p=>p.heroId===HERO&&p.id!=="player-0")!;
  const first=advanceHeadlessGameWithKraggGoldDiagnostics(s,()=>assert.fail("healthy R1 cannot automatically cash in"));
  assert.deepEqual(first,advanceHeadlessGame(s));assert.equal(first.players.find(p=>p.id===seat.id)?.heroPowerCounters.kraggUsed,0);
  s.round=7;seat.heroPowerCounters.kraggBonus=6;seat.gold=0;seat.health=40;seat.armor=14;const rows:AiKraggGoldReceipt[]=[];
  const a=advanceHeadlessGameWithKraggGoldDiagnostics(s,r=>rows.push(r));assert.deepEqual(a,advanceHeadlessGame(s));
  const r=rows.find(x=>x.playerId===seat.id)!;assert.ok(r&&Object.isFrozen(r));assert.equal(r.round,7);assert.equal(r.reason,"deadline");assert.equal(r.printedGain,8);assert.equal(r.goldAfter-r.goldBefore,8);assert.equal(r.goldSpentDelta,0);assert.equal(r.uses,1);
  const q=a.players.find(p=>p.id===seat.id)!;assert.equal(q.heroPowerCounters.kraggUsed,1);assert.ok(q.goldSpentThisTurn>0||q.tavernTier>r.tier);assert.ok(restored(a));
});
test("AI urgent cash-in early and actual affordable upgrade-window cash-in use native legal budgets",()=>{
  const urgent=actualAi(),p=urgent.players.find(p=>p.heroId===HERO&&p.id!=="player-0")!;p.health=8;p.armor=0;p.gold=0;
  const r:AiKraggGoldReceipt[]=[];const a=advanceHeadlessGameWithKraggGoldDiagnostics(urgent,x=>r.push(x));
  assert.deepEqual(a,advanceHeadlessGame(urgent));assert.equal(r.find(x=>x.playerId===p.id)?.reason,"urgent");
  // The visible ordinary board, gold and upgrade cost define an independent control.
  const s=actualAi(),q=s.players.find(p=>p.heroId===HERO&&p.id!=="player-0")!;s.round=5;q.heroPowerCounters.kraggBonus=4;q.health=40;q.armor=14;q.tavernTier=3;
  q.board=Array.from({length:4},(_,i)=>({...structuredClone(q.shop[0]),instanceId:"kragg-controlled-board-"+i,poolCopies:0,poolCopiesByDefinitionId:{}}));
  const cost=getUpgradeCost(s,q.id);q.gold=Math.max(0,cost-2);assert.ok(cost>q.gold&&cost+3<=q.gold+6);
  const receipts:AiKraggGoldReceipt[]=[];const b=advanceHeadlessGameWithKraggGoldDiagnostics(s,x=>receipts.push(x));assert.deepEqual(b,advanceHeadlessGame(s));
  assert.equal(receipts.find(x=>x.playerId===q.id)?.reason,"upgrade-window");
});
