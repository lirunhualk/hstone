import assert from "node:assert/strict";
import {createLobbyGame,gameReducer} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY} from "../lib/game/client-save-storage.ts";
import {S15_V168_ROSTER_VERSION,S15_CHAMPION_ID as ID} from "../lib/game/s15-rotation-v168.ts";
const golden=process.argv.includes("--golden");
let state;
for(let seed=1;seed<=150;seed++){
  const s=createLobbyGame(seed,undefined,"frostlamp-v2",S15_V168_ROSTER_VERSION);
  if(s.systemEventId==="system-event-norgannon"&&s.activeTribes.includes("demon")){state=s;break;}
}
assert.ok(state);const choice=state.pendingInteraction;assert.ok(choice?.kind==="heroChoice");
state=gameReducer(state,{type:"RESOLVE_INTERACTION",interactionId:choice.interactionId,optionInstanceId:choice.optionIds[0]});
function shop(id,count){
  const p=state.players[0];p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.gold=30;p.tavernTier=7;
  for(const k of Object.keys(state.pool))state.pool[k]=0;
  for(const k of Object.keys(state.spellPool))state.spellPool[k]=0;
  state.pool[id]=count;state=gameReducer(state,{type:"REFRESH_SHOP"});assert.equal(state.players[0].shop.length,count);
}
shop(ID,golden?3:1);
for(let i=0;i<(golden?3:1);i++)state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
const card=state.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===ID);assert.ok(card);
assert.equal(card.golden,golden);state.round=9;
shop("BG35_801",1);state.players[0].gold=10;
state.spellPool[Object.keys(state.spellPool)[0]]=20;
state=normalizePersistedGameState(JSON.parse(JSON.stringify(state)));assert.ok(state);
const target=state.players[0].shop[0];
const played=gameReducer(state,{type:"PLAY_HAND_CARD",cardInstanceId:card.instanceId});
const current=played.players[0].shop[0],bonus=golden?24:12;
assert.equal(played.players[0].tavernMinionAttackBonus,state.players[0].tavernMinionAttackBonus+bonus);
assert.deepEqual([current.attack,current.health],[target.attack+bonus,target.health+bonus]);
const restored=normalizePersistedGameState(JSON.parse(JSON.stringify(played)));assert.ok(restored);
console.log(JSON.stringify({key:ACTIVE_GAME_SAVE_KEY,game:state,played,restored,golden,source:card.instanceId,target:target.instanceId,bonus,expectedStats:[current.attack,current.health]}));
