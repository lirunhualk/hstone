import assert from "node:assert/strict";
import test from "node:test";
import {ACTIVE_TRINKET_DEFINITIONS,createGame,gameReducer,getTrinketDefinition,gameTransitionWithPirateBountyDiagnostics,type PirateBountyReceipt,type GameState,type GameAction} from "../lib/game/engine.ts";
import {minionDefinitionsForSeason,isBountyTavernSpellDefinitionId,type PlayableRosterVersion} from "../lib/game/content.ts";
import {getTrinketAliasKind} from "../lib/game/lobby-systems.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {FROSTLAMP_SEASON_ID as F,FROSTLAMP_V1_SEASON_ID as F1} from "../lib/game/frostlamp-season.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V230_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v230.ts";
import {S15_V231_ROSTER_VERSION as N,S15_SUNKEN_ANCHOR_ID as A,S15_PRIVATEER_PORTRAIT_ID as P,pirateBountyPrice} from "../lib/game/s15-rotation-v231.ts";
const def=(id:string)=>{const d=ACTIVE_TRINKET_DEFINITIONS.find(t=>t.cardId===id);assert.ok(d);return d;};
const restore=(s:GameState)=>{const n=normalizePersistedGameState(JSON.parse(JSON.stringify(s)));assert.ok(n);return n as GameState;};
function fixture(v:PlayableRosterVersion){
 const s=createGame(1,undefined,F,v);assert.ok(s.activeTribes.includes("pirate"));
 s.round=9;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
 for(const p of s.players){p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.board=[];p.hand=[];p.ghostHand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.freeRefreshes=0;p.gold=50;p.goldSpentThisTurn=0;p.tavernTier=5;}
 return s;
}
function offer(s:GameState,cardId:string,gold:number,seat=0){const t=def(cardId),p=s.players[seat];s.humanPlayerId=p.id;for(const x of s.players)x.isHuman=x.id===p.id;p.gold=gold;p.goldSpentThisTurn=0;s.pendingInteraction={kind:"trinketChoice",interactionId:"r272-"+cardId,playerId:p.id,sourceInstanceId:"r272-choice",trinketTier:t.tier,optionIds:[t.id]};return {type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:t.id} as const;}
function observed(s:GameState,a:GameAction){const rows:PirateBountyReceipt[]=[],r=gameTransitionWithPirateBountyDiagnostics(s,a,x=>rows.push(x));assert.deepEqual(r.state,gameReducer(s,a));return {s:r.state,rows,accepted:r.accepted};}
function phaseFixture(v:PlayableRosterVersion){let s=fixture(v);const inventory={...s.pool};const id="s15-BG37_314";assert.ok(inventory[id]>0);for(const k in s.pool)s.pool[k]=0;s.pool[id]=1;
 s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop.length,1);inventory[id]--;s.pool=inventory;
 s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:s.players[0].hand[0].instanceId});const m=s.players[0].board[0];assert.ok(m);m.attack=50;m.health=50;
 for(const [i,p] of s.players.entries()){p.alive=i<2;p.health=i<2?100:0;p.eliminatedRound=undefined;}
 s.players[1].board=[{...structuredClone(m),instanceId:"r272-wall",attack:1,health:1,poolCopies:0}];return s;
}
const bountyCount=(s:GameState,seat=0)=>s.players[seat].hand.filter(c=>c.kind==="tavernSpell"&&isBountyTavernSpellDefinitionId(c.definitionId)).length;
test("v231 only current price changes, complete original active old mechanics and inventories unchanged",()=>{
 for(const season of [undefined,F1,F]){const old=createGame(123,undefined,season,O),now=createGame(123,undefined,season,N);assert.deepEqual(old.pool,now.pool);assert.deepEqual(old.spellPool,now.spellPool);assert.deepEqual(minionDefinitionsForSeason(season,O),minionDefinitionsForSeason(season,N));restore(old);restore(now);}
 for(const d of ACTIVE_TRINKET_DEFINITIONS){const n=getTrinketDefinition(d.id,N),o=getTrinketDefinition(d.id,O);assert.deepEqual(n,d.cardId===A||d.cardId===P?{...o,cost:pirateBountyPrice(d.cardId,N)}:o);}
 for(const id of [A,P])assert.ok(isV170TrinketAvailable(N,id));assert.equal(def(A).tier,"lesser");assert.equal(def(P).tier,"greater");
});
test("all eight controlled native seats actual paid prices and exact generated Bounty and Privateer, insufficient gold rejects",()=>{
 for(const v of [N,O] as const)for(const id of [A,P]){const cost=pirateBountyPrice(id,v);
 for(let seat=0;seat<8;seat++){const s=fixture(v);s.round=id===A?6:9;const a=offer(s,id,cost,seat),pool={...s.pool},spells={...s.spellPool},r=observed(s,a),p=r.s.players[seat];assert.ok(p.trinketIds.includes(def(id).id));assert.equal(p.gold,0);assert.equal(p.goldSpentThisTurn,cost);const receipt=r.rows.find(x=>x.kind==="acquire");assert.ok(receipt?.kind==="acquire");assert.equal(receipt.source,"paid");assert.equal(receipt.cost,cost);assert.equal(receipt.goldBefore-receipt.goldAfter,cost);assert.equal(receipt.goldSpentDelta,cost);assert.equal(bountyCount(r.s,seat),2);assert.deepEqual(r.s.spellPool,spells);assert.deepEqual(r.s.pool,pool);assert.equal(p.hand.filter(c=>c.kind==="minion"&&c.definitionId==="BG33_825"&&c.poolCopies===0).length,id===P?1:0);restore(r.s);}
 const s=fixture(v),r=observed(s,offer(s,id,cost-1));assert.ok(!r.s.players[0].trinketIds.includes(def(id).id));assert.equal(r.s.players[0].gold,cost-1);assert.equal(r.s.players[0].goldSpentThisTurn,0);assert.equal(r.rows.length,0);}
});
test("actual generated Privateer is played and actual generated selfish Bounty resolves twice, no inventory claim or fake cast",()=>{
 for(const v of [N,O] as const){const s=fixture(v),r=observed(s,offer(s,P,pirateBountyPrice(P,v)+3));let n=r.s;const minion=n.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId==="BG33_825");assert.ok(minion);const bounty=n.players[0].hand.find(c=>c.definitionId==="tavern-spell-selfish-bounty");assert.ok(bounty);n=gameReducer(n,{type:"PLAY_HAND_CARD",cardInstanceId:minion.instanceId});const p=n.players[0],b=p.board[0];assert.deepEqual([b.attack,b.health],[8,8]);const next=gameReducer(n,{type:"CAST_TAVERN_SPELL",cardInstanceId:bounty.instanceId});assert.deepEqual([next.players[0].board[0].attack,next.players[0].board[0].health],[20,20]);assert.equal(next.players[0].tavernSpellsCast-p.tavernSpellsCast,2);assert.ok(!next.players[0].hand.some(c=>c.instanceId===bounty.instanceId));restore(next);}
});
test("actual turn-start repeats two per owner; Souvenir acquisition does not replay one-shot and both legitimate copies start separately",()=>{
 for(const v of [N,O] as const)for(const id of [A,P]){let s=phaseFixture(v);if(id===P){s=observed(s,offer(s,"BG30_MagicItem_888",50)).s;assert.ok(s.players[0].trinketIds.includes(def("BG30_MagicItem_888").id));}
 const r=observed(s,offer(s,id,pirateBountyPrice(id,v)+8));s=r.s;assert.equal(bountyCount(s),2);const own=s.players[0].trinketIds.filter(t=>getTrinketDefinition(t,v).cardId===id);assert.equal(own.length,id===P?2:1);if(id===P){assert.ok(own.some(t=>getTrinketAliasKind(t)==="souvenirCopy"));assert.equal(s.players[0].hand.filter(c=>c.kind==="minion"&&c.definitionId==="BG33_825").length,1);const alias=r.rows.find(x=>x.kind==="acquire"&&x.source==="souvenirCopy");assert.ok(alias?.kind==="acquire");assert.equal(alias.cost,0);}
 const b=observed(s,{type:"END_TURN"});assert.equal(b.s.phase,"combat");const next=observed(restore(b.s),{type:"CONTINUE"});assert.equal(next.s.phase,"recruit");assert.equal(bountyCount(next.s),id===P?6:4);const starts=next.rows.filter((x):x is Extract<PirateBountyReceipt,{kind:"bounty"}>=>x.kind==="bounty"&&x.origin==="start"&&x.seat==="player-0");assert.equal(starts.length,own.length*2);assert.ok(own.every(t=>starts.filter(x=>x.id===t&&x.result==="created").length===2));assert.equal(next.rows.filter(x=>x.kind==="privateer").length,0);restore(next.s);
 }
});
test("actual hand 9/10 capacity records real blocked results; generated spells never use shared inventory",()=>{
 for(const v of [N,O] as const)for(const id of [A,P])for(const cap of [9,10]){const s=fixture(v);for(let i=0;i<cap;i++)s.players[0].hand.push({kind:"bloodGem",instanceId:"r272-full-"+i,definitionId:"blood-gem",cardId:"BG20_GEM",name:"鲜血宝石",description:"使一个友方随从获得+1/+1。",spellFamily:"bloodGem"});
  const r=observed(s,offer(s,id,pirateBountyPrice(id,v)));assert.equal(r.s.players[0].hand.length,10);assert.equal(bountyCount(r.s),id===A&&cap===9?1:0);assert.deepEqual(r.s.spellPool,s.spellPool);assert.deepEqual(r.s.pool,s.pool);const attempts=r.rows.filter((x):x is Extract<PirateBountyReceipt,{kind:"bounty"}>=>x.kind==="bounty");assert.equal(attempts.length,2);assert.equal(attempts.filter(x=>x.result==="handFull").length,id===A&&cap===9?1:2);if(id===P){const p=r.rows.find(x=>x.kind==="privateer");assert.ok(p?.kind==="privateer");assert.equal(p.result,cap===9?"created":"handFull");}restore(r.s);}
});
test("two actual shared Privateers plus generated Portrait copy resolve real golden with only two shared claims",()=>{
 for(const v of [N,O] as const){let s=fixture(v);const inventory={...s.pool},id="BG33_825";assert.ok(inventory[id]>=2);for(const k in s.pool)s.pool[k]=0;s.pool[id]=2;
 s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop.length,2);inventory[id]-=2;s.pool=inventory;
 for(let i=0;i<2;i++){s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});const h=s.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===id);assert.ok(h);s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:h.instanceId});}
 assert.equal(s.players[0].board.filter(c=>c.definitionId===id&&c.poolCopies===1).length,2);const prior=s.pool[id],r=observed(s,offer(s,P,pirateBountyPrice(P,v)+5));assert.equal(r.s.pool[id],prior);
 const g=r.s.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===id&&c.golden);assert.ok(g?.kind==="minion");assert.equal(g.poolCopies,2);assert.equal(g.grantsTripleReward,true);assert.equal(bountyCount(r.s),2);const grant=r.rows.find(x=>x.kind==="privateer");assert.ok(grant?.kind==="privateer"&&grant.card);assert.equal(grant.result,"resolvedTriple");assert.equal(grant.card.poolCopies,0);restore(r.s);
 }
});
