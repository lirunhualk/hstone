import assert from "node:assert/strict";
import test from "node:test";
import {ACTIVE_TRINKET_DEFINITIONS,createGame,gameReducer,getTrinketDefinition,getTavernSpellDefinition,type GameState,type TavernSpellInstance} from "../lib/game/engine.ts";
import {minionDefinitionsForSeason,getMinionDefinition,type PlayableRosterVersion} from "../lib/game/content.ts";
import {getTrinketAliasKind} from "../lib/game/lobby-systems.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {FROSTLAMP_SEASON_ID as F,FROSTLAMP_V1_SEASON_ID as F1} from "../lib/game/frostlamp-season.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V221_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v221.ts";
import {S15_V222_ROSTER_VERSION as N,S15_SELLEMENTAL_PORTRAIT_ID as S,S15_EXPLORER_TELESCOPE_ID as T,generatedResourceTrinketPrice} from "../lib/game/s15-rotation-v222.ts";
const restore=(s:GameState)=>{const n=normalizePersistedGameState(JSON.parse(JSON.stringify(s)));assert.ok(n);return n as GameState;};
const def=(id:string)=>{const d=ACTIVE_TRINKET_DEFINITIONS.find(t=>t.cardId===id);assert.ok(d);return d;};
function fixture(v:PlayableRosterVersion):GameState{
 const s=Array.from({length:40},(_,i)=>createGame(0x25500+i,1000,F,v)).find(g=>g.activeTribes.includes("elemental"));assert.ok(s);
 s.round=9;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
 for(const p of s.players){p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.board=[];p.hand=[];p.shop=[];p.freeRefreshes=0;p.gold=50;p.tavernTier=6;}
 return s;
}
function acquire(s:GameState,cardId:string,gold:number,seat=0){
 const t=ACTIVE_TRINKET_DEFINITIONS.find(x=>x.cardId===cardId)!;const p=s.players[seat];s.humanPlayerId=p.id;p.gold=gold;
 s.pendingInteraction={kind:"trinketChoice",interactionId:"r261-"+cardId,playerId:p.id,sourceInstanceId:"r261-portrait-control",trinketTier:t.tier,optionIds:[t.id]};
 return gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:t.id});
}
function buy(s:GameState,def:string,n=1){
 const p=s.players[0];p.gold=50;p.shop=[];for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool[def]=n;
 s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop.length,n);assert.ok(s.players[0].shop.every(c=>c.definitionId===def));
 for(let i=0;i<n;i++)s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});return s;
}
function play(s:GameState,id:string,boardIndex?:number){
 const card=s.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===id);assert.ok(card);
 return gameReducer(s,{type:"PLAY_MINION",handIndex:s.players[0].hand.indexOf(card),...(boardIndex===undefined?{}:{boardIndex})});
}

