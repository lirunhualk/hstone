/** Synthetic native recruit flow, isolated static browser QA. */
import assert from "node:assert/strict";
import {createGame,gameReducer} from "../lib/game/engine.ts";
import {LIVE_ROSTER_VERSION} from "../lib/game/content.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY} from "../lib/game/client-save-storage.ts";
import {S15_SCARETAKER_ID} from "../lib/game/s15-rotation-v141.ts";
import {S15_OSSIFIER_ID} from "../lib/game/s15-rotation-v139.ts";
let state;
for(let seed=1;seed<70;seed++){
  const s=createGame(seed,undefined,"frostlamp-v2",LIVE_ROSTER_VERSION);
  if(s.activeTribes.includes("undead")&&s.pool.BG35_801>0){state=s;break;}
}
assert.ok(state);state.lobbySystemsEnabled=false;state.systemEventId=null;
function buyAndPlay(id,count=1){
  for(let i=0;i<count;i++){
    const p=state.players[0];p.heroPowerId=null;p.trinketIds=[];p.shop=[];p.gold=30;p.tavernTier=6;
    for(const k of Object.keys(state.pool))state.pool[k]=0;state.pool[id]=1;
    state=gameReducer(state,{type:"REFRESH_SHOP"});assert.equal(state.players[0].shop[0]?.definitionId,id);
    state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
  }
  const card=state.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===id);assert.ok(card);
  state=gameReducer(state,{type:"PLAY_HAND_CARD",cardInstanceId:card.instanceId});
  state.players[0].hand=state.players[0].hand.filter(c=>c.kind!=="tripleReward");
  return card.instanceId;
}
const scare=buyAndPlay(S15_SCARETAKER_ID,3),ossifier=buyAndPlay(S15_OSSIFIER_ID),gargoyle=buyAndPlay("s15-BG37_041"),other=buyAndPlay("BG35_801");
state.players[0].gold=1;state.players[0].maxGold=10;state.round=10;
const game=normalizePersistedGameState(JSON.parse(JSON.stringify(state)));assert.ok(game);
assert.equal(game.players[0].board.length,4);assert.ok(game.players[0].board[0].golden);
console.log(JSON.stringify({key:ACTIVE_GAME_SAVE_KEY,game,scare,ossifier,gargoyle,other}));
