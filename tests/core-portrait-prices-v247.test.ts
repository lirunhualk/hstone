import assert from "node:assert/strict";
import test from "node:test";
import {ACTIVE_TRINKET_DEFINITIONS,createGame,gameReducer,getTrinketDefinition,gameTransitionWithRepeatTriggerDiagnostics,type RepeatTriggerReceipt,type GameState} from "../lib/game/engine.ts";
import {getMinionDefinition,minionDefinitionsForSeason} from "../lib/game/content.ts";
import {FROSTLAMP_SEASON_ID as F,FROSTLAMP_V1_SEASON_ID as F1} from "../lib/game/frostlamp-season.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {S15_V246_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v246.ts";
import {S15_V247_ROSTER_VERSION as N,S15_V247_RIVENDARE_ID as R,S15_V247_BRONZEBEARD_ID as B,isCorePortraitPrice} from "../lib/game/s15-rotation-v247.ts";
import {offerCandidate,restore} from "../scripts/beetle-retirement-fixtures.ts";
import {buy} from "../scripts/lesser-coil-retirement-fixtures.ts";
import {createTrinketAliasDefinitionId} from "../lib/game/lobby-systems.ts";
const RIV="greater-trinket-bg30-magicitem-310",BRANN="greater-trinket-bg30-magicitem-418",cases=[[RIV,9,R],[BRANN,28,B]] as const;
function choose(s:GameState,id:string){const q=s.pendingInteraction;assert.ok(q?.kind==="trinketChoice"&&q.optionIds.includes(id));const action={type:"RESOLVE_INTERACTION",interactionId:q.interactionId,optionInstanceId:id} as const,rows:RepeatTriggerReceipt[]=[];const r=gameTransitionWithRepeatTriggerDiagnostics(s,action,x=>rows.push(x));assert.deepEqual(r.state,gameReducer(s,action));return {s:r.state,rows};}
function returned(s:GameState){const p=s.players[0];for(const m of p.shop)s.pool[m.definitionId]=(s.pool[m.definitionId]??0)+m.poolCopies;for(const m of [p.spellShop,...p.additionalSpellShop])if(m)s.spellPool[m.definitionId]=(s.spellPool[m.definitionId]??0)+1;p.shop=[];p.spellShop=null;p.additionalSpellShop=[];}
test("v247 changes only two Greater prices; all historical and registry/physical stock identity unchanged",()=>{
 for(const d of ACTIVE_TRINKET_DEFINITIONS){const o=getTrinketDefinition(d.id,O),n=getTrinketDefinition(d.id,N);assert.deepEqual(n,isCorePortraitPrice(d.cardId)?{...o,cost:3}:o);assert.equal(isV170TrinketAvailable(N,d.cardId),isV170TrinketAvailable(O,d.cardId));}
 for(const [id,,c] of cases){assert.equal(getTrinketDefinition(id,O).cost,2);assert.equal(getTrinketDefinition(id,N).cost,3);assert.ok(isV170TrinketAvailable(N,c));for(const kind of ["tripVoucherReplacement","souvenirCopy"] as const){const a=createTrinketAliasDefinitionId(kind,id);assert.equal(getTrinketDefinition(a,N).cost,3);assert.equal(getTrinketDefinition(a,O).cost,2);}}
 for(const season of [undefined,F,F1]){const a=createGame(10,undefined,season,O),b=createGame(10,undefined,season,N);assert.deepEqual(a.pool,b.pool);assert.deepEqual(a.spellPool,b.spellPool);assert.deepEqual(minionDefinitionsForSeason(season,O),minionDefinitionsForSeason(season,N));restore(a);restore(b);}
});
test("actual native Greater offers and old/new paid source, exact generated/shared cards, insufficient rejection",()=>{
 for(const [id,slot,c] of cases)for(const v of [O,N] as const){const s=restore(offerCandidate(v,"greater",slot)),cost=v===N?3:2,q=s.pendingInteraction;assert.ok(q?.kind==="trinketChoice"&&q.optionIds.includes(id));const a=choose(s,id),p=a.s.players[0],rec=a.rows.find(r=>r.kind==="acquire"&&r.cardId===c);assert.ok(rec&&rec.kind==="acquire");assert.equal(rec.source,"paid");assert.equal(rec.cost,cost);assert.equal(rec.goldBefore-rec.goldAfter,cost);assert.equal(rec.goldSpentDelta,cost);assert.equal(p.gold,s.players[0].gold-cost);assert.equal(p.goldSpentThisTurn,s.players[0].goldSpentThisTurn+cost);
 const main=p.hand.find(m=>m.kind==="minion"&&m.definitionId===(c===R?"titus-rivendare":"BG_LOE_077"));assert.ok(main?.kind==="minion"&&main.poolCopies===0);const expected={...s.pool};
 if(c===B){assert.deepEqual(main.tribes,["murloc","dragon"]);const extra=p.hand.find(m=>m.kind==="minion"&&m.instanceId!==main.instanceId);assert.ok(extra?.kind==="minion"&&extra.poolCopies===1);const def=getMinionDefinition(extra.definitionId);assert.ok(def.battlecry||def.interactiveBattlecry||def.printedMechanics?.includes("BATTLECRY"));expected[extra.definitionId]--;}
 assert.deepEqual(a.s.pool,expected);assert.deepEqual(a.s.spellPool,s.spellPool);restore(a.s);
 const bad=restore(offerCandidate(v,"greater",slot));bad.players[0].gold=cost-1;const denied=choose(bad,id);assert.deepEqual(denied.s,bad);assert.equal(denied.rows.length,0);
 }
});
test("actual old/new hand capacity limits generated and shared grants without extra physical stock",()=>{
 for(const [id,slot,c] of cases)for(const v of [O,N] as const)for(const capacity of [8,9,10]){const s=restore(offerCandidate(v,"greater",slot));for(let i=0;i<capacity;i++)s.players[0].hand.push({kind:"bloodGem",instanceId:"r297-gem-"+i,definitionId:"blood-gem",cardId:"BG20_GEM",name:"鲜血宝石",description:"使一个友方随从获得+1/+1。",spellFamily:"bloodGem"});
 const a=choose(s,id).s,p=a.players[0],minions=p.hand.filter(m=>m.kind==="minion"),max=c===R?1:2;assert.equal(minions.length,Math.min(10-capacity,max));assert.equal(p.hand.length,capacity+minions.length);const expected={...s.pool};for(const m of minions)if(m.poolCopies>0)expected[m.definitionId]-=m.poolCopies;assert.deepEqual(a.pool,expected);restore(a);}
});
test("genuinely acquired Titus doubles its current Health at combat start only in both versions",()=>{
 for(const v of [O,N] as const){let s=restore(choose(restore(offerCandidate(v,"greater",9)),RIV).s);const h=s.players[0].hand.find(m=>m.definitionId==="titus-rivendare")!;s=restore(gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:h.instanceId}));const body=s.players[0].board.find(m=>m.instanceId===h.instanceId)!;const hp=body.health;const battle=restore(gameReducer(s,{type:"END_TURN"}));assert.equal(battle.phase,"combat");const rows=battle.lastBattle!.events.filter(e=>e.type==="buff"&&e.actorInstanceId===RIV&&e.targetInstanceId===body.instanceId);assert.equal(rows.length,1);assert.equal(rows[0].minion?.health,hp*2);assert.equal(battle.players[0].board.find(m=>m.instanceId===body.instanceId)?.health,hp);restore(battle);}
});
test("genuine acquired Brann retains dual tribe and real low-tier Battlecry gives four shields, no duplicate pool",()=>{
 for(const v of [O,N] as const){let s=restore(choose(restore(offerCandidate(v,"greater",28)),BRANN).s);const h=s.players[0].hand.find(m=>m.definitionId==="BG_LOE_077")!;s=restore(gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:h.instanceId}));assert.deepEqual(s.players[0].board.find(m=>m.instanceId===h.instanceId)?.tribes,["murloc","dragon"]);s=restore(gameReducer(s,{type:"SELL_MINION",boardIndex:0}));s.players[0].gold=50;returned(s);s=restore(buy(s,"BG27_002",false));const b=s.players[0].hand.find(m=>m.definitionId==="BG27_002")!;const before=s.players[0].hand.filter(m=>m.definitionId==="generated-slimy-shield").length;s=restore(gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:b.instanceId}));assert.equal(s.players[0].hand.filter(m=>m.definitionId==="generated-slimy-shield").length-before,4);assert.deepEqual(s.players[0].board.find(m=>m.instanceId===h.instanceId)?.tribes,["murloc","dragon"]);restore(s);}
});
test("genuine Unknown Greater free grants remain free, actual Trip alias pays versioned price",()=>{
 for(const [id,slot,c] of cases)for(const v of [O,N] as const){const free=restore(offerCandidate(v,"unknownGreater",c===R?9:18));assert.ok(free.players[0].trinketIds.includes(id));assert.equal(free.players[0].gold,24);assert.equal(free.players[0].goldSpentThisTurn,0);assert.ok(free.players[0].hand.some(m=>m.definitionId===(c===R?"titus-rivendare":"BG_LOE_077")));
 const prior=restore(offerCandidate(v,"trip",slot)),r=choose(prior,id),cost=v===N?3:2,alias=createTrinketAliasDefinitionId("tripVoucherReplacement",id);assert.ok(r.s.players[0].trinketIds.includes(alias));assert.equal(r.s.players[0].gold,prior.players[0].gold-cost);const rec=r.rows.find(x=>x.kind==="acquire"&&x.cardId===c);assert.ok(rec?.kind==="acquire");assert.equal(rec.source,"tripPaid");assert.equal(rec.cost,cost);assert.equal(rec.goldSpentDelta,cost);restore(r.s);}
});
