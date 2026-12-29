import assert from "node:assert/strict";
import test from "node:test";
import {createLobbyGame,createHeadlessLobbyGame,createGame,gameReducer,advanceHeadlessGame,advanceHeadlessGameWithOthaarDiscountDiagnostics,getHeroPowerActivationQuote,getTavernSpellPurchaseQuote,type GameState,type AiOthaarDiscountReceipt,type TavernSpellInstance} from "../lib/game/engine.ts";
import {getHeroDefinition,getHeroPowerDefinition,heroPowerIsPlayable,heroPowerCanBeManuallyActivated,heroesAvailableForTribes,identityEligibleHeroPowers,getHeroPowerProgressText} from "../lib/game/hero-powers.ts";
import {getTavernSpellDefinition} from "../lib/game/tavern-spells.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V184_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v184.ts";
import {S15_V185_ROSTER_VERSION as NEW,S15_OTHAAR_HERO_ID as HERO,S15_OTHAAR_POWER_ID as POWER,S15_OTHAAR_DESCRIPTION} from "../lib/game/s15-rotation-v185.ts";
const restored=(s:GameState)=>normalizePersistedGameState(structuredClone(s)) as GameState|null;
const tribes=["beast","dragon","elemental","mech","pirate"] as const;
function actualHuman(){
  for(let i=0;i<180;i++){
    const s=createLobbyGame((0x185000+Math.imul(i,0x9e3779b1))>>>0,undefined,F,NEW),offer=s.pendingInteraction;
    if(offer?.kind!=="heroChoice"||!offer.optionIds.includes(HERO))continue;
    const n=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:offer.interactionId,optionInstanceId:HERO});
    if(!n.pendingInteraction&&n.systemEventId==="system-event-full-house")return n;
  }
  throw Error("no deterministic actual Othaar offer");
}
function actualAi(){
  for(let i=0;i<180;i++){const s=createHeadlessLobbyGame((0x185100+Math.imul(i,0x9e3779b1))>>>0,undefined,F,NEW);
    if(s.players.some(p=>p.heroId===HERO&&p.id!=="player-0"))return s;
  }
  throw Error("no actual seven-seat Othaar");
}
const cast=(s:GameState)=>gameReducer(s,{type:"ACTIVATE_HERO_POWER"});
function replaceOffer(s:GameState,p:GameState["players"][number],id:string):TavernSpellInstance{
  for(const old of [p.spellShop,...p.additionalSpellShop])if(old)s.spellPool[old.definitionId]=(s.spellPool[old.definitionId]??0)+1;
  p.additionalSpellShop=[];assert.ok(s.spellPool[id]>0);s.spellPool[id]--;
  const d=getTavernSpellDefinition(id),card:TavernSpellInstance={kind:"tavernSpell",instanceId:"controlled-"+id,definitionId:id,cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target};
  p.spellShop=card;return card;
}
test("current fixed Othaar enters v185 only, active 0 cost, current armor 15, legacy and identity selection preserved",()=>{
  assert.equal(heroPowerIsPlayable(POWER,OLD),false);assert.equal(heroPowerCanBeManuallyActivated(POWER,OLD),false);
  assert.equal(heroPowerIsPlayable(POWER,NEW),true);assert.equal(heroPowerCanBeManuallyActivated(POWER,NEW),true);assert.equal(getHeroDefinition(HERO,NEW).armor,15);
  assert.equal(getHeroPowerDefinition(POWER,NEW).description,S15_OTHAAR_DESCRIPTION);
  assert.deepEqual(heroesAvailableForTribes(tribes,NEW).filter(h=>h.id!==HERO),heroesAvailableForTribes(tribes,OLD));
  assert.ok(!identityEligibleHeroPowers(null,tribes).some(x=>x.id===POWER));
  const s=actualHuman();assert.equal(s.players[0].heroPowerId,POWER);assert.equal(s.players[0].armor,15);assert.ok(restored(s));
});
test("native rounds 1/2 locked, turn 3 unlocks with no automatic discount, active targetless once per turn and persisted",()=>{
  let s=actualHuman();
  for(let r=1;r<=2;r++){
    const p=s.players[0];assert.equal(s.round,r);assert.equal(p.nextTavernSpellDiscount,0);
    assert.equal(getHeroPowerProgressText(POWER,p.heroPowerCounters,s.round,NEW,p.nextTavernSpellDiscount),"第3回合解锁");
    assert.deepEqual(getHeroPowerActivationQuote(s,p.id),{cost:0,affordable:true,usable:false,targetKind:null});assert.equal(cast(s),s);
    s=gameReducer(gameReducer(s,{type:"END_TURN"}),{type:"CONTINUE"});assert.equal(s.pendingInteraction,null);
  }
  const p=s.players[0];assert.equal(s.round,3);assert.equal(p.nextTavernSpellDiscount,0);
  assert.deepEqual(getHeroPowerActivationQuote(s,p.id),{cost:0,affordable:true,usable:true,targetKind:null});
  assert.equal(gameReducer(s,{type:"ACTIVATE_HERO_POWER",targetInstanceId:p.shop[0].instanceId}),s);
  const n=cast(s);assert.equal(n.players[0].nextTavernSpellDiscount,1);assert.equal(n.players[0].gold,p.gold);assert.equal(n.players[0].goldSpentThisTurn,p.goldSpentThisTurn);assert.equal(cast(n),n);
  assert.equal(getHeroPowerProgressText(POWER,n.players[0].heroPowerCounters,n.round,NEW,1),"下张法术折扣1");
  assert.ok(restored(n));assert.equal(restored(n)?.players[0].nextTavernSpellDiscount,1);assert.equal(cast(restored(n)!).players[0].nextTavernSpellDiscount,1);
  const bad=structuredClone(n);bad.players[0].nextTavernSpellDiscount=-1;assert.equal(restored(bad),null);
});
test("native bank carries across a real next round, stacks with existing grant, only successful next gold spell purchase consumes it",()=>{
  let s=actualHuman();s.round=3;const p=s.players[0];p.nextTavernSpellDiscount=1;
  s=cast(s);assert.equal(s.players[0].nextTavernSpellDiscount,2);
  s=gameReducer(gameReducer(s,{type:"END_TURN"}),{type:"CONTINUE"});assert.equal(s.round,4);assert.equal(s.players[0].nextTavernSpellDiscount,2);
  s=cast(s);const q=s.players[0];assert.equal(q.nextTavernSpellDiscount,3);
  const card=replaceOffer(s,q,"tavern-spell-defenders-rites");q.gold=10;
  const actualQuote=getTavernSpellPurchaseQuote(s,q.id)!;assert.equal(actualQuote.cost,0);
  const invalid=structuredClone(s);invalid.players[0].hand=Array.from({length:10},(_,i)=>({...card,instanceId:"full-"+i}));assert.equal(gameReducer(invalid,{type:"BUY_TAVERN_SPELL"}),invalid);
  const b=gameReducer(s,{type:"BUY_TAVERN_SPELL"});assert.ok(b.players[0].hand.some(c=>c.instanceId===card.instanceId));assert.equal(b.players[0].nextTavernSpellDiscount,0);assert.equal(b.players[0].gold,q.gold);
  const next=replaceOffer(b,b.players[0],"tavern-spell-defenders-rites");assert.equal(getTavernSpellPurchaseQuote(b,q.id,next.instanceId)?.cost,next.cost);
});
test("printed health purchase does not consume gold-only bank; one-cost native coin settles zero and resets bank, no discount on cast",()=>{
  const s=actualHuman(),p=s.players[0];s.round=3;p.gold=0;p.health=40;
  const n=cast(s),q=n.players[0];assert.equal(q.nextTavernSpellDiscount,1);
  const health=replaceOffer(n,q,"tavern-spell-hasty-excavation");const healthQuote=getTavernSpellPurchaseQuote(n,q.id)!;
  assert.equal(healthQuote.currency,"health");assert.equal(healthQuote.cost,health.cost);
  const b=gameReducer(n,{type:"BUY_TAVERN_SPELL"});assert.equal(b.players[0].nextTavernSpellDiscount,1);
  const coin=replaceOffer(b,b.players[0],"tavern-spell-tavern-coin");
  assert.equal(getTavernSpellPurchaseQuote(b,q.id,coin.instanceId)?.cost,0);
  const c=gameReducer(b,{type:"BUY_TAVERN_SPELL",spellInstanceId:coin.instanceId});assert.ok(c.players[0].hand.some(x=>x.instanceId===coin.instanceId));assert.equal(c.players[0].nextTavernSpellDiscount,0);
  const d=gameReducer(c,{type:"CAST_TAVERN_SPELL",cardInstanceId:coin.instanceId});assert.equal(d.players[0].nextTavernSpellDiscount,0);
});
test("native extra trigger and legitimate extra-use label add the expected discount but no extra unquoted uses",()=>{
  const s=actualHuman(),p=s.players[0];s.round=3;p.heroPowerExtraTriggers=1;p.trinketIds=["lesser-trinket-bg35-magicitem-801"];p.trinketCounters={"lesser-trinket-bg35-magicitem-801":0};
  const first=cast(s);assert.equal(first.players[0].nextTavernSpellDiscount,2);
  assert.equal(getHeroPowerActivationQuote(first,p.id)?.usable,true);
  const second=cast(first);assert.equal(second.players[0].nextTavernSpellDiscount,4);assert.equal(getHeroPowerActivationQuote(second,p.id)?.usable,false);
  assert.equal(cast(second),second);assert.equal(second.players[0].goldSpentThisTurn,p.goldSpentThisTurn);
});
test("actual seven-seat AI unlock gate then native free coin purchase proves a real marginal saving and exact observer parity",()=>{
  let s=actualAi();const seat=s.players.find(x=>x.heroId===HERO&&x.id!=="player-0")!.id;
  const first=advanceHeadlessGameWithOthaarDiscountDiagnostics(s,()=>assert.fail("R1 locked"));assert.deepEqual(first,advanceHeadlessGame(s));
  // Preserve other heroes' real round counters, notably Kragg's bank.
  s=advanceHeadlessGame(advanceHeadlessGame(advanceHeadlessGame(first)));
  assert.equal(s.round,3);assert.equal(s.phase,"recruit");assert.ok(restored(s));
  const p=s.players.find(x=>x.id===seat)!;assert.ok(p.alive&&p.heroPowerId===POWER);
  p.gold=0;replaceOffer(s,p,"tavern-spell-tavern-coin");const rows:AiOthaarDiscountReceipt[]=[];
  const a=advanceHeadlessGameWithOthaarDiscountDiagnostics(s,r=>rows.push(r));assert.deepEqual(a,advanceHeadlessGame(s));
  const activations=rows.filter(r=>r.kind==="activation"&&r.playerId===p.id);assert.equal(activations.length,1);
  const activation=activations[0];assert.ok(activation.kind==="activation"&&Object.isFrozen(activation));assert.equal(activation.discountAfter-activation.discountBefore,1);assert.equal(activation.goldSpentDelta,0);
  const buy=rows.find(r=>r.kind==="purchase"&&r.playerId===p.id);assert.ok(buy&&buy.kind==="purchase");assert.equal(buy.currency,"gold");assert.equal(buy.cost,0);assert.equal(buy.withoutCurrentGrant,1);assert.equal(buy.marginalSaving,1);assert.equal(buy.discountAfter,0);
  assert.ok(restored(a));
});
test("legacy v184 internal synthetic Othaar is not manually actionable, old real offer pool excludes him",()=>{
  const s=createGame(0x185184,undefined,F,OLD),p=s.players[0];p.heroId=HERO;p.heroPowerId=POWER;
  assert.equal(getHeroPowerActivationQuote(s,p.id),null);assert.equal(cast(s),s);assert.ok(!heroesAvailableForTribes(tribes,OLD).some(h=>h.id===HERO));
});
