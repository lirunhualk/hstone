import assert from "node:assert/strict";
import {createGame,gameReducer,type GameState} from "../lib/game/engine.ts";
import type {PlayableRosterVersion} from "../lib/game/content.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {restore,resolve,syntheticOffer,buy} from "./lesser-coil-retirement-fixtures.ts";
import {returnShop} from "./bait-anklet-price-fixtures.ts";
export {restore,resolve,buy,returnShop};
export const P="greater-trinket-bg30-magicitem-555",B="BG26_175",M="BGS_119";
export function surpriseFixture(v:PlayableRosterVersion,copy=false):GameState{
 let s=createGame(1,1000,F,v);assert.ok(s.activeTribes.includes("elemental"));s.round=8;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
 for(const [i,p] of s.players.entries()){returnShop(s,p);p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.trinketSelections={};p.board=[];p.hand=[];p.ghostHand=[];p.freeRefreshes=0;p.gold=50;p.goldSpentThisTurn=0;p.tavernTier=6;p.alive=i<2;p.health=i<2?100:0;p.eliminatedRound=undefined;}
 if(copy)s=restore(resolve(syntheticOffer(s,"lesser-trinket-bg30-magicitem-888"),"lesser-trinket-bg30-magicitem-888"));
 for(const id of ["s15-BG31_815",M,"BG31_816","BG31_818"]){s=buy(s,id);returnShop(s,s.players[0]);}
 const p=s.players[0],m=p.board[0];m.attack=40;m.health=40;s.players[1].board=[{...structuredClone(m),instanceId:"r307-wall",poolCopies:0,attack:1,health:1}];s.lobbySystemsEnabled=true;s.systemEventId="system-event-sandglass";
 s=gameReducer(s,{type:"END_TURN"});assert.equal(s.phase,"combat");s.rngState=Math.imul(2,0x9e3779b1)>>>0;s=gameReducer(s,{type:"CONTINUE"});s.players[0].gold=20;s.players[0].goldSpentThisTurn=0;assert.ok(s.pendingInteraction?.kind==="trinketChoice"&&s.pendingInteraction.optionIds.includes(P));return restore(s);
}
