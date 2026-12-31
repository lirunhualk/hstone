import assert from "node:assert/strict";
import test from "node:test";
import {createGame,gameReducer,getTavernSpellDefinition,getSpellcraftDefinition,getTrinketDefinition,ACTIVE_TRINKET_DEFINITIONS,type GameState,type BoardMinionInstance,type TavernSpellInstance} from "../lib/game/engine.ts";
import {getMinionDefinition,minionDefinitionsForSeason,type PlayableRosterVersion} from "../lib/game/content.ts";
import {FROSTLAMP_SEASON_ID as F,FROSTLAMP_V1_SEASON_ID as F1} from "../lib/game/frostlamp-season.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V219_ROSTER_VERSION as N,S15_GROUNDBREAKER_ID as ID,S15_GROUNDBREAKER_OLD_ID as OID,S15_GROUNDBREAKER_PORTRAIT_ID as PORTRAIT,groundbreakerId,groundbreakerPortraitPrice} from "../lib/game/s15-rotation-v219.ts";
import {S15_V218_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v218.ts";
const restore=(s:GameState)=>{const n=normalizePersistedGameState(JSON.parse(JSON.stringify(s)));assert.ok(n);return n as GameState;};
const trinket=ACTIVE_TRINKET_DEFINITIONS.find(x=>x.cardId===PORTRAIT)!;
function fixture(v:PlayableRosterVersion):GameState{
 const s=Array.from({length:40},(_,i)=>createGame(0x25500+i,1000,F,v)).find(g=>g.activeTribes.includes("naga"));assert.ok(s);
 s.round=9;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
 for(const p of s.players){p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.board=[];p.hand=[];p.shop=[];p.freeRefreshes=0;p.gold=50;p.tavernTier=6;}
 return s;
}
function acquire(s:GameState,cardId:string,gold:number,seat=0){
 const t=ACTIVE_TRINKET_DEFINITIONS.find(x=>x.cardId===cardId)!;const p=s.players[seat];s.humanPlayerId=p.id;p.gold=gold;
 s.pendingInteraction={kind:"trinketChoice",interactionId:"r255-"+cardId,playerId:p.id,sourceInstanceId:"r255-portrait-control",trinketTier:t.tier,optionIds:[t.id]};
 return gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:t.id});
}
function spell(s:GameState,id:string,key:string,targetInstanceId?:string){
 const d=getTavernSpellDefinition(id);const c:TavernSpellInstance={kind:"tavernSpell",instanceId:key,definitionId:d.id,cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target};
 s.players[0].hand.push(c);return gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:key,...(targetInstanceId?{targetInstanceId}:{})});
}
const coin=(s:GameState,i:number)=>spell(s,"tavern-spell-tavern-coin","r255-coin-"+i);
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
const stats=(c:BoardMinionInstance)=>[c.attack,c.health];
function naga(s:GameState){return minionDefinitionsForSeason(F,s.contentVersion).find(d=>d.tribe==="naga"&&d.tier<=3&&d.collectible!==false&&d.id!=="BG31_035")!.id;}
test("v219 excludes only old ordinary Groundbreaker and preserves exact versioned generated print and old stock",()=>{
 assert.deepEqual([getMinionDefinition(OID).attack,getMinionDefinition(OID).health],[5,4]);const d=getMinionDefinition(ID);
 assert.deepEqual([d.attack,d.health,d.collectible,d.tier,d.cardId,d.goldenCardId],[6,4,false,6,OID,"BG31_035_G"]);
 assert.deepEqual(d.afterCardPlayed?.effects,[{kind:"buffSelfByPlayerSpellHistory",attack:1,health:1,spellsPerUpgrade:3}]);
 for(const season of [undefined,F1,F]){
  const old=createGame(0x25512,undefined,season,O),now=createGame(0x25512,undefined,season,N);
  assert.deepEqual(minionDefinitionsForSeason(season,O).filter(x=>x.id!==OID),minionDefinitionsForSeason(season,N));
  assert.ok(Object.hasOwn(old.pool,OID)&&!Object.hasOwn(old.pool,ID));assert.ok(!Object.hasOwn(now.pool,OID)&&!Object.hasOwn(now.pool,ID));
  assert.deepEqual(old.spellPool,now.spellPool);restore(old);restore(now);
  for(const id of [OID,ID]){const bad=structuredClone(now);bad.pool[id]=0;assert.equal(normalizePersistedGameState(bad),null);}
  const oldBad=structuredClone(old);oldBad.pool[ID]=1;assert.equal(normalizePersistedGameState(oldBad),null);
 }
});
test("real linked portrait 6/3 payment, zero-pool generated minion, insufficient gold/full hand, seven physical seats",()=>{
 for(const v of [N,O] as const){
  const cost=groundbreakerPortraitPrice(v),id=groundbreakerId(v);assert.equal(getTrinketDefinition(trinket.id,v).cost,cost);
  const failed=acquire(fixture(v),PORTRAIT,cost-1);assert.ok(!failed.players[0].trinketIds.includes(trinket.id));assert.equal(failed.players[0].gold,cost-1);
  for(let seat=0;seat<8;seat++){
   const s=fixture(v),before={...s.pool};for(const p of s.players)p.isHuman=false;s.players[seat].isHuman=true;
   const actual=acquire(s,PORTRAIT,cost,seat),p=actual.players[seat];assert.ok(p.trinketIds.includes(trinket.id));assert.equal(p.gold,0);assert.equal(p.goldSpentThisTurn,cost);
   const body=p.hand.find(c=>c.kind==="minion"&&c.definitionId===id);assert.ok(body?.kind==="minion");assert.equal(body.poolCopies,0);assert.deepEqual([body.attack,body.health],v===N?[6,4]:[5,4]);assert.deepEqual(actual.pool,before);restore(actual);
  }
  const full=fixture(v);for(let i=0;i<10;i++){const d=getTavernSpellDefinition("tavern-spell-tavern-coin");full.players[0].hand.push({kind:"tavernSpell",instanceId:"r255-full-"+i,definitionId:d.id,cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target});}
  const prior=structuredClone(full.players[0].hand),pool={...full.pool},n=acquire(full,PORTRAIT,cost);assert.deepEqual(n.players[0].hand,prior);assert.equal(n.players[0].goldSpentThisTurn,cost);assert.deepEqual(n.pool,pool);restore(n);
 }
});
test("native self Naga and exact left neighbor use 3/4-player-spell stages, include Blood Gem",()=>{
 for(const v of [N,O] as const){
  let s=fixture(v);const id=groundbreakerId(v),other=naga(s);s=buy(s,other);s=play(s,other);
  s=coin(s,0);s=coin(s,1);const left=onBoard(s,other);
  s.players[0].hand.push({kind:"bloodGem",instanceId:"r255-gem",definitionId:"blood-gem",cardId:"BG20_GEM",name:"鲜血宝石",description:"鲜血宝石",spellFamily:"bloodGem"});
  s=gameReducer(s,{type:"CAST_BLOOD_GEM",cardInstanceId:"r255-gem",targetInstanceId:left.instanceId});
  assert.equal(s.players[0].playerSpellsCast,3);assert.equal(s.players[0].tavernSpellsCast,2);
  s=acquire(s,PORTRAIT,groundbreakerPortraitPrice(v));const before=stats(onBoard(s,other));s=play(s,id,1);
  const first=v===N?2:1,base=v===N?6:5;
  assert.deepEqual(stats(onBoard(s,id)),[base+first,4+first]);assert.deepEqual(stats(onBoard(s,other)),[before[0]+first,before[1]+first]);
  assert.match(onBoard(s,id).description,new RegExp("施放"+(v===N?"0/3":"3/4")));
  s=coin(s,3);assert.equal(s.players[0].playerSpellsCast,4);const leftBefore=stats(onBoard(s,other)),sourceBefore=stats(onBoard(s,id));
  s=buy(s,other);s=play(s,other,2);const after=onBoard(s,id);assert.deepEqual(stats(after),[sourceBefore[0]+2,sourceBefore[1]+2]);
  assert.deepEqual(stats(onBoard(s,other)),[leftBefore[0]+2,leftBefore[1]+2]);
  assert.match(after.description,new RegExp("施放"+(v===N?"1/3":"0/4")));
  const restored=restore(s);assert.equal(restored.players[0].playerSpellsCast,4);assert.deepEqual(stats(onBoard(restored,id)),stats(after));
 }
});
test("actual generated copies from Reflective Pendant and next-turn copy form true zero-pool Golden; sale never reintroduces new ordinary stock",()=>{
 for(const v of [N,O] as const){
  const id=groundbreakerId(v);let s=fixture(v);s=acquire(s,PORTRAIT,groundbreakerPortraitPrice(v));s=play(s,id);s=acquire(s,"BG30_MagicItem_706",5);
  assert.ok(s.players[0].hand.some(c=>c.kind==="minion"&&c.definitionId===id&&c.poolCopies===0));
  s=gameReducer(s,{type:"END_TURN"});assert.equal(s.phase,"combat");s=gameReducer(s,{type:"CONTINUE"});assert.equal(s.phase,"recruit");
  const g=s.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===id&&c.golden);assert.ok(g?.kind==="minion");assert.equal(g.poolCopies,0);assert.equal(g.cardId,"BG31_035_G");
  const before=stats(g);s=play(s,id);const grown=onBoard(s,id);assert.deepEqual(stats(grown),[before[0]+2,before[1]+2]);assert.ok(grown.golden);
  if(v===N){const bad=structuredClone(s);bad.players[0].board.find(c=>c.definitionId===id)!.poolCopies=1;assert.equal(normalizePersistedGameState(bad),null);}
  s=gameReducer(s,{type:"SELL_MINION",boardIndex:s.players[0].board.findIndex(c=>c.definitionId===id)});
  assert.equal(Object.hasOwn(s.pool,id),v===O);restore(s);
 }
});
test("native Wisdomball refresh can copy an explicitly generated Groundbreaker without claiming absent new stock",()=>{
 // Controlled legal generated spell as supplied by the existing Wisdomball source.
 // The fixture isolates the native cast/refresh; it is not a naturally drawn two-Greater-trinket claim.
 let base=fixture(N);base=acquire(base,PORTRAIT,6);base=play(base,ID);
 base=spell(base,"tavern-spell-knockoff-wisdomball","r255-wisdom");assert.equal(base.players[0].helpfulRefreshes,2);base.players[0].gold=30;
 let seen=false;
 for(let i=1;i<=64&&!seen;i++){
  const s=structuredClone(base);s.rngState=Math.imul(i,0x9e3779b1)>>>0;
  let next=gameReducer(s,{type:"REFRESH_SHOP"});const copy=next.players[0].shop.find(c=>c.definitionId===ID);if(!copy)continue;
  assert.equal(copy.poolCopies,0);assert.equal(copy.poolCopiesOnPurchase,undefined);assert.ok(!Object.hasOwn(next.pool,ID));
  next=restore(next);next=gameReducer(next,{type:"BUY_MINION",shopIndex:next.players[0].shop.findIndex(c=>c.instanceId===copy.instanceId)});
  assert.ok(next.players[0].hand.some(c=>c.kind==="minion"&&c.instanceId===copy.instanceId&&c.poolCopies===0));assert.ok(!Object.hasOwn(next.pool,ID));restore(next);seen=true;
 }
 assert.ok(seen,"controlled native Wisdomball source copy not seen");
});

