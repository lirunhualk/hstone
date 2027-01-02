import assert from "node:assert/strict";
import test from "node:test";
import {ACTIVE_TRINKET_DEFINITIONS,createGame,gameReducer,getTrinketDefinition,gameTransitionWithRepeatTriggerDiagnostics,type RepeatTriggerReceipt,type GameState} from "../lib/game/engine.ts";
import {minionDefinitionsForSeason} from "../lib/game/content.ts";
import {FROSTLAMP_SEASON_ID as F,FROSTLAMP_V1_SEASON_ID as F1} from "../lib/game/frostlamp-season.ts";
import {S15_V248_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v248.ts";
import {S15_V249_ROSTER_VERSION as N,isBaitAnkletPrice} from "../lib/game/s15-rotation-v249.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {createTrinketAliasDefinitionId} from "../lib/game/lobby-systems.ts";
import {offerCandidate,restore,resolve,B,A,H,returnShop} from "../scripts/bait-anklet-price-fixtures.ts";
const cases=[["bait",B,4,1,0],["anklet",A,2,5,3]] as const;
const action=(s:GameState,id:string)=>{const q=s.pendingInteraction;assert.ok(q?.kind==="trinketChoice");return {type:"RESOLVE_INTERACTION" as const,interactionId:q.interactionId,optionInstanceId:id};};
const owned=(s:GameState,id:string)=>s.players[0].trinketIds.includes(id);
function physical(s:GameState){const x={...s.pool};for(const p of s.players)for(const m of p.shop)x[m.definitionId]=(x[m.definitionId]??0)+m.poolCopies;return x;}
test("v249 exact two prices; all other definitions, old print, eligibility and physical roster unchanged",()=>{
 for(const d of ACTIVE_TRINKET_DEFINITIONS){const old=getTrinketDefinition(d.id,O),next=getTrinketDefinition(d.id,N);assert.equal(isV170TrinketAvailable(O,d.cardId),isV170TrinketAvailable(N,d.cardId));assert.deepEqual(next,isBaitAnkletPrice(d.cardId)?{...old,cost:d.id===B?0:3}:old);}
 for(const [,id,,old,next] of cases){assert.equal(getTrinketDefinition(id,O).cost,old);assert.equal(getTrinketDefinition(id,N).cost,next);}
 for(const season of [undefined,F1,F]){const a=createGame(1013904242,undefined,season,O),b=createGame(1013904242,undefined,season,N);assert.deepEqual(a.pool,b.pool);assert.deepEqual(a.spellPool,b.spellPool);assert.deepEqual(minionDefinitionsForSeason(season,O),minionDefinitionsForSeason(season,N));restore(a);restore(b);}
});
test("actual normal offer, paid-zero vs spells or free metadata, exact insufficient funds and save",()=>{
 for(const [kind,id,slot,old,now] of cases){for(const v of [N,O] as const){const s=offerCandidate(v,kind,slot),p=s.players[0],cost=v===O?old:now;assert.ok(s.pendingInteraction?.kind==="trinketChoice"&&s.pendingInteraction.optionIds.includes(id));const observed:RepeatTriggerReceipt[]=[];const trans=gameTransitionWithRepeatTriggerDiagnostics(s,action(s,id),x=>observed.push(x));assert.ok(trans.accepted);const n=restore(trans.state);assert.ok(owned(n,id));assert.equal(n.players[0].gold,p.gold-cost);assert.equal(n.players[0].goldSpentThisTurn,p.goldSpentThisTurn+cost);assert.equal(observed.length,1);const r=observed[0];assert.equal(r.kind,"acquire");if(r.kind==="acquire"){assert.equal(r.source,"paid");assert.equal(r.cost,cost);assert.equal(r.goldBefore-r.goldAfter,cost);assert.equal(r.goldSpentDelta,cost);}
 const exact=structuredClone(s);exact.players[0].gold=cost;const z=restore(resolve(exact,id));assert.equal(z.players[0].gold,0);assert.ok(owned(z,id));if(cost>0){const bad=structuredClone(s);bad.players[0].gold=cost-1;assert.deepEqual(resolve(bad,id),bad);}}
 }assert.equal(getTrinketDefinition(createTrinketAliasDefinitionId("mysteryCubeReplacement",B),N).cost,0);assert.equal(getTrinketDefinition(createTrinketAliasDefinitionId("mysteryCubeReplacement",B),O).cost,1);for(const alias of ["tripVoucherReplacement","souvenirCopy"] as const){assert.equal(getTrinketDefinition(createTrinketAliasDefinitionId(alias,A),N).cost,3);assert.equal(getTrinketDefinition(createTrinketAliasDefinitionId(alias,A),O).cost,5);}
});
test("Bait actual repeated paid refresh adds two legal tribe matching physical minions, no pool duplication; empty board cannot add",()=>{
 for(const v of [O,N] as const){let s=restore(resolve(offerCandidate(v,"bait",4),B));for(let i=0;i<2;i++){const before=physical(s),gold=s.players[0].gold;s=restore(gameReducer(s,{type:"REFRESH_SHOP"}));assert.equal(s.players[0].gold,gold-1);assert.equal(s.players[0].shop.length,8);assert.ok(s.players[0].shop.slice(-2).every(m=>m.tribes.includes("beast")&&m.poolCopies===1));assert.deepEqual(physical(s),before);}
 const p=s.players[0];for(const m of p.board)s.pool[m.definitionId]=(s.pool[m.definitionId]??0)+m.poolCopies;p.board=[];returnShop(s,p);const before=physical(s);s=restore(gameReducer(s,{type:"REFRESH_SHOP"}));assert.equal(s.players[0].shop.length,6);assert.deepEqual(physical(s),before);}
});
test("Anklet actual recruit summon +1, combat opening fixed +2/+2, three death summons advance persistent counter without applying new strength midfight",()=>{
 for(const v of [O,N] as const){let s=restore(resolve(offerCandidate(v,"anklet",2),A));const p=s.players[0],held=p.hand.find(x=>x.definitionId===H)!;assert.ok(held);assert.equal(p.trinketCounters[A],0);s=restore(gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:held.instanceId}));assert.equal(s.players[0].trinketCounters[A],1);const before=s.players[0].board.map(m=>[m.instanceId,m.attack,m.health]);const battle=restore(gameReducer(s,{type:"END_TURN"}));assert.equal(battle.phase,"combat");const events=battle.lastBattle!.events.filter(e=>e.actorInstanceId===A),start=events.filter(e=>e.type==="startOfCombat");assert.equal(start.length,1);assert.equal(start[0].attackDelta,2);assert.equal(start[0].healthDelta,2);assert.deepEqual(events.filter(e=>e.type==="trigger").map(e=>e.amount),[3,4,5]);assert.equal(battle.players[0].trinketCounters[A],4);assert.deepEqual(battle.players[0].board.map(m=>[m.instanceId,m.attack,m.health]),before);const next=restore(gameReducer(battle,{type:"CONTINUE"}));assert.equal(next.players[0].trinketCounters[A],4);}
});
