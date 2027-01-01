import assert from "node:assert/strict";
import test from "node:test";
import {ACTIVE_TRINKET_DEFINITIONS,createGame,gameReducer,getTrinketDefinition,gameTransitionWithRepeatTriggerDiagnostics,type RepeatTriggerReceipt,type GameState,type GameAction} from "../lib/game/engine.ts";
import {minionDefinitionsForSeason,type PlayableRosterVersion} from "../lib/game/content.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {FROSTLAMP_SEASON_ID as F,FROSTLAMP_V1_SEASON_ID as F1} from "../lib/game/frostlamp-season.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V233_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v233.ts";
import {S15_V234_ROSTER_VERSION as N,S15_WISHBONE_ID as W,S15_GHASTLY_STICKER_ID as G,repeatTriggerPrice} from "../lib/game/s15-rotation-v234.ts";
const def=(id:string)=>{const d=ACTIVE_TRINKET_DEFINITIONS.find(t=>t.cardId===id);assert.ok(d);return d;};
const restore=(s:GameState)=>{const n=normalizePersistedGameState(JSON.parse(JSON.stringify(s)));assert.ok(n);return n as GameState;};
function fixture(v:PlayableRosterVersion){
 const s=createGame(10,1000,F,v);assert.ok(s.activeTribes.includes("quilboar")&&s.activeTribes.includes("naga"));
 s.round=9;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
 for(const p of s.players){p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.board=[];p.hand=[];p.ghostHand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.freeRefreshes=0;p.gold=50;p.goldSpentThisTurn=0;p.tavernTier=6;}
 return s;
}
function offer(s:GameState,cardId:string,gold:number,seat=0){const t=def(cardId),p=s.players[seat];s.humanPlayerId=p.id;for(const x of s.players)x.isHuman=x.id===p.id;p.gold=gold;p.goldSpentThisTurn=0;s.pendingInteraction={kind:"trinketChoice",interactionId:"r276-"+cardId,playerId:p.id,sourceInstanceId:"r276-choice",trinketTier:t.tier,optionIds:[t.id]};return {type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:t.id} as const;}
function observed(s:GameState,a:GameAction){const rows:RepeatTriggerReceipt[]=[],r=gameTransitionWithRepeatTriggerDiagnostics(s,a,x=>rows.push(x));assert.deepEqual(r.state,gameReducer(s,a));return {s:r.state,rows,accepted:r.accepted};}
function buyBoard(s:GameState,id:string){const inv={...s.pool};assert.ok(inv[id]>0);for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool[id]=1;
 s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop[0].definitionId,id);inv[id]--;s.pool=inv;s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});const h=s.players[0].hand.find(c=>c.definitionId===id);assert.ok(h);return gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:h.instanceId});}
