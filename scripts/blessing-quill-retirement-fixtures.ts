import assert from "node:assert/strict";
import {createGame,gameReducer,getTrinketDefinition,type GameState} from "../lib/game/engine.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import type {PlayableRosterVersion} from "../lib/game/content.ts";
import {buy,restore,syntheticOffer,resolve,CUBE,ORB,UNKNOWN} from "./lesser-coil-retirement-fixtures.ts";
import {UG,TRIP,CLOCK} from "./beetle-retirement-fixtures.ts";
export {restore,syntheticOffer,resolve,CUBE,ORB,UNKNOWN,UG,TRIP,CLOCK};
export const B="lesser-trinket-bg32-magicitem-894",Q="greater-trinket-bg30-magicitem-410t2",S="s15-tavern-spell-natural-blessing";
export const retired=(id:string)=>["BG32_MagicItem_894","BG30_MagicItem_410t2"].includes(getTrinketDefinition(id).cardId);
export type Mode="lesser"|"greater"|"orb"|"cube"|"unknown"|"unknownGreater"|"trip"|"clock";
function returnShop(s:GameState,p:GameState["players"][number]){
 const before={...s.pool},beforeSpell={...s.spellPool};
 const minions=p.shop.map(m=>({id:m.definitionId,copies:m.poolCopies})),spells=[p.spellShop,...p.additionalSpellShop].filter(x=>x!==null).map(x=>x.definitionId);
 for(const m of minions)s.pool[m.id]=(s.pool[m.id]??0)+m.copies;for(const id of spells)s.spellPool[id]=(s.spellPool[id]??0)+1;
 p.shop=[];p.spellShop=null;p.additionalSpellShop=[];
 for(const [id,count] of Object.entries(s.pool))assert.equal(count,(before[id]??0)+minions.filter(m=>m.id===id).reduce((n,m)=>n+m.copies,0));
 for(const [id,count] of Object.entries(s.spellPool))assert.equal(count,(beforeSpell[id]??0)+spells.filter(x=>x===id).length);
 assert.ok(Object.values(s.pool).every(Number.isFinite)&&Object.values(s.spellPool).every(Number.isFinite));
}
const cache=new Map<string,GameState>();
export function fixture(v:PlayableRosterVersion,round=9):GameState{
 const key=v+":"+round,prior=cache.get(key);if(prior)return structuredClone(prior);
 let s=createGame(2,1000,F,v);assert.ok(s.activeTribes.includes("murloc")&&s.activeTribes.includes("quilboar"));s.round=round;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
 for(const [i,p] of s.players.entries()){returnShop(s,p);p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.trinketSelections={};p.board=[];p.hand=[];p.ghostHand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.freeRefreshes=0;p.gold=50;p.goldSpentThisTurn=0;p.tavernTier=5;p.alive=i<2;p.health=i<2?100:0;p.eliminatedRound=undefined;}
 for(const id of ["BG32_330","BG22_202","s15-BG32_860","BG20_100","s15-BG20_101","s15-BG33_886"]){returnShop(s,s.players[0]);s=buy(s,id);}
 const p=s.players[0];p.hand=[];returnShop(s,p);s=buy(s,"s15-BG32_860",false);
 for(const m of s.players[0].board){m.attack=1;m.health=1;m.taunt=true;m.divineShield=false;m.reborn=false;}
 const body=s.players[0].board.find(m=>m.definitionId==="BG22_202")!;
 s.players[1].board=[{...structuredClone(body),instanceId:"r299-wall",attack:100,health:10000,taunt:true,poolCopies:0}];
 s.players[0].gold=20;s.players[0].goldSpentThisTurn=0;cache.set(key,structuredClone(s));return s;
}
export function offerCandidate(v:PlayableRosterVersion,mode:Mode,slot:number):GameState{
 const round=mode==="lesser"?5:mode==="clock"||mode==="trip"||mode==="cube"||mode==="unknown"?6:8;
 let s=fixture(v,round);
 if(mode==="orb"||mode==="clock"||mode==="trip"){const id=mode==="orb"?ORB:mode==="clock"?CLOCK:TRIP;s=resolve(syntheticOffer(s,id),id);}
 s.lobbySystemsEnabled=true;s.systemEventId="system-event-sandglass";
 if(mode==="trip"){s=gameReducer(s,{type:"END_TURN"});s=gameReducer(s,{type:"CONTINUE"});assert.equal(s.round,7);assert.equal(s.pendingInteraction,null);assert.equal(s.players[0].trinketCounters[TRIP],1);}
 if(mode==="cube"||mode==="unknown"||mode==="unknownGreater"){s.rngState=Math.imul(slot,0x9e3779b1)>>>0;const id=mode==="cube"?CUBE:mode==="unknown"?UNKNOWN:UG;return resolve(syntheticOffer(s,id),id);}
 s=gameReducer(s,{type:"END_TURN"});assert.equal(s.phase,"combat");s.rngState=Math.imul(slot,0x9e3779b1)>>>0;
 s=gameReducer(s,{type:"CONTINUE"});s.players[0].gold=20;return s;
}
