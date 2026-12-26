/** Synthetic actual recruit; no user save or benchmark seeds. */
import assert from "node:assert/strict";
import {createGame,gameReducer,getMinionPurchaseQuote,getTavernSpellPurchaseQuote} from "../lib/game/engine.ts";
import {LIVE_ROSTER_VERSION} from "../lib/game/content.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY} from "../lib/game/client-save-storage.ts";
import {S15_CROOKED_BANKER_ID} from "../lib/game/s15-rotation-v137.ts";
let state=createGame(1,undefined,"frostlamp-v2",LIVE_ROSTER_VERSION);
assert.ok(state.pool[S15_CROOKED_BANKER_ID]>0);
state.lobbySystemsEnabled=false;state.systemEventId=null;
const refresh=(minions,spell)=>{
  const p=state.players[0];p.heroPowerId=null;p.trinketIds=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.gold=30;p.tavernTier=4;
  for(const k of Object.keys(state.pool))state.pool[k]=0;
  for(const k of Object.keys(state.spellPool))state.spellPool[k]=0;
  state.pool[S15_CROOKED_BANKER_ID]=minions;
  if(spell)state.spellPool[spell]=1;
  state=gameReducer(state,{type:"REFRESH_SHOP"});assert.ok(state.players[0].shop.every(c=>c.definitionId===S15_CROOKED_BANKER_ID));
};
refresh(1);state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
const banker=state.players[0].hand.find(c=>c.definitionId===S15_CROOKED_BANKER_ID).instanceId;
state=gameReducer(state,{type:"PLAY_HAND_CARD",cardInstanceId:banker});
refresh(1,"tavern-spell-might-of-stormwind");
const p=state.players[0];p.gold=10;p.maxGold=10;state.round=10;
assert.ok(p.spellShop);
const minion=p.shop[0].instanceId,spell=p.spellShop.instanceId;
const prices=[getMinionPurchaseQuote(state,p.id,0).cost,getTavernSpellPurchaseQuote(state,p.id,spell).cost];
assert.deepEqual(prices,[3,2]);
const normalized=normalizePersistedGameState(JSON.parse(JSON.stringify(state)));assert.ok(normalized);
console.log(JSON.stringify({key:ACTIVE_GAME_SAVE_KEY,game:normalized,banker,minion,spell,prices}));
