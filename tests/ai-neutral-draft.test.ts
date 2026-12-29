import assert from "node:assert/strict";
import test from "node:test";
import {createGame,gameReducer,advanceHeadlessGame,advanceHeadlessGameWithNeutralDraftDiagnostics,
  type GameState,type AiNeutralDraftRow} from "../lib/game/engine.ts";
import {FROSTLAMP_SEASON_ID,FROSTLAMP_V174_GUIDE_ID as GUIDE,FROSTLAMP_V174_NAVIGATOR_ID as NAV,
  FROSTLAMP_KINDLING_SPELL_ID as KINDLING,isFrostlampTypeless} from "../lib/game/frostlamp-season.ts";
import {S15_V174_ROSTER_VERSION} from "../lib/game/s15-rotation-v174.ts";
import {summarizeNeutralDraft} from "../scripts/diagnose-ai-neutral-draft-v174.ts";

function fixture():GameState{
  const state=createGame(0x17456,undefined,FROSTLAMP_SEASON_ID,S15_V174_ROSTER_VERSION);
  state.lobbySystemsEnabled=false;state.systemEventId=null;state.pendingInteraction=null;
  for(const p of state.players){p.heroPowerId=null;p.trinketIds=[];}
  return state;
}
function buyAndPlay(state:GameState,id:string,copies=1):GameState{
  const p=state.players[0];p.shop=[];p.gold=30;p.tavernTier=6;
  for(const k of Object.keys(state.pool))state.pool[k]=0;
  state.pool[id]=copies;
  let next=gameReducer(state,{type:"REFRESH_SHOP"});
  assert.equal(next.players[0].shop.length,copies);
  for(let i=0;i<copies;i++)next=gameReducer(next,{type:"BUY_MINION",shopIndex:0});
  for(let i=0;i<(copies===3?1:copies);i++){
    const c=next.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===id)!;
    assert.ok(c);next=gameReducer(next,{type:"PLAY_HAND_CARD",cardInstanceId:c.instanceId});
  }
  return next;
}
function spellOffer(state:GameState,buy:boolean):GameState{
  const p=state.players[0];p.gold=30;p.tavernTier=6;p.spellShop=null;p.additionalSpellShop=[];
  for(const key of Object.keys(state.spellPool))state.spellPool[key]=0;
  state.spellPool[KINDLING]=1;
  let next=gameReducer(state,{type:"REFRESH_SHOP"});
  assert.equal(next.players[0].spellShop?.definitionId,KINDLING);
  if(buy)next=gameReducer(next,{type:"BUY_TAVERN_SPELL",spellInstanceId:next.players[0].spellShop!.instanceId});
  return next;
}
function forceSevenSeatAnchor(state:GameState,gold:number,keepShop=false):void{
  const human=state.players[0],ai=state.players[1];
  ai.board=human.board;human.board=[];
  ai.hand=human.hand.filter(c=>c.kind==="tavernSpell"&&c.definitionId===KINDLING);human.hand=[];
  ai.shop=keepShop?human.shop:[];ai.spellShop=keepShop?human.spellShop:null;
  ai.additionalSpellShop=[];human.shop=[];human.spellShop=null;human.additionalSpellShop=[];
  for(const p of state.players){
    p.isHuman=false;p.alive=p.id==="player-0"||p.id==="player-1";
    p.health=p.alive?40:0;p.armor=0;p.gold=0;
    if(!p.alive){p.board=[];p.hand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];}
  }
  ai.gold=gold;ai.tavernTier=6;ai.tavernSpellsCastThisTurn=0;
  state.round=10;state.pendingInteraction=null;
}

