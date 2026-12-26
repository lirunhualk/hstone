/** Actual synthetic recruit fixture; no user browser or save. */
import assert from "node:assert/strict";
import {createGame,gameReducer} from "../lib/game/engine.ts";
import {LIVE_ROSTER_VERSION} from "../lib/game/content.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY} from "../lib/game/client-save-storage.ts";
import {S15_OSSIFIER_ID} from "../lib/game/s15-rotation-v139.ts";
let state;
for(let seed=1;seed<50;seed++){
  const s=createGame(seed,undefined,"frostlamp-v2",LIVE_ROSTER_VERSION);
  if(s.activeTribes.includes("undead")){state=s;break;}
}
assert.ok(state);state.lobbySystemsEnabled=false;state.systemEventId=null;
let p=state.players[0];p.heroPowerId=null;p.trinketIds=[];p.gold=30;p.tavernTier=6;p.shop=[];
for(const key of Object.keys(state.pool))state.pool[key]=0;state.pool[S15_OSSIFIER_ID]=1;
state=gameReducer(state,{type:"REFRESH_SHOP"});state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
const ossifier=state.players[0].hand.find(c=>c.definitionId===S15_OSSIFIER_ID).instanceId;
state=gameReducer(state,{type:"PLAY_HAND_CARD",cardInstanceId:ossifier});
for(let i=0;i<4;i++){
  p=state.players[0];p.gold=30;p.shop=[];p.spellShop=null;p.additionalSpellShop=[];
  for(const key of Object.keys(state.spellPool))state.spellPool[key]=0;
  state.spellPool["tavern-spell-pointy-arrow"]=1;
  state=gameReducer(state,{type:"REFRESH_SHOP"});assert.equal(state.players[0].spellShop?.definitionId,"tavern-spell-pointy-arrow");
  state=gameReducer(state,{type:"BUY_TAVERN_SPELL",spellInstanceId:state.players[0].spellShop.instanceId});
}
p=state.players[0];p.gold=0;p.maxGold=10;state.round=10;
assert.equal(p.hand.length,4);assert.equal(p.board.length,1);
const game=normalizePersistedGameState(JSON.parse(JSON.stringify(state)));assert.ok(game);
console.log(JSON.stringify({key:ACTIVE_GAME_SAVE_KEY,game,ossifier}));
