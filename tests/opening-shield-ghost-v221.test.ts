import assert from "node:assert/strict";
import test from "node:test";
import {ACTIVE_TRINKET_DEFINITIONS,createGame,gameReducer,getTrinketDefinition,type BoardMinionInstance} from "../lib/game/engine.ts";
import {getMinionDefinition} from "../lib/game/content.ts";
import {S15_V220_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v220.ts";
import {S15_V221_ROSTER_VERSION as N,S15_HOLY_MALLET_ID as M,S15_PROTECTIVE_RING_ID as R,openingShieldTrinketPrice} from "../lib/game/s15-rotation-v221.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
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



test("actual paid then eliminated Mallet/Ring owner grants combat-local ghost shields without persistent writeback",()=>{
 for(const v of [N,O] as const)for(const cardId of [M,R]){
  let s=Array.from({length:40},(_,i)=>createGame(0x25500+i,1000,F,v)).find(g=>g.activeTribes.includes("dragon")&&g.activeTribes.includes("pirate"));assert.ok(s);s.round=9;s.lobbySystemsEnabled=false;s.pendingInteraction=null;s.systemEventId=null;
  for(const p of s.players){p.heroPowerId=null;p.heroPowerCounters={};p.gold=0;p.hand=[];p.ghostHand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.board=[];p.trinketIds=[];p.trinketCounters={};p.alive=true;p.health=100;p.eliminatedRound=undefined;p.isHuman=false;}
  const d=ACTIVE_TRINKET_DEFINITIONS.find(x=>x.cardId===cardId);assert.ok(d);const ghostId=s.players[3].id;s.humanPlayerId=ghostId;s.players[3].isHuman=true;s.players[3].gold=openingShieldTrinketPrice(cardId,v);
  s.pendingInteraction={kind:"trinketChoice",interactionId:"r260-ghost-choice",playerId:ghostId,sourceInstanceId:"r260-ghost",trinketTier:d.tier,optionIds:[d.id]};
  s=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:d.id});assert.ok(s.players[3].trinketIds.includes(d.id));assert.equal(s.players[3].gold,0);assert.equal(s.players[3].goldSpentThisTurn,openingShieldTrinketPrice(cardId,v));assert.equal(getTrinketDefinition(d.id,v).cost,openingShieldTrinketPrice(cardId,v));
  s.humanPlayerId=s.players[0].id;s.players[0].isHuman=true;s.players[3].isHuman=false;
  for(const [i,p] of s.players.entries()){p.alive=i<3;p.health=i<3?100:0;p.eliminatedRound=i===3?8:undefined;p.board=i<3?[minion("BG29_611","r260-live-"+i,{attack:100,health:1000})]:[];}
  const ghost=s.players[3];ghost.board=["BG27_005","BG25_001","BG26_817"].map((id,i)=>minion(id,"r260-ghost-body-"+i,{divineShield:false,attack:1,health:20}));const before=JSON.stringify(ghost.board);
  const combat=gameReducer(s,{type:"END_TURN"}),battle=combat.lastRoundBattles.find(b=>b.isGhost&&b.playerBId===ghostId);assert.ok(battle);
  const buffs=battle.events.filter(e=>e.type==="buff"&&e.actorInstanceId===d.id&&e.actorPlayerId===ghostId);assert.equal(buffs.length,2);assert.ok(buffs.every(e=>e.minion?.divineShield===true&&!e.retained));assert.deepEqual(new Set(buffs.map(e=>e.targetInstanceId)),new Set(["r260-ghost-body-0","r260-ghost-body-2"]));assert.equal(JSON.stringify(combat.players[3].board),before);
 }
});
