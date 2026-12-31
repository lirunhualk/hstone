import assert from "node:assert/strict";
import test from "node:test";
import {ACTIVE_TRINKET_DEFINITIONS,createGame,gameReducer,getTrinketDefinition,getTavernSpellDefinition,type GameState,type TavernSpellInstance} from "../lib/game/engine.ts";
import {minionDefinitionsForSeason,type PlayableRosterVersion} from "../lib/game/content.ts";
import {getTrinketAliasKind} from "../lib/game/lobby-systems.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {FROSTLAMP_SEASON_ID as F,FROSTLAMP_V1_SEASON_ID as F1} from "../lib/game/frostlamp-season.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V224_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v224.ts";
import {S15_V225_ROSTER_VERSION as N,S15_LESSER_BOAR_ID as S,S15_GREATER_BOAR_ID as T,boarStickerPrice} from "../lib/game/s15-rotation-v225.ts";
const restore=(s:GameState)=>{const n=normalizePersistedGameState(JSON.parse(JSON.stringify(s)));assert.ok(n);return n as GameState;};
const def=(id:string)=>{const d=ACTIVE_TRINKET_DEFINITIONS.find(t=>t.cardId===id);assert.ok(d);return d;};
function fixture(v:PlayableRosterVersion):GameState{
 const s=Array.from({length:40},(_,i)=>createGame(0x25500+i,1000,F,v)).find(g=>g.activeTribes.includes("quilboar"));assert.ok(s);
 s.round=6;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
 for(const p of s.players){p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.board=[];p.hand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.armor=0;p.health=35;p.freeRefreshes=0;p.gold=50;p.tavernTier=3;}
 return s;
}
function acquire(s:GameState,cardId:string,gold:number,seat=0){
 const t=ACTIVE_TRINKET_DEFINITIONS.find(x=>x.cardId===cardId)!;const p=s.players[seat];s.humanPlayerId=p.id;p.gold=gold;
 s.pendingInteraction={kind:"trinketChoice",interactionId:"r264-"+cardId,playerId:p.id,sourceInstanceId:"r264-portrait-control",trinketTier:t.tier,optionIds:[t.id]};
 return gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:t.id});
}



