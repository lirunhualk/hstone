import assert from "node:assert/strict";
import test from "node:test";
import {ACTIVE_TRINKET_DEFINITIONS,createGame,gameReducer,getTrinketDefinition,type GameState,type BoardMinionInstance} from "../lib/game/engine.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {S15_V243_ROSTER_VERSION as N,S15_V243_RETIRED_TRINKET_CARD_ID as CARD} from "../lib/game/s15-rotation-v243.ts";
import {S15_V242_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v242.ts";
import {FROSTLAMP_SEASON_ID as F,FROSTLAMP_V1_SEASON_ID as F1} from "../lib/game/frostlamp-season.ts";
import {minionDefinitionsForSeason} from "../lib/game/content.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {createTrinketAliasDefinitionId} from "../lib/game/lobby-systems.ts";
import {buy,CUBE,ORB,UNKNOWN,clean,restore,fixture,syntheticOffer,resolve,candidateWithRng} from "../scripts/lesser-coil-retirement-fixtures.ts";
const L="lesser-trinket-bg32-magicitem-170",ALT="lesser-trinket-bg30-magicitem-303",alias=createTrinketAliasDefinitionId("mysteryCubeReplacement",L);
function pending(s:GameState){const p=s.pendingInteraction;assert.ok(p?.kind==="trinketChoice");return p;}
function attachment(s:GameState,wrench:boolean){let n=restore(s);const target=n.players[0].board[0].instanceId;
 const sources=n.players[0].hand.filter((c):c is BoardMinionInstance=>c.kind==="minion"&&c.definitionId==="BG26_146");assert.equal(sources.length,2);
 for(const c of sources){const p=n.players[0],before=p.board[0],stock={...n.spellPool},hand=p.hand.length,spells=p.hand.filter(x=>x.kind==="tavernSpell").length;
 assert.deepEqual(gameReducer(n,{type:"MAGNETIZE_MINION",cardInstanceId:c.instanceId,targetInstanceId:"missing"}),n);
 const next=gameReducer(n,{type:"MAGNETIZE_MINION",cardInstanceId:c.instanceId,targetInstanceId:target}),after=next.players[0].board[0];
 assert.equal(after.attack-before.attack,c.attack);assert.equal(after.health-before.health,c.health);
 assert.equal(next.players[0].hand.length,hand-1+Number(wrench));assert.equal(next.players[0].hand.filter(x=>x.kind==="tavernSpell").length,spells+Number(wrench));assert.deepEqual(next.spellPool,stock);assert.ok(!next.players[0].hand.some(x=>x.instanceId===c.instanceId));n=restore(next);}
 return n;}
test("v243 retires exactly Lesser Wrench availability while preserving every existing print and old minion/spell inventory",()=>{
 for(const d of ACTIVE_TRINKET_DEFINITIONS){assert.deepEqual(getTrinketDefinition(d.id,N),getTrinketDefinition(d.id,O));assert.equal(isV170TrinketAvailable(N,d.cardId),d.cardId!==CARD&&isV170TrinketAvailable(O,d.cardId));}
 const old=getTrinketDefinition(L,O);assert.equal(old.cost,2);assert.match(old.description,/随机获取一张酒馆法术牌/);assert.equal(getTrinketDefinition(alias,N).cardId,CARD);
 for(const season of [undefined,F1,F]){const a=createGame(1,undefined,season,O),b=createGame(1,undefined,season,N);assert.deepEqual(a.pool,b.pool);assert.deepEqual(a.spellPool,b.spellPool);assert.deepEqual(minionDefinitionsForSeason(season,O),minionDefinitionsForSeason(season,N));restore(a);restore(b);}
});
test("actual ordinary and Orb choice retire only new Wrench; old pays 2 and two real Magnetic plays generate two random Tavern spells",()=>{
 for(const mode of ["ordinary","orb"] as const){const old=restore(candidateWithRng(O,mode,2)),now=restore(candidateWithRng(N,mode,2));
 assert.ok(pending(old).optionIds.includes(L));assert.ok(!pending(now).optionIds.includes(L));assert.equal(pending(old).optionIds.length,4);assert.equal(pending(now).optionIds.length,4);
 if(mode==="orb"){assert.equal(pending(old).additionalTrinketSourceId,ORB);assert.equal(pending(now).additionalTrinketSourceId,ORB);}
 assert.deepEqual(resolve(now,L),now);const paid=restore(resolve(old,L));assert.equal(paid.players[0].gold,old.players[0].gold-2);assert.equal(paid.players[0].goldSpentThisTurn,old.players[0].goldSpentThisTurn+2);assert.ok(paid.players[0].trinketIds.includes(L));attachment(paid,true);
 assert.ok(pending(now).optionIds.includes(ALT));const alternative=restore(resolve(now,ALT));assert.ok(alternative.players[0].trinketIds.includes(ALT));assert.equal(alternative.players[0].gold,now.players[0].gold);attachment(alternative,false);}
});
test("actual Mystery Cube old Wrench alias and Unknown Orb free gift generate actual historical random spell; new excludes exact ID",()=>{
 const old=restore(candidateWithRng(O,"cube",2)),now=restore(candidateWithRng(N,"cube",2));assert.equal(pending(old).replaceTrinketId,CUBE);assert.equal(pending(now).replaceTrinketId,CUBE);assert.ok(pending(old).optionIds.includes(L));assert.ok(!pending(now).optionIds.includes(L));assert.equal(pending(now).optionIds.length,2);
 assert.deepEqual(resolve(now,L),now);const picked=restore(resolve(old,L));assert.equal(picked.players[0].gold,old.players[0].gold);assert.equal(picked.players[0].goldSpentThisTurn,old.players[0].goldSpentThisTurn);assert.deepEqual(picked.players[0].trinketIds,[alias]);attachment(picked,true);
 const other=pending(now).optionIds[1],alternative=restore(resolve(now,other));assert.equal(alternative.players[0].gold,now.players[0].gold);assert.ok(alternative.players[0].trinketIds.includes(createTrinketAliasDefinitionId("mysteryCubeReplacement",other)));
 const x=restore(candidateWithRng(O,"unknown",8)),y=restore(candidateWithRng(N,"unknown",8));assert.deepEqual(x.players[0].trinketIds,[UNKNOWN,L]);assert.deepEqual(y.players[0].trinketIds,[UNKNOWN,"lesser-trinket-bg32-magicitem-361"]);assert.equal(x.players[0].gold,20);assert.equal(x.players[0].goldSpentThisTurn,0);attachment(x,true);
});
test("old actual full hand Magnetic consumes one then adds one, no overflow or pool change",()=>{
 let s=restore(resolve(syntheticOffer(fixture(O),L),L));
 for(const id of ["BG31_330","BG31_330","BGS_119","BGS_119","BG23_009","BG23_009","BG31_816","BG31_816"]){s.players[0].gold=100;s=buy(s,id,false);}
 assert.equal(s.players[0].hand.length,10);s=attachment(s,true);assert.equal(s.players[0].hand.length,10);
});
test("new forged Wrench raw/direct/alias/pending ownership and resolutions rejected, old exact accepted",()=>{
 for(const id of [L,alias]){const old=fixture(O);old.players[0].trinketIds=[id];old.players[0].trinketCounters={[id]:0};restore(old);
 const forged=fixture(N);forged.players[0].trinketIds=[id];forged.players[0].trinketCounters={[id]:0};assert.equal(normalizePersistedGameState(clean(forged)),null);
 const oldQ=syntheticOffer(fixture(O),id),newQ=syntheticOffer(fixture(N),id);restore(oldQ);assert.equal(normalizePersistedGameState(clean(newQ)),null);assert.deepEqual(resolve(newQ,id),newQ);}
 for(const source of [ORB,CUBE]){const n=fixture(N);n.players[0].trinketIds=[source];n.players[0].trinketCounters={[source]:source===ORB?1:0};const q=syntheticOffer(n,L,source===ORB?{additionalTrinketSourceId:source}:{replaceTrinketId:source});assert.equal(normalizePersistedGameState(clean(q)),null);assert.deepEqual(resolve(q,L),q);}
});