test("leftmost source never buffs right neighbor, actual Spellcraft advances threshold and non-Naga does not trigger",()=>{
 for(const v of [N,O] as const){
  const id=groundbreakerId(v);let s=fixture(v);s=acquire(s,PORTRAIT,groundbreakerPortraitPrice(v));s=play(s,id,0);
  s=coin(s,0);s=coin(s,1);
  const target=onBoard(s,id),d=getSpellcraftDefinition("spellcraft-deep-blue-blues"),instanceId="r255-actual-spellcraft";
  s.players[0].hand.push({kind:"spellcraft",instanceId,definitionId:d.id,cardId:d.cardId,name:d.name,description:d.description,spellFamily:d.spellFamily??"spellcraft",target:d.target,effectMultiplier:1});
  s=gameReducer(s,{type:"CAST_SPELLCRAFT",cardInstanceId:instanceId,targetInstanceId:target.instanceId});
  assert.equal(s.players[0].playerSpellsCast,3);assert.equal(s.players[0].tavernSpellsCast,2);
  const other=naga(s),first=stats(onBoard(s,id));s=buy(s,other);const held=s.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===other)!;assert.ok(held.kind==="minion");const right=stats(held);
  s=play(s,other,1);assert.deepEqual(stats(onBoard(s,id)),first.map(n=>n+(v===N?2:1)));
  assert.deepEqual(stats(onBoard(s,other)),right);
  const neutral=minionDefinitionsForSeason(F,v).find(x=>x.tribe==="neutral"&&x.tier===1&&x.collectible!==false&&!x.battlecry&&!x.interactiveBattlecry);assert.ok(neutral);
  const before=stats(onBoard(s,id));s=buy(s,neutral.id);s=play(s,neutral.id,2);assert.deepEqual(stats(onBoard(s,id)),before);restore(s);
 }
});
