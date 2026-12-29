import assert from "node:assert/strict";
import test from "node:test";
import {createGame,gameReducer,advanceHeadlessGameWithNeutralCoreSourceDiagnostics,type GameState,type AiNeutralCoreReceipt} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {type PlayableRosterVersion,LIVE_ROSTER_VERSION,getMinionDefinition,minionDefinitionsForSeason} from "../lib/game/content.ts";
import {FROSTLAMP_SEASON_ID,FROSTLAMP_V174_GUIDE_ID as GUIDE} from "../lib/game/frostlamp-season.ts";
import {S15_V174_ROSTER_VERSION} from "../lib/game/s15-rotation-v174.ts";
import {S15_V175_ROSTER_VERSION,VAULT_SYSTEM_EVENT_ID,VAULT_PENDING_ROUND_COUNTER} from "../lib/game/s15-rotation-v175.ts";
import {getSystemEventDefinition} from "../lib/game/lobby-systems.ts";
const ids=[GUIDE,"BG_LOE_077","BG23_318"];
function fixture(version:PlayableRosterVersion=S15_V175_ROSTER_VERSION,human=true,round=4):GameState {
  const state=createGame(0x17511,undefined,FROSTLAMP_SEASON_ID,version);state.round=round;state.phase="combat";state.lobbySystemsEnabled=true;state.systemEventId=VAULT_SYSTEM_EVENT_ID;state.pendingInteraction=null;
  for(const p of state.players){p.isHuman=human&&p.id==="player-0";p.alive=p.id==="player-0"||p.id==="player-1";p.health=p.alive?40:0;p.armor=0;p.gold=0;p.tavernTier=4;p.heroPowerId=null;p.trinketIds=[];p.board=[];p.hand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];}
  state.players[1].systemEventCounters.vaultRoundUsed=round+1;
  for(const k of Object.keys(state.pool))state.pool[k]=0;for(const id of ids)state.pool[id]=1;
  return state;
}
function continued(state:GameState){return gameReducer(state,{type:"CONTINUE"});}
function choose(state:GameState,id:string){assert.ok(state.pendingInteraction);return gameReducer(state,{type:"RESOLVE_INTERACTION",interactionId:state.pendingInteraction.interactionId,optionInstanceId:id});}
const roundTrip=(state:GameState)=>normalizePersistedGameState(JSON.parse(JSON.stringify(state))) as GameState|null;
test("v175 retains the v174 roster, legacy Vault grants directly; new actual golden options reserve and return one physical pool copy",()=>{
  assert.equal(LIVE_ROSTER_VERSION,S15_V175_ROSTER_VERSION);
  assert.deepEqual(minionDefinitionsForSeason(FROSTLAMP_SEASON_ID,S15_V175_ROSTER_VERSION),minionDefinitionsForSeason(FROSTLAMP_SEASON_ID,S15_V174_ROSTER_VERSION));
  const old=continued(fixture(S15_V174_ROSTER_VERSION));assert.equal(old.pendingInteraction,null);assert.equal(old.players[0].hand.filter(c=>c.kind==="minion"&&ids.includes(c.definitionId)).length,1);
  const state=fixture(),before=JSON.stringify(state),next=continued(state);assert.equal(JSON.stringify(state),before);assert.equal(next.round,5);const p=next.pendingInteraction;assert.ok(p?.kind==="discover");assert.equal(p.sourceDefinitionId,VAULT_SYSTEM_EVENT_ID);assert.equal(p.filter.exactTier,5);assert.equal(p.filter.usesSharedPool,true);assert.equal(p.options.length,3);assert.equal(new Set(p.options.map(c=>c.definitionId)).size,3);
  assert.ok(p.options.every(c=>c.golden&&!c.grantsTripleReward&&c.poolCopies===1&&c.sellValue===1&&c.tier===5&&c.attack===getMinionDefinition(c.definitionId).attack*2&&c.health===getMinionDefinition(c.definitionId).health*2));assert.ok(ids.every(id=>next.pool[id]===0));assert.equal(next.players[0].hand.filter(c=>ids.includes(c.definitionId)).length,0);
  const saved=roundTrip(next);assert.ok(saved);assert.deepEqual(saved.pendingInteraction,JSON.parse(JSON.stringify(next.pendingInteraction)));assert.equal(saved.contentVersion,S15_V175_ROSTER_VERSION);
  const malformed=structuredClone(next);if(malformed.pendingInteraction?.kind==="discover")malformed.pendingInteraction.options[0].golden=false;assert.equal(roundTrip(malformed),null);
  assert.equal(choose(next,"not-a-real-offer"),next);assert.equal(gameReducer(next,{type:"REFRESH_SHOP"}),next);
  const chosen=p.options.find(c=>c.definitionId===GUIDE)!;const result=choose(saved,chosen.instanceId);assert.equal(result.pendingInteraction,null);assert.equal(result.pool[GUIDE],0);assert.equal(result.pool[ids[1]],1);assert.equal(result.pool[ids[2]],1);
  const acquired=result.players[0].hand.find(c=>c.instanceId===chosen.instanceId);assert.ok(acquired?.kind==="minion"&&acquired.golden&&!acquired.grantsTripleReward);assert.equal(gameReducer(result,{type:"RESOLVE_INTERACTION",interactionId:p.interactionId,optionInstanceId:chosen.instanceId}),result);
  const played=gameReducer(result,{type:"PLAY_HAND_CARD",cardInstanceId:chosen.instanceId});assert.ok(played.players[0].board.some(c=>c.instanceId===chosen.instanceId));assert.ok(!played.players[0].hand.some(c=>c.kind==="tripleReward"));assert.ok(roundTrip(played));
  const returned=gameReducer(played,{type:"SELL_MINION",boardIndex:played.players[0].board.findIndex(c=>c.instanceId===chosen.instanceId)});assert.equal(returned.pool[GUIDE],1);
  assert.match(getSystemEventDefinition(VAULT_SYSTEM_EVENT_ID,S15_V175_ROSTER_VERSION).description,/第3至7回合.*发现.*金色/);
  assert.match(getSystemEventDefinition(VAULT_SYSTEM_EVENT_ID,S15_V174_ROSTER_VERSION).description,/旧版规则.*随机获得/);
});
test("AI Vault actually scores golden choices, selects legal max score and returns unselected pool identities",()=>{
  const state=fixture(S15_V175_ROSTER_VERSION,false);state.players[0].systemEventCounters.vaultRoundUsed=5;state.players[1].systemEventCounters.vaultRoundUsed=0;
  const rows:AiNeutralCoreReceipt[]=[];const next=advanceHeadlessGameWithNeutralCoreSourceDiagnostics(state,r=>rows.push(r));const choice=rows.find(r=>r.kind==="discover"&&r.sourceDefinitionId===VAULT_SYSTEM_EVENT_ID);assert.ok(choice?.kind==="discover");assert.equal(choice.seat,"player-1");assert.equal(choice.round,5);assert.equal(choice.options.length,3);assert.ok(choice.options.every(o=>o.golden&&o.score!==null));assert.equal(choice.settled,true);
  const selected=choice.options.find(o=>o.id===choice.selectedId)!;assert.equal(selected.score,Math.max(...choice.options.map(o=>o.score!)));assert.equal(next.pendingInteraction,null);assert.ok(next.players[1].hand.some(c=>c.instanceId===choice.resultId&&c.kind==="minion"&&c.golden&&!c.grantsTripleReward));assert.equal(ids.reduce((n,id)=>n+next.pool[id],0),2);assert.ok(roundTrip(next));
});
test("Vault empty and singleton shared pools, used counter and R7 no generated tier-seven bypass",()=>{
  const zero=fixture();for(const id of ids)zero.pool[id]=0;const empty=continued(zero);assert.equal(empty.pendingInteraction,null);assert.equal(empty.players[0].systemEventCounters.vaultRoundUsed,5);assert.equal(empty.players[0].hand.length,0);
  const one=fixture();for(const id of ids.slice(1))one.pool[id]=0;let next=continued(one);assert.ok(next.pendingInteraction?.kind==="discover");assert.equal(next.pendingInteraction.options.length,1);next=choose(next,next.pendingInteraction.options[0].instanceId);assert.equal(next.players[0].hand.length,1);assert.equal(next.players[0].systemEventCounters.vaultRoundUsed,5);
  const r7=fixture(S15_V175_ROSTER_VERSION,true,6);for(const k of Object.keys(r7.pool))r7.pool[k]=0;const seven=continued(r7);assert.equal(seven.round,7);assert.equal(seven.pendingInteraction,null);assert.equal(seven.players[0].systemEventCounters.vaultRoundUsed,7);
  const r8=fixture(S15_V175_ROSTER_VERSION,true,7);const eight=continued(r8);assert.equal(eight.round,8);assert.equal(eight.players[0].systemEventCounters.vaultRoundUsed??0,0);
});
test("human Vault choice queues behind genuine start-of-turn Marin trinket and resumes from save",()=>{
  const state=fixture();state.players[0].heroPowerId="hero-power-bg30_hero_304p";state.players[0].heroPowerCounters.marinRound=1;
  const next=continued(state);assert.equal(next.round,5);assert.ok(next.pendingInteraction?.kind==="trinketChoice");assert.equal(next.players[0].systemEventCounters[VAULT_PENDING_ROUND_COUNTER],5);assert.equal(next.players[0].systemEventCounters.vaultRoundUsed,5);assert.ok(ids.every(id=>next.pool[id]===1));
  const saved=roundTrip(next);assert.ok(saved);assert.ok(saved.pendingInteraction?.kind==="trinketChoice");const id=saved.pendingInteraction.optionIds[0];assert.ok(id);
  let result=choose(saved,id);assert.notDeepEqual(result,saved);for(let i=0;i<5&&result.pendingInteraction&&!(result.pendingInteraction.kind==="discover"&&result.pendingInteraction.sourceDefinitionId===VAULT_SYSTEM_EVENT_ID);i++){
    const p=result.pendingInteraction;if(p.kind==="discover")result=choose(result,p.options[0].instanceId);else if(p.kind==="trinketChoice")result=choose(result,p.optionIds[0]);else break;
  }
  assert.ok(result.pendingInteraction?.kind==="discover"&&result.pendingInteraction.sourceDefinitionId===VAULT_SYSTEM_EVENT_ID);assert.equal(result.players[0].systemEventCounters[VAULT_PENDING_ROUND_COUNTER],undefined);assert.ok(roundTrip(result));
});


test("full hand consumes current Vault opportunity without reserving pool or exposing a delayed free grant",()=>{
  const state=fixture();const donor=createGame(4,undefined,FROSTLAMP_SEASON_ID,S15_V175_ROSTER_VERSION).players[0].spellShop;assert.ok(donor);
  state.players[0].hand=Array.from({length:10},(_,i)=>({...structuredClone(donor),instanceId:`card-${100000+i}`,poolCopies:0}));
  state.nextInstanceId=100100;const next=continued(state);assert.equal(next.pendingInteraction,null);assert.equal(next.players[0].hand.length,10);assert.equal(next.players[0].systemEventCounters.vaultRoundUsed,5);assert.ok(ids.every(id=>next.pool[id]===1));assert.equal(next.players[0].systemEventCounters[VAULT_PENDING_ROUND_COUNTER],undefined);
});
