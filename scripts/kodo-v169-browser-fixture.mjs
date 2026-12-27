/** Native purchase/triple and controlled combat in isolated test storage. */
import assert from "node:assert/strict";
import {createLobbyGame,gameReducer} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY} from "../lib/game/client-save-storage.ts";
import {S15_V169_ROSTER_VERSION,S15_KODO_ID as ID} from "../lib/game/s15-rotation-v169.ts";
const golden=process.argv.includes("--golden");let state;
for(let i=0;i<200;i++){
  const s=createLobbyGame(1000003+i*7919,undefined,"frostlamp-v2",S15_V169_ROSTER_VERSION);
  if(s.systemEventId==="system-event-norgannon"&&s.activeTribes.includes("beast")&&s.activeTribes.includes("undead")){state=s;break;}
}
assert.ok(state);const choice=state.pendingInteraction;assert.ok(choice?.kind==="heroChoice");
state=gameReducer(state,{type:"RESOLVE_INTERACTION",interactionId:choice.interactionId,optionInstanceId:choice.optionIds[0]});
function shop(id,count){
  const p=state.players[0];p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.gold=30;p.tavernTier=7;
  for(const k of Object.keys(state.pool))state.pool[k]=0;
  for(const k of Object.keys(state.spellPool))state.spellPool[k]=0;
  state.pool[id]=count;state=gameReducer(state,{type:"REFRESH_SHOP"});
  assert.equal(state.players[0].shop.length,count);
}
function buyPlay(id,count){
  shop(id,count);for(let i=0;i<count;i++)state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
  const card=state.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===id);assert.ok(card);
  state=gameReducer(state,{type:"PLAY_HAND_CARD",cardInstanceId:card.instanceId});
  state.players[0].hand=state.players[0].hand.filter(c=>c.kind!=="tripleReward");
  return state.players[0].board.find(c=>c.definitionId===id);
}
buyPlay(ID,golden?3:1);buyPlay("BG30_125",3);buyPlay("BG35_801",1);
const p=state.players[0],kodo=p.board.find(c=>c.definitionId===ID),summoner=p.board.find(c=>c.definitionId==="BG30_125"),enemyBody=p.board.find(c=>c.definitionId==="BG35_801");
assert.equal(kodo.golden,golden);assert.equal(summoner.golden,true);
Object.assign(kodo,{attack:21,health:50,taunt:false});Object.assign(summoner,{attack:0,health:1,taunt:true,reborn:false});
p.board=[kodo,summoner];state.round=9;p.health=1000;p.armor=0;p.gold=0;p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.hand=[];
const enemy=state.players[1];
enemy.board=Array.from({length:3},(_,i)=>({...structuredClone(enemyBody),instanceId:`kodo-browser-wall-${i}`,poolCopies:0,attack:i===0?10:0,health:1000,taunt:false,cleave:i===0}));
Object.assign(enemy,{heroPowerId:null,heroPowerCounters:{},trinketIds:[],health:1000,armor:0,gold:0,shop:[],hand:[],spellShop:null,additionalSpellShop:[],frozen:false});
for(const dead of state.players.slice(2))Object.assign(dead,{alive:false,health:0,gold:0,board:[],shop:[],hand:[],spellShop:null,additionalSpellShop:[]});
state=normalizePersistedGameState(JSON.parse(JSON.stringify(state)));assert.ok(state);
const combat=gameReducer(state,{type:"END_TURN"});assert.equal(combat.phase,"combat");
const receipts=combat.lastBattle.events.filter(e=>e.type==="buff"&&e.actorInstanceId===kodo.instanceId);
const multiplier=golden?3:2;assert.equal(receipts.length,3);
assert.deepEqual(receipts.map(r=>[r.attackDelta,r.healthDelta]),Array.from({length:3},()=>[21*multiplier,50*multiplier]));
console.log(JSON.stringify({key:ACTIVE_GAME_SAVE_KEY,game:state,combat,golden,source:kodo.instanceId,multiplier,receipts:receipts.map(r=>[r.attackDelta,r.healthDelta])}));
