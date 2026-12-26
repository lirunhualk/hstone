/** Isolated synthetic save: two owned Crawler copies, third in actual shop. */
import assert from "node:assert/strict";
import {createGame,gameReducer} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY} from "../lib/game/client-save-storage.ts";
import {S15_CRYPT_CRAWLER_ID,CRAWLER_DEATHS_COUNTER} from "../lib/game/s15-rotation-v122.ts";
import {S15_V143_ROSTER_VERSION} from "../lib/game/s15-rotation-v143.ts";
import {S15_V144_ROSTER_VERSION} from "../lib/game/s15-rotation-v144.ts";
const id=S15_CRYPT_CRAWLER_ID;
const fixtures=[];
for(const version of [S15_V143_ROSTER_VERSION,S15_V144_ROSTER_VERSION]){
  let state;
  for(let seed=1;seed<70;seed++){
    const s=createGame(seed,undefined,"frostlamp-v2",version);
    if(s.pool[id]>0){state=s;break;}
  }
  assert.ok(state);state.lobbySystemsEnabled=false;state.systemEventId=null;
  function refresh(count){
    const p=state.players[0];p.heroPowerId=null;p.trinketIds=[];p.shop=[];p.gold=30;p.tavernTier=3;
    for(const k of Object.keys(state.pool))state.pool[k]=0;
    state.pool[id]=count;
    state=gameReducer(state,{type:"REFRESH_SHOP"});
    assert.equal(state.players[0].shop.length,count);
  }
  refresh(2);
  for(let i=0;i<2;i++){
    state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
    const source=state.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===id);
    assert.ok(source);
    state=gameReducer(state,{type:"PLAY_HAND_CARD",cardInstanceId:source.instanceId});
  }
  refresh(1);
  const p=state.players[0];p.gold=3;state.round=9;
  p.board[0].effectCounters={[CRAWLER_DEATHS_COUNTER]:13};
  p.board[0].description=p.board[0].description.replace("还剩15个","还剩2个");
  const game=normalizePersistedGameState(JSON.parse(JSON.stringify(state)));assert.ok(game);
  fixtures.push({key:ACTIVE_GAME_SAVE_KEY,game,id,ids:p.board.map(c=>c.instanceId),
    expectedProgress:version===S15_V144_ROSTER_VERSION?13:0});
}
console.log(JSON.stringify(fixtures));
