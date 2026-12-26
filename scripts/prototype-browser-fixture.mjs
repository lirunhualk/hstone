/** Native bought and played v148 Builder fixtures for the actual browser UI. */
import assert from "node:assert/strict";
import {createGame,gameReducer} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY} from "../lib/game/client-save-storage.ts";
import {S15_V148_ROSTER_VERSION,S15_PROTOTYPE_BUILDER_ID} from "../lib/game/s15-rotation-v148.ts";
const fixtures=[];
for(const copies of [1,3]){
  let game=createGame(0x54a00,undefined,"frostlamp-v2",S15_V148_ROSTER_VERSION);
  assert.ok(game.activeTribes.includes("mech"));
  game.lobbySystemsEnabled=false;game.systemEventId=null;game.round=9;
  function buy(id,count){
    const p=game.players[0];p.heroPowerId=null;p.trinketIds=[];p.shop=[];p.gold=30;p.tavernTier=6;
    assert.ok(Object.hasOwn(game.pool,id),id);
    for(const k of Object.keys(game.pool))game.pool[k]=0;
    game.pool[id]=count;game=gameReducer(game,{type:"REFRESH_SHOP"});
    assert.equal(game.players[0].shop.length,count);
    for(let i=0;i<count;i++)game=gameReducer(game,{type:"BUY_MINION",shopIndex:0});
    const card=game.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===id);
    assert.ok(card);
    game=gameReducer(game,{type:"PLAY_HAND_CARD",cardInstanceId:card.instanceId});
  }
  buy(S15_PROTOTYPE_BUILDER_ID,copies);buy("BG_LOE_077",1);
  const p=game.players[0],enemy=game.players[1],source=p.board[0];
  enemy.board=[p.board.pop()];enemy.board[0].attack=1;enemy.board[0].health=1;
  source.divineShield=true;source.attack=20;source.health=20;
  p.hand=[];p.gold=0;enemy.heroPowerId=null;enemy.trinketIds=[];enemy.health=40;enemy.armor=0;
  enemy.gold=0;enemy.shop=[];enemy.hand=[];enemy.spellShop=null;enemy.additionalSpellShop=[];
  for(const other of game.players.slice(2)){other.alive=false;other.health=0;other.shop=[];other.board=[];other.hand=[];other.gold=0;}
  const normalized=normalizePersistedGameState(JSON.parse(JSON.stringify(game)));assert.ok(normalized);
  fixtures.push({key:ACTIVE_GAME_SAVE_KEY,game:normalized,source:source.instanceId,golden:copies===3});
}
console.log(JSON.stringify(fixtures));