test("v234 exact two fees only; current active, all old registered definitions and shared pools unchanged",()=>{
 for(const season of [undefined,F1,F]){const old=createGame(123,undefined,season,O),now=createGame(123,undefined,season,N);assert.deepEqual(old.pool,now.pool);assert.deepEqual(old.spellPool,now.spellPool);assert.deepEqual(minionDefinitionsForSeason(season,O),minionDefinitionsForSeason(season,N));restore(old);restore(now);}
 for(const d of ACTIVE_TRINKET_DEFINITIONS){const n=getTrinketDefinition(d.id,N),o=getTrinketDefinition(d.id,O);assert.deepEqual(n,d.cardId===W||d.cardId===G?{...o,cost:repeatTriggerPrice(d.cardId,N)}:o);}
 for(const id of [W,G])assert.ok(isV170TrinketAvailable(N,id));assert.equal(def(W).tier,"lesser");assert.equal(def(G).tier,"greater");
});
test("all eight controlled seats: genuine paid0 distinct from free, exact old/new positive cost and insufficient rejection",()=>{
 for(const v of [N,O] as const)for(const id of [W,G]){const cost=repeatTriggerPrice(id,v);
 for(let seat=0;seat<8;seat++){const s=fixture(v);s.round=id===W?6:9;const a=offer(s,id,cost,seat),pool={...s.pool},spells={...s.spellPool},r=observed(s,a),p=r.s.players[seat];assert.ok(p.trinketIds.includes(def(id).id));assert.equal(p.gold,0);assert.equal(p.goldSpentThisTurn,cost);assert.deepEqual(r.rows,[{kind:"acquire",seat:p.id,profile:r.rows[0]?.profile,round:s.round,id:def(id).id,cardId:id,source:"paid",cost,goldBefore:cost,goldAfter:0,goldSpentDelta:cost}]);assert.deepEqual(r.s.pool,pool);assert.deepEqual(r.s.spellPool,spells);restore(r.s);}
 if(cost>0){const s=fixture(v),r=observed(s,offer(s,id,cost-1));assert.ok(!r.s.players[0].trinketIds.includes(def(id).id));assert.equal(r.s.players[0].gold,cost-1);assert.equal(r.s.players[0].goldSpentThisTurn,0);assert.equal(r.rows.length,0);}
 }
});
test("real Blackthorn acquisition/activation on old and new: 4 gems exactly one use/one gold, capacity bounded",()=>{
 for(const v of [N,O] as const){let s=fixture(v);s.round=6;const p=s.players[0];p.heroId="hero-bg20-103";p.heroPowerId="hero-power-bg20_hero_103p";p.heroPowerActiveThisTurn=false;p.heroPowerCounters={};
 s=observed(s,offer(s,W,repeatTriggerPrice(W,v)+2)).s;s=restore(s);let before=s.players[0];let r=observed(s,{type:"ACTIVATE_HERO_POWER"}).s;assert.equal(r.players[0].hand.length,4);assert.ok(r.players[0].hand.every(c=>c.kind==="bloodGem"));assert.equal(r.players[0].gold,before.gold-1);assert.equal(r.players[0].heroPowerCounters.blackthornPlays,1);assert.equal(r.players[0].heroPowerActiveThisTurn,false);r=restore(r);before=r.players[0];r=observed(r,{type:"ACTIVATE_HERO_POWER"}).s;assert.equal(r.players[0].hand.length,8);assert.equal(r.players[0].gold,before.gold-1);assert.equal(r.players[0].heroPowerCounters.blackthornPlays,2);
 const illegal=observed(r,{type:"ACTIVATE_HERO_POWER"}).s;assert.deepEqual(illegal,r);restore(r);}
});
test("actual Ghastly Sticker doubles live spell-buff dragon on end turn; genuine Souvenir copy adds one more without paying",()=>{
 for(const v of [N,O] as const)for(const copy of [false,true]){
 let s=buyBoard(fixture(v),"s15-BG32_821");s.round=9;for(const [i,p] of s.players.entries()){p.alive=i<2;p.health=i<2?100:0;p.eliminatedRound=undefined;}
 const body=s.players[0].board[0];s.players[1].board=[{...structuredClone(body),instanceId:"r276-wall",attack:1,health:1,poolCopies:0}];
 if(copy){s=observed(s,offer(s,"BG30_MagicItem_888",50)).s;}
 const r=observed(s,offer(s,G,repeatTriggerPrice(G,v)));assert.equal(r.rows.filter(x=>x.kind==="acquire"&&x.source==="paid").length,1);assert.equal(r.rows.filter(x=>x.kind==="acquire"&&x.source==="souvenirCopy").length,copy?1:0);
 if(copy){const free=r.rows.find(x=>x.kind==="acquire"&&x.source==="souvenirCopy");assert.ok(free?.kind==="acquire");assert.equal(free.cost,0);assert.equal(free.goldBefore,free.goldAfter);assert.equal(free.goldSpentDelta,0);}
 s=restore(r.s);const p=s.players[0],count=copy?3:2,combat=observed(s,{type:"END_TURN"}).s;assert.equal(combat.phase,"combat");assert.equal(combat.players[0].tavernSpellAttackBonus,p.tavernSpellAttackBonus+count);assert.equal(combat.players[0].tavernSpellHealthBonus,p.tavernSpellHealthBonus+count);restore(combat);const next=observed(restore(combat),{type:"CONTINUE"}).s;assert.equal(next.phase,"recruit");restore(next);}
});
