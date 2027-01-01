import assert from "node:assert/strict";
import test from "node:test";
import {ACTIVE_TRINKET_DEFINITIONS,createGame,gameReducer,getTrinketDefinition,type GameState,type BoardMinionInstance} from "../lib/game/engine.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {S15_V240_ROSTER_VERSION as N,S15_V240_RETIRED_TRINKET_CARD_ID} from "../lib/game/s15-rotation-v240.ts";
import {S15_V239_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v239.ts";
import {FROSTLAMP_SEASON_ID as F,FROSTLAMP_V1_SEASON_ID as F1} from "../lib/game/frostlamp-season.ts";
import {minionDefinitionsForSeason} from "../lib/game/content.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {createTrinketAliasDefinitionId,getTrinketAliasKind} from "../lib/game/lobby-systems.ts";
import {L,G,CUBE,ORB,UNKNOWN,clean,restore,fixture,syntheticOffer,resolve,candidateWithRng} from "../scripts/lesser-coil-retirement-fixtures.ts";
const alias=createTrinketAliasDefinitionId("mysteryCubeReplacement",L);
function pending(s:GameState){const p=s.pendingInteraction;assert.ok(p?.kind==="trinketChoice");return p;}
function attachment(s:GameState,id:string|null,bonus:boolean){
 let n=restore(s);const target=n.players[0].board[0].instanceId;
 const sources=n.players[0].hand.filter((c):c is BoardMinionInstance=>c.kind==="minion"&&c.definitionId==="BG26_146");assert.equal(sources.length,2);
 for(const [i,c] of sources.entries()){const before=n.players[0].board[0];
  const fail=gameReducer(n,{type:"MAGNETIZE_MINION",cardInstanceId:c.instanceId,targetInstanceId:"missing"});assert.deepEqual(fail,n);
  const next=gameReducer(n,{type:"MAGNETIZE_MINION",cardInstanceId:c.instanceId,targetInstanceId:target}),after=next.players[0].board[0];assert.equal(after.attack-before.attack,c.attack+(bonus?i+1:0));assert.equal(after.health-before.health,c.health+(bonus?i+1:0));if(id)assert.equal(next.players[0].trinketCounters[id],i+1);assert.ok(!next.players[0].hand.some(x=>x.instanceId===c.instanceId));n=restore(next);
 }
 return n;
}
test("v240 removes only the canonical Lesser from eligibility, all definitions/Greater and minion/spell pools exact",()=>{
 for(const d of ACTIVE_TRINKET_DEFINITIONS){assert.deepEqual(getTrinketDefinition(d.id,N),getTrinketDefinition(d.id,O));assert.equal(isV170TrinketAvailable(N,d.cardId),d.cardId!==S15_V240_RETIRED_TRINKET_CARD_ID&&isV170TrinketAvailable(O,d.cardId));}
 assert.equal(getTrinketDefinition(L,O).cost,1);assert.equal(getTrinketDefinition(L,N).cost,1);assert.equal(getTrinketDefinition(G,N).cost,3);assert.match(getTrinketDefinition(G,N).description,/\+2\/\+2/);assert.equal(getTrinketDefinition(alias,N).cardId,S15_V240_RETIRED_TRINKET_CARD_ID);assert.equal(getTrinketAliasKind(alias),"mysteryCubeReplacement");
 for(const season of [undefined,F1,F]){const a=createGame(1,undefined,season,O),b=createGame(1,undefined,season,N);assert.deepEqual(a.pool,b.pool);assert.deepEqual(a.spellPool,b.spellPool);assert.deepEqual(minionDefinitionsForSeason(season,O),minionDefinitionsForSeason(season,N));restore(a);restore(b);}
});
test("real round6 and Orb round9 native offers exclude only new retired print; old actual payment and two attachments preserve progress",()=>{
 for(const mode of ["ordinary","orb"] as const){
 const old=restore(candidateWithRng(O,mode,1)),now=restore(candidateWithRng(N,mode,1));
 assert.equal(pending(old).optionIds.includes(L),true);assert.equal(pending(now).optionIds.includes(L),false);assert.equal(pending(old).optionIds.length,4);assert.equal(pending(now).optionIds.length,4);
 if(mode==="orb"){assert.equal(pending(old).additionalTrinketSourceId,ORB);assert.equal(pending(now).additionalTrinketSourceId,ORB);}
 const locked=resolve(now,L);assert.deepEqual(locked,now);
 const paid=restore(resolve(old,L)),gold=old.players[0].gold;
 assert.equal(paid.players[0].gold,gold-1);assert.equal(paid.players[0].goldSpentThisTurn,old.players[0].goldSpentThisTurn+1);
 if(mode==="orb")assert.equal(paid.players[0].trinketCounters[ORB],2);
 assert.ok(paid.players[0].trinketIds.includes(L));attachment(paid,L,true);
 const other=pending(now).optionIds[0],alternative=restore(resolve(now,other));assert.ok(alternative.players[0].trinketIds.includes(other));assert.equal(alternative.players[0].gold,now.players[0].gold-1);attachment(alternative,null,false);
 }
});
test("actual Mystery Cube replacement old alias is free and retains real growth, new alternative still works",()=>{
 const old=restore(candidateWithRng(O,"cube",2)),now=restore(candidateWithRng(N,"cube",2));
 assert.equal(pending(old).replaceTrinketId,CUBE);assert.equal(pending(now).replaceTrinketId,CUBE);assert.deepEqual(pending(old).optionIds,[L,"lesser-trinket-bg32-magicitem-170"]);
 assert.ok(!pending(now).optionIds.includes(L));assert.equal(pending(now).optionIds.length,2);
 assert.deepEqual(resolve(now,L),now);
 const picked=restore(resolve(old,L));assert.equal(picked.players[0].gold,old.players[0].gold);assert.equal(picked.players[0].goldSpentThisTurn,old.players[0].goldSpentThisTurn);assert.deepEqual(picked.players[0].trinketIds,[alias]);attachment(picked,alias,true);
 const id=pending(now).optionIds[1],alternative=restore(resolve(now,id));assert.equal(alternative.players[0].gold,now.players[0].gold);assert.equal(alternative.players[0].goldSpentThisTurn,now.players[0].goldSpentThisTurn);assert.deepEqual(alternative.players[0].trinketIds,[createTrinketAliasDefinitionId("mysteryCubeReplacement",id)]);
});
test("actual Unknown Orb free draw old Coil, new valid different native grant, zero old added cost",()=>{
 const old=restore(candidateWithRng(O,"unknown",2)),now=restore(candidateWithRng(N,"unknown",2));assert.equal(getTrinketDefinition(UNKNOWN,O).cost,0);assert.deepEqual(old.players[0].trinketIds,[UNKNOWN,L]);assert.equal(old.players[0].gold,20);assert.equal(old.players[0].goldSpentThisTurn,0);attachment(old,L,true);
 assert.deepEqual(now.players[0].trinketIds,[UNKNOWN,"lesser-trinket-bg32-magicitem-817"]);assert.equal(now.players[0].gold,20);assert.equal(now.players[0].goldSpentThisTurn,0);
});
test("new forged raw or canonical alias ownership and pending rejected, direct/Orb/Cube resolution no mutation; genuine Greater paid3 remains",()=>{
 for(const id of [L,alias]){const old=fixture(O);old.players[0].trinketIds=[id];old.players[0].trinketCounters={[id]:0};restore(old);
 const forged=fixture(N);forged.players[0].trinketIds=[id];forged.players[0].trinketCounters={[id]:0};assert.equal(normalizePersistedGameState(clean(forged)),null);
 const pendingOld=syntheticOffer(fixture(O),id),pendingNew=syntheticOffer(fixture(N),id);restore(pendingOld);assert.equal(normalizePersistedGameState(clean(pendingNew)),null);assert.deepEqual(resolve(pendingNew,id),pendingNew);}
 for(const source of [ORB,CUBE]){const s=fixture(N);s.players[0].trinketIds=[source];s.players[0].trinketCounters={[source]:source===ORB?1:0};const q=syntheticOffer(s,L,source===ORB?{additionalTrinketSourceId:source}:{replaceTrinketId:source});assert.equal(normalizePersistedGameState(clean(q)),null);assert.deepEqual(resolve(q,L),q);}
 const greater=restore(resolve(syntheticOffer(fixture(N,9),G),G));assert.equal(greater.players[0].gold,17);assert.ok(greater.players[0].trinketIds.includes(G));
});
