import assert from "node:assert/strict";
import test from "node:test";
import {ACTIVE_TRINKET_DEFINITIONS,createGame,gameReducer,getTrinketDefinition,gameTransitionWithBeetleBandDiagnostics,type BeetleBandReceipt,type GameState,type BoardMinionInstance} from "../lib/game/engine.ts";
import {getMinionDefinition,minionDefinitionsForSeason,type PlayableRosterVersion} from "../lib/game/content.ts";
import {getTrinketAliasKind} from "../lib/game/lobby-systems.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {FROSTLAMP_SEASON_ID as F,FROSTLAMP_V1_SEASON_ID as F1} from "../lib/game/frostlamp-season.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V228_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v228.ts";
import {S15_V229_ROSTER_VERSION as N,S15_LESSER_BEETLE_BAND_ID as L,S15_GREATER_BEETLE_BAND_ID as G,beetleBandRules} from "../lib/game/s15-rotation-v229.ts";
const restore=(s:GameState)=>{const n=normalizePersistedGameState(JSON.parse(JSON.stringify(s)));assert.ok(n);return n as GameState;};
const def=(id:string)=>{const d=ACTIVE_TRINKET_DEFINITIONS.find(t=>t.cardId===id);assert.ok(d);return d;};
function fixture(v:PlayableRosterVersion):GameState{
 const s=createGame(2654435766,1000,F,v);assert.ok(s.activeTribes.includes("beast"));
 s.round=9;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
 for(const p of s.players){p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.board=[];p.hand=[];p.shop=[];p.freeRefreshes=0;p.gold=50;p.tavernTier=6;}
 return s;
}
function acquire(s:GameState,cardId:string,gold:number,seat=0){
 const t=ACTIVE_TRINKET_DEFINITIONS.find(x=>x.cardId===cardId)!;const p=s.players[seat];s.humanPlayerId=p.id;p.gold=gold;
 s.pendingInteraction={kind:"trinketChoice",interactionId:"r270-"+cardId,playerId:p.id,sourceInstanceId:"r270-portrait-control",trinketTier:t.tier,optionIds:[t.id]};
 return gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:t.id});
}
function minion(
  definitionId: string,
  instanceId: string,
  overrides: Partial<BoardMinionInstance> = {},
): BoardMinionInstance {
  const definition = getMinionDefinition(definitionId);
  return {
    kind: "minion",
    instanceId,
    definitionId,
    cardId: definition.cardId,
    name: definition.name,
    tier: definition.tier,
    tribe: definition.tribe,
    tribes: [
      ...(definition.tribes ??
        (definition.tribe === "neutral" ? [] : [definition.tribe])),
    ],
    associatedTribes: [...(definition.associatedTribes ?? [])],
    effectSupport: definition.effectSupport ?? "complete",
    sellValue: definition.sellValue ?? 1,
    attack: definition.attack,
    health: definition.health,
    golden: false,
    taunt: definition.taunt === true,
    divineShield: definition.divineShield === true,
    reborn: definition.reborn === true,
    stealth: definition.stealth === true,
    poisonous: definition.poisonous === true,
    venomous: definition.venomous === true,
    windfury: definition.windfury === true,
    cleave: definition.cleave === true,
    alwaysAttacksLowestAttack:
      definition.alwaysAttacksLowestAttack === true,
    description: definition.description,
    whereverAttackBonus: 0,
    whereverHealthBonus: 0,
    astralAutomatonSummoned: false,
    ancientSoulFriendlyDeaths: 0,
    effectCounters: {},
    bloodGemAttack: 0,
    bloodGemHealth: 0,
    temporaryAttack: 0,
    temporaryHealth: 0,
    temporaryTaunt: false,
    temporaryDivineShield: false,
    temporaryCrabDeathrattles: 0,
    temporaryGoldenCrabDeathrattles: 0,
    grantsTripleReward: false,
    poolCopies: 0,
    attachments: [],
    ...overrides,
  };
}




