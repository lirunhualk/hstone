import assert from "node:assert/strict";
import test from "node:test";
import {createGame,gameReducer,ACTIVE_TRINKET_DEFINITIONS,getTrinketDefinition,type GameState,type BoardMinionInstance} from "../lib/game/engine.ts";
import {getMinionDefinition,minionDefinitionsForSeason,rosterRotationEligibility} from "../lib/game/content.ts";
import {FROSTLAMP_SEASON_ID as F,FROSTLAMP_V1_SEASON_ID as F1} from "../lib/game/frostlamp-season.ts";
import {S15_V242_ROSTER_VERSION as N} from "../lib/game/s15-rotation-v242.ts";
import {S15_V241_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v241.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {IDS,TEA,COIN,TEASET,base,shopOnly,buy,restore,clean,hand,play,oldCopy,castCoin,syntheticOffer,resolve} from "../scripts/late-spell-retirement-fixtures.ts";
test("only two official retired Tier5 ordinary definitions removed, historical pool and all registries unaffected",()=>{
 assert.deepEqual(IDS.map(id=>[getMinionDefinition(id).tier,getMinionDefinition(id).attack,getMinionDefinition(id).health,getMinionDefinition(id).goldenCardId]),[[5,3,3,"BG32_111_G"],[5,6,10,"BG35_123_G"]]);
 for(const season of [undefined,F1,F]){const a=createGame(9,undefined,season,O),n=createGame(9,undefined,season,N),pool={...a.pool};for(const id of IDS){assert.equal(pool[id],9);delete pool[id];assert.ok(rosterRotationEligibility(N).poolExcluded.includes(id));assert.ok(!rosterRotationEligibility(N).excluded.includes(id));}
 assert.deepEqual(n.pool,pool);assert.deepEqual(n.spellPool,a.spellPool);assert.deepEqual(minionDefinitionsForSeason(season,N),minionDefinitionsForSeason(season,O).filter(d=>!IDS.some(id=>id===d.id)));restore(a);restore(n);}
 for(const d of ACTIVE_TRINKET_DEFINITIONS)assert.deepEqual(getTrinketDefinition(d.id,N),getTrinketDefinition(d.id,O));
});
for(const golden of [false,true])test("old actual ordinary purchases and native normal/golden Tea and Harbinger effect "+golden,()=>{
 for(const id of IDS){let s=base(O);s.players[0].board=[];const before=s.pool[id],count=golden?3:1;for(let i=0;i<count;i++)s=buy(s,id,false);assert.equal(hand(s,id).golden,golden);assert.equal(hand(s,id).poolCopies,count);assert.equal(s.pool[id],before-count);s=play(s,id);const p=s.players[0],b=p.board.find(c=>c.definitionId===id);assert.ok(b);
 if(id===TEA){assert.equal(p.hand.filter(c=>c.definitionId===TEASET).length,golden?2:1);p.board=[b];b.attack=1;b.health=1;b.taunt=true;s.players[1].board[0].attack=100;s.players[1].board[0].health=1000;s.players[1].board[0].taunt=true;const settled=gameReducer(s,{type:"END_TURN"});assert.equal(settled.phase,"combat");assert.equal(settled.players[0].hand.filter(c=>c.definitionId===TEASET).length,golden?4:2);restore(settled);}
 else{s=castCoin(s);const actual=gameReducer(s,{type:"END_TURN"});assert.equal(actual.players[0].hand.filter(c=>c.definitionId===COIN).length,golden?2:1);restore(actual);}
 }
});
for(const id of IDS)test("old native Siren zero-stock receipt moved to controlled new compatibility fixture, Wisdomball then triple and sale no stock "+id,()=>{
 const source=oldCopy(id);let s=base(N);s.players[0].board=[];s.players[0].hand=[{...source,instanceId:"r289-controlled-zero-"+id}];assert.ok(!Object.hasOwn(s.pool,id));s=play(restore(s),id);
 const wisdom="greater-trinket-bg31-magicitem-903";s=restore(resolve(syntheticOffer(s,wisdom),wisdom));const spell=s.players[0].hand.find(c=>c.definitionId==="tavern-spell-knockoff-wisdomball");assert.ok(spell);s=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:spell.instanceId});assert.equal(s.players[0].helpfulRefreshes,2);s.players[0].gold=50;
 let seen:GameState|undefined;for(let i=1;i<=64&&!seen;i++){const q=structuredClone(s);q.rngState=Math.imul(i,0x9e3779b1)>>>0;const a=gameReducer(q,{type:"REFRESH_SHOP"});if(a.players[0].shop.filter(c=>c.definitionId===id).length>=2)seen=a;}
 assert.ok(seen);s=restore(seen);const copies=s.players[0].shop.filter(c=>c.definitionId===id);for(const c of copies){assert.equal(c.poolCopies,0);assert.equal(c.poolCopiesOnPurchase,undefined);}
 for(const c of copies.slice(0,2)){const index=s.players[0].shop.findIndex(x=>x.instanceId===c.instanceId);assert.ok(index>=0);s=restore(gameReducer(s,{type:"BUY_MINION",shopIndex:index}));assert.ok(!Object.hasOwn(s.pool,id));}
 assert.ok(hand(s,id).golden);assert.equal(hand(s,id).poolCopies,0);s=restore(play(s,id));s=restore(gameReducer(s,{type:"SELL_MINION",boardIndex:s.players[0].board.findIndex(c=>c.definitionId===id)}));assert.ok(!Object.hasOwn(s.pool,id));
});
test("strict forged pool key, ownership and paid claims reject both; actual generated quantity zero valid",()=>{
 for(const id of IDS){const now=base(N),old=shopOnly(base(O),id),malformed=clean(now);malformed.pool[id]=0;assert.equal(normalizePersistedGameState(malformed),null);
 for(const patch of [{poolCopies:1},{poolCopies:0,poolCopiesOnPurchase:1},{poolCopies:1,poolCopiesByDefinitionId:{[id]:1}}]){const bad=clean(now);bad.players[0].shop=[{...old.players[0].shop[0],...patch} as BoardMinionInstance];assert.equal(normalizePersistedGameState(bad),null);}
 const valid=clean(now);valid.players[0].hand=[oldCopy(id)];restore(valid);assert.ok(!Object.hasOwn(valid.pool,id));restore(old);}
});
test("ordinary actual Tier5 triple reward and current no retired pool, old pending options rejected in new",()=>{
 let oldOption:BoardMinionInstance|undefined;
 for(const v of [O,N] as const){let s=base(v);s.players[0].board=[];s.players[0].tavernTier=4;for(let i=0;i<3;i++)s=buy(s,"BG25_013",false);s=play(s,"BG25_013");const reward=s.players[0].hand.find(c=>c.kind==="tripleReward");assert.ok(reward);assert.equal(reward.tier,5);
 const candidates=minionDefinitionsForSeason(F,v).filter(d=>d.tier===5&&s.pool[d.id]>0&&!IDS.some(id=>id===d.id)).slice(0,3).map(d=>d.id);
 const ids=v===O?[...IDS,candidates[0]]:candidates;for(const key of Object.keys(s.pool))s.pool[key]=0;for(const id of ids)s.pool[id]=1;
 s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:reward.instanceId});assert.ok(s.pendingInteraction?.kind==="discover");const q=s.pendingInteraction;assert.deepEqual(q.options.map(x=>x.definitionId).sort(),[...ids].sort());const selected=q.options.find((x):x is BoardMinionInstance=>x.kind==="minion"&&x.definitionId===ids[0]);assert.ok(selected);restore(s);
 if(v===O)oldOption=structuredClone(selected);else{assert.ok(oldOption);const forged=clean(s);assert.ok(forged.pendingInteraction?.kind==="discover");forged.pendingInteraction.options[0]=oldOption;assert.equal(normalizePersistedGameState(forged),null);}
 s=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:q.interactionId,optionInstanceId:selected.instanceId});assert.equal(hand(s,ids[0]).poolCopies,1);restore(s);}
});