const handMinions=(s:GameState,seat=0)=>s.players[seat].hand.filter(m=>m.kind==="minion");
const sellementalStockAndClaims=(s:GameState)=>(s.pool.BGS_115??0)+s.players.filter(p=>p.alive).flatMap(p=>[...p.shop,...p.board,...p.hand.filter(c=>c.kind==="minion")]).filter(m=>m.definitionId==="BGS_115").reduce((n,m)=>n+m.poolCopies,0);
const targetTier=(s:GameState,id:string)=>minionDefinitionsForSeason(F,s.contentVersion).find(d=>d.id===id&&d.tier===4&&d.collectible!==false);
function filler(s:GameState,count:number){const d=getTavernSpellDefinition("tavern-spell-tavern-coin");for(let i=0;i<count;i++){const card:TavernSpellInstance={kind:"tavernSpell",instanceId:"r261-filler-"+i,definitionId:d.id,cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target};s.players[0].hand.push(card);}}
function nextRound(s:GameState){const b=gameReducer(s,{type:"END_TURN"});assert.equal(b.phase,"combat");const n=gameReducer(b,{type:"CONTINUE"});assert.equal(n.phase,"recruit");return restore(n);}
test("v222 exact two price-only changes, legal active Lesser and same old/current ordinary inventory",()=>{
 for(const season of [undefined,F1,F]){const old=createGame(123,undefined,season,O),now=createGame(123,undefined,season,N);assert.deepEqual(old.pool,now.pool);assert.deepEqual(old.spellPool,now.spellPool);assert.deepEqual(minionDefinitionsForSeason(season,O),minionDefinitionsForSeason(season,N));restore(old);restore(now);}
 for(const d of ACTIVE_TRINKET_DEFINITIONS){const n=getTrinketDefinition(d.id,N),o=getTrinketDefinition(d.id,O);assert.deepEqual(n,d.cardId===S||d.cardId===T?{...o,cost:generatedResourceTrinketPrice(d.cardId,N)}:o);}
 for(const id of [S,T]){assert.ok(isV170TrinketAvailable(N,id));assert.equal(def(id).tier,"lesser");}
 assert.equal(getTrinketDefinition(def(S).id,O).cost,5);assert.equal(getTrinketDefinition(def(T).id,O).cost,1);assert.equal(getMinionDefinition("BGS_115").cardId,"BGS_115");assert.ok(minionDefinitionsForSeason(F,N).some(d=>d.id==="BGS_115"));
});
test("native purchase exact old/new fee and failure on all eight physical controlled seats with generated inventory conservation",()=>{
 for(const v of [N,O] as const)for(const id of [S,T]){const price=generatedResourceTrinketPrice(id,v);
  for(let seat=0;seat<8;seat++){let s=fixture(v);for(const p of s.players)p.isHuman=false;s.players[seat].isHuman=true;const pool={...s.pool};s=acquire(s,id,price,seat);const p=s.players[seat];assert.ok(p.trinketIds.includes(def(id).id));assert.equal(p.gold,0);assert.equal(p.goldSpentThisTurn,price);assert.deepEqual(s.pool,pool);assert.equal(handMinions(s,seat).length,id===S?1:3);assert.ok(handMinions(s,seat).every(c=>c.poolCopies===0&&(id===S?c.definitionId==="BGS_115":c.tier===4&&!!targetTier(s,c.definitionId))));restore(s);}
  if(price){const denied=acquire(fixture(v),id,price-1);assert.equal(denied.players[0].gold,price-1);assert.ok(!denied.players[0].trinketIds.includes(def(id).id));assert.equal(handMinions(denied).length,0);}
 }
});
test("Telescope actual three Tier4 zero-claim generation at low tavern, partial/full hand no stock debit and no later pulse",()=>{
 for(const v of [N,O] as const)for(const count of [0,8,10]){let s=fixture(v);s.players[0].tavernTier=2;filler(s,count);const pool={...s.pool};s=acquire(s,T,generatedResourceTrinketPrice(T,v));const ms=handMinions(s);assert.equal(ms.length,Math.min(3,10-count));assert.ok(ms.every(m=>m.tier===4&&m.poolCopies===0&&targetTier(s,m.definitionId)));assert.deepEqual(s.pool,pool);s=restore(s);const before=ms.map(m=>m.instanceId).sort();s=nextRound(s);assert.deepEqual(handMinions(s).map(m=>m.instanceId).sort(),before);}
});
test("Sellemental actual acquisition plus two turn starts makes generated-only triple; actual sell preserves inventory and grants existing token",()=>{
 for(const v of [N,O] as const){let s=fixture(v);const stock=sellementalStockAndClaims(s);s=acquire(s,S,generatedResourceTrinketPrice(S,v));assert.equal(handMinions(s)[0].definitionId,"BGS_115");s=nextRound(s);assert.equal(handMinions(s).length,2);assert.ok(handMinions(s).every(m=>m.poolCopies===0&&m.definitionId==="BGS_115"));s=nextRound(s);const g=handMinions(s).find(m=>m.definitionId==="BGS_115"&&m.golden);assert.ok(g);assert.equal(g.poolCopies,0);assert.equal(sellementalStockAndClaims(s),stock);s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:g.instanceId});assert.ok(s.players[0].board.some(m=>m.instanceId===g.instanceId));const beforeSale=s.pool.BGS_115;s=gameReducer(s,{type:"SELL_MINION",boardIndex:s.players[0].board.findIndex(m=>m.instanceId===g.instanceId)});assert.equal(s.pool.BGS_115,beforeSale);assert.equal(sellementalStockAndClaims(s),stock);const tokens=handMinions(s).filter(m=>m.definitionId==="live-water-droplet-token");assert.equal(tokens.length,2);assert.ok(tokens.every(m=>m.poolCopies===0));restore(s);}
});
test("Sellemental full hand blocks actual acquisition and next-turn reward; later available slot resumes without stock debit",()=>{
 for(const v of [N,O] as const){let s=fixture(v);filler(s,10);const before=sellementalStockAndClaims(s);s=acquire(s,S,generatedResourceTrinketPrice(S,v));assert.equal(handMinions(s).length,0);assert.equal(s.players[0].hand.length,10);s=nextRound(s);assert.equal(handMinions(s).length,0);s=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:"r261-filler-0"});assert.equal(s.players[0].hand.length,9);s=nextRound(s);assert.equal(handMinions(s).length,1);assert.equal(handMinions(s)[0].definitionId,"BGS_115");assert.equal(handMinions(s)[0].poolCopies,0);assert.equal(sellementalStockAndClaims(s),before);restore(s);}
});
test("actual Mystery Cube native free Lesser aliases retain original grants without extra price",()=>{
 for(const v of [N,O] as const)for(const id of [S,T]){
  let eligible=fixture(v);eligible=buy(eligible,"BGS_115");eligible=play(eligible,"BGS_115");eligible.round=6;eligible.lobbySystemsEnabled=true;eligible.systemEventId="system-event-sandglass";let found:GameState|undefined;
  for(let i=1;i<=256;i++){const q=structuredClone(eligible);q.rngState=Math.imul(i,0x9e3779b1)>>>0;const n=acquire(q,"BG30_MagicItem_703",50);if(n.pendingInteraction?.kind==="trinketChoice"&&n.pendingInteraction.optionIds.includes(def(id).id)){found=n;break;}}
  assert.ok(found?.pendingInteraction?.kind==="trinketChoice");const money=found.players[0].gold,pool={...found.pool};const n=gameReducer(found,{type:"RESOLVE_INTERACTION",interactionId:found.pendingInteraction.interactionId,optionInstanceId:def(id).id});const p=n.players[0];assert.equal(p.gold,money);assert.deepEqual(n.pool,pool);const alias=p.trinketIds.find(x=>getTrinketAliasKind(x)==="mysteryCubeReplacement");assert.ok(alias);assert.equal(getTrinketDefinition(alias,v).cardId,id);assert.equal(handMinions(n).length,id===S?1:3);assert.ok(handMinions(n).every(m=>m.poolCopies===0));restore(n);
 }
});
