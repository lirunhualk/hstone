import assert from "node:assert/strict";
import {createGame,gameReducer,type GameState,type BoardMinionInstance} from "../lib/game/engine.ts";
import type {PlayableRosterVersion} from "../lib/game/content.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {buy,clean,restore,syntheticOffer,resolve,CUBE,ORB,UNKNOWN} from "./lesser-coil-retirement-fixtures.ts";
export {buy,clean,restore,syntheticOffer,resolve,CUBE,ORB,UNKNOWN};
export const K="BG25_008",P="lesser-trinket-bg30-magicitem-301";
export function base(v:PlayableRosterVersion,round=6):GameState{
 let s=createGame(9,1000,F,v);assert.ok(s.activeTribes.includes("undead"));s.round=round;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
 for(const [i,p] of s.players.entries()){p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.trinketSelections={};p.board=[];p.hand=[];p.ghostHand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.freeRefreshes=0;p.gold=50;p.goldSpentThisTurn=0;p.tavernTier=6;p.alive=i<2;p.health=i<2?100:0;p.eliminatedRound=undefined;}
 s=buy(s,"BG25_013");s=buy(s,"BG28_300");
 const p=s.players[0];p.board[0].attack=40;p.board[0].health=40;s.players[1].board=[{...structuredClone(p.board[0]),instanceId:"r288-wall",poolCopies:0,attack:1,health:1}];
 p.gold=20;p.goldSpentThisTurn=0;return s;
}
export function choice(v:PlayableRosterVersion,mode:"ordinary"|"orb"|"cube"|"unknown",slot:number):GameState{
 let s=base(v,mode==="ordinary"?5:mode==="orb"?8:6);
 if(mode==="orb")s=resolve(syntheticOffer(s,ORB),ORB);
 s.lobbySystemsEnabled=true;s.systemEventId="system-event-sandglass";
 if(mode==="ordinary"||mode==="orb"){s=gameReducer(s,{type:"END_TURN"});assert.equal(s.phase,"combat");s.rngState=Math.imul(slot,0x9e3779b1)>>>0;s=gameReducer(s,{type:"CONTINUE"});}
 else{s.rngState=Math.imul(slot,0x9e3779b1)>>>0;const id=mode==="cube"?CUBE:UNKNOWN;s=resolve(syntheticOffer(s,id),id);}
 return s;
}
export function ownedKnight(s:GameState):BoardMinionInstance{
 const c=s.players[0].hand.find((x):x is BoardMinionInstance=>x.kind==="minion"&&x.definitionId===K);assert.ok(c);return c;
}
export function playKnight(s:GameState):GameState{return gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:ownedKnight(s).instanceId});}
export function shopOnly(s:GameState,id:string):GameState{
 const inventory={...s.pool};assert.ok(inventory[id]>0);for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool[id]=1;
 s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop.length,1);assert.equal(s.players[0].shop[0].definitionId,id);
 inventory[id]--;s.pool=inventory;s.players[0].gold=3;s.players[0].goldSpentThisTurn=0;return s;
}
