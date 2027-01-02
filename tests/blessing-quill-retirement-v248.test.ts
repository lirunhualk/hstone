import assert from "node:assert/strict";
import test from "node:test";
import {ACTIVE_TRINKET_DEFINITIONS,createGame,gameReducer,getTrinketDefinition,type GameState,type BoardMinionInstance,type HandCardInstance} from "../lib/game/engine.ts";
import {minionDefinitionsForSeason} from "../lib/game/content.ts";
import {FROSTLAMP_SEASON_ID as F,FROSTLAMP_V1_SEASON_ID as F1} from "../lib/game/frostlamp-season.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {S15_V247_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v247.ts";
import {S15_V248_ROSTER_VERSION as N,S15_V248_RETIRED_TRINKET_CARD_IDS as C} from "../lib/game/s15-rotation-v248.ts";
import {createTrinketAliasDefinitionId,trinketsForTier} from "../lib/game/lobby-systems.ts";
import {HERO_POWER_DEFINITIONS} from "../lib/game/hero-powers.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {offerCandidate,fixture,restore,resolve,syntheticOffer,B,Q,S,retired,TRIP,ORB,CUBE,UNKNOWN,UG,CLOCK} from "../scripts/blessing-quill-retirement-fixtures.ts";
const choice=(s:GameState)=>{const q=s.pendingInteraction;assert.ok(q?.kind==="trinketChoice");return q;};
const gifts=(s:GameState)=>s.players[0].hand.filter(c=>c.definitionId===S);
test("v248 retires only two exact canonical IDs; all definitions, original fees, sister and physical pools unchanged",()=>{
 for(const d of ACTIVE_TRINKET_DEFINITIONS){assert.deepEqual(getTrinketDefinition(d.id,N),getTrinketDefinition(d.id,O));assert.equal(isV170TrinketAvailable(N,d.cardId),!C.some(x=>x===d.cardId)&&isV170TrinketAvailable(O,d.cardId));}
 assert.equal(getTrinketDefinition(B,O).cost,0);assert.equal(getTrinketDefinition(Q,O).cost,1);assert.equal(getTrinketDefinition(B,O).tier,"lesser");assert.equal(getTrinketDefinition(Q,O).tier,"greater");
 assert.equal(isV170TrinketAvailable(N,"BG30_MagicItem_410"),isV170TrinketAvailable(O,"BG30_MagicItem_410"));
 for(const hero of [null,...HERO_POWER_DEFINITIONS.map(x=>x.id)])for(const tier of ["lesser","greater"] as const){const defs=trinketsForTier(tier,hero);assert.ok(!defs.filter(d=>isV170TrinketAvailable(N,d.cardId)).some(d=>C.some(x=>x===d.cardId)));}
 for(const season of [undefined,F1,F]){const a=createGame(2,undefined,season,O),b=createGame(2,undefined,season,N);assert.deepEqual(a.pool,b.pool);assert.deepEqual(a.spellPool,b.spellPool);assert.deepEqual(minionDefinitionsForSeason(season,O),minionDefinitionsForSeason(season,N));restore(a);restore(b);}
});
test("ordinary Lesser and Orb old actual zero cost; current native alternative without retired ID; genuine cube/unknown filter",()=>{
 for(const mode of ["lesser","orb"] as const){const a=restore(offerCandidate(O,mode,1)),b=restore(offerCandidate(N,mode,1)),x=choice(a),y=choice(b);
 assert.ok(x.optionIds.includes(B));assert.equal(y.optionIds.length,4);assert.ok(!y.optionIds.some(retired));assert.equal(x.sourceInstanceId,y.sourceInstanceId);
 const old=restore(resolve(a,B));assert.ok(old.players[0].trinketIds.includes(B));assert.equal(old.players[0].gold,a.players[0].gold);assert.equal(old.players[0].goldSpentThisTurn,a.players[0].goldSpentThisTurn);assert.equal(gifts(old).length,1);assert.deepEqual(old.spellPool,a.spellPool);
 assert.deepEqual(resolve(b,B),b);const alt=y.optionIds.find(id=>getTrinketDefinition(id,N).cost<=b.players[0].gold)!;assert.ok(alt);assert.ok(!restore(resolve(b,alt)).players[0].trinketIds.some(retired));
 if(mode==="orb")assert.ok(a.players[0].trinketIds.includes(ORB));}
 const oldCube=restore(offerCandidate(O,"cube",10)),newCube=restore(offerCandidate(N,"cube",10));assert.ok(choice(oldCube).optionIds.includes(B));assert.ok(!choice(newCube).optionIds.some(retired));const acquired=restore(resolve(oldCube,B));assert.ok(acquired.players[0].trinketIds.includes(createTrinketAliasDefinitionId("mysteryCubeReplacement",B)));assert.equal(gifts(acquired).length,1);assert.ok(!acquired.players[0].trinketIds.includes(CUBE));assert.deepEqual(resolve(newCube,B),newCube);assert.ok(!restore(resolve(newCube,choice(newCube).optionIds[0])).players[0].trinketIds.some(retired));
 const oldUnknown=restore(offerCandidate(O,"unknown",10)),newUnknown=restore(offerCandidate(N,"unknown",10));assert.deepEqual(oldUnknown.players[0].trinketIds,[UNKNOWN,B]);assert.ok(newUnknown.players[0].trinketIds.includes(UNKNOWN));assert.ok(!newUnknown.players[0].trinketIds.some(retired));assert.equal(gifts(oldUnknown).length,1);
});
test("ordinary Greater, Trip and Clock actual old cost1 and new native alternatives; Unknown Greater genuine free",()=>{
 for(const mode of ["greater","trip","clock"] as const){const a=restore(offerCandidate(O,mode,9)),b=restore(offerCandidate(N,mode,9)),x=choice(a),y=choice(b);
 assert.ok(x.optionIds.includes(Q));assert.equal(y.optionIds.length,4);assert.ok(!y.optionIds.some(retired));assert.equal(x.sourceInstanceId,y.sourceInstanceId);
 if(mode==="trip")assert.equal(x.replaceTrinketId,TRIP);if(mode==="clock")assert.ok(a.players[0].trinketIds.includes(CLOCK));
 const old=restore(resolve(a,Q)),id=mode==="trip"?createTrinketAliasDefinitionId("tripVoucherReplacement",Q):Q;assert.ok(old.players[0].trinketIds.includes(id));assert.equal(old.players[0].gold,a.players[0].gold-1);assert.equal(old.players[0].goldSpentThisTurn,a.players[0].goldSpentThisTurn+1);
 assert.deepEqual(resolve(b,Q),b);const alt=y.optionIds.find(id=>getTrinketDefinition(id,N).cost<=b.players[0].gold)!;assert.ok(alt);assert.ok(!restore(resolve(b,alt)).players[0].trinketIds.some(retired));}
 const oldUnknown=restore(offerCandidate(O,"unknownGreater",9)),newUnknown=restore(offerCandidate(N,"unknownGreater",9));assert.deepEqual(oldUnknown.players[0].trinketIds,[UG,Q]);assert.ok(newUnknown.players[0].trinketIds.includes(UG));assert.ok(!newUnknown.players[0].trinketIds.some(retired));assert.equal(oldUnknown.players[0].gold,24);assert.equal(oldUnknown.players[0].goldSpentThisTurn,0);
});
test("actual old Blessing cast affects only matching board, shop and held minions; next distinct generated spell; full hand keeps capacity",()=>{
 const a=restore(resolve(restore(offerCandidate(O,"lesser",1)),B)),p=a.players[0],spell=gifts(a)[0],target=p.board.find(c=>c.definitionId==="BG22_202")!;assert.ok(spell&&target);assert.equal(spell.definitionId,S);
 const cast=restore(gameReducer(a,{type:"CAST_TAVERN_SPELL",cardInstanceId:spell.instanceId,targetInstanceId:target.instanceId}));
 const minions=(cards:readonly HandCardInstance[]):BoardMinionInstance[]=>cards.filter((c):c is BoardMinionInstance=>c.kind==="minion");
 for(const zone of ["board","shop","hand"] as const){const before=minions(p[zone]),after=minions(cast.players[0][zone]);assert.equal(before.length,after.length);assert.ok(before.some(m=>m.tribes.includes("murloc")));for(const m of after){const o=before.find(c=>c.instanceId===m.instanceId)!;assert.ok(o);const delta=o.tribes.includes("murloc")?2:0;assert.equal(m.attack-o.attack,delta);assert.equal(m.health-o.health,delta);}}
 assert.equal(gifts(cast).length,0);assert.deepEqual(cast.spellPool,a.spellPool);assert.equal(cast.players[0].tavernSpellsCast,p.tavernSpellsCast+1);
 const combat=restore(gameReducer(cast,{type:"END_TURN"}));const next=restore(gameReducer(combat,{type:"CONTINUE"}));assert.equal(gifts(next).length,1);assert.notEqual(gifts(next)[0].instanceId,spell.instanceId);
 for(const len of [9,10]){const q=restore(offerCandidate(O,"lesser",1));q.players[0].hand=[];for(let i=0;i<len;i++)q.players[0].hand.push({kind:"bloodGem",instanceId:"r299-gem-"+i,definitionId:"blood-gem",cardId:"BG20_GEM",name:"鲜血宝石",description:"使一个友方随从获得+1/+1。",spellFamily:"bloodGem"});const z=restore(resolve(q,B));assert.equal(z.players[0].hand.length,10);assert.equal(gifts(z).length,10-len);assert.deepEqual(z.spellPool,q.spellPool);}
});
test("actual Greater old purchase produces exactly one Avenge4 and durable gem growth; alias stays valid",()=>{
 for(const mode of ["greater","trip"] as const){const a=restore(resolve(restore(offerCandidate(O,mode,9)),Q)),before=a.players[0],id=mode==="trip"?createTrinketAliasDefinitionId("tripVoucherReplacement",Q):Q;
 assert.ok(before.trinketIds.includes(id));const c=restore(gameReducer(a,{type:"END_TURN"}));assert.equal(c.phase,"combat");assert.equal(c.lastBattle?.events.filter(e=>e.type==="avenge"&&e.actorInstanceId===id).length,1);assert.equal(c.players[0].bloodGemAttack,before.bloodGemAttack+1);assert.equal(c.players[0].bloodGemHealth,before.bloodGemHealth+1);const next=restore(gameReducer(c,{type:"CONTINUE"}));assert.equal(next.players[0].bloodGemAttack,c.players[0].bloodGemAttack);assert.equal(next.players[0].bloodGemHealth,c.players[0].bloodGemHealth);}
});
test("new forged aliases and pending choices rejected; old previously legitimate own and pending saves stay valid",()=>{
 assert.throws(()=>createTrinketAliasDefinitionId("souvenirCopy",B));assert.throws(()=>createTrinketAliasDefinitionId("tripVoucherReplacement",B));assert.throws(()=>createTrinketAliasDefinitionId("mysteryCubeReplacement",Q));
 for(const [id,mode,slot] of [[B,"lesser",1],[Q,"greater",9]] as const){for(const alias of id===B?[id,createTrinketAliasDefinitionId("mysteryCubeReplacement",id)]:[id,createTrinketAliasDefinitionId("souvenirCopy",id),createTrinketAliasDefinitionId("tripVoucherReplacement",id)]){assert.ok(retired(alias));const s=fixture(N);s.players[0].trinketIds=[alias];s.players[0].trinketCounters={[alias]:0};assert.equal(normalizePersistedGameState(JSON.parse(JSON.stringify(s))),null);}
 const s=restore(offerCandidate(N,mode,slot)),q=choice(s);q.optionIds=[id,...q.optionIds.slice(1)];assert.equal(normalizePersistedGameState(JSON.parse(JSON.stringify(s))),null);assert.deepEqual(resolve(s,id),s);
 const old=restore(offerCandidate(O,mode,slot));assert.ok(choice(old).optionIds.includes(id));restore(resolve(old,id));
 const forged=syntheticOffer(fixture(N),id);assert.equal(normalizePersistedGameState(JSON.parse(JSON.stringify(forged))),null);assert.deepEqual(resolve(forged,id),forged);}
});
