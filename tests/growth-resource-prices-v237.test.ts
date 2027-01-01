import assert from "node:assert/strict";
import test from "node:test";
import {ACTIVE_TRINKET_DEFINITIONS,createGame,gameReducer,getTrinketDefinition,getLegalSpellcraftTargetIds,gameTransitionWithGrowthResourceDiagnostics,type GrowthResourceReceipt,type GameState,type GameAction} from "../lib/game/engine.ts";
import {minionDefinitionsForSeason,type PlayableRosterVersion} from "../lib/game/content.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {FROSTLAMP_SEASON_ID as F,FROSTLAMP_V1_SEASON_ID as F1} from "../lib/game/frostlamp-season.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V236_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v236.ts";
import {S15_V237_ROSTER_VERSION as N,S15_OLD_GODS_TOKEN_ID as W,S15_LESSER_KALEIDOSCOPE_ID as G,growthResourcePrice} from "../lib/game/s15-rotation-v237.ts";
const def=(id:string)=>{const d=ACTIVE_TRINKET_DEFINITIONS.find(t=>t.cardId===id);assert.ok(d);return d;};
const restore=(s:GameState)=>{const n=normalizePersistedGameState(JSON.parse(JSON.stringify(s)));assert.ok(n);return n as GameState;};
function fixture(v:PlayableRosterVersion){
 const s=createGame(123,1000,F,v);assert.ok(s.activeTribes.includes("pirate")&&s.activeTribes.includes("naga"));
 s.round=9;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
 for(const p of s.players){p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.board=[];p.hand=[];p.ghostHand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.freeRefreshes=0;p.gold=50;p.goldSpentThisTurn=0;p.tavernTier=6;}
 return s;
}
function offer(s:GameState,cardId:string,gold:number,seat=0){const t=def(cardId),p=s.players[seat];s.humanPlayerId=p.id;for(const x of s.players)x.isHuman=x.id===p.id;p.gold=gold;p.goldSpentThisTurn=0;s.pendingInteraction={kind:"trinketChoice",interactionId:"r281-"+cardId,playerId:p.id,sourceInstanceId:"r281-choice",trinketTier:t.tier,optionIds:[t.id]};return {type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:t.id} as const;}
function observed(s:GameState,a:GameAction){const rows:GrowthResourceReceipt[]=[],r=gameTransitionWithGrowthResourceDiagnostics(s,a,x=>rows.push(x));assert.deepEqual(r.state,gameReducer(s,a));return {s:r.state,rows,accepted:r.accepted};}
function buyBoard(s:GameState,id:string){const inv={...s.pool};assert.ok(inv[id]>0);for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool[id]=1;
 s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop[0].definitionId,id);inv[id]--;s.pool=inv;s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});const h=s.players[0].hand.find(c=>c.definitionId===id);assert.ok(h);return gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:h.instanceId});}
test("v237 exact two fees only; current active, all old registered definitions and shared pools unchanged",()=>{
 for(const season of [undefined,F1,F]){const old=createGame(123,undefined,season,O),now=createGame(123,undefined,season,N);assert.deepEqual(old.pool,now.pool);assert.deepEqual(old.spellPool,now.spellPool);assert.deepEqual(minionDefinitionsForSeason(season,O),minionDefinitionsForSeason(season,N));restore(old);restore(now);}
 for(const d of ACTIVE_TRINKET_DEFINITIONS){const n=getTrinketDefinition(d.id,N),o=getTrinketDefinition(d.id,O);assert.deepEqual(n,d.cardId===W||d.cardId===G?{...o,cost:growthResourcePrice(d.cardId,N)}:o);}
 for(const id of [W,G])assert.ok(isV170TrinketAvailable(N,id));assert.equal(def(W).tier,"lesser");assert.equal(def(G).tier,"lesser");
});
test("all eight controlled seats: exact old/new genuine paid zero and positive payment and insufficient rejection",()=>{
 for(const v of [N,O] as const)for(const id of [W,G]){const cost=growthResourcePrice(id,v);
 for(let seat=0;seat<8;seat++){const s=fixture(v);s.round=6;const a=offer(s,id,cost,seat),pool={...s.pool},spells={...s.spellPool},r=observed(s,a),p=r.s.players[seat];assert.ok(p.trinketIds.includes(def(id).id));assert.equal(p.gold,0);assert.equal(p.goldSpentThisTurn,cost);assert.deepEqual(r.rows,[{kind:"acquire",seat:p.id,profile:r.rows[0]?.profile,round:s.round,id:def(id).id,cardId:id,source:"paid",cost,goldBefore:cost,goldAfter:0,goldSpentDelta:cost}]);assert.deepEqual(r.s.pool,pool);assert.deepEqual(r.s.spellPool,spells);if(id===W){assert.equal(r.s.pendingInteraction,null);assert.ok(p.hand.some(c=>c.kind==="spellcraft"&&c.cardId==="BG30_MagicItem_416t"));}else{assert.equal(r.s.pendingInteraction?.kind,"discover");}restore(r.s);}
 if(cost>0){const s=fixture(v),r=observed(s,offer(s,id,cost-1));assert.ok(!r.s.players[0].trinketIds.includes(def(id).id));assert.equal(r.s.players[0].gold,cost-1);assert.equal(r.s.players[0].goldSpentThisTurn,0);assert.equal(r.rows.length,0);}
 }
});

