import assert from "node:assert/strict";
import test from "node:test";
import {ACTIVE_TRINKET_DEFINITIONS,createGame,gameReducer,getTrinketDefinition,getTavernSpellDefinition,getMinionPurchaseQuote,getTavernSpellPurchaseQuote,getTrinketProgressText,type GameState,type TavernSpellInstance} from "../lib/game/engine.ts";
import {minionDefinitionsForSeason,type PlayableRosterVersion} from "../lib/game/content.ts";
import {getTrinketAliasKind} from "../lib/game/lobby-systems.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {FROSTLAMP_SEASON_ID as F,FROSTLAMP_V1_SEASON_ID as F1} from "../lib/game/frostlamp-season.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V222_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v222.ts";
import {S15_V223_ROSTER_VERSION as N,S15_PILGRIMP_ID as S,S15_BAZAAR_ID as T,healthPurchaseTrinketPrice} from "../lib/game/s15-rotation-v223.ts";
const restore=(s:GameState)=>{const n=normalizePersistedGameState(JSON.parse(JSON.stringify(s)));assert.ok(n);return n as GameState;};
const def=(id:string)=>{const d=ACTIVE_TRINKET_DEFINITIONS.find(t=>t.cardId===id);assert.ok(d);return d;};
function fixture(v:PlayableRosterVersion):GameState{
 const s=Array.from({length:40},(_,i)=>createGame(0x25500+i,1000,F,v)).find(g=>g.activeTribes.includes("demon"));assert.ok(s);
 s.round=6;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
 for(const p of s.players){p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.board=[];p.hand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.armor=0;p.health=35;p.freeRefreshes=0;p.gold=50;p.tavernTier=3;}
 return s;
}
function acquire(s:GameState,cardId:string,gold:number,seat=0){
 const t=ACTIVE_TRINKET_DEFINITIONS.find(x=>x.cardId===cardId)!;const p=s.players[seat];s.humanPlayerId=p.id;p.gold=gold;
 s.pendingInteraction={kind:"trinketChoice",interactionId:"r262-"+cardId,playerId:p.id,sourceInstanceId:"r262-portrait-control",trinketTier:t.tier,optionIds:[t.id]};
 return gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:t.id});
}

