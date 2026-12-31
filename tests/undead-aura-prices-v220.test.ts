import assert from "node:assert/strict";
import test from "node:test";
import {ACTIVE_TRINKET_DEFINITIONS,createGame,gameReducer,getTrinketDefinition,getTavernSpellDefinition,type GameState,type TavernSpellInstance} from "../lib/game/engine.ts";
import {minionDefinitionsForSeason,type PlayableRosterVersion} from "../lib/game/content.ts";
import {getTrinketAliasKind} from "../lib/game/lobby-systems.ts";
import {FROSTLAMP_SEASON_ID as F,FROSTLAMP_V1_SEASON_ID as F1} from "../lib/game/frostlamp-season.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V219_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v219.ts";
import {S15_V220_ROSTER_VERSION as N,S15_COMFY_COFFIN_ID as C,S15_GREATER_COFFIN_ID as G,S15_ENIGMATIC_HEADSTONE_ID as H,undeadAuraTrinketPrice} from "../lib/game/s15-rotation-v220.ts";
const restore=(s:GameState)=>{const n=normalizePersistedGameState(JSON.parse(JSON.stringify(s)));assert.ok(n);return n as GameState;};
const def=(id:string)=>{const d=ACTIVE_TRINKET_DEFINITIONS.find(t=>t.cardId===id);assert.ok(d);return d;};
function fixture(v:PlayableRosterVersion):GameState{
 const s=Array.from({length:40},(_,i)=>createGame(0x25500+i,1000,F,v)).find(g=>g.activeTribes.includes("undead")&&g.activeTribes.includes("pirate"));assert.ok(s);
 s.round=9;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
 for(const p of s.players){p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.board=[];p.hand=[];p.shop=[];p.freeRefreshes=0;p.gold=50;p.tavernTier=6;}
 return s;
}
function acquire(s:GameState,cardId:string,gold:number,seat=0){
 const t=ACTIVE_TRINKET_DEFINITIONS.find(x=>x.cardId===cardId)!;const p=s.players[seat];s.humanPlayerId=p.id;p.gold=gold;
 s.pendingInteraction={kind:"trinketChoice",interactionId:"r259-"+cardId,playerId:p.id,sourceInstanceId:"r259-portrait-control",trinketTier:t.tier,optionIds:[t.id]};
 return gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:t.id});
}
function spell(s:GameState,id:string,key:string,targetInstanceId?:string){
 const d=getTavernSpellDefinition(id);const c:TavernSpellInstance={kind:"tavernSpell",instanceId:key,definitionId:d.id,cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target};
 s.players[0].hand.push(c);return gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:key,...(targetInstanceId?{targetInstanceId}:{})});
}
const coin=(s:GameState,i:number)=>spell(s,"tavern-spell-tavern-coin","r259-coin-"+i);
function buy(s:GameState,def:string,n=1){
 const p=s.players[0];p.gold=50;p.shop=[];for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool[def]=n;
 s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop.length,n);assert.ok(s.players[0].shop.every(c=>c.definitionId===def));
 for(let i=0;i<n;i++)s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});return s;
}
function play(s:GameState,id:string,boardIndex?:number){
 const card=s.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===id);assert.ok(card);
 return gameReducer(s,{type:"PLAY_MINION",handIndex:s.players[0].hand.indexOf(card),...(boardIndex===undefined?{}:{boardIndex})});
}
function onBoard(s:GameState,id:string){const c=s.players[0].board.find(x=>x.definitionId===id);assert.ok(c);return c;}

