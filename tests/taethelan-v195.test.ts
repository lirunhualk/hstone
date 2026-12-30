import assert from "node:assert/strict";
import test from "node:test";
import {createLobbyGame,createHeadlessLobbyGame,gameReducer,advanceHeadlessGame,advanceHeadlessGameWithTaeThelanDiagnostics,getTavernSpellPurchaseQuote,type GameState,type PlayerState,type TaeThelanReceipt,type TavernSpellInstance} from "../lib/game/engine.ts";
import {getHeroDefinition,getHeroPowerDefinition,getHeroPowerProgressText,heroPowerCanBeManuallyActivated,heroesAvailableForTribes,identityEligibleHeroPowers} from "../lib/game/hero-powers.ts";
import {getTavernSpellDefinition} from "../lib/game/tavern-spells.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V194_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v194.ts";
import {S15_V195_ROSTER_VERSION as NEW,TAE_THELAN_POWER as POWER} from "../lib/game/s15-rotation-v195.ts";
const HERO="hero-taethelan-bloodwatcher",COIN="tavern-spell-tavern-coin",HEALTH="tavern-spell-hasty-excavation";
const restored=(s:GameState)=>normalizePersistedGameState(structuredClone(s)) as GameState|null;
function human(version:typeof OLD|typeof NEW){
 for(let n=0;n<900;n++){
   const seed=(0x226000+Math.imul(n,0x9e3779b1))>>>0,s=createLobbyGame(seed,undefined,F,version);
   if(s.systemEventId!=="system-event-full-house"||s.pendingInteraction?.kind!=="heroChoice"||!s.pendingInteraction.optionIds.includes(HERO))continue;
   const next=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:HERO});assert.equal(next.players[0].heroId,HERO);assert.ok(restored(next));return next;
 }
 throw Error("No real controlled hero offer");
}
let nextCard=0;
function replaceOffer(s:GameState,p:PlayerState,id:string):TavernSpellInstance{
 for(const old of [p.spellShop,...p.additionalSpellShop])if(old)s.spellPool[old.definitionId]=(s.spellPool[old.definitionId]??0)+1;
 p.additionalSpellShop=[];assert.ok(s.spellPool[id]>0);s.spellPool[id]--;
 const d=getTavernSpellDefinition(id),card:TavernSpellInstance={kind:"tavernSpell",instanceId:"r226-controlled-"+(++nextCard),definitionId:id,cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target};
 p.spellShop=card;return card;
}
function buy(s:GameState,card:TavernSpellInstance){return gameReducer(s,{type:"BUY_TAVERN_SPELL",spellInstanceId:card.instanceId});}
function progress(s:GameState){return s.players[0].heroPowerCounters.taethelanSpells;}
function replacePower(s:GameState,power:string){
 s.pendingInteraction={kind:"heroPowerChoice",interactionId:"r226-switch-"+power,playerId:s.players[0].id,sourceInstanceId:"r226-switch",definitionId:"tavern-spell-unmasked-identity",optionIds:[power]};
 return gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:"r226-switch-"+power,optionInstanceId:power});
}
test("v195 official third spell rule, same eligibility and solo armor, actual initial assignment/versioned display",()=>{
 const tribes=["beast","dragon","elemental","mech","pirate"] as const;
 assert.deepEqual(heroesAvailableForTribes(tribes,NEW),heroesAvailableForTribes(tribes,OLD));
 assert.ok(identityEligibleHeroPowers(null,tribes).some(x=>x.id===POWER));assert.equal(heroPowerCanBeManuallyActivated(POWER,NEW),false);
 assert.equal(getHeroDefinition(HERO,NEW).armor,18);
 assert.match(getHeroPowerDefinition(POWER,NEW).description,/三张/);assert.match(getHeroPowerDefinition(POWER,OLD).description,/四张/);
 const n=human(NEW),o=human(OLD);assert.equal(n.seed,o.seed);assert.deepEqual(n.players[0].heroPowerCounters,{taethelanSpells:0,taethelanInterval:3});assert.deepEqual(o.players[0].heroPowerCounters,{taethelanSpells:0});
 assert.equal(getHeroPowerProgressText(POWER,n.players[0].heroPowerCounters,n.round,NEW),"本周期已购买0/3张酒馆法术");
});
test("v195 two actual cycles with native gold purchase quote, failed/hand-full/zero-gold, old fourth exactly preserved",()=>{
 for(const [v,i] of [[OLD,4],[NEW,3]] as const){
  let s=human(v);s.players[0].gold=10;const quotes:number[]=[];
  for(let n=1;n<=i*2;n++){
   const p=s.players[0],offer=replaceOffer(s,p,COIN),q=getTavernSpellPurchaseQuote(s,p.id,offer.instanceId)!;
   assert.equal(q.currency,"gold");assert.equal(q.cost,n%i===0?0:1);
   const zero=structuredClone(s);zero.players[0].gold=0;
   const full=structuredClone(s);full.players[0].hand=Array.from({length:10},(_,k)=>({...offer,instanceId:"r226-full-"+k}));
   assert.equal(buy(full,offer),full);assert.equal(progress(full),progress(s));
   if(q.cost>0){assert.equal(getTavernSpellPurchaseQuote(zero,p.id,offer.instanceId)?.affordable,false);assert.equal(buy(zero,offer),zero);}
   else{const result=buy(zero,offer);assert.notEqual(result,zero);assert.equal(result.players[0].gold,0);assert.equal(progress(result),0);}
   const gold=p.gold;s=buy(s,offer);assert.notEqual(s.players[0],p);assert.ok(s.players[0].hand.some(c=>c.instanceId===offer.instanceId));
   assert.equal(s.players[0].gold,gold-q.cost);assert.equal(progress(s),n%i);quotes.push(q.cost);
   if(n%i===i-1)assert.equal(getHeroPowerProgressText(POWER,s.players[0].heroPowerCounters,s.round,v),"下一张酒馆法术免费");
  }
  assert.deepEqual(quotes,Array.from({length:i*2},(_,n)=>(n+1)%i===0?0:1));assert.equal(progress(s),0);
 }
});
test("v195 genuine purchase then cast and next-turn progress retained; restored current counters reject corruption, legacy remains fourth",()=>{
 for(const [v,i] of [[OLD,4],[NEW,3]] as const){
  let s=human(v),offer=replaceOffer(s,s.players[0],COIN);s=buy(s,offer);assert.equal(progress(s),1);assert.ok(restored(s));
  s=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:offer.instanceId});assert.equal(progress(s),1);
  s=gameReducer(gameReducer(s,{type:"END_TURN"}),{type:"CONTINUE"});assert.equal(s.round,2);assert.equal(progress(s),1);
  s=restored(s)!;assert.ok(s);assert.equal(progress(s),1);
  for(let n=2;n<=i;n++){offer=replaceOffer(s,s.players[0],COIN);assert.equal(getTavernSpellPurchaseQuote(s,s.players[0].id,offer.instanceId)?.cost,n===i?0:1);s=buy(s,offer);assert.equal(progress(s),n%i);}
  assert.ok(restored(s));
  if(v===NEW){
   const badCases:Record<string,number>[]=[{taethelanSpells:3,taethelanInterval:3},{taethelanSpells:0,taethelanInterval:4},{taethelanSpells:0}];
   for(const bad of badCases){const c=structuredClone(s);c.players[0].heroPowerCounters=bad;assert.equal(restored(c),null);}
  }
  else{const c=structuredClone(s);c.players[0].heroPowerCounters.taethelanSpells=3;assert.equal(restored(c)?.players[0].heroPowerCounters.taethelanSpells,3);}
 }
});
test("v195 actual other free purchase/discount priority and health-currency settlement preserved; successful purchases only advance",()=>{
 for(const [v,i] of [[OLD,4],[NEW,3]] as const){
  let s=human(v),p=s.players[0];p.heroPowerCounters.taethelanSpells=i-1;p.freeTavernSpellPurchases=1;p.nextTavernSpellDiscount=2;p.gold=0;
  let offer=replaceOffer(s,p,COIN),q=getTavernSpellPurchaseQuote(s,p.id,offer.instanceId)!;
  assert.deepEqual(q,{currency:"gold",cost:0,affordable:true});s=buy(s,offer);p=s.players[0];
  assert.equal(progress(s),0);assert.equal(p.freeTavernSpellPurchases,1);assert.equal(p.nextTavernSpellDiscount,0);assert.equal(p.gold,0);
  offer=replaceOffer(s,p,COIN);assert.equal(getTavernSpellPurchaseQuote(s,p.id,offer.instanceId)?.cost,0);s=buy(s,offer);p=s.players[0];assert.equal(progress(s),1);assert.equal(p.freeTavernSpellPurchases,0);
  p.health=40;p.armor=0;p.nextTavernSpellDiscount=1;offer=replaceOffer(s,p,HEALTH);q=getTavernSpellPurchaseQuote(s,p.id,offer.instanceId)!;assert.equal(q.currency,"health");assert.equal(q.cost,offer.cost);assert.ok(q.cost>0);
  const invalid=structuredClone(s);invalid.players[0].health=1;assert.equal(buy(invalid,offer),invalid);assert.equal(progress(invalid),1);
  s=buy(s,offer);p=s.players[0];assert.equal(p.health,40-q.cost);assert.equal(p.gold,0);assert.equal(p.nextTavernSpellDiscount,1);assert.equal(progress(s),2);
  p.heroPowerCounters.taethelanSpells=i-1;offer=replaceOffer(s,p,HEALTH);q=getTavernSpellPurchaseQuote(s,p.id,offer.instanceId)!;assert.equal(q.currency,"health");assert.equal(q.cost,0);const hp=p.health;
  s=buy(s,offer);assert.equal(s.players[0].health,hp);assert.equal(progress(s),0);assert.equal(s.players[0].nextTavernSpellDiscount,1);
 }
});
test("v195 dynamic health-currency trinkets still settle zero health on free cycle, native progress consumed once",()=>{
 for(const [id,progressBefore] of [["lesser-trinket-bg32-magicitem-822",0],["greater-trinket-bg30-magicitem-701",3]] as const){
  let s=human(NEW),p=s.players[0];p.trinketIds=[id];p.trinketCounters[id]=progressBefore;p.heroPowerCounters.taethelanSpells=2;p.gold=0;p.health=20;p.armor=0;
  let offer=replaceOffer(s,p,COIN);assert.deepEqual(getTavernSpellPurchaseQuote(s,p.id,offer.instanceId),{currency:"health",cost:0,affordable:true});
  s=buy(s,offer);p=s.players[0];assert.equal(p.health,20);assert.equal(p.gold,0);assert.equal(progress(s),0);
  offer=replaceOffer(s,p,COIN);assert.deepEqual(getTavernSpellPurchaseQuote(s,p.id,offer.instanceId),{currency:"gold",cost:1,affordable:false});
 }
});
test("v195 actual power change resets cycle and invariant, new real successful third and old fourth after switch save",()=>{
 for(const [v,i] of [[OLD,4],[NEW,3]] as const){
  let s=human(v);s=buy(s,replaceOffer(s,s.players[0],COIN));assert.equal(progress(s),1);
  s=replacePower(s,"hero-power-experienced-bartender");assert.equal(s.players[0].heroPowerId,"hero-power-experienced-bartender");assert.ok(!("taethelanInterval" in s.players[0].heroPowerCounters));assert.ok(restored(s));
  s=replacePower(s,POWER);assert.equal(progress(s),0);assert.deepEqual(s.players[0].heroPowerCounters,v===NEW?{taethelanSpells:0,taethelanInterval:3}:{taethelanSpells:0});
  s=restored(s)!;assert.ok(s);s.players[0].gold=10;
  for(let n=1;n<=i;n++){const card=replaceOffer(s,s.players[0],COIN);assert.equal(getTavernSpellPurchaseQuote(s,s.players[0].id,card.instanceId)?.cost,n===i?0:1);s=buy(s,card);}
  assert.equal(progress(s),0);assert.ok(restored(s));
 }
});
test("v195 actual AI with due free Tavern purchase preserves exact observer path and physical settlement",()=>{
 let state:GameState|undefined;
 for(let n=0;n<96;n++){
  const s=createHeadlessLobbyGame((0x226600+Math.imul(n,0x9e3779b1))>>>0,undefined,F,NEW);
  if(s.players.slice(1).some(p=>p.heroPowerId===POWER)){state=s;break;}
 }
 assert.ok(state);const p=state.players.slice(1).find(p=>p.heroPowerId===POWER)!;p.heroPowerCounters.taethelanSpells=2;p.gold=0;p.freeRefreshes=0;
 const offer=replaceOffer(state,p,COIN),rows:TaeThelanReceipt[]=[];
 assert.deepEqual(getTavernSpellPurchaseQuote(state,p.id,offer.instanceId),{currency:"gold",cost:0,affordable:true});
 const result=advanceHeadlessGameWithTaeThelanDiagnostics(state,r=>rows.push(r));assert.deepEqual(result,advanceHeadlessGame(state));
 const actual=rows.find(r=>r.kind==="buy"&&r.playerId===p.id&&r.spellId===offer.instanceId);assert.ok(actual?.kind==="buy");assert.equal(actual.progressAfter,0);assert.equal(actual.cost,0);assert.equal(actual.costWithoutHero,1);assert.ok(actual.freeByHero);assert.ok(restored(result));
});
