/** Native purchases/plays produce one ordinary and one Golden Reef menu. */
import assert from "node:assert/strict";
import {createGame,gameReducer} from "../lib/game/engine.ts";
import {AiTrainingEnvironment} from "../lib/game/ai-training-environment.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY} from "../lib/game/client-save-storage.ts";
import {S15_V147_ROSTER_VERSION,S15_REEF_EXPLORER_ID} from "../lib/game/s15-rotation-v147.ts";
const fixtures=[];
for(const copies of [1,3]){
  let game=createGame(0x54a00,undefined,"frostlamp-v2",S15_V147_ROSTER_VERSION);
  assert.deepEqual(game.activeTribes,["beast","mech","murloc","dragon","naga"]);
  game.lobbySystemsEnabled=false;game.systemEventId=null;
  function buy(id,count){
    const p=game.players[0];p.heroPowerId=null;p.trinketIds=[];p.shop=[];p.gold=30;p.tavernTier=6;
    assert.ok(Object.hasOwn(game.pool,id),id);
    for(const k of Object.keys(game.pool))game.pool[k]=0;
    game.pool[id]=count;game=gameReducer(game,{type:"REFRESH_SHOP"});
    assert.equal(game.players[0].shop.length,count);
    for(let i=0;i<count;i++)game=gameReducer(game,{type:"BUY_MINION",shopIndex:0});
    const card=game.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===id);
    assert.ok(card);return card;
  }
  for(const id of ["BG27_004","BG34_630"]){
    const c=buy(id,1);game=gameReducer(game,{type:"PLAY_HAND_CARD",cardInstanceId:c.instanceId});
  }
  const source=buy(S15_REEF_EXPLORER_ID,copies);
  game.players[0].hand=game.players[0].hand.filter(c=>c.instanceId===source.instanceId);
  game.players[0].tavernTier=4;
  for(const id of ["BG26_146","BG29_611","BG32_330","BG33_140","BG34_630","BG35_801"])game.pool[id]=3;
  game.round=9;
  const training=structuredClone(game);for(const p of training.players)p.isHuman=false;
  const env=AiTrainingEnvironment.fromHeadlessState(training,0);
  const legal=env.legalActions().find(a=>a.type==="PLAY_HAND_CARD"&&a.source?.zone==="hand");
  assert.ok(legal);const played=env.step(legal.token);assert.ok(played.accepted);
  const observed=played.observation.own.pendingInteraction;
  assert.equal(observed?.kind,"discover");assert.deepEqual(observed?.filter?.uncontrolledTribes,["mech","murloc"]);
  const choices=played.legalActions.filter(a=>a.type==="RESOLVE_INTERACTION");
  assert.equal(choices.length,3);assert.doesNotMatch(JSON.stringify(choices),/sourceInstanceId|optionInstanceId|rngState|spellPool/);
  assert.ok(env.step(choices[0].token).accepted);
  game=gameReducer(game,{type:"PLAY_HAND_CARD",cardInstanceId:source.instanceId});
  assert.equal(game.pendingInteraction?.kind,"discover");
  assert.deepEqual(game.pendingInteraction.filter.uncontrolledTribes,["mech","murloc"]);
  assert.equal(game.pendingInteraction.remainingDiscoveries,copies===3?2:1);
  const normalized=normalizePersistedGameState(JSON.parse(JSON.stringify(game)));assert.ok(normalized);
  fixtures.push({key:ACTIVE_GAME_SAVE_KEY,game:normalized,source:source.instanceId,discoveries:copies===3?2:1});
}
console.log(JSON.stringify(fixtures));
