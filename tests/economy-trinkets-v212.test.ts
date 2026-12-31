import assert from "node:assert/strict";
import test from "node:test";
import {ACTIVE_TRINKET_DEFINITIONS,createGame,gameReducer,getUpgradeCost,getTrinketDefinition,type GameState} from "../lib/game/engine.ts";
import {getTrinketAliasKind} from "../lib/game/lobby-systems.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V211_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v211.ts";
import {S15_V212_ROSTER_VERSION as NEW,S15_COIN_PURSE_ID as PURSE,S15_MYSTERIOUS_ORB_ID as ORB,economyTrinketGold} from "../lib/game/s15-rotation-v212.ts";
const definition=(cardId:string)=>{const d=ACTIVE_TRINKET_DEFINITIONS.find(d=>d.cardId===cardId);assert.ok(d);return d;};
function acquire(s:GameState,cardId:string,additional?:string){
 const d=definition(cardId),p=s.players.find(p=>p.id===s.humanPlayerId)!;
 s.pendingInteraction={kind:"trinketChoice",interactionId:"v212-extra-"+cardId,playerId:p.id,sourceInstanceId:"v212-extra",trinketTier:"lesser",optionIds:[d.id],...(additional?{additionalTrinketSourceId:additional}:{})};
 return gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:d.id});
}
function fixture(v:typeof NEW|typeof OLD){const s=createGame(123,undefined,F,v);s.round=6;s.lobbySystemsEnabled=true;s.systemEventId="system-event-sandglass";for(const p of s.players){p.heroPowerId=null;p.heroPowerCounters={};p.gold=100;}return s;}
test("v212 actual native acquisition and paid upgrade on all seven controlled formal seats; not a policy comparison",()=>{
 for(let seat=1;seat<=7;seat++){
  let s=fixture(NEW);for(const p of s.players)p.isHuman=false;s.humanPlayerId=s.players[seat].id;
  s=acquire(s,ORB);let p=s.players[seat];const orb=definition(ORB).id;assert.equal(p.gold,110);assert.equal(p.trinketCounters[orb],1);
  p.tavernTier=5;s=acquire(s,PURSE,orb);p=s.players[seat];assert.equal(p.gold,110);assert.equal(p.trinketCounters[orb],2);assert.ok(p.trinketIds.includes(definition(PURSE).id));
  p.gold=getUpgradeCost(s,p.id);s=gameReducer(s,{type:"UPGRADE_TAVERN"});p=s.players[seat];
  assert.equal(p.tavernTier,6);assert.equal(p.gold,14);assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(s))));
 }
});
test("v212 actual Mystery Cube native offered replacements preserve Orb and Purse old/new behavior",()=>{
 for(const v of [NEW,OLD] as const)for(const cardId of [ORB,PURSE]){
  const d=definition(cardId);let found:GameState|undefined;
  for(let i=1;i<=256;i++){
   const q=fixture(v);q.rngState=Math.imul(i,0x9e3779b1)>>>0;
   const n=acquire(q,"BG30_MagicItem_703");
   if(n.pendingInteraction?.kind==="trinketChoice"&&n.pendingInteraction.optionIds.includes(d.id)){found=n;break;}
  }
  assert.ok(found?.pendingInteraction?.kind==="trinketChoice",cardId);
  const before=found.players[0].gold;
  let s=gameReducer(found,{type:"RESOLVE_INTERACTION",interactionId:found.pendingInteraction.interactionId,optionInstanceId:d.id});
  let p=s.players[0];const alias=p.trinketIds.find(id=>getTrinketAliasKind(id)==="mysteryCubeReplacement");assert.ok(alias);assert.equal(getTrinketDefinition(alias,v).cardId,cardId);
  assert.equal(p.gold,before+(cardId===ORB?economyTrinketGold(cardId,v):0));assert.equal(p.trinketCounters[alias],cardId===ORB?1:0);
  if(cardId===PURSE){p.tavernTier=5;p.gold=getUpgradeCost(s,p.id);s=gameReducer(s,{type:"UPGRADE_TAVERN"});p=s.players[0];assert.equal(p.gold,economyTrinketGold(cardId,v));}
  assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(s))));
 }
});
test("v212 existing Tier 6 acquisition does not retroactively trigger wallet, preserving legacy semantics",()=>{
 for(const v of [NEW,OLD] as const){const s=fixture(v);s.players[0].tavernTier=6;const n=acquire(s,PURSE);assert.equal(n.players[0].gold,100);assert.equal(n.players[0].tavernTier,6);}
});

