import assert from "node:assert/strict";
import test from "node:test";
import {createGame,gameReducer,getTavernSpellDefinition,ACTIVE_TRINKET_DEFINITIONS,type GameState,type BoardMinionInstance,type TavernSpellInstance} from "../lib/game/engine.ts";
import {minionDefinitionsForSeason,getMinionDefinition,type PlayableRosterVersion} from "../lib/game/content.ts";
import {FROSTLAMP_SEASON_ID as F,FROSTLAMP_V1_SEASON_ID as F1} from "../lib/game/frostlamp-season.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V218_ROSTER_VERSION as N,S15_ABYSSAL_BRUISER_ID as ID,S15_ABYSSAL_BRUISER_OLD_ID as OID} from "../lib/game/s15-rotation-v218.ts";
import {S15_V217_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v217.ts";
const restore=(s:GameState)=>{const n=normalizePersistedGameState(JSON.parse(JSON.stringify(s)));assert.ok(n);return n as GameState;};
const idFor=(v:string)=>v===N?ID:OID;
function fixture(v:PlayableRosterVersion):GameState{
 const s=Array.from({length:30},(_,i)=>createGame(0x25410+i,1000,F,v)).find(g=>g.activeTribes.includes("naga"));assert.ok(s);
 s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;s.round=6;
 for(const p of s.players){p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.board=[];p.hand=[];p.shop=[];p.freeRefreshes=0;p.gold=40;p.tavernTier=4;}
 return s;
}
function coin(s:GameState,key:string){
 const d=getTavernSpellDefinition("tavern-spell-tavern-coin");
 const c:TavernSpellInstance={kind:"tavernSpell",instanceId:key,definitionId:d.id,cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target};
 s.players[0].hand.push(c);return gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:key});
}
function refresh(s:GameState,n:number){const p=s.players[0];p.shop=[];for(const id of Object.keys(s.pool))s.pool[id]=0;s.pool[idFor(s.contentVersion)]=n;return gameReducer(s,{type:"REFRESH_SHOP"});}
function owned(s:GameState){return [...s.players[0].board,...s.players[0].hand.filter((m):m is BoardMinionInstance=>m.kind==="minion")];}
function verify(m:BoardMinionInstance,casts:number,v:PlayableRosterVersion,extraA=0,extraH=0){const d=getMinionDefinition(idFor(v)),scale=m.golden?2:1;
 assert.equal(m.definitionId,d.id);assert.equal(m.cardId,scale===2?d.goldenCardId:d.cardId);
 assert.equal(m.whereverAttackBonus,casts*(v===N?2:1)*scale);assert.equal(m.whereverHealthBonus,casts*scale);
 assert.deepEqual([m.attack,m.health],[(d.attack+casts*(v===N?2:1))*scale+extraA,(d.health+casts)*scale+extraH]);assert.ok(m.divineShield);}
