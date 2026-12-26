/** v151 retained mixed-pool trinket generates versioned Butchering despite
 * the ordinary Avenge source's removal. Fixture uses the native trinket choice reducer; browser selects and targets the spell. */
import assert from "node:assert/strict";
import {createGame,gameReducer,getTrinketDefinition} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY} from "../lib/game/client-save-storage.ts";
import {S15_V151_ROSTER_VERSION,S15_V151_RETIRED_MINION_IDS} from "../lib/game/s15-rotation-v151.ts";
let game;
for(let seed=0x54a00;seed<0x54b00;seed++){
 game=createGame(seed,undefined,"frostlamp-v2",S15_V151_ROSTER_VERSION);
 if(game.pool.BG25_013>0&&game.pool.BG25_001>0)break;
}
assert.ok(game.pool.BG25_013>0&&game.pool.BG25_001>0);
game.round=9;
function buy(id){
 const p=game.players[0];p.heroPowerId=null;p.trinketIds=[];p.shop=[];p.gold=30;p.tavernTier=6;
 for(const key of Object.keys(game.pool))game.pool[key]=0;
 game.pool[id]=1;game=gameReducer(game,{type:"REFRESH_SHOP"});
 assert.equal(game.players[0].shop.length,1);game=gameReducer(game,{type:"BUY_MINION",shopIndex:0});
 const minion=game.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===id);assert.ok(minion);
 game=gameReducer(game,{type:"PLAY_HAND_CARD",cardInstanceId:minion.instanceId});
 return minion.instanceId;
}
const target=buy("BG25_013"),survivor=buy("BG25_001");const p=game.players[0];
p.gold=20;p.hand=[];p.trinketIds=[];
const id="greater-trinket-bg30-magicitem-406",trinket=getTrinketDefinition(id);
game.pendingInteraction={kind:"trinketChoice",interactionId:"v151-choice",playerId:p.id,sourceInstanceId:"v151-source",trinketTier:trinket.tier,optionIds:[id]};
game=gameReducer(game,{type:"RESOLVE_INTERACTION",interactionId:"v151-choice",optionInstanceId:id});
const card=game.players[0].hand.find(c=>c.definitionId==="s15-BG28_604");assert.ok(card&&card.kind==="tavernSpell");assert.equal(card.cost,3);
assert.ok(S15_V151_RETIRED_MINION_IDS.every(id=>!Object.hasOwn(game.pool,id)));
const normalized=normalizePersistedGameState(JSON.parse(JSON.stringify(game)));assert.ok(normalized);
console.log(JSON.stringify({key:ACTIVE_GAME_SAVE_KEY,game:normalized,target,survivor,card:card.instanceId,trinket:id,retired:S15_V151_RETIRED_MINION_IDS}));
