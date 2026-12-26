/** Native purchases/play and actual combat; synthetic storage for two cases. */
import assert from "node:assert/strict";
import {createGame,gameReducer} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY} from "../lib/game/client-save-storage.ts";
import {combatPlaybackRevealCountForEvent} from "../lib/game/combat-presentation.ts";
import {S15_V153_ROSTER_VERSION} from "../lib/game/s15-rotation-v153.ts";
import {S15_REWINDER_ID} from "../lib/game/s15-rotation-v72.ts";
const fixtures=[];
for(const dead of [false,true]){
 let game;
 for(let seed=0x55100;seed<0x55200;seed++){
  game=createGame(seed,undefined,"frostlamp-v2",S15_V153_ROSTER_VERSION);
  if(game.pool.BG26_801>0&&game.pool[S15_REWINDER_ID]>0&&game.pool.BG26_525>0)break;
 }
 assert.ok(game.pool.BG26_801>0&&game.pool[S15_REWINDER_ID]>0&&game.pool.BG26_525>0);
 game.lobbySystemsEnabled=false;game.systemEventId=null;game.round=9;
 function buy(id){
  const p=game.players[0];p.heroPowerId=null;p.trinketIds=[];p.shop=[];p.gold=30;p.tavernTier=6;
  for(const key of Object.keys(game.pool))game.pool[key]=0;
  game.pool[id]=1;game=gameReducer(game,{type:"REFRESH_SHOP"});
  assert.equal(game.players[0].shop.length,1);game=gameReducer(game,{type:"BUY_MINION",shopIndex:0});
  const card=game.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===id);assert.ok(card);
  game=gameReducer(game,{type:"PLAY_HAND_CARD",cardInstanceId:card.instanceId});return card.instanceId;
 }
 const re=buy(S15_REWINDER_ID),ry=buy("BG26_801"),da=buy("BG26_525"),en=buy("BG_LOE_077");
 const p=game.players[0],enemy=game.players[1],lookup=id=>p.board.find(c=>c.instanceId===id);
 enemy.board=[lookup(en)];enemy.board[0].attack=20;enemy.board[0].health=100;
 const rewinder=lookup(re),rylak=lookup(ry),damager=lookup(da);
 rewinder.attack=1;rewinder.health=1;rewinder.taunt=false;
 rylak.attack=1;rylak.health=1;rylak.taunt=true;rylak.reborn=false;
 damager.attack=0;damager.health=2;damager.taunt=false;
 p.board=dead?[rewinder,rylak,damager]:[rylak,damager,rewinder];
 p.health=40;p.armor=1;enemy.health=40;enemy.armor=0;game.pool["s15-BG26_524"]=1;
 for(const other of game.players){other.gold=0;other.shop=[];other.hand=[];other.spellShop=null;other.additionalSpellShop=[];other.heroPowerId=null;other.trinketIds=[];}
 for(const other of game.players.slice(2)){other.alive=false;other.health=0;other.board=[];other.eliminatedRound=7;}
 const normalized=normalizePersistedGameState(JSON.parse(JSON.stringify(game)));assert.ok(normalized);
 const next=gameReducer(normalized,{type:"END_TURN"}),b=next.lastBattle;assert.ok(b);
 const self=b.events.find(e=>e.type==="heroDamage"&&e.selfDamage===true&&e.actorInstanceId===da),final=b.events.find(e=>e.type==="heroDamage"&&e.selfDamage!==true&&e.targetPlayerId===p.id);
 assert.ok(self&&final&&self.index<final.index);assert.equal(self.selfDamageRewound,!dead);
 const targetSelfCount=combatPlaybackRevealCountForEvent(b.events,self.index);
 const isA=b.playerAId===p.id;
 fixtures.push({key:ACTIVE_GAME_SAVE_KEY,game:normalized,dead,selfMessage:self.message,targetSelfCount,netHealth:40-(self.healthDamage??0),netArmor:1-(self.armorAbsorbed??0),finalHealth:isA?b.playerAHealthAfter:b.playerBHealthAfter,finalArmor:isA?b.playerAArmorAfter:b.playerBArmorAfter,finalMessage:final.message});
}
console.log(JSON.stringify(fixtures));
