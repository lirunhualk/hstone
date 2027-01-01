import assert from "node:assert/strict";
import test from "node:test";
import {ACTIVE_TRINKET_DEFINITIONS,createGame,gameReducer,getTrinketDefinition,getMinionPurchaseQuote,gameTransitionWithPurchaseEconomyDiagnostics,type PurchaseEconomyReceipt,type GameState,type GameAction} from "../lib/game/engine.ts";
import {minionDefinitionsForSeason,type PlayableRosterVersion} from "../lib/game/content.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {FROSTLAMP_SEASON_ID as F,FROSTLAMP_V1_SEASON_ID as F1} from "../lib/game/frostlamp-season.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V234_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v234.ts";
import {S15_V235_ROSTER_VERSION as N,S15_TYPEWRITER_ID as W,S15_GRIFTER_PORTRAIT_ID as G,purchaseEconomyPrice} from "../lib/game/s15-rotation-v235.ts";
const def=(id:string)=>{const d=ACTIVE_TRINKET_DEFINITIONS.find(t=>t.cardId===id);assert.ok(d);return d;};
const restore=(s:GameState)=>{const n=normalizePersistedGameState(JSON.parse(JSON.stringify(s)));assert.ok(n);return n as GameState;};
function fixture(v:PlayableRosterVersion){
 const s=createGame(123,1000,F,v);assert.ok(s.activeTribes.includes("pirate")&&s.activeTribes.includes("naga"));
 s.round=9;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
 for(const p of s.players){p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.board=[];p.hand=[];p.ghostHand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.freeRefreshes=0;p.gold=50;p.goldSpentThisTurn=0;p.tavernTier=6;}
 return s;
}
function offer(s:GameState,cardId:string,gold:number,seat=0){const t=def(cardId),p=s.players[seat];s.humanPlayerId=p.id;for(const x of s.players)x.isHuman=x.id===p.id;p.gold=gold;p.goldSpentThisTurn=0;s.pendingInteraction={kind:"trinketChoice",interactionId:"r277-"+cardId,playerId:p.id,sourceInstanceId:"r277-choice",trinketTier:t.tier,optionIds:[t.id]};return {type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:t.id} as const;}
function observed(s:GameState,a:GameAction){const rows:PurchaseEconomyReceipt[]=[],r=gameTransitionWithPurchaseEconomyDiagnostics(s,a,x=>rows.push(x));assert.deepEqual(r.state,gameReducer(s,a));return {s:r.state,rows,accepted:r.accepted};}
function buyBoard(s:GameState,id:string){const inv={...s.pool};assert.ok(inv[id]>0);for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool[id]=1;
 s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop[0].definitionId,id);inv[id]--;s.pool=inv;s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});const h=s.players[0].hand.find(c=>c.definitionId===id);assert.ok(h);return gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:h.instanceId});}
test("v235 exact two fees only; current active, all old registered definitions and shared pools unchanged",()=>{
 for(const season of [undefined,F1,F]){const old=createGame(123,undefined,season,O),now=createGame(123,undefined,season,N);assert.deepEqual(old.pool,now.pool);assert.deepEqual(old.spellPool,now.spellPool);assert.deepEqual(minionDefinitionsForSeason(season,O),minionDefinitionsForSeason(season,N));restore(old);restore(now);}
 for(const d of ACTIVE_TRINKET_DEFINITIONS){const n=getTrinketDefinition(d.id,N),o=getTrinketDefinition(d.id,O);assert.deepEqual(n,d.cardId===W||d.cardId===G?{...o,cost:purchaseEconomyPrice(d.cardId,N)}:o);}
 for(const id of [W,G])assert.ok(isV170TrinketAvailable(N,id));assert.equal(def(W).tier,"lesser");assert.equal(def(G).tier,"lesser");
});
test("all eight controlled seats: exact old/new genuine payment and insufficient rejection",()=>{
 for(const v of [N,O] as const)for(const id of [W,G]){const cost=purchaseEconomyPrice(id,v);
 for(let seat=0;seat<8;seat++){const s=fixture(v);s.round=6;const a=offer(s,id,cost,seat),pool={...s.pool},spells={...s.spellPool},r=observed(s,a),p=r.s.players[seat];assert.ok(p.trinketIds.includes(def(id).id));assert.equal(p.gold,0);assert.equal(p.goldSpentThisTurn,cost);assert.deepEqual(r.rows,[{kind:"acquire",seat:p.id,profile:r.rows[0]?.profile,round:s.round,id:def(id).id,cardId:id,source:"paid",cost,goldBefore:cost,goldAfter:0,goldSpentDelta:cost}]);assert.deepEqual(r.s.pool,pool);assert.deepEqual(r.s.spellPool,spells);if(id===G){assert.equal(p.hand.filter(c=>c.kind==="minion"&&c.definitionId==="BG31_826"&&c.poolCopies===0).length,1);assert.equal(r.s.pool.BG31_826,0);}restore(r.s);}
 if(cost>0){const s=fixture(v),r=observed(s,offer(s,id,cost-1));assert.ok(!r.s.players[0].trinketIds.includes(def(id).id));assert.equal(r.s.players[0].gold,cost-1);assert.equal(r.s.players[0].goldSpentThisTurn,0);assert.equal(r.rows.length,0);}
 }
});
function draw(s:GameState,id:string){const inv={...s.pool};assert.ok(inv[id]>0);for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool[id]=1;
 s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop.length,1);assert.equal(s.players[0].shop[0].definitionId,id);inv[id]--;s.pool=inv;return s;}
