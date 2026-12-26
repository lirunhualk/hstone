/** Synthetic native recruit flow, isolated static browser QA. */
import assert from "node:assert/strict";
import {createGame,gameReducer} from "../lib/game/engine.ts";
import {LIVE_ROSTER_VERSION} from "../lib/game/content.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY} from "../lib/game/client-save-storage.ts";
import {S15_UNBOUND_TEMPEST_ID} from "../lib/game/s15-rotation-v143.ts";
let state;
for(let seed=1;seed<70;seed++){
  const s=createGame(seed,undefined,"frostlamp-v2",LIVE_ROSTER_VERSION);
  if(s.activeTribes.includes("elemental")){state=s;break;}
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
const tempest=buyAndPlay(S15_UNBOUND_TEMPEST_ID,3);
buyAndPlay("s15-BG34_856");buyAndPlay("s15-BG36_181");
function refresh(id,count=1){
  const p=state.players[0];p.shop=[];p.gold=30;p.tavernTier=6;
  for(const k of Object.keys(state.pool))state.pool[k]=0;state.pool[id]=count;
  state=gameReducer(state,{type:"REFRESH_SHOP"});
  assert.equal(state.players[0].shop.length,count);
}
refresh("s15-BG37_015");
state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
const third=state.players[0].hand.find(c=>c.definitionId==="s15-BG37_015").instanceId;
refresh("s15-BG34_856",2);
const p=state.players[0],donor=p.shop[0];donor.attack=7;donor.health=30;
p.shop[1].attack=70;p.shop[1].health=4;
p.gold=0;p.maxGold=10;state.round=10;
const game=normalizePersistedGameState(JSON.parse(JSON.stringify(state)));assert.ok(game);
assert.equal(game.players[0].board[0].effectCounters.cardPlayedProgress,2);
console.log(JSON.stringify({key:ACTIVE_GAME_SAVE_KEY,game,tempest,third,donor:donor.instanceId}));
