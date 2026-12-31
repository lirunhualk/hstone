import assert from "node:assert/strict";
import test from "node:test";
import {ACTIVE_TRINKET_DEFINITIONS,createGame,gameReducer,getTrinketDefinition,getTavernSpellDefinition,type GameState,type TavernSpellInstance} from "../lib/game/engine.ts";
import {minionDefinitionsForSeason,getMinionDefinition,tierSevenDefinitionsForRosterVersion,type PlayableRosterVersion} from "../lib/game/content.ts";
import {getTrinketAliasKind} from "../lib/game/lobby-systems.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {FROSTLAMP_SEASON_ID as F,FROSTLAMP_V1_SEASON_ID as F1} from "../lib/game/frostlamp-season.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V227_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v227.ts";
import {S15_V228_ROSTER_VERSION as N,S15_SINSTONE_ID as S,S15_PAGLE_ROD_ID as T,lateResourceTrinketPrice} from "../lib/game/s15-rotation-v228.ts";
const restore=(s:GameState)=>{const n=normalizePersistedGameState(JSON.parse(JSON.stringify(s)));assert.ok(n);return n as GameState;};
const def=(id:string)=>{const d=ACTIVE_TRINKET_DEFINITIONS.find(t=>t.cardId===id);assert.ok(d);return d;};
function fixture(v:PlayableRosterVersion):GameState{
 const s=Array.from({length:40},(_,i)=>createGame(0x25500+i,1000,F,v)).find(g=>g.activeTribes.includes("elemental"));assert.ok(s);
 s.round=9;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
 for(const p of s.players){p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.board=[];p.hand=[];p.shop=[];p.freeRefreshes=0;p.gold=50;p.tavernTier=6;}
 return s;
}
function acquire(s:GameState,cardId:string,gold:number,seat=0){
 const t=ACTIVE_TRINKET_DEFINITIONS.find(x=>x.cardId===cardId)!;const p=s.players[seat];s.humanPlayerId=p.id;p.gold=gold;
 s.pendingInteraction={kind:"trinketChoice",interactionId:"r269-"+cardId,playerId:p.id,sourceInstanceId:"r269-portrait-control",trinketTier:t.tier,optionIds:[t.id]};
 return gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:t.id});
}

