import assert from "node:assert/strict";
import test from "node:test";
import {AI_LIVE_POLICY_GENERATION,getAiPolicyGeneration,withAiPolicyGenerationOverrides} from "../lib/game/ai.ts";
import {ACTIVE_TRINKET_DEFINITIONS,advanceHeadlessGameWithPolicyComparison,advanceHeadlessGameWithTrinketOfferDiagnostics,aiVisiblePendantEstimate,createGame,createHeadlessLobbyGame,gameReducer,type RecruitEconomyChoiceDiagnostic} from "../lib/game/engine.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V217_ROSTER_VERSION as V,S15_REFLECTIVE_PENDANT_ID as P} from "../lib/game/s15-rotation-v217.ts";
import {S15_V216_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v216.ts";
const pendant=ACTIVE_TRINKET_DEFINITIONS.find(x=>x.cardId===P)!;
function fixture(){
 let q=createGame(0x229082,undefined,F,V);const owner=q.players[0],id=owner.shop[0].definitionId;owner.gold=20;
 q=gameReducer(q,{type:"BUY_MINION",shopIndex:0});
 const held=q.players[0].hand.find(x=>x.definitionId===id);assert.ok(held);
 q=gameReducer(q,{type:"PLAY_HAND_CARD",cardInstanceId:held.instanceId});const body=q.players[0].board[0];assert.ok(body);
 const s=createHeadlessLobbyGame(0x251002,undefined,F,V);s.phase="combat";s.round=5;s.pendingInteraction=null;s.systemEventId=null;s.lobbySystemsEnabled=true;s.lastBattle=null;s.lastRoundBattles=[];s.deferredTriplePlayerIds=[];s.winnerId=null;
 for(const p of s.players){p.alive=true;p.health=40;p.armor=0;delete p.eliminatedRound;delete p.placement;p.heroPowerId=null;p.heroPowerCounters={};p.systemEventCounters={};p.trinketIds=[];p.trinketCounters={};p.trinketSelections={};p.pendingMysteryCubeReplacementIds=[];p.pendingSystemSpellIds=[];p.hand=[];p.shop=[];p.frozen=false;p.gold=10;p.maxGold=10;p.pendingNextTurnGold=0;p.tavernTier=3;
  p.board=[0,1].map(n=>({...structuredClone(body),instanceId:"r251-control-"+p.id+"-"+n,poolCopies:0}));}
 return s;
}
test("Pendant visible score is fixed to physical source probability, plain copies, reserve and strict original rule boundaries",()=>{
 const s=fixture(),p=s.players[1];s.round=6;
 const estimate=()=>aiVisiblePendantEstimate(s,p,pendant);
 assert.deepEqual(estimate(),{pPair:0,pTriple:1,bonus:8.75,remainingGold:5,score:18.75});
 p.board[1].golden=true;assert.deepEqual(estimate(),{pPair:1,pTriple:0,bonus:6.75,remainingGold:5,score:16.75});
 p.hand=[{...p.board[0],instanceId:"held"}];assert.equal(estimate()?.pTriple,1);
 const clone=structuredClone(s);s.rngState^=123456;assert.deepEqual(estimate(),aiVisiblePendantEstimate(clone,clone.players[1],pendant));
 const board=p.board;p.board=[];assert.equal(estimate(),null);p.board=board;
 p.gold=7;assert.equal(estimate(),null);p.gold=8;assert.equal(estimate()?.remainingGold,3);
 p.hand=Array.from({length:10},(_,i)=>({...board[0],instanceId:"full"+i}));assert.equal(estimate(),null);p.hand=[];
 s.deferredTriplePlayerIds=[p.id];assert.equal(estimate(),null);s.deferredTriplePlayerIds=[];
 p.systemEventCounters.falseIdolsActive=1;assert.equal(estimate(),null);p.systemEventCounters={};
 const original=p.board;p.board=[{...original[0],definitionId:"BG26_175"}];assert.equal(estimate(),null);
 p.board=[{...original[0],definitionId:"BG33_890t"}];assert.equal(estimate()?.pPair,0);assert.equal(estimate()?.pTriple,0);p.board=original;
 s.round=7;assert.equal(estimate(),null);s.round=6;
 s.contentVersion=OLD;assert.equal(estimate(),null);s.contentVersion=V;
 assert.equal(getAiPolicyGeneration(p.id),AI_LIVE_POLICY_GENERATION);
 assert.equal(withAiPolicyGenerationOverrides(new Map([[p.id,"pendant-visible-v7"]]),()=>getAiPolicyGeneration(p.id)),"pendant-visible-v7");
 assert.equal(getAiPolicyGeneration(p.id),AI_LIVE_POLICY_GENERATION);
});
test("controlled true standard offer selects and pays native Pendant only when its candidate score wins",()=>{
 const base=fixture();let found=false;
 for(let i=1;i<=128&&!found;i++){
  const s=structuredClone(base);s.rngState=Math.imul(i,0x9e3779b1)>>>0;
  const obs:RecruitEconomyChoiceDiagnostic[]=[];const old=advanceHeadlessGameWithTrinketOfferDiagnostics(s,()=>{},r=>obs.push(r));
  const o=obs.find(r=>r.seat!=="player-0"&&r.pendantEstimate&&r.chosenId!==pendant.id&&r.options.filter(x=>x.affordable).every(x=>x.cardId===P||x.score<r.pendantEstimate!.score));
  if(!o)continue;
  const before=structuredClone(s),rows:RecruitEconomyChoiceDiagnostic[]=[],diff:string[]=[];
  const next=advanceHeadlessGameWithPolicyComparison(s,new Map([[o.seat,"pendant-visible-v7"]]),new Set([o.seat]),AI_LIVE_POLICY_GENERATION,(id,changed,source)=>{if(changed)diff.push(id+"-"+source);},r=>rows.push(r));
  const a=rows.find(r=>r.seat===o.seat);assert.ok(a&&a.actualAccepted&&a.chosenParity&&a.liveUntouched);assert.deepEqual(a.before,o.before);assert.equal(a.chosenId,pendant.id);
  assert.equal(diff[0],o.seat+"-trinket");assert.equal(diff.length,1);assert.deepEqual(s,before);
  const branch=a.branches.find(x=>x.id===pendant.id);assert.ok(branch?.accepted);
  assert.ok(branch.receipts.some(r=>r.kind==="acquire"&&r.source==="paid"&&r.cost===5&&r.goldSpentDelta===5));
  assert.ok(branch.receipts.some(r=>r.kind==="reward"&&r.result==="drawn"&&r.draw?.poolCopies===0));
  assert.ok(next.players.find(p=>p.id===o.seat)?.trinketIds.includes(pendant.id));
  assert.ok(!old.players.find(p=>p.id===o.seat)?.trinketIds.includes(pendant.id));found=true;
 }
 assert.ok(found,"controlled actual offer not encountered");
});
