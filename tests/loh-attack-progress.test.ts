import assert from "node:assert/strict";
import test from "node:test";
import {createLobbyGame,gameReducer,getTavernSpellDefinition,type GameState,type BoardMinionInstance,type TavernSpellInstance} from "../lib/game/engine.ts";
import {createInitialHeroPowerCounters,getHeroPowerDefinition,getHeroPowerProgressText} from "../lib/game/hero-powers.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V219_ROSTER_VERSION as NEW} from "../lib/game/s15-rotation-v219.ts";
import {S15_V218_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v218.ts";
const HERO="hero-bg33-001",POWER="hero-power-bg33_hero_001p_alt";
const restore=(s:GameState)=>{const normalized=normalizePersistedGameState(JSON.parse(JSON.stringify(s))) as GameState|null;assert.ok(normalized);return normalized;};
const count=(s:GameState)=>s.players[0].heroPowerCounters.luoAttacks;
const granted=(s:GameState)=>s.players[0].heroPowerCounters.luoGranted;
const rewards=(s:GameState)=>s.players[0].hand.filter(c=>c.kind==="tripleReward");
const progress=(s:GameState)=>getHeroPowerProgressText(POWER,s.players[0].heroPowerCounters,s.round,s.contentVersion);
function fixture(version:typeof NEW|typeof OLD){
 let s=createLobbyGame(153652,undefined,F,version);
 assert.equal(s.systemEventId,"system-event-mimiron-clockwork");assert.ok(s.pendingInteraction?.kind==="heroChoice"&&s.pendingInteraction.optionIds.includes(HERO));
 s=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:HERO});
 assert.equal(s.players[0].heroPowerId,POWER);assert.deepEqual(s.players[0].heroPowerCounters,createInitialHeroPowerCounters(POWER,version));assert.equal(count(s),15);
 s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});s=gameReducer(s,{type:"PLAY_MINION",handIndex:0});assert.equal(s.players[0].board.length,1);
 const template:BoardMinionInstance=structuredClone(s.players[0].board[0]);
 for(const [i,p] of s.players.entries()){
  p.board=Array.from({length:2},(_,j)=>({...structuredClone(template),instanceId:`r257-ui-${i}-${j}`,attack:1,health:7,poolCopies:0,taunt:false,divineShield:false,reborn:false,stealth:false,poisonous:false,venomous:false,windfury:false,cleave:false}));
  p.gold=0;p.hand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];
  if(i){p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};}
 }
 return restore(s);
}
function combat(s:GameState,own:number,opponent:number,remaining:number){
 const b=gameReducer(s,{type:"END_TURN"});assert.equal(b.phase,"combat");assert.ok(b.lastBattle);
 assert.equal(b.lastBattle.events.filter(e=>e.type==="attack"&&e.actorPlayerId==="player-0").length,own);
 assert.equal(b.lastBattle.events.filter(e=>e.type==="attack"&&e.actorPlayerId!=="player-0").length,opponent);
 assert.equal(count(b),Math.max(0,count(s)-own));assert.equal(count(b),remaining);return restore(b);
}
test("Loh real attack countdown and triple reward settlement across three uninterrupted battles for current and historical saves",()=>{
 for(const v of [NEW,OLD] as const){
  let s=fixture(v);assert.equal(progress(s),"剩15次友方攻击");
  for(const [own,opp,rem] of [[7,7,8],[7,7,1]] as const){
   s=combat(s,own,opp,rem);assert.equal(progress(s),`剩${rem}次友方攻击`);assert.equal(granted(s),0);assert.equal(rewards(s).length,0);
   s=restore(gameReducer(s,{type:"CONTINUE"}));assert.equal(count(s),rem);assert.equal(progress(s),`剩${rem}次友方攻击`);assert.equal(granted(s),0);
  }
  const final=combat(s,2,4,0);assert.equal(granted(final),0);assert.equal(rewards(final).length,0);assert.equal(progress(final),"三连奖励待结算");
  let unlocked=restore(gameReducer(final,{type:"CONTINUE"}));assert.equal(granted(unlocked),1);assert.equal(count(unlocked),0);assert.equal(progress(unlocked),"三连奖励已结算");
  const [reward]=rewards(unlocked);assert.ok(reward);assert.equal(rewards(unlocked).length,1);assert.equal(reward.tier,3);
  unlocked=restore(gameReducer(unlocked,{type:"PLAY_HAND_CARD",cardInstanceId:reward.instanceId}));assert.ok(unlocked.pendingInteraction?.kind==="discover");assert.equal(unlocked.pendingInteraction.completionSource,"tripleRewardCast");assert.equal(unlocked.pendingInteraction.options.length,3);assert.ok(unlocked.pendingInteraction.options.every(c=>c.kind==="minion"&&c.tier===3));assert.equal(rewards(unlocked).length,0);
  const choice=unlocked.pendingInteraction.options[0];assert.ok(choice.kind==="minion");const optionId=choice.instanceId;
  unlocked=restore(gameReducer(unlocked,{type:"RESOLVE_INTERACTION",interactionId:unlocked.pendingInteraction.interactionId,optionInstanceId:optionId}));
  assert.equal(unlocked.pendingInteraction,null);const chosen=unlocked.players[0].hand.find(c=>c.instanceId===optionId);assert.ok(chosen?.kind==="minion");assert.equal(chosen.tier,3);assert.equal(chosen.poolCopies,1);assert.equal(granted(unlocked),1);assert.equal(progress(unlocked),"三连奖励已结算");
  for(let i=0;i<2;i++){unlocked=restore(gameReducer(unlocked,{type:"END_TURN"}));assert.equal(count(unlocked),0);assert.equal(granted(unlocked),1);unlocked=restore(gameReducer(unlocked,{type:"CONTINUE"}));assert.equal(rewards(unlocked).length,0);assert.equal(granted(unlocked),1);assert.equal(progress(unlocked),"三连奖励已结算");}
  const full=structuredClone(final),d=getTavernSpellDefinition("tavern-spell-tavern-coin");
  full.players[0].hand=Array.from({length:10},(_,i):TavernSpellInstance=>({kind:"tavernSpell",instanceId:`r257-full-${i}`,definitionId:d.id,cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target}));
  const settled=restore(gameReducer(restore(full),{type:"CONTINUE"}));assert.equal(settled.players[0].hand.length,10);assert.equal(granted(settled),1);assert.equal(rewards(settled).length,0);assert.equal(progress(settled),"三连奖励已结算");
 }
});
test("Loh printed threshold retained, live pending and settled states distinguish actual grant flag",()=>{
 const d=getHeroPowerDefinition(POWER);assert.equal(d.name,"英勇鼓舞");assert.equal(d.description,"在15个友方随从攻击后，获取一份三连奖励。");
 for(const remaining of [15,14,8,1,0])for(const v of [NEW,OLD])assert.equal(getHeroPowerProgressText(POWER,{luoAttacks:remaining,luoGranted:0},4,v),remaining?`剩${remaining}次友方攻击`:"三连奖励待结算");
 assert.equal(getHeroPowerProgressText(POWER,{luoAttacks:0,luoGranted:1},4,OLD),"三连奖励已结算");
});
