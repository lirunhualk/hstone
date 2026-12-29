import assert from "node:assert/strict";
import test from "node:test";
import {createLobbyGame,createHeadlessLobbyGame,gameReducer,getHeroDefinition,heroesAvailableForTribes,type GameState} from "../lib/game/engine.ts";
import {heroIsAvailableForTribes,identityEligibleHeroPowers} from "../lib/game/hero-powers.ts";
import {FROSTLAMP_SEASON_ID,FROSTLAMP_V1_SEASON_ID} from "../lib/game/frostlamp-season.ts";
import {S15_V181_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v181.ts";
import {S15_V182_ROSTER_VERSION as NEW,isV182HeroLobbyAvailable} from "../lib/game/s15-rotation-v182.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import type {Tribe} from "../lib/game/types.ts";

const banned = ["hero-sindragosa","hero-millhouse-manastorm"];
function dealt(s:GameState){
  assert.equal(s.pendingInteraction?.kind,"heroChoice");
  assert.ok(s.pendingInteraction?.kind==="heroChoice");
  return [...s.pendingInteraction.optionIds,...s.players.filter(p=>!p.isHuman).map(p=>p.heroId)];
}
function lobby(seed:number,version:typeof OLD|typeof NEW,season:GameState["season"]=FROSTLAMP_SEASON_ID){
  return createLobbyGame(seed,undefined,season,version);
}
function save(s:GameState){return normalizePersistedGameState(JSON.parse(JSON.stringify(s))) as GameState|null;}
function resolve(s:GameState,id:string){
  assert.ok(s.pendingInteraction?.kind==="heroChoice");
  return gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:id});
}
test("v182 official pirate lobby exclusivity changes only the two Hero identities, not unrelated powers or minion rules",()=>{
 const tribes:Tribe[]=["beast","demon","dragon","elemental","mech","murloc","naga","pirate","quilboar","undead"];
 const combinations:Tribe[][]=[];
 for(let mask=0;mask<1<<tribes.length;mask++){
  const active=tribes.filter((_,i)=>Boolean(mask&(1<<i)));
  if(active.length===5)combinations.push(active);
 }
 assert.equal(combinations.length,252);
 for(const active of combinations){
  const old=heroesAvailableForTribes(active,OLD).map(h=>h.id);
  const current=heroesAvailableForTribes(active,NEW).map(h=>h.id);
  assert.deepEqual(current,active.includes("pirate")?old.filter(id=>!banned.includes(id)):old);
  assert.ok(old.length>=11&&current.length>=11);
  for(const id of banned){
   assert.ok(old.includes(id));
   assert.equal(heroIsAvailableForTribes(getHeroDefinition(id),active,NEW),!active.includes("pirate"));
   assert.equal(isV182HeroLobbyAvailable(OLD,id,active),true);
  }
 }
 const powers=identityEligibleHeroPowers(null,["pirate","beast","mech","dragon","demon"]).map(p=>p.id);
 for(const id of banned){
  const h=getHeroDefinition(id);
  // Eligibility of a mutable Hero Power remains separate from the new Hero lobby filter.
  assert.equal(powers.includes(h.heroPowerId),identityEligibleHeroPowers(null,["beast","demon","dragon","elemental","mech"]).some(p=>p.id===h.heroPowerId));
 }
});
test("v182 real all-season lobbies deal four unique human and seven AI Heroes legally, preserve non-Pirate lobby RNG",()=>{
 for(const season of [undefined,FROSTLAMP_SEASON_ID,FROSTLAMP_V1_SEASON_ID]){
  let pirate=0,other=0;
  for(let n=0;n<24;n++){
   const seed=0x182000+iHash(n),old=createLobbyGame(seed,undefined,season,OLD),current=createLobbyGame(seed,undefined,season,NEW);
   assert.deepEqual(current.activeTribes,old.activeTribes);
   const ids=dealt(current);assert.equal(ids.length,11);assert.equal(new Set(ids).size,11);
   assert.ok(ids.every(id=>id!==null&&heroIsAvailableForTribes(getHeroDefinition(id),current.activeTribes,NEW)));
   if(current.activeTribes.includes("pirate")){pirate++;assert.ok(!ids.some(id=>id!==null&&banned.includes(id)));}
   else {other++;assert.deepEqual({...current,contentVersion:OLD},old);}
   assert.ok(save(current));
  }
  assert.ok(pirate>0&&other>0);
 }
});
function iHash(n:number){return Math.imul(n,0x9e3779b1)>>>0;}
test("legacy actual prohibited-Hero offer survives save and selection; v182 forged choice is rejected",()=>{
 const old=Array.from({length:240},(_,n)=>lobby(0x182200+iHash(n),OLD)).find(s=>s.activeTribes.includes("pirate")&&s.pendingInteraction?.kind==="heroChoice"&&s.pendingInteraction.optionIds.some(id=>banned.includes(id)));
 assert.ok(old);assert.ok(old.pendingInteraction?.kind==="heroChoice");
 const id=old.pendingInteraction.optionIds.find(o=>banned.includes(o));assert.ok(id);
 const restored=save(old);assert.ok(restored);const chosen=resolve(restored,id);
 assert.equal(chosen.players[0].heroId,id);assert.ok(save(chosen));
 const current=lobby(old.seed,NEW);assert.ok(current.pendingInteraction?.kind==="heroChoice");
 assert.ok(!current.pendingInteraction.optionIds.includes(id));
 assert.equal(resolve(current,id),current);
 const forged=structuredClone(current);assert.ok(forged.pendingInteraction?.kind==="heroChoice");
 forged.pendingInteraction.optionIds[0]=id;assert.equal(resolve(forged,id),forged);assert.equal(save(forged),null);
});
test("v182 headless anchor and all seven AI use the same legal native Hero deal",()=>{
 for(let n=0;n<32;n++){
  const seed=0x182300+iHash(n),s=lobby(seed,NEW),headless=createHeadlessLobbyGame(seed,undefined,FROSTLAMP_SEASON_ID,NEW);
  assert.ok(s.pendingInteraction?.kind==="heroChoice");
  assert.equal(headless.players[0].heroId,s.pendingInteraction.optionIds[0]);
  assert.deepEqual(headless.players.slice(1).map(p=>p.heroId),s.players.slice(1).map(p=>p.heroId));
  if(s.activeTribes.includes("pirate"))assert.ok(headless.players.every(p=>p.heroId!==null&&!banned.includes(p.heroId)));
 }
});
