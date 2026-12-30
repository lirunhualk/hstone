import assert from "node:assert/strict";
import test from "node:test";
import {createGame,gameReducer,advanceHeadlessGame,advanceHeadlessGameWithHeartForestDiagnostics,getTavernSpellDefinition,getTrinketDefinition,getTrinketProgressText,getTrinketAiScore,type GameState,type TavernSpellInstance,type HeartForestReceipt} from "../lib/game/engine.ts";
import {getMinionDefinition} from "../lib/game/content.ts";
import {ACTIVE_TRINKET_DEFINITIONS,getTrinketAliasKind} from "../lib/game/lobby-systems.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V195_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v195.ts";
import {S15_V196_ROSTER_VERSION as NEW,S15_HEART_OF_FOREST_ID as HEART} from "../lib/game/s15-rotation-v196.ts";
const ID="greater-trinket-bg32-magicitem-801t",SOUVENIR="lesser-trinket-bg30-magicitem-888",VOUCHERS="lesser-trinket-bg30-magicitem-891",ORB="greater-trinket-bg35-magicitem-816t",COIN="tavern-spell-tavern-coin",BANANA="tavern-spell-tavern-dish-banana",BLOODFIN="s15-BG37_023";
const restore=(s:GameState)=>normalizePersistedGameState(structuredClone(s)) as GameState|null;
function game(v:typeof OLD|typeof NEW,minionType:"pirate"|"murloc"="pirate"){
 for(let n=0;n<128;n++){
  const s=createGame((0x227000+Math.imul(n,0x9e3779b1))>>>0,undefined,F,v);
  if(s.activeTribes.includes(minionType)&&s.activeTribes.includes("pirate"))return s;
 }
 throw Error("no controlled eligible tribe fixture");
}
function pending(s:GameState,id:string,replaceTrinketId?:string){
 const d=getTrinketDefinition(id,s.contentVersion),p=s.players[0];
 s.pendingInteraction={kind:"trinketChoice",interactionId:"r227-"+id,playerId:p.id,sourceInstanceId:"r227-offer-"+id,trinketTier:d.tier,optionIds:[id],...(replaceTrinketId?{replaceTrinketId}:{})};
 return s;
}
function choose(s:GameState,id:string){assert.equal(s.pendingInteraction?.kind,"trinketChoice");return gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:id});}
function acquire(s:GameState,id:string,gold:number,replaceTrinketId?:string){s.players[0].gold=gold;return choose(pending(s,id,replaceTrinketId),id);}
function spell(id:string,instanceId:string):TavernSpellInstance{
 const d=getTavernSpellDefinition(id);return {kind:"tavernSpell",instanceId,definitionId:id,cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target};
}
function castCoin(s:GameState,tag:string){
 const card=spell(COIN,"r227-"+tag);s.players[0].hand.push(card);
 return gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:card.instanceId});
}
function stats(s:GameState){return [s.players[0].tavernSpellAttackBonus,s.players[0].tavernSpellHealthBonus];}
function addNative(s:GameState,id:string,count=1){
 const p=s.players[0];assert.ok((s.pool[id]??0)>=count);
 // Fixed controlled legal initial tribe/pool, actual Refresh/Buy/Play.
 p.shop=[];p.gold=30;p.tavernTier=6;
 for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool[id]=count;
 s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop.length,count);assert.ok(s.players[0].shop.every(x=>x.definitionId===id));
 for(let i=0;i<count;i++)s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});
 const held=s.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===id);assert.ok(held);s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:held.instanceId});
 assert.ok(s.players[0].board.some(c=>c.definitionId===id));s.players[0].hand=s.players[0].hand.filter(c=>c.kind!=="tripleReward");return s;
}
test("v196 versioned exact Heart of the Forest 3/5 vs old4/6, same card/tribes, actual affordability and payment",()=>{
 const o=getTrinketDefinition(ID,OLD),n=getTrinketDefinition(ID,NEW);assert.equal(o.cardId,HEART);assert.equal(n.cardId,HEART);assert.equal(o.cost,4);assert.equal(n.cost,3);
 assert.match(o.description,/6个/);assert.match(n.description,/5个/);assert.deepEqual({...n,cost:o.cost,description:o.description},o);
 for(const [v,cost] of [[OLD,4],[NEW,3]] as const){
  let s=game(v);s.players[0].gold=cost-1;pending(s,ID);const denied=choose(s,ID);assert.equal(denied,s);assert.deepEqual(stats(s),[0,0]);
  s.players[0].gold=cost;const before=s.players[0].goldSpentThisTurn;s=choose(s,ID);assert.equal(s.players[0].gold,0);assert.equal(s.players[0].goldSpentThisTurn-before,cost);
  assert.deepEqual(stats(s),[1,1]);assert.equal(s.players[0].trinketCounters[ID],0);assert.ok(restore(s));
 }
});
test("v196 real hand spell 5 and 10 improve; old6 and12; buy/invalid casts do not advance, actual next spell uses new bonus",()=>{
 for(const [v,t] of [[OLD,6],[NEW,5]] as const){
  let s=acquire(game(v),ID,4);assert.ok(restore(s));
  const invalid=spell(BANANA,"r227-invalid-target");s.players[0].hand.push(invalid);const rejected=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:invalid.instanceId,targetInstanceId:"absent"});
  assert.equal(rejected,s);assert.equal(s.players[0].trinketCounters[ID],0);s.players[0].hand=[];
  // Reserve a real eligible spell from the shared pool and make an actual purchase.
  const p=s.players[0];for(const old of [p.spellShop,...p.additionalSpellShop])if(old)s.spellPool[old.definitionId]=(s.spellPool[old.definitionId]??0)+1;
  p.additionalSpellShop=[];assert.ok(s.spellPool[COIN]>0);s.spellPool[COIN]--;const first=spell(COIN,"r227-actually-bought");
  p.spellShop=first;p.gold=1;s=gameReducer(s,{type:"BUY_TAVERN_SPELL",spellInstanceId:first.instanceId});assert.equal(s.players[0].trinketCounters[ID],0);
  assert.ok(s.players[0].hand.some(c=>c.instanceId===first.instanceId));
  for(let n=1;n<=t*2;n++){s=n===1?gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:first.instanceId}):castCoin(s,"paid-hand-"+n);assert.equal(s.players[0].trinketCounters[ID],n%t);assert.deepEqual(stats(s),[1+Math.floor(n/t),1+Math.floor(n/t)]);
    assert.match(getTrinketProgressText(s.players[0],ID,v)??"",new RegExp("再从手牌施放"+(t-n%t)+"个"));}
  // On a real Tavern target, the next +2/+2 Banana is now +5/+5.
  const target=s.players[0].shop[0];assert.ok(target);const before=[target.attack,target.health];const card=spell(BANANA,"r227-real-buff");s.players[0].hand.push(card);
  s=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:card.instanceId,targetInstanceId:target.instanceId});const after=s.players[0].shop.find(x=>x.instanceId===target.instanceId)!;
  assert.deepEqual([after.attack-before[0],after.health-before[1]],[5,5]);assert.equal(s.players[0].trinketCounters[ID],1);
  const restored=restore(s);assert.ok(restored);assert.deepEqual(stats(restored),stats(s));assert.equal(restored.players[0].trinketCounters[ID],1);
  if(v===NEW){const bad=structuredClone(s);bad.players[0].trinketCounters[ID]=5;assert.equal(restore(bad),null);}
 }
});
test("v196 true purchase and physical Souvenir Stand copy each initial aura once; independent 5/10 counters and old frozen",()=>{
 for(const [v,t,initial] of [[OLD,6,1],[NEW,5,2]] as const){
  let s=acquire(game(v),SOUVENIR,4);assert.equal(s.players[0].trinketIds[0],SOUVENIR);
  s=acquire(s,ID,v===NEW?3:4);const copy=s.players[0].trinketIds.find(id=>getTrinketAliasKind(id)==="souvenirCopy");assert.ok(copy);
  assert.equal(getTrinketDefinition(copy,v).cardId,HEART);assert.deepEqual(stats(s),[initial,initial]);assert.deepEqual(s.players[0].trinketCounters,{[ID]:0,[copy]:0});
  s=restore(s)!;assert.ok(s);assert.deepEqual(stats(s),[initial,initial]);
  for(let n=1;n<=t*2;n++){s=castCoin(s,"copy-"+n);assert.equal(s.players[0].trinketCounters[ID],n%t);assert.equal(s.players[0].trinketCounters[copy],n%t);assert.deepEqual(stats(s),[initial+2*Math.floor(n/t),initial+2*Math.floor(n/t)]);}
  const saved=restore(s);assert.ok(saved);assert.deepEqual(stats(saved),stats(s));
  const independent=structuredClone(saved);independent.players[0].trinketCounters[copy]=t-1;
  const next=castCoin(independent,"independent");assert.equal(next.players[0].trinketCounters[copy],0);assert.equal(next.players[0].trinketCounters[ID],1);assert.deepEqual(stats(next),[initial+5,initial+5]);
 }
});
test("v196 Trip Vouchers real paid replacement alias uses correct cost, old four, independent persistent effect",()=>{
 for(const [v,t,cost] of [[OLD,6,4],[NEW,5,3]] as const){
  let s=acquire(game(v),VOUCHERS,10);assert.ok(s.players[0].trinketIds.includes(VOUCHERS));s.players[0].trinketCounters[VOUCHERS]=2;
  s.players[0].gold=cost-1;pending(s,ID,VOUCHERS);assert.equal(choose(s,ID),s);s.players[0].gold=cost;
  s=choose(s,ID);const copy=s.players[0].trinketIds.find(id=>getTrinketAliasKind(id)==="tripVoucherReplacement");assert.ok(copy);assert.ok(!s.players[0].trinketIds.includes(VOUCHERS));
  assert.equal(s.players[0].gold,0);assert.deepEqual(stats(s),[1,1]);assert.equal(s.players[0].trinketCounters[copy],0);assert.ok(restore(s));
  for(let n=0;n<t;n++)s=castCoin(s,"voucher-"+n);assert.deepEqual(stats(s),[2,2]);assert.equal(s.players[0].trinketCounters[copy],0);
 }
});
test("v196 actual Orb of the Unknown free Greater grant via native RNG, distinct from paid and no extra aura",()=>{
 for(const v of [OLD,NEW] as const){
  let s=game(v);const pirate=Object.keys(s.pool).find(id=>s.pool[id]>0&&(getMinionDefinition(id).tribes??[getMinionDefinition(id).tribe]).includes("pirate"));assert.ok(pirate);s=addNative(s,pirate);
  let found:GameState|undefined;
  for(let n=1;n<=512;n++){const c=structuredClone(s);c.rngState=Math.imul(n,0x9e3779b1)>>>0;const next=acquire(c,ORB,0);if(next.players[0].trinketIds.includes(ID)){found=next;break;}}
  assert.ok(found,"deterministic native random Heart grant");assert.equal(found.players[0].gold,4);assert.deepEqual(stats(found),[1,1]);assert.equal(found.players[0].trinketCounters[ID],0);assert.ok(restore(found));
 }
});
test("v196 real ordinary and Golden Bloodfin automatic copies buff using actual aura but never tick held-spell progress",()=>{
 for(const [v,t] of [[OLD,6],[NEW,5]] as const)for(const count of [1,3]){
  let s=addNative(game(v,"murloc"),BLOODFIN,count);s=acquire(s,ID,10);
  for(let n=1;n<t;n++)s=castCoin(s,"bloodfin-pre-"+n);
  const p=s.players[0],scholar=p.board.find(c=>c.definitionId===BLOODFIN)!;assert.equal(scholar.golden,count===3);
  const card=spell(BANANA,"r227-bloodfin-original");p.hand=[card];const before=[scholar.attack,scholar.health],casts=p.tavernSpellsCastThisTurn;
  s=gameReducer(s,{type:"END_TURN"});
  const after=s.players[0],body=after.board.find(c=>c.instanceId===scholar.instanceId)!;const repeats=count===3?2:1;
  assert.equal(after.tavernSpellsCastThisTurn-casts,repeats);assert.deepEqual([body.attack-before[0],body.health-before[1]],[3*repeats,3*repeats]);
  assert.equal(after.trinketCounters[ID],t-1);assert.deepEqual(stats(s),[1,1]);assert.ok(after.hand.some(c=>c.instanceId===card.instanceId));assert.ok(restore(s));
  s=gameReducer(s,{type:"CONTINUE"});assert.equal(s.phase,"recruit");assert.equal(s.players[0].trinketCounters[ID],t-1);
  const saved=restore(s);assert.ok(saved);const bodyNext=saved.players[0].board.find(c=>c.instanceId===scholar.instanceId)!;assert.ok(bodyNext);
  s=gameReducer(saved,{type:"CAST_TAVERN_SPELL",cardInstanceId:card.instanceId,targetInstanceId:bodyNext.instanceId});
  assert.equal(s.players[0].trinketCounters[ID],0);assert.deepEqual(stats(s),[2,2]);assert.ok(!s.players[0].hand.some(c=>c.instanceId===card.instanceId));
 }
});
test("v196 all seven actual AI seats consume held legal spell and improve own isolated Heart at threshold, observer native parity",()=>{
 for(let seat=1;seat<=7;seat++){
  const s=acquire(game(NEW),ID,3),human=s.players[0],ai=s.players[seat];ai.trinketIds=[ID];ai.trinketCounters={[ID]:4};ai.tavernSpellAttackBonus=human.tavernSpellAttackBonus;ai.tavernSpellHealthBonus=human.tavernSpellHealthBonus;
  const held=spell(COIN,"r227-ai-"+seat);ai.hand=[held];ai.gold=0;ai.freeRefreshes=0;ai.shop=[];ai.spellShop=null;ai.additionalSpellShop=[];
  human.trinketIds=[];human.trinketCounters={};human.tavernSpellAttackBonus=0;human.tavernSpellHealthBonus=0;
  for(const p of s.players){p.isHuman=false;p.heroPowerId=null;p.heroPowerCounters={};if(p!==ai){p.gold=0;p.freeRefreshes=0;}}
  s.round=10;const rows:HeartForestReceipt[]=[];
  const n=advanceHeadlessGameWithHeartForestDiagnostics(s,row=>rows.push(row));assert.deepEqual(n,advanceHeadlessGame(s));
  const cast=rows.find(r=>r.kind==="cast"&&r.seat===ai.id&&r.spellDefinitionId===COIN);assert.ok(cast?.kind==="cast"&&cast.fromHand);assert.equal(cast.progressBefore,4);assert.equal(cast.progressAfter,0);assert.equal(cast.attackAfter-cast.attackBefore,1);assert.equal(cast.healthAfter-cast.healthBefore,1);assert.ok(!n.players[seat].hand.some(c=>c.instanceId===held.instanceId));
  const score=getTrinketAiScore(s,ai,getTrinketDefinition(ID));assert.equal(score,getTrinketAiScore(s,ai,getTrinketDefinition(ID,NEW)));
 }
 assert.ok(ACTIVE_TRINKET_DEFINITIONS.some(d=>d.cardId===HEART));
});
