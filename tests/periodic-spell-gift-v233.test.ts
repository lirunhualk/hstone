import assert from "node:assert/strict";
import test from "node:test";
import {ACTIVE_TRINKET_DEFINITIONS,createGame,gameReducer,getTrinketDefinition,gameTransitionWithPeriodicSpellGiftDiagnostics,type PeriodicSpellGiftReceipt,type GameState,type GameAction} from "../lib/game/engine.ts";
import {minionDefinitionsForSeason,type PlayableRosterVersion} from "../lib/game/content.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {FROSTLAMP_SEASON_ID as F,FROSTLAMP_V1_SEASON_ID as F1} from "../lib/game/frostlamp-season.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V232_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v232.ts";
import {S15_V233_ROSTER_VERSION as N,S15_CONCH_PORTRAIT_ID as A,S15_BUTCHER_SICKLE_ID as P,periodicSpellGiftPrice} from "../lib/game/s15-rotation-v233.ts";
const def=(id:string)=>{const d=ACTIVE_TRINKET_DEFINITIONS.find(t=>t.cardId===id);assert.ok(d);return d;};
const restore=(s:GameState)=>{const n=normalizePersistedGameState(JSON.parse(JSON.stringify(s)));assert.ok(n);return n as GameState;};
function fixture(v:PlayableRosterVersion){
 const s=createGame(10,undefined,F,v);assert.ok(s.activeTribes.includes("undead")&&s.activeTribes.includes("murloc"));
 s.round=9;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
 for(const p of s.players){p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.board=[];p.hand=[];p.ghostHand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.freeRefreshes=0;p.gold=50;p.goldSpentThisTurn=0;p.tavernTier=5;}
 return s;
}
function offer(s:GameState,cardId:string,gold:number,seat=0){const t=def(cardId),p=s.players[seat];s.humanPlayerId=p.id;for(const x of s.players)x.isHuman=x.id===p.id;p.gold=gold;p.goldSpentThisTurn=0;s.pendingInteraction={kind:"trinketChoice",interactionId:"r274-"+cardId,playerId:p.id,sourceInstanceId:"r274-choice",trinketTier:t.tier,optionIds:[t.id]};return {type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:t.id} as const;}
function observed(s:GameState,a:GameAction){const rows:PeriodicSpellGiftReceipt[]=[],r=gameTransitionWithPeriodicSpellGiftDiagnostics(s,a,x=>rows.push(x));assert.deepEqual(r.state,gameReducer(s,a));return {s:r.state,rows,accepted:r.accepted};}
function phaseFixture(v:PlayableRosterVersion){let s=fixture(v);const inventory={...s.pool};const id="BG25_013";assert.ok(inventory[id]>0);for(const k in s.pool)s.pool[k]=0;s.pool[id]=1;
 s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop.length,1);inventory[id]--;s.pool=inventory;
 s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:s.players[0].hand[0].instanceId});const m=s.players[0].board[0];assert.ok(m);s.players[0].hand=[];m.attack=50;m.health=50;
 for(const [i,p] of s.players.entries()){p.alive=i<2;p.health=i<2?100:0;p.eliminatedRound=undefined;}
 s.players[1].board=[{...structuredClone(m),instanceId:"r274-wall",attack:1,health:1,poolCopies:0}];return s;
}

