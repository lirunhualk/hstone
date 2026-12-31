import assert from "node:assert/strict";
import test from "node:test";
import {AI_LIVE_POLICY_GENERATION,getAiPolicyGeneration,withAiPolicyGenerationOverrides} from "../lib/game/ai.ts";
import {ACTIVE_TRINKET_DEFINITIONS,advanceHeadlessGameWithPolicyComparison,advanceHeadlessGameWithTrinketOfferDiagnostics,aiVisibleBobEstimate,createGame,createHeadlessLobbyGame,gameReducer,type RecruitEconomyChoiceDiagnostic,type RecruitEconomyReceipt} from "../lib/game/engine.ts";
import {getMinionDefinition} from "../lib/game/content.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V217_ROSTER_VERSION as V,S15_BOB_BLEHEAD_ID as M} from "../lib/game/s15-rotation-v217.ts";
import {S15_V216_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v216.ts";
const bob=ACTIVE_TRINKET_DEFINITIONS.find(x=>x.cardId===M)!;
function fixture(){
 let q=createGame(0x229082,undefined,F,V);const owner=q.players[0],id=owner.shop[1].definitionId;owner.gold=20;
 const d=getMinionDefinition(id);assert.ok(d.battlecry||d.interactiveBattlecry||d.printedMechanics?.includes("BATTLECRY"));
 q=gameReducer(q,{type:"BUY_MINION",shopIndex:1});const held=q.players[0].hand.find(x=>x.definitionId===id);assert.ok(held);
 q=gameReducer(q,{type:"PLAY_HAND_CARD",cardInstanceId:held.instanceId});const body=q.players[0].board[0];assert.ok(body);
 const s=createHeadlessLobbyGame(0x252002,undefined,F,V);s.phase="combat";s.round=5;s.pendingInteraction=null;s.systemEventId=null;s.lobbySystemsEnabled=true;s.lastBattle=null;s.lastRoundBattles=[];s.deferredTriplePlayerIds=[];s.winnerId=null;s.activeTribes=[...q.activeTribes];
 for(const p of s.players){p.alive=true;p.health=40;p.armor=0;delete p.eliminatedRound;delete p.placement;p.heroPowerId=null;p.heroPowerCounters={};p.systemEventCounters={};p.trinketIds=[];p.trinketCounters={};p.trinketSelections={};p.pendingMysteryCubeReplacementIds=[];p.pendingSystemSpellIds=[];p.hand=[];p.shop=[];p.frozen=false;p.gold=10;p.maxGold=10;p.pendingNextTurnGold=0;p.tavernTier=3;p.board=[0,1].map(n=>({...structuredClone(body),instanceId:"r253-control-"+p.id+"-"+n,poolCopies:0}));}
 return s;
}
test("Bobblehead fixed public prior cannot read hidden stock, opponents, RNG; capacity and ordinary pair/triple visible",()=>{
 const s=fixture(),p=s.players[1];s.round=6;
 const estimate=()=>aiVisibleBobEstimate(s,p,bob);
 const v=estimate();assert.ok(v&&v.highPrints>0&&v.A.weight>v.H.weight&&v.A.e<v.H.e&&v.A.pTriple>0&&v.H.pTriple===0&&v.L===1/2&&v.remainingGold===10);
 assert.equal(v.score,14+v.D*(v.G+2*(v.H.e-v.A.e)+2*(v.H.pPair-v.A.pPair)+4*(v.H.pTriple-v.A.pTriple)-2*v.L));
 const hidden=structuredClone(s),own=hidden.players[1];
 Object.defineProperty(hidden,"pool",{get(){throw Error("hidden stock accessed");}});
 Object.defineProperty(hidden,"rngState",{get(){throw Error("RNG accessed");}});
 Object.defineProperty(hidden,"players",{get(){throw Error("opponent state accessed");}});
 assert.deepEqual(aiVisibleBobEstimate(hidden,own,bob),v);
 p.board[1].golden=true;assert.ok(estimate()!.A.pPair>0&&estimate()!.A.pTriple===0);
 const original=p.board;
 p.gold=0;assert.equal(estimate()?.G,4.5);p.gold=10;
 p.tavernTier=2;assert.equal(estimate(),null);p.tavernTier=3;
 p.systemEventCounters.tierMatchOnly=1;assert.equal(estimate(),null);p.systemEventCounters={};
 s.deferredTriplePlayerIds=[p.id];assert.equal(estimate(),null);s.deferredTriplePlayerIds=[];
 p.systemEventCounters.falseIdolsActive=1;assert.equal(estimate(),null);p.systemEventCounters={};
 p.board=[{...original[0],definitionId:"BG26_175"}];assert.equal(estimate(),null);p.board=original;
 s.round=7;assert.equal(estimate(),null);s.round=6;s.contentVersion=OLD;assert.equal(estimate(),null);s.contentVersion=V;
 assert.equal(getAiPolicyGeneration(p.id),AI_LIVE_POLICY_GENERATION);
 assert.equal(withAiPolicyGenerationOverrides(new Map([[p.id,"bob-visible-v7"]]),()=>getAiPolicyGeneration(p.id)),"bob-visible-v7");
 assert.equal(getAiPolicyGeneration(p.id),AI_LIVE_POLICY_GENERATION);
});
test("real same-point standard Bobblehead scored, zero fee, immediate three gold and later restricted shop without forcing",()=>{
 const base=fixture();let found=false;
 for(let i=1;i<=128&&!found;i++){
  const s=structuredClone(base);s.rngState=Math.imul(i,0x9e3779b1)>>>0;
  const obs:RecruitEconomyChoiceDiagnostic[]=[],old=advanceHeadlessGameWithTrinketOfferDiagnostics(s,()=>{},r=>obs.push(r));
  const o=obs.find(r=>r.seat!=="player-0"&&r.bobEstimate&&r.chosenId!==bob.id&&r.options.filter(x=>x.affordable).every(x=>x.cardId===M||x.score<r.bobEstimate!.score)&&r.branches.some(b=>b.id===bob.id&&b.receipts.some(x=>x.kind==="bobGold"&&x.goldAfter-x.goldBefore===3)));
  if(!o)continue;
  const before=structuredClone(s),rows:RecruitEconomyChoiceDiagnostic[]=[],receipts:RecruitEconomyReceipt[]=[],diff:string[]=[];
  const next=advanceHeadlessGameWithPolicyComparison(s,new Map([[o.seat,"bob-visible-v7"]]),new Set([o.seat]),AI_LIVE_POLICY_GENERATION,(id,changed,source)=>{if(changed)diff.push(id+"-"+source);},r=>rows.push(r),r=>receipts.push(r));
  const a=rows.find(r=>r.seat===o.seat);assert.ok(a&&a.actualAccepted&&a.chosenParity&&a.liveUntouched);assert.deepEqual(a.before,o.before);assert.equal(a.chosenId,bob.id);
  assert.deepEqual(diff,[o.seat+"-trinket"]);assert.deepEqual(s,before);
  const branch=a.branches.find(x=>x.id===bob.id);assert.ok(branch?.accepted);
  const paid=branch.receipts.find(r=>r.kind==="acquire"&&r.id===bob.id);assert.ok(paid?.kind==="acquire"&&paid.source==="paid"&&paid.cost===0&&paid.goldSpentDelta===0);
  const r=branch.receipts.find(x=>x.kind==="bobGold"&&x.id===bob.id);
  assert.ok(r?.kind==="bobGold"&&r.goldAfter-r.goldBefore===3&&r.maxGold===a.before.maxGold);
  assert.equal(a.actualAfter.gold-a.before.gold,3);assert.deepEqual(a.actualAfter.board,a.before.board);assert.deepEqual(a.actualAfter.hand,a.before.hand);
  assert.ok(receipts.some(x=>JSON.stringify(x)===JSON.stringify(r))&&receipts.some(x=>JSON.stringify(x)===JSON.stringify(paid)));
  assert.ok(next.players.find(p=>p.id===o.seat)?.trinketIds.includes(bob.id));
  assert.ok(!old.players.find(p=>p.id===o.seat)?.trinketIds.includes(bob.id));
  const later:RecruitEconomyReceipt[]=[];
  const combat=advanceHeadlessGameWithTrinketOfferDiagnostics(next,()=>{},undefined,x=>later.push(x));
  assert.equal(combat.phase,"combat");
  const r7=advanceHeadlessGameWithTrinketOfferDiagnostics(combat,()=>{},undefined,x=>later.push(x));
  assert.equal(r7.round,7);
  assert.ok(later.some(x=>x.kind==="shop"&&x.seat===o.seat&&x.draw&&x.draw.tier>=3));
  for(const x of later)if(x.kind==="shop"&&x.seat===o.seat&&x.draw)assert.ok(x.draw.tier>=3&&x.draw.tier<=x.maximumTier&&x.draw.poolBefore-x.draw.poolAfter===1);
  found=true;
 }
 assert.ok(found,"controlled actual offer not encountered");
});
