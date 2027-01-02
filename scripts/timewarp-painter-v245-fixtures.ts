import assert from "node:assert/strict";
import {createGame,gameReducer,getHeroPowerActivationQuote,type GameState,type BoardMinionInstance} from "../lib/game/engine.ts";
import type {PlayableRosterVersion} from "../lib/game/content.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_RENO_HERO_ID as HERO,S15_RENO_POWER_ID as POWER} from "../lib/game/s15-rotation-v183.ts";
import {buy} from "./lesser-coil-retirement-fixtures.ts";
import {painterId} from "../lib/game/s15-rotation-v245.ts";
export const CANDLE="greater-trinket-bg35-magicitem-823t",TRIP="lesser-trinket-bg30-magicitem-891",WISDOM="greater-trinket-bg31-magicitem-903";
export function norm(s:GameState):GameState{const a=normalizePersistedGameState(JSON.parse(JSON.stringify(s)));assert.ok(a);return a as GameState;}
export function returned(s:GameState,p=s.players[0]){const b={...s.pool},sp={...s.spellPool},ms=p.shop.map(m=>({id:m.definitionId,copies:m.poolCopies})),ss=[p.spellShop,...p.additionalSpellShop].filter(c=>c!==null).map(c=>c.definitionId);
 for(const m of ms)s.pool[m.id]=(s.pool[m.id]??0)+m.copies;for(const id of ss)s.spellPool[id]=(s.spellPool[id]??0)+1;p.shop=[];p.spellShop=null;p.additionalSpellShop=[];
 for(const [id,n] of Object.entries(s.pool))assert.equal(n,(b[id]??0)+ms.filter(m=>m.id===id).reduce((a,m)=>a+m.copies,0));for(const [id,n] of Object.entries(s.spellPool))assert.equal(n,(sp[id]??0)+ss.filter(x=>x===id).length);
 assert.ok(Object.values(s.pool).every(Number.isFinite)&&Object.values(s.spellPool).every(Number.isFinite));}
export function initial(v:PlayableRosterVersion,round=8,reno=false):GameState{
 let s=createGame(10,1000,F,v);assert.ok(s.activeTribes.includes("murloc"));s.round=round;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
 for(const [i,p] of s.players.entries()){returned(s,p);p.heroPowerId=null;p.heroId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.trinketSelections={};p.board=[];p.hand=[];p.ghostHand=[];p.gold=50;p.goldSpentThisTurn=0;p.tavernTier=5;p.alive=i<2;p.health=i<2?100:0;p.eliminatedRound=undefined;}
 for(const id of ["BG32_330","s15-BG29_300","s15-BG27_556"]){returned(s);s=buy(s,id);}const p=s.players[0];p.board[0].attack=100;p.board[0].health=100;s.players[1].board=[{...structuredClone(p.board[1]),instanceId:"r295-wall",attack:1,health:1,poolCopies:0}];p.gold=20;p.goldSpentThisTurn=0;if(reno){p.heroId=HERO;p.heroPowerId=POWER;p.heroPowerCounters={renoUsed:0};}
 s.lobbySystemsEnabled=true;s.systemEventId="system-event-sandglass";return s;
}
export function combat(s:GameState){const b=gameReducer(s,{type:"END_TURN"});assert.equal(b.phase,"combat");return b;}
export function advance(b:GameState,slot:number){const s=structuredClone(b);s.rngState=Math.imul(slot,0x9e3779b1)>>>0;return gameReducer(s,{type:"CONTINUE"});}
export function resolve(s:GameState,id:string){const q=s.pendingInteraction;assert.ok(q?.kind==="trinketChoice"||q?.kind==="discover");return gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:q.interactionId,optionInstanceId:id});}
export function actualOffer(v:PlayableRosterVersion,reno=false,slot=23):GameState{return norm(advance(combat(initial(v,8,reno)),slot));}
export function acquirePainter(s:GameState):{s:GameState;id:string}{const q=s.pendingInteraction;assert.ok(q?.kind==="trinketChoice"&&q.optionIds.includes(CANDLE));const next=norm(resolve(s,CANDLE));const d=next.pendingInteraction;assert.ok(d?.kind==="discover");const m=d.options.find(c=>c.definitionId===painterId(s.contentVersion));assert.ok(m);assert.equal(m.poolCopies,0);assert.equal(next.pool[m.definitionId],0);const picked=norm(resolve(next,m.instanceId));return {s:picked,id:m.instanceId};}
export function playPainter(s:GameState,id:string,golden=false){let next=norm(gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:id}));const p=next.players[0];assert.ok(p.board.some(m=>m.instanceId===id));if(golden){assert.ok(getHeroPowerActivationQuote(next,p.id,id)?.usable);next=norm(gameReducer(next,{type:"ACTIVATE_HERO_POWER",targetInstanceId:id}));assert.ok(next.players[0].board.find(m=>m.instanceId===id)?.golden);}return next;}
export function buyLow(s:GameState){const p=s.players[0];p.gold=50;returned(s);let n=buy(s,"s15-BG32_860",false);const h=n.players[0].hand.find((c):c is BoardMinionInstance=>c.kind==="minion"&&c.definitionId==="s15-BG32_860");assert.ok(h);n=norm(gameReducer(n,{type:"PLAY_HAND_CARD",cardInstanceId:h.instanceId}));return n;}
export function prepareLowBuy(s:GameState){const p=s.players[0];p.gold=50;returned(s);const pool={...s.pool},id="s15-BG32_860";assert.ok(pool[id]>0);for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool[id]=1;
 const n=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(n.players[0].shop.length,1);assert.equal(n.players[0].shop[0].definitionId,id);pool[id]--;n.pool=pool;return norm(n);}