function select(s:GameState,i=0){const p=s.pendingInteraction;assert.ok(p?.kind==="discover");return observed(s,{type:"RESOLVE_INTERACTION",interactionId:p.interactionId,optionInstanceId:p.options[i].instanceId}).s;}
function combat(s:GameState){
 const h=s.players[0];assert.ok(h.board[0]);h.board[0].attack=50;h.board[0].health=50;
 for(const [i,p] of s.players.entries()){p.alive=i<2;p.health=i<2?100:0;p.eliminatedRound=undefined;}
 s.players[1].board=[{...structuredClone(h.board[0]),instanceId:"r281-wall",attack:1,health:1,poolCopies:0}];
 const b=observed(s,{type:"END_TURN"}).s;assert.equal(b.phase,"combat");return restore(observed(restore(b),{type:"CONTINUE"}).s);
}
test("Token native spellcraft acquisition, exact higher-tier transform stock, invalid target/choice and repeated next turn",()=>{
 for(const v of [N,O] as const){
  let s=buyBoard(fixture(v),"BG35_801");s.round=6;const target=s.players[0].board[0],pool={...s.pool};
  s=observed(s,offer(s,W,growthResourcePrice(W,v))).s;s=restore(s);const spell=s.players[0].hand.find(c=>c.kind==="spellcraft"&&c.cardId==="BG30_MagicItem_416t");assert.ok(spell?.kind==="spellcraft");
  assert.ok(getLegalSpellcraftTargetIds(s,"player-0",spell).includes(target.instanceId));
  assert.equal(observed(s,{type:"CAST_SPELLCRAFT",cardInstanceId:spell.instanceId,targetInstanceId:"unknown-target"}).accepted,false);
  s=observed(s,{type:"CAST_SPELLCRAFT",cardInstanceId:spell.instanceId,targetInstanceId:target.instanceId}).s;
  assert.equal(s.pendingInteraction?.kind,"discover");const p=s.pendingInteraction;assert.ok(p?.kind==="discover");assert.equal(p.destination.kind,"transform");assert.ok(p.options.length===3&&p.options.every(x=>x.tier===target.tier+1&&x.poolCopies===1));
  assert.equal(observed(s,{type:"RESOLVE_INTERACTION",interactionId:p.interactionId,optionInstanceId:"bad-option"}).accepted,false);
  const chosen=p.options[0];s=select(restore(s));const transformed=s.players[0].board.find(c=>c.instanceId===target.instanceId);assert.ok(transformed);assert.equal(transformed.definitionId,chosen.definitionId);assert.equal(s.pool[target.definitionId],pool[target.definitionId]+1);assert.equal(s.pool[chosen.definitionId],pool[chosen.definitionId]-1);
  for(const x of p.options.slice(1))assert.equal(s.pool[x.definitionId],pool[x.definitionId]);assert.ok(!s.players[0].hand.some(c=>c.instanceId===spell.instanceId));s=restore(s);
  s=combat(s);assert.equal(s.round,7);assert.ok(s.players[0].hand.some(c=>c.kind==="spellcraft"&&c.cardId==="BG30_MagicItem_416t"&&c.instanceId!==spell.instanceId));
 }
});
test("Lesser Kaleidoscope actual generated tier7 locked two complete rounds with whole saves and no stock debit",()=>{
 for(const v of [N,O] as const){
  let s=buyBoard(fixture(v),"BG35_801");s.round=6;const pool={...s.pool};s=observed(s,offer(s,G,growthResourcePrice(G,v))).s;s=restore(s);
  const p=s.pendingInteraction;assert.ok(p?.kind==="discover");assert.equal(p.destination.kind,"hand");assert.deepEqual(p.filter,{exactTier:7});assert.equal(p.destination.playableFromRound,8);assert.ok(p.options.length===3&&p.options.every(c=>c.tier===7&&!c.golden&&c.poolCopies===0));const selected=p.options[0];s=select(s);assert.deepEqual(s.pool,pool);
  const play={type:"PLAY_HAND_CARD",cardInstanceId:selected.instanceId} as const;assert.equal(observed(s,play).accepted,false);s=restore(s);s=combat(s);assert.equal(s.round,7);assert.equal(observed(s,play).accepted,false);s=restore(s);s=combat(s);assert.equal(s.round,8);s=restore(s);const r=observed(s,play);assert.ok(r.accepted);assert.ok(r.s.players[0].board.some(c=>c.instanceId===selected.instanceId&&c.poolCopies===0));restore(r.s);
 }
});
test("Greater Kaleidoscope independent zero fee golden tier7 and full hand Lesser no duplicate stock",()=>{
 for(const v of [N,O] as const){
  const greater=def("BG35_MagicItem_821t");assert.equal(getTrinketDefinition(greater.id,v).cost,0);let s=fixture(v);s.round=9;s=observed(s,offer(s,greater.cardId,0)).s;const p=s.pendingInteraction;assert.ok(p?.kind==="discover");assert.equal(p.destination.kind,"hand");assert.equal(p.destination.playableFromRound,11);assert.deepEqual(p.selectionEffect,{kind:"makeGolden"});const chosen=p.options[0];s=select(restore(s));const g=s.players[0].hand.find(c=>c.instanceId===chosen.instanceId);assert.ok(g?.kind==="minion"&&g.golden&&g.poolCopies===0);
  let full=fixture(v);full.round=6;for(let i=0;i<10;i++)full.players[0].hand.push({kind:"bloodGem",instanceId:"r281-full-"+i,definitionId:"blood-gem",cardId:"BG20_GEM",name:"鲜血宝石",description:"使一个友方随从获得+1/+1。",spellFamily:"bloodGem"});const pool={...full.pool};full=observed(full,offer(full,G,growthResourcePrice(G,v))).s;const pending=full.pendingInteraction;assert.ok(pending?.kind==="discover");full=select(restore(full));assert.equal(full.players[0].hand.length,10);assert.deepEqual(full.pool,pool);restore(full);
 }
});
