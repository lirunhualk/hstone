import assert from "node:assert/strict";
import {createLobbyGame,gameReducer,type GameState} from "../lib/game/engine.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_RENO_HERO_ID as H} from "../lib/game/s15-rotation-v183.ts";
import type {PlayableRosterVersion} from "../lib/game/content.ts";
import {pastryMonsterFixture} from "./pastry-monster-price-fixtures.ts";
import {restore,resolve,syntheticOffer,buy} from "./lesser-coil-retirement-fixtures.ts";
import {returnShop} from "./bait-anklet-price-fixtures.ts";
export {restore,resolve,syntheticOffer,buy,returnShop};
export const P="greater-trinket-bg35-magicitem-741",B="BG26_149",M="BG26_146";
export function beatboxerFixture(v:PlayableRosterVersion,copy=false):GameState{
 const s=pastryMonsterFixture(v,"monster",9,copy);const q=s.pendingInteraction;assert.ok(q?.kind==="trinketChoice"&&q.optionIds.includes(P));return restore(s);
}
export function playBeatboxer(s:GameState){const c=s.players[0].hand.find(x=>x.kind==="minion"&&x.definitionId===B);assert.ok(c);return restore(gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:c.instanceId}));}

/** Genuine public initial Reno choice, followed by controlled recruitment purchases. */
export function renoBeatboxerFixture(v:PlayableRosterVersion):GameState{
 let s=createLobbyGame(4,100,F,v);const q=s.pendingInteraction;assert.ok(q?.kind==="heroChoice"&&q.optionIds.includes(H));s=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:q.interactionId,optionInstanceId:H});assert.equal(s.players[0].heroId,H);s.round=8;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
 for(const [i,p] of s.players.entries()){returnShop(s,p);if(i){p.heroId=null;p.heroPowerId=null;p.heroPowerCounters={};}p.trinketIds=[];p.trinketCounters={};p.trinketSelections={};p.board=[];p.hand=[];p.ghostHand=[];p.freeRefreshes=0;p.gold=50;p.goldSpentThisTurn=0;p.tavernTier=6;p.alive=i<2;p.health=i<2?100:0;p.eliminatedRound=undefined;}
 s=buy(s,"BG29_611");returnShop(s,s.players[0]);s=buy(s,M,false);returnShop(s,s.players[0]);const m=s.players[0].board[0];m.attack=40;m.health=40;s.players[1].board=[{...structuredClone(m),instanceId:"r305-reno-wall",poolCopies:0,attack:1,health:1}];s.lobbySystemsEnabled=true;s.systemEventId="system-event-sandglass";s=gameReducer(s,{type:"END_TURN"});assert.equal(s.phase,"combat");s.rngState=Math.imul(9,0x9e3779b1)>>>0;s=gameReducer(s,{type:"CONTINUE"});s.players[0].gold=20;s.players[0].goldSpentThisTurn=0;assert.ok(s.pendingInteraction?.kind==="trinketChoice"&&s.pendingInteraction.optionIds.includes(P));return restore(s);
}
