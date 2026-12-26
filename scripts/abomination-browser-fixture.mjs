/** Synthetic isolated browser save using real purchases and card-play actions. */
import assert from "node:assert/strict";
import {createGame,gameReducer} from "../lib/game/engine.ts";
import {LIVE_ROSTER_VERSION} from "../lib/game/content.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY} from "../lib/game/client-save-storage.ts";
import {S15_OSSIFIER_ID} from "../lib/game/s15-rotation-v139.ts";
import {S15_THUNDERING_ABOMINATION_ID} from "../lib/game/s15-rotation-v140.ts";
let state;
for(let seed=1;seed<50;seed++){
  const s=createGame(seed,undefined,"frostlamp-v2",LIVE_ROSTER_VERSION);
  if(s.activeTribes.includes("undead")&&s.pool.BG35_801>0){state=s;break;}
}
assert.ok(state);state.lobbySystemsEnabled=false;state.systemEventId=null;
let p=state.players[0];p.heroPowerId=null;p.trinketIds=[];p.gold=30;p.tavernTier=6;p.shop=[];
for(const [id,count] of [[S15_THUNDERING_ABOMINATION_ID,1],[S15_OSSIFIER_ID,3],["BG35_801",1]]){
  for(let i=0;i<count;i++){
    p=state.players[0];p.gold=30;p.shop=[];
    for(const key of Object.keys(state.pool))state.pool[key]=0;
    state.pool[id]=1;
    state=gameReducer(state,{type:"REFRESH_SHOP"});assert.equal(state.players[0].shop[0]?.definitionId,id);
    state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
  }
  const card=state.players[0].hand.find(c=>c.definitionId===id);
  assert.ok(card);
  state=gameReducer(state,{type:"PLAY_HAND_CARD",cardInstanceId:card.instanceId});
  state.players[0].hand=state.players[0].hand.filter(c=>c.kind!=="tripleReward");
}
assert.equal(state.players[0].board.length,3);
const watcher=state.players[0].board[0],ossifier=state.players[0].board[1];
assert.equal(watcher.definitionId,S15_THUNDERING_ABOMINATION_ID);assert.deepEqual([watcher.attack,watcher.health],[5,9]);
assert.equal(ossifier.definitionId,S15_OSSIFIER_ID);assert.ok(ossifier.golden);
for(let i=0;i<4;i++){
  p=state.players[0];p.gold=30;p.shop=[];p.spellShop=null;p.additionalSpellShop=[];
  for(const key of Object.keys(state.spellPool))state.spellPool[key]=0;
  state.spellPool["tavern-spell-pointy-arrow"]=1;
  state=gameReducer(state,{type:"REFRESH_SHOP"});assert.equal(state.players[0].spellShop?.definitionId,"tavern-spell-pointy-arrow");
  state=gameReducer(state,{type:"BUY_TAVERN_SPELL",spellInstanceId:state.players[0].spellShop.instanceId});
}
p=state.players[0];p.gold=0;p.maxGold=10;state.round=10;
assert.equal(p.hand.length,4);
const game=normalizePersistedGameState(JSON.parse(JSON.stringify(state)));assert.ok(game);
console.log(JSON.stringify({key:ACTIVE_GAME_SAVE_KEY,game,ossifier:ossifier.instanceId,watcher:watcher.instanceId}));