function combat(v:PlayableRosterVersion,bodyCount:number,summoners:number,seat=0){const s=fixture(v);
 for(const [i,p] of s.players.entries()){p.gold=0;p.ghostHand=[];p.spellShop=null;p.additionalSpellShop=[];p.health=i<2?100:0;p.alive=i<2;p.eliminatedRound=undefined;p.tavernTier=3;}
 s.players[seat].board=Array.from({length:bodyCount},(_,i)=>minion(i<summoners?"BG28_300":"BG27_005","r270-body-"+i,{attack:0,health:1,taunt:true,divineShield:false,reborn:false}));
 s.players[seat===0?1:0].board=[minion("BG27_005","r270-wall",{attack:100,health:10000,taunt:true})];return s;
}
function fight(s:GameState){const n=gameReducer(s,{type:"END_TURN"});assert.equal(n.phase,"combat");assert.ok(n.lastBattle);return {n,events:n.lastBattle.events};}
test("v229 only Greater Beetle Band actual 4g/Avenge8, Lesser and every other old/new definition and pool unchanged",()=>{
 for(const season of [undefined,F1,F]){const old=createGame(123,undefined,season,O),now=createGame(123,undefined,season,N);assert.deepEqual(old.pool,now.pool);assert.deepEqual(old.spellPool,now.spellPool);assert.deepEqual(minionDefinitionsForSeason(season,O),minionDefinitionsForSeason(season,N));restore(old);restore(now);}
 for(const d of ACTIVE_TRINKET_DEFINITIONS){const n=getTrinketDefinition(d.id,N),o=getTrinketDefinition(d.id,O);assert.deepEqual(n,d.cardId===G?{...o,cost:4,description:o.description.replace("复仇（7）","复仇（8）")}:o);}
 for(const id of [L,G]){assert.ok(isV170TrinketAvailable(N,id));assert.equal(def(id).tier,id===L?"lesser":"greater");assert.equal(getTrinketDefinition(def(id).id,O).cost,id===L?0:5);}
});
test("all eight actual native controlled seat payments, greater insufficient funds reject",()=>{
 for(const v of [N,O] as const)for(const id of [L,G]){const cost=beetleBandRules(id,v).cost;for(let seat=0;seat<8;seat++){let s=fixture(v);for(const p of s.players)p.isHuman=false;s.players[seat].isHuman=true;s.round=id===L?6:9;s=acquire(s,id,cost,seat);const p=s.players[seat];assert.ok(p.trinketIds.includes(def(id).id));assert.equal(p.gold,0);assert.equal(p.goldSpentThisTurn,cost);restore(s);}
 if(cost){const n=acquire(fixture(v),id,cost-1);assert.equal(n.players[0].gold,cost-1);assert.ok(!n.players[0].trinketIds.includes(def(id).id));assert.equal(n.players[0].goldSpentThisTurn,0);}}
});
test("actual seven death boundary old triggers and new does not; eight threshold and existing Lesser five trigger, exact generated Beetles",()=>{
 for(const v of [N,O] as const)for(const id of [L,G])for(const bodyCount of [3,5,6]){
 let s=combat(v,bodyCount,1);s=acquire(s,id,beetleBandRules(id,v).cost);const {events,n}=fight(s),rule=beetleBandRules(id,v),avenge=events.filter(e=>e.type==="avenge"&&e.actorInstanceId===def(id).id),deaths=events.filter(e=>e.type==="death"&&e.actorPlayerId===s.players[0].id),spawn=events.filter(e=>e.type==="summon"&&e.minion?.definitionId==="live-beetle-token"&&e.targetPlayerId===s.players[0].id);
 assert.equal(avenge.length,Math.floor(deaths.length/rule.threshold));const rawDeaths=bodyCount+2;assert.equal(avenge.length>0,rawDeaths>=rule.threshold);assert.equal(spawn.length,avenge.length*rule.count);
 for(const [i,e] of avenge.entries())assert.equal(deaths.filter(d=>d.index<e.index).length,(i+1)*rule.threshold);
 assert.ok(spawn.every(e=>e.minion?.attack===2&&e.minion.health===2&&e.minion.taunt&&e.minion.poolCopies===0));assert.ok(!n.players[0].board.some(m=>m.definitionId==="live-beetle-token"));restore(n);
 }
});
test("beetle growth bonuses are native, separate combat-local reset and real legal Souvenir copies use independent thresholds",()=>{
 for(const v of [N,O] as const){let s=combat(v,6,1);s.players[0].beetleAttackBonus=3;s.players[0].beetleHealthBonus=4;s=acquire(s,G,beetleBandRules(G,v).cost);let b=fight(s);const summons=b.events.filter(e=>e.type==="summon"&&e.minion?.definitionId==="live-beetle-token");assert.equal(summons.length,2);assert.ok(summons.every(e=>e.minion?.attack===5&&e.minion.health===6&&e.minion.taunt));assert.equal(b.n.players[0].trinketCounters[def(G).id]??0,0);
 const next=gameReducer(b.n,{type:"CONTINUE"});assert.equal(next.phase,"recruit");assert.equal(next.round,s.round+1);const controlled=combat(v,6,1);next.players[0].board=controlled.players[0].board;next.players[1].board=controlled.players[1].board;next.players[0].hand=[];b=fight(next);const secondDeaths=b.events.filter(e=>e.type==="death"&&e.actorPlayerId===next.players[0].id),secondTriggers=b.events.filter(e=>e.type==="avenge"&&e.actorInstanceId===def(G).id);assert.ok(secondTriggers.length>0);assert.equal(secondDeaths.filter(e=>e.index<secondTriggers[0].index).length,beetleBandRules(G,v).threshold);restore(b.n);
 s=combat(v,6,1);s=acquire(s,"BG30_MagicItem_888",50);s=acquire(s,G,beetleBandRules(G,v).cost);const owners=s.players[0].trinketIds.filter(x=>getTrinketDefinition(x,v).cardId===G);assert.equal(owners.length,2);assert.equal(owners.filter(x=>getTrinketAliasKind(x)==="souvenirCopy").length,1);b=fight(s);const triggers=b.events.filter(e=>e.type==="avenge"&&e.actorInstanceId&&owners.includes(e.actorInstanceId));assert.ok(owners.every(id=>triggers.some(e=>e.actorInstanceId===id)));const count=b.events.filter(e=>e.type==="summon"&&e.minion?.definitionId==="live-beetle-token").length;assert.equal(count,triggers.length*2);restore(b.n);
 }
});
test("eliminated ghost uses own local threshold and never persists Beetle Band reward",()=>{
 for(const v of [N,O] as const){let s=fixture(v);for(const p of s.players){p.alive=true;p.health=100;p.isHuman=false;p.ghostHand=[];p.spellShop=null;p.additionalSpellShop=[];p.eliminatedRound=undefined;}
 s.players[3].isHuman=true;s=acquire(s,G,beetleBandRules(G,v).cost,3);const ghost=s.players[3],gid=ghost.id;s.humanPlayerId=s.players[0].id;s.players[0].isHuman=true;ghost.isHuman=false;
 for(const [i,p] of s.players.entries()){p.alive=i<3;p.health=i<3?100:0;p.eliminatedRound=i===3?8:undefined;p.board=i<3?[minion("BG27_005","r270-ghost-wall-"+i,{attack:100,health:10000})]:[];}
 ghost.board=Array.from({length:6},(_,i)=>minion(i===0?"BG28_300":"BG27_005","r270-ghost-body-"+i,{attack:0,health:1,taunt:true,divineShield:false}));const before=JSON.stringify({board:ghost.board,hand:ghost.hand,counters:ghost.trinketCounters});const n=gameReducer(s,{type:"END_TURN"}),b=n.lastRoundBattles.find(x=>x.isGhost&&x.playerBId===gid);assert.ok(b);assert.ok(b.events.some(e=>e.type==="avenge"&&e.actorPlayerId===gid&&e.actorInstanceId===def(G).id));const g=n.players[3];assert.equal(JSON.stringify({board:g.board,hand:g.hand,counters:g.trinketCounters}),before);
 }
});

