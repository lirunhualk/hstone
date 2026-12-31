import assert from "node:assert/strict";
import test from "node:test";
import {createLobbyGame,gameReducer,getMinionPurchaseQuote,type GameState,type BoardMinionInstance} from "../lib/game/engine.ts";
import {createInitialHeroPowerCounters,getHeroPowerDefinition,getHeroPowerProgressText} from "../lib/game/hero-powers.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V219_ROSTER_VERSION as NEW} from "../lib/game/s15-rotation-v219.ts";
import {S15_V218_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v218.ts";
const HERO="hero-tb-59",POWER="hero-power-tb_baconshop_hp_065";
const restore=(s:GameState)=>{const normalized=normalizePersistedGameState(JSON.parse(JSON.stringify(s))) as GameState|null;assert.ok(normalized);return normalized;};
const count=(s:GameState)=>s.players[0].heroPowerCounters.arannaAttacks;
const used=(s:GameState)=>s.players[0].heroPowerCounters.arannaFreeBuyUsed;
const progress=(s:GameState)=>getHeroPowerProgressText(POWER,s.players[0].heroPowerCounters,s.round,s.contentVersion);
function initial(version:typeof NEW|typeof OLD){
 let s=createLobbyGame(153088,undefined,F,version);
 assert.equal(s.systemEventId,"system-event-mimiron-clockwork");assert.ok(s.pendingInteraction?.kind==="heroChoice"&&s.pendingInteraction.optionIds.includes(HERO));
 s=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:HERO});
 assert.equal(s.players[0].heroPowerId,POWER);assert.deepEqual(s.players[0].heroPowerCounters,createInitialHeroPowerCounters(POWER,version));assert.equal(count(s),14);
 s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});s=gameReducer(s,{type:"PLAY_MINION",handIndex:0});assert.equal(s.players[0].board.length,1);assert.equal(count(s),14);return s;
}
/** Isolate real attack events: symmetric low-attack durable bodies, no extra economy or hero power effects. */
function prepare(s:GameState,template:BoardMinionInstance){
 for(const [i,p] of s.players.entries()){
  p.board=Array.from({length:2},(_,j)=>({...structuredClone(template),instanceId:`aranna-controlled-${s.round}-${i}-${j}`,attack:1,health:7,poolCopies:0,taunt:false,divineShield:false,reborn:false,stealth:false,poisonous:false,venomous:false,windfury:false,cleave:false}));
  p.gold=0;p.hand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];
  if(i){p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};}
 }
 return restore(s);
}
function settle(s:GameState,expectedAfter:number){
 const before=count(s);const battle=gameReducer(s,{type:"END_TURN"});assert.equal(battle.phase,"combat");assert.ok(battle.lastBattle);
 const own=battle.lastBattle.events.filter(e=>e.type==="attack"&&e.actorPlayerId==="player-0").length,opposing=battle.lastBattle.events.filter(e=>e.type==="attack"&&e.actorPlayerId!=="player-0").length;
 assert.equal(own,7);assert.equal(opposing,7);assert.equal(count(battle),Math.max(0,before-own));assert.equal(count(battle),expectedAfter);
 return restore(battle);
}
test("Aranna authoritative native attacks progress across rounds, opposing attacks excluded, old and current save, zero clamp and actual first free purchase/reset",()=>{
 for(const version of [NEW,OLD] as const){
  let s=initial(version);const template=structuredClone(s.players[0].board[0]);assert.equal(progress(s),"剩14次友方攻击");
  s=settle(prepare(s,template),7);assert.equal(progress(s),"剩7次友方攻击");
  s=restore(gameReducer(s,{type:"CONTINUE"}));assert.equal(s.phase,"recruit");assert.equal(count(s),7);assert.equal(progress(s),"剩7次友方攻击");
  s=settle(prepare(s,template),0);assert.equal(progress(s),"本轮首买免费");
  s=restore(gameReducer(s,{type:"CONTINUE"}));assert.equal(s.phase,"recruit");assert.equal(count(s),0);assert.equal(used(s),0);assert.equal(progress(s),"本轮首买免费");
  let p=s.players[0];assert.ok(p.shop.length>=2);
  p.gold=6;const initialGold=p.gold,first=p.shop[0].instanceId;
  assert.equal(getMinionPurchaseQuote(s,p.id,0)?.cost,0);s=restore(gameReducer(s,{type:"BUY_MINION",shopIndex:0}));p=s.players[0];
  assert.equal(p.gold,initialGold);assert.equal(used(s),1);assert.ok(p.hand.some(c=>c.instanceId===first));assert.equal(progress(s),"本轮免费已用");
  const second=p.shop[0].instanceId,quote=getMinionPurchaseQuote(s,p.id,0)!;assert.equal(quote.currency,"gold");assert.ok(quote.cost>0);
  s=restore(gameReducer(s,{type:"BUY_MINION",shopIndex:0}));assert.equal(s.players[0].gold,initialGold-quote.cost);assert.ok(s.players[0].hand.some(c=>c.instanceId===second));assert.equal(used(s),1);
  s=settle(prepare(s,template),0);assert.equal(used(s),1);assert.equal(progress(s),"本轮免费已用");
  s=restore(gameReducer(s,{type:"CONTINUE"}));assert.equal(count(s),0);assert.equal(used(s),0);assert.equal(progress(s),"本轮首买免费");assert.equal(getMinionPurchaseQuote(s,s.players[0].id,0)?.cost,0);
 }
});
test("Only Aranna printed status is dynamic: threshold remains text without redundant stale suffix",()=>{
 const d=getHeroPowerDefinition(POWER);assert.equal(d.description,"在14个友方随从攻击后，每回合你购买的第一个随从免费。");assert.equal(d.name,"恶魔猎手训练");
 for(const remaining of [14,13,7,1,0]){const counters={arannaAttacks:remaining,arannaFreeBuyUsed:0};assert.equal(getHeroPowerProgressText(POWER,counters,3,NEW),remaining?`剩${remaining}次友方攻击`:"本轮首买免费");}
 assert.equal(getHeroPowerProgressText(POWER,{arannaAttacks:0,arannaFreeBuyUsed:1},3,OLD),"本轮免费已用");
});
