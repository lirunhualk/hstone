/** Actual native shop buys/play create isolated Decoy fixture for browser QA. */
import assert from "node:assert/strict";
import {createGame,gameReducer} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY} from "../lib/game/client-save-storage.ts";
import {S15_V145_ROSTER_VERSION,S15_DECOY_CONJURER_ID} from "../lib/game/s15-rotation-v145.ts";
const fixtures=[];
for(const copies of [1,3]){
  let game=createGame(1,undefined,"frostlamp-v2",S15_V145_ROSTER_VERSION);
  game.lobbySystemsEnabled=false;game.systemEventId=null;
  function refresh(id,count){
    const p=game.players[0];p.heroPowerId=null;p.trinketIds=[];p.shop=[];p.gold=30;p.tavernTier=6;
    assert.ok(Object.hasOwn(game.pool,id));
    for(const k of Object.keys(game.pool))game.pool[k]=0;game.pool[id]=count;
    game=gameReducer(game,{type:"REFRESH_SHOP"});assert.equal(game.players[0].shop.length,count);
  }
  refresh(S15_DECOY_CONJURER_ID,copies);
  for(let i=0;i<copies;i++)game=gameReducer(game,{type:"BUY_MINION",shopIndex:0});
  const source=game.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===S15_DECOY_CONJURER_ID);assert.ok(source);
  game=gameReducer(game,{type:"PLAY_HAND_CARD",cardInstanceId:source.instanceId});
  game.players[0].hand=game.players[0].hand.filter(c=>c.kind!=="tripleReward");
  refresh("BG35_801",3);
  const p=game.players[0];p.gold=2;p.spellShop=null;p.additionalSpellShop=[];game.round=8;
  p.shop[0].attack=60;p.shop[0].health=1;p.shop[1].attack=40;p.shop[1].health=2;p.shop[2].attack=20;p.shop[2].health=250;
  const normalized=normalizePersistedGameState(JSON.parse(JSON.stringify(game)));assert.ok(normalized);
  fixtures.push({key:ACTIVE_GAME_SAVE_KEY,game:normalized,source:source.instanceId,expected:p.shop.slice(0,copies===3?2:1).map(c=>({id:c.instanceId,attack:c.attack,health:c.health,poolCopies:c.poolCopies}))});
}
console.log(JSON.stringify(fixtures));