function prepared(v:PlayableRosterVersion){
 let s=fixture(v);const p=s.players[0];p.gold=50;p.shop=[];for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool["s15-BG35_432"]=2;
 s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop.length,2);s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});const c=s.players[0].hand[0];s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:c.instanceId});return s;
}
function filler(s:GameState,count:number){const d=getTavernSpellDefinition("tavern-spell-tavern-coin");for(let i=0;i<count;i++){const c:TavernSpellInstance={kind:"tavernSpell",instanceId:"r264-filler-"+i,definitionId:d.id,cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target};s.players[0].hand.push(c);}}
const gems=(s:GameState,seat=0)=>s.players[seat].hand.filter(c=>c.kind==="bloodGem");
const base=(s:GameState,seat=0)=>[s.players[seat].bloodGemAttack,s.players[seat].bloodGemHealth];
function cast(s:GameState,attack:number,health:number){
 const target=s.players[0].board[0],g=gems(s)[0],a=target.attack,h=target.health,ga=target.bloodGemAttack,gh=target.bloodGemHealth;assert.ok(g);assert.deepEqual(base(s),[attack,health]);
 const bad=gameReducer(s,{type:"CAST_BLOOD_GEM",cardInstanceId:g.instanceId,targetInstanceId:"invalid"});assert.deepEqual(bad,s);
 const n=gameReducer(s,{type:"CAST_BLOOD_GEM",cardInstanceId:g.instanceId,targetInstanceId:target.instanceId}),m=n.players[0].board[0];assert.ok(!gems(n).some(x=>x.instanceId===g.instanceId));assert.equal(m.attack,a+attack);assert.equal(m.health,h+health);assert.equal(m.bloodGemAttack,ga+attack);assert.equal(m.bloodGemHealth,gh+health);assert.deepEqual(base(n),[attack,health]);return n;
}
test("v225 exact two price-only changes, active Lesser and Greater, old unchanged definitions/pools",()=>{
 for(const season of [undefined,F1,F]){const old=createGame(123,undefined,season,O),now=createGame(123,undefined,season,N);assert.deepEqual(old.pool,now.pool);assert.deepEqual(old.spellPool,now.spellPool);assert.deepEqual(minionDefinitionsForSeason(season,O),minionDefinitionsForSeason(season,N));restore(old);restore(now);}
 for(const d of ACTIVE_TRINKET_DEFINITIONS){const n=getTrinketDefinition(d.id,N),o=getTrinketDefinition(d.id,O);assert.deepEqual(n,d.cardId===S||d.cardId===T?{...o,cost:boarStickerPrice(d.cardId,N)}:o);}
 for(const id of [S,T]){assert.ok(isV170TrinketAvailable(N,id));assert.equal(def(id).tier,id===S?"lesser":"greater");assert.equal(getTrinketDefinition(def(id).id,O).cost,id===S?1:2);}
});
test("native true choice fee and immediate grants for all eight controlled seats, insufficient rejects",()=>{
 for(const v of [N,O] as const)for(const id of [S,T]){const price=boarStickerPrice(id,v);
  for(let seat=0;seat<8;seat++){let s=fixture(v);for(const p of s.players)p.isHuman=false;s.players[seat].isHuman=true;s.round=id===S?6:9;const b=base(s,seat),pool={...s.pool};s=acquire(s,id,price,seat);const p=s.players[seat];assert.ok(p.trinketIds.includes(def(id).id));assert.equal(p.gold,0);assert.equal(p.goldSpentThisTurn,price);assert.equal(gems(s,seat).length,id===S?3:5);assert.deepEqual(base(s,seat),[b[0]+(id===S?2:3),b[1]+(id===S?1:3)]);assert.deepEqual(s.pool,pool);restore(s);}
  if(price){const denied=acquire(fixture(v),id,price-1);assert.equal(denied.players[0].gold,price-1);assert.ok(!denied.players[0].trinketIds.includes(def(id).id));assert.equal(gems(denied).length,0);}
 }
});
test("actual hand capacity grants versus permanent buff, repeated actual legal gem casts and save/next-round persistence",()=>{
 for(const v of [N,O] as const)for(const id of [S,T])for(const count of [0,8,10]){
  let s=prepared(v);const b=base(s);filler(s,count);s=acquire(s,id,boarStickerPrice(id,v));const a=b[0]+(id===S?2:3),h=b[1]+(id===S?1:3);assert.deepEqual(base(s),[a,h]);assert.equal(gems(s).length,Math.min(id===S?3:5,10-count));assert.equal(new Set(gems(s).map(c=>c.instanceId)).size,gems(s).length);
  if(count<10){s=cast(s,a,h);s=restore(s);if(gems(s).length)s=cast(s,a,h);}
  const before=base(s);const battle=gameReducer(s,{type:"END_TURN"});assert.equal(battle.phase,"combat");s=gameReducer(battle,{type:"CONTINUE"});assert.equal(s.phase,"recruit");assert.deepEqual(base(s),before);restore(s);
 }
});
test("actual two paid tiers stack; souvenir identity does not replay one-shot grant; free Mystery Cube replacement grants normal gems",()=>{
 for(const v of [N,O] as const){
 let s=prepared(v);const b=base(s);s=acquire(s,S,boarStickerPrice(S,v));s=acquire(s,T,boarStickerPrice(T,v));assert.deepEqual(base(s),[b[0]+5,b[1]+4]);assert.equal(gems(s).length,8);s=cast(s,b[0]+5,b[1]+4);restore(s);
 let copy=prepared(v);const c=base(copy);copy=acquire(copy,"BG30_MagicItem_888",100);copy=acquire(copy,T,boarStickerPrice(T,v));const owners=copy.players[0].trinketIds.filter(id=>getTrinketDefinition(id,v).cardId===T);assert.equal(owners.length,2);assert.equal(owners.filter(id=>getTrinketAliasKind(id)==="souvenirCopy").length,1);assert.equal(gems(copy).length,5);assert.deepEqual(base(copy),[c[0]+3,c[1]+3]);copy=cast(copy,c[0]+3,c[1]+3);restore(copy);
 const eligible=prepared(v);eligible.round=6;eligible.lobbySystemsEnabled=true;eligible.systemEventId="system-event-sandglass";let found:GameState|undefined;
 for(let i=1;i<=256;i++){const q=structuredClone(eligible);q.rngState=Math.imul(i,0x9e3779b1)>>>0;const n=acquire(q,"BG30_MagicItem_703",50);if(n.pendingInteraction?.kind==="trinketChoice"&&n.pendingInteraction.optionIds.includes(def(S).id)){found=n;break;}}
 assert.ok(found?.pendingInteraction?.kind==="trinketChoice");const money=found.players[0].gold,prior=base(found);let n=gameReducer(found,{type:"RESOLVE_INTERACTION",interactionId:found.pendingInteraction.interactionId,optionInstanceId:def(S).id});assert.equal(n.players[0].gold,money);const alias=n.players[0].trinketIds.find(x=>getTrinketAliasKind(x)==="mysteryCubeReplacement");assert.ok(alias);assert.equal(getTrinketDefinition(alias,v).cardId,S);assert.equal(gems(n).length,3);n=cast(n,prior[0]+2,prior[1]+1);restore(n);
 }
});
