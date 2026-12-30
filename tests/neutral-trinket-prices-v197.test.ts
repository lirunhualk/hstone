import assert from "node:assert/strict";
import test from "node:test";
import {createGame,gameReducer,advanceHeadlessGame,advanceHeadlessGameWithNeutralTrinketPriceDiagnostics,getTrinketDefinition,getTrinketAiScore,type GameState,type BoardMinionInstance,type NeutralTrinketPriceReceipt} from "../lib/game/engine.ts";
import {getMinionDefinition} from "../lib/game/content.ts";
import {getTrinketAliasKind} from "../lib/game/lobby-systems.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V196_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v196.ts";
import {S15_V197_ROSTER_VERSION as NEW} from "../lib/game/s15-rotation-v197.ts";
const ANVIL="greater-trinket-bg30-magicitem-403",EYE="lesser-trinket-bg30-magicitem-981",SOUVENIR="lesser-trinket-bg30-magicitem-888",VOUCHERS="lesser-trinket-bg30-magicitem-891",ORB="greater-trinket-bg35-magicitem-816t",MYSTERY="lesser-trinket-bg30-magicitem-703",MYSTERIOUS="lesser-trinket-bg35-magicitem-818";
const NEUTRAL="frostlamp-snow-courier";
const versionPairs=[[OLD,4,4],[NEW,1,2]] as const;
function game(v:typeof OLD|typeof NEW){return createGame(0x228081,undefined,F,v);}
function pending(s:GameState,id:string,replaceTrinketId?:string,additionalTrinketSourceId?:string){
 const d=getTrinketDefinition(id,s.contentVersion),p=s.players[0];
 s.pendingInteraction={kind:"trinketChoice",interactionId:"r228-"+id,playerId:p.id,sourceInstanceId:"r228-offer-"+id,trinketTier:d.tier,optionIds:[id],...(replaceTrinketId?{replaceTrinketId}:{}),...(additionalTrinketSourceId?{additionalTrinketSourceId}:{})};
 return s;
}
function choose(s:GameState,id:string){assert.equal(s.pendingInteraction?.kind,"trinketChoice");return gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:id});}
function acquire(s:GameState,id:string,gold:number,replace?:string,additional?:string){s.players[0].gold=gold;return choose(pending(s,id,replace,additional),id);}
function restore(s:GameState){return normalizePersistedGameState(structuredClone(s)) as GameState|null;}
function addNative(s:GameState,id:string,count=1){
 const p=s.players[0];assert.ok((s.pool[id]??0)>=count);
 p.shop=[];p.gold=30;p.tavernTier=6;for(const key of Object.keys(s.pool))s.pool[key]=0;s.pool[id]=count;
 s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop.length,count);assert.ok(s.players[0].shop.every(x=>x.definitionId===id));
 for(let i=0;i<count;i++)s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});
 const held=s.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===id);assert.ok(held);
 s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:held.instanceId});s.players[0].hand=s.players[0].hand.filter(c=>c.kind!=="tripleReward");return s;
}
function typedId(s:GameState){const id=Object.keys(s.pool).find(id=>s.pool[id]>0&&(getMinionDefinition(id).tribes??[getMinionDefinition(id).tribe]).some(t=>s.activeTribes.includes(t)));assert.ok(id);return id;}
function twoSides(s:GameState,enemyBody:BoardMinionInstance){
 s.lobbySystemsEnabled=false;
 for(const [index,p] of s.players.entries()){p.gold=0;p.freeRefreshes=0;p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.heroPowerId=null;p.heroPowerCounters={};p.armor=0;
  if(index!==0){p.board=[];p.hand=[];p.trinketIds=[];p.trinketCounters={};}
  p.alive=index<2;p.health=index<2?40:0;
 }
 s.players[1].board=[{...structuredClone(enemyBody),instanceId:"r228-wall",attack:1000,health:1000,taunt:true,divineShield:false,reborn:false,golden:false,poolCopies:0}];return s;
}
test("v197 exact two base costs only, real native rejection and exact payment new/legacy",()=>{
 for(const [v,anvil,eye] of versionPairs){
  for(const [id,cost] of [[ANVIL,anvil],[EYE,eye]] as const){
   const old=getTrinketDefinition(id,OLD),n=getTrinketDefinition(id,v);assert.equal(n.cost,cost);assert.deepEqual({...n,cost:old.cost},old);
   let s=game(v);s.players[0].gold=cost-1;pending(s,id);assert.equal(choose(s,id),s);
   s.players[0].gold=cost;const spent=s.players[0].goldSpentThisTurn;s=choose(s,id);assert.equal(s.players[0].gold,0);assert.equal(s.players[0].goldSpentThisTurn-spent,cost);assert.ok(s.players[0].trinketIds.includes(id));assert.ok(restore(s));
   for(const p of s.players.slice(1)){assert.equal(getTrinketAiScore(s,p,getTrinketDefinition(id)),getTrinketAiScore(s,p,n));}
  }
 }
 const s=game(NEW);assert.equal(getTrinketDefinition("greater-trinket-bg32-magicitem-801t",s.contentVersion).cost,3);
});
test("v197 actual custom ordinary and natural Golden neutral tripled in battle, typed/all/dual not, recruit stats unchanged",()=>{
 for(const [v,anvil] of versionPairs)for(const count of [1,3]){
  let s=game(v);const typed=typedId(s),originalNeutral=s.pool[NEUTRAL];assert.ok(originalNeutral>=count);
  s=addNative(s,typed);s.pool[NEUTRAL]=originalNeutral;s=addNative(s,NEUTRAL,count);s=acquire(s,ANVIL,anvil);
  const p=s.players[0],normal=p.board.find(c=>c.definitionId===NEUTRAL),other=p.board.find(c=>c.definitionId===typed);assert.ok(normal&&other);assert.equal(normal.golden,count===3);assert.deepEqual(normal.tribes,[]);
  const actual=[normal.attack,normal.health];p.board.push({...structuredClone(other),instanceId:"r228-all",tribes:["all"],poolCopies:0},{...structuredClone(other),instanceId:"r228-dual",tribes:["murloc","dragon"],poolCopies:0});
  s=twoSides(s,other);const combat=gameReducer(s,{type:"END_TURN"});assert.ok(combat.lastBattle);const buffs=combat.lastBattle.events.filter(e=>e.type==="buff"&&e.actorInstanceId===ANVIL);assert.equal(buffs.length,1);assert.equal(buffs[0].targetInstanceId,normal.instanceId);assert.deepEqual([buffs[0].minion?.attack,buffs[0].minion?.health],actual.map(a=>3*a));
  const persistent=combat.players[0].board.find(c=>c.instanceId===normal.instanceId);assert.ok(persistent);assert.deepEqual([persistent.attack,persistent.health],actual);
 }
});
test("v197 real Eye purchase plus typeless death produces a legal spell; typed death excluded and full hand never overflows",()=>{
 for(const [v,,eye] of versionPairs)for(const full of [false,true]){
  let s=game(v);const typed=typedId(s),originalNeutral=s.pool[NEUTRAL];s=addNative(s,typed);s.pool[NEUTRAL]=originalNeutral;s=addNative(s,NEUTRAL);s=acquire(s,EYE,eye);
  const p=s.players[0],normal=p.board.find(c=>c.definitionId===NEUTRAL),other=p.board.find(c=>c.definitionId===typed);assert.ok(normal&&other);
  normal.attack=0;normal.health=1;normal.taunt=true;other.attack=0;other.health=1;other.taunt=true;
  if(full)p.hand=Array.from({length:10},(_,i)=>({...structuredClone(other),instanceId:"r228-full-"+i,poolCopies:0}));
  s=twoSides(s,other);const combat=gameReducer(s,{type:"END_TURN"});assert.ok(combat.lastBattle);
  const trigger=combat.lastBattle.events.filter(e=>e.type==="trigger"&&e.actorInstanceId===EYE);assert.equal(trigger.length,1);assert.equal(trigger[0].targetInstanceId,normal.instanceId);
  const gain=combat.lastBattle.events.filter(e=>e.type==="cardGain"&&e.actorInstanceId===EYE);assert.equal(gain.length,1);assert.equal(gain[0].cardGainResult,full?"handFull":"added");
  assert.equal(combat.players[0].hand.length,full?10:1);if(!full)assert.equal(combat.players[0].hand[0].kind,"tavernSpell");
 }
});
test("v197 real Souvenir turns into isolated Anvil alias and two actual combat copies multiply the same custom body ninefold",()=>{
 for(const [v,anvil] of versionPairs){
  let s=addNative(game(v),NEUTRAL);s=acquire(s,SOUVENIR,4);s=acquire(s,ANVIL,anvil);
  const p=s.players[0],normal=p.board[0],copy=p.trinketIds.find(id=>getTrinketAliasKind(id)==="souvenirCopy");assert.ok(copy);assert.equal(getTrinketDefinition(copy,v).cost,anvil);assert.ok(restore(s));
  const before=[normal.attack,normal.health];s=twoSides(s,normal);const combat=gameReducer(s,{type:"END_TURN"});assert.ok(combat.lastBattle);
  const buffs=combat.lastBattle.events.filter(e=>e.type==="buff"&&(e.actorInstanceId===ANVIL||e.actorInstanceId===copy));assert.equal(buffs.length,2);assert.deepEqual([buffs[1].minion?.attack,buffs[1].minion?.health],before.map(n=>9*n));
  assert.deepEqual([combat.players[0].board[0].attack,combat.players[0].board[0].health],before);
 }
});
test("v197 Trip Vouchers and native Mysterious Orb additional Eye pay new prices; no free copy confused with payment",()=>{
 for(const [v,anvil,eye] of versionPairs){
  let s=acquire(game(v),VOUCHERS,10);s.players[0].trinketCounters[VOUCHERS]=2;s.players[0].gold=anvil-1;pending(s,ANVIL,VOUCHERS);assert.equal(choose(s,ANVIL),s);s.players[0].gold=anvil;
  s=choose(s,ANVIL);const alias=s.players[0].trinketIds.find(id=>getTrinketAliasKind(id)==="tripVoucherReplacement");assert.ok(alias);assert.equal(getTrinketDefinition(alias,v).cost,anvil);assert.equal(s.players[0].gold,0);assert.ok(restore(s));
  let e=acquire(game(v),MYSTERIOUS,0);assert.equal(e.players[0].gold,8);e.players[0].gold=eye-1;pending(e,EYE,undefined,MYSTERIOUS);assert.equal(choose(e,EYE),e);e.players[0].gold=eye;
  e=choose(e,EYE);assert.equal(e.players[0].gold,0);assert.ok(e.players[0].trinketIds.includes(EYE));assert.equal(e.players[0].trinketCounters[MYSTERIOUS],2);assert.ok(restore(e));
 }
});
test("v197 actual random Orb free greater grant and Mystery Cube Eye free replacement do not charge either printed price",()=>{
 for(const [v,anvil,eye] of versionPairs){
  const s=addNative(game(v),NEUTRAL);let found:GameState|undefined;
  for(let n=1;n<=512;n++){const c=structuredClone(s);c.rngState=Math.imul(n,0x9e3779b1)>>>0;const next=acquire(c,ORB,0);if(next.players[0].trinketIds.includes(ANVIL)){found=next;break;}}
  assert.ok(found);assert.equal(found.players[0].gold,4);assert.equal(getTrinketDefinition(ANVIL,v).cost,anvil);assert.ok(restore(found));
  let cube:GameState|undefined;
  for(let n=1;n<=512;n++){const c=structuredClone(s);c.rngState=Math.imul(n,0x9e3779b1)>>>0;const next=acquire(c,MYSTERY,5);if(next.pendingInteraction?.kind==="trinketChoice"&&next.pendingInteraction.optionIds.includes(EYE)){cube=next;break;}}
  assert.ok(cube);const spent=cube.players[0].goldSpentThisTurn;const replaced=choose(cube,EYE);const alias=replaced.players[0].trinketIds.find(id=>getTrinketAliasKind(id)==="mysteryCubeReplacement");assert.ok(alias);assert.equal(getTrinketDefinition(alias,v).cost,eye);assert.equal(replaced.players[0].gold,cube.players[0].gold);assert.equal(replaced.players[0].goldSpentThisTurn,spent);assert.ok(restore(replaced));
 }
});
test("v197 seven actual native AI seats using equipped Anvil/Eye after legal previous purchase, observation parity",()=>{
 for(let seat=1;seat<=7;seat++){
  let s=addNative(game(NEW),NEUTRAL);s=acquire(s,EYE,2);s=acquire(s,ANVIL,1);
  const human=s.players[0],a=s.players[seat],card=human.board[0];a.board=[{...structuredClone(card),instanceId:"r228-ai-"+seat,attack:0,health:1,taunt:true}];a.trinketIds=[...human.trinketIds];a.trinketCounters={...human.trinketCounters};
  human.board=[];human.trinketIds=[];human.trinketCounters={};
  for(const p of s.players){p.isHuman=false;p.heroPowerId=null;p.heroPowerCounters={};p.gold=0;p.freeRefreshes=0;p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.alive=true;}
  s.round=10;s.lobbySystemsEnabled=false;
  for(const p of s.players)if(p!==a)p.board=[{...structuredClone(card),instanceId:"r228-enemy-"+p.id,attack:1000,health:1000,taunt:true,poolCopies:0}];
  const rows:NeutralTrinketPriceReceipt[]=[];const n=advanceHeadlessGameWithNeutralTrinketPriceDiagnostics(s,r=>rows.push(r));assert.deepEqual(n,advanceHeadlessGame(s));
  const anvil=rows.find(r=>r.kind==="anvil"&&r.seat===a.id),eye=rows.find(r=>r.kind==="eye"&&r.seat===a.id);assert.ok(anvil?.kind==="anvil"&&eye?.kind==="eye");assert.equal(anvil.healthAfter,anvil.healthBefore*3);assert.equal(eye.result,"added");assert.equal(eye.ghost,false);
 }
});
