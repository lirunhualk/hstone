import assert from "node:assert/strict";
import test from "node:test";
import {advanceHeadlessGame,advanceHeadlessGameWithNeutralTrinketOpportunityDiagnostics,createGame,createHeadlessLobbyGame,gameReducer,qualifiesNeutralTrinketOpportunity,type GameState,type NeutralTrinketOpportunityIntervention} from "../lib/game/engine.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V196_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v196.ts";
import {S15_V197_ROSTER_VERSION as V} from "../lib/game/s15-rotation-v197.ts";
const ANVIL="BG30_MagicItem_403",EYE="BG30_MagicItem_981";
function controlledNativeBody(){
 let s=createGame(0x229082,undefined,F,V);const p=s.players[0],id="frostlamp-snow-courier";
 assert.ok(s.pool[id]>0);p.gold=20;p.tavernTier=6;p.shop=[];for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool[id]=1;
 s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop[0].definitionId,id);s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});
 const held=s.players[0].hand.find(c=>c.definitionId===id);assert.ok(held);s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:held.instanceId});
 const b=s.players[0].board[0];assert.deepEqual(b.tribes,[]);return b;
}
function fixture(round:number):GameState{
 const s=createHeadlessLobbyGame(0x22908a,undefined,F,V),body=controlledNativeBody();s.phase="combat";s.round=round-1;s.pendingInteraction=null;s.systemEventId=null;s.lobbySystemsEnabled=true;s.lastBattle=null;s.lastRoundBattles=[];s.deferredTriplePlayerIds=[];s.winnerId=null;
 for(const p of s.players){p.alive=true;p.health=40;p.armor=0;delete p.eliminatedRound;delete p.placement;p.heroPowerId=null;p.heroPowerCounters={};p.systemEventCounters={};p.trinketIds=[];p.trinketCounters={};p.trinketSelections={};p.pendingMysteryCubeReplacementIds=[];p.pendingSystemSpellIds=[];p.hand=[];p.shop=[];p.frozen=false;p.gold=10;p.maxGold=10;p.pendingNextTurnGold=0;p.board=[0,1].map(n=>({...structuredClone(body),definitionId:body.definitionId,instanceId:"r229-control-"+p.id+"-"+n,poolCopies:0}));}
 return s;
}
test("neutral trinket observation leaves ordinary v196/v197 native headless sequence identical and detached",()=>{
 for(const v of [OLD,V] as const){
  const s=createHeadlessLobbyGame(0x229059,undefined,F,v),original=structuredClone(s);
  const r=advanceHeadlessGameWithNeutralTrinketOpportunityDiagnostics(s);assert.deepEqual(r.next,advanceHeadlessGame(s));assert.deepEqual(s,original);assert.equal(r.interventions,0);
 }
});
test("actual controlled visible Anvil and Eye alternatives isolate one native paid choice; defensive invalid intervention, exact offer parity",()=>{
 for(const [round,cardId] of [[6,EYE],[9,ANVIL]] as const){
  const base=fixture(round);let found:{s:GameState;baseline:ReturnType<typeof advanceHeadlessGameWithNeutralTrinketOpportunityDiagnostics>;which:NeutralTrinketOpportunityIntervention}|undefined;
  for(let i=1;i<=128;i++){
   const s=structuredClone(base);s.rngState=Math.imul(i,0x9e3779b1)>>>0;const baseline=advanceHeadlessGameWithNeutralTrinketOpportunityDiagnostics(s);
   const o=baseline.offers.find(o=>o.acquired&&o.options.some(d=>d.cardId===cardId&&qualifiesNeutralTrinketOpportunity(o,d.id)));
   if(!o)continue;
   const d=o.options.find(d=>d.cardId===cardId&&qualifiesNeutralTrinketOpportunity(o,d.id));assert.ok(d&&o.baselineChosenId);
   found={s,baseline,which:{seat:o.seat,source:o.source,round:o.round,optionId:d.id,baselineChosenId:o.baselineChosenId}};break;
  }
  assert.ok(found);const before=structuredClone(found.s);assert.deepEqual(found.baseline.next,advanceHeadlessGame(found.s));
  const branch=advanceHeadlessGameWithNeutralTrinketOpportunityDiagnostics(found.s,found.which);assert.equal(branch.interventions,1);assert.deepEqual(found.s,before);
  const o=found.baseline.offers.find(o=>o.seat===found.which.seat&&o.source===found.which.source),a=branch.offers.find(o=>o.seat===found.which.seat&&o.source===found.which.source);assert.ok(o&&a);
  assert.deepEqual(a.board,o.board);assert.deepEqual(a.options,o.options);assert.equal(a.gold,o.gold);assert.equal(a.baselineChosenId,o.actualChosenId);assert.equal(a.actualChosenId,found.which.optionId);assert.notEqual(a.actualChosenId,o.actualChosenId);
  const receipt=branch.receipts.find(r=>r.kind==="acquire"&&r.seat===a.seat&&r.id===a.actualChosenId&&r.source==="paid");assert.ok(receipt?.kind==="acquire");assert.equal(receipt.cost,cardId===ANVIL?1:2);assert.equal(receipt.goldSpentDelta,receipt.cost);
  assert.ok(branch.next.players.find(p=>p.id===a.seat)?.trinketIds.includes(found.which.optionId));
  assert.throws(()=>advanceHeadlessGameWithNeutralTrinketOpportunityDiagnostics(found.s,{...found.which,round:found.which.round+1}),/exactly one/);
  assert.throws(()=>advanceHeadlessGameWithNeutralTrinketOpportunityDiagnostics(found.s,{...found.which,baselineChosenId:"incorrect"}),/did not match/);
  assert.equal(qualifiesNeutralTrinketOpportunity({...o,seat:"player-0"},found.which.optionId),false);
  assert.equal(qualifiesNeutralTrinketOpportunity({...o,board:o.board.slice(0,1)},found.which.optionId),false);
  assert.equal(qualifiesNeutralTrinketOpportunity({...o,board:o.board.map(m=>({...m,tribes:["all"]}))},found.which.optionId),false);
  assert.equal(qualifiesNeutralTrinketOpportunity({...o,source:"trip-voucher-replacement"},found.which.optionId),false);
  if(cardId===EYE)assert.equal(qualifiesNeutralTrinketOpportunity({...o,handSize:9},found.which.optionId),false);
  assert.deepEqual(advanceHeadlessGameWithNeutralTrinketOpportunityDiagnostics(found.s).next,found.baseline.next);
 }
});
