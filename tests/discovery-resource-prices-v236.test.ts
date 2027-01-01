import assert from "node:assert/strict";
import test from "node:test";
import {ACTIVE_TRINKET_DEFINITIONS,createGame,gameReducer,getTrinketDefinition,getSpellcraftDefinition,gameTransitionWithDiscoveryResourceDiagnostics,type DiscoveryResourceReceipt,type GameState,type GameAction} from "../lib/game/engine.ts";
import {minionDefinitionsForSeason,TIMEWARP_COST_TWO_MINION_DEFINITIONS,type PlayableRosterVersion} from "../lib/game/content.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {FROSTLAMP_SEASON_ID as F,FROSTLAMP_V1_SEASON_ID as F1} from "../lib/game/frostlamp-season.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V235_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v235.ts";
import {S15_V236_ROSTER_VERSION as N,S15_TICKATUS_STICKER_ID as W,S15_TIMEWORN_CANDELABRA_ID as G,discoveryResourcePrice} from "../lib/game/s15-rotation-v236.ts";
const def=(id:string)=>{const d=ACTIVE_TRINKET_DEFINITIONS.find(t=>t.cardId===id);assert.ok(d);return d;};
const restore=(s:GameState)=>{const n=normalizePersistedGameState(JSON.parse(JSON.stringify(s)));assert.ok(n);return n as GameState;};
function fixture(v:PlayableRosterVersion){
 const s=createGame(123,1000,F,v);assert.ok(s.activeTribes.includes("pirate")&&s.activeTribes.includes("naga"));
 s.round=9;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
 for(const p of s.players){p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.board=[];p.hand=[];p.ghostHand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.freeRefreshes=0;p.gold=50;p.goldSpentThisTurn=0;p.tavernTier=6;}
 return s;
}
function offer(s:GameState,cardId:string,gold:number,seat=0){const t=def(cardId),p=s.players[seat];s.humanPlayerId=p.id;for(const x of s.players)x.isHuman=x.id===p.id;p.gold=gold;p.goldSpentThisTurn=0;s.pendingInteraction={kind:"trinketChoice",interactionId:"r278-"+cardId,playerId:p.id,sourceInstanceId:"r278-choice",trinketTier:t.tier,optionIds:[t.id]};return {type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:t.id} as const;}
function observed(s:GameState,a:GameAction){const rows:DiscoveryResourceReceipt[]=[],r=gameTransitionWithDiscoveryResourceDiagnostics(s,a,x=>rows.push(x));assert.deepEqual(r.state,gameReducer(s,a));return {s:r.state,rows,accepted:r.accepted};}
function buyBoard(s:GameState,id:string){const inv={...s.pool};assert.ok(inv[id]>0);for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool[id]=1;
 s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop[0].definitionId,id);inv[id]--;s.pool=inv;s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});const h=s.players[0].hand.find(c=>c.definitionId===id);assert.ok(h);return gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:h.instanceId});}