const minions=(s:GameState,seat=0)=>s.players[seat].hand.filter(m=>m.kind==="minion");
function spell(id:string,instance:string):TavernSpellInstance{const d=getTavernSpellDefinition(id);return {kind:"tavernSpell",instanceId:instance,definitionId:d.id,cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target};}
function nextRound(s:GameState){const c=gameReducer(s,{type:"END_TURN"});assert.equal(c.phase,"combat");const n=gameReducer(c,{type:"CONTINUE"});assert.equal(n.phase,"recruit");return restore(n);}
function validSeven(s:GameState,id:string){const d=getMinionDefinition(id);const tr=[...(d.tribes??(d.tribe==="neutral"?[]:[d.tribe])),...(d.associatedTribes??[])];return d.tier===7&&tierSevenDefinitionsForRosterVersion(s.contentVersion).some(x=>x.id===id)&&(tr.length===0||tr.includes("all")||tr.some(t=>s.activeTribes.includes(t)));}
function discover(s:GameState,i:string,excluded:Set<string>=new Set()){const before={...s.pool};const c=spell("tavern-spell-new-sprout","r269-sprout-"+i);s.players[0].hand.push(c);s=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:c.instanceId});const p=s.pendingInteraction;assert.ok(p?.kind==="discover");const selected=p.options.find(x=>!excluded.has(x.definitionId));assert.ok(selected);s=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:p.interactionId,optionInstanceId:selected.instanceId});return {s,selected,before};}
test("v228 exact two greater printed prices only and all older ordinary/7 pools and definitions unchanged",()=>{
 for(const season of [undefined,F1,F]){const a=createGame(123,undefined,season,O),b=createGame(123,undefined,season,N);assert.deepEqual(a.pool,b.pool);assert.deepEqual(a.spellPool,b.spellPool);assert.deepEqual(minionDefinitionsForSeason(season,O),minionDefinitionsForSeason(season,N));assert.deepEqual(tierSevenDefinitionsForRosterVersion(O),tierSevenDefinitionsForRosterVersion(N));restore(a);restore(b);}
 for(const d of ACTIVE_TRINKET_DEFINITIONS){const n=getTrinketDefinition(d.id,N),o=getTrinketDefinition(d.id,O);assert.deepEqual(n,d.cardId===S||d.cardId===T?{...o,cost:lateResourceTrinketPrice(d.cardId,N)}:o);}
 for(const id of [S,T]){assert.ok(isV170TrinketAvailable(N,id));assert.equal(def(id).tier,"greater");assert.equal(getTrinketDefinition(def(id).id,O).cost,id===S?3:4);}
});
test("actual reducer price and insufficient gold: every eight controlled physical seats",()=>{
 for(const v of [N,O] as const)for(const id of [S,T]){const cost=lateResourceTrinketPrice(id,v);for(let seat=0;seat<8;seat++){let s=fixture(v);for(const p of s.players)p.isHuman=false;s.players[seat].isHuman=true;const pool={...s.pool};s=acquire(s,id,cost,seat);const p=s.players[seat];assert.ok(p.trinketIds.includes(def(id).id));assert.equal(p.gold,0);assert.equal(p.goldSpentThisTurn,cost);assert.deepEqual(s.pool,pool);assert.equal(minions(s,seat).length,id===T?1:0);assert.ok(minions(s,seat).every(m=>m.poolCopies===0&&validSeven(s,m.definitionId)));restore(s);}
 const n=acquire(fixture(v),id,cost-1);assert.equal(n.players[0].gold,cost-1);assert.ok(!n.players[0].trinketIds.includes(def(id).id));assert.equal(minions(n).length,0);}
});
test("actual Sinstone first two Discover picks duplicate exact entity without second shared stock; third excluded and new round resets",()=>{
 for(const v of [N,O] as const){let s=acquire(fixture(v),S,lateResourceTrinketPrice(S,v));const names=new Set<string>();
  for(let i=0;i<3;i++){const d=discover(s,String(i),names);s=d.s;names.add(d.selected.definitionId);const group=minions(s).filter(m=>m.definitionId===d.selected.definitionId);assert.equal(group.length,i<2?2:1);assert.equal(group.reduce((n,m)=>n+m.poolCopies,0),1);assert.equal(s.pool[d.selected.definitionId],d.before[d.selected.definitionId]-1);assert.equal(s.players[0].trinketCounters[def(S).id],s.round*3+Math.min(i+1,2));s=restore(s);}
  s=nextRound(s);const d=discover(s,"next",names);s=d.s;const g=minions(s).filter(m=>m.definitionId===d.selected.definitionId);assert.equal(g.length,2);assert.equal(g.reduce((n,m)=>n+m.poolCopies,0),1);assert.equal(s.players[0].trinketCounters[def(S).id],s.round*3+1);restore(s);
 }
});
test("Sinstone full hand blocks extra copy while consuming first actual use; valid single physical selected claim",()=>{
 for(const v of [N,O] as const){let s=acquire(fixture(v),S,lateResourceTrinketPrice(S,v));s.players[0].hand=Array.from({length:9},(_,i)=>spell("tavern-spell-tavern-coin","r269-full-"+i));const d=discover(s,"full");s=d.s;assert.equal(s.players[0].hand.length,10);assert.equal(minions(s).length,1);assert.equal(minions(s)[0].poolCopies,1);assert.equal(s.pool[d.selected.definitionId],d.before[d.selected.definitionId]-1);assert.equal(s.players[0].trinketCounters[def(S).id],s.round*3+1);restore(s);}
});
test("actual Souvenir Stand Sinstone duplicates two independent counters and normal triple carries only original shared claim",()=>{
 for(const v of [N,O] as const){let s=acquire(fixture(v),"BG30_MagicItem_888",50);s=acquire(s,S,lateResourceTrinketPrice(S,v));const owners=s.players[0].trinketIds.filter(x=>getTrinketDefinition(x,v).cardId===S);assert.equal(owners.length,2);assert.equal(owners.filter(x=>getTrinketAliasKind(x)==="souvenirCopy").length,1);const d=discover(s,"duplicate");s=d.s;const g=minions(s).filter(m=>m.definitionId===d.selected.definitionId);assert.equal(g.length,1);assert.equal(g[0].golden,true);assert.equal(g[0].poolCopies,1);assert.equal(s.pool[d.selected.definitionId],d.before[d.selected.definitionId]-1);assert.ok(owners.every(x=>s.players[0].trinketCounters[x]===s.round*3+1));restore(s);}
});
test("Rod immediate and next-turn actual active Tier7 generated not ordinary pool; full hand denial resumes after slot; real copies independent",()=>{
 for(const v of [N,O] as const){let s=fixture(v);const before={...s.pool};s=acquire(s,T,lateResourceTrinketPrice(T,v));assert.equal(minions(s).length,1);assert.deepEqual(s.pool,before);assert.ok(minions(s).every(m=>validSeven(s,m.definitionId)&&m.poolCopies===0));s=nextRound(s);assert.equal(minions(s).length,2);assert.ok(minions(s).every(m=>validSeven(s,m.definitionId)&&m.poolCopies===0));
  s=fixture(v);s.players[0].hand=Array.from({length:10},(_,i)=>spell("tavern-spell-tavern-coin","r269-rod-full-"+i));s=acquire(s,T,lateResourceTrinketPrice(T,v));assert.equal(minions(s).length,0);s=nextRound(s);assert.equal(minions(s).length,0);s=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:"r269-rod-full-0"});s=nextRound(s);assert.equal(minions(s).length,1);assert.ok(validSeven(s,minions(s)[0].definitionId)&&minions(s)[0].poolCopies===0);
  s=acquire(fixture(v),"BG30_MagicItem_888",50);s=acquire(s,T,lateResourceTrinketPrice(T,v));assert.equal(s.players[0].trinketIds.filter(x=>getTrinketDefinition(x,v).cardId===T).length,2);assert.equal(minions(s).length,1);const acquiredId=minions(s)[0].instanceId;s=nextRound(s);assert.equal(minions(s).length,3);assert.ok(minions(s).some(m=>m.instanceId===acquiredId));assert.ok(minions(s).every(m=>validSeven(s,m.definitionId)&&m.poolCopies===0));restore(s);
 }
});
