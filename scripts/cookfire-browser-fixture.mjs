import assert from "node:assert/strict";
import {createGame,gameReducer} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY} from "../lib/game/client-save-storage.ts";
import {S15_V164_ROSTER_VERSION,S15_CRAFTY_COOKFIRE_ID,COOKFIRE_KEYWORD_GAINS_COUNTER,COOKFIRE_REWARD_ID} from "../lib/game/s15-rotation-v164.ts";
import {S15_TEMPLE_KEEPER_ID} from "../lib/game/s15-rotation-v138.ts";
import {S15_V165_ROSTER_VERSION} from "../lib/game/s15-rotation-v165.ts";
const golden=process.argv.includes("--golden");
const v165=process.argv.includes("--v165");
let state;
for(let seed=1;seed<200;seed++){
  const s=createGame(seed,undefined,"frostlamp-v2",v165?S15_V165_ROSTER_VERSION:S15_V164_ROSTER_VERSION);
  if(s.pool[S15_CRAFTY_COOKFIRE_ID]>0){state=s;break;}
}
assert.ok(state);state.lobbySystemsEnabled=false;state.systemEventId=null;
function buy(id,count){
  const p=state.players[0];p.heroPowerId=null;p.trinketIds=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.gold=30;p.tavernTier=6;
  for(const k of Object.keys(state.pool))state.pool[k]=0;
  for(const k of Object.keys(state.spellPool))state.spellPool[k]=0;
  state.pool[id]=count;
  state=gameReducer(state,{type:"REFRESH_SHOP"});assert.equal(state.players[0].shop.length,count);
  for(let i=0;i<count;i++)state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
  const card=state.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===id);assert.ok(card);
  state=gameReducer(state,{type:"PLAY_HAND_CARD",cardInstanceId:card.instanceId});
  state.players[0].hand=state.players[0].hand.filter(c=>c.kind!=="tripleReward");
}
buy(S15_CRAFTY_COOKFIRE_ID,golden?3:1);buy(S15_TEMPLE_KEEPER_ID,1);buy("BG35_801",1);
const p=state.players[0],cook=p.board[0],source=p.board[1],target=p.board[2];
assert.equal(cook.golden,golden);assert.equal(source.definitionId,S15_TEMPLE_KEEPER_ID);
// A saved recruit with six previously gained keywords; the actual two
// remaining gains and rewards must be produced by the UI action.
cook.effectCounters[COOKFIRE_KEYWORD_GAINS_COUNTER]=6;
for(const k of ["taunt","divineShield","reborn","resilient","venomous","windfury"])target[k]=false;
p.gold=0;p.shop=[];p.spellShop=null;p.additionalSpellShop=[];state.round=8;
state=normalizePersistedGameState(JSON.parse(JSON.stringify(state)));assert.ok(state);
const next=gameReducer(state,{type:"ACTIVATE_MINION",sourceInstanceId:source.instanceId,targetInstanceId:target.instanceId});
const restored=normalizePersistedGameState(JSON.parse(JSON.stringify(next)));assert.ok(restored);
const owned=next.players[0].board.find(c=>c.instanceId===cook.instanceId),rewards=next.players[0].hand.filter(c=>c.definitionId===COOKFIRE_REWARD_ID);
assert.equal(owned.effectCounters[COOKFIRE_KEYWORD_GAINS_COUNTER],8);assert.equal(owned.effectCounters.missionCompleted,1);
assert.equal(rewards.length,golden?2:1);
let played=null,sold=null;
if(v165){
  assert.ok(!Object.hasOwn(next.pool,COOKFIRE_REWARD_ID));
  played=gameReducer(restored,{type:"PLAY_HAND_CARD",cardInstanceId:rewards[0].instanceId});
  sold=gameReducer(played,{type:"SELL_MINION",boardIndex:played.players[0].board.findIndex(c=>c.instanceId===rewards[0].instanceId)});
  assert.ok(played.players[0].board.some(c=>c.instanceId===rewards[0].instanceId));
  assert.ok(!Object.hasOwn(sold.pool,COOKFIRE_REWARD_ID));
}

console.log(JSON.stringify({key:ACTIVE_GAME_SAVE_KEY,game:state,next,restored,golden,v165,played,sold,source:source.instanceId,target:target.instanceId,cook:cook.instanceId,cardName:cook.name,rewards:rewards.map(c=>c.instanceId)}));
