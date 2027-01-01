import assert from "node:assert/strict";
import test from "node:test";
import {ACTIVE_TRINKET_DEFINITIONS,createGame,gameReducer,getTrinketDefinition,gameTransitionWithLesserGiftDiagnostics,type LesserGiftReceipt,type GameState,type GameAction} from "../lib/game/engine.ts";
import {minionDefinitionsForSeason,type PlayableRosterVersion} from "../lib/game/content.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {FROSTLAMP_SEASON_ID as F,FROSTLAMP_V1_SEASON_ID as F1} from "../lib/game/frostlamp-season.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V231_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v231.ts";
import {S15_V232_ROSTER_VERSION as N,S15_JEWELRY_BOX_ID as A,S15_MAGICIANS_HAT_ID as P,lesserGiftPrice} from "../lib/game/s15-rotation-v232.ts";
const def=(id:string)=>{const d=ACTIVE_TRINKET_DEFINITIONS.find(t=>t.cardId===id);assert.ok(d);return d;};
const restore=(s:GameState)=>{const n=normalizePersistedGameState(JSON.parse(JSON.stringify(s)));assert.ok(n);return n as GameState;};
function fixture(v:PlayableRosterVersion){
 const s=createGame(7,undefined,F,v);assert.ok(s.activeTribes.includes("quilboar"));
 s.round=9;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
 for(const p of s.players){p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.board=[];p.hand=[];p.ghostHand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.freeRefreshes=0;p.gold=50;p.goldSpentThisTurn=0;p.tavernTier=5;}
 return s;
}
function offer(s:GameState,cardId:string,gold:number,seat=0){const t=def(cardId),p=s.players[seat];s.humanPlayerId=p.id;for(const x of s.players)x.isHuman=x.id===p.id;p.gold=gold;p.goldSpentThisTurn=0;s.pendingInteraction={kind:"trinketChoice",interactionId:"r273-"+cardId,playerId:p.id,sourceInstanceId:"r273-choice",trinketTier:t.tier,optionIds:[t.id]};return {type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:t.id} as const;}
function observed(s:GameState,a:GameAction){const rows:LesserGiftReceipt[]=[],r=gameTransitionWithLesserGiftDiagnostics(s,a,x=>rows.push(x));assert.deepEqual(r.state,gameReducer(s,a));return {s:r.state,rows,accepted:r.accepted};}
function phaseFixture(v:PlayableRosterVersion){let s=fixture(v);const inventory={...s.pool};const id="BG20_100";assert.ok(inventory[id]>0);for(const k in s.pool)s.pool[k]=0;s.pool[id]=1;
 s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop.length,1);inventory[id]--;s.pool=inventory;
 s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:s.players[0].hand[0].instanceId});const m=s.players[0].board[0];assert.ok(m);s.players[0].hand=[];m.attack=50;m.health=50;
 for(const [i,p] of s.players.entries()){p.alive=i<2;p.health=i<2?100:0;p.eliminatedRound=undefined;}
 s.players[1].board=[{...structuredClone(m),instanceId:"r273-wall",attack:1,health:1,poolCopies:0}];return s;
}

