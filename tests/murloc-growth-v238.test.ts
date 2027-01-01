import assert from "node:assert/strict";
import test from "node:test";
import {ACTIVE_TRINKET_DEFINITIONS,createGame,gameReducer,getTrinketDefinition,getTrinketProgressText,gameTransitionWithMurlocGrowthDiagnostics,type MurlocGrowthReceipt,type GameState,type GameAction} from "../lib/game/engine.ts";
import {minionDefinitionsForSeason,type PlayableRosterVersion} from "../lib/game/content.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {FROSTLAMP_SEASON_ID as F,FROSTLAMP_V1_SEASON_ID as F1} from "../lib/game/frostlamp-season.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V237_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v237.ts";
import {S15_V238_ROSTER_VERSION as N,S15_MURKY_STICKER_ID as M,S15_DRAMALOC_STICKER_ID as D,S15_MURKY_STICKER_TEXT,murlocGrowthPrice,murkyGrowthStats} from "../lib/game/s15-rotation-v238.ts";
import {getTrinketAliasKind} from "../lib/game/lobby-systems.ts";
const def=(id:string)=>{const d=ACTIVE_TRINKET_DEFINITIONS.find(t=>t.cardId===id);assert.ok(d);return d;};
const restore=(s:GameState)=>{const n=normalizePersistedGameState(JSON.parse(JSON.stringify(s)));assert.ok(n);return n as GameState;};
function fixture(v:PlayableRosterVersion){
 const s=createGame(2,1000,F,v);assert.ok(s.activeTribes.includes("murloc")&&s.activeTribes.includes("naga"));
 s.round=9;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
 for(const p of s.players){p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.board=[];p.hand=[];p.ghostHand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.freeRefreshes=0;p.gold=50;p.goldSpentThisTurn=0;p.tavernTier=6;}
 return s;
}
function offer(s:GameState,cardId:string,gold:number,seat=0){const t=def(cardId),p=s.players[seat];s.humanPlayerId=p.id;for(const x of s.players)x.isHuman=x.id===p.id;p.gold=gold;p.goldSpentThisTurn=0;s.pendingInteraction={kind:"trinketChoice",interactionId:"r283-"+cardId,playerId:p.id,sourceInstanceId:"r283-choice",trinketTier:t.tier,optionIds:[t.id]};return {type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:t.id} as const;}
function observed(s:GameState,a:GameAction){const rows:MurlocGrowthReceipt[]=[],r=gameTransitionWithMurlocGrowthDiagnostics(s,a,x=>rows.push(x));assert.deepEqual(r.state,gameReducer(s,a));return {s:r.state,rows,accepted:r.accepted};}
function buy(s:GameState,id:string,play=true){const inv={...s.pool};assert.ok(inv[id]>0);for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool[id]=1;
 s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop[0].definitionId,id);inv[id]--;s.pool=inv;s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});const h=s.players[0].hand.filter(c=>c.kind==="minion"&&c.definitionId===id).at(-1);assert.ok(h);return play?gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:h.instanceId}):s;}
