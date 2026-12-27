import assert from "node:assert/strict";
import {createGame,gameReducer} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY} from "../lib/game/client-save-storage.ts";
import {S15_V166_ROSTER_VERSION,S15_VOIDTOUCHED_GEOPRIESTESS_ID} from "../lib/game/s15-rotation-v166.ts";
import {S15_TEMPLE_KEEPER_ID} from "../lib/game/s15-rotation-v138.ts";
const golden=process.argv.includes("--golden");
let state;
for(let seed=1;seed<200;seed++){
  const s=createGame(seed,undefined,"frostlamp-v2",S15_V166_ROSTER_VERSION);
  if(s.pool[S15_VOIDTOUCHED_GEOPRIESTESS_ID]>0){state=s;break;}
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
buy(S15_VOIDTOUCHED_GEOPRIESTESS_ID,golden?3:1);buy(S15_TEMPLE_KEEPER_ID,1);buy("BG35_801",1);
const p=state.players[0],cook=p.board[0],source=p.board[1],target=p.board[2];
assert.equal(cook.golden,golden);assert.equal(source.definitionId,S15_TEMPLE_KEEPER_ID);
// Real generated Gems, not manufactured incoming hand cards or stats.
for(const k of ["taunt","divineShield","reborn","resilient","venomous","windfury"])target[k]=false;
p.gold=0;p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.bloodGemAttack=2;p.bloodGemHealth=3;state.round=9;
state=normalizePersistedGameState(JSON.parse(JSON.stringify(state)));assert.ok(state);
const next=gameReducer(state,{type:"ACTIVATE_MINION",sourceInstanceId:source.instanceId,targetInstanceId:target.instanceId});
const restored=normalizePersistedGameState(JSON.parse(JSON.stringify(next)));assert.ok(restored);
const n=golden?8:4;
for(const card of state.players[0].board){const after=next.players[0].board.find(c=>c.instanceId===card.instanceId);const k=card.instanceId===cook.instanceId?0:n;
  assert.deepEqual([after.attack-card.attack,after.health-card.health,after.bloodGemAttack-card.bloodGemAttack,after.bloodGemHealth-card.bloodGemHealth],[2*k,3*k,2*k,3*k]);}
console.log(JSON.stringify({key:ACTIVE_GAME_SAVE_KEY,game:state,next,restored,golden,source:source.instanceId,target:target.instanceId,priest:cook.instanceId,cardName:cook.name,gemsPerOther:n}));
