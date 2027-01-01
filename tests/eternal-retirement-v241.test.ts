import assert from "node:assert/strict";
import test from "node:test";
import {createGame,gameReducer,getTrinketDefinition,ACTIVE_TRINKET_DEFINITIONS,type GameState,type BoardMinionInstance} from "../lib/game/engine.ts";
import {getMinionDefinition,minionDefinitionsForSeason,rosterRotationEligibility} from "../lib/game/content.ts";
import {FROSTLAMP_SEASON_ID as F,FROSTLAMP_V1_SEASON_ID as F1} from "../lib/game/frostlamp-season.ts";
import {S15_V241_ROSTER_VERSION as N,S15_V241_RETIRED_TRINKET_CARD_ID as PPRINT} from "../lib/game/s15-rotation-v241.ts";
import {S15_V240_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v240.ts";
import {S15_V186_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v186.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {createTrinketAliasDefinitionId} from "../lib/game/lobby-systems.ts";
import {K,P,base,choice,buy,clean,restore,syntheticOffer,resolve,CUBE,ORB,UNKNOWN,ownedKnight,playKnight,shopOnly} from "../scripts/eternal-retirement-fixtures.ts";
const alias=createTrinketAliasDefinitionId("mysteryCubeReplacement",P);
function pending(s:GameState){const q=s.pendingInteraction;assert.ok(q?.kind==="trinketChoice");return q;}
const oldPortrait=()=>restore(resolve(restore(choice(O,"ordinary",5)),P));
function knightBoard(s:GameState){const c=s.players[0].board.find(x=>x.definitionId===K);assert.ok(c);return c;}
test("exact v241 only ordinary Knight and Lesser Portrait leave active qualification; every historic print and all other stock unchanged",()=>{
 assert.deepEqual([getMinionDefinition(K).attack,getMinionDefinition(K).health,getMinionDefinition(K).goldenCardId],[4,2,"BG25_008_G"]);
 assert.ok(!ACTIVE_TRINKET_DEFINITIONS.some(x=>x.cardId==="BG36_MagicItem_216"));
 for(const d of ACTIVE_TRINKET_DEFINITIONS){assert.deepEqual(getTrinketDefinition(d.id,N),getTrinketDefinition(d.id,O));assert.equal(isV170TrinketAvailable(N,d.cardId),d.cardId!==PPRINT&&isV170TrinketAvailable(O,d.cardId));}
 for(const season of [undefined,F1,F]){const a=createGame(9,undefined,season,O),n=createGame(9,undefined,season,N),pool={...a.pool};assert.equal(pool[K],15);delete pool[K];assert.deepEqual(n.pool,pool);assert.deepEqual(n.spellPool,a.spellPool);assert.deepEqual(minionDefinitionsForSeason(season,N),minionDefinitionsForSeason(season,O).filter(d=>d.id!==K));assert.ok(rosterRotationEligibility(N).poolExcluded.includes(K));assert.ok(!rosterRotationEligibility(N).excluded.includes(K));restore(a);restore(n);}
});
test("actual native round6 and Orb9 offers, prior 6g portrait purchase and valid alternative; new retired choice no mutation",()=>{
 for(const mode of ["ordinary","orb"] as const){const old=restore(choice(O,mode,5)),now=restore(choice(N,mode,5));assert.ok(pending(old).optionIds.includes(P));assert.ok(!pending(now).optionIds.includes(P));assert.equal(pending(old).optionIds.length,4);assert.equal(pending(now).optionIds.length,4);
 if(mode==="orb"){assert.equal(pending(old).additionalTrinketSourceId,ORB);assert.equal(pending(now).additionalTrinketSourceId,ORB);}
 assert.deepEqual(resolve(now,P),now);const paid=restore(resolve(old,P));assert.equal(paid.players[0].gold,old.players[0].gold-6);assert.equal(paid.players[0].goldSpentThisTurn,old.players[0].goldSpentThisTurn+6);assert.ok(paid.players[0].trinketIds.includes(P));assert.equal(ownedKnight(paid).poolCopies,0);assert.deepEqual(paid.pool,old.pool);
 const id=pending(now).optionIds[3],c=getTrinketDefinition(id,N).cost,newer=restore(resolve(now,id));assert.ok(newer.players[0].trinketIds.includes(id));assert.equal(newer.players[0].gold,now.players[0].gold-c);assert.ok(!newer.players[0].hand.some(x=>x.definitionId===K));assert.ok(!Object.hasOwn(newer.pool,K));
 }
});
test("true Cube and Unknown Orb old free Portrait grant and new eligible replacement, no old charge or stock claim",()=>{
 const old=restore(choice(O,"cube",9)),now=restore(choice(N,"cube",9));assert.equal(pending(old).replaceTrinketId,CUBE);assert.equal(pending(now).replaceTrinketId,CUBE);assert.ok(pending(old).optionIds.includes(P));assert.ok(!pending(now).optionIds.includes(P));assert.deepEqual(resolve(now,P),now);
 const paid=restore(resolve(old,P));assert.deepEqual(paid.players[0].trinketIds,[alias]);assert.equal(paid.players[0].gold,old.players[0].gold);assert.equal(paid.players[0].goldSpentThisTurn,old.players[0].goldSpentThisTurn);assert.equal(ownedKnight(paid).poolCopies,0);
 const alt=restore(resolve(now,pending(now).optionIds[1]));assert.equal(alt.players[0].gold,now.players[0].gold);assert.ok(!alt.players[0].hand.some(c=>c.definitionId===K));
 const u=restore(choice(O,"unknown",9)),n=restore(choice(N,"unknown",9));assert.deepEqual(u.players[0].trinketIds,[UNKNOWN,P]);assert.ok(!n.players[0].trinketIds.includes(P));assert.equal(u.players[0].gold,20);assert.equal(n.players[0].gold,20);assert.equal(u.players[0].goldSpentThisTurn,0);assert.equal(n.players[0].goldSpentThisTurn,0);assert.equal(ownedKnight(u).poolCopies,0);
});
test("prior ordinary real shared refresh, buy three, true gold triple and sale return exactly 3; older portrait grants native combat taunt/reborn and death progress",()=>{
 let s=base(O);const initial=s.pool[K];s=buy(s,K,false);s=buy(s,K,false);s=buy(s,K,false);const g=ownedKnight(s);assert.ok(g.golden);assert.equal(g.poolCopies,3);assert.equal(s.pool[K],initial-3);s=playKnight(s);s=gameReducer(s,{type:"SELL_MINION",boardIndex:s.players[0].board.findIndex(c=>c.definitionId===K)});assert.equal(s.pool[K],initial);restore(s);
 let old=oldPortrait();old=playKnight(old);const knight=knightBoard(old);old.players[0].board=[knight];old.players[1].board[0].attack=100;old.players[1].board[0].health=1000;old.players[1].board[0].taunt=true;old.players[0].health=1000;old=gameReducer(old,{type:"END_TURN"});assert.equal(old.phase,"combat");const event=old.lastBattle?.events.find(e=>e.type==="buff"&&e.actorInstanceId===P&&e.targetInstanceId===knight.instanceId);assert.ok(event?.minion?.taunt&&event.minion.reborn);assert.ok(old.players[0].eternalKnightsDied>=1);restore(old);
});
test("old actual Eternal Summoner remains native deathrattle generator on pre-v187 roster",()=>{
 let s=base(OLD);s=buy(s,"BG25_009");const summoner=s.players[0].board.find(c=>c.definitionId==="BG25_009");assert.ok(summoner);summoner.attack=1;summoner.health=1;summoner.taunt=true;s.players[0].board=[summoner];s.players[1].board[0].attack=100;s.players[1].board[0].health=1000;s.players[1].board[0].taunt=true;s.players[0].health=1000;s=gameReducer(s,{type:"END_TURN"});assert.equal(s.phase,"combat");assert.ok(s.lastBattle?.events.some(e=>e.type==="summon"&&e.minion?.definitionId===K&&e.minion.poolCopies===0));
});
test("controlled already-generated zero-stock Knight; genuine Wisdomball supply, refresh copy, buy, triple, play and sell never reintroduce stock",()=>{
 // The original zero-stock entity is a genuine old native Portrait receipt.
 // Moving the received entity to an isolated new fixture tests the compatibility
 // boundary, NOT a claim that a new v241 source naturally generates this Knight.
 const source=structuredClone(ownedKnight(oldPortrait()));source.instanceId="r288-zero-stock-control";
 let s=base(N);s.players[0].board=[];s.players[0].hand=[source];assert.ok(!Object.hasOwn(s.pool,K));s=restore(s);s=playKnight(s);
 const wisdom="greater-trinket-bg31-magicitem-903";s=restore(resolve(syntheticOffer(s,wisdom),wisdom));const spell=s.players[0].hand.find(c=>c.definitionId==="tavern-spell-knockoff-wisdomball");assert.ok(spell);s=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:spell.instanceId});assert.equal(s.players[0].helpfulRefreshes,2);s.players[0].gold=50;
 let seen:GameState|undefined;
 for(let i=1;i<=64&&!seen;i++){const q=structuredClone(s);q.rngState=Math.imul(i,0x9e3779b1)>>>0;const a=gameReducer(q,{type:"REFRESH_SHOP"});if(a.players[0].shop.filter(c=>c.definitionId===K).length>=2)seen=a;}
 assert.ok(seen);s=restore(seen);const copies=s.players[0].shop.filter(c=>c.definitionId===K);assert.ok(copies.length>=2);for(const c of copies){assert.equal(c.poolCopies,0);assert.equal(c.poolCopiesOnPurchase,undefined);}assert.ok(!Object.hasOwn(s.pool,K));
 for(const c of copies.slice(0,2)){const index=s.players[0].shop.findIndex(x=>x.instanceId===c.instanceId);assert.ok(index>=0);s=gameReducer(s,{type:"BUY_MINION",shopIndex:index});assert.ok(!Object.hasOwn(s.pool,K));s=restore(s);}
 const g=ownedKnight(s);assert.ok(g.golden);assert.equal(g.poolCopies,0);assert.equal(g.cardId,"BG25_008_G");s=playKnight(s);s=restore(s);s=gameReducer(s,{type:"SELL_MINION",boardIndex:s.players[0].board.findIndex(c=>c.definitionId===K)});assert.ok(!Object.hasOwn(s.pool,K));restore(s);
});
test("strict forged ordinary pool, paid shop ownership/claims, ownership map and released Portrait raw/alias/pending rejected; valid old raw preserved",()=>{
 for(const v of [O,N] as const){const s=base(v);for(const id of [P,alias]){const raw=clean(s);raw.players[0].trinketIds=[id];raw.players[0].trinketCounters={[id]:0};assert.equal(normalizePersistedGameState(raw)!==null,v===O);const q=syntheticOffer(clean(s),id);assert.equal(normalizePersistedGameState(clean(q))!==null,v===O);if(v===N)assert.deepEqual(resolve(q,id),q);}}
 const now=base(N),old=shopOnly(base(O),K);const malformed=clean(now);malformed.pool[K]=0;assert.equal(normalizePersistedGameState(malformed),null);
 for(const patch of [{poolCopies:1},{poolCopies:0,poolCopiesOnPurchase:1},{poolCopies:1,poolCopiesByDefinitionId:{[K]:1}}]){const bad=clean(now);bad.players[0].shop=[{...old.players[0].shop[0],...patch} as BoardMinionInstance];assert.equal(normalizePersistedGameState(bad),null);}
 const generated=clean(now);generated.players[0].hand=[{...ownedKnight(oldPortrait()),instanceId:"r288-legal-zero"}];restore(generated);assert.ok(!Object.hasOwn(generated.pool,K));
});
test("actual ordinary triple reward Discover uses same-tier current shared stock; old Knight is selected and new forged prior option rejected",()=>{
 let oldOption:BoardMinionInstance|undefined;
 for(const v of [O,N] as const){let s=base(v);s.players[0].board=[];s.players[0].tavernTier=1;for(let i=0;i<3;i++)s=buy(s,"BG25_013",false);const g=s.players[0].hand.find((c):c is BoardMinionInstance=>c.kind==="minion"&&c.definitionId==="BG25_013");assert.ok(g?.golden);s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:g.instanceId});const reward=s.players[0].hand.find(c=>c.kind==="tripleReward");assert.ok(reward);assert.equal(reward.tier,2);
 const ids=[v===O?K:"BG25_011","BG25_022","s15-BG37_041"];for(const id of ids)assert.ok(s.pool[id]>0);for(const key of Object.keys(s.pool))s.pool[key]=0;for(const id of ids)s.pool[id]=1;
 s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:reward.instanceId});assert.ok(s.pendingInteraction?.kind==="discover");const q=s.pendingInteraction;assert.equal(q.completionSource,"tripleRewardCast");assert.deepEqual(q.options.map(c=>c.definitionId).sort(),[...ids].sort());const selected=q.options.find(c=>c.kind==="minion"&&c.definitionId===ids[0]);assert.ok(selected?.kind==="minion");restore(s);
 if(v===O){oldOption=structuredClone(selected);assert.equal(selected.poolCopies,1);}else{assert.ok(oldOption);const forged=clean(s);assert.ok(forged.pendingInteraction?.kind==="discover");forged.pendingInteraction.options[0]=oldOption;assert.equal(normalizePersistedGameState(forged),null);}
 s=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:q.interactionId,optionInstanceId:selected.instanceId});assert.ok(s.players[0].hand.some(c=>c.definitionId===ids[0]&&c.kind==="minion"&&c.poolCopies===1));restore(s);assert.equal(Object.hasOwn(s.pool,K),v===O);
 }
});