test("v232 prices only, actual old registry and inventory unchanged",()=>{
 for(const season of [undefined,F1,F]){const old=createGame(123,undefined,season,O),now=createGame(123,undefined,season,N);assert.deepEqual(old.pool,now.pool);assert.deepEqual(old.spellPool,now.spellPool);assert.deepEqual(minionDefinitionsForSeason(season,O),minionDefinitionsForSeason(season,N));restore(old);restore(now);}
 for(const d of ACTIVE_TRINKET_DEFINITIONS){const n=getTrinketDefinition(d.id,N),o=getTrinketDefinition(d.id,O);assert.deepEqual(n,d.cardId===A||d.cardId===P?{...o,cost:lesserGiftPrice(d.cardId,N)}:o);}
 for(const id of [A,P]){assert.ok(isV170TrinketAvailable(N,id));assert.equal(def(id).tier,"lesser");}
});
test("all eight seats native choice, actual payment and generated resources including legacy free-price receipt",()=>{
 for(const v of [N,O] as const)for(const id of [A,P]){
 const cost=lesserGiftPrice(id,v);
 for(let seat=0;seat<8;seat++){const s=fixture(v);s.round=6;const a=offer(s,id,cost,seat),pool={...s.pool},spells={...s.spellPool},r=observed(s,a),p=r.s.players[seat];assert.ok(p.trinketIds.includes(def(id).id));assert.equal(p.gold,0);assert.equal(p.goldSpentThisTurn,cost);const receipt=r.rows.find(x=>x.kind==="acquire");assert.ok(receipt?.kind==="acquire");assert.equal(receipt.source,"paid");assert.equal(receipt.cost,cost);assert.equal(receipt.goldBefore-receipt.goldAfter,cost);assert.equal(receipt.goldSpentDelta,cost);assert.deepEqual(r.s.spellPool,spells);assert.deepEqual(r.s.pool,pool);
 if(id===A){assert.equal(p.hand.length,1);assert.ok(p.hand[0].kind==="bloodGem"&&p.hand[0].bonusKeyword);}
 else {assert.deepEqual(p.hand.map(c=>c.kind==="minion"?c.tier:0).sort(),[1,1,2,2,3,3]);assert.ok(p.hand.every(c=>c.kind==="minion"&&c.poolCopies===0));}restore(r.s);}
 if(cost>0){const s=fixture(v),r=observed(s,offer(s,id,cost-1));assert.ok(!r.s.players[0].trinketIds.includes(def(id).id));assert.equal(r.s.players[0].gold,cost-1);assert.equal(r.s.players[0].goldSpentThisTurn,0);assert.equal(r.rows.length,0);}
 }
});
test("Jewelry Box actual generated keyword gem cast on a legal Quilboar and next turn supplies independent new gem",()=>{
 for(const v of [N,O] as const){let s=phaseFixture(v);const r=observed(s,offer(s,A,lesserGiftPrice(A,v)+8));s=r.s;
 const p=s.players[0],body=p.board[0],gem=p.hand[0];assert.ok(gem.kind==="bloodGem"&&gem.bonusKeyword);body.taunt=false;body.divineShield=false;body.reborn=false;const before=body.attack;
 s=gameReducer(restore(s),{type:"CAST_BLOOD_GEM",cardInstanceId:gem.instanceId,targetInstanceId:body.instanceId});const b=s.players[0].board[0];assert.ok(b.attack>before);assert.equal(gem.bonusKeyword==="tauntForQuilboar"?b.taunt:gem.bonusKeyword==="divineShieldForQuilboar"?b.divineShield:b.reborn,true);
 const combat=observed(s,{type:"END_TURN"});assert.equal(combat.s.phase,"combat");const next=observed(restore(combat.s),{type:"CONTINUE"});assert.equal(next.s.phase,"recruit");
 const reward=next.s.players[0].hand.filter(c=>c.kind==="bloodGem"&&c.bonusKeyword);assert.equal(reward.length,1);assert.notEqual(reward[0].instanceId,gem.instanceId);restore(next.s);}
});
test("actual hand capacity and generated tier draw receipts never debit shared inventory",()=>{
 for(const v of [N,O] as const)for(const id of [A,P])for(const cap of [4,9,10]){const s=fixture(v);for(let i=0;i<cap;i++)s.players[0].hand.push({kind:"bloodGem",instanceId:"r273-full-"+i,definitionId:"blood-gem",cardId:"BG20_GEM",name:"鲜血宝石",description:"使一个友方随从获得+1/+1。",spellFamily:"bloodGem"});
 const r=observed(s,offer(s,id,lesserGiftPrice(id,v)));assert.deepEqual(r.s.pool,s.pool);assert.deepEqual(r.s.spellPool,s.spellPool);const expected=Math.min(id===A?1:6,10-cap);assert.equal(r.s.players[0].hand.length,cap+expected);
 const rows=r.rows.filter(x=>x.kind==="gem"||x.kind==="minion");assert.equal(rows.length,id===A?1:6);assert.equal(rows.filter(x=>x.result==="created").length,expected);assert.equal(rows.filter(x=>x.result==="handFull").length,rows.length-expected);restore(r.s);}
});
