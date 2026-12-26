/** Isolated synthetic recruitment at the current live pool, never user saves
 * or research seeds. Each target action has a native reducer oracle. */
import assert from "node:assert/strict";
import {createGame, gameReducer, canMagnetize, getLegalSpellcraftTargetIds} from "../lib/game/engine.ts";
import {LIVE_ROSTER_VERSION} from "../lib/game/content.ts";
import {getSpellcraftDefinition} from "../lib/game/spellcraft.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY} from "../lib/game/client-save-storage.ts";

const kind=process.argv[2];
assert.ok(["gem","spellcraft","generated","magnetic","sirens","no-target","magnetic-none"].includes(kind));
let state=createGame(3,undefined,"frostlamp-v2",LIVE_ROSTER_VERSION);
assert.ok(["mech","naga","quilboar"].every(tribe=>state.activeTribes.includes(tribe)));
state.lobbySystemsEnabled=false;state.systemEventId=null;state.round=10;
const player=()=>state.players[0];
function refresh(id,copies=1){
  const p=player();p.heroPowerId=null;p.trinketIds=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.gold=30;p.tavernTier=6;
  for(const k of Object.keys(state.pool))state.pool[k]=0;
  for(const k of Object.keys(state.spellPool))state.spellPool[k]=0;
  state.pool[id]=copies;
  state=gameReducer(state,{type:"REFRESH_SHOP"});
  assert.equal(player().shop.length,copies);
  assert.ok(player().shop.every(c=>c.definitionId===id));
}
function buy(id,play=true){
  refresh(id);state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
  const card=player().hand.find(c=>c.kind==="minion"&&c.definitionId===id);
  assert.ok(card);
  if(play)state=gameReducer(state,{type:"PLAY_HAND_CARD",cardInstanceId:card.instanceId});
  return card.instanceId;
}
let card,target,zone="board";
if(kind==="gem"){
  buy("BG20_100");
  target=buy("BG29_611");
  card=player().hand.find(c=>c.kind==="bloodGem");
}else if(kind==="spellcraft"||kind==="generated"){
  buy(kind==="generated"?"BG27_002":"BG23_004");
  target=buy("BG29_611");
  card=player().hand.find(c=>c.kind==="spellcraft");
}else if(kind==="magnetic"||kind==="magnetic-none"){
  if(kind==="magnetic")buy("BG29_611");
  buy("BG20_100");
  if(kind==="magnetic")target=buy("BG29_611");
  const id=buy("BG26_146",false);
  card=player().hand.find(c=>c.instanceId===id);
}else{
  // Registered historical Tier-7 generated spell, supplied as a synthetic
  // hand card; ordinary shop recruits are native. Do not force a Tier-7
  // card into the live refresh pool merely to exercise shop targeting.
  buy("BG29_611");
  if(kind==="sirens"){refresh("BG29_611",2);target=player().shop[1].instanceId;}
  const d=getSpellcraftDefinition("spellcraft-sirens-song");
  card={kind:"spellcraft",instanceId:"fixture-sirens",definitionId:d.id,cardId:d.cardId,
    name:d.name,description:d.description,spellFamily:d.spellFamily??"spellcraft",target:d.target,effectMultiplier:1};
  player().hand=[card];zone="shop";
}
assert.ok(card);
player().gold=10;player().maxGold=10;player().bloodGemAttack=3;player().bloodGemHealth=4;
const game=normalizePersistedGameState(JSON.parse(JSON.stringify(state)));assert.ok(game);
const p=game.players[0];
card=p.hand.find(c=>c.instanceId===card.instanceId);
assert.ok(card);
const legal=card.kind==="bloodGem"?p.board.map(c=>c.instanceId):
  card.kind==="spellcraft"?getLegalSpellcraftTargetIds(game,p.id,card):
  p.board.filter(c=>canMagnetize(card,c)).map(c=>c.instanceId);
assert.equal(legal.length,kind==="no-target"||kind==="magnetic-none"?0:2);
if(target)assert.ok(legal.includes(target));
const action=kind==="gem"?"CAST_BLOOD_GEM":kind.startsWith("magnetic")?"MAGNETIZE_MINION":"CAST_SPELLCRAFT";
const expected=target?gameReducer(game,{type:action,cardInstanceId:card.instanceId,targetInstanceId:target}).players[0]:null;
if(expected)assert.ok(!expected.hand.some(c=>c.instanceId===card.instanceId));
const expectedNormal=kind==="magnetic-none"?gameReducer(game,{type:"PLAY_HAND_CARD",cardInstanceId:card.instanceId}).players[0]:null;
if(expectedNormal)assert.ok(expectedNormal.board.some(c=>c.instanceId===card.instanceId));
console.log(JSON.stringify({key:ACTIVE_GAME_SAVE_KEY,game,kind,source:card.instanceId,target:target??null,zone,legal,expected,expectedNormal}));
