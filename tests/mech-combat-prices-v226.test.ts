import assert from "node:assert/strict";
import test from "node:test";
import {ACTIVE_TRINKET_DEFINITIONS,createGame,gameReducer,getTrinketDefinition,type GameState,type BoardMinionInstance,getTavernSpellDefinition,type TavernSpellInstance} from "../lib/game/engine.ts";
import {getMinionDefinition,minionDefinitionsForSeason,type PlayableRosterVersion} from "../lib/game/content.ts";
import {getTrinketAliasKind} from "../lib/game/lobby-systems.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {FROSTLAMP_SEASON_ID as F,FROSTLAMP_V1_SEASON_ID as F1} from "../lib/game/frostlamp-season.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V225_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v225.ts";
import {S15_V226_ROSTER_VERSION as N,S15_AUTOMATON_PORTRAIT_ID as M,S15_FRIDGE_MAGNET_ID as R,S15_AUTOMATON_PORTRAIT_TEXT,mechCombatTrinketPrice} from "../lib/game/s15-rotation-v226.ts";
const restore=(s:GameState)=>{const n=normalizePersistedGameState(JSON.parse(JSON.stringify(s)));assert.ok(n);return n as GameState;};
const def=(id:string)=>{const d=ACTIVE_TRINKET_DEFINITIONS.find(t=>t.cardId===id);assert.ok(d);return d;};
function fixture(v:PlayableRosterVersion):GameState{
 const s=createGame(2654435761,1000,F,v);assert.ok(s.activeTribes.includes("mech"));
 s.round=9;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
 for(const p of s.players){p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.board=[];p.hand=[];p.shop=[];p.freeRefreshes=0;p.gold=50;p.tavernTier=6;}
 return s;
}
function acquire(s:GameState,cardId:string,gold:number,seat=0){
 const t=ACTIVE_TRINKET_DEFINITIONS.find(x=>x.cardId===cardId)!;const p=s.players[seat];s.humanPlayerId=p.id;p.gold=gold;
 s.pendingInteraction={kind:"trinketChoice",interactionId:"r265-"+cardId,playerId:p.id,sourceInstanceId:"r265-portrait-control",trinketTier:t.tier,optionIds:[t.id]};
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


import {S15_AUTOMATON_ID} from "../lib/game/s15-rotation-v63.ts";

function battleFixture(v:PlayableRosterVersion,count:number,full=false){const s=fixture(v);
 for(const [i,p] of s.players.entries()){p.gold=0;p.ghostHand=[];p.spellShop=null;p.additionalSpellShop=[];p.health=i<2?100:0;p.alive=i<2;p.eliminatedRound=undefined;p.tavernTier=3;}
 s.players[0].board=Array.from({length:count},(_,i)=>minion("BG35_801","r265-victim-"+i,{attack:0,health:full&&i>0?100:1,taunt:i===0||!full,divineShield:false}));
 s.players[1].board=[minion("BG29_611","r265-wall",{attack:100,health:1000})];return s;
}
function fight(s:GameState){const n=gameReducer(s,{type:"END_TURN"});assert.equal(n.phase,"combat");assert.ok(n.lastBattle);return {n,events:n.lastBattle.events};}
function filler(s:GameState,count:number){const d=getTavernSpellDefinition("tavern-spell-tavern-coin");for(let i=0;i<count;i++){const card:TavernSpellInstance={kind:"tavernSpell",instanceId:"r265-filler-"+i,definitionId:d.id,cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target};s.players[0].hand.push(card);}}
test("v226 exact two fees and corrected Automaton text only; active and old unchanged pools",()=>{
 for(const season of [undefined,F1,F]){const old=createGame(123,undefined,season,O),now=createGame(123,undefined,season,N);assert.deepEqual(old.pool,now.pool);assert.deepEqual(old.spellPool,now.spellPool);assert.deepEqual(minionDefinitionsForSeason(season,O),minionDefinitionsForSeason(season,N));restore(old);restore(now);}
 for(const d of ACTIVE_TRINKET_DEFINITIONS){const n=getTrinketDefinition(d.id,N),o=getTrinketDefinition(d.id,O);assert.deepEqual(n,d.cardId===M||d.cardId===R?{...o,cost:0,...(d.cardId===M?{description:S15_AUTOMATON_PORTRAIT_TEXT}:{})}:o);}
 for(const id of [M,R]){assert.ok(isV170TrinketAvailable(N,id));assert.equal(def(id).tier,id===M?"lesser":"greater");assert.equal(getTrinketDefinition(def(id).id,O).cost,id===M?1:4);}
 assert.match(getTrinketDefinition(def(M).id,O).description,/战斗开始时/);
});
test("actual legal choice fees in all eight controlled seats, failed old payment no acquisition",()=>{
 for(const v of [N,O] as const)for(const id of [M,R]){const cost=mechCombatTrinketPrice(id,v);for(let seat=0;seat<8;seat++){let s=fixture(v);for(const p of s.players)p.isHuman=false;s.players[seat].isHuman=true;s.round=id===M?6:9;s=acquire(s,id,cost,seat);const p=s.players[seat];assert.ok(p.trinketIds.includes(def(id).id));assert.equal(p.gold,0);assert.equal(p.goldSpentThisTurn,cost);restore(s);}
 if(cost){const n=acquire(fixture(v),id,cost-1);assert.equal(n.players[0].gold,cost-1);assert.ok(!n.players[0].trinketIds.includes(def(id).id));}}
});
test("Automaton opens exactly one slot at open start or after first actual friendly death, no second summon",()=>{
 for(const v of [N,O] as const)for(const count of [1,7]){
 let s=battleFixture(v,count,count===7);s=acquire(s,M,mechCombatTrinketPrice(M,v));const {n,events}=fight(s),armed=events.filter(e=>e.type==="startOfCombat"&&e.actorInstanceId===def(M).id),triggers=events.filter(e=>e.type==="trigger"&&e.actorInstanceId===def(M).id),summons=events.filter(e=>e.type==="summon"&&e.minion?.definitionId===S15_AUTOMATON_ID&&e.targetPlayerId===s.players[0].id);
 assert.equal(armed.length,1);assert.equal(triggers.length,1);assert.equal(summons.length,1);assert.ok(triggers[0].index>armed[0].index);assert.ok(summons[0].index>triggers[0].index);if(count===7)assert.ok(triggers[0].index>events.find(e=>e.type==="death"&&e.actorInstanceId==="r265-victim-0")!.index);else{const first=events.find(e=>e.type==="attack");if(first)assert.ok(summons[0].index<first.index);}assert.ok(!n.players[0].board.some(m=>m.definitionId===S15_AUTOMATON_ID));restore(n);
 }
});
test("Fridge real local Avenge3, repeated six deaths, actual typed reward tier/zero pool, full hand and duplicate independently",()=>{
 for(const v of [N,O] as const)for(const count of [2,3,6])for(const hand of [0,10]){
 let s=battleFixture(v,count);filler(s,hand);s=acquire(s,R,mechCombatTrinketPrice(R,v));const before={...s.pool},{n,events}=fight(s),avenges=events.filter(e=>e.type==="avenge"&&e.actorInstanceId===def(R).id),rewards=events.filter(e=>e.type==="cardGain"&&e.actorInstanceId===def(R).id);assert.equal(avenges.length,Math.floor(count/3));assert.equal(rewards.length,avenges.length);assert.ok(rewards.every(e=>e.cardGainResult===(hand?"handFull":"added")));const gained=n.players[0].hand.filter(c=>c.kind==="minion");assert.equal(gained.length,hand?0:avenges.length);for(const c of gained){assert.ok(getMinionDefinition(c.definitionId).magnetic);assert.ok(c.tier<=3);assert.equal(c.poolCopies,0);assert.equal(n.pool[c.definitionId],before[c.definitionId]);}restore(n);
 }
 for(const v of [N,O] as const){let s=battleFixture(v,3);s=acquire(s,"BG30_MagicItem_888",100);s=acquire(s,R,mechCombatTrinketPrice(R,v));const owners=s.players[0].trinketIds.filter(id=>getTrinketDefinition(id,v).cardId===R);assert.equal(owners.length,2);assert.equal(owners.filter(id=>getTrinketAliasKind(id)==="souvenirCopy").length,1);const {events,n}=fight(s);assert.equal(events.filter(e=>e.type==="avenge"&&e.actorInstanceId&&owners.includes(e.actorInstanceId)).length,2);assert.equal(n.players[0].hand.filter(c=>c.kind==="minion").length,2);restore(n);}
});
test("actual paid then eliminated ghost Fridge local death trigger without persistent grant, Automaton local summoning",()=>{
 for(const v of [N,O] as const)for(const id of [M,R]){
 let s=fixture(v);for(const p of s.players){p.alive=true;p.health=100;p.isHuman=false;p.ghostHand=[];p.spellShop=null;p.additionalSpellShop=[];p.eliminatedRound=undefined;}s.players[3].isHuman=true;s=acquire(s,id,mechCombatTrinketPrice(id,v),3);const ghostId=s.players[3].id;s.humanPlayerId=s.players[0].id;s.players[0].isHuman=true;s.players[3].isHuman=false;
 for(const [i,p] of s.players.entries()){p.alive=i<3;p.health=i<3?100:0;p.eliminatedRound=i===3?8:undefined;p.board=i<3?[minion("BG29_611","r265-live-"+i,{attack:100,health:1000})]:[];}
 const ghost=s.players[3];ghost.board=Array.from({length:3},(_,i)=>minion("BG35_801","r265-ghost-body-"+i,{attack:0,health:1,taunt:true,divineShield:false}));const oldBoard=JSON.stringify(ghost.board),oldHand=JSON.stringify(ghost.hand),oldCounters=JSON.stringify(ghost.trinketCounters);
 const n=gameReducer(s,{type:"END_TURN"}),battle=n.lastRoundBattles.find(b=>b.isGhost&&b.playerBId===ghostId);assert.ok(battle);if(id===M){assert.equal(battle.events.filter(e=>e.type==="summon"&&e.targetPlayerId===ghostId&&e.minion?.definitionId===S15_AUTOMATON_ID).length,1);}else{assert.equal(battle.events.filter(e=>e.type==="avenge"&&e.actorPlayerId===ghostId&&e.actorInstanceId===def(R).id).length,1);assert.equal(battle.events.filter(e=>e.type==="cardGain"&&e.actorInstanceId===def(R).id).length,0);}assert.equal(JSON.stringify(n.players[3].board),oldBoard);assert.equal(JSON.stringify(n.players[3].hand),oldHand);assert.equal(JSON.stringify(n.players[3].trinketCounters),oldCounters);
 }
});
test("no opening slot ever and enemy-only deaths do not synthesize trinket triggers",()=>{
 for(const v of [N,O] as const){
  let s=battleFixture(v,7,true);s.players[1].board[0].attack=0;s.players[0].board.forEach(m=>{m.attack=0;m.health=1000;});s=acquire(s,M,mechCombatTrinketPrice(M,v));let b=fight(s);assert.equal(b.events.filter(e=>e.type==="startOfCombat"&&e.actorInstanceId===def(M).id).length,1);assert.equal(b.events.filter(e=>e.type==="trigger"&&e.actorInstanceId===def(M).id).length,0);assert.equal(b.events.filter(e=>e.type==="summon"&&e.minion?.definitionId===S15_AUTOMATON_ID).length,0);
  s=battleFixture(v,1);s.players[0].board[0].attack=100;s.players[0].board[0].health=1000;s.players[1].board=Array.from({length:3},(_,i)=>minion("BG35_801","r265-enemy-only-"+i,{attack:0,health:1,taunt:true}));s=acquire(s,R,mechCombatTrinketPrice(R,v));b=fight(s);assert.equal(b.events.filter(e=>e.type==="death"&&e.actorPlayerId===s.players[1].id).length,3);assert.equal(b.events.filter(e=>e.type==="avenge"&&e.actorInstanceId===def(R).id).length,0);assert.equal(b.n.players[0].hand.length,0);
 }
});
