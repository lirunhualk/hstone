import test from "node:test";
import assert from "node:assert/strict";
import {createGame,gameReducer,type GameState,type BoardMinionInstance} from "../lib/game/engine.ts";
import {ACTIVE_TRINKET_DEFINITIONS,getTrinketDefinition} from "../lib/game/lobby-systems.ts";
import {S15_V251_ROSTER_VERSION as O,S15_V252_ROSTER_VERSION as N,getMinionDefinition} from "../lib/game/content.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {pastryMonsterFixture,Y,M,B,restore,resolve,returnShop,buy} from "../scripts/pastry-monster-price-fixtures.ts";
const versions=[O,N] as const,ids=[Y,M],cost=(v:string,id:string)=>id===Y?(v===N?3:5):(v===N?4:2);
const monsters=(s:GameState)=>s.players[0].hand.filter((c):c is BoardMinionInstance=>c.kind==="minion"&&c.definitionId===B);
function next(s:GameState){s=restore(gameReducer(s,{type:"END_TURN"}));assert.equal(s.phase,"combat");s=restore(gameReducer(s,{type:"CONTINUE"}));assert.equal(s.phase,"recruit");return s;}
test("v252 exact two fees only, all other printed definitions, eligibility and pools unchanged",()=>{
 for(const d of ACTIVE_TRINKET_DEFINITIONS){const old=getTrinketDefinition(d.id,O),now=getTrinketDefinition(d.id,N);assert.deepEqual(now,ids.includes(d.id)?{...old,cost:cost(N,d.id)}:old,d.id);}
 assert.equal(getTrinketDefinition(Y,O).cost,5);assert.equal(getTrinketDefinition(M,O).cost,2);
 const a=createGame(1,1000,F,O),b=createGame(1,1000,F,N);assert.deepEqual(a.pool,b.pool);assert.deepEqual(a.spellPool,b.spellPool);assert.equal(b.pool[B],0);assert.equal(getMinionDefinition(B).collectible,false);
});
test("both actual native standard paid offers and versioned gold, insufficient purchase unchanged",()=>{
 for(const v of versions)for(const [kind,id] of [["pastry",Y],["monster",M]] as const){const s=pastryMonsterFixture(v,kind),p=s.players[0],q=s.pendingInteraction;assert.ok(q?.kind==="trinketChoice"&&q.optionIds.includes(id));const blocked=structuredClone(s);blocked.players[0].gold=cost(v,id)-1;const rejected=resolve(blocked,id);assert.equal(rejected.players[0].gold,blocked.players[0].gold);assert.deepEqual(rejected.players[0].trinketIds,blocked.players[0].trinketIds);assert.deepEqual(rejected.pendingInteraction,blocked.pendingInteraction);const t=restore(resolve(s,id));assert.equal(t.players[0].gold,p.gold-cost(v,id));assert.equal(t.players[0].goldSpentThisTurn,p.goldSpentThisTurn+cost(v,id));assert.ok(t.players[0].trinketIds.includes(id));}
});
test("seven original Yogg outcomes on actual eligible offer, old/new exact payload and RNG parity",()=>{
 const controls=[9,4,1,8,2,5,3];
 for(const [i,slot] of controls.entries()){const states=versions.map(v=>{const s=pastryMonsterFixture(v,"pastry");s.rngState=Math.imul(slot,0x9e3779b1)>>>0;const t=restore(resolve(s,Y));assert.equal(t.players[0].trinketCounters[Y],i+1);return t;});const [a,b]=states,p=a.players[0],q=b.players[0];assert.equal(q.gold,p.gold+2);assert.equal(q.goldSpentThisTurn,p.goldSpentThisTurn-2);assert.equal(a.rngState,b.rngState);assert.deepEqual(a.pool,b.pool);assert.deepEqual(a.spellPool,b.spellPool);for(const k of ["board","hand","shop","spellShop","additionalSpellShop","heroPowerExtraTriggers","tavernSpellsCast","trinketCounters"] as const)assert.deepEqual(p[k],q[k],k);}
});
test("real Pastry wheel acquisition outcome6 and next actual turn outcome7, persisted original state",()=>{
 for(const v of versions){let s=restore(resolve(pastryMonsterFixture(v,"pastry"),Y));assert.equal(s.players[0].trinketCounters[Y],6);assert.ok(s.players[0].shop.some(m=>m.golden));s=next(s);assert.equal(s.players[0].trinketCounters[Y],7);}
});
test("Monster exact generated zero-stock normal and genuine next two turn triple, magnetic growth retains numbers",()=>{
 for(const v of versions){let s=restore(resolve(pastryMonsterFixture(v,"monster"),M));assert.equal(s.pool[B],0);assert.equal(monsters(s).length,1);const first=monsters(s)[0];assert.deepEqual([first.attack,first.health,first.poolCopies,first.golden],[2,2,0,false]);const source=s.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId==="BG26_146");assert.ok(source);const target=s.players[0].board[0];s=restore(gameReducer(s,{type:"MAGNETIZE_MINION",cardInstanceId:source.instanceId,targetInstanceId:target.instanceId}));assert.equal(s.players[0].magnetizationsThisGame,1);assert.deepEqual(monsters(s).map(x=>[x.attack,x.health,x.poolCopies]),[[4,4,0]]);s=next(s);assert.equal(s.pool[B],0);assert.equal(monsters(s).length,2);assert.ok(monsters(s).every(m=>m.attack===4&&m.health===4&&m.poolCopies===0&&!m.golden));s=next(s);assert.equal(s.pool[B],0);const gold=monsters(s);assert.equal(gold.length,1);assert.deepEqual([gold[0].attack,gold[0].health,gold[0].poolCopies,gold[0].golden],[8,8,0,true]);}
});
test("actual Souvenir transforms to Monster copy; one immediate and two next-turn copies resolve genuine zero-stock triple",()=>{
 for(const v of versions){let s=restore(resolve(pastryMonsterFixture(v,"monster",2,true),M));assert.equal(monsters(s).length,1);assert.equal(s.players[0].trinketIds.filter(x=>getTrinketDefinition(x,v).cardId===getTrinketDefinition(M,v).cardId).length,2);s=next(s);assert.equal(monsters(s).length,1);assert.ok(monsters(s)[0].golden);assert.equal(monsters(s)[0].poolCopies,0);assert.equal(s.pool[B],0);}
});
test("Monster actual acquired ten-card hand blocks next grant without reviving shared inventory",()=>{
 for(const v of versions){let s=restore(resolve(pastryMonsterFixture(v,"monster"),M));s.players[0].gold=100;
 for(const id of ["BG26_147","BGS_071","s15-BG_BOT_911","s15-BG_DEEP_015","s15-BG_TTN_401","s15-BG32_172","s15-BG31_177"]){returnShop(s,s.players[0]);s=restore(buy(s,id,false));}
 assert.equal(s.players[0].hand.length,10);const before=monsters(s).map(m=>m.instanceId);s=next(s);assert.equal(s.players[0].hand.length,10);assert.deepEqual(monsters(s).map(m=>m.instanceId),before);assert.equal(s.pool[B],0);}
});
