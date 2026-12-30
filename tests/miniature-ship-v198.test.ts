import assert from "node:assert/strict";
import test from "node:test";
import {createGame,gameReducer,advanceHeadlessGame,advanceHeadlessGameWithMiniatureShipDiagnostics,getTavernSpellDefinition,getTrinketDefinition,getTrinketAiScore,minionHasTribe,type GameState,type TavernSpellInstance,type MiniatureShipReceipt} from "../lib/game/engine.ts";
import {getTrinketAliasKind} from "../lib/game/lobby-systems.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V197_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v197.ts";
import {S15_V198_ROSTER_VERSION as NEW,S15_MINIATURE_SHIP_ID as SHIP} from "../lib/game/s15-rotation-v198.ts";
const ID="greater-trinket-bg35-magicitem-710",SOUVENIR="lesser-trinket-bg30-magicitem-888",VOUCHERS="lesser-trinket-bg30-magicitem-891",ORB="greater-trinket-bg35-magicitem-816t",COIN="tavern-spell-tavern-coin",BANANA="tavern-spell-tavern-dish-banana",PIRATE="s15-BG37_238",DUAL="s15-BG36_763",ALL="BG32_111",NEUTRAL="frostlamp-snow-courier",BLOODFIN="s15-BG37_023";
const pairs=[[OLD,3,2],[NEW,1,4]] as const;
function game(v:typeof OLD|typeof NEW){
 for(let i=0;i<128;i++){const s=createGame((0x230000+Math.imul(i,0x9e3779b1))>>>0,undefined,F,v);if(s.activeTribes.includes("pirate")&&s.activeTribes.includes("murloc")&&s.activeTribes.includes("beast"))return s;}
 throw Error("no controlled eligible lobby");
}
function pending(s:GameState,id:string,replaceTrinketId?:string){const d=getTrinketDefinition(id,s.contentVersion),p=s.players[0];s.pendingInteraction={kind:"trinketChoice",interactionId:"r230-"+id,playerId:p.id,sourceInstanceId:"r230-offer-"+id,trinketTier:d.tier,optionIds:[id],...(replaceTrinketId?{replaceTrinketId}:{})};return s;}
function choose(s:GameState,id:string){assert.equal(s.pendingInteraction?.kind,"trinketChoice");return gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:id});}
function acquire(s:GameState,id:string,gold:number,replace?:string){s.players[0].gold=gold;return choose(pending(s,id,replace),id);}
function spell(id:string,instanceId:string):TavernSpellInstance{const d=getTavernSpellDefinition(id);return {kind:"tavernSpell",instanceId,definitionId:id,cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target};}
function cast(s:GameState,tag:string){const card=spell(COIN,"r230-"+tag);s.players[0].hand.push(card);return gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:card.instanceId});}
function addNative(s:GameState,id:string,available:number,count=1,play=true){
 assert.ok(available>=count);const p=s.players[0];p.shop=[];p.gold=30;p.tavernTier=6;for(const key of Object.keys(s.pool))s.pool[key]=0;s.pool[id]=count;
 s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop.length,count);assert.ok(s.players[0].shop.every(x=>x.definitionId===id));for(let i=0;i<count;i++)s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});
 const held=s.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===id);assert.ok(held);
 if(play)s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:held.instanceId});
 s.players[0].hand=s.players[0].hand.filter(c=>c.kind!=="tripleReward");return s;
}
function restore(s:GameState){return normalizePersistedGameState(structuredClone(s)) as GameState|null;}
test("v198 fixed Miniature Ship 1 gold +4/+4 in new, old 3 +2/+2; actual payment and unaffordable rejection",()=>{
 for(const [v,cost,amount] of pairs){const d=getTrinketDefinition(ID,v);assert.equal(d.cardId,SHIP);assert.equal(d.cost,cost);assert.ok(d.description.includes("+"+amount+"/+"+amount));const old=getTrinketDefinition(ID,OLD);assert.deepEqual({...d,cost:old.cost,description:old.description},old);
  let s=game(v);s.players[0].gold=cost-1;pending(s,ID);assert.equal(choose(s,ID),s);s.players[0].gold=cost;const spent=s.players[0].goldSpentThisTurn;s=choose(s,ID);assert.equal(s.players[0].gold,0);assert.equal(s.players[0].goldSpentThisTurn-spent,cost);assert.ok(restore(s));for(const p of s.players.slice(1))assert.equal(getTrinketAiScore(s,p,getTrinketDefinition(ID)),getTrinketAiScore(s,p,d));}
});
test("v198 actual native gold Pirate, dual and all gain exact persistent stats, neutral and hand/shop Pirate excluded",()=>{
 for(const [v,cost,amount] of pairs){
  let s=game(v);const inv={...s.pool};s=addNative(s,PIRATE,inv[PIRATE],3);s=addNative(s,DUAL,inv[DUAL]);s=addNative(s,ALL,inv[ALL]);s=addNative(s,NEUTRAL,inv[NEUTRAL]);s=addNative(s,PIRATE,inv[PIRATE]-3,1,false);s=acquire(s,ID,cost);
  const p=s.players[0],bought=p.hand.find(m=>m.kind==="minion"&&m.definitionId===PIRATE);assert.ok(bought?.kind==="minion");assert.ok(p.board.some(m=>m.definitionId===PIRATE&&m.golden));assert.ok(p.board.some(m=>m.definitionId===ALL&&m.tribes.includes("all")));assert.ok(p.board.some(m=>m.definitionId===DUAL&&m.tribes.length===2));
  p.gold=10;s.pool[PIRATE]=1;s=gameReducer(s,{type:"REFRESH_SHOP"});const shop=s.players[0].shop[0];assert.equal(shop.definitionId,PIRATE);
  const before=structuredClone(s.players[0]);s=cast(s,"mixed-1");s=cast(s,"mixed-2");const after=s.players[0];
  for(const m of before.board){const n=after.board.find(n=>n.instanceId===m.instanceId);assert.ok(n);const wanted=minionHasTribe(m,"pirate")?amount*2:0;assert.deepEqual([n.attack-m.attack,n.health-m.health],[wanted,wanted]);}
  const handAfter=after.hand.find(m=>m.instanceId===bought.instanceId);assert.ok(handAfter?.kind==="minion");assert.deepEqual([handAfter.attack,handAfter.health],[bought.attack,bought.health]);
  assert.deepEqual([after.shop[0].attack,after.shop[0].health],[shop.attack,shop.health]);assert.ok(restore(s));
 }
});
test("v198 actual purchase alone and illegal cast do not buff, actual held cast and saved reload retain correct stats",()=>{
 for(const [v,cost,amount] of pairs){let s=game(v);s=addNative(s,PIRATE,s.pool[PIRATE]);s=acquire(s,ID,cost);const before=s.players[0].board[0];
  const p=s.players[0];for(const old of [p.spellShop,...p.additionalSpellShop])if(old)s.spellPool[old.definitionId]=(s.spellPool[old.definitionId]??0)+1;p.additionalSpellShop=[];assert.ok(s.spellPool[COIN]>0);s.spellPool[COIN]--;const coin=spell(COIN,"r230-actual-buy");p.spellShop=coin;p.gold=1;
  s=gameReducer(s,{type:"BUY_TAVERN_SPELL",spellInstanceId:coin.instanceId});assert.deepEqual([s.players[0].board[0].attack,s.players[0].board[0].health],[before.attack,before.health]);
  const invalid=spell(BANANA,"r230-illegal");s.players[0].hand.push(invalid);assert.equal(gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:invalid.instanceId,targetInstanceId:"nonexistent"}),s);
  const resumed=restore(s);assert.ok(resumed);s=gameReducer(resumed,{type:"CAST_TAVERN_SPELL",cardInstanceId:coin.instanceId});assert.deepEqual([s.players[0].board[0].attack,s.players[0].board[0].health],[before.attack+amount,before.health+amount]);assert.ok(restore(s));
 }
});
test("v198 native Souvenir Stand transforms to separate Ship and each same cast buffs independently without free payment",()=>{
 for(const [v,cost,amount] of pairs){let s=game(v);s=addNative(s,PIRATE,s.pool[PIRATE]);s=acquire(s,SOUVENIR,4);const before=s.players[0].board[0];s=acquire(s,ID,cost);const copy=s.players[0].trinketIds.find(id=>getTrinketAliasKind(id)==="souvenirCopy");assert.ok(copy);assert.equal(getTrinketDefinition(copy,v).cost,cost);assert.equal(s.players[0].gold,0);assert.deepEqual([s.players[0].board[0].attack,s.players[0].board[0].health],[before.attack,before.health]);
  const persisted=restore(s);assert.ok(persisted);s=cast(persisted,"copy");assert.deepEqual([s.players[0].board[0].attack,s.players[0].board[0].health],[before.attack+2*amount,before.health+2*amount]);assert.ok(restore(s));}
});
test("v198 Trip Vouchers native replacement uses real new/old price and random Orb free greater uses no cost",()=>{
 for(const [v,cost,amount] of pairs){let s=game(v);s=addNative(s,PIRATE,s.pool[PIRATE]);s=acquire(s,VOUCHERS,10);s.players[0].trinketCounters[VOUCHERS]=2;s.players[0].gold=cost-1;pending(s,ID,VOUCHERS);assert.equal(choose(s,ID),s);s.players[0].gold=cost;
  s=choose(s,ID);const alias=s.players[0].trinketIds.find(id=>getTrinketAliasKind(id)==="tripVoucherReplacement");assert.ok(alias);assert.equal(s.players[0].gold,0);assert.equal(getTrinketDefinition(alias,v).cost,cost);const before=s.players[0].board[0];s=cast(s,"trip");assert.deepEqual([s.players[0].board[0].attack,s.players[0].board[0].health],[before.attack+amount,before.health+amount]);assert.ok(restore(s));
  let base=game(v);base=addNative(base,PIRATE,base.pool[PIRATE]);let found:GameState|undefined;
  for(let n=1;n<=512;n++){const c=structuredClone(base);c.rngState=Math.imul(n,0x9e3779b1)>>>0;const next=acquire(c,ORB,0);if(next.players[0].trinketIds.includes(ID)){found=next;break;}}
  assert.ok(found);assert.equal(found.players[0].gold,4);const beforeFree=found.players[0].board[0],after=cast(found,"orb");assert.deepEqual([after.players[0].board[0].attack,after.players[0].board[0].health],[beforeFree.attack+amount,beforeFree.health+amount]);assert.ok(restore(after));
 }
});
test("v198 actual normal/Golden Bloodfin native copied Tavern spells retain inherited triggering and only Pirates gain",()=>{
 for(const [v,cost,amount] of pairs)for(const count of [1,3]){
  let s=game(v);const inv={...s.pool};s=addNative(s,PIRATE,inv[PIRATE]);s=addNative(s,BLOODFIN,inv[BLOODFIN],count);s=acquire(s,ID,cost);
  const p=s.players[0],pirate=p.board.find(m=>m.definitionId===PIRATE),bloodfin=p.board.find(m=>m.definitionId===BLOODFIN);assert.ok(pirate&&bloodfin);assert.equal(bloodfin.golden,count===3);
  const before=[pirate.attack,pirate.health],other=[bloodfin.attack,bloodfin.health],coin=spell(COIN,"r230-bloodfin-held"),casts=p.tavernSpellsCastThisTurn;p.hand=[coin];
  s=gameReducer(s,{type:"END_TURN"});const recruit=s.players[0],a=recruit.board.find(m=>m.instanceId===pirate.instanceId),b=recruit.board.find(m=>m.instanceId===bloodfin.instanceId);assert.ok(a&&b);
  const n=count===3?2:1;assert.equal(recruit.tavernSpellsCastThisTurn-casts,n);assert.deepEqual([a.attack,a.health],before.map(x=>x+n*amount));assert.deepEqual([b.attack,b.health],other);assert.ok(recruit.hand.some(c=>c.instanceId===coin.instanceId));
  s=gameReducer(s,{type:"CONTINUE"});assert.ok(restore(s));
 }
});
test("v198 all seven actual AI seats legally cast held Tavern coin, native exact pirate pulses and observation parity",()=>{
 for(let seat=1;seat<=7;seat++){
  let s=game(NEW);s=addNative(s,PIRATE,s.pool[PIRATE]);s=acquire(s,ID,1);
  const human=s.players[0],a=s.players[seat],p=human.board[0];a.board=[{...structuredClone(p),instanceId:"r230-ai-pirate-"+seat}];a.trinketIds=[ID];a.trinketCounters={[ID]:0};a.hand=[spell(COIN,"r230-ai-coin-"+seat)];
  human.board=[];human.trinketIds=[];human.trinketCounters={};
  for(const q of s.players){q.isHuman=false;q.heroPowerId=null;q.heroPowerCounters={};q.gold=0;q.freeRefreshes=0;q.shop=[];q.spellShop=null;q.additionalSpellShop=[];}
  s.round=10;s.lobbySystemsEnabled=false;
  const rows:MiniatureShipReceipt[]=[];const n=advanceHeadlessGameWithMiniatureShipDiagnostics(s,r=>rows.push(r));assert.deepEqual(n,advanceHeadlessGame(s));
  const r=rows.find(r=>r.kind==="cast"&&r.seat===a.id&&r.spellDefinitionId===COIN);assert.ok(r?.kind==="cast"&&r.fromHand);assert.equal(r.amount,4);assert.equal(r.targets.length,1);assert.deepEqual([r.targets[0].attackAfter-r.board[0].attack,r.targets[0].healthAfter-r.board[0].health],[4,4]);
 }
});
test("v198 actual generated Spellcraft shield is not a Tavern spell and never triggers Miniature Ship",()=>{
 for(const [v,cost] of pairs){
  let s=game(v);const inv={...s.pool},naga="BG23_008";assert.ok(inv[naga]>0);s=addNative(s,PIRATE,inv[PIRATE]);s=addNative(s,naga,inv[naga]);s=acquire(s,ID,cost);
  const p=s.players[0],pirate=p.board.find(m=>m.definitionId===PIRATE),source=p.board.find(m=>m.definitionId===naga),generated=p.hand.find(m=>m.kind==="spellcraft"&&m.definitionId==="spellcraft-glowing-crown");assert.ok(pirate&&source&&generated);
  const before=[pirate.attack,pirate.health],casts=p.tavernSpellsCastThisTurn;
  s=gameReducer(s,{type:"CAST_SPELLCRAFT",cardInstanceId:generated.instanceId,targetInstanceId:source.instanceId});
  const after=s.players[0],body=after.board.find(m=>m.instanceId===pirate.instanceId),shield=after.board.find(m=>m.instanceId===source.instanceId);assert.ok(body&&shield?.divineShield);assert.deepEqual([body.attack,body.health],before);assert.equal(after.tavernSpellsCastThisTurn,casts);assert.ok(!after.hand.some(m=>m.instanceId===generated.instanceId));
 }
});
