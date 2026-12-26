/** Synthetic native recruit flow, isolated static browser QA. */
import assert from "node:assert/strict";
import {createGame,gameReducer} from "../lib/game/engine.ts";
import {LIVE_ROSTER_VERSION} from "../lib/game/content.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY} from "../lib/game/client-save-storage.ts";
import {S15_GRAVEYARD_SKULKER_ID} from "../lib/game/s15-rotation-v142.ts";
import {S15_THUNDERING_ABOMINATION_ID} from "../lib/game/s15-rotation-v140.ts";
let state;
for(let seed=1;seed<70;seed++){
  const s=createGame(seed,undefined,"frostlamp-v2",LIVE_ROSTER_VERSION);
  if(s.activeTribes.includes("undead")&&s.pool.BG35_801>0){state=s;break;}
}
assert.ok(state);state.lobbySystemsEnabled=false;state.systemEventId=null;
function buyAndPlay(id,count=1){
  for(let i=0;i<count;i++){
    const p=state.players[0];p.heroPowerId=null;p.trinketIds=[];p.shop=[];p.gold=30;p.tavernTier=6;
    for(const k of Object.keys(state.pool))state.pool[k]=0;state.pool[id]=1;
    state=gameReducer(state,{type:"REFRESH_SHOP"});assert.equal(state.players[0].shop[0]?.definitionId,id);
    state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
  }
  const card=state.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===id);assert.ok(card);
  state=gameReducer(state,{type:"PLAY_HAND_CARD",cardInstanceId:card.instanceId});
  state.players[0].hand=state.players[0].hand.filter(c=>c.kind!=="tripleReward");
  return card.instanceId;
}
const skulker=buyAndPlay(S15_GRAVEYARD_SKULKER_ID,3),abomination=buyAndPlay(S15_THUNDERING_ABOMINATION_ID),gargoyle=buyAndPlay("s15-BG37_041"),other=buyAndPlay("BG35_801");
const ritual=state.players[0].hand.find(c=>c.definitionId==="tavern-spell-unholy-ritual"||c.definitionId==="s15-BG37_900");
assert.ok(ritual);
state=gameReducer(state,{type:"CAST_TAVERN_SPELL",cardInstanceId:ritual.instanceId,targetInstanceId:gargoyle});
state.players[0].gold=0;state.players[0].maxGold=10;state.round=10;
if(process.argv.includes("--source-last"))state=gameReducer(state,{type:"MOVE_MINION",fromIndex:0,toIndex:3});
const game=normalizePersistedGameState(JSON.parse(JSON.stringify(state)));assert.ok(game);
assert.equal(game.players[0].board.length,4);assert.ok(game.players[0].board.find(c=>c.instanceId===skulker)?.golden);
console.log(JSON.stringify({key:ACTIVE_GAME_SAVE_KEY,game,skulker,abomination,gargoyle,other}));
