import assert from "node:assert/strict";
import test from "node:test";
import {ACTIVE_TRINKET_DEFINITIONS,createGame,gameReducer,getTrinketDefinition,gameTransitionWithTavernResourceDiagnostics,gameTransitionWithBeetleBandDiagnostics,type TavernResourceReceipt,type BeetleBandReceipt,type GameState,type GameAction} from "../lib/game/engine.ts";
import {minionDefinitionsForSeason,type PlayableRosterVersion} from "../lib/game/content.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {FROSTLAMP_SEASON_ID as F,FROSTLAMP_V1_SEASON_ID as F1} from "../lib/game/frostlamp-season.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V229_ROSTER_VERSION as O,S15_GREATER_BEETLE_BAND_ID as B} from "../lib/game/s15-rotation-v229.ts";
import {S15_V230_ROSTER_VERSION as N,S15_GLOWING_GAUNTLET_ID as G,S15_SPLINTER_AURUM_ID as A,tavernResourcePrice} from "../lib/game/s15-rotation-v230.ts";
const def=(id:string)=>{const d=ACTIVE_TRINKET_DEFINITIONS.find(t=>t.cardId===id);assert.ok(d);return d;};
const restore=(s:GameState)=>{const n=normalizePersistedGameState(JSON.parse(JSON.stringify(s)));assert.ok(n);return n as GameState;};
function fixture(v:PlayableRosterVersion,seed=1){
 let s=createGame(seed,undefined,F,v);assert.ok(s.activeTribes.includes("pirate"));
 s.round=6;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
 for(const p of s.players){p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.board=[];p.hand=[];p.ghostHand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.freeRefreshes=0;p.gold=50;p.goldSpentThisTurn=0;p.tavernTier=4;}
 const inventory={...s.pool};const id="s15-BG37_314";assert.ok(inventory[id]>0);for(const k in s.pool)s.pool[k]=0;s.pool[id]=1;
 s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop.length,1);inventory[id]--;s.pool=inventory;
 s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});const m=s.players[0].hand[0];s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:m.instanceId});assert.equal(s.players[0].board.length,1);
 s.players[0].gold=50;s.players[0].goldSpentThisTurn=0;return s;
}
function offer(s:GameState,cardId:string,gold:number,seat=0){const t=def(cardId),p=s.players[seat];s.humanPlayerId=p.id;for(const x of s.players)x.isHuman=x.id===p.id;p.gold=gold;p.goldSpentThisTurn=0;s.pendingInteraction={kind:"trinketChoice",interactionId:"r271-"+cardId,playerId:p.id,sourceInstanceId:"r271-choice",trinketTier:t.tier,optionIds:[t.id]};return {type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:t.id} as const;}
function observed(s:GameState,a:GameAction){const rows:TavernResourceReceipt[]=[],r=gameTransitionWithTavernResourceDiagnostics(s,a,x=>rows.push(x));assert.deepEqual(r.state,gameReducer(s,a));return {s:r.state,rows,accepted:r.accepted};}
const owned=(s:GameState,id:string)=>s.players[0].trinketIds.includes(def(id).id);
const cardCount=(s:GameState)=>{const p=s.players[0];return p.shop.length+(p.spellShop?1:0)+p.additionalSpellShop.length;};
test("v230 current exact price only and all old definitions/pools remain unchanged",()=>{
 for(const season of [undefined,F1,F]){const old=createGame(123,undefined,season,O),now=createGame(123,undefined,season,N);assert.deepEqual(old.pool,now.pool);assert.deepEqual(old.spellPool,now.spellPool);assert.deepEqual(minionDefinitionsForSeason(season,O),minionDefinitionsForSeason(season,N));restore(old);restore(now);}
 for(const d of ACTIVE_TRINKET_DEFINITIONS){const n=getTrinketDefinition(d.id,N),o=getTrinketDefinition(d.id,O);assert.deepEqual(n,d.cardId===G||d.cardId===A?{...o,cost:tavernResourcePrice(d.cardId,N)}:o);}
 for(const id of [G,A]){assert.ok(isV170TrinketAvailable(N,id));assert.equal(def(id).tier,"lesser");}
});
test("all eight controlled reducer seats actual versioned payment; zero-price paid source distinguished from true free",()=>{
 for(const v of [N,O] as const)for(const id of [G,A]){const cost=tavernResourcePrice(id,v);
 for(let seat=0;seat<8;seat++){const s=fixture(v),a=offer(s,id,cost,seat),r=observed(s,a),p=r.s.players[seat];assert.ok(p.trinketIds.includes(def(id).id));assert.equal(p.gold,0);assert.equal(p.goldSpentThisTurn,cost);const receipt=r.rows.find(x=>x.kind==="acquire");assert.ok(receipt?.kind==="acquire");assert.equal(receipt.source,"paid");assert.equal(receipt.cost,cost);assert.equal(receipt.goldBefore-receipt.goldAfter,cost);assert.equal(receipt.goldSpentDelta,cost);restore(r.s);}
 if(cost){const s=fixture(v),r=observed(s,offer(s,id,cost-1));assert.ok(!owned(r.s,id));assert.equal(r.s.players[0].gold,cost-1);assert.equal(r.s.players[0].goldSpentThisTurn,0);assert.equal(r.rows.length,0);}}
});
test("actual Glowing Gauntlet +3/+3, 7 native shop cards, real purchased minion refill debit and no duplicate growth",()=>{
 for(const v of [N,O] as const){let s=fixture(v);s=gameReducer(s,{type:"REFRESH_SHOP"});const before=s.players[0].shop.map(x=>({...x})),a=offer(s,G,tavernResourcePrice(G,v)+10),r=observed(s,a);s=r.s;
 const aura=r.rows.find(x=>x.kind==="aura");assert.ok(aura?.kind==="aura");assert.equal(aura.afterAttack-aura.beforeAttack,3);assert.equal(aura.afterHealth-aura.beforeHealth,3);assert.equal(aura.targets.length,before.length);assert.ok(aura.targets.every(t=>t.attackAfter-t.attackBefore===3&&t.healthAfter-t.healthBefore===3));assert.equal(cardCount(s),7);assert.equal(s.players[0].shop.length,6);
 const selected=s.players[0].shop[0],priorPool={...s.pool},purchased=observed(s,{type:"BUY_MINION",shopIndex:0}),p=purchased.s.players[0];assert.equal(cardCount(purchased.s),7);assert.ok(p.hand.some(c=>c.instanceId===selected.instanceId));const fill=purchased.rows.find(x=>x.kind==="fill"&&!x.refreshEffects);assert.ok(fill?.kind==="fill");assert.equal(fill.draws.length,1);assert.equal(fill.before,6);assert.equal(fill.after,7);assert.equal(fill.draws[0].poolCopies,1);const d=fill.draws[0].definitionId;assert.equal(purchased.s.pool[d],priorPool[d]-1);assert.equal(p.tavernMinionAttackBonus,3);assert.equal(p.tavernMinionHealthBonus,3);
 const again=observed(purchased.s,{type:"REFRESH_SHOP"});assert.equal(cardCount(again.s),7);assert.equal(again.s.players[0].tavernMinionAttackBonus,3);assert.equal(again.rows.filter(x=>x.kind==="aura").length,0);restore(again.s);
 }
});
test("real Splinter gold threshold via sale 14→15, exactly one registered Tier5 golden with no shared claim or triple reward; no repeat",()=>{
 for(const v of [N,O] as const){let s=fixture(v);const r=observed(s,offer(s,A,tavernResourcePrice(A,v)+14));s=r.s;assert.equal(s.players[0].gold,14);assert.equal(s.players[0].trinketCounters[def(A).id],0);assert.equal(r.rows.filter(x=>x.kind==="golden").length,0);
 const pool={...s.pool},donor=s.players[0].board[0].definitionId;const sold=observed(s,{type:"SELL_MINION",boardIndex:0});s=sold.s;assert.equal(s.players[0].gold,15);const grant=sold.rows.find(x=>x.kind==="golden");assert.ok(grant?.kind==="golden"&&grant.card);assert.equal(grant.gold,15);assert.equal(grant.result,"created");assert.equal(grant.counterAfter,1);assert.ok(grant.card.golden&&grant.card.tier===5&&grant.card.poolCopies===0&&!grant.card.grantsTripleReward);assert.equal(grant.card.poolBefore,grant.card.poolAfter);assert.ok(s.players[0].hand.some(c=>c.instanceId===grant.card!.id));assert.equal(s.pool[donor],pool[donor]+1);
 s=restore(s);const next=observed(s,{type:"REFRESH_SHOP"});assert.equal(next.rows.filter(x=>x.kind==="golden").length,0);assert.equal(next.s.players[0].trinketCounters[def(A).id],1);assert.equal(next.s.players[0].hand.filter(c=>c.kind==="minion"&&c.golden).length,1);restore(next.s);
 }
});
test("actual full hand consumes the native golden threshold without fake card or later duplicate, and zero-cost Orb grants a distinct free source",()=>{
 for(const v of [N,O] as const){let s=fixture(v);for(let i=0;i<10;i++)s.players[0].hand.push({kind:"bloodGem",instanceId:"r271-full-"+i,definitionId:"blood-gem",cardId:"BG20_GEM",name:"鲜血宝石",description:"使一个友方随从获得+1/+1。",spellFamily:"bloodGem"});let r=observed(s,offer(s,A,tavernResourcePrice(A,v)+15));const g=r.rows.find(x=>x.kind==="golden");assert.ok(g?.kind==="golden");assert.equal(g.result,"handFull");assert.equal(g.card,null);assert.equal(g.counterAfter,1);assert.equal(r.s.players[0].hand.length,10);restore(r.s);
 // Fixed legal controlled Orb of the Unknown draw: actual pirate purchase/play before orb, not a natural trial.
 s=fixture(v,13);for(const k in s.pool)s.pool[k]=0; // the controlled draw does not consult the shared pool.
 r=observed(s,offer(s,"BG35_MagicItem_816",50));const free=r.rows.find(x=>x.kind==="acquire"&&x.cardId===A);assert.ok(free?.kind==="acquire");assert.equal(free.source,"free");assert.equal(free.cost,0);assert.equal(free.goldBefore,free.goldAfter);assert.ok(owned(r.s,A));restore(r.s);
 }
});
test("Beetle Band corrected optional paid receipt reports real charge, old and new state parity",()=>{
 for(const v of [N,O] as const){const s=fixture(v),a=offer(s,B,9);s.round=9;const rows:BeetleBandReceipt[]=[],r=gameTransitionWithBeetleBandDiagnostics(s,a,x=>rows.push(x));assert.deepEqual(r.state,gameReducer(s,a));const receipt=rows.find(x=>x.kind==="acquire");assert.ok(receipt?.kind==="acquire");assert.equal(receipt.source,"paid");assert.equal(receipt.cost,4);assert.equal(receipt.goldBefore,9);assert.equal(receipt.goldAfter,5);assert.equal(receipt.goldSpentDelta,4);assert.equal(r.state.players[0].gold,5);restore(r.state);}
});
