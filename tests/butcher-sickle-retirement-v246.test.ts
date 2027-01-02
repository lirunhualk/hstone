import assert from "node:assert/strict";
import test from "node:test";
import {ACTIVE_TRINKET_DEFINITIONS,createGame,gameReducer,getTrinketDefinition,gameTransitionWithPeriodicSpellGiftDiagnostics,type PeriodicSpellGiftReceipt,type GameAction,type GameState} from "../lib/game/engine.ts";
import {minionDefinitionsForSeason} from "../lib/game/content.ts";
import {FROSTLAMP_SEASON_ID as F,FROSTLAMP_V1_SEASON_ID as F1} from "../lib/game/frostlamp-season.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {S15_V245_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v245.ts";
import {S15_V246_ROSTER_VERSION as N,S15_V246_RETIRED_TRINKET_CARD_ID as C} from "../lib/game/s15-rotation-v246.ts";
import {S15_V232_ROSTER_VERSION as H} from "../lib/game/s15-rotation-v232.ts";
import {createTrinketAliasDefinitionId,trinketsForTier} from "../lib/game/lobby-systems.ts";
import {HERO_POWER_DEFINITIONS} from "../lib/game/hero-powers.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {offerCandidate,restore,resolve,fixture,syntheticOffer,UG,TRIP,CLOCK,CUBE,ORB} from "../scripts/beetle-retirement-fixtures.ts";
const ID="greater-trinket-bg30-magicitem-406",SPELL="s15-BG28_604";
const retired=(id:string)=>getTrinketDefinition(id).cardId===C;
const gift=(s:GameState)=>s.players[0].hand.filter(c=>c.definitionId===SPELL);
const choice=(s:GameState)=>{const q=s.pendingInteraction;assert.ok(q?.kind==="trinketChoice");return q;};
function observed(s:GameState,a:GameAction){const rs:PeriodicSpellGiftReceipt[]=[],r=gameTransitionWithPeriodicSpellGiftDiagnostics(s,a,x=>rs.push(x));assert.deepEqual(r.state,gameReducer(s,a));return {s:r.state,rs:rs.filter(x=>x.cardId===C)};}
function selected(s:GameState,id:string){return observed(s,{type:"RESOLVE_INTERACTION",interactionId:choice(s).interactionId,optionInstanceId:id});}
test("new v246 retires only canonical Greater Sickle; identical definitions, physical pools, Painter and historical rules",()=>{
 for(const d of ACTIVE_TRINKET_DEFINITIONS){assert.deepEqual(getTrinketDefinition(d.id,N),getTrinketDefinition(d.id,O));assert.equal(isV170TrinketAvailable(N,d.cardId),d.cardId!==C&&isV170TrinketAvailable(O,d.cardId));}
 assert.equal(getTrinketDefinition(ID,O).cost,1);assert.equal(getTrinketDefinition(ID,H).cost,3);assert.ok(isV170TrinketAvailable(O,C)&&isV170TrinketAvailable(H,C));assert.equal(getTrinketDefinition(ID).tier,"greater");
 for(const hero of [null,...HERO_POWER_DEFINITIONS.map(x=>x.id)])for(const tier of ["lesser","greater"] as const){const defs=trinketsForTier(tier,hero);assert.equal(defs.some(d=>d.cardId===C),tier==="greater");assert.ok(!defs.filter(d=>isV170TrinketAvailable(N,d.cardId)).some(d=>d.cardId===C));}
 for(const season of [undefined,F1,F]){const a=createGame(10,undefined,season,O),b=createGame(10,undefined,season,N);assert.deepEqual(a.pool,b.pool);assert.deepEqual(a.spellPool,b.spellPool);assert.deepEqual(minionDefinitionsForSeason(season,O),minionDefinitionsForSeason(season,N));restore(a);restore(b);}
});
test("actual ordinary Greater, Trip and Clock: old eligible paid1 with generated gift; current excludes and legal alternative succeeds",()=>{
 for(const mode of ["greater","trip","clock"] as const){const a=restore(offerCandidate(O,mode,19)),b=restore(offerCandidate(N,mode,19));const q=choice(a),r=choice(b);assert.equal(q.optionIds.length,4);assert.equal(r.optionIds.length,4);assert.ok(q.optionIds.includes(ID));assert.ok(!r.optionIds.some(retired));assert.equal(q.sourceInstanceId,r.sourceInstanceId);if(mode==="trip")assert.equal(q.replaceTrinketId,TRIP);if(mode==="clock")assert.ok(a.players[0].trinketIds.includes(CLOCK));
 const old=selected(a,ID),alias=mode==="trip"?createTrinketAliasDefinitionId("tripVoucherReplacement",ID):ID;assert.ok(old.s.players[0].trinketIds.includes(alias));assert.equal(old.s.players[0].gold,a.players[0].gold-1);assert.equal(old.s.players[0].goldSpentThisTurn,a.players[0].goldSpentThisTurn+1);assert.equal(gift(old.s).length,1);assert.deepEqual(old.s.spellPool,a.spellPool);const rec=old.rs.find(x=>x.kind==="acquire");assert.ok(rec?.kind==="acquire");assert.equal(rec.source,mode==="trip"?"tripPaid":"paid");assert.equal(rec.cost,1);restore(old.s);
 assert.deepEqual(resolve(b,ID),b);const alt=r.optionIds.find(id=>getTrinketDefinition(id,N).cost<=b.players[0].gold)!;assert.ok(alt);const c=restore(resolve(b,alt));assert.ok(!c.players[0].trinketIds.some(retired));assert.equal(gift(c).length,0);
 }
});
test("actual Unknown Greater free native grant, new legal different grant; Orb and Cube only lesser",()=>{
 const a=restore(offerCandidate(O,"unknownGreater",18)),b=restore(offerCandidate(N,"unknownGreater",18));assert.deepEqual(a.players[0].trinketIds,[UG,ID]);assert.equal(b.players[0].trinketIds.length,2);assert.ok(b.players[0].trinketIds.includes(UG));assert.ok(!b.players[0].trinketIds.some(retired));assert.equal(a.players[0].gold,24);assert.equal(b.players[0].gold,24);assert.equal(a.players[0].goldSpentThisTurn,0);assert.equal(b.players[0].goldSpentThisTurn,0);assert.equal(gift(a).length,1);assert.equal(gift(b).length,0);
 for(const v of [O,N] as const)for(const [mode,slot,source] of [["orb",33,ORB],["cube",10,CUBE]] as const){const s=restore(offerCandidate(v,mode,slot)),q=choice(s);assert.equal(q.trinketTier,"lesser");assert.ok(s.players[0].trinketIds.includes(source));assert.ok(!q.optionIds.some(retired));assert.deepEqual(resolve(s,ID),s);}
});
test("old actual owned Sickle casts generated Butchering, next-turn real gifts and full-hand denial with zero stock",()=>{
 for(const v of [O,H] as const){const a=restore(offerCandidate(v,"greater",19));assert.ok(choice(a).optionIds.includes(ID));let s=restore(selected(a,ID).s);assert.equal(s.players[0].gold,a.players[0].gold-(v===H?3:1));const p=s.players[0],spell=gift(s)[0],target=p.board.find(m=>m.definitionId==="BG28_300")!;assert.ok(spell&&target);const before=p.undeadArmyAttackBonus;
 s=restore(gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:spell.instanceId,targetInstanceId:target.instanceId}));assert.ok(!s.players[0].board.some(m=>m.instanceId===target.instanceId));assert.equal(s.players[0].undeadArmyAttackBonus,before+8);assert.ok(!Object.hasOwn(s.spellPool,SPELL));assert.equal(gift(s).length,0);
 s=observed(s,{type:"END_TURN"}).s;assert.equal(s.phase,"combat");const next=observed(restore(s),{type:"CONTINUE"});assert.equal(gift(next.s).length,1);assert.ok(next.rs.some(r=>r.kind==="gift"&&r.origin==="start"&&r.result==="created"));restore(next.s);
 }
 for(const len of [9,10]){const s=restore(offerCandidate(O,"greater",19));for(let i=0;i<len;i++)s.players[0].hand.push({kind:"bloodGem",instanceId:"r296-gem-"+i,definitionId:"blood-gem",cardId:"BG20_GEM",name:"鲜血宝石",description:"使一个友方随从获得+1/+1。",spellFamily:"bloodGem"});const r=selected(s,ID);assert.equal(r.s.players[0].hand.length,10);assert.equal(gift(r.s).length,10-len);assert.ok(r.rs.some(x=>x.kind==="gift"&&x.result===(len===9?"created":"handFull")));assert.deepEqual(r.s.spellPool,s.spellPool);restore(r.s);}
});
test("new forged raw/Souvenir/Trip aliases and pending refused, no effect or payment; actual old aliases remain legal",()=>{
 for(const id of [ID,createTrinketAliasDefinitionId("souvenirCopy",ID),createTrinketAliasDefinitionId("tripVoucherReplacement",ID)]){assert.equal(getTrinketDefinition(id).cardId,C);const s=fixture(N);s.players[0].trinketIds=[id];s.players[0].trinketCounters={[id]:0};assert.equal(normalizePersistedGameState(JSON.parse(JSON.stringify(s))),null);}
 for(const mode of ["greater","trip","clock"] as const){const s=restore(offerCandidate(N,mode,19)),q=choice(s);q.optionIds=[ID,...q.optionIds.slice(1)];assert.equal(normalizePersistedGameState(JSON.parse(JSON.stringify(s))),null);assert.deepEqual(resolve(s,ID),s);}
 const old=restore(offerCandidate(O,"trip",19)),x=restore(selected(old,ID).s);assert.ok(x.players[0].trinketIds.some(retired));const current=fixture(N);const q=syntheticOffer(current,ID);assert.equal(normalizePersistedGameState(JSON.parse(JSON.stringify(q))),null);assert.deepEqual(resolve(q,ID),q);
});