test("v220 exact price-only change; same ordinary card/spell pools and old definition",()=>{
 for(const season of [undefined,F1,F]){const old=createGame(123,undefined,season,O),now=createGame(123,undefined,season,N);
  assert.deepEqual(old.pool,now.pool);assert.deepEqual(old.spellPool,now.spellPool);assert.deepEqual(minionDefinitionsForSeason(season,O),minionDefinitionsForSeason(season,N));restore(old);restore(now);}
 for(const d of ACTIVE_TRINKET_DEFINITIONS){const n=getTrinketDefinition(d.id,N),o=getTrinketDefinition(d.id,O);
  assert.deepEqual(n,d.cardId===C||d.cardId===H?{...o,cost:0}:o);}
 assert.equal(getTrinketDefinition(def(C).id,O).cost,3);assert.equal(getTrinketDefinition(def(H).id,O).cost,1);assert.equal(getTrinketDefinition(def(G).id,N).cost,4);
});
test("zero paid price legal on each controlled physical seat; old fees and insufficient funds",()=>{
 for(const v of [N,O] as const)for(const id of [C,H]){
  const price=undeadAuraTrinketPrice(id,v);
  for(let seat=0;seat<8;seat++){let s=fixture(v);for(const p of s.players)p.isHuman=false;s.players[seat].isHuman=true;
   s=acquire(s,id,price,seat);const p=s.players[seat];assert.ok(p.trinketIds.includes(def(id).id));assert.equal(p.gold,0);assert.equal(p.goldSpentThisTurn,price);restore(s);}
  if(price){const insufficient=acquire(fixture(v),id,price-1);assert.equal(insufficient.players[0].gold,price-1);assert.ok(!insufficient.players[0].trinketIds.includes(def(id).id));}
 }
});
const U="BG25_001",P="BG26_817";
function mixed(v:PlayableRosterVersion){let s=fixture(v);s=buy(s,U,2);s=play(s,U);s=buy(s,P);s=play(s,P);return s;}
test("Coffin real Tavern-only pulses, mixed hand/board, Greater independent and future buy",()=>{
 for(const v of [N,O] as const){let s=mixed(v);s=acquire(s,C,undeadAuraTrinketPrice(C,v));const p=s.players[0],u=onBoard(s,U),other=onBoard(s,P),held=p.hand.find(c=>c.kind==="minion"&&c.definitionId===U);assert.ok(held?.kind==="minion");
  s=coin(s,1);assert.equal(s.players[0].undeadArmyAttackBonus,1);assert.equal(onBoard(s,U).attack,u.attack+1);assert.equal(onBoard(s,P).attack,other.attack);assert.equal(s.players[0].hand.filter(c=>c.kind==="minion").find(c=>c.definitionId===U)?.attack,held.attack+1);
  s.players[0].hand.push({kind:"bloodGem",instanceId:"r259-gem",definitionId:"blood-gem",cardId:"BG20_GEM",name:"鲜血宝石",description:"鲜血宝石",spellFamily:"bloodGem"});s=gameReducer(s,{type:"CAST_BLOOD_GEM",cardInstanceId:"r259-gem",targetInstanceId:onBoard(s,P).instanceId});assert.equal(s.players[0].undeadArmyAttackBonus,1);
  s=acquire(s,G,4);s=coin(s,2);assert.equal(s.players[0].undeadArmyAttackBonus,4);
  const next=minionDefinitionsForSeason(F,v).find(d=>d.tribe==="undead"&&d.collectible!==false&&d.id!==U&&d.tier<=3);assert.ok(next);s=buy(s,next.id);const bought=s.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===next.id);assert.ok(bought?.kind==="minion");assert.equal(bought.attack,next.attack+4);restore(s);
  let copy=mixed(v);copy=acquire(copy,"BG30_MagicItem_888",100);copy=acquire(copy,G,4);assert.equal(copy.players[0].trinketIds.filter(id=>getTrinketDefinition(id,v).cardId===G).length,2);copy=coin(copy,3);assert.equal(copy.players[0].undeadArmyAttackBonus,4);restore(copy);
 }
});
test("Headstone end turn only, exact two cumulative native rounds",()=>{
 for(const v of [N,O] as const){let s=mixed(v);s=acquire(s,H,undeadAuraTrinketPrice(H,v));s=coin(s,1);assert.equal(s.players[0].undeadArmyAttackBonus,0);
  s=gameReducer(s,{type:"END_TURN"});assert.equal(s.players[0].undeadArmyAttackBonus,2);s=gameReducer(s,{type:"CONTINUE"});assert.equal(s.phase,"recruit");s=gameReducer(s,{type:"END_TURN"});assert.equal(s.players[0].undeadArmyAttackBonus,4);restore(s);}
});
test("actual Mystery Cube free replacement aliases retain price-independent effect",()=>{
 for(const v of [N,O] as const)for(const cardId of [C,H]){let found:GameState|undefined;const eligible=mixed(v);for(let i=1;i<=256;i++){const q=structuredClone(eligible);q.round=6;q.lobbySystemsEnabled=true;q.systemEventId="system-event-sandglass";q.rngState=Math.imul(i,0x9e3779b1)>>>0;const n=acquire(q,"BG30_MagicItem_703",50);if(n.pendingInteraction?.kind==="trinketChoice"&&n.pendingInteraction.optionIds.includes(def(cardId).id)){found=n;break;}}
  assert.ok(found?.pendingInteraction?.kind==="trinketChoice");const before=found.players[0].gold;const n=gameReducer(found,{type:"RESOLVE_INTERACTION",interactionId:found.pendingInteraction.interactionId,optionInstanceId:def(cardId).id});const p=n.players[0];assert.equal(p.gold,before);const alias=p.trinketIds.find(id=>getTrinketAliasKind(id)==="mysteryCubeReplacement");assert.ok(alias);assert.equal(getTrinketDefinition(alias,v).cardId,cardId);restore(n);
 }
});
