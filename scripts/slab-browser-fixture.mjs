import assert from "node:assert/strict";
import {createLobbyGame,gameReducer} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY} from "../lib/game/client-save-storage.ts";
import {S15_V167_ROSTER_VERSION,S15_STONE_AGE_SLAB_ID as ID} from "../lib/game/s15-rotation-v167.ts";
const golden=process.argv.includes("--golden");
let state=createLobbyGame(55,undefined,"frostlamp-v2",S15_V167_ROSTER_VERSION);
assert.equal(state.systemEventId,"system-event-norgannon");const choice=state.pendingInteraction;
assert.ok(choice?.kind==="heroChoice");state=gameReducer(state,{type:"RESOLVE_INTERACTION",interactionId:choice.interactionId,optionInstanceId:choice.optionIds[0]});
function shop(id,count){
  const p=state.players[0];p.heroPowerId=null;p.trinketIds=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.gold=30;p.tavernTier=7;
  for(const k of Object.keys(state.pool))state.pool[k]=0;
  for(const k of Object.keys(state.spellPool))state.spellPool[k]=0;
  state.pool[id]=count;state=gameReducer(state,{type:"REFRESH_SHOP"});assert.equal(state.players[0].shop.length,count);
}
shop(ID,golden?3:1);
for(let i=0;i<(golden?3:1);i++)state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
const card=state.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===ID);
assert.ok(card);state=gameReducer(state,{type:"PLAY_HAND_CARD",cardInstanceId:card.instanceId});
state.players[0].hand=state.players[0].hand.filter(c=>c.kind!=="tripleReward");
state.round=9;shop("BG35_801",1);
const p=state.players[0],source=p.board[0],target=p.shop[0];assert.equal(source.golden,golden);
state=normalizePersistedGameState(JSON.parse(JSON.stringify(state)));assert.ok(state);
const armed=gameReducer(state,{type:"ACTIVATE_MINION",sourceInstanceId:source.instanceId});assert.ok(armed.players[0].slabPurchaseBuffs);
const restored=normalizePersistedGameState(JSON.parse(JSON.stringify(armed)));assert.ok(restored);
const bought=gameReducer(restored,{type:"BUY_MINION",shopIndex:0});const actual=bought.players[0].hand.find(c=>c.instanceId===target.instanceId);
const multiplier=golden?3:2;assert.deepEqual([actual.attack,actual.health],[(target.attack+30)*multiplier,(target.health+30)*multiplier]);assert.equal(bought.players[0].slabPurchaseBuffs,undefined);
console.log(JSON.stringify({key:ACTIVE_GAME_SAVE_KEY,game:state,armed,restored,bought,golden,source:source.instanceId,target:target.instanceId,multiplier,expectedStats:[actual.attack,actual.health]}));
