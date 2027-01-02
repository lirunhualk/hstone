import assert from "node:assert/strict";
import {createGame,gameReducer,type GameState} from "../lib/game/engine.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import type {PlayableRosterVersion} from "../lib/game/content.ts";
import {returnShop} from "./bait-anklet-price-fixtures.ts";
import {buy,restore,resolve,syntheticOffer} from "./lesser-coil-retirement-fixtures.ts";
export {returnShop,buy,restore,resolve,syntheticOffer};
export const E="greater-trinket-bg30-magicitem-701",S="lesser-trinket-bg30-magicitem-888";
export function eyeFixture(v:PlayableRosterVersion,slot=2,copy=false):GameState{
 let s=createGame(9,1000,F,v);assert.ok(s.activeTribes.includes("undead")&&s.activeTribes.includes("demon"));
 s.round=8;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
 for(const [i,p] of s.players.entries()){returnShop(s,p);p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.trinketSelections={};p.board=[];p.hand=[];p.ghostHand=[];p.freeRefreshes=0;p.gold=50;p.goldSpentThisTurn=0;p.tavernTier=6;p.alive=i<2;p.health=i<2?100:0;p.eliminatedRound=undefined;}
 const ids=["s15-BG37_005","s15-BG37_005","BG31_330"];
 for(const id of ids){s=buy(s,id);returnShop(s,s.players[0]);}
 const p=s.players[0];for(const m of p.board){m.attack=1;m.health=1;m.taunt=false;m.divineShield=false;m.reborn=false;}
 s.players[1].board=[{...structuredClone(p.board[0]),instanceId:"r302-wall",poolCopies:0,attack:100,health:10000,taunt:true}];
 if(copy)s=restore(resolve(syntheticOffer(s,S),S));
 s.lobbySystemsEnabled=true;s.systemEventId="system-event-sandglass";s=gameReducer(s,{type:"END_TURN"});assert.equal(s.phase,"combat");s.rngState=Math.imul(slot,0x9e3779b1)>>>0;s=gameReducer(s,{type:"CONTINUE"});
 s.players[0].gold=20;s.players[0].goldSpentThisTurn=0;return restore(s);
}
