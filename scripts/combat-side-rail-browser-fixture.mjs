/** Synthetic legal reducer game, independent of research seed ranges or user saves. */
import assert from "node:assert/strict";
import {createGame,gameReducer} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY} from "../lib/game/client-save-storage.ts";
import {S15_V161_ROSTER_VERSION} from "../lib/game/s15-rotation-v161.ts";
const losing=process.argv.includes("--loss");
let state=createGame(123,undefined,"frostlamp-v2",S15_V161_ROSTER_VERSION);
state.lobbySystemsEnabled=false;state.systemEventId=null;
let player=state.players[0];player.heroPowerId=null;player.trinketIds=[];player.shop=[];player.spellShop=null;player.additionalSpellShop=[];player.gold=30;player.tavernTier=6;
for(const k of Object.keys(state.pool))state.pool[k]=0;
for(const k of Object.keys(state.spellPool))state.spellPool[k]=0;
state.pool.BG_LOE_077=1;
state=gameReducer(state,{type:"REFRESH_SHOP"});
state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
const held=state.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId==="BG_LOE_077");assert.ok(held);
state=gameReducer(state,{type:"PLAY_HAND_CARD",cardInstanceId:held.instanceId});
player=state.players[0];const enemy=state.players[1],body=player.board[0];
state.round=8;player.health=losing?1:40;player.armor=0;player.gold=0;
body.attack=losing?1:100;body.health=losing?1:100;
// Multiple native attack/kill events make pause/step/replay observable at 5x.
enemy.board=Array.from({length:6},(_,i)=>({...structuredClone(body),instanceId:`combat-side-rail-enemy-${i}`,poolCopies:0,attack:losing?100:1,health:losing?100:1}));
enemy.heroPowerId=null;enemy.trinketIds=[];enemy.health=40;enemy.armor=0;enemy.gold=0;enemy.shop=[];enemy.hand=[];enemy.spellShop=null;enemy.additionalSpellShop=[];
for(const loser of state.players.slice(2)){loser.alive=false;loser.health=0;loser.gold=0;loser.shop=[];loser.board=[];loser.hand=[];}
state=normalizePersistedGameState(JSON.parse(JSON.stringify(state)));assert.ok(state);
const combat=gameReducer(state,{type:"END_TURN"});assert.equal(combat.lastBattle?.resultForHuman,losing?"loss":"win");
const next=gameReducer(combat,{type:"CONTINUE"});assert.equal(next.phase,losing?"gameOver":"recruit");
console.log(JSON.stringify({key:ACTIVE_GAME_SAVE_KEY,game:state,combat,next,losing,eventCount:combat.lastBattle.events.length}));
