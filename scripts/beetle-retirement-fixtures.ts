import assert from "node:assert/strict";
import {createGame,gameReducer,getTrinketDefinition,type GameState} from "../lib/game/engine.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import type {PlayableRosterVersion} from "../lib/game/content.ts";
import {buy,restore,syntheticOffer,resolve,CUBE,ORB,UNKNOWN} from "./lesser-coil-retirement-fixtures.ts";
export {restore,syntheticOffer,resolve,CUBE,ORB,UNKNOWN};
export const L="lesser-trinket-bg32-magicitem-860",G="greater-trinket-bg32-magicitem-860t",UG="greater-trinket-bg35-magicitem-816t",TRIP="lesser-trinket-bg30-magicitem-891",CLOCK="lesser-trinket-bg32-magicitem-271";
export type Mode="lesser"|"greater"|"orb"|"cube"|"unknown"|"unknownGreater"|"trip"|"clock";
export const retired=(id:string)=>[L,G].includes(id)||["BG32_MagicItem_860","BG32_MagicItem_860t"].includes(getTrinketDefinition(id).cardId);
function returnShop(s:GameState,p:GameState["players"][number]){
 const before={...s.pool},beforeSpell={...s.spellPool};
 const minions=p.shop.map(m=>({id:m.definitionId,copies:m.poolCopies})),spells=[p.spellShop,...p.additionalSpellShop].filter(x=>x!==null).map(x=>x.definitionId);
 for(const m of minions)s.pool[m.id]=(s.pool[m.id]??0)+m.copies;for(const id of spells)s.spellPool[id]=(s.spellPool[id]??0)+1;
 p.shop=[];p.spellShop=null;p.additionalSpellShop=[];
 for(const [id,count] of Object.entries(s.pool))assert.equal(count,(before[id]??0)+minions.filter(m=>m.id===id).reduce((n,m)=>n+m.copies,0));
 for(const [id,count] of Object.entries(s.spellPool))assert.equal(count,(beforeSpell[id]??0)+spells.filter(x=>x===id).length);
 assert.ok(Object.values(s.pool).every(Number.isFinite)&&Object.values(s.spellPool).every(Number.isFinite));
}
export function fixture(v:PlayableRosterVersion,round=9):GameState{
 let s=createGame(2654435766,1000,F,v);assert.ok(s.activeTribes.includes("beast"));s.round=round;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
 for(const [i,p] of s.players.entries()){returnShop(s,p);p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.trinketSelections={};p.board=[];p.hand=[];p.ghostHand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.freeRefreshes=0;p.gold=50;p.goldSpentThisTurn=0;p.tavernTier=5;p.alive=i<2;p.health=i<2?100:0;p.eliminatedRound=undefined;}
 for(const id of ["s15-BG19_010","BG28_300","BG27_005","s15-BG25_016","BG27_002","BG23_318"]) {const p=s.players[0];returnShop(s,p);s=buy(s,id);}
 const p=s.players[0],normal=p.board.find(m=>m.definitionId==="BG27_005")!;assert.ok(normal);
 for(const m of p.board){m.attack=1;m.health=1;m.taunt=true;m.divineShield=false;m.reborn=false;}
 s.players[1].board=[{...structuredClone(normal),instanceId:"r294-wall",attack:100,health:10000,taunt:true,poolCopies:0}];
 p.hand=[];p.gold=20;p.goldSpentThisTurn=0;return s;
}
export function offerCandidate(v:PlayableRosterVersion,mode:Mode,slot:number):GameState {
 const round=mode==="lesser"?5:mode==="clock"||mode==="trip"?6:8;
 let s=fixture(v,round);
 if(mode==="orb"||mode==="clock"||mode==="trip"){const id=mode==="orb"?ORB:mode==="clock"?CLOCK:TRIP;s=resolve(syntheticOffer(s,id),id);}
 s.lobbySystemsEnabled=true;s.systemEventId="system-event-sandglass";
 if(mode==="trip"){s=gameReducer(s,{type:"END_TURN"});s=gameReducer(s,{type:"CONTINUE"});assert.equal(s.round,7);assert.equal(s.pendingInteraction,null);assert.equal(s.players[0].trinketCounters[TRIP],1);}
 if(mode==="cube"||mode==="unknown"||mode==="unknownGreater"){s.rngState=Math.imul(slot,0x9e3779b1)>>>0;const id=mode==="cube"?CUBE:mode==="unknown"?UNKNOWN:UG;return resolve(syntheticOffer(s,id),id);}
 s=gameReducer(s,{type:"END_TURN"});assert.equal(s.phase,"combat");s.rngState=Math.imul(slot,0x9e3779b1)>>>0;
 s=gameReducer(s,{type:"CONTINUE"});
 // Preserve physical control combat bodies for next genuine combat (native recruitment state).
 s.players[0].gold=20;
 return s;
}
