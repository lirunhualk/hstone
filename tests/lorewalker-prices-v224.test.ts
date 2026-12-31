import assert from "node:assert/strict";
import test from "node:test";
import {ACTIVE_TRINKET_DEFINITIONS,createGame,gameReducer,getTrinketDefinition,getTavernSpellDefinition,type GameState,type TavernSpellInstance} from "../lib/game/engine.ts";
import {minionDefinitionsForSeason,type PlayableRosterVersion} from "../lib/game/content.ts";
import {getTrinketAliasKind} from "../lib/game/lobby-systems.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {FROSTLAMP_SEASON_ID as F,FROSTLAMP_V1_SEASON_ID as F1} from "../lib/game/frostlamp-season.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V223_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v223.ts";
import {S15_V224_ROSTER_VERSION as N,S15_LESSER_SCROLL_ID as S,S15_GREATER_SCROLL_ID as T,lorewalkerTrinketPrice} from "../lib/game/s15-rotation-v224.ts";
const restore=(s:GameState)=>{const n=normalizePersistedGameState(JSON.parse(JSON.stringify(s)));assert.ok(n);return n as GameState;};
const def=(id:string)=>{const d=ACTIVE_TRINKET_DEFINITIONS.find(t=>t.cardId===id);assert.ok(d);return d;};
function fixture(v:PlayableRosterVersion):GameState{
 const s=Array.from({length:40},(_,i)=>createGame(0x25500+i,1000,F,v)).find(g=>g.activeTribes.includes("naga"));assert.ok(s);
 s.round=6;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
 for(const p of s.players){p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.board=[];p.hand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.armor=0;p.health=35;p.freeRefreshes=0;p.gold=50;p.tavernTier=3;}
 return s;
}
function acquire(s:GameState,cardId:string,gold:number,seat=0){
 const t=ACTIVE_TRINKET_DEFINITIONS.find(x=>x.cardId===cardId)!;const p=s.players[seat];s.humanPlayerId=p.id;p.gold=gold;
 s.pendingInteraction={kind:"trinketChoice",interactionId:"r263-"+cardId,playerId:p.id,sourceInstanceId:"r263-portrait-control",trinketTier:t.tier,optionIds:[t.id]};
 return gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:t.id});
}