function duel(s:GameState){for(const [i,p] of s.players.entries()){p.alive=i<2;p.health=i<2?100:0;p.eliminatedRound=undefined;}if(s.players[0].board[0])s.players[1].board=[{...structuredClone(s.players[0].board[0]),instanceId:"r283-wall",attack:1,health:1,taunt:true,poolCopies:0}];return s;}
test("v238 exact two Greater rule deltas; unchanged other definitions, minion/spell pool and historic versions",()=>{
 for(const season of [undefined,F1,F]){const old=createGame(2,undefined,season,O),now=createGame(2,undefined,season,N);assert.deepEqual(old.pool,now.pool);assert.deepEqual(old.spellPool,now.spellPool);assert.deepEqual(minionDefinitionsForSeason(season,O),minionDefinitionsForSeason(season,N));restore(old);restore(now);}
 for(const d of ACTIVE_TRINKET_DEFINITIONS){const n=getTrinketDefinition(d.id,N),o=getTrinketDefinition(d.id,O);assert.deepEqual(n,d.cardId===M?{...o,cost:0,description:S15_MURKY_STICKER_TEXT}:d.cardId===D?{...o,cost:6}:o);}
 for(const id of [M,D]){assert.ok(isV170TrinketAvailable(N,id));assert.equal(def(id).tier,"greater");}
});
test("all eight controlled seats actual new/old paid zero and positive fees; insufficient rejection and no shared pool change",()=>{
 for(const v of [N,O] as const)for(const id of [M,D]){const cost=murlocGrowthPrice(id,v);for(let seat=0;seat<8;seat++){const s=fixture(v),a=offer(s,id,cost,seat),pool={...s.pool},spells={...s.spellPool},r=observed(s,a),p=r.s.players[seat];assert.ok(p.trinketIds.includes(def(id).id));assert.equal(p.gold,0);assert.equal(p.goldSpentThisTurn,cost);assert.deepEqual(r.rows,[{kind:"acquire",seat:p.id,profile:r.rows[0]?.profile,round:s.round,id:def(id).id,cardId:id,source:"paid",cost,goldBefore:cost,goldAfter:0,goldSpentDelta:cost}]);assert.deepEqual(r.s.pool,pool);assert.deepEqual(r.s.spellPool,spells);restore(r.s);}
 if(cost>0){const s=fixture(v),r=observed(s,offer(s,id,cost-1));assert.ok(!r.s.players[0].trinketIds.includes(def(id).id));assert.equal(r.s.players[0].gold,cost-1);assert.equal(r.s.players[0].goldSpentThisTurn,0);assert.equal(r.rows.length,0);}
 }
});
test("Murky real pre/post Battlecry, native end-turn two left-most and progress, old v237 frozen, real Souvenir copy separate",()=>{
 for(const v of [N,O] as const)for(const copy of [false,true]){
 let s=buy(fixture(v),"BG23_002");assert.equal(s.players[0].battlecriesTriggered,1);s=buy(s,"BG32_330");s=duel(s);
 if(copy)s=observed(s,offer(s,"BG30_MagicItem_888",50)).s;
 const r=observed(s,offer(s,M,murlocGrowthPrice(M,v)+8));assert.equal(r.rows.filter(x=>x.kind==="acquire"&&x.source==="paid").length,1);assert.equal(r.rows.filter(x=>x.kind==="acquire"&&x.source==="souvenirCopy").length,copy?1:0);
 if(copy){const alias=r.s.players[0].trinketIds.find(x=>getTrinketAliasKind(x)==="souvenirCopy");assert.ok(alias);assert.equal(getTrinketDefinition(alias,v).cardId,M);}
 s=buy(restore(r.s),"BG23_002");assert.equal(s.players[0].battlecriesTriggered,2);s=restore(s);const p=s.players[0],before=p.board.map(m=>[m.instanceId,m.attack,m.health]),stats=murkyGrowthStats(v,2);assert.equal(p.board.length,3);
 assert.ok(getTrinketProgressText(p,def(M).id,v)?.includes("+"+stats.attack+"/+"+stats.health));
 const battle=observed(s,{type:"END_TURN"});assert.equal(battle.s.phase,"combat");const pulses=battle.rows.filter(x=>x.kind==="murky");assert.equal(pulses.length,copy?2:1);
 for(const pulse of pulses){assert.equal(pulse.battlecries,2);assert.equal(pulse.attack,stats.attack);assert.equal(pulse.health,stats.health);assert.deepEqual(pulse.targets.map(t=>t.id),before.slice(0,2).map(x=>x[0]));assert.ok(pulse.targets.every(t=>t.attackAfter-t.attackBefore===stats.attack&&t.healthAfter-t.healthBefore===stats.health));}
 assert.deepEqual(battle.s.players[0].board.map((m,i)=>[m.instanceId,m.attack,m.health]),before.map(([id,a,h],i)=>[id,Number(a)+(i<2?stats.attack*pulses.length:0),Number(h)+(i<2?stats.health*pulses.length:0)]));restore(battle.s);restore(observed(restore(battle.s),{type:"CONTINUE"}).s);
 }
});
test("Murky zero and single minion board boundaries, no extraneous target",()=>{
 for(const v of [N,O] as const)for(const k of [0,1]){let s=fixture(v);if(k)s=buy(s,"BG32_330");s=duel(s);if(!k){const wall=buy(fixture(v),"BG32_330").players[0].board[0];s.players[1].board=[{...wall,instanceId:"r283-empty-wall",poolCopies:0}];}
 s=observed(s,offer(s,M,murlocGrowthPrice(M,v))).s;const b=observed(s,{type:"END_TURN"});const pulse=b.rows.find(x=>x.kind==="murky");assert.ok(pulse?.kind==="murky");assert.equal(pulse.targets.length,k);assert.equal(pulse.attack,1);assert.equal(pulse.health,v===N?2:1);restore(b.s);}
});
test("Dramaloc actual paid/real copy, highest hand minion Attack only and combat-local mixed tribe targets",()=>{
 for(const v of [N,O] as const)for(const copy of [false,true]){let s=buy(fixture(v),"BG32_330");s=buy(s,"s15-BG29_300");s=buy(s,"BG23_002");s=buy(s,"BG26_159",false);s=buy(s,"BG20_100",false);
 const p=s.players[0];const hand=p.hand.filter(c=>c.kind==="minion");assert.equal(hand.length,2);hand[0].attack=7;hand[1].attack=19;const ids=p.board.slice(0,2).map(m=>m.instanceId);s=duel(s);
 if(copy)s=observed(s,offer(s,"BG30_MagicItem_888",50)).s;
 s=restore(observed(s,offer(s,D,murlocGrowthPrice(D,v))).s);const pre=s.players[0].board.map(m=>({id:m.instanceId,attack:m.attack,health:m.health}));const battle=observed(s,{type:"END_TURN"}).s;assert.equal(battle.phase,"combat");
 const owned=s.players[0].trinketIds.filter(x=>getTrinketDefinition(x,v).cardId===D);assert.equal(owned.length,copy?2:1);
 const events=battle.lastBattle?.events.filter(e=>e.type==="buff"&&owned.includes(e.actorInstanceId??"")&&e.actorPlayerId==="player-0")??[];assert.equal(events.length,2*owned.length);
 for(const id of owned)assert.deepEqual(events.filter(e=>e.actorInstanceId===id).map(e=>[e.targetInstanceId,e.attackDelta,e.retained]),ids.map(m=>[m,19,false]));
 assert.deepEqual(battle.players[0].board.map(m=>({id:m.instanceId,attack:m.attack,health:m.health})),pre);restore(battle);restore(observed(restore(battle),{type:"CONTINUE"}).s);
 }
});
