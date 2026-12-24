/** Self-contained synthetic match, no user storage and no benchmark seeds. */
import assert from "node:assert/strict";
import {createGame,gameReducer} from "../lib/game/engine.ts";
import {LIVE_ROSTER_VERSION} from "../lib/game/content.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY} from "../lib/game/client-save-storage.ts";
let state;
for(let seed=0x71f100;seed<0x71f120;seed++){
  const candidate=createGame(seed,undefined,"frostlamp-v2",LIVE_ROSTER_VERSION);
  if(candidate.activeTribes.includes("demon")){state=candidate;break;}
}
assert.ok(state);
const human=state.players[0];
human.gold=30;human.tavernTier=6;human.shop=[];human.spellShop=null;human.additionalSpellShop=[];
for(const id of Object.keys(state.pool))state.pool[id]=0;
state.pool["s15-BG36_730"]=1;
for(const id of Object.keys(state.spellPool))state.spellPool[id]=0;
state.spellPool["s15-BG36_880"]=1;
state=gameReducer(state,{type:"REFRESH_SHOP"});
assert.equal(state.players[0].shop[0]?.cardId,"BG36_730");
assert.equal(state.players[0].spellShop?.cardId,"BG36_880");
state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
const card=state.players[0].hand.find(c=>c.cardId==="BG36_730");
assert.ok(card);
state=gameReducer(state,{type:"PLAY_HAND_CARD",cardInstanceId:card.instanceId});
state=gameReducer(state,{type:"BUY_TAVERN_SPELL",spellInstanceId:state.players[0].spellShop?.instanceId});
assert.ok(state.players[0].board.some(c=>c.cardId==="BG36_730"));
assert.ok(state.players[0].hand.some(c=>c.cardId==="BG36_880"));
// Also cover a bundled original without requiring any third-party card art.
state.pool["frostlamp-snow-courier"]=1;
state=gameReducer(state,{type:"REFRESH_SHOP"});
assert.equal(state.players[0].shop[0]?.cardId,"frostlamp-snow-courier");
state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
const original=state.players[0].hand.find(c=>c.cardId==="frostlamp-snow-courier");
assert.ok(original);
state=gameReducer(state,{type:"PLAY_HAND_CARD",cardInstanceId:original.instanceId});
assert.ok(state.players[0].board.some(c=>c.cardId==="frostlamp-snow-courier"));
const normalized=normalizePersistedGameState(JSON.parse(JSON.stringify(state)));
assert.ok(normalized);
console.log(JSON.stringify({key:ACTIVE_GAME_SAVE_KEY,game:normalized}));
