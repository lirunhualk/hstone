/** Synthetic native recruitment and purchases, not any user's save. */
import assert from "node:assert/strict";
import {createGame,gameReducer} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY} from "../lib/game/client-save-storage.ts";
import {S15_V158_ROSTER_VERSION,S15_MANGLED_BANDIT_ID} from "../lib/game/s15-rotation-v158.ts";
const golden=process.argv.includes("--golden");
let state=createGame(3,undefined,"frostlamp-v2",S15_V158_ROSTER_VERSION);
assert.ok(state.pool[S15_MANGLED_BANDIT_ID]>0);state.lobbySystemsEnabled=false;state.systemEventId=null;
function refresh(minions,spell){
 const p=state.players[0];p.heroPowerId=null;p.trinketIds=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.gold=30;p.tavernTier=6;
 for(const k of Object.keys(state.pool))state.pool[k]=0;
 for(const k of Object.keys(state.spellPool))state.spellPool[k]=0;
 if(minions)state.pool[S15_MANGLED_BANDIT_ID]=minions;
 if(spell)state.spellPool[spell]=1;
 state=gameReducer(state,{type:"REFRESH_SHOP"});
}
refresh(golden?3:1);
for(let i=0;i<(golden?3:1);i++)state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
const source=state.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===S15_MANGLED_BANDIT_ID).instanceId;
state=gameReducer(state,{type:"PLAY_HAND_CARD",cardInstanceId:source});
state.players[0].hand=state.players[0].hand.filter(c=>c.kind!=="tripleReward");
for(const id of ["tavern-spell-pointy-arrow","tavern-spell-pointy-arrow","tavern-spell-tavern-coin"]){
 refresh(0,id);assert.equal(state.players[0].spellShop.definitionId,id);
 state=gameReducer(state,{type:"BUY_TAVERN_SPELL",spellInstanceId:state.players[0].spellShop.instanceId});
}
state.round=10;const p=state.players[0];p.gold=10;p.maxGold=10;p.bloodGemAttack=3;p.bloodGemHealth=4;
const game=normalizePersistedGameState(JSON.parse(JSON.stringify(state)));assert.ok(game);
assert.equal(game.players[0].board[0].golden,golden);
console.log(JSON.stringify({key:ACTIVE_GAME_SAVE_KEY,game,source,first:p.hand[0].instanceId,second:p.hand[1].instanceId,coin:p.hand[2].instanceId,gems:golden?6:3}));