test("real repeated friendly death cycles and actual capped summon attempts, human observer exact parity",()=>{
 for(const v of [N,O] as const)for(const id of [L,G]){
 let s=combat(v,7,7);s=acquire(s,id,beetleBandRules(id,v).cost);const rows:BeetleBandReceipt[]=[],normal=gameReducer(s,{type:"END_TURN"}),observed=gameTransitionWithBeetleBandDiagnostics(s,{type:"END_TURN"},row=>rows.push(row));assert.equal(observed.accepted,true);assert.deepEqual(observed.state,normal);
 const rule=beetleBandRules(id,v),deaths=rows.filter((x):x is Extract<BeetleBandReceipt,{kind:"death"}>=>x.kind==="death"&&x.cardId===id&&x.seat===s.players[0].id),triggers=deaths.filter(x=>x.triggered),summons=rows.filter((x):x is Extract<BeetleBandReceipt,{kind:"summon"}>=>x.kind==="summon"&&x.cardId===id&&x.seat===s.players[0].id);
 assert.ok(triggers.length>=2);assert.equal(triggers.length,Math.floor(deaths.length/rule.threshold));assert.ok(deaths.every((x,i)=>x.before===i%rule.threshold&&x.after===(i+1)%rule.threshold&&x.threshold===rule.threshold));assert.equal(summons.length,triggers.length*rule.count);assert.equal(summons.filter(x=>x.result==="full").length,id===G?1:0);for(const r of summons){if(r.result==="full"){assert.equal(r.boardBefore,7);assert.equal(r.card,null);}else{assert.ok(r.boardBefore<7&&r.card?.taunt);assert.equal(r.card.poolCopies,0);assert.equal(r.card.attack,2);assert.equal(r.card.health,2);}}
 restore(observed.state);
 }
});
