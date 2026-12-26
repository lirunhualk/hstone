/** Actual native bought/played cards; last physical body held in hand. */
import assert from "node:assert/strict";
import {createGame,gameReducer} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY} from "../lib/game/client-save-storage.ts";
import {S15_V152_ROSTER_VERSION,S15_PATRON_GATHERER_ID} from "../lib/game/s15-rotation-v152.ts";
const fixtures=[];
for(const copies of [1,3]){
  let game=createGame(0x54a00,undefined,"frostlamp-v2",S15_V152_ROSTER_VERSION);
  game.lobbySystemsEnabled=false;game.systemEventId=null;game.round=9;
  function buy(id,count=1,play=true){
    const p=game.players[0];p.heroPowerId=null;p.trinketIds=[];p.shop=[];p.gold=30;p.tavernTier=6;
    assert.ok(Object.hasOwn(game.pool,id),id);
    for(const k of Object.keys(game.pool))game.pool[k]=0;
    game.pool[id]=count;game=gameReducer(game,{type:"REFRESH_SHOP"});
    assert.equal(game.players[0].shop.length,count);
    for(let i=0;i<count;i++)game=gameReducer(game,{type:"BUY_MINION",shopIndex:0});
    const card=game.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===id);assert.ok(card);
    if(play)game=gameReducer(game,{type:"PLAY_HAND_CARD",cardInstanceId:card.instanceId});
    return card;
  }
  buy(S15_PATRON_GATHERER_ID,copies);
  for(const id of ["BG_LOE_077","BG24_018","BG26_ICC_901","BG28_551","BGS_131"])buy(id);
  const seventh=buy("BG35_883",1,false),p=game.players[0];
  const patron=p.board.find(c=>c.definitionId===S15_PATRON_GATHERER_ID);assert.ok(patron);assert.equal(p.board.length,6);
  assert.equal(patron.effectCounters?.missionCompleted??0,0);assert.equal(patron.golden,copies===3);
  const normalized=normalizePersistedGameState(JSON.parse(JSON.stringify(game)));assert.ok(normalized);
  const stats=[...p.board,seventh].map(c=>({id:c.instanceId,attack:c.attack,health:c.health}));
  fixtures.push({key:ACTIVE_GAME_SAVE_KEY,game:normalized,source:patron.instanceId,seventh:seventh.instanceId,golden:copies===3,stats});
}
console.log(JSON.stringify(fixtures));
