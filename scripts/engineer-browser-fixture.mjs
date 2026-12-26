/** A synthetic, actual native recruit flow. No user browser, saves or study seeds. */
import assert from "node:assert/strict";
import {createGame,gameReducer} from "../lib/game/engine.ts";
import {LIVE_ROSTER_VERSION} from "../lib/game/content.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY} from "../lib/game/client-save-storage.ts";
import {S15_EFFICIENT_ENGINEER_ID} from "../lib/game/s15-rotation-v135.ts";
let state;
for(let seed=1;seed<30;seed++){
  const candidate=createGame(seed,undefined,"frostlamp-v2",LIVE_ROSTER_VERSION);
  if(candidate.activeTribes.includes("dragon")){state=candidate;break;}
}
assert.ok(state);state.lobbySystemsEnabled=false;state.systemEventId=null;
function buy(id){
  const p=state.players[0];p.heroPowerId=null;p.trinketIds=[];p.shop=[];p.gold=30;p.tavernTier=6;
  for(const k of Object.keys(state.pool))state.pool[k]=0;state.pool[id]=1;
  state=gameReducer(state,{type:"REFRESH_SHOP"});assert.equal(state.players[0].shop[0]?.definitionId,id);
  state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
  return state.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===id).instanceId;
}
const engineer=buy(S15_EFFICIENT_ENGINEER_ID);state=gameReducer(state,{type:"PLAY_HAND_CARD",cardInstanceId:engineer});
let traverser=null,fighter=null;
if(!process.argv.includes("--no-target")){
  traverser=buy("s15-BG37_012");state=gameReducer(state,{type:"PLAY_HAND_CARD",cardInstanceId:traverser});
  fighter=buy("s15-BG37_009");state=gameReducer(state,{type:"PLAY_HAND_CARD",cardInstanceId:fighter});
}
state.players[0].gold=10;state.players[0].maxGold=10;state.round=10;
const normalized=normalizePersistedGameState(JSON.parse(JSON.stringify(state)));assert.ok(normalized);
console.log(JSON.stringify({key:ACTIVE_GAME_SAVE_KEY,game:normalized,engineer,traverser,fighter}));
