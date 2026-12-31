import assert from "node:assert/strict";
import test from "node:test";
import {AI_LIVE_POLICY_GENERATION,getAiPolicyGeneration,withAiPolicyGenerationOverrides} from "../lib/game/ai.ts";
import {ACTIVE_TRINKET_DEFINITIONS,advanceHeadlessGameWithPolicyComparison,advanceHeadlessGameWithTrinketOfferDiagnostics,aiVisibleMusicEstimate,createGame,createHeadlessLobbyGame,gameReducer,type RecruitEconomyChoiceDiagnostic,type RecruitEconomyReceipt} from "../lib/game/engine.ts";
import {getMinionDefinition} from "../lib/game/content.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V217_ROSTER_VERSION as V,S15_MUSIC_BOX_ID as M} from "../lib/game/s15-rotation-v217.ts";
import {S15_V216_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v216.ts";
const music=ACTIVE_TRINKET_DEFINITIONS.find(x=>x.cardId===M)!;
function fixture(){
 let q=createGame(0x229082,undefined,F,V);const owner=q.players[0],id=owner.shop[1].definitionId;owner.gold=20;
 const d=getMinionDefinition(id);assert.ok(d.battlecry||d.interactiveBattlecry||d.printedMechanics?.includes("BATTLECRY"));
 q=gameReducer(q,{type:"BUY_MINION",shopIndex:1});const held=q.players[0].hand.find(x=>x.definitionId===id);assert.ok(held);
 q=gameReducer(q,{type:"PLAY_HAND_CARD",cardInstanceId:held.instanceId});const body=q.players[0].board[0];assert.ok(body);
 const s=createHeadlessLobbyGame(0x252002,undefined,F,V);s.phase="combat";s.round=5;s.pendingInteraction=null;s.systemEventId=null;s.lobbySystemsEnabled=true;s.lastBattle=null;s.lastRoundBattles=[];s.deferredTriplePlayerIds=[];s.winnerId=null;s.activeTribes=[...q.activeTribes];
 for(const p of s.players){p.alive=true;p.health=40;p.armor=0;delete p.eliminatedRound;delete p.placement;p.heroPowerId=null;p.heroPowerCounters={};p.systemEventCounters={};p.trinketIds=[];p.trinketCounters={};p.trinketSelections={};p.pendingMysteryCubeReplacementIds=[];p.pendingSystemSpellIds=[];p.hand=[];p.shop=[];p.frozen=false;p.gold=10;p.maxGold=10;p.pendingNextTurnGold=0;p.tavernTier=3;p.board=[0,1].map(n=>({...structuredClone(body),instanceId:"r252-control-"+p.id+"-"+n,poolCopies:0}));}
 return s;
}
test("Music Box fixed public prior cannot read hidden stock, opponents, RNG; capacity and ordinary pair/triple visible",()=>{
 const s=fixture(),p=s.players[1];s.round=6;
 const estimate=()=>aiVisibleMusicEstimate(s,p,music);
 const v=estimate();assert.ok(v&&v.eligiblePrints>0&&v.priorWeight>0&&v.pTriple>0&&v.pPair===0&&v.B===1&&v.H===1&&v.V===3&&v.remainingGold===10);
 assert.equal(v.score,14+v.D*(v.V+v.pPair+3*v.pTriple+1.25*v.H*v.V));
 // Enforce that the scoring path never touches hidden stock/opponent access at all.
 const hidden=structuredClone(s),own=hidden.players[1];
 Object.defineProperty(hidden,"pool",{get(){throw Error("hidden stock accessed");}});
 Object.defineProperty(hidden,"rngState",{get(){throw Error("RNG accessed");}});
 Object.defineProperty(hidden,"players",{get(){throw Error("opponent state accessed");}});
 assert.deepEqual(aiVisibleMusicEstimate(hidden,own,music),v);
 p.board[1].golden=true;assert.ok(estimate()!.pPair>0&&estimate()!.pTriple===0);
 const original=p.board;p.board=Array.from({length:7},(_,i)=>({...original[0],instanceId:"b"+i,golden:true}));
 assert.equal(estimate()?.B,0);assert.equal(estimate()?.V,0.5);p.board=original;
 p.hand=Array.from({length:9},(_,i)=>({...p.board[0],instanceId:"hand"+i,golden:true}));assert.equal(estimate()?.H,1/3);
 p.hand.push({...p.hand[0],instanceId:"extra"});assert.equal(estimate(),null);p.hand=[];
 p.gold=0;assert.ok(estimate()?.remainingGold===0);
 s.deferredTriplePlayerIds=[p.id];assert.equal(estimate(),null);s.deferredTriplePlayerIds=[];
 p.systemEventCounters.falseIdolsActive=1;assert.equal(estimate(),null);p.systemEventCounters={};
 p.board=[{...original[0],definitionId:"BG26_175"}];assert.equal(estimate(),null);p.board=original;
 s.round=7;assert.equal(estimate(),null);s.round=6;s.contentVersion=OLD;assert.equal(estimate(),null);s.contentVersion=V;
 assert.equal(getAiPolicyGeneration(p.id),AI_LIVE_POLICY_GENERATION);
 assert.equal(withAiPolicyGenerationOverrides(new Map([[p.id,"music-visible-v7"]]),()=>getAiPolicyGeneration(p.id)),"music-visible-v7");
 assert.equal(getAiPolicyGeneration(p.id),AI_LIVE_POLICY_GENERATION);
});
test("real same-point standard Music Box scored, zero fee, actual pool debit and delivery without forcing",()=>{
 const base=fixture();let found=false;
 for(let i=1;i<=128&&!found;i++){
  const s=structuredClone(base);s.rngState=Math.imul(i,0x9e3779b1)>>>0;
  const obs:RecruitEconomyChoiceDiagnostic[]=[],old=advanceHeadlessGameWithTrinketOfferDiagnostics(s,()=>{},r=>obs.push(r));
  const o=obs.find(r=>r.seat!=="player-0"&&r.musicEstimate&&r.chosenId!==music.id&&r.options.filter(x=>x.affordable).every(x=>x.cardId===M||x.score<r.musicEstimate!.score)&&r.branches.some(b=>b.id===music.id&&b.receipts.some(x=>x.kind==="reward"&&x.result==="drawn")));
  if(!o)continue;
  const before=structuredClone(s),rows:RecruitEconomyChoiceDiagnostic[]=[],receipts:RecruitEconomyReceipt[]=[],diff:string[]=[];
  const next=advanceHeadlessGameWithPolicyComparison(s,new Map([[o.seat,"music-visible-v7"]]),new Set([o.seat]),AI_LIVE_POLICY_GENERATION,(id,changed,source)=>{if(changed)diff.push(id+"-"+source);},r=>rows.push(r),r=>receipts.push(r));
  const a=rows.find(r=>r.seat===o.seat);assert.ok(a&&a.actualAccepted&&a.chosenParity&&a.liveUntouched);assert.deepEqual(a.before,o.before);assert.equal(a.chosenId,music.id);
  assert.deepEqual(diff,[o.seat+"-trinket"]);assert.deepEqual(s,before);
  const branch=a.branches.find(x=>x.id===music.id);assert.ok(branch?.accepted);
  const paid=branch.receipts.find(r=>r.kind==="acquire"&&r.id===music.id);assert.ok(paid?.kind==="acquire"&&paid.source==="paid"&&paid.cost===0&&paid.goldSpentDelta===0);
  const r=branch.receipts.find(x=>x.kind==="reward"&&x.id===music.id);assert.ok(r?.kind==="reward"&&r.result==="drawn"&&r.draw?.poolCopies===1&&r.draw.poolBefore-r.draw.poolAfter===1&&r.draw.hasBattlecry);
  assert.ok(receipts.some(x=>JSON.stringify(x)===JSON.stringify(r))&&receipts.some(x=>JSON.stringify(x)===JSON.stringify(paid)));
  assert.ok(next.players.find(p=>p.id===o.seat)?.trinketIds.includes(music.id));
  assert.ok(!old.players.find(p=>p.id===o.seat)?.trinketIds.includes(music.id));
  const combat=advanceHeadlessGameWithTrinketOfferDiagnostics(next,()=>{});
  assert.equal(combat.phase,"combat");
  const later:RecruitEconomyReceipt[]=[];
  const r7=advanceHeadlessGameWithTrinketOfferDiagnostics(combat,()=>{},undefined,x=>later.push(x));
  assert.equal(r7.round,7);
  assert.ok(later.some(x=>x.kind==="reward"&&x.seat===o.seat&&x.id===music.id&&x.round===7&&x.result==="drawn"&&x.draw?.poolCopies===1&&x.draw.poolBefore-x.draw.poolAfter===1));
  found=true;
 }
 assert.ok(found,"controlled actual offer not encountered");
});
