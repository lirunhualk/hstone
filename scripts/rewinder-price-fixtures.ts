import assert from "node:assert/strict";
import {createGame,gameReducer,type GameState} from "../lib/game/engine.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import type {PlayableRosterVersion} from "../lib/game/content.ts";
import {returnShop} from "./bait-anklet-price-fixtures.ts";
import {restore,resolve,buy} from "./lesser-coil-retirement-fixtures.ts";
export {restore,resolve,buy,returnShop};
export const R="lesser-trinket-bg30-magicitem-868",W="BGS_004",D="s15-BG26_174";
export function rewinderFixture(v:PlayableRosterVersion):GameState{
 let s=createGame(9,1000,F,v);assert.ok(s.activeTribes.includes("demon"));s.round=5;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
 for(const [i,p] of s.players.entries()){returnShop(s,p);p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.trinketSelections={};p.board=[];p.hand=[];p.ghostHand=[];p.freeRefreshes=0;p.gold=50;p.goldSpentThisTurn=0;p.tavernTier=6;p.alive=i<2;p.health=i<2?100:0;p.eliminatedRound=undefined;}
 s=buy(s,"s15-BG37_005");returnShop(s,s.players[0]);s=buy(s,"s15-BG37_005",false);returnShop(s,s.players[0]);const m=s.players[0].board[0];m.attack=1;m.health=1;s.players[1].board=[{...structuredClone(m),instanceId:"r304-wall",poolCopies:0,attack:100,health:10000,taunt:true}];
 s.lobbySystemsEnabled=true;s.systemEventId="system-event-sandglass";s=gameReducer(s,{type:"END_TURN"});assert.equal(s.phase,"combat");s.rngState=Math.imul(2,0x9e3779b1)>>>0;s=gameReducer(s,{type:"CONTINUE"});s.players[0].gold=20;s.players[0].goldSpentThisTurn=0;return restore(s);
}
