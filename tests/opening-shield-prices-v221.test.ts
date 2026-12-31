import assert from "node:assert/strict";
import test from "node:test";
import {ACTIVE_TRINKET_DEFINITIONS,createGame,gameReducer,getTrinketDefinition,type GameState,type BoardMinionInstance} from "../lib/game/engine.ts";
import {getMinionDefinition,minionDefinitionsForSeason,type PlayableRosterVersion} from "../lib/game/content.ts";
import {getTrinketAliasKind} from "../lib/game/lobby-systems.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {FROSTLAMP_SEASON_ID as F,FROSTLAMP_V1_SEASON_ID as F1} from "../lib/game/frostlamp-season.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V220_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v220.ts";
import {S15_V221_ROSTER_VERSION as N,S15_HOLY_MALLET_ID as M,S15_PROTECTIVE_RING_ID as R,openingShieldTrinketPrice} from "../lib/game/s15-rotation-v221.ts";
const restore=(s:GameState)=>{const n=normalizePersistedGameState(JSON.parse(JSON.stringify(s)));assert.ok(n);return n as GameState;};
const def=(id:string)=>{const d=ACTIVE_TRINKET_DEFINITIONS.find(t=>t.cardId===id);assert.ok(d);return d;};
function fixture(v:PlayableRosterVersion):GameState{
 const s=Array.from({length:40},(_,i)=>createGame(0x25500+i,1000,F,v)).find(g=>g.activeTribes.includes("pirate")&&g.activeTribes.includes("dragon"));assert.ok(s);
 s.round=9;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
 for(const p of s.players){p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.board=[];p.hand=[];p.shop=[];p.freeRefreshes=0;p.gold=50;p.tavernTier=6;}
 return s;
}
function acquire(s:GameState,cardId:string,gold:number,seat=0){
 const t=ACTIVE_TRINKET_DEFINITIONS.find(x=>x.cardId===cardId)!;const p=s.players[seat];s.humanPlayerId=p.id;p.gold=gold;
 s.pendingInteraction={kind:"trinketChoice",interactionId:"r260-"+cardId,playerId:p.id,sourceInstanceId:"r260-portrait-control",trinketTier:t.tier,optionIds:[t.id]};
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


function battleFixture(v:PlayableRosterVersion,ids:string[]){const s=fixture(v);
 for(const [i,p] of s.players.entries()){p.gold=0;p.ghostHand=[];p.spellShop=null;p.additionalSpellShop=[];p.health=i<2?100:0;p.alive=i<2;}
 s.players[0].board=ids.map((id,i)=>minion(id,"r260-body-"+i,{divineShield:false,attack:1,health:20}));
 s.players[1].board=[minion("BG29_611","r260-wall",{attack:100,health:1000})];return s;}
function fight(s:GameState){const n=gameReducer(s,{type:"END_TURN"});assert.equal(n.phase,"combat");assert.ok(n.lastBattle);return {n,events:n.lastBattle.events};}
test("v221 prices only; current legal Lesser/Greater; exact legacy pools and all other definitions",()=>{
 for(const season of [undefined,F1,F]){const old=createGame(123,undefined,season,O),now=createGame(123,undefined,season,N);assert.deepEqual(old.pool,now.pool);assert.deepEqual(old.spellPool,now.spellPool);assert.deepEqual(minionDefinitionsForSeason(season,O),minionDefinitionsForSeason(season,N));restore(old);restore(now);}
 for(const d of ACTIVE_TRINKET_DEFINITIONS){const n=getTrinketDefinition(d.id,N),o=getTrinketDefinition(d.id,O);assert.deepEqual(n,d.cardId===M||d.cardId===R?{...o,cost:openingShieldTrinketPrice(d.cardId,N)}:o);}
 assert.equal(def(M).tier,"lesser");assert.equal(def(R).tier,"greater");for(const id of [M,R])assert.ok(isV170TrinketAvailable(N,id));assert.equal(getTrinketDefinition(def(M).id,O).cost,1);assert.equal(getTrinketDefinition(def(R).id,O).cost,3);
});
test("real choice payment and failed insufficient funds for all eight physical controlled seats",()=>{
 for(const v of [N,O] as const)for(const id of [M,R]){const cost=openingShieldTrinketPrice(id,v);
  for(let seat=0;seat<8;seat++){let s=fixture(v);for(const p of s.players)p.isHuman=false;s.players[seat].isHuman=true;s=acquire(s,id,cost,seat);const p=s.players[seat];assert.ok(p.trinketIds.includes(def(id).id));assert.equal(p.gold,0);assert.equal(p.goldSpentThisTurn,cost);restore(s);}
  if(cost){const n=acquire(fixture(v),id,cost-1);assert.equal(n.players[0].gold,cost-1);assert.ok(!n.players[0].trinketIds.includes(def(id).id));}
 }
});
test("native Mallet real physical edges, singleton de-duplicate, no shield persistence on ordinary minions",()=>{
 for(const v of [N,O] as const)for(const ids of [["BG26_817"],["BG26_817","BG25_001","BG27_005"]]){
  let s=battleFixture(v,ids);s=acquire(s,M,openingShieldTrinketPrice(M,v));const {n,events}=fight(s),buffs=events.filter(e=>e.type==="buff"&&e.actorInstanceId===def(M).id);
  assert.deepEqual(buffs.map(e=>e.targetInstanceId),[...new Set(["r260-body-0","r260-body-"+(ids.length-1)])]);assert.ok(buffs.every(e=>e.minion?.divineShield===true&&!e.retained));assert.ok(n.players[0].board.every(m=>!m.divineShield));restore(n);
 }
});
test("native Ring random four distinct Pirates including eligible dual-type, excludes non-Pirate and no retention",()=>{
 for(const v of [N,O] as const)for(const ids of [["BG27_005","BG25_001"],["BG27_005","BG26_817","BG33_822","BG33_825","s15-BG37_238","BG25_001"]]){
  let s=battleFixture(v,ids);s=acquire(s,R,openingShieldTrinketPrice(R,v));const {n,events}=fight(s),buffs=events.filter(e=>e.type==="buff"&&e.actorInstanceId===def(R).id);
  assert.equal(buffs.length,Math.min(4,ids.length-1));assert.equal(new Set(buffs.map(e=>e.targetInstanceId)).size,buffs.length);assert.ok(buffs.every(e=>e.targetInstanceId!=="r260-body-"+(ids.length-1)&&e.minion?.divineShield===true&&!e.retained));if(ids.length===2)assert.equal(buffs[0].targetInstanceId,"r260-body-0");assert.ok(n.players[0].board.every(m=>!m.divineShield));restore(n);
 }
});
test("actual Greater Ring Souvenir duplicate triggers individually; real Lesser Mallet Cube free alias",()=>{
 for(const v of [N,O] as const){
  let s=battleFixture(v,["BG27_005","BG26_817","BG33_822","BG33_825","s15-BG37_238","BG25_001"]);s=acquire(s,"BG30_MagicItem_888",100);s=acquire(s,R,openingShieldTrinketPrice(R,v));const owners=s.players[0].trinketIds.filter(id=>getTrinketDefinition(id,v).cardId===R);assert.equal(owners.length,2);assert.equal(owners.filter(id=>getTrinketAliasKind(id)==="souvenirCopy").length,1);
  const {n,events}=fight(s);for(const id of owners){const buffs=events.filter(e=>e.type==="buff"&&e.actorInstanceId===id);assert.equal(buffs.length,4);assert.equal(new Set(buffs.map(e=>e.targetInstanceId)).size,4);}restore(n);
  let found:GameState|undefined;const eligible=battleFixture(v,["BG27_005","BG25_001"]);eligible.round=6;eligible.lobbySystemsEnabled=true;eligible.systemEventId="system-event-sandglass";
  for(let i=1;i<=256;i++){const q=structuredClone(eligible);q.rngState=Math.imul(i,0x9e3779b1)>>>0;const n=acquire(q,"BG30_MagicItem_703",50);if(n.pendingInteraction?.kind==="trinketChoice"&&n.pendingInteraction.optionIds.includes(def(M).id)){found=n;break;}}
  assert.ok(found?.pendingInteraction?.kind==="trinketChoice");const before=found.players[0].gold;const aliased=gameReducer(found,{type:"RESOLVE_INTERACTION",interactionId:found.pendingInteraction.interactionId,optionInstanceId:def(M).id});assert.equal(aliased.players[0].gold,before);const alias=aliased.players[0].trinketIds.find(id=>getTrinketAliasKind(id)==="mysteryCubeReplacement");assert.ok(alias);assert.equal(getTrinketDefinition(alias,v).cardId,M);restore(aliased);
 }
});
