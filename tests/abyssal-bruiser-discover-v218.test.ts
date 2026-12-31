import assert from "node:assert/strict";
import test from "node:test";
import {createGame,gameReducer,getTavernSpellDefinition,type GameState} from "../lib/game/engine.ts";
import {getMinionDefinition} from "../lib/game/content.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V218_ROSTER_VERSION as N,S15_ABYSSAL_BRUISER_ID as ID,S15_ABYSSAL_BRUISER_OLD_ID as OID} from "../lib/game/s15-rotation-v218.ts";
import {S15_V217_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v217.ts";
test("actual Tier 4 shared-pool discover from true triple reward preserves the matching print, prior history and conservation",()=>{
 for(const v of [N,O] as const){
  const id=v===N?ID:OID;
  let s=Array.from({length:50},(_,i)=>createGame(0x25490+i,1000,F,v)).find(g=>g.activeTribes.includes("naga"));assert.ok(s);
  s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;s.round=6;
  for(const p of s.players){p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.board=[];p.hand=[];p.shop=[];p.freeRefreshes=0;p.gold=40;p.tavernTier=3;}
  const d=getTavernSpellDefinition("tavern-spell-tavern-coin");
  for(let i=0;i<2;i++){const instanceId="r254-discover-coin-"+i;s.players[0].hand.push({kind:"tavernSpell",instanceId,definitionId:d.id,cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target});s=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:instanceId});}
  const source=Object.keys(s.pool).find(k=>s!.pool[k]>0&&getMinionDefinition(k).tier<=3&&!getMinionDefinition(k).battlecry&&!getMinionDefinition(k).interactiveBattlecry&&getMinionDefinition(k).canTriple!==false&&getMinionDefinition(k).effectSupport==="complete");assert.ok(source);
  for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool[source]=3;s.pool[id]=2;
  s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop.length,3);assert.ok(s.players[0].shop.every(m=>m.definitionId===source));
  assert.equal(s.pool[id],2);for(let i=0;i<3;i++)s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});
  const m=s.players[0].hand.find(c=>c.kind==="minion"&&c.golden);assert.ok(m);
  s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:m.instanceId});
  const reward=s.players[0].hand.find(c=>c.kind==="tripleReward");assert.ok(reward&&reward.tier===4);
  s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:reward.instanceId});const offer=s.pendingInteraction;assert.ok(offer?.kind==="discover");assert.deepEqual(offer.options.map(c=>c.definitionId),[id]);
  assert.equal(s.pool[id]+offer.options[0].poolCopies,2);
  const restored=normalizePersistedGameState(JSON.parse(JSON.stringify(s))) as GameState|null;assert.ok(restored);
  s=gameReducer(restored,{type:"RESOLVE_INTERACTION",interactionId:offer.interactionId,optionInstanceId:offer.options[0].instanceId});
  const card=s.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===id);assert.ok(card?.kind==="minion");assert.equal(card.poolCopies,1);assert.equal(s.pool[id],1);
  assert.deepEqual([card.attack,card.health,card.whereverAttackBonus,card.whereverHealthBonus],v===N?[6,3,4,2]:[3,3,2,2]);assert.ok(card.divineShield);
  assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(s))));
 }
});