test("Typewriter ordinary purchases produce exactly first two generated copies, third remains single and no shared double-debit",()=>{
 for(const v of [N,O] as const){let s=fixture(v);s=observed(s,offer(s,W,purchaseEconomyPrice(W,v)+30)).s;
 for(const [i,id] of ["BG35_801","BG24_715","BG27_002"].entries()){s=draw(s,id);const pool={...s.pool},gold=s.players[0].gold;const next=observed(s,{type:"BUY_MINION",shopIndex:0}).s;assert.equal(next.players[0].gold,gold-3);assert.deepEqual(next.pool,pool);const cards=next.players[0].hand.filter(c=>c.kind==="minion"&&c.definitionId===id);assert.deepEqual(cards.map(c=>c.kind==="minion"?c.poolCopies:9).sort(),i<2?[0,1]:[1]);assert.equal(next.players[0].trinketCounters[def(W).id],Math.min(i+1,2));s=restore(next);}
 }
});
test("Typewriter full-hand boundary does not create shared inventory or an extra card; Greater print remains unchanged",()=>{
 for(const v of [N,O] as const){let s=fixture(v);s=observed(s,offer(s,W,purchaseEconomyPrice(W,v)+15)).s;
 for(let i=0;i<9;i++)s.players[0].hand.push({kind:"bloodGem",instanceId:"r277-full-"+i,definitionId:"blood-gem",cardId:"BG20_GEM",name:"鲜血宝石",description:"使一个友方随从获得+1/+1。",spellFamily:"bloodGem"});
 s=draw(s,"BG35_801");const pool={...s.pool},next=observed(s,{type:"BUY_MINION",shopIndex:0}).s;assert.equal(next.players[0].hand.length,10);assert.equal(next.players[0].hand.filter(c=>c.kind==="minion"&&c.definitionId==="BG35_801").length,1);assert.equal(next.players[0].trinketCounters[def(W).id],1);assert.deepEqual(next.pool,pool);restore(next);
 const g=def("BG35_MagicItem_931t");assert.equal(getTrinketDefinition(g.id,v).cost,4);}
});
test("Grifter actual generated-only grant and first Pirate free, ordinary non-Pirate and second Pirate paid, next turn resets",()=>{
 for(const v of [N,O] as const){let s=buyBoard(fixture(v),"BG35_801");const p0=s.players[0];p0.board[0].attack=50;p0.board[0].health=50;for(const [i,p] of s.players.entries()){p.alive=i<2;p.health=i<2?100:0;p.eliminatedRound=undefined;}s.players[1].board=[{...structuredClone(p0.board[0]),instanceId:"r277-wall",attack:1,health:1,poolCopies:0}];
 s=observed(s,offer(s,G,purchaseEconomyPrice(G,v)+30)).s;const gift=s.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId==="BG31_826");assert.ok(gift&&gift.kind==="minion");assert.equal(gift.poolCopies,0);assert.equal(s.pool.BG31_826,0);s=restore(s);
 for(const [id,cost,charge] of [["BG24_715",3,0],["s15-BG37_238",0,1],["s15-BG25_032",3,1]] as const){s=draw(s,id);const pool={...s.pool},gold=s.players[0].gold;assert.equal(getMinionPurchaseQuote(s,s.players[0].id,0)?.cost,cost);const next=observed(s,{type:"BUY_MINION",shopIndex:0}).s;assert.equal(next.players[0].gold,gold-cost);assert.equal(next.players[0].trinketCounters[def(G).id]??0,charge);assert.deepEqual(next.pool,pool);s=restore(next);}
 const battle=observed(s,{type:"END_TURN"}).s;assert.equal(battle.phase,"combat");s=observed(restore(battle),{type:"CONTINUE"}).s;assert.equal(s.phase,"recruit");assert.equal(s.players[0].trinketCounters[def(G).id],0);const findPirate=()=>s.players[0].shop.findIndex(c=>c.tribe==="pirate"||c.tribes.includes("pirate"));let pirateIndex=findPirate();for(let i=0;i<5&&pirateIndex<0;i++){const before=s.players[0].gold;s=observed(s,{type:"REFRESH_SHOP"}).s;assert.equal(s.players[0].gold,before-1);pirateIndex=findPirate();}assert.ok(pirateIndex>=0,JSON.stringify(s.players[0].shop.map(c=>[c.definitionId,c.tribe])));assert.equal(getMinionPurchaseQuote(s,s.players[0].id,pirateIndex)?.cost,0);const gold=s.players[0].gold,next=observed(s,{type:"BUY_MINION",shopIndex:pirateIndex}).s;assert.equal(next.players[0].gold,gold);assert.equal(next.players[0].trinketCounters[def(G).id],1);restore(next);}
});