const spellId=(id:string)=>id===A?"tavern-spell-clone-horn":"s15-BG28_604";
const reward=(s:GameState,id:string,seat=0)=>s.players[seat].hand.filter(c=>c.kind==="tavernSpell"&&c.definitionId===spellId(id));
test("v233 prices only, current active registry and immutable historical inventory",()=>{
 for(const season of [undefined,F1,F]){const old=createGame(123,undefined,season,O),now=createGame(123,undefined,season,N);assert.deepEqual(old.pool,now.pool);assert.deepEqual(old.spellPool,now.spellPool);assert.deepEqual(minionDefinitionsForSeason(season,O),minionDefinitionsForSeason(season,N));restore(old);restore(now);}
 for(const d of ACTIVE_TRINKET_DEFINITIONS){const n=getTrinketDefinition(d.id,N),o=getTrinketDefinition(d.id,O);assert.deepEqual(n,d.cardId===A||d.cardId===P?{...o,cost:periodicSpellGiftPrice(d.cardId,N)}:o);}
 for(const id of [A,P])assert.ok(isV170TrinketAvailable(N,id));assert.equal(def(A).tier,"lesser");assert.equal(def(P).tier,"greater");
});
test("all eight controlled native seats, exact current payment and named roster-mapped nonshared spell",()=>{
 for(const v of [N,O] as const)for(const id of [A,P]){
 const cost=periodicSpellGiftPrice(id,v);
 for(let seat=0;seat<8;seat++){const s=fixture(v);s.round=id===A?6:9;const a=offer(s,id,cost,seat),pool={...s.pool},spells={...s.spellPool},r=observed(s,a),p=r.s.players[seat];assert.ok(p.trinketIds.includes(def(id).id));assert.equal(p.gold,0);assert.equal(p.goldSpentThisTurn,cost);const receipt=r.rows.find(x=>x.kind==="acquire");assert.ok(receipt?.kind==="acquire");assert.equal(receipt.source,"paid");assert.equal(receipt.cost,cost);assert.equal(receipt.goldBefore-receipt.goldAfter,cost);assert.equal(receipt.goldSpentDelta,cost);assert.deepEqual(r.s.spellPool,spells);assert.deepEqual(r.s.pool,pool);assert.equal(reward(r.s,id,seat).length,1);const gift=r.rows.find(x=>x.kind==="gift");assert.ok(gift?.kind==="gift"&&gift.card);assert.equal(gift.origin,"acquire");assert.equal(gift.card.definitionId,spellId(id));assert.equal(gift.card.poolBefore,gift.card.poolAfter);if(id===P){assert.equal(gift.card.cost,3);assert.equal(gift.card.poolBefore,null);}restore(r.s);}
 const s=fixture(v),r=observed(s,offer(s,id,cost-1));assert.ok(!r.s.players[0].trinketIds.includes(def(id).id));assert.equal(r.s.players[0].gold,cost-1);assert.equal(r.s.players[0].goldSpentThisTurn,0);assert.equal(r.rows.length,0);
 }
});
test("native turn-start cadence, same old/new strict saves, independent two-cycle counter",()=>{
 for(const v of [N,O] as const)for(const id of [A,P]){let s=phaseFixture(v);s.round=id===A?6:9;s=observed(s,offer(s,id,periodicSpellGiftPrice(id,v)+8)).s;assert.equal(reward(s,id).length,1);
 for(let step=1;step<=2;step++){s=observed(s,{type:"END_TURN"}).s;assert.equal(s.phase,"combat");const r=observed(restore(s),{type:"CONTINUE"});s=r.s;assert.equal(s.phase,"recruit");assert.equal(reward(s,id).length,id===A?1+Math.floor(step/2):1+step);if(id===A)assert.equal(s.players[0].trinketCounters[def(id).id],step%2);assert.equal(r.rows.filter(x=>x.kind==="gift"&&x.seat==="player-0"&&x.origin==="start").length,id===A?step%2===0?1:0:1);restore(s);}
 }
});
test("generated Clone Horn actual cast claims exactly one shared Murloc and creates legal second copy",()=>{
 for(const v of [N,O] as const){const s=fixture(v),r=observed(s,offer(s,A,periodicSpellGiftPrice(A,v)));let n=r.s;const id="BG32_330";assert.ok(n.pool[id]>0);for(const k of Object.keys(n.pool))n.pool[k]=0;n.pool[id]=1;const originalPool={...n.pool},spell=reward(n,A)[0];const before=n.players[0].tavernSpellsCast;n=gameReducer(n,{type:"CAST_TAVERN_SPELL",cardInstanceId:spell.instanceId});assert.equal(n.pool[id],originalPool[id]-1);const cards=n.players[0].hand.filter(c=>c.kind==="minion"&&c.definitionId===id);assert.equal(cards.length,2);assert.deepEqual(cards.map(c=>c.kind==="minion"?c.poolCopies:9).sort(),[0,1]);assert.equal(n.players[0].tavernSpellsCast,before+1);assert.ok(!n.players[0].hand.some(c=>c.instanceId===spell.instanceId));restore(n);}
});
test("current generated Butchering destroys legal undead and buffs another real undead +8, no ordinary pool return",()=>{
 for(const v of [N,O] as const){let s=phaseFixture(v);const inv={...s.pool},id="BG28_300";assert.ok(inv[id]>0);for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool[id]=1;s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop[0].definitionId,id);inv[id]--;s.pool=inv;s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});const h=s.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===id);assert.ok(h);s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:h.instanceId});
 const r=observed(s,offer(s,P,periodicSpellGiftPrice(P,v)));s=r.s;const p=s.players[0],target=p.board.find(c=>c.definitionId===id),survivor=p.board.find(c=>c.definitionId==="BG25_013");assert.ok(target&&survivor);const spell=reward(s,P)[0];const before=p.undeadArmyAttackBonus;const result=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:spell.instanceId,targetInstanceId:target.instanceId});assert.ok(!result.players[0].board.some(c=>c.instanceId===target.instanceId));assert.equal(result.players[0].undeadArmyAttackBonus,before+8);assert.equal(result.players[0].board.find(c=>c.instanceId===survivor.instanceId)?.attack,survivor.attack+8);assert.equal(Object.hasOwn(result.spellPool,"s15-BG28_604"),false);restore(result);}
});
test("actual hand9/10 capacity records named grant or denial without altering either shared inventory",()=>{
 for(const v of [N,O] as const)for(const id of [A,P])for(const cap of [9,10]){const s=fixture(v);for(let i=0;i<cap;i++)s.players[0].hand.push({kind:"bloodGem",instanceId:"r274-full-"+i,definitionId:"blood-gem",cardId:"BG20_GEM",name:"鲜血宝石",description:"使一个友方随从获得+1/+1。",spellFamily:"bloodGem"});const r=observed(s,offer(s,id,periodicSpellGiftPrice(id,v)));assert.deepEqual(r.s.pool,s.pool);assert.deepEqual(r.s.spellPool,s.spellPool);assert.equal(r.s.players[0].hand.length,10);assert.equal(reward(r.s,id).length,10-cap);const gift=r.rows.find(x=>x.kind==="gift");assert.ok(gift?.kind==="gift");assert.equal(gift.result,cap===9?"created":"handFull");restore(r.s);}
});
