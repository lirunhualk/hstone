/** Real Recruit->Combat->Recruit fixture for Plane Alignment's third Poet. */
import assert from "node:assert/strict";
import {createGame,gameReducer} from "../lib/game/engine.ts";
import {LIVE_ROSTER_VERSION} from "../lib/game/content.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY} from "../lib/game/client-save-storage.ts";
const poet="BG29_813";
let state;
for(let seed=1;seed<70;seed++){
  const candidate=createGame(seed,100,"frostlamp-v2",LIVE_ROSTER_VERSION);
  if(candidate.activeTribes.includes("dragon")){state=candidate;break;}
}
assert.ok(state);state.lobbySystemsEnabled=false;state.systemEventId=null;state.pendingInteraction=null;
for(const [index,player] of state.players.entries()){
  player.heroPowerId=null;player.trinketIds=[];player.hand=[];player.board=[];
  player.shop=[];player.spellShop=null;player.additionalSpellShop=[];player.gold=0;
  if(index>1){player.alive=false;player.health=0;player.eliminatedRound=1;}
}
function buyPlay(){
  const p=state.players[0];p.gold=15;p.tavernTier=4;p.shop=[];p.spellShop=null;
  for(const k of Object.keys(state.pool))state.pool[k]=0;
  state.pool[poet]=1;
  state=gameReducer(state,{type:"REFRESH_SHOP"});
  assert.equal(state.players[0].shop[0]?.definitionId,poet);
  state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
  const card=state.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===poet);
  assert.ok(card);
  state=gameReducer(state,{type:"PLAY_HAND_CARD",cardInstanceId:card.instanceId});
  return card.instanceId;
}
const ids=[buyPlay(),buyPlay()];
const p=state.players[0];assert.equal(p.board.length,2);
[p.board[0].attack,p.board[0].health]=[7,6];
[p.board[1].attack,p.board[1].health]=[27,26];
state.round=10;state.lobbySystemsEnabled=true;state.systemEventId="system-event-plane-alignment";
p.gold=0;p.hand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];
state=gameReducer(state,{type:"END_TURN"});
assert.equal(state.phase,"combat");assert.ok(state.players[0].alive&&state.players[1].alive);
for(const k of Object.keys(state.pool))state.pool[k]=0;
state.pool[poet]=1;
const game=normalizePersistedGameState(JSON.parse(JSON.stringify(state)));
assert.ok(game);assert.equal(game.players[0].board.length,2);
console.log(JSON.stringify({key:ACTIVE_GAME_SAVE_KEY,game,ids}));
