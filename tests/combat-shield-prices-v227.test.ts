import assert from "node:assert/strict";
import test from "node:test";
import {ACTIVE_TRINKET_DEFINITIONS,createGame,gameReducer,getTrinketDefinition,type GameState,type BoardMinionInstance} from "../lib/game/engine.ts";
import {getMinionDefinition,minionDefinitionsForSeason,type PlayableRosterVersion} from "../lib/game/content.ts";
import {getTrinketAliasKind} from "../lib/game/lobby-systems.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {FROSTLAMP_SEASON_ID as F,FROSTLAMP_V1_SEASON_ID as F1} from "../lib/game/frostlamp-season.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V226_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v226.ts";
import {S15_V227_ROSTER_VERSION as N,S15_REINFORCED_SHIELD_ID as R,S15_FAERIE_DRAGON_SCALE_ID as D,combatShieldTrinketPrice} from "../lib/game/s15-rotation-v227.ts";
const restore=(s:GameState)=>{const n=normalizePersistedGameState(JSON.parse(JSON.stringify(s)));assert.ok(n);return n as GameState;};
const def=(id:string)=>{const d=ACTIVE_TRINKET_DEFINITIONS.find(t=>t.cardId===id);assert.ok(d);return d;};
function fixture(v:PlayableRosterVersion):GameState{
 const s=createGame(2654435761,1000,F,v);assert.ok(s.activeTribes.includes("dragon"));
 s.round=9;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
 for(const p of s.players){p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.board=[];p.hand=[];p.shop=[];p.freeRefreshes=0;p.gold=50;p.tavernTier=6;}
 return s;
}
function acquire(s:GameState,cardId:string,gold:number,seat=0){
 const t=ACTIVE_TRINKET_DEFINITIONS.find(x=>x.cardId===cardId)!;const p=s.players[seat];s.humanPlayerId=p.id;p.gold=gold;
 s.pendingInteraction={kind:"trinketChoice",interactionId:"r268-"+cardId,playerId:p.id,sourceInstanceId:"r268-portrait-control",trinketTier:t.tier,optionIds:[t.id]};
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



function combat(v:PlayableRosterVersion,cardId:string,seat=0){
 const s=fixture(v);for(const [i,p] of s.players.entries()){p.gold=0;p.ghostHand=[];p.spellShop=null;p.additionalSpellShop=[];p.health=i<2?100:0;p.alive=i<2;p.eliminatedRound=undefined;p.tavernTier=3;}
 s.players[seat].board=cardId===D?[minion("murloc-tidehunter","r268-dragon",{tribe:"dragon",tribes:["dragon","beast"],attack:1,health:100,windfury:true,divineShield:true}),minion("murloc-tidehunter","r268-nondragon",{attack:0,health:100})]:[minion("rat-pack","r268-pack",{attack:7,health:1})];
 s.players[seat===0?1:0].board=[minion("murloc-tidehunter","r268-wall",{attack:cardId===D?1:100,health:10000})];return s;
}
function fight(s:GameState){const n=gameReducer(s,{type:"END_TURN"});assert.equal(n.phase,"combat");assert.ok(n.lastBattle);return {n,events:n.lastBattle.events};}
test("v227 only two active greater prices, exact old definitions and pools",()=>{
 for(const season of [undefined,F1,F]){const old=createGame(123,undefined,season,O),now=createGame(123,undefined,season,N);assert.deepEqual(old.pool,now.pool);assert.deepEqual(old.spellPool,now.spellPool);assert.deepEqual(minionDefinitionsForSeason(season,O),minionDefinitionsForSeason(season,N));restore(old);restore(now);}
 for(const d of ACTIVE_TRINKET_DEFINITIONS){const n=getTrinketDefinition(d.id,N),o=getTrinketDefinition(d.id,O);assert.deepEqual(n,d.cardId===D||d.cardId===R?{...o,cost:d.cardId===R?1:4}:o);}
 for(const id of [D,R]){assert.ok(isV170TrinketAvailable(N,id));assert.equal(def(id).tier,"greater");assert.equal(getTrinketDefinition(def(id).id,O).cost,3);}
});
test("actual legal payments all eight controlled seats and insufficient price rejects without consuming",()=>{
 for(const v of [N,O] as const)for(const id of [D,R]){const cost=combatShieldTrinketPrice(id,v);for(let seat=0;seat<8;seat++){let s=fixture(v);for(const p of s.players)p.isHuman=false;s.players[seat].isHuman=true;s=acquire(s,id,cost,seat);const p=s.players[seat];assert.ok(p.trinketIds.includes(def(id).id));assert.equal(p.gold,0);assert.equal(p.goldSpentThisTurn,cost);restore(s);}
 const n=acquire(fixture(v),id,cost-1);assert.equal(n.players[0].gold,cost-1);assert.ok(!n.players[0].trinketIds.includes(def(id).id));assert.equal(n.players[0].goldSpentThisTurn,0);}
});
test("actual new shields from summon five or friendly dragon attacks three, shield starts true and enemy/non-dragon cannot spend",()=>{
 for(const v of [N,O] as const)for(const id of [D,R]){
 let s=combat(v,id);s=acquire(s,id,combatShieldTrinketPrice(id,v));const {n,events}=fight(s),buffs=events.filter(e=>e.type==="buff"&&e.actorInstanceId===def(id).id);
 assert.equal(buffs.length,id===D?3:5);assert.ok(buffs.every(e=>e.minion?.divineShield&&e.actorPlayerId===s.players[0].id&&e.targetPlayerId===s.players[0].id));
 if(id===D){assert.ok(buffs.every(e=>e.targetInstanceId==="r268-dragon"));const first=events.find(e=>e.type==="attack"&&e.actorInstanceId==="r268-dragon");assert.ok(first&&buffs[0].index>first.index);}
 else for(const e of buffs){assert.ok(events.find(x=>x.type==="summon"&&x.minion?.instanceId===e.targetInstanceId&&x.index<e.index));}
 restore(n);
 }
});
test("real Souvenir Stand copies separately grant subsequent new shields, not repeat a currently shielded target",()=>{
 for(const v of [N,O] as const)for(const id of [D,R]){let s=combat(v,id);s=acquire(s,"BG30_MagicItem_888",100);s=acquire(s,id,combatShieldTrinketPrice(id,v));const owners=s.players[0].trinketIds.filter(x=>getTrinketDefinition(x,v).cardId===id);assert.equal(owners.length,2);assert.equal(owners.filter(x=>getTrinketAliasKind(x)==="souvenirCopy").length,1);
 const {n,events}=fight(s),buffs=events.filter(e=>e.type==="buff"&&e.actorInstanceId&&owners.includes(e.actorInstanceId));assert.deepEqual(owners.map(x=>buffs.filter(e=>e.actorInstanceId===x).length),id===D?[3,3]:[5,2]);assert.ok(buffs.every(e=>e.minion?.divineShield));restore(n);}
});
test("actual ghost local shields do not write back former owner board and counters",()=>{
 for(const v of [N,O] as const)for(const id of [D,R]){
 let s=fixture(v);for(const p of s.players){p.alive=true;p.health=100;p.isHuman=false;p.ghostHand=[];p.spellShop=null;p.additionalSpellShop=[];p.eliminatedRound=undefined;}
 s.players[3].isHuman=true;s=acquire(s,id,combatShieldTrinketPrice(id,v),3);const ghost=s.players[3],ghostId=ghost.id;s.humanPlayerId=s.players[0].id;s.players[0].isHuman=true;ghost.isHuman=false;
 for(const [i,p] of s.players.entries()){p.alive=i<3;p.health=i<3?100:0;p.eliminatedRound=i===3?8:undefined;p.board=i<3?[minion("murloc-tidehunter","r268-live-"+i,{attack:id===D?1:100,health:1000})]:[];}
 ghost.board=id===D?[minion("murloc-tidehunter","r268-ghost-dragon",{tribe:"dragon",tribes:["dragon"],attack:1,health:100,windfury:true,divineShield:false})]:[minion("rat-pack","r268-ghost-pack",{attack:7,health:1})];
 const before=JSON.stringify({board:ghost.board,hand:ghost.hand,counters:ghost.trinketCounters});const n=gameReducer(s,{type:"END_TURN"}),b=n.lastRoundBattles.find(x=>x.isGhost&&x.playerBId===ghostId);assert.ok(b);assert.ok(b.events.some(e=>e.type==="buff"&&e.actorPlayerId===ghostId&&e.actorInstanceId===def(id).id&&e.minion?.divineShield));const g=n.players[3];assert.equal(JSON.stringify({board:g.board,hand:g.hand,counters:g.trinketCounters}),before);
 }
});
