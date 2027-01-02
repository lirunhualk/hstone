import assert from "node:assert/strict";
import {createGame,gameReducer,type GameState} from "../lib/game/engine.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import type {PlayableRosterVersion} from "../lib/game/content.ts";
import {buy,restore,resolve,syntheticOffer} from "./lesser-coil-retirement-fixtures.ts";
export {restore,resolve,syntheticOffer};
export const B="lesser-trinket-bg30-magicitem-973",A="greater-trinket-bg35-magicitem-701",R="s15-BG19_010",H="s15-BG26_800";
export function returnShop(s:GameState,p:GameState["players"][number]){
 const before={...s.pool},beforeSpell={...s.spellPool},minions=p.shop.map(m=>({id:m.definitionId,copies:m.poolCopies})),spells=[p.spellShop,...p.additionalSpellShop].filter(x=>x!==null).map(x=>x.definitionId);
 for(const m of minions)s.pool[m.id]=(s.pool[m.id]??0)+m.copies;for(const id of spells)s.spellPool[id]=(s.spellPool[id]??0)+1;
 p.shop=[];p.spellShop=null;p.additionalSpellShop=[];
 for(const [id,count] of Object.entries(s.pool))assert.equal(count,(before[id]??0)+minions.filter(m=>m.id===id).reduce((n,m)=>n+m.copies,0));for(const [id,count] of Object.entries(s.spellPool))assert.equal(count,(beforeSpell[id]??0)+spells.filter(x=>x===id).length);
 assert.ok(Object.values(s.pool).every(Number.isFinite)&&Object.values(s.spellPool).every(Number.isFinite));
}
const cache=new Map<string,GameState>();
export function fixture(v:PlayableRosterVersion,round=8):GameState{
 const key=v+":"+round,prior=cache.get(key);if(prior)return structuredClone(prior);
 let s=createGame(1013904242,1000,F,v);assert.ok(s.activeTribes.includes("beast"));s.round=round;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
 for(const [i,p] of s.players.entries()){returnShop(s,p);p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.trinketSelections={};p.board=[];p.hand=[];p.ghostHand=[];p.freeRefreshes=0;p.gold=50;p.goldSpentThisTurn=0;p.tavernTier=6;p.alive=i<2;p.health=i<2?100:0;p.eliminatedRound=undefined;}
 s=buy(s,R);returnShop(s,s.players[0]);s=buy(s,H,false);returnShop(s,s.players[0]);
 const p=s.players[0],m=p.board[0];m.attack=1;m.health=1;m.taunt=true;m.divineShield=false;m.reborn=false;
 s.players[1].board=[{...structuredClone(m),instanceId:"r300-wall",definitionId:m.definitionId,attack:100,health:10000,taunt:true,poolCopies:0}];
 p.gold=20;p.goldSpentThisTurn=0;s=restore(s);cache.set(key,structuredClone(s));return s;
}
export function offerCandidate(v:PlayableRosterVersion,kind:"bait"|"anklet",slot:number):GameState{
 let s=fixture(v,kind==="bait"?5:8);s.lobbySystemsEnabled=true;s.systemEventId="system-event-sandglass";
 s=gameReducer(s,{type:"END_TURN"});assert.equal(s.phase,"combat");s.rngState=Math.imul(slot,0x9e3779b1)>>>0;s=gameReducer(s,{type:"CONTINUE"});s.players[0].gold=20;return restore(s);
}
