import assert from "node:assert/strict";
import test from "node:test";
import {createGame,gameReducer,advanceHeadlessGame,advanceHeadlessGameWithAccountantDiagnostics,type AiAccountantReceipt,type GameState} from "../lib/game/engine.ts";
import {FROSTLAMP_SEASON_ID,FROSTLAMP_V176_ACCOUNTANT_ID as NEW,FROSTLAMP_ACCOUNTANT_LEGACY_ID as OLD,isFrostlampTypeless} from "../lib/game/frostlamp-season.ts";
import {S15_V175_ROSTER_VERSION as V175} from "../lib/game/s15-rotation-v175.ts";
import {S15_V176_ROSTER_VERSION as V176} from "../lib/game/s15-rotation-v176.ts";
import {LIVE_ROSTER_VERSION,minionDefinitionsForSeason,getMinionDefinition,type PlayableRosterVersion} from "../lib/game/content.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {aiCompositionValue} from "../lib/game/ai-composition.ts";
function fixture(version:PlayableRosterVersion=V176):GameState{
  const state=createGame(0x17601,undefined,FROSTLAMP_SEASON_ID,version);
  state.lobbySystemsEnabled=false;state.systemEventId=null;state.pendingInteraction=null;
  for(const p of state.players){p.heroPowerId=null;p.trinketIds=[];}
  return state;
}
function buyPlay(state:GameState,id:string,count=1):GameState{
  const h=state.players[0];h.gold=50;h.tavernTier=6;h.shop=[];
  for(const k of Object.keys(state.pool))state.pool[k]=0;state.pool[id]=count;
  let next=gameReducer(state,{type:"REFRESH_SHOP"});assert.equal(next.players[0].shop.length,count);
  for(let i=0;i<count;i++)next=gameReducer(next,{type:"BUY_MINION",shopIndex:0});
  const card=next.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===id);assert.ok(card);
  return gameReducer(next,{type:"PLAY_HAND_CARD",cardInstanceId:card.instanceId});
}
function spend(state:GameState,n:number):GameState{
  state.players[0].gold=30;
  for(let i=0;i<n;i++)state=gameReducer(state,{type:"REFRESH_SHOP"});
  return state;
}
const roundTrip=(state:GameState)=>normalizePersistedGameState(JSON.parse(JSON.stringify(state))) as GameState|null;
test("v176 replaces only custom accountant, old v175 pool and native effect remain exact",()=>{
  assert.equal(LIVE_ROSTER_VERSION,V176);
  const defs=(v:PlayableRosterVersion)=>minionDefinitionsForSeason(FROSTLAMP_SEASON_ID,v);
  assert.deepEqual(defs(V176).filter(d=>d.id!==NEW),defs(V175).filter(d=>d.id!==OLD));
  for(const v of [V175,V176] as const){
    const id=v===V175?OLD:NEW,other=v===V175?NEW:OLD;
    const state=fixture(v);assert.ok(Object.hasOwn(state.pool,id));assert.ok(!Object.hasOwn(state.pool,other));
    assert.ok(roundTrip(state));const invalid=structuredClone(state);invalid.pool[other]=1;assert.equal(roundTrip(invalid),null);
  }
  for(const [v,id,other] of [[V175,OLD,V176],[V176,NEW,V175]] as const){
    const played=buyPlay(fixture(v),id);assert.ok(roundTrip(played));
    const wrong=fixture(other);wrong.players[0].board=played.players[0].board;
    assert.equal(roundTrip(wrong),null);
  }
  assert.equal(getMinionDefinition(NEW).cardId,getMinionDefinition(OLD).cardId);
  const old=spend(buyPlay(fixture(V175),OLD),5);
  assert.deepEqual([old.players[0].board[0].attack,old.players[0].board[0].health],[6,8]);
});
test("paid thresholds, ordinary and real golden, only true living neutrals and no All or dual buffs",()=>{
  for(const n of [1,3]){
    let state=buyPlay(fixture(),"frostlamp-lodge-warden");
    state=buyPlay(state,"BG32_111"); // All
    state=buyPlay(state,"BG27_005"); // genuine typed/dual
    assert.ok(state.players[0].board[2].tribes.length>0);
    state=buyPlay(state,NEW,n);
    const p=state.players[0];const a=p.board.find(c=>c.definitionId===NEW)!;
    assert.equal(a.golden,n===3);assert.equal(p.board.filter(isFrostlampTypeless).length,2);
    const start=p.board.map(c=>[c.attack,c.health]),gold=n===3?4:2;
    state=spend(state,4);
    assert.deepEqual(state.players[0].board.map(c=>[c.attack,c.health]),start);
    assert.match(state.players[0].board.find(c=>c.definitionId===NEW)!.description,/还剩1枚/);
    const saved=roundTrip(state);assert.ok(saved);state=spend(saved,1);
    const expected=start.map(([atk,hp],i)=>[atk+(i===1||i===2?0:gold),hp+(i===1||i===2?0:gold)]);
    assert.deepEqual(state.players[0].board.map(c=>[c.attack,c.health]),expected);
    assert.match(state.players[0].board.find(c=>c.definitionId===NEW)!.description,/还剩5枚/);
    state=spend(state,10);
    assert.deepEqual(state.players[0].board.map(c=>[c.attack,c.health]),start.map(([atk,hp],i)=>[atk+(i===1||i===2?0:3*gold),hp+(i===1||i===2?0:3*gold)]));
  }
});
test("mono-neutral maximum seven board, two ordinary triggers, source included and held cards unchanged",()=>{
  let state=fixture();
  for(const def of ["frostlamp-lodge-warden","frostlamp-pass-quartermaster","frostlamp-snow-courier"]){
    state=buyPlay(state,def);state=buyPlay(state,def);
  }
  state=buyPlay(state,NEW);
  const p=state.players[0];assert.equal(p.board.length,7);assert.ok(p.board.every(isFrostlampTypeless));
  // Buy one real offered neutral into hand without deploying it.
  for(const k of Object.keys(state.pool))state.pool[k]=0;state.pool["frostlamp-lodge-warden"]=1;
  // Use a different neutral to avoid auto-triple changing board size.
  state.pool["frostlamp-lodge-warden"]=0;state.pool["frostlamp-hearth-accountant-v176"]=1;
  p.gold=30;p.shop=[];state=gameReducer(state,{type:"REFRESH_SHOP"});
  state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
  const held=state.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===NEW);assert.ok(held);
  const before=state.players[0].board.map(c=>[c.attack,c.health]);
  const after=spend(state,10).players[0];
  assert.deepEqual(after.board.map(c=>[c.attack,c.health]),before.map(([a,h])=>[a+4,h+4]));
  const retained=after.hand.find(c=>c.instanceId===held.instanceId);assert.deepEqual(retained,held);
});
test("composition projection values only visible living true-neutral recipients and scales gold exactly twice",()=>{
  let state=buyPlay(fixture(),"frostlamp-lodge-warden");state=buyPlay(state,"BG32_111");state=buyPlay(state,NEW);
  const p=state.players[0];p.gold=10;p.maxGold=10;
  const value=aiCompositionValue(p);const a=p.board.find(c=>c.definitionId===NEW)!;
  const w=p.board.find(c=>c.definitionId==="frostlamp-lodge-warden")!;
  const mixed=p.board.map(c=>c===w?{...c,tribe:"beast" as const,tribes:["beast" as const]}:c);
  assert.equal(value-aiCompositionValue(p,mixed),10); // 8 raw stats x 1.25
  const golden=p.board.map(c=>c===a?{...c,golden:true}:c);
  assert.equal(aiCompositionValue(p,golden)-value,20);
  p.gold=100;assert.equal(aiCompositionValue(p),value);
});
test("native AI paid-threshold receipts and unchanged observer trajectory",()=>{
  let state=buyPlay(fixture(),"frostlamp-lodge-warden");state=buyPlay(state,NEW);
  const human=state.players[0],ai=state.players[1];ai.board=human.board;human.board=[];ai.hand=[];ai.tavernTier=6;
  for(const p of state.players){p.isHuman=false;p.alive=p.id==="player-0"||p.id==="player-1";p.health=p.alive?40:0;p.gold=p===ai?10:0;p.shop=[];p.spellShop=null;p.additionalSpellShop=[];}
  state.round=8;const rows:AiAccountantReceipt[]=[];const next=advanceHeadlessGameWithAccountantDiagnostics(state,r=>rows.push(r));
  assert.deepEqual(next,advanceHeadlessGame(state));assert.ok(rows.length>0);
  for(const r of rows){assert.equal(r.definitionId,NEW);assert.equal(r.seat,"player-1");assert.equal(r.thresholds,Math.floor((r.paid+r.progressBefore)/5));for(const c of r.board){assert.equal(c.afterAttack-c.beforeAttack,c.neutral?2*r.thresholds:0);assert.equal(c.afterHealth-c.beforeHealth,c.neutral?2*r.thresholds:0);}}
});