test("forced neutral build records exact real ordinary/Golden Guide and Navigator payouts without changing native game",()=>{
  for(const copies of [1,3]){
    let state=buyAndPlay(fixture(),GUIDE,copies);
    state=buyAndPlay(state,NAV,copies);
    state=buyAndPlay(state,"frostlamp-lodge-warden",2);
    state=buyAndPlay(state,"BG32_111"); // genuine All, not a neutral
    state=spellOffer(state,true);
    forceSevenSeatAnchor(state,0);
    const ai=state.players[1],held=ai.hand.length;
    assert.ok(held>0);assert.equal(ai.board.filter(isFrostlampTypeless).length,4);
    const raw=JSON.stringify(state),rows:AiNeutralDraftRow[]=[];
    const result=advanceHeadlessGameWithNeutralDraftDiagnostics(state,r=>rows.push(r));
    assert.deepEqual(result,advanceHeadlessGame(state));assert.equal(JSON.stringify(state),raw);
    assert.equal(rows.length,1);const row=rows[0];assert.equal(row.seat,"player-1");assert.equal(row.round,10);
    const navigator=row.payouts.filter(p=>p.kind==="navigator"),guide=row.payouts.filter(p=>p.kind==="guide");
    assert.equal(navigator.length,held);assert.equal(guide.length,1);
    for(const pulse of navigator){
      assert.equal(pulse.attackPerTarget,copies===3?8:4);assert.equal(pulse.targets.length,4);
      assert.ok(pulse.targets.some(t=>t.id===pulse.sourceId));
      assert.ok(pulse.targets.every(t=>t.definitionId!=="BG32_111"&&t.afterAttack-t.beforeAttack===pulse.attackPerTarget&&t.afterHealth-t.beforeHealth===pulse.healthPerTarget));
      assert.ok(pulse.castOrdinal!==null&&pulse.castOrdinal>0);
    }
    assert.equal(guide[0].attackPerTarget,copies===3?18:9);assert.equal(guide[0].targets.length,3);
    assert.ok(guide[0].targets.every(t=>t.id!==guide[0].sourceId&&t.definitionId!=="BG32_111"&&
      t.afterAttack-t.beforeAttack===guide[0].attackPerTarget&&t.afterHealth-t.beforeHealth===guide[0].healthPerTarget));
    const summary=summarizeNeutralDraft([{seed:0,phases:1,allRows:1,windows:row.decisionCount,trajectory:"synthetic-forced",
      rows:[{...row,battle:null}]}]);
    assert.equal(summary.promotion,false);assert.equal(summary.late.screen.gate,false);
    assert.equal(summary.late.payouts.navigator,held);assert.equal(summary.late.payouts.guide,1);
  }
});

test("forced visible neutral board records actual legal spell and native score, not a forecasted purchase",()=>{
  let state=buyAndPlay(fixture(),NAV);
  state=buyAndPlay(state,GUIDE);
  state=buyAndPlay(state,"frostlamp-lodge-warden",2);
  state=buyAndPlay(state,"frostlamp-snow-courier",2);
  state=buyAndPlay(state,"BG32_111");
  state=spellOffer(state,false);
  const offered=state.players[0].spellShop!;
  const original=state.players[0].board.map(c=>c.instanceId);
  assert.equal(state.players[0].board.length,7);
  forceSevenSeatAnchor(state,3,true);
  const rows:AiNeutralDraftRow[]=[];
  const next=advanceHeadlessGameWithNeutralDraftDiagnostics(state,r=>rows.push(r));
  assert.deepEqual(next,advanceHeadlessGame(state));
  const window=rows[0].windows.find(w=>w.spells.some(s=>s.id===offered.instanceId));
  assert.ok(window);assert.equal(window.before.board.length,7);
  const offer=window.spells.find(s=>s.id===offered.instanceId)!;
  assert.equal(offer.actualPrintedNavigatorStats,48); // six genuine neutrals x +4/+4
  assert.ok(offer.canBuy&&offer.affordable&&offer.safeSimple);
  assert.equal(offer.nativeScore!==null,true);
  assert.ok(offer.legalTargetIds.every(id=>original.includes(id)));
});

test("neutral audit report rejects duplicate turns and corrupted printed payout formulas",()=>{
  let state=buyAndPlay(fixture(),GUIDE);
  state=buyAndPlay(state,NAV);
  state=buyAndPlay(state,"frostlamp-lodge-warden",2);
  state=spellOffer(state,true);
  forceSevenSeatAnchor(state,0);
  const rows:AiNeutralDraftRow[]=[];
  advanceHeadlessGameWithNeutralDraftDiagnostics(state,r=>rows.push(r));
  const row={...rows[0],battle:null};
  const game={seed:0,phases:1,allRows:1,windows:row.decisionCount,trajectory:"synthetic-forced",rows:[row]};
  assert.throws(()=>summarizeNeutralDraft([game,game]),/duplicate games/);
  assert.throws(()=>summarizeNeutralDraft([{...game,rows:[row,row]}]),/duplicate/);
  const bad=structuredClone(game);
  bad.rows[0].payouts[0].attackPerTarget++;
  assert.throws(()=>summarizeNeutralDraft([bad]),/Expected values to be strictly equal/);
});
