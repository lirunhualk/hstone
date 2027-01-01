import assert from "node:assert/strict";
import {createGame,gameReducer,getTrinketDefinition,type GameState,type BoardMinionInstance} from "../lib/game/engine.ts";
import type {PlayableRosterVersion} from "../lib/game/content.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
export const L="lesser-trinket-bg35-magicitem-300",G="greater-trinket-bg35-magicitem-300t",CUBE="lesser-trinket-bg30-magicitem-703",ORB="lesser-trinket-bg35-magicitem-818",UNKNOWN="lesser-trinket-bg35-magicitem-816";
export const clean=(s:GameState)=>JSON.parse(JSON.stringify(s)) as GameState;
export function restore(s:GameState):GameState{const n=normalizePersistedGameState(clean(s));assert.ok(n);return n as GameState;}
export function buy(s:GameState,id:string,play=true):GameState{const pool={...s.pool};assert.ok(pool[id]>0,id);for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool[id]=1;
 s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop[0].definitionId,id);pool[id]--;s.pool=pool;s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});const h=s.players[0].hand.filter((x):x is BoardMinionInstance=>x.kind==="minion"&&x.definitionId===id).at(-1);assert.ok(h);return play?gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:h.instanceId}):s;}
export function fixture(v:PlayableRosterVersion,round=6):GameState{
 let s=createGame(1,1000,F,v);assert.ok(s.activeTribes.includes("mech"));s.round=round;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
 for(const [i,p] of s.players.entries()){p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.trinketSelections={};p.board=[];p.hand=[];p.ghostHand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.freeRefreshes=0;p.gold=50;p.goldSpentThisTurn=0;p.tavernTier=6;p.alive=i<2;p.health=i<2?100:0;p.eliminatedRound=undefined;}
 s=buy(s,"BG29_611");s=buy(s,"BG29_611");s=buy(s,"BG26_146",false);s=buy(s,"BG26_146",false);
 const p=s.players[0],body=p.board[0];body.attack=40;body.health=40;s.players[1].board=[{...structuredClone(body),instanceId:"r285-wall",poolCopies:0,attack:1,health:1}];
 p.gold=20;p.goldSpentThisTurn=0;return s;
}
export function syntheticOffer(s:GameState,id:string,opts:Partial<{replaceTrinketId:string;additionalTrinketSourceId:string}>={}):GameState{
 const p=s.players[0],d=getTrinketDefinition(id,s.contentVersion);p.gold=20;p.goldSpentThisTurn=0;s.pendingInteraction={kind:"trinketChoice",interactionId:"r285-"+id,playerId:p.id,sourceInstanceId:"r285-control",trinketTier:d.tier,optionIds:[id],...opts};return s;
}
export function resolve(s:GameState,id:string):GameState{const q=s.pendingInteraction;assert.ok(q?.kind==="trinketChoice");return gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:q.interactionId,optionInstanceId:id});}
export function candidateWithRng(v:PlayableRosterVersion,mode:"ordinary"|"orb"|"cube"|"unknown",slot:number):GameState{
 let s=fixture(v,mode==="ordinary"?5:mode==="orb"?8:6);
 if(mode==="orb")s=resolve(syntheticOffer(s,ORB),ORB);
 s.lobbySystemsEnabled=true;s.systemEventId="system-event-sandglass";
 if(mode==="ordinary"||mode==="orb"){s=gameReducer(s,{type:"END_TURN"});assert.equal(s.phase,"combat");s.rngState=Math.imul(slot,0x9e3779b1)>>>0;s=gameReducer(s,{type:"CONTINUE"});}
 else{s.rngState=Math.imul(slot,0x9e3779b1)>>>0;const id=mode==="cube"?CUBE:UNKNOWN;s=resolve(syntheticOffer(s,id),id);}
 return s;
}
