import assert from "node:assert/strict";
import test from "node:test";
import {createLobbyGame,gameReducer,getTavernSpellDefinition,getMinionPurchaseQuote,type GameState,type TavernSpellInstance} from "../lib/game/engine.ts";
import {createInitialHeroPowerCounters,getHeroPowerDefinition,getHeroPowerProgressText} from "../lib/game/hero-powers.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V219_ROSTER_VERSION as NEW} from "../lib/game/s15-rotation-v219.ts";
import {S15_V218_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v218.ts";
const HERO="hero-trade-prince-gallywix",POWER="hero-power-smart-savings";
const restore=(s:GameState)=>{const normalized=normalizePersistedGameState(JSON.parse(JSON.stringify(s))) as GameState|null;assert.ok(normalized);return normalized;};
const savings=(s:GameState)=>s.players[0].heroPowerCounters.smartSavingsGold;
const progress=(s:GameState)=>getHeroPowerProgressText(POWER,s.players[0].heroPowerCounters,s.round,s.contentVersion);
function fixture(version:typeof NEW|typeof OLD){
 let s=createLobbyGame(153663,undefined,F,version);
 assert.equal(s.systemEventId,"system-event-mimiron-clockwork");assert.ok(s.pendingInteraction?.kind==="heroChoice"&&s.pendingInteraction.optionIds.includes(HERO));
 s=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:HERO});
 assert.equal(s.players[0].heroPowerId,POWER);assert.deepEqual(s.players[0].heroPowerCounters,createInitialHeroPowerCounters(POWER,version));assert.equal(savings(s),0);
 s.players[0].gold=12;return restore(s);
}
function buyPlay(s:GameState){
 const p=s.players[0],offer=p.shop[0],quote=getMinionPurchaseQuote(s,p.id,0);assert.ok(quote&&quote.cost===3&&offer);
 const id=offer.instanceId,gold=p.gold;s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});assert.equal(s.players[0].gold,gold-3);
 assert.ok(s.players[0].hand.some(c=>c.instanceId===id));s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:id});assert.ok(s.players[0].board.some(c=>c.instanceId===id));return restore(s);
}
const investment=(s:GameState)=>{
 const d=getTavernSpellDefinition("tavern-spell-careful-investment"),card:TavernSpellInstance={kind:"tavernSpell",instanceId:"r258-controlled-investment",definitionId:d.id,cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target};
 // Controlled legal existing card in hand, independent of Gallywix; actual native cast is the source of unrelated pending Gold.
 s.players[0].hand.push(card);return gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:card.instanceId});
};
test("Gallywix native real purchases, sales, deferred gold payout/reset and old/current persisted progress",()=>{
 for(const v of [NEW,OLD] as const)for(const mixed of [false,true]){
  let s=fixture(v);assert.equal(progress(s),"下轮储存0金");s=buyPlay(buyPlay(s));assert.equal(savings(s),0);assert.equal(s.players[0].pendingNextTurnGold,0);
  if(mixed){s=restore(investment(s));assert.equal(s.players[0].pendingNextTurnGold,2);assert.equal(savings(s),0);assert.equal(progress(s),"下轮储存0金");}
  const other=mixed?2:0;
  assert.equal(gameReducer(s,{type:"SELL_MINION",boardIndex:-1}),s);
  for(let i=1;i<=2;i++){
   const p=s.players[0],beforeGold=p.gold,off=p.board[0],available=s.pool[off.definitionId];
   s=restore(gameReducer(s,{type:"SELL_MINION",boardIndex:0}));assert.ok(!s.players[0].board.some(c=>c.instanceId===off.instanceId));
   assert.equal(s.players[0].gold,beforeGold+1);assert.equal(s.pool[off.definitionId],available+off.poolCopies);
   assert.equal(s.players[0].pendingNextTurnGold,other+i);assert.equal(savings(s),i);assert.equal(progress(s),`下轮储存${i}金`);
  }
  const battle=restore(gameReducer(s,{type:"END_TURN"}));assert.equal(battle.phase,"combat");assert.equal(savings(battle),2);assert.equal(battle.players[0].pendingNextTurnGold,other+2);
  s=restore(gameReducer(battle,{type:"CONTINUE"}));assert.equal(s.round,2);assert.equal(s.phase,"recruit");assert.equal(s.players[0].gold,4+other+2);
  assert.equal(s.players[0].pendingNextTurnGold,0);assert.equal(savings(s),0);assert.equal(progress(s),"下轮储存0金");
 }
});
test("Gallywix printed rule clean; dynamic text uses only dedicated native counter",()=>{
 const d=getHeroPowerDefinition(POWER);assert.equal(d.name,"理财之道");assert.equal(d.description,"在你出售一个随从后，下回合获得1枚铸币。");
 for(const v of [NEW,OLD])for(const n of [0,1,2,12,100])assert.equal(getHeroPowerProgressText(POWER,{smartSavingsGold:n},4,v),`下轮储存${n}金`);
});
