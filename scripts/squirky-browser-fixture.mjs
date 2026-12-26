/** Isolated real reducer recruitment and purchases; no user save or spent benchmark seed. */
import assert from "node:assert/strict";
import {createGame,gameReducer} from "../lib/game/engine.ts";
import {S15_V157_ROSTER_VERSION,S15_SQUIRKY_ID} from "../lib/game/s15-rotation-v157.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY} from "../lib/game/client-save-storage.ts";
const copies=process.argv.includes("--golden")?3:1;
let state=Array.from({length:40},(_,i)=>createGame(157+i,undefined,"frostlamp-v2",S15_V157_ROSTER_VERSION)).find(s=>s.pool[S15_SQUIRKY_ID]>0);
assert.ok(state);
state.lobbySystemsEnabled=false;state.systemEventId=null;
const refresh=(minions,spell)=>{
  const p=state.players[0];p.heroPowerId=null;p.trinketIds=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.gold=30;p.tavernTier=6;
  for(const k of Object.keys(state.pool))state.pool[k]=0;
  for(const k of Object.keys(state.spellPool))state.spellPool[k]=0;
  if(minions)state.pool[S15_SQUIRKY_ID]=minions;
  if(spell)state.spellPool[spell]=1;
  state=gameReducer(state,{type:"REFRESH_SHOP"});
};
refresh(copies);for(let i=0;i<copies;i++)state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
const source=state.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===S15_SQUIRKY_ID).instanceId;
state=gameReducer(state,{type:"PLAY_HAND_CARD",cardInstanceId:source});
state.players[0].hand=state.players[0].hand.filter(c=>c.kind!=="tripleReward");
for(const spell of ["tavern-spell-pointy-arrow","tavern-spell-pointy-arrow","tavern-spell-tavern-coin"]){
  refresh(0,spell);assert.equal(state.players[0].spellShop.definitionId,spell);
  state=gameReducer(state,{type:"BUY_TAVERN_SPELL",spellInstanceId:state.players[0].spellShop.instanceId});
}
if(process.argv.includes("--shop-target"))refresh(1);
state.round=10;const p=state.players[0];p.gold=0;p.maxGold=10;
const normalized=normalizePersistedGameState(JSON.parse(JSON.stringify(state)));assert.ok(normalized);
console.log(JSON.stringify({key:ACTIVE_GAME_SAVE_KEY,game:normalized,source,first:p.hand[0].instanceId,second:p.hand[1].instanceId,coin:p.hand[2].instanceId,shopTarget:p.shop[0]?.instanceId??null,bonus:copies===3?6:3}));
