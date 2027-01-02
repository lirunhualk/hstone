import assert from "node:assert/strict";
import test from "node:test";
import {createGame,gameReducer,getTrinketDefinition,type BoardMinionInstance,type GameState} from "../lib/game/engine.ts";
import type {MinionDefinition} from "../lib/game/types.ts";
import {getMinionDefinition,minionDefinitionsForSeason} from "../lib/game/content.ts";
import {FROSTLAMP_SEASON_ID as F,FROSTLAMP_V1_SEASON_ID as F1} from "../lib/game/frostlamp-season.ts";
import {S15_V244_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v244.ts";
import {S15_V245_ROSTER_VERSION as N,S15_TIMEWARP_PAINTER_OLD_ID as A,S15_TIMEWARP_PAINTER_ID as B,painterId} from "../lib/game/s15-rotation-v245.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {actualOffer,acquirePainter,playPainter,buyLow,initial,combat,advance,resolve,norm,returned,CANDLE,TRIP,WISDOM} from "../scripts/timewarp-painter-v245-fixtures.ts";
import {buy} from "../scripts/lesser-coil-retirement-fixtures.ts";
const clone=(s:GameState)=>JSON.parse(JSON.stringify(s)) as GameState;
test("v245 only replaces one generated zero-stock identity and exact normal/golden print; old registries/other pool unchanged",()=>{
 const old:MinionDefinition=getMinionDefinition(A),now:MinionDefinition=getMinionDefinition(B);
 assert.deepEqual(now,{...old,id:B,description:old.description.replace("相邻的随从","你的随从").replace("+3/+2","+1/+1"),goldenDescription:old.goldenDescription!.replace("相邻的随从","你的随从").replace("+6/+4","+2/+2")});
 assert.equal(now.collectible,false);assert.equal(now.timewarp,"growingPainter");assert.equal(now.cardId,"BG34_Giant_319");assert.equal(now.goldenCardId,"BG34_Giant_319_G");assert.deepEqual([now.attack,now.health],[4,9]);
 for(const season of [undefined,F1,F]){const a=createGame(10,undefined,season,O),b=createGame(10,undefined,season,N),p={...a.pool};assert.equal(p[A],0);delete p[A];p[B]=0;assert.deepEqual(b.pool,p);assert.deepEqual(b.spellPool,a.spellPool);assert.deepEqual(minionDefinitionsForSeason(season,N),minionDefinitionsForSeason(season,O).map((d):MinionDefinition=>d.id===A?now:d));norm(a);norm(b);}
 assert.deepEqual(getTrinketDefinition(CANDLE,N),getTrinketDefinition(CANDLE,O));
});
test("same actual R9 ordinary Greater offer and same genuine Candlestick options/order/random state; only Painter print differs",()=>{
 for(const golden of [false,true]){const a=actualOffer(O,golden),b=actualOffer(N,golden);assert.deepEqual(a.pendingInteraction,b.pendingInteraction);assert.equal(a.rngState,b.rngState);const x=norm(resolve(a,CANDLE)),y=norm(resolve(b,CANDLE));assert.equal(x.players[0].gold,a.players[0].gold);assert.equal(y.players[0].gold,b.players[0].gold);assert.equal(x.rngState,y.rngState);
 const q=x.pendingInteraction,r=y.pendingInteraction;assert.ok(q?.kind==="discover"&&r?.kind==="discover");assert.equal(q.options.length,3);assert.equal(r.options.length,3);
 assert.deepEqual(q.options.map(c=>c.cardId),r.options.map(c=>c.cardId));assert.deepEqual(q.options.map(c=>c.instanceId),r.options.map(c=>c.instanceId));for(let i=0;i<3;i++){const o:BoardMinionInstance=q.options[i],n:BoardMinionInstance=r.options[i];if(o.definitionId===A){assert.equal(n.definitionId,B);assert.equal(n.poolCopies,0);assert.equal(o.poolCopies,0);}else assert.deepEqual(o,n);}
 }
});
test("actual old normal/Reno golden and new normal/golden end turn applies proper targets/base/low-tier growth and persisted dynamic text",()=>{
 for(const v of [O,N] as const)for(const golden of [false,true]){const f=acquirePainter(actualOffer(v,golden)),id=f.id,scale=golden?2:1,t=painterId(v);let s=playPainter(f.s,id,golden);assert.equal(s.players[0].board.find(m=>m.instanceId===id)?.poolCopies,0);
 const assertPulse=(a:GameState,counter:number)=>{const p=a.players[0],source=p.board.find(m=>m.instanceId===id)!;assert.equal(source.effectCounters?.timewarpGrowth??0,counter);assert.equal(source.golden,golden);const expectedA=(v===O?3:1)*(counter+1)*scale,expectedH=(v===O?2:1)*(counter+1)*scale;assert.ok(source.description.includes("+"+expectedA+"/+"+expectedH));const index=p.board.indexOf(source),after=norm(combat(a));for(const [i,m] of p.board.entries()){const n=after.players[0].board.find(x=>x.instanceId===m.instanceId)!;const hit=v===N||Math.abs(i-index)===1;assert.deepEqual([n.attack-m.attack,n.health-m.health],hit?[expectedA,expectedH]:[0,0]);}assert.equal(after.pool[t],0);return after;};
 assertPulse(s,0);s=buyLow(s);assertPulse(s,1);const previousCounter=s.players[0].board.find(m=>m.instanceId===id)?.effectCounters?.timewarpGrowth;
 returned(s);s.players[0].gold=50;s=buy(s,"BG25_354",false);const h=s.players[0].hand.find((c):c is BoardMinionInstance=>c.kind==="minion"&&c.definitionId==="BG25_354");assert.ok(h);s=norm(gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:h.instanceId}));assert.equal(s.players[0].board.find(m=>m.instanceId===id)?.effectCounters?.timewarpGrowth,previousCounter);
 assertPulse(s,1);
 }
});
test("actual ordinary refresh does not offer Painter, strict new zero-stock/cross-version/claim and marker rejection; legitimate generated source held",()=>{
 for(const v of [O,N] as const){const t=painterId(v),wrong=v===O?B:A;const f=acquirePainter(actualOffer(v));let s=playPainter(f.s,f.id);for(let i=0;i<5;i++){s.players[0].gold=50;s=norm(gameReducer(s,{type:"REFRESH_SHOP"}));assert.ok(s.players[0].shop.every(m=>m.definitionId!==t&&m.definitionId!==wrong));assert.equal(s.pool[t],0);}
 const source=s.players[0].board.find(m=>m.instanceId===f.id)!;
 for(const patch of [{definitionId:wrong},{poolCopies:1},{poolCopiesOnPurchase:1},{poolCopies:1,poolCopiesByDefinitionId:{[t]:1}}]){const q=clone(s);const i=q.players[0].board.findIndex(m=>m.instanceId===source.instanceId);q.players[0].board[i]={...source,...patch};if(v===N||"definitionId" in patch)assert.equal(normalizePersistedGameState(q),null);}
 const forged=clone(s);forged.pool[wrong]=0;assert.equal(normalizePersistedGameState(forged),null);if(v===N){const q=clone(s);q.pool[t]=1;assert.equal(normalizePersistedGameState(q),null);}
 }
});
test("native R6 Trip→R8 Greater Candle alias→R9 Greater Wisdomball→real two zero-stock purchases/triple/play/sale on both versions",()=>{
 for(const v of [O,N] as const){const t=painterId(v);let s=norm(advance(combat(initial(v,5)),13));assert.ok(s.pendingInteraction?.kind==="trinketChoice"&&s.pendingInteraction.optionIds.includes(TRIP));s=norm(resolve(s,TRIP));s=norm(advance(combat(s),1));assert.equal(s.round,7);s=norm(advance(combat(s),23));assert.equal(s.round,8);assert.ok(s.pendingInteraction?.kind==="trinketChoice"&&s.pendingInteraction.replaceTrinketId===TRIP);const got=acquirePainter(s);s=playPainter(got.s,got.id);assert.ok(s.players[0].trinketIds.includes("trip-voucher-replacement:"+CANDLE));
 for(const m of [...s.players[0].board])if(m.instanceId!==got.id)s=norm(gameReducer(s,{type:"SELL_MINION",boardIndex:s.players[0].board.findIndex(x=>x.instanceId===m.instanceId)}));s=norm(advance(combat(s),17));assert.equal(s.round,9);assert.ok(s.pendingInteraction?.kind==="trinketChoice"&&s.pendingInteraction.optionIds.includes(WISDOM));s=norm(resolve(s,WISDOM));const spell=s.players[0].hand.find(c=>c.definitionId==="tavern-spell-knockoff-wisdomball");assert.ok(spell);s=norm(gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:spell.instanceId}));assert.equal(s.players[0].helpfulRefreshes,2);s.players[0].gold=50;s.rngState=Math.imul(48,0x9e3779b1)>>>0;
 s=norm(gameReducer(s,{type:"REFRESH_SHOP"}));const copies=s.players[0].shop.filter(m=>m.definitionId===t);assert.equal(copies.length,2);assert.ok(copies.every(m=>m.poolCopies===0&&!m.poolCopiesOnPurchase));
 for(let i=0;i<2;i++){const index=s.players[0].shop.findIndex(m=>m.definitionId===t),g=s.players[0].gold;assert.ok(index>=0);s=norm(gameReducer(s,{type:"BUY_MINION",shopIndex:index}));assert.equal(s.players[0].gold,g-3);}
 const gold=s.players[0].hand.find((m):m is BoardMinionInstance=>m.kind==="minion"&&m.definitionId===t);assert.ok(gold?.golden);assert.equal(gold.poolCopies,0);assert.equal(s.pool[t],0);assert.ok(!s.players[0].board.some(m=>m.definitionId===t));s=norm(gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:gold.instanceId}));assert.ok(s.players[0].hand.some(m=>m.kind==="tripleReward"));s=norm(gameReducer(s,{type:"SELL_MINION",boardIndex:s.players[0].board.findIndex(x=>x.instanceId===gold.instanceId)}));assert.equal(s.pool[t],0);assert.ok(!s.players[0].board.some(m=>m.definitionId===t));}
});
