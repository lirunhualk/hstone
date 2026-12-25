import assert from "node:assert/strict";
import test from "node:test";
import {getMinionDefinition,LIVE_ROSTER_VERSION} from "../lib/game/content.ts";
import {createGame,type BoardMinionInstance} from "../lib/game/engine.ts";
import {FROSTLAMP_SEASON_ID} from "../lib/game/frostlamp-season.ts";
import {AiTrainingEnvironment,type AiTrainingLegalAction} from "../lib/game/ai-training-environment.ts";
import {executeChain,selectHighTierGrowthChain,directGrowth} from "../scripts/diagnose-ai-high-tier-growth-chain-v1.ts";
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
    tribes: [...(definition.tribes ?? [])],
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
    alwaysAttacksLowestAttack: definition.alwaysAttacksLowestAttack === true,
    description: definition.description,
    effectCounters: {},
    bloodGemAttack: 0,
    bloodGemHealth: 0,
    suppressedBloodGemAttack: 0,
    suppressedBloodGemHealth: 0,
    temporaryAttack: 0,
    temporaryHealth: 0,
    temporaryTaunt: false,
    temporaryDivineShield: false,
    temporaryVenomous: false,
    temporaryCrabDeathrattles: 0,
    temporaryGoldenCrabDeathrattles: 0,
    crabDeathrattles: 0,
    goldenCrabDeathrattles: 0,
    grantsTripleReward: false,
    poolCopies: 0,
    attachments: [],
    ...overrides,
  };
}


function fixture(){
  const state=createGame(0x9310,40,FROSTLAMP_SEASON_ID,LIVE_ROSTER_VERSION);
  state.round=12;state.lobbySystemsEnabled=false;state.systemEventId=null;
  for(const p of state.players){
    p.isHuman=false;p.gold=0;p.board=[];p.hand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.trinketIds=[];p.heroPowerId=null;
  }
  const p=state.players[1];p.gold=6;p.tavernTier=5;
  p.board=[minion("BG27_002","filler"),...["BG25_001","BG24_009","BG26_146","BG28_300","BG29_611","BG31_330"].map((id,i)=>minion(id,"other-"+i,{attack:30,health:30}))];
  p.shop=[minion("lightfang-enforcer","offer")];
  return AiTrainingEnvironment.fromHeadlessState(state,1);
}
test("high-tier chain acquires an actual legal growth engine before sale and play",()=>{
  const env=fixture(),o=env.observe(),actions=env.legalActions(),plan=selectHighTierGrowthChain(o,actions);
  assert.ok(plan);assert.equal(plan.incoming,"lightfang-enforcer");assert.equal(plan.outgoing,"BG27_002");
  const row:{actions:Readonly<AiTrainingLegalAction>[];stopped:string|null;actualRandomActions:number}={actions:[],stopped:null,actualRandomActions:0};
  executeChain(env,plan,actions,row);
  assert.deepEqual(row.actions.map(a=>a.type),["BUY_MINION","SELL_MINION","PLAY_HAND_CARD"]);
  assert.equal(row.stopped,null);
  const after=env.observe();
  assert.equal(after.own.board.length,7);assert.ok(after.own.board.some(c=>c.definitionId==="lightfang-enforcer"));
  assert.ok(!after.own.board.some(c=>c.definitionId==="BG27_002"));
  assert.equal(after.own.gold,4);
  assert.ok(env.completeLegacyRecruitTurn().accepted);
});
test("high-tier selection excludes unpayable, keyworded, duplicated or unsupported swaps",()=>{
  const env=fixture(),o=structuredClone(env.observe()),actions=env.legalActions();
  assert.equal(selectHighTierGrowthChain(o,actions.filter(a=>a.type!=="BUY_MINION")),null);
  const shield={...o,own:{...o.own,board:o.own.board.map((c,i)=>i===0?{...c,divineShield:true}:c)}};
  assert.equal(selectHighTierGrowthChain(shield,actions),null);
  const duplicate={...o,own:{...o.own,hand:[o.own.board[0]]}};
  assert.equal(selectHighTierGrowthChain(duplicate,actions),null);
  assert.deepEqual(directGrowth(o.own,o.own.board[0],o.own.board),{attack:0,health:0});
  const huge={...o,own:{...o.own,board:o.own.board.map((c,i)=>i===0?{...c,attack:999,health:999}:c)}};
  assert.equal(selectHighTierGrowthChain(huge,actions),null);
});
