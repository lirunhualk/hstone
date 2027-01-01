import assert from "node:assert/strict";
import test from "node:test";
import {ACTIVE_TRINKET_DEFINITIONS,createGame,gameReducer,getTrinketDefinition,gameTransitionWithBeetleBandDiagnostics,type BeetleBandReceipt,type GameState} from "../lib/game/engine.ts";
import {minionDefinitionsForSeason} from "../lib/game/content.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {S15_V244_ROSTER_VERSION as N,S15_V244_RETIRED_TRINKET_CARD_IDS as cards} from "../lib/game/s15-rotation-v244.ts";
import {S15_V243_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v243.ts";
import {S15_V228_ROSTER_VERSION as H} from "../lib/game/s15-rotation-v228.ts";
import {beetleBandRules} from "../lib/game/s15-rotation-v229.ts";
import {FROSTLAMP_SEASON_ID as F,FROSTLAMP_V1_SEASON_ID as F1} from "../lib/game/frostlamp-season.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {HERO_POWER_DEFINITIONS} from "../lib/game/hero-powers.ts";
import {createTrinketAliasDefinitionId,trinketsForTier} from "../lib/game/lobby-systems.ts";
import {L,G,UG,TRIP,CLOCK,UNKNOWN,ORB,CUBE,fixture,restore,resolve,offerCandidate,retired,syntheticOffer,type Mode} from "../scripts/beetle-retirement-fixtures.ts";
const modes=[["lesser",2,L],["greater",38,G],["orb",33,L],["cube",10,L],["trip",1,G],["clock",38,G]] as const;
const free=[["unknown",42,L,UNKNOWN,0],["unknownGreater",19,G,UG,4]] as const;
function pending(s:GameState){const p=s.pendingInteraction;assert.ok(p?.kind==="trinketChoice");return p;}
function fight(s:GameState,id:string){const rows:BeetleBandReceipt[]=[],n=gameTransitionWithBeetleBandDiagnostics(s,{type:"END_TURN"},r=>rows.push(r));assert.equal(n.accepted,true);assert.deepEqual(n.state,gameReducer(s,{type:"END_TURN"}));assert.equal(n.state.phase,"combat");const rule=beetleBandRules(getTrinketDefinition(id).cardId,s.contentVersion);
 const p=s.players[0].id,ds=rows.filter((r):r is Extract<BeetleBandReceipt,{kind:"death"}>=>r.kind==="death"&&r.seat===p&&r.id===id),ss=rows.filter((r):r is Extract<BeetleBandReceipt,{kind:"summon"}>=>r.kind==="summon"&&r.seat===p&&r.id===id);assert.ok(ds.length>=rule.threshold);assert.equal(ds.filter(r=>r.triggered).length,Math.floor(ds.length/rule.threshold));assert.ok(ds.every((r,i)=>r.threshold===rule.threshold&&r.before===i%rule.threshold&&r.after===(i+1)%rule.threshold));assert.equal(ss.length,ds.filter(r=>r.triggered).length*rule.count);assert.ok(ss.every(r=>r.result==="full"?r.card===null&&r.boardBefore===7:r.card?.attack===2&&r.card.health===2&&r.card.taunt&&r.card.poolCopies===0));assert.ok(!n.state.players[0].board.some(m=>m.definitionId==="live-beetle-token"));restore(n.state);return rows;}
test("v244 filters exactly two registered Beetle Bands for all heroes/tier, preserves every print and shared inventories",()=>{
 for(const d of ACTIVE_TRINKET_DEFINITIONS){assert.deepEqual(getTrinketDefinition(d.id,N),getTrinketDefinition(d.id,O));assert.equal(isV170TrinketAvailable(N,d.cardId),!cards.some(id=>id===d.cardId)&&isV170TrinketAvailable(O,d.cardId));}
 for(const hero of [null,...HERO_POWER_DEFINITIONS.map(x=>x.id)])for(const tier of ["lesser","greater"] as const){const ds=trinketsForTier(tier,hero);assert.ok(ds.some(d=>d.id===(tier==="lesser"?L:G)));assert.ok(!ds.filter(d=>isV170TrinketAvailable(N,d.cardId)).some(d=>retired(d.id)));}
 for(const season of [undefined,F1,F]){const a=createGame(1,undefined,season,O),b=createGame(1,undefined,season,N);assert.deepEqual(a.pool,b.pool);assert.deepEqual(a.spellPool,b.spellPool);assert.deepEqual(minionDefinitionsForSeason(season,O),minionDefinitionsForSeason(season,N));restore(a);restore(b);}
 assert.deepEqual(beetleBandRules(cards[0],O),{cost:0,threshold:5,count:1});assert.deepEqual(beetleBandRules(cards[1],O),{cost:4,threshold:8,count:2});assert.deepEqual(beetleBandRules(cards[1],H),{cost:5,threshold:7,count:2});
});
test("native ordinary, Mysterious Orb, Mystery Cube, Trip Vouchers and Ornate Clock selections exclude only new Beetle Bands",()=>{
 for(const [mode,slot,id] of modes){const old=restore(offerCandidate(O,mode,slot)),now=restore(offerCandidate(N,mode,slot)),op=pending(old),np=pending(now);assert.ok(op.optionIds.includes(id),mode);assert.ok(!np.optionIds.some(retired),mode);assert.equal(op.optionIds.length,mode==="cube"?2:4);assert.equal(np.optionIds.length,op.optionIds.length);assert.equal(op.sourceInstanceId,np.sourceInstanceId);
 if(mode==="trip")assert.equal(op.replaceTrinketId,TRIP);if(mode==="cube")assert.equal(op.replaceTrinketId,CUBE);if(mode==="orb")assert.equal(op.additionalTrinketSourceId,ORB);if(mode==="clock")assert.ok(old.players[0].trinketIds.includes(CLOCK));
 assert.deepEqual(resolve(now,id),now);const paid=restore(resolve(old,id)),alias=mode==="cube"?createTrinketAliasDefinitionId("mysteryCubeReplacement",id):mode==="trip"?createTrinketAliasDefinitionId("tripVoucherReplacement",id):id,cost=mode==="cube"?0:getTrinketDefinition(id,O).cost;assert.ok(paid.players[0].trinketIds.includes(alias));assert.equal(paid.players[0].gold,old.players[0].gold-cost);assert.equal(paid.players[0].goldSpentThisTurn,old.players[0].goldSpentThisTurn+cost);
 const alternative=np.optionIds.find(x=>getTrinketDefinition(x,N).cost<=now.players[0].gold)!;assert.ok(alternative);const replaced=resolve(now,alternative);assert.notDeepEqual(replaced,now);assert.ok(!replaced.players[0].trinketIds.some(retired));restore(replaced);
 }
});
test("true Unknown Orb free native gifts in both tiers: old actual Beetle Band, current legitimate other grant",()=>{
 for(const [mode,slot,id,source,gold] of free){const old=restore(offerCandidate(O,mode,slot)),now=restore(offerCandidate(N,mode,slot));assert.deepEqual(old.players[0].trinketIds,[source,id]);assert.equal(now.players[0].trinketIds.length,2);assert.ok(now.players[0].trinketIds.includes(source));assert.ok(!now.players[0].trinketIds.some(retired));assert.equal(old.players[0].gold,20+gold);assert.equal(now.players[0].gold,20+gold);assert.equal(old.players[0].goldSpentThisTurn,0);assert.equal(now.players[0].goldSpentThisTurn,0);}
});
test("actual old friendly death Avenge thresholds and zero-pool beetles persist for v243 and earlier v228, current rejected",()=>{
 for(const v of [O,H] as const)for(const id of [L,G]){let s=fixture(v,id===L?6:9);s=restore(resolve(syntheticOffer(s,id),id));fight(s,id);}
 for(const id of [L,G]){const s=fixture(N,id===L?6:9);const q=syntheticOffer(s,id);assert.equal(normalizePersistedGameState(JSON.parse(JSON.stringify(q))),null);assert.deepEqual(resolve(q,id),q);const b=restore(fixture(N));const rows:BeetleBandReceipt[]=[];gameTransitionWithBeetleBandDiagnostics(b,{type:"END_TURN"},r=>rows.push(r));assert.deepEqual(rows,[]);}
});
test("new canonical aliases/forged pending and source-specific replacement denied without mutation; old native legal aliases survive",()=>{
 for(const [id,kind] of [[L,"mysteryCubeReplacement"],[G,"tripVoucherReplacement"],[G,"souvenirCopy"]] as const){const alias=createTrinketAliasDefinitionId(kind,id);assert.equal(getTrinketDefinition(alias,N).cardId,getTrinketDefinition(id,O).cardId);for(const a of [id,alias]){const s=fixture(N);s.players[0].trinketIds=[a];s.players[0].trinketCounters={[a]:0};assert.equal(normalizePersistedGameState(JSON.parse(JSON.stringify(s))),null);}}
 for(const [mode,slot,id] of modes){const s=restore(offerCandidate(N,mode,slot)),q=pending(s);q.optionIds=[id,...q.optionIds.slice(1)];assert.equal(normalizePersistedGameState(JSON.parse(JSON.stringify(s))),null);assert.deepEqual(resolve(s,id),s);}
 for(const [mode,slot,id] of [["cube",10,L],["trip",1,G]] as [Mode,number,string][]){const s=restore(offerCandidate(O,mode,slot)),n=restore(resolve(s,id)),alias=n.players[0].trinketIds.find(retired)!;fight(n,alias);}
});
