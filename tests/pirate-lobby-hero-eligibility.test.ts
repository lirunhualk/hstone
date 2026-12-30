import {S15_V193_ROSTER_VERSION as V193} from "../lib/game/s15-rotation-v193.ts";
import {S15_V194_ROSTER_VERSION as V194,S15_V194_HERO_ARMOR,SAURFANG_POWER,RAKANISHU_POWER} from "../lib/game/s15-rotation-v194.ts";
import {S15_V187_ROSTER_VERSION} from "../lib/game/s15-rotation-v187.ts";
import {S15_V188_ROSTER_VERSION,S15_V188_HERO_ARMOR} from "../lib/game/s15-rotation-v188.ts";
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

const oldArmor:Readonly<Record<string,number>>={"hero-bg20-100":18,"hero-tb-02":18,"hero-tb-59":12,"hero-greybough":16};
test("v188 fixes precisely four official solo armor values while preserving every eligible Hero identity, power and old value",()=>{
 const tribes:Tribe[]=["beast","demon","dragon","elemental","mech","murloc","naga","pirate","quilboar","undead"];
 const found=new Set<string>();
 for(let mask=0;mask<1<<tribes.length;mask++){
   const active=tribes.filter((_,i)=>Boolean(mask&(1<<i)));if(active.length!==5)continue;
   const old=heroesAvailableForTribes(active,S15_V187_ROSTER_VERSION),now=heroesAvailableForTribes(active,S15_V188_ROSTER_VERSION);
   assert.deepEqual(now.map(h=>h.id),old.map(h=>h.id));
   for(const [i,h] of now.entries()){
     const target=S15_V188_HERO_ARMOR[h.id as keyof typeof S15_V188_HERO_ARMOR];
     if(target!==undefined){found.add(h.id);assert.equal(old[i].armor,oldArmor[h.id]);assert.equal(h.armor,target);}
     assert.deepEqual(h,{...old[i],armor:target??old[i].armor});
   }
 }
 assert.deepEqual([...found].sort(),Object.keys(S15_V188_HERO_ARMOR).sort());
 for(const [id,armor] of Object.entries(oldArmor))assert.equal(getHeroDefinition(id,S15_V187_ROSTER_VERSION).armor,armor);
});
test("v188 true all-season lobby deals preserve exact identity and RNG; four corrected armor values apply to all seven real AI slots only on new versions",()=>{
 const seen=new Set<string>(),seats=new Set<number>();
 for(const season of [undefined,FROSTLAMP_SEASON_ID,FROSTLAMP_V1_SEASON_ID]){
  for(let n=0;n<32;n++){
    const seed=0x219200+iHash(n),old=createLobbyGame(seed,undefined,season,S15_V187_ROSTER_VERSION),now=createLobbyGame(seed,undefined,season,S15_V188_ROSTER_VERSION);
    assert.deepEqual(dealt(now),dealt(old));assert.deepEqual(now.activeTribes,old.activeTribes);
    const expected=structuredClone(old);expected.contentVersion=S15_V188_ROSTER_VERSION;
    for(const [i,p] of expected.players.entries()){
      const target=S15_V188_HERO_ARMOR[p.heroId as keyof typeof S15_V188_HERO_ARMOR];
      if(target!==undefined){assert.ok(p.heroId);seen.add(p.heroId);seats.add(i);p.armor+=target-oldArmor[p.heroId];}
    }
    assert.deepEqual(now,expected);assert.ok(save(old));assert.ok(save(now));
  }
 }
 assert.deepEqual([...seen].sort(),Object.keys(S15_V188_HERO_ARMOR).sort());assert.deepEqual([...seats].sort(),[1,2,3,4,5,6,7]);
});
test("v188 real offered human selection awards the new exact armor, preserves existing event armor and old save selection without migration",()=>{
 for(const id of Object.keys(S15_V188_HERO_ARMOR)){
   let old:GameState|undefined;
   for(let n=0;n<180;n++){
     const s=createLobbyGame(0x219500+iHash(n),undefined,FROSTLAMP_SEASON_ID,S15_V187_ROSTER_VERSION);
     if(s.pendingInteraction?.kind==="heroChoice"&&s.pendingInteraction.optionIds.includes(id)){old=s;break;}
   }
   assert.ok(old);
   const now=createLobbyGame(old.seed,undefined,FROSTLAMP_SEASON_ID,S15_V188_ROSTER_VERSION);
   assert.deepEqual(dealt(now),dealt(old));assert.ok(save(old));assert.ok(save(now));
   // Explicit pre-existing armor (e.g. system award) is additive at the native assignment.
   old.players[0].armor+=3;now.players[0].armor+=3;
   const legacy=resolve(save(old)!,id),current=resolve(save(now)!,id);
   assert.equal(legacy.players[0].heroId,id);assert.equal(current.players[0].heroId,id);
   assert.equal(legacy.players[0].heroPowerId,current.players[0].heroPowerId);
   assert.equal(current.players[0].armor-legacy.players[0].armor,S15_V188_HERO_ARMOR[id as keyof typeof S15_V188_HERO_ARMOR]-oldArmor[id]);
   assert.equal(save(legacy)?.contentVersion,S15_V187_ROSTER_VERSION);assert.equal(save(current)?.contentVersion,S15_V188_ROSTER_VERSION);
   const damaged=structuredClone(legacy);damaged.players[0].armor=Math.max(0,damaged.players[0].armor-5);
   assert.equal(save(damaged)?.players[0].armor,damaged.players[0].armor,"restored reduced old armor must not reset");
 }
});

