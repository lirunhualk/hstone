import test from "node:test";
import assert from "node:assert/strict";
import {gameReducer,getMinionPurchaseQuote,getTavernSpellPurchaseQuote,createGame} from "../lib/game/engine.ts";
import {ACTIVE_TRINKET_DEFINITIONS,getTrinketDefinition} from "../lib/game/lobby-systems.ts";
import {S15_V250_ROSTER_VERSION as O,S15_V251_ROSTER_VERSION as N} from "../lib/game/content.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {eyeFixture,E,restore,resolve,buy,returnShop} from "../scripts/eye-price-fixtures.ts";
const H="lesser-trinket-bg30-magicitem-713",versions=[O,N] as const,cost=(v:string)=>v===N?6:5;
test("v251 single canonical price, every other trinket including Heart and physical inventory unchanged",()=>{
 for(const d of ACTIVE_TRINKET_DEFINITIONS){const old=getTrinketDefinition(d.id,O),now=getTrinketDefinition(d.id,N);assert.deepEqual(now,d.id===E?{...old,cost:6}:old,d.id);}
 assert.equal(getTrinketDefinition(E,O).cost,5);assert.equal(getTrinketDefinition(H,N).cost,1);
 const a=createGame(9,1000,F,O),b=createGame(9,1000,F,N);assert.deepEqual(a.pool,b.pool);assert.deepEqual(a.spellPool,b.spellPool);
});
test("actual native normal offer and paid price, insufficient gold rejects without loss, exact save",()=>{
 for(const v of versions){const s=eyeFixture(v),p=s.players[0],q=s.pendingInteraction;assert.ok(q?.kind==="trinketChoice"&&q.optionIds.includes(E));const blocked=structuredClone(s);blocked.players[0].gold=cost(v)-1;const rejected=resolve(blocked,E);assert.deepEqual(rejected.players[0].trinketIds,blocked.players[0].trinketIds);assert.equal(rejected.players[0].gold,blocked.players[0].gold);assert.deepEqual(rejected.pendingInteraction,blocked.pendingInteraction);const next=restore(resolve(s,E));assert.equal(next.players[0].gold,p.gold-cost(v));assert.equal(next.players[0].goldSpentThisTurn,p.goldSpentThisTurn+cost(v));assert.equal(next.players[0].trinketCounters[E],0);}
});
function acquired(v:typeof N|typeof O,copy=false){return restore(resolve(eyeFixture(v,2,copy),E));}
function three(v:typeof N|typeof O,copy=false){let s=acquired(v,copy);for(let i=1;i<=3;i++){const p=s.players[0],q=getMinionPurchaseQuote(s,p.id,0);assert.ok(q?.affordable&&q.currency==="gold");s=restore(gameReducer(s,{type:"BUY_MINION",shopIndex:0}));assert.equal(s.players[0].gold,p.gold-q.cost);assert.equal(s.players[0].trinketCounters[E],i);}return s;}
test("native fourth spell health price, low health refusal, whole reload and next normal purchase",()=>{
 for(const v of versions){let s=three(v);const p=s.players[0],spell=p.spellShop;assert.ok(spell);const q=getTavernSpellPurchaseQuote(s,p.id);assert.ok(q?.affordable&&q.currency==="health"&&q.cost>0);const poor=structuredClone(s);poor.players[0].health=q.cost;const fail=gameReducer(poor,{type:"BUY_TAVERN_SPELL",spellInstanceId:spell.instanceId});assert.equal(fail.players[0].health,q.cost);assert.equal(fail.players[0].gold,p.gold);assert.equal(fail.players[0].trinketCounters[E],3);assert.equal(fail.players[0].spellShop?.instanceId,spell.instanceId);s=restore(gameReducer(s,{type:"BUY_TAVERN_SPELL",spellInstanceId:spell.instanceId}));assert.equal(s.players[0].gold,p.gold);assert.equal(s.players[0].health,p.health-q.cost);assert.equal(s.players[0].trinketCounters[E],0);assert.ok(s.players[0].hand.some(c=>c.instanceId===spell.instanceId));assert.equal(getMinionPurchaseQuote(s,p.id,0)?.currency,"gold");}
});
test("native fourth minion health price, full hand denies, next legal minion pays only health",()=>{
 for(const v of versions){let s=three(v);const p=s.players[0],q=getMinionPurchaseQuote(s,p.id,0);assert.ok(q?.affordable&&q.currency==="health");const target=p.shop[0].instanceId;const poor=structuredClone(s);poor.players[0].health=q.cost;const fail=gameReducer(poor,{type:"BUY_MINION",shopIndex:0});assert.equal(fail.players[0].health,q.cost);assert.equal(fail.players[0].trinketCounters[E],3);assert.equal(fail.players[0].shop[0].instanceId,target);
 const fullStart=structuredClone(s);fullStart.players[0].gold=80;fullStart.players[0].health=100;let full=fullStart;
 const ids=["BG25_013","BG25_001","BG28_300","BG25_011","BG25_022","s15-BG37_041","s15-BG37_042","s15-BG37_870"];
 for(let i=0;i<ids.length;i++){if(i===7){const h=full.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId==="BG25_013");assert.ok(h);full=restore(gameReducer(full,{type:"PLAY_HAND_CARD",cardInstanceId:h.instanceId}));}returnShop(full,full.players[0]);full=restore(buy(full,ids[i],false));}
 const fp=full.players[0];assert.equal(fp.hand.length,10);assert.equal(fp.trinketCounters[E],3);full=restore(gameReducer(full,{type:"REFRESH_SHOP"}));const f=full.players[0];const fullTarget=f.shop[0].instanceId;const rejected=gameReducer(full,{type:"BUY_MINION",shopIndex:0});assert.equal(rejected.players[0].trinketCounters[E],3);assert.equal(rejected.players[0].health,f.health);assert.equal(rejected.players[0].shop[0].instanceId,fullTarget);assert.equal(rejected.players[0].hand.length,10);
 s=restore(gameReducer(s,{type:"BUY_MINION",shopIndex:0}));assert.equal(s.players[0].gold,p.gold);assert.equal(s.players[0].health,p.health-q.cost);assert.equal(s.players[0].trinketCounters[E],0);assert.ok(s.players[0].hand.some(c=>c.instanceId===target));}
});
test("actual Souvenir transforms to independent Eye duplicate; one fourth purchase pays health once",()=>{
 for(const v of versions){let s=three(v,true);const p=s.players[0],ids=p.trinketIds;assert.equal(ids.length,2);assert.ok(ids.includes(E));assert.equal(ids.filter(x=>getTrinketDefinition(x,v).cardId===getTrinketDefinition(E,v).cardId).length,2);assert.deepEqual(ids.map(x=>p.trinketCounters[x]),[3,3]);const q=getMinionPurchaseQuote(s,p.id,0);assert.ok(q?.affordable&&q.currency==="health");s=restore(gameReducer(s,{type:"BUY_MINION",shopIndex:0}));assert.deepEqual(ids.map(x=>s.players[0].trinketCounters[x]),[0,0]);assert.equal(s.players[0].health,p.health-q.cost);assert.equal(s.players[0].gold,p.gold);}
});

test("actual across-turn Eye purchase progress persists through combat and full save",()=>{for(const v of versions){let s=three(v);assert.equal(s.players[0].trinketCounters[E],3);s=restore(gameReducer(s,{type:"END_TURN"}));assert.equal(s.players[0].trinketCounters[E],3);s=restore(gameReducer(s,{type:"CONTINUE"}));assert.equal(s.players[0].trinketCounters[E],3);const q=getMinionPurchaseQuote(s,s.players[0].id,0);assert.ok(q?.currency==="health"&&q.affordable);}});
