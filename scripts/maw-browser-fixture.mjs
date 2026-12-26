/** Native purchase/plays give a pending Maw Caster target selection. */
import assert from "node:assert/strict";
import {createGame,gameReducer} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY} from "../lib/game/client-save-storage.ts";
import {S15_V146_ROSTER_VERSION,S15_MAW_CASTER_ID} from "../lib/game/s15-rotation-v146.ts";
const fixtures=[];
const gargoyle="s15-BG37_041";
for(const copies of [1,3]){
  let game=Array.from({length:64},(_,i)=>createGame(i+1,undefined,"frostlamp-v2",S15_V146_ROSTER_VERSION)).find(g=>g.pool[S15_MAW_CASTER_ID]>0);
  assert.ok(game);
  game.lobbySystemsEnabled=false;game.systemEventId=null;
  function buy(id,count){
    const p=game.players[0];p.heroPowerId=null;p.trinketIds=[];p.shop=[];p.gold=30;p.tavernTier=6;
    assert.ok(Object.hasOwn(game.pool,id),id);
    for(const k of Object.keys(game.pool))game.pool[k]=0;game.pool[id]=count;
    game=gameReducer(game,{type:"REFRESH_SHOP"});assert.equal(game.players[0].shop.length,count);
    for(let i=0;i<count;i++)game=gameReducer(game,{type:"BUY_MINION",shopIndex:0});
    return game.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===id);
  }
  function play(id,count=1){const card=buy(id,count);assert.ok(card);game=gameReducer(game,{type:"PLAY_HAND_CARD",cardInstanceId:card.instanceId});return card;}
  const victim=play(gargoyle),nonUndead=play("BG_LOE_077");
  const source=buy(S15_MAW_CASTER_ID,copies);assert.ok(source);
  game.pool[gargoyle]=4;
  // The victim itself is always a legal available pool option. Repeat it only twice.
  game.players[0].hand=game.players[0].hand.filter(c=>c.kind==="minion");
  game=gameReducer(game,{type:"PLAY_HAND_CARD",cardInstanceId:source.instanceId});
  game.round=9;assert.equal(game.pendingInteraction?.kind,"target");
  assert.equal(game.pendingInteraction?.repetitions,copies===3?2:1);
  assert.deepEqual(game.pendingInteraction.optionInstanceIds,[victim.instanceId]);
  const normalized=normalizePersistedGameState(JSON.parse(JSON.stringify(game)));assert.ok(normalized);
  fixtures.push({key:ACTIVE_GAME_SAVE_KEY,game:normalized,source:source.instanceId,victim:victim.instanceId,nonUndead:nonUndead.instanceId,discoveries:copies===3?2:1});
}
console.log(JSON.stringify(fixtures));
