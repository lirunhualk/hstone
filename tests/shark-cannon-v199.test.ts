import assert from "node:assert/strict";
import test from "node:test";
import {createGame,gameReducer,advanceHeadlessGame,advanceHeadlessGameWithSharkCannonDiagnostics,getTavernSpellDefinition,getTavernSpellPurchaseQuote,getMinionPurchaseQuote,getMinionActivationQuote,getUpgradeCost,getRefreshCost,getTrinketDefinition,getTrinketProgressText,minionHasTribe,type GameState,type TavernSpellInstance,type SharkCannonReceipt} from "../lib/game/engine.ts";
import {getTrinketAliasKind} from "../lib/game/lobby-systems.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V198_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v198.ts";
import {S15_V199_ROSTER_VERSION as NEW,S15_SHARK_CANNON_ID as CANNON} from "../lib/game/s15-rotation-v199.ts";
const ID="greater-trinket-bg32-magicitem-232",SOUVENIR="lesser-trinket-bg30-magicitem-888",VOUCHERS="lesser-trinket-bg30-magicitem-891",ORB="greater-trinket-bg35-magicitem-816t",BAZAAR="lesser-trinket-bg32-magicitem-822",COIN="tavern-spell-tavern-coin",PIRATE="s15-BG37_238",DUAL="s15-BG36_763",ALL="BG32_111",NEUTRAL="frostlamp-snow-courier";
const versions=[[OLD,10],[NEW,7]] as const;
function game(v:typeof OLD|typeof NEW){for(let i=0;i<128;i++){const s=createGame((0x231000+Math.imul(i,0x9e3779b1))>>>0,undefined,F,v);if(s.activeTribes.includes("pirate")&&s.activeTribes.includes("beast")&&s.activeTribes.includes("naga"))return s;}throw Error("no controlled active pirate");}
function pending(s:GameState,id:string,replaceTrinketId?:string){const d=getTrinketDefinition(id,s.contentVersion),p=s.players[0];s.pendingInteraction={kind:"trinketChoice",interactionId:"r231-"+id,playerId:p.id,sourceInstanceId:"r231-source-"+id,trinketTier:d.tier,optionIds:[id],...(replaceTrinketId?{replaceTrinketId}:{})};return s;}
function choose(s:GameState,id:string){assert.equal(s.pendingInteraction?.kind,"trinketChoice");return gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:id});}
function acquire(s:GameState,id:string,gold:number,replace?:string){s.players[0].gold=gold;return choose(pending(s,id,replace),id);}
function spell(id:string,instanceId:string):TavernSpellInstance{const d=getTavernSpellDefinition(id);return {kind:"tavernSpell",instanceId,definitionId:id,cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target};}
function restore(s:GameState){return normalizePersistedGameState(structuredClone(s)) as GameState|null;}
function addNative(s:GameState,id:string,count=1,play=true){
 const inventory={...s.pool},p=s.players[0];assert.ok(inventory[id]>=count);p.shop=[];p.gold=30;p.tavernTier=6;
 for(const key of Object.keys(s.pool))s.pool[key]=0;s.pool[id]=count;
 s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop.length,count);assert.ok(s.players[0].shop.every(x=>x.definitionId===id));
 for(let i=0;i<count;i++)s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});
 const held=s.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===id);assert.ok(held);
 if(play)s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:held.instanceId});
 s.players[0].hand=s.players[0].hand.filter(c=>c.kind!=="tripleReward");s.pool={...inventory,[id]:inventory[id]-count};return s;
}
function preparePaidRefresh(s:GameState,gold=40){const p=s.players[0];p.gold=gold;p.heroPowerId=null;p.heroPowerCounters={};p.freeRefreshes=0;s.systemEventId=null;return s;}
function paidRefresh(s:GameState,count:number){for(let i=0;i<count;i++){const p=s.players[0],before=p.goldSpentThisTurn;assert.equal(getRefreshCost(s,p.id),1);s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].goldSpentThisTurn-before,1);}return s;}
function getCounter(s:GameState,id=ID){return s.players[0].trinketCounters[id];}
test("v199 fixed Shark Cannon 0 gold, new 7 vs old10, actual zero payment and new HUD next threshold",()=>{
 for(const [v,t] of versions){const d=getTrinketDefinition(ID,v);assert.equal(d.cardId,CANNON);assert.equal(d.cost,0);assert.match(d.description,new RegExp("花掉"+t+"枚"));if(v===NEW)assert.ok(!d.description.includes("还剩7枚"));else assert.ok(d.description.includes("还剩10枚"));const old=getTrinketDefinition(ID,OLD);assert.deepEqual({...d,description:old.description},old);
  const s=acquire(game(v),ID,0);assert.ok(s.players[0].trinketIds.includes(ID));assert.equal(s.players[0].gold,0);assert.equal(getCounter(s),0);assert.ok(restore(s));if(v===NEW)assert.match(getTrinketProgressText(s.players[0],ID,v)??"",/再花掉7枚.*\+1\/\+1/);else assert.equal(getTrinketProgressText(s.players[0],ID,v),null);}
});
test("v199 actual native Gold payments across 7/10 and multiple cycles; real golden Pirate, dual/all only, neutral and hand excluded",()=>{
 for(const [v,t] of versions){
  let s=game(v);s=addNative(s,PIRATE,3);s=addNative(s,DUAL);s=addNative(s,ALL);s=addNative(s,NEUTRAL);s=addNative(s,PIRATE,1,false);s=acquire(s,ID,0);s=preparePaidRefresh(s);s.players[0].tavernRefreshesThisTurn=0;
  const p=s.players[0],before=structuredClone(p),held=before.hand.find(m=>m.kind==="minion"&&m.definitionId===PIRATE);assert.ok(held?.kind==="minion");assert.ok(before.board.some(m=>m.golden&&m.definitionId===PIRATE));
  s=paidRefresh(s,t-1);assert.equal(getCounter(s),t-1);for(const m of before.board){const n=s.players[0].board.find(n=>n.instanceId===m.instanceId)!;assert.deepEqual([n.attack,n.health],[m.attack,m.health]);}
  if(v===NEW)assert.match(getTrinketProgressText(s.players[0],ID,v)??"",/再花掉1枚.*\+1\/\+1/);
  s=paidRefresh(s,1);assert.equal(getCounter(s),10);s=paidRefresh(s,t);assert.equal(getCounter(s),20);
  for(const m of before.board){const n=s.players[0].board.find(n=>n.instanceId===m.instanceId)!;const want=minionHasTribe(m,"pirate")?3:0;assert.deepEqual([n.attack-m.attack,n.health-m.health],[want,want]);}
  const heldAfter=s.players[0].hand.find(m=>m.instanceId===held.instanceId);assert.ok(heldAfter?.kind==="minion");assert.deepEqual([heldAfter.attack,heldAfter.health],[held.attack,held.health]);assert.ok(restore(s));if(v===NEW)assert.match(getTrinketProgressText(s.players[0],ID,v)??"",/再花掉7枚.*\+3\/\+3/);
 }
});
test("v199 actual tier-five 12-Gold upgrade carries remainder and fires two progressive pulses, not a single per-transaction buff",()=>{
 for(const [v,t] of versions){
  let s=addNative(game(v),PIRATE);s=acquire(s,ID,0);s=preparePaidRefresh(s);s=paidRefresh(s,t-1);const p=s.players[0];p.tavernTier=5;p.upgradeDiscount=0;
  p.shop=[];for(const id of Object.keys(s.pool))s.pool[id]=0;s.pool[PIRATE]=1;p.freeRefreshes=1;s=gameReducer(s,{type:"REFRESH_SHOP"});const actualShop=structuredClone(s.players[0].shop[0]);assert.equal(actualShop.definitionId,PIRATE);assert.equal(getCounter(s),t-1);
  const before=structuredClone(s.players[0].board[0]),spent=s.players[0].goldSpentThisTurn,cost=getUpgradeCost(s,s.players[0].id);assert.equal(cost,12);s=gameReducer(s,{type:"UPGRADE_TAVERN"});assert.equal(s.players[0].goldSpentThisTurn-spent,12);assert.equal(s.players[0].tavernTier,6);
  const n=Math.floor((t-1+cost)/t);assert.equal(n,2);assert.equal(getCounter(s),20+(t-1+cost)%t);assert.deepEqual([s.players[0].board[0].attack-before.attack,s.players[0].board[0].health-before.health],[3,3]);assert.deepEqual(s.players[0].shop[0],actualShop);assert.ok(restore(s));
 }
});
test("v199 real zero-price and failed purchases, health purchase, earned gold, free refresh, sell never advance actual Gold counter",()=>{
 for(const [v] of versions){
  let s=addNative(game(v),PIRATE);s=addNative(s,NEUTRAL);s=acquire(s,BAZAAR,0);s=acquire(s,ID,0);s=preparePaidRefresh(s,0);
  const p=s.players[0];p.freeRefreshes=1;assert.equal(getRefreshCost(s,p.id),0);s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(getCounter(s),0);assert.equal(s.players[0].freeRefreshes,0);
  const q=s.players[0];q.gold=0;assert.equal(gameReducer(s,{type:"REFRESH_SHOP"}),s);
  const neutral=q.board.findIndex(m=>m.definitionId===NEUTRAL);assert.ok(neutral>=0);s=gameReducer(s,{type:"SELL_MINION",boardIndex:neutral});assert.equal(getCounter(s),0);assert.equal(s.players[0].gold,1);
  const c=spell(COIN,"r231-earned");s.players[0].hand.push(c);s=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:c.instanceId});assert.equal(s.players[0].gold,2);assert.equal(getCounter(s),0);
  const r=s.players[0];for(const old of [r.spellShop,...r.additionalSpellShop])if(old)s.spellPool[old.definitionId]=(s.spellPool[old.definitionId]??0)+1;r.additionalSpellShop=[];assert.ok(s.spellPool[COIN]>0);s.spellPool[COIN]--;r.spellShop=spell(COIN,"r231-health");const quote=getTavernSpellPurchaseQuote(s,r.id);assert.ok(quote?.currency==="health"&&quote.cost>0&&quote.affordable);const hp=r.health,gold=r.gold,spent=r.goldSpentThisTurn;
  s=gameReducer(s,{type:"BUY_TAVERN_SPELL",spellInstanceId:"r231-health"});assert.equal(s.players[0].health,hp-quote.cost);assert.equal(s.players[0].gold,gold);assert.equal(s.players[0].goldSpentThisTurn,spent);assert.equal(getCounter(s),0);assert.ok(restore(s));
  const z=s.players[0];for(const old of [z.spellShop,...z.additionalSpellShop])if(old)s.spellPool[old.definitionId]=(s.spellPool[old.definitionId]??0)+1;z.additionalSpellShop=[];assert.ok(s.spellPool[COIN]>0);s.spellPool[COIN]--;z.spellShop=spell(COIN,"r231-free");z.freeTavernSpellPurchases=1;const freeQuote=getTavernSpellPurchaseQuote(s,z.id);assert.ok(freeQuote?.currency==="gold"&&freeQuote.cost===0&&freeQuote.affordable);
  s=gameReducer(s,{type:"BUY_TAVERN_SPELL",spellInstanceId:"r231-free"});assert.equal(getCounter(s),0);
 }
});
test("v199 across actual combat/recruit and zero-target improvement; new valid save/reload, old encoded remainder preserved",()=>{
 for(const [v,t] of versions){
  let s=acquire(game(v),ID,0);s=preparePaidRefresh(s);s=paidRefresh(s,t);assert.equal(getCounter(s),10);s=paidRefresh(s,3);assert.equal(getCounter(s),13);
  s=gameReducer(s,{type:"END_TURN"});s=gameReducer(s,{type:"CONTINUE"});assert.equal(s.phase,"recruit");assert.equal(getCounter(s),13);const saved=restore(s);assert.ok(saved);s=saved;
  s=preparePaidRefresh(s);const before=s.players[0].goldSpentThisTurn;s=paidRefresh(s,t-3);assert.equal(s.players[0].goldSpentThisTurn-before,t-3);assert.equal(getCounter(s),20);assert.ok(restore(s));
  const altered=structuredClone(s);altered.players[0].trinketCounters[ID]=17;if(v===NEW)assert.equal(restore(altered),null);else assert.equal(restore(altered)?.players[0].trinketCounters[ID],17);
  if(v===NEW){for(const counter of [-1,1.5,7,8,9,Number.MAX_SAFE_INTEGER+1]){const bad=structuredClone(s);bad.players[0].trinketCounters[ID]=counter;assert.equal(restore(bad),null);}}
 }
});
test("v199 native Souvenir copy independently encoded and actual zero-cost acquisition; both trigger independently from valid unequal progress",()=>{
 for(const [v,t] of versions){let s=addNative(game(v),PIRATE);s=acquire(s,SOUVENIR,4);s=acquire(s,ID,0);
  const copy=s.players[0].trinketIds.find(id=>getTrinketAliasKind(id)==="souvenirCopy");assert.ok(copy);assert.equal(getCounter(s),0);assert.equal(getCounter(s,copy),0);
  s.players[0].trinketCounters[copy]=t-1;const valid=restore(s);assert.ok(valid);s=preparePaidRefresh(valid);const before=structuredClone(s.players[0].board[0]);
  s=paidRefresh(s,1);assert.equal(getCounter(s),1);assert.equal(getCounter(s,copy),10);assert.deepEqual([s.players[0].board[0].attack-before.attack,s.players[0].board[0].health-before.health],[1,1]);s=paidRefresh(s,t-1);assert.equal(getCounter(s),10);assert.equal(getCounter(s,copy),10+t-1);assert.deepEqual([s.players[0].board[0].attack-before.attack,s.players[0].board[0].health-before.health],[2,2]);assert.ok(restore(s));
  if(v===NEW){const bad=structuredClone(s);bad.players[0].trinketCounters[copy]=19;assert.equal(restore(bad),null);}
 }
});
test("v199 actual Trip Vouchers zero payment and Orb native free acquisition each start fresh counter, real later gold triggers",()=>{
 for(const [v,t] of versions){let s=addNative(game(v),PIRATE);s=acquire(s,VOUCHERS,10);s.players[0].trinketCounters[VOUCHERS]=2;s=acquire(s,ID,0,VOUCHERS);const alias=s.players[0].trinketIds.find(id=>getTrinketAliasKind(id)==="tripVoucherReplacement");assert.ok(alias);assert.equal(s.players[0].gold,0);assert.equal(getCounter(s,alias),0);assert.ok(restore(s));s=preparePaidRefresh(s);s=paidRefresh(s,t);assert.equal(getCounter(s,alias),10);
  const base=addNative(game(v),PIRATE);let found:GameState|undefined;
  for(let n=1;n<=512;n++){const c=structuredClone(base);c.rngState=Math.imul(n,0x9e3779b1)>>>0;const next=acquire(c,ORB,0);if(next.players[0].trinketIds.includes(ID)){found=next;break;}}
  assert.ok(found);assert.equal(found.players[0].gold,4);assert.equal(getCounter(found),0);assert.ok(restore(found));let f=preparePaidRefresh(found);f=paidRefresh(f,t);assert.equal(getCounter(f),10);assert.ok(restore(f));
 }
});
test("v199 seven actual AI seats native spend their own Gold and exact positive Cannon pulse, observer parity",()=>{
 for(let seat=1;seat<=7;seat++){
  let s=addNative(game(NEW),PIRATE);s=acquire(s,ID,0);const p=s.players[0],a=s.players[seat],body=p.board[0];
  a.board=[{...structuredClone(body),instanceId:"r231-ai-body-"+seat}];a.trinketIds=[ID];a.trinketCounters={[ID]:6};a.hand=[];p.board=[];p.trinketIds=[];p.trinketCounters={};
  for(const q of s.players){q.isHuman=false;q.heroPowerId=null;q.heroPowerCounters={};q.gold=0;q.freeRefreshes=0;q.shop=[];q.spellShop=null;q.additionalSpellShop=[];}
  a.gold=3;a.tavernTier=6;a.shop=[{...structuredClone(body),instanceId:"r231-ai-shop-"+seat,attack:100,health:100,poolCopies:0}];s.round=10;s.lobbySystemsEnabled=false;s.systemEventId=null;
  const receipts:SharkCannonReceipt[]=[];const n=advanceHeadlessGameWithSharkCannonDiagnostics(s,r=>receipts.push(r));assert.deepEqual(n,advanceHeadlessGame(s));
  const r=receipts.find(r=>r.kind==="spend"&&r.seat===a.id&&r.pulses.length>0);assert.ok(r?.kind==="spend");assert.ok(r.amount>0);assert.equal(r.threshold,7);assert.equal(r.pulses[0].buff,1);assert.equal(r.encodedBefore,6);
 }
});
test("v199 genuine minion, Tavern spell and paid minion Activate each advance the single cumulative actual-Gold counter",()=>{
 for(const [v,t] of versions){
  let s=addNative(game(v),PIRATE);s=addNative(s,"s15-BG37_231");s=acquire(s,ID,0);s=preparePaidRefresh(s);
  let p=s.players[0];p.shop=[];for(const id of Object.keys(s.pool))s.pool[id]=0;s.pool[PIRATE]=1;p.freeRefreshes=1;s=gameReducer(s,{type:"REFRESH_SHOP"});p=s.players[0];const q=getMinionPurchaseQuote(s,p.id,0);assert.ok(q?.currency==="gold"&&q.cost===2&&q.affordable);
  s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});assert.equal(getCounter(s),2);p=s.players[0];
  for(const old of [p.spellShop,...p.additionalSpellShop])if(old)s.spellPool[old.definitionId]=(s.spellPool[old.definitionId]??0)+1;p.additionalSpellShop=[];assert.ok(s.spellPool[COIN]>0);s.spellPool[COIN]--;p.spellShop=spell(COIN,"r231-paid-spell");const sq=getTavernSpellPurchaseQuote(s,p.id);assert.ok(sq?.currency==="gold"&&sq.cost===1&&sq.affordable);
  s=gameReducer(s,{type:"BUY_TAVERN_SPELL",spellInstanceId:"r231-paid-spell"});assert.equal(getCounter(s),3);p=s.players[0];p.freeRefreshes=1;s.pool[PIRATE]=1;s=gameReducer(s,{type:"REFRESH_SHOP"});p=s.players[0];
  const bank=p.board.find(m=>m.definitionId==="s15-BG37_231");assert.ok(bank);const aq=getMinionActivationQuote(s,p.id,bank.instanceId);assert.ok(aq?.affordable&&aq.usable&&aq.cost===1);
  s=gameReducer(s,{type:"ACTIVATE_MINION",sourceInstanceId:bank.instanceId});assert.equal(getCounter(s),4);assert.equal(gameReducer(s,{type:"ACTIVATE_MINION",sourceInstanceId:bank.instanceId}),s);
  const before=s.players[0].board[0];s=paidRefresh(s,t-4);assert.equal(getCounter(s),10);assert.deepEqual([s.players[0].board[0].attack-before.attack,s.players[0].board[0].health-before.health],[1,1]);assert.ok(restore(s));
 }
});