const oldArmor194:Readonly<Record<string,number>>={"hero-bg20-102":18,"hero-capn-hoggarr":12,"hero-bg33-001":17,"hero-bg34-001":12,"hero-sindragosa":7,"hero-kaelthas-sunstrider":16,"hero-rakanishu":15};
test("v194 fixes precisely seven official solo armor values while preserving every eligible Hero identity, power and old value",()=>{
 const tribes:Tribe[]=["beast","demon","dragon","elemental","mech","murloc","naga","pirate","quilboar","undead"];
 const found=new Set<string>();
 for(let mask=0;mask<1<<tribes.length;mask++){
   const active=tribes.filter((_,i)=>Boolean(mask&(1<<i)));if(active.length!==5)continue;
   const old=heroesAvailableForTribes(active,V193),now=heroesAvailableForTribes(active,V194);
   assert.deepEqual(now.map(h=>h.id),old.map(h=>h.id));
   for(const [i,h] of now.entries()){
     const target=S15_V194_HERO_ARMOR[h.id as keyof typeof S15_V194_HERO_ARMOR];
     if(target!==undefined){found.add(h.id);assert.equal(old[i].armor,oldArmor194[h.id]);assert.equal(h.armor,target);}
     assert.deepEqual(h,{...old[i],armor:target??old[i].armor});
   }
 }
 assert.deepEqual([...found].sort(),Object.keys(S15_V194_HERO_ARMOR).sort());
 for(const [id,armor] of Object.entries(oldArmor194))assert.equal(getHeroDefinition(id,V193).armor,armor);
});
test("v194 true all-season lobby deals preserve exact identity and RNG; seven corrected armor values apply to all seven real AI slots only on new versions",()=>{
 const seen=new Set<string>(),seats=new Set<number>();
 for(const season of [undefined,FROSTLAMP_SEASON_ID,FROSTLAMP_V1_SEASON_ID]){
  for(let n=0;n<64;n++){
    const seed=0x225200+iHash(n),old=createLobbyGame(seed,undefined,season,V193),now=createLobbyGame(seed,undefined,season,V194);
    assert.deepEqual(dealt(now),dealt(old));assert.deepEqual(now.activeTribes,old.activeTribes);
    const expected=structuredClone(old);expected.contentVersion=V194;
    for(const [i,p] of expected.players.entries()){
      const target=S15_V194_HERO_ARMOR[p.heroId as keyof typeof S15_V194_HERO_ARMOR];
      if(target!==undefined){assert.ok(p.heroId);seen.add(p.heroId);seats.add(i);p.armor+=target-oldArmor194[p.heroId];}
      if(p.heroPowerId===SAURFANG_POWER)p.heroPowerCounters.saurfangBuys=3;
      if(p.heroPowerId===RAKANISHU_POWER)p.heroPowerCounters.rakanishuTurns=3;
    }
    assert.deepEqual(now,expected);assert.ok(save(old));assert.ok(save(now));
  }
 }
 assert.deepEqual([...seen].sort(),Object.keys(S15_V194_HERO_ARMOR).sort());assert.deepEqual([...seats].sort(),[1,2,3,4,5,6,7]);
});
test("v194 real offered human selection awards the new exact armor, preserves existing event armor and old save selection without migration",()=>{
 for(const id of Object.keys(S15_V194_HERO_ARMOR)){
   let old:GameState|undefined;
   for(let n=0;n<360;n++){
     const s=createLobbyGame(0x225500+iHash(n),undefined,FROSTLAMP_SEASON_ID,V193);
     if(s.pendingInteraction?.kind==="heroChoice"&&s.pendingInteraction.optionIds.includes(id)){old=s;break;}
   }
   assert.ok(old);
   const now=createLobbyGame(old.seed,undefined,FROSTLAMP_SEASON_ID,V194);
   assert.deepEqual(dealt(now),dealt(old));assert.ok(save(old));assert.ok(save(now));
   // Explicit pre-existing armor (e.g. system award) is additive at the native assignment.
   old.players[0].armor+=3;now.players[0].armor+=3;
   const legacy=resolve(save(old)!,id),current=resolve(save(now)!,id);
   assert.equal(legacy.players[0].heroId,id);assert.equal(current.players[0].heroId,id);
   assert.equal(legacy.players[0].heroPowerId,current.players[0].heroPowerId);
   assert.equal(current.players[0].armor-legacy.players[0].armor,S15_V194_HERO_ARMOR[id as keyof typeof S15_V194_HERO_ARMOR]-oldArmor194[id]);
   assert.equal(save(legacy)?.contentVersion,V193);assert.equal(save(current)?.contentVersion,V194);
   const damaged=structuredClone(legacy);damaged.players[0].armor=Math.max(0,damaged.players[0].armor-5);
   assert.equal(save(damaged)?.players[0].armor,damaged.players[0].armor,"restored reduced old armor must not reset");
 }
});