const stat=(target:{attack:number;health:number})=>[target.attack,target.health];
function prepared(v:PlayableRosterVersion){
 let s=fixture(v);const p=s.players[0];p.gold=50;p.shop=[];for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool.BG34_920=2;
 s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop.length,2);s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});const c=s.players[0].hand[0];s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:c.instanceId});return s;
}
function spell(s:GameState,definitionId:string,id:string){const d=getTavernSpellDefinition(definitionId);const c:TavernSpellInstance={kind:"tavernSpell",instanceId:id,definitionId:d.id,cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target};s.players[0].hand.push(c);return c;}
function cast(s:GameState,zone:"board"|"shop",bonus:number){
 const target=s.players[0][zone][0],a=target.attack,h=target.health,c=spell(s,"tavern-spell-fortify","r263-fortify");
 const denied=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:c.instanceId,targetInstanceId:"absent"});assert.ok(denied.players[0].hand.some(x=>x.instanceId===c.instanceId));assert.deepEqual(stat(denied.players[0][zone][0]),[a,h]);
 const n=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:c.instanceId,targetInstanceId:target.instanceId});assert.ok(!n.players[0].hand.some(x=>x.instanceId===c.instanceId));assert.deepEqual(stat(n.players[0][zone][0]),[a+bonus,h+3+bonus]);assert.ok(n.players[0][zone][0].taunt);return n;
}
test("v224 exact two price-only changes, correct active Lesser and Greater and old unchanged definitions/pools",()=>{
 for(const season of [undefined,F1,F]){const old=createGame(123,undefined,season,O),now=createGame(123,undefined,season,N);assert.deepEqual(old.pool,now.pool);assert.deepEqual(old.spellPool,now.spellPool);assert.deepEqual(minionDefinitionsForSeason(season,O),minionDefinitionsForSeason(season,N));restore(old);restore(now);}
 for(const d of ACTIVE_TRINKET_DEFINITIONS){const n=getTrinketDefinition(d.id,N),o=getTrinketDefinition(d.id,O);assert.deepEqual(n,d.cardId===S||d.cardId===T?{...o,cost:lorewalkerTrinketPrice(N)}:o);}
 for(const id of [S,T]){assert.ok(isV170TrinketAvailable(N,id));assert.equal(def(id).tier,id===S?"lesser":"greater");assert.equal(getTrinketDefinition(def(id).id,O).cost,0);}
});
test("native actual fee all eight controlled seats and insufficient funds rejection",()=>{
 for(const v of [N,O] as const)for(const id of [S,T]){const price=lorewalkerTrinketPrice(v);
  for(let seat=0;seat<8;seat++){let s=fixture(v);for(const p of s.players)p.isHuman=false;s.players[seat].isHuman=true;s.round=id===S?6:9;s=acquire(s,id,price,seat);const p=s.players[seat];assert.ok(p.trinketIds.includes(def(id).id));assert.equal(p.gold,0);assert.equal(p.goldSpentThisTurn,price);assert.equal(p.hand.length,0);restore(s);}
  if(price){const denied=acquire(fixture(v),id,price-1);assert.equal(denied.players[0].gold,price-1);assert.ok(!denied.players[0].trinketIds.includes(def(id).id));}
 }
});
test("native board and shop successful targeted pulses vs invalid, untargeted coin and across reload, both versions",()=>{
 for(const v of [N,O] as const)for(const id of [S,T]){let s=prepared(v);s=acquire(s,id,lorewalkerTrinketPrice(v));s=cast(s,"board",id===S?4:10);s=restore(s);s=cast(s,"shop",id===S?4:10);const before=[...s.players[0].board,...s.players[0].shop].map(stat);const c=spell(s,"tavern-spell-tavern-coin","r263-coin");s=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:c.instanceId});assert.deepEqual([...s.players[0].board,...s.players[0].shop].map(stat),before);restore(s);}
});
test("actual two owned tiers stack independently, Greater souvenir copy twice, free Mystery Cube Lesser replacement",()=>{
 for(const v of [N,O] as const){
 let s=prepared(v);s=acquire(s,S,lorewalkerTrinketPrice(v));s=acquire(s,T,lorewalkerTrinketPrice(v));s=cast(s,"board",14);restore(s);
 let copy=prepared(v);copy=acquire(copy,"BG30_MagicItem_888",100);copy=acquire(copy,T,lorewalkerTrinketPrice(v));const owners=copy.players[0].trinketIds.filter(id=>getTrinketDefinition(id,v).cardId===T);assert.equal(owners.length,2);assert.equal(owners.filter(id=>getTrinketAliasKind(id)==="souvenirCopy").length,1);copy=cast(copy,"board",20);restore(copy);
 const eligible=prepared(v);eligible.round=6;eligible.lobbySystemsEnabled=true;eligible.systemEventId="system-event-sandglass";let found:GameState|undefined;
 for(let i=1;i<=256;i++){const q=structuredClone(eligible);q.rngState=Math.imul(i,0x9e3779b1)>>>0;const n=acquire(q,"BG30_MagicItem_703",50);if(n.pendingInteraction?.kind==="trinketChoice"&&n.pendingInteraction.optionIds.includes(def(S).id)){found=n;break;}}
 assert.ok(found?.pendingInteraction?.kind==="trinketChoice");const money=found.players[0].gold;let n=gameReducer(found,{type:"RESOLVE_INTERACTION",interactionId:found.pendingInteraction.interactionId,optionInstanceId:def(S).id});assert.equal(n.players[0].gold,money);const alias=n.players[0].trinketIds.find(x=>getTrinketAliasKind(x)==="mysteryCubeReplacement");assert.ok(alias);assert.equal(getTrinketDefinition(alias,v).cardId,S);n=cast(n,"board",4);restore(n);
 }
});
