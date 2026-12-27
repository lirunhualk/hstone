/** Isolated old v170 native buy/triple/freeze fixture and new roster identity. */
import assert from "node:assert/strict";
import {createGame,gameReducer} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY} from "../lib/game/client-save-storage.ts";
import {S15_V170_ROSTER_VERSION} from "../lib/game/s15-rotation-v170.ts";
import {S15_V171_ROSTER_VERSION,S15_V171_RETIRED_MINION_IDS} from "../lib/game/s15-rotation-v171.ts";
let game;
for(let i=0;i<100;i++){const s=createGame(0x17100+i*65537,undefined,"frostlamp-v2",S15_V170_ROSTER_VERSION);if(s.pool.BG25_041>0&&s.pool.BG26_162>0){game=s;break;}}
assert.ok(game);game.round=9;
function shop(id,count){const p=game.players[0];Object.assign(p,{heroPowerId:null,heroPowerCounters:{},trinketIds:[],shop:[],spellShop:null,additionalSpellShop:[],gold:30,tavernTier:6,frozen:false});for(const k of Object.keys(game.pool))game.pool[k]=0;for(const k of Object.keys(game.spellPool))game.spellPool[k]=0;game.pool[id]=count;game=gameReducer(game,{type:"REFRESH_SHOP"});assert.equal(game.players[0].shop.length,count);assert.ok(game.players[0].shop.every(c=>c.definitionId===id));}
shop("BG25_041",3);for(let i=0;i<3;i++)game=gameReducer(game,{type:"BUY_MINION",shopIndex:0});
const card=game.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId==="BG25_041");assert.ok(card?.golden);game=gameReducer(game,{type:"PLAY_HAND_CARD",cardInstanceId:card.instanceId});
shop("BG26_162",1);game=gameReducer(game,{type:"TOGGLE_FREEZE"});assert.equal(game.players[0].frozen,true);game.players[0].gold=10;
const source=game.players[0].board.find(c=>c.definitionId==="BG25_041"),frozen=game.players[0].shop[0];assert.ok(source?.golden&&frozen?.definitionId==="BG26_162");
const saved=normalizePersistedGameState(JSON.parse(JSON.stringify(game)));assert.ok(saved);
console.log(JSON.stringify({key:ACTIVE_GAME_SAVE_KEY,game:saved,source:source.instanceId,frozen:frozen.instanceId,retired:S15_V171_RETIRED_MINION_IDS,oldVersion:S15_V170_ROSTER_VERSION,newVersion:S15_V171_ROSTER_VERSION}));
