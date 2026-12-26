/** Native v149 golden Forager, held Scout, opposing Boom opening pulses,
 * registry-generated Boon, and Automaton Portrait for a real browser battle. */
import assert from "node:assert/strict";
import {createGame,gameReducer,ACTIVE_TRINKET_DEFINITIONS} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY} from "../lib/game/client-save-storage.ts";
import {getTavernSpellDefinition} from "../lib/game/tavern-spells.ts";
import {S15_V149_ROSTER_VERSION,S15_V149_RETIRED_TAVERN_SPELL_IDS} from "../lib/game/s15-rotation-v149.ts";
import {S15_FORAGER_ID} from "../lib/game/s15-rotation-v72.ts";
let game=createGame(0x54a00,undefined,"frostlamp-v2",S15_V149_ROSTER_VERSION);
game.lobbySystemsEnabled=false;game.systemEventId=null;game.round=9;
function buy(id,count,play){
 const p=game.players[0];p.heroPowerId=null;p.trinketIds=[];p.shop=[];p.gold=30;p.tavernTier=6;
 for(const k of Object.keys(game.pool))game.pool[k]=0;
 assert.ok(Object.hasOwn(game.pool,id),id);game.pool[id]=count;game=gameReducer(game,{type:"REFRESH_SHOP"});
 assert.equal(game.players[0].shop.length,count);
 for(let i=0;i<count;i++)game=gameReducer(game,{type:"BUY_MINION",shopIndex:0});
 const card=game.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===id);assert.ok(card);
 if(play)game=gameReducer(game,{type:"PLAY_HAND_CARD",cardInstanceId:card.instanceId});
}
buy(S15_FORAGER_ID,3,true);buy("s15-BG36_620",1,true);buy("s15-BG36_620",1,true);
game.players[1].board=[game.players[0].board.pop()];
buy("BG32_330",1,false);buy("BG33_140",1,false);
const p=game.players[0],enemy=game.players[1],source=p.board[0],boom=p.board[1];
p.hand=p.hand.filter(c=>c.kind==="minion");
for(const fish of p.hand){fish.attack=fish.definitionId==="BG32_330"?30:20;fish.health=2;}
const boon=getTavernSpellDefinition("tavern-spell-beetle-blessing");
p.hand.push({kind:"tavernSpell",instanceId:"v149-fixture-generated-boon",definitionId:boon.id,cardId:boon.cardId,name:boon.name,
 tier:boon.tier,cost:boon.cost,description:boon.description,spellFamily:"tavern",target:boon.target});
game=gameReducer(game,{type:"CAST_TAVERN_SPELL",cardInstanceId:"v149-fixture-generated-boon"});
const player=game.players[0];
assert.equal(player.nextCombatBeetles,2);
assert.ok(S15_V149_RETIRED_TAVERN_SPELL_IDS.every(id=>!Object.hasOwn(game.spellPool,id)));
for(const m of player.board){m.attack=m.definitionId===S15_FORAGER_ID?10:5;m.health=100;}
const foe=game.players[1];foe.board[0].attack=1;foe.board[0].health=100;
foe.heroPowerId=null;foe.trinketIds=[];foe.health=40;foe.armor=0;foe.gold=0;foe.shop=[];foe.hand=[];foe.spellShop=null;foe.additionalSpellShop=[];
player.gold=0;player.heroPowerId=null;player.trinketIds=[ACTIVE_TRINKET_DEFINITIONS.find(c=>c.cardId==="BG30_MagicItem_303").id];
player.trinketCounters[player.trinketIds[0]]=0;
for(const other of game.players.slice(2)){other.alive=false;other.health=0;other.shop=[];other.board=[];other.hand=[];other.gold=0;}
const normalized=normalizePersistedGameState(JSON.parse(JSON.stringify(game)));assert.ok(normalized);
console.log(JSON.stringify({key:ACTIVE_GAME_SAVE_KEY,game:normalized,source:source.instanceId,boomIds:[boom.instanceId,enemy.board[0].instanceId]}));