test("v236 exact two fees only; current active, all old registered definitions and shared pools unchanged",()=>{
 for(const season of [undefined,F1,F]){const old=createGame(123,undefined,season,O),now=createGame(123,undefined,season,N);assert.deepEqual(old.pool,now.pool);assert.deepEqual(old.spellPool,now.spellPool);assert.deepEqual(minionDefinitionsForSeason(season,O),minionDefinitionsForSeason(season,N));restore(old);restore(now);}
 for(const d of ACTIVE_TRINKET_DEFINITIONS){const n=getTrinketDefinition(d.id,N),o=getTrinketDefinition(d.id,O);assert.deepEqual(n,d.cardId===W||d.cardId===G?{...o,cost:discoveryResourcePrice(d.cardId,N)}:o);}
 for(const id of [W,G])assert.ok(isV170TrinketAvailable(N,id));assert.equal(def(W).tier,"lesser");assert.equal(def(G).tier,"lesser");
});
test("all eight controlled seats: exact old/new genuine paid zero and positive payment and insufficient rejection",()=>{
 for(const v of [N,O] as const)for(const id of [W,G]){const cost=discoveryResourcePrice(id,v);
 for(let seat=0;seat<8;seat++){const s=fixture(v);s.round=6;const a=offer(s,id,cost,seat),pool={...s.pool},spells={...s.spellPool},r=observed(s,a),p=r.s.players[seat];assert.ok(p.trinketIds.includes(def(id).id));assert.equal(p.gold,0);assert.equal(p.goldSpentThisTurn,cost);assert.deepEqual(r.rows,[{kind:"acquire",seat:p.id,profile:r.rows[0]?.profile,round:s.round,id:def(id).id,cardId:id,source:"paid",cost,goldBefore:cost,goldAfter:0,goldSpentDelta:cost}]);assert.deepEqual(r.s.pool,pool);assert.deepEqual(r.s.spellPool,spells);assert.equal(r.s.pendingInteraction?.kind,id===W?"darkmoonPrizeDiscover":"discover");restore(r.s);}
 if(cost>0){const s=fixture(v),r=observed(s,offer(s,id,cost-1));assert.ok(!r.s.players[0].trinketIds.includes(def(id).id));assert.equal(r.s.players[0].gold,cost-1);assert.equal(r.s.players[0].goldSpentThisTurn,0);assert.equal(r.rows.length,0);}
 }
});
function choose(s:GameState,id:string){const p=s.pendingInteraction;assert.ok(p?.kind==="discover"||p?.kind==="darkmoonPrizeDiscover");const chosen=p.options.find(c=>c.instanceId===id);assert.ok(chosen);const r=observed(s,{type:"RESOLVE_INTERACTION",interactionId:p.interactionId,optionInstanceId:id});assert.equal(r.s.pendingInteraction,null);return r.s;}
function checkChoice(s:GameState,card:string){
 const p=s.pendingInteraction;assert.ok(p?.kind==="discover"||p?.kind==="darkmoonPrizeDiscover");assert.equal(p.kind,card===W?"darkmoonPrizeDiscover":"discover");assert.equal(p.options.length,3);assert.equal(new Set(p.options.map(c=>c.definitionId)).size,3);
 if(p.kind==="darkmoonPrizeDiscover"){assert.ok(p.options.every(x=>getSpellcraftDefinition(x.definitionId).sourceTier===3));}
 else{const minor=new Set(TIMEWARP_COST_TWO_MINION_DEFINITIONS.lesser.map(x=>x.id));assert.ok(p.options.every(x=>minor.has(x.definitionId)&&x.effectSupport==="complete"&&x.poolCopies===0&&(x.tribes.length===0||x.tribes.includes("all")||x.tribes.some(t=>s.activeTribes.includes(t)))));}
 return p;
}
test("actual paid Tickatus and Candelabra discover legal three options, exact selected reward and no shared stock debit",()=>{
 for(const v of [N,O] as const)for(const id of [W,G]){let s=fixture(v);s.round=6;const pool={...s.pool},spells={...s.spellPool};s=observed(s,offer(s,id,discoveryResourcePrice(id,v))).s;s=restore(s);const p=checkChoice(s,id),chosen=p.options[0];assert.deepEqual(s.pool,pool);assert.deepEqual(s.spellPool,spells);const wrong=observed(s,{type:"RESOLVE_INTERACTION",interactionId:p.interactionId,optionInstanceId:"r278-unknown"}).s;assert.deepEqual(wrong,s);
 const result=choose(s,chosen.instanceId);assert.equal(result.players[0].hand.length,1);assert.equal(result.players[0].hand[0].definitionId,chosen.definitionId);if(id===G){const c=result.players[0].hand[0];assert.ok(c.kind==="minion");assert.equal(c.poolCopies,0);}assert.deepEqual(result.pool,pool);assert.deepEqual(result.spellPool,spells);restore(result);}
});
test("hand9 and hand10 actual discover settlement, no extra physical pool claim and Greater unchanged",()=>{
 for(const v of [N,O] as const)for(const id of [W,G])for(const cap of [9,10]){const s=fixture(v);s.round=6;for(let i=0;i<cap;i++)s.players[0].hand.push({kind:"bloodGem",instanceId:"r278-full-"+i,definitionId:"blood-gem",cardId:"BG20_GEM",name:"鲜血宝石",description:"使一个友方随从获得+1/+1。",spellFamily:"bloodGem"});
 const pool={...s.pool},spells={...s.spellPool},p=observed(s,offer(s,id,discoveryResourcePrice(id,v))).s,choice=checkChoice(p,id).options[0];const r=choose(restore(p),choice.instanceId);assert.equal(r.players[0].hand.length,10);assert.equal(r.players[0].hand.filter(c=>c.definitionId===choice.definitionId).length,10-cap);assert.deepEqual(r.pool,pool);assert.deepEqual(r.spellPool,spells);restore(r);
 const greater=def("BG35_MagicItem_823t");assert.equal(getTrinketDefinition(greater.id,v).cost,0);}
});
test("Tickatus repeat exactly after three actual completed combats and saved turns, not earlier",()=>{
 for(const v of [N,O] as const){let s=buyBoard(fixture(v),"BG35_801");s.round=6;const h=s.players[0];h.board[0].attack=50;h.board[0].health=50;for(const [i,p] of s.players.entries()){p.alive=i<2;p.health=i<2?100:0;p.eliminatedRound=undefined;}s.players[1].board=[{...structuredClone(h.board[0]),instanceId:"r278-wall",attack:1,health:1,poolCopies:0}];
 s=observed(s,offer(s,W,discoveryResourcePrice(W,v))).s;s=choose(restore(s),checkChoice(s,W).options[0].instanceId);assert.equal(s.players[0].trinketCounters[def(W).id],0);
 for(let step=1;step<=3;step++){const battle=observed(s,{type:"END_TURN"}).s;assert.equal(battle.phase,"combat");s=observed(restore(battle),{type:"CONTINUE"}).s;assert.equal(s.phase,"recruit");assert.equal(s.players[0].trinketCounters[def(W).id],step%3);if(step<3)assert.equal(s.pendingInteraction,null);else{const next=checkChoice(s,W).options[0],before=s.players[0].hand.map(c=>c.instanceId);assert.ok(s.players[0].hand.some(c=>c.definitionId==="frostlamp-kindling"));s=choose(restore(s),next.instanceId);assert.deepEqual(s.players[0].hand.map(c=>c.instanceId),[...before,next.instanceId]);}s=restore(s);}
 }
});