function shop(s:GameState){
 const p=s.players[0];p.gold=50;p.shop=[];p.spellShop=null;p.additionalSpellShop=[];for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool.BG31_330=2;for(const k of Object.keys(s.spellPool))s.spellPool[k]=0;s.spellPool["tavern-spell-fortify"]=5;
 s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop.length,2);assert.ok(s.players[0].shop.every(c=>c.definitionId==="BG31_330"));assert.ok(s.players[0].spellShop);return s;
}
function nextRound(s:GameState){const b=gameReducer(s,{type:"END_TURN"});assert.equal(b.phase,"combat");const n=gameReducer(b,{type:"CONTINUE"});assert.equal(n.phase,"recruit");return restore(n);}
const quote=(s:GameState,id:string)=>id===S?getMinionPurchaseQuote(s,s.players[0].id,0):getTavernSpellPurchaseQuote(s,s.players[0].id);
const buy=(s:GameState,id:string)=>id===S?gameReducer(s,{type:"BUY_MINION",shopIndex:0}):gameReducer(s,{type:"BUY_TAVERN_SPELL",spellInstanceId:s.players[0].spellShop!.instanceId});
function filler(s:GameState,count:number){const d=getTavernSpellDefinition("tavern-spell-tavern-coin");for(let i=0;i<count;i++){const card:TavernSpellInstance={kind:"tavernSpell",instanceId:"r262-filler-"+i,definitionId:d.id,cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target};s.players[0].hand.push(card);}}
test("v223 only two Health purchase lesser fees, all other trinkets and old inventory unchanged",()=>{
 for(const season of [undefined,F1,F]){const old=createGame(123,undefined,season,O),now=createGame(123,undefined,season,N);assert.deepEqual(old.pool,now.pool);assert.deepEqual(old.spellPool,now.spellPool);assert.deepEqual(minionDefinitionsForSeason(season,O),minionDefinitionsForSeason(season,N));restore(old);restore(now);}
 for(const d of ACTIVE_TRINKET_DEFINITIONS){const n=getTrinketDefinition(d.id,N),o=getTrinketDefinition(d.id,O);assert.deepEqual(n,d.cardId===S||d.cardId===T?{...o,cost:healthPurchaseTrinketPrice(d.cardId,N)}:o);}
 for(const id of [S,T]){assert.ok(isV170TrinketAvailable(N,id));assert.equal(def(id).tier,"lesser");assert.equal(getTrinketDefinition(def(id).id,O).cost,id===S?2:0);}
});
test("native paid old/new exact fee all eight controlled seats; insufficient no grant or charge",()=>{
 for(const v of [N,O] as const)for(const id of [S,T]){const price=healthPurchaseTrinketPrice(id,v);
  for(let seat=0;seat<8;seat++){let s=fixture(v);for(const p of s.players)p.isHuman=false;s.players[seat].isHuman=true;const pool={...s.pool};s=acquire(s,id,price,seat);const p=s.players[seat];assert.ok(p.trinketIds.includes(def(id).id));assert.equal(p.gold,0);assert.equal(p.goldSpentThisTurn,price);assert.deepEqual(s.pool,pool);assert.equal(p.hand.length,0);assert.equal(p.trinketCounters[def(id).id]??0,0);restore(s);}
  if(price){const denied=acquire(fixture(v),id,price-1);assert.equal(denied.players[0].gold,price-1);assert.ok(!denied.players[0].trinketIds.includes(def(id).id));}
 }
});
test("native real purchase health/armor not gold, failed low life and full hand do not consume, next turn resets",()=>{
 for(const v of [N,O] as const)for(const id of [S,T]){
  let s=shop(fixture(v));s=acquire(s,id,healthPurchaseTrinketPrice(id,v));let p=s.players[0];const q=quote(s,id);assert.ok(q);assert.equal(q.currency,"health");assert.ok(q.cost>0);
  const cost=q.cost;p.health=cost;p.armor=0;assert.equal(quote(s,id)?.affordable,false);
  const rejected=buy(s,id);assert.equal(rejected.players[0].health,cost);assert.equal(rejected.players[0].trinketCounters[def(id).id]??0,0);assert.equal(rejected.players[0].hand.length,0);
  p.health=35;filler(s,10);assert.equal(quote(s,id)?.affordable,false);const full=buy(s,id);assert.equal(full.players[0].health,35);assert.equal(full.players[0].trinketCounters[def(id).id]??0,0);p.hand=[];p.armor=1;
  s=buy(s,id);p=s.players[0];assert.equal(p.gold,0);assert.equal(p.armor,0);assert.equal(p.health,36-cost);assert.equal(p.hand.length,1);assert.equal(p.trinketCounters[def(id).id],1);assert.match(getTrinketProgressText(p,def(id).id)??"",/已使用/);s=restore(s);
  if(id===S)assert.equal(quote(s,id)?.currency,"gold");else{s.players[0].gold=50;s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(quote(s,id)?.currency,"gold");}
  s=nextRound(s);assert.equal(s.players[0].trinketCounters[def(id).id],0);assert.match(getTrinketProgressText(s.players[0],def(id).id)??"",/还可用生命/);
 }
});
test("real Mystery Cube replacement free, existing Health payment unchanged",()=>{
 for(const v of [N,O] as const)for(const id of [S,T]){
  let eligible=shop(fixture(v));eligible=gameReducer(eligible,{type:"BUY_MINION",shopIndex:0});const c=eligible.players[0].hand[0];eligible=gameReducer(eligible,{type:"PLAY_HAND_CARD",cardInstanceId:c.instanceId});eligible.round=6;eligible.lobbySystemsEnabled=true;eligible.systemEventId="system-event-sandglass";let found:GameState|undefined;
  for(let i=1;i<=256;i++){const q=structuredClone(eligible);q.rngState=Math.imul(i,0x9e3779b1)>>>0;const n=acquire(q,"BG30_MagicItem_703",50);if(n.pendingInteraction?.kind==="trinketChoice"&&n.pendingInteraction.optionIds.includes(def(id).id)){found=n;break;}}
  assert.ok(found?.pendingInteraction?.kind==="trinketChoice");const money=found.players[0].gold;const n=gameReducer(found,{type:"RESOLVE_INTERACTION",interactionId:found.pendingInteraction.interactionId,optionInstanceId:def(id).id});const p=n.players[0];assert.equal(p.gold,money);const alias=p.trinketIds.find(x=>getTrinketAliasKind(x)==="mysteryCubeReplacement");assert.ok(alias);assert.equal(getTrinketDefinition(alias,v).cardId,id);const q=quote(n,id);assert.ok(q?.affordable&&q.currency==="health");const next=buy(n,id);assert.equal(next.players[0].gold,money);assert.equal(next.players[0].trinketCounters[alias],1);restore(next);
 }
});