test("official v218 preserves three historical rosters and only substitutes one matching ordinary print",()=>{
 const a=getMinionDefinition(OID),b=getMinionDefinition(ID);assert.deepEqual([a.tier,a.attack,a.health,a.tavernSpellHistoryBuff],[4,1,1,{attack:1,health:1}]);assert.deepEqual([b.tier,b.attack,b.health,b.tavernSpellHistoryBuff],[4,2,1,{attack:2,health:1}]);assert.equal(b.cardId,a.cardId);assert.equal(b.goldenCardId,a.goldenCardId);assert.ok(b.description.includes("+2/+1")&&b.goldenDescription?.includes("+4/+2"));
 for(const season of [undefined,F1,F]){const old=createGame(0x25411,undefined,season,O),now=createGame(0x25411,undefined,season,N);
  assert.deepEqual(minionDefinitionsForSeason(season,O).filter(x=>x.id!==OID),minionDefinitionsForSeason(season,N).filter(x=>x.id!==ID));
  assert.ok(Object.hasOwn(old.pool,OID)&&!Object.hasOwn(old.pool,ID));assert.ok(Object.hasOwn(now.pool,ID)&&!Object.hasOwn(now.pool,OID));restore(old);restore(now);
  const badOld=structuredClone(old),badNew=structuredClone(now);badOld.pool[ID]=1;badNew.pool[OID]=1;
  assert.equal(normalizePersistedGameState(badOld),null);assert.equal(normalizePersistedGameState(badNew),null);
  const absent=structuredClone(now);delete absent.pool[ID];assert.equal(normalizePersistedGameState(absent),null);
 }
});
test("actual prior Tavern casts, paid shop/hand/board and frozen shop all reconcile with no Blood Gem count",()=>{
 for(const v of [N,O] as const){
  let s=fixture(v);for(let i=0;i<3;i++)s=coin(s,"r254-prior-"+i);
  assert.equal(s.players[0].tavernSpellsCast,3);s=refresh(s,3);
  assert.equal(s.players[0].shop.length,3);assert.equal(s.pool[idFor(v)],0);for(const m of s.players[0].shop)verify(m,3,v);
  s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});const m=owned(s)[0];verify(m,3,v);
  s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:m.instanceId});
  s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});s=coin(s,"r254-newcast");
  assert.equal(s.players[0].tavernSpellsCast,4);
  for(const c of [...owned(s),...s.players[0].shop])verify(c,4,v);
  const b=s.players[0].board[0];s.players[0].hand.push({kind:"bloodGem",instanceId:"r254-gem",definitionId:"blood-gem",cardId:"BG20_GEM",name:"鲜血宝石",description:"鲜血宝石",spellFamily:"bloodGem"});
  s=gameReducer(s,{type:"CAST_BLOOD_GEM",cardInstanceId:"r254-gem",targetInstanceId:b.instanceId});
  assert.equal(s.players[0].tavernSpellsCast,4);verify(s.players[0].board[0],4,v,1,1);
  s=gameReducer(s,{type:"TOGGLE_FREEZE"});const ids=s.players[0].shop.map(c=>c.instanceId);
  s=restore(s);assert.equal(s.players[0].frozen,true);assert.deepEqual(s.players[0].shop.map(c=>c.instanceId),ids);
  for(const c of s.players[0].shop)verify(c,4,v);verify(s.players[0].board[0],4,v,1,1);
 }
});
test("actual triple from three purchased physical pool copies doubles history exactly, never loses shield",()=>{
 for(const v of [N,O] as const){
  let s=fixture(v);for(let i=0;i<5;i++)s=coin(s,"r254-triple-"+i);
  s=refresh(s,3);for(let i=0;i<3;i++)s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});
  const m=owned(s)[0];assert.equal(owned(s).length,1);assert.equal(m.golden,true);assert.equal(m.poolCopies,3);assert.ok(m.grantsTripleReward);verify(m,5,v);
  s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:m.instanceId});s=coin(s,"r254-golden-extra");verify(s.players[0].board[0],6,v);verify(restore(s).players[0].board[0],6,v);
 }
});
test("actual generated plain copy from a real paid Reflective Pendant inherits current history, not source buffs or pool claim",()=>{
 for(const v of [N,O] as const){
  let s=fixture(v);s=coin(s,"r254-copy-prior");s=coin(s,"r254-copy-prior2");s=refresh(s,1);s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});
  s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:owned(s)[0].instanceId});const p=s.players[0];p.board[0].attack+=9;p.board[0].health+=7;const before={...s.pool};
  const t=ACTIVE_TRINKET_DEFINITIONS.find(d=>d.cardId==="BG30_MagicItem_706")!;p.gold=5;
  s.pendingInteraction={kind:"trinketChoice",interactionId:"r254-pendant",playerId:p.id,sourceInstanceId:"r254-pendant-source",trinketTier:t.tier,optionIds:[t.id]};
  s=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:"r254-pendant",optionInstanceId:t.id});
  const c=s.players[0].hand[0];assert.ok(c.kind==="minion");assert.equal(c.poolCopies,0);assert.equal(c.golden,false);verify(c,2,v);verify(s.players[0].board[0],2,v,9,7);assert.deepEqual(s.pool,before);restore(s);
 }
});
