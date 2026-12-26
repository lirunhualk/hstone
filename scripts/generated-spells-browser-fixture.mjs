/** Real Battlecry generation; browser casts and refreshes through public UI. */
import assert from "node:assert/strict";
import {createGame,gameReducer} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY} from "../lib/game/client-save-storage.ts";
import {S15_V150_ROSTER_VERSION,S15_BLOOD_GEM_BARRAGE_ID} from "../lib/game/s15-rotation-v150.ts";
let game;
for(let seed=0x54a00;seed<0x54b00;seed++){
 game=createGame(seed,undefined,"frostlamp-v2",S15_V150_ROSTER_VERSION);
 if(game.pool.BG34_683>0)break;
}
assert.ok(game.pool.BG34_683>0);
game.lobbySystemsEnabled=false;game.systemEventId=null;game.round=9;
const p=game.players[0];p.heroPowerId=null;p.trinketIds=[];p.shop=[];p.gold=30;p.tavernTier=6;
for(const k of Object.keys(game.pool))game.pool[k]=0;
game.pool.BG34_683=1;game=gameReducer(game,{type:"REFRESH_SHOP"});
assert.equal(game.players[0].shop.length,1);
game=gameReducer(game,{type:"BUY_MINION",shopIndex:0});
const minion=game.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId==="BG34_683");assert.ok(minion);
game=gameReducer(game,{type:"PLAY_HAND_CARD",cardInstanceId:minion.instanceId});
const card=game.players[0].hand.find(c=>c.definitionId===S15_BLOOD_GEM_BARRAGE_ID);
assert.ok(card);assert.equal(card.tier,4);
game.players[0].gold=10;game.players[0].bloodGemAttack=4;game.players[0].bloodGemHealth=6;
game.pool.BG34_683=15;
const normalized=normalizePersistedGameState(JSON.parse(JSON.stringify(game)));assert.ok(normalized);
console.log(JSON.stringify({key:ACTIVE_GAME_SAVE_KEY,game:normalized,card:card.instanceId}));
