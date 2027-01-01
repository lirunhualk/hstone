import assert from "node:assert/strict";
import {createGame,gameReducer} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V239_ROSTER_VERSION as N} from "../lib/game/s15-rotation-v239.ts";
import {S15_V238_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v238.ts";
export const clean=s=>JSON.parse(JSON.stringify(s));
const restore=s=>{const q=normalizePersistedGameState(clean(s));assert.ok(q);return q;};
export const versions=[N,O];
export function fixture(v,golden){
 let s=createGame(1,1000,F,v);assert.ok(s.pool.BG31_920>0);s.round=5;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
 for(const [i,p] of s.players.entries()){p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.board=[];p.hand=[];p.ghostHand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.freeRefreshes=0;p.gold=i===0?50:0;p.goldSpentThisTurn=0;p.tavernTier=i===0?6:1;p.alive=i<2;p.health=i<2?100:0;p.eliminatedRound=undefined;}
 for(let i=0;i<(golden?3:1);i++){const inventory={...s.pool};assert.ok(inventory.BG31_920>0);for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool.BG31_920=1;s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop[0].definitionId,"BG31_920");inventory.BG31_920--;s.pool=inventory;s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});}
 const body=s.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId==="BG31_920");assert.ok(body);assert.equal(body.golden,golden);assert.equal(body.poolCopies,golden?3:1);
 s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:body.instanceId});const spell1=s.players[0].hand.find(c=>c.definitionId==="spellcraft-evolving-strategy");assert.ok(spell1);assert.equal(spell1.rewardTier,1);assert.equal(spell1.effectMultiplier,golden?2:1);
 const sequence=[];
 for(let tier=1;tier<=6;tier++){
  const spell=s.players[0].hand.find(c=>c.definitionId==="spellcraft-evolving-strategy");assert.ok(spell);
  assert.equal(spell.rewardTier,tier);assert.equal(spell.effectMultiplier,golden?2:1);
  assert.equal(spell.description,(golden?"随机获取两张":"随机获取一张")+"等级"+tier+"的纳迦牌。");
  const model=restore(s);assert.deepEqual(restore(model),model);
  const before=model.players[0].hand.map(c=>c.instanceId),cast=gameReducer(model,{type:"CAST_SPELLCRAFT",cardInstanceId:spell.instanceId}),received=cast.players[0].hand.filter(c=>!before.includes(c.instanceId));
  assert.equal(received.length,golden?2:1);assert.ok(received.every(c=>c.kind==="minion"&&c.tier===tier&&(c.tribes.includes("naga")||c.tribes.includes("all"))&&c.poolCopies===1),JSON.stringify({tier,golden,received}));
  assert.ok(!cast.players[0].hand.some(c=>c.instanceId===spell.instanceId));
  const after=restore(cast);assert.deepEqual(restore(after),after);
  sequence.push({tier,spell,model,rawAfter:clean(cast),after,received:received.map(c=>({id:c.instanceId,definitionId:c.definitionId,tier:c.tier,poolCopies:c.poolCopies}))});
  if(tier<6){s=gameReducer(s,{type:"END_TURN"});assert.equal(s.phase,"combat");s=gameReducer(s,{type:"CONTINUE"});assert.equal(s.phase,"recruit");}
 }
 return {v,golden,sequence};
}
