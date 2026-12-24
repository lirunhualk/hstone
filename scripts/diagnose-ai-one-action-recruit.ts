/** Offline paired, actual-reducer trajectories. No branch evaluation runs in live AI. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
import {getMinionDefinition,S15_V84_ROSTER_VERSION} from "../lib/game/content.ts";
import {advanceHeadlessGame} from "../lib/game/engine.ts";
import {AiTrainingEnvironment,type AiTrainingLegalAction} from "../lib/game/ai-training-environment.ts";
import type {AiTrainingObservation,DeepReadonly} from "../lib/game/ai-training.ts";
import type {GameState,PlayerId} from "../lib/game/types.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";

type PublicAction=Readonly<AiTrainingLegalAction>;
/** Select one legal positive-Gold, non-Magnetic/non-interactive ordinary buy
 * from the public mask and own visible cards alone. Never evaluate outcomes
 * or execute a speculative copy while selecting the action. */
export function chooseVisibleOrdinaryBuy(
  observation:DeepReadonly<AiTrainingObservation>,actions:readonly PublicAction[],
):PublicAction|null{
  const own=observation.own;
  if(observation.public.phase!=="recruit"||observation.public.round<8||
      own.tavernTier<3||own.board.length<5||own.hand.length>7||own.pendingInteraction)return null;
  const owned=new Set([...own.board,...own.hand.filter(c=>c.kind==="minion")].map(c=>c.definitionId));
  const weakest=Math.min(...own.board.map(c=>c.attack+c.health));
  const ranked=actions.flatMap(action=>{
    if(action.type!=="BUY_MINION"||action.source?.zone!=="shop"||
       action.cost?.currency!=="gold"||action.cost.amount<=0)return [];
    const card=own.shop[action.source.index];
    if(!card||owned.has(card.definitionId)||card.golden)return [];
    const def=getMinionDefinition(card.definitionId);
    if(def.magnetic||def.interactiveBattlecry||def.onPlayChoice||
       def.battlecry?.some(e=>e.kind==="damageHero"))return [];
    if(card.attack+card.health<Math.ceil(weakest*1.25))return [];
    return [{action,card}];
  });
  ranked.sort((a,b)=>b.card.tier-a.card.tier||
    (b.card.attack+b.card.health)-(a.card.attack+a.card.health)||
    a.action.cost!.amount-b.action.cost!.amount||a.action.source!.index-b.action.source!.index);
  return ranked[0]?.action??null;
}

function stateSummary(state:GameState,id:PlayerId){
  const p=state.players.find(player=>player.id===id)!;
  return {alive:p.alive,placement:p.placement??null,health:p.health,armor:p.armor,
    boardStats:p.board.reduce((n,c)=>n+c.attack+c.health,0),boardCount:p.board.length,
    handMinions:p.hand.filter(c=>c.kind==="minion").length};
}
function finishHorizon(start:GameState,id:PlayerId,throughRound:number){
  let state=start;
  let fights=0,damageTaken=0,damageDealt=0;
  for(let i=0;i<8;i++){
    if(state.phase==="combat"){
      const b=state.lastRoundBattles.find(b=>b.playerAId===id||!b.isGhost&&b.playerBId===id);
      if(b){
        const a=b.playerAId===id;
        fights++;damageTaken+=a?b.damageToPlayerA:b.damageToPlayerB;
        damageDealt+=a?b.damageToPlayerB:b.damageToPlayerA;
      }
      if(state.round>=throughRound||!state.players.find(p=>p.id===id)!.alive)break;
    }
    if(state.phase==="gameOver")break;
    state=advanceHeadlessGame(state);
  }
  return {round:state.round,phase:state.phase,fights,damageTaken,damageDealt,...stateSummary(state,id)};
}
/** Actual canonical baseline and forced public action + same legacy remainder.
 * All snapshots are used only offline as outcome labels. */
export function measureOneAction(
  state:GameState,seat:number,expectedCombat:GameState,seed:number,
){
  const base=AiTrainingEnvironment.fromHeadlessState(state,seat);
  const observed=base.observe();
  const action=chooseVisibleOrdinaryBuy(observed,base.plannerLegalActions());
  if(!action)return null;
  const selected=observed.own.shop[action.source!.index];
  const initial=structuredClone(state);
  const baseResult=base.completeLegacyRecruitTurn();
  assert.deepEqual(base.snapshotForBenchmark(),expectedCombat,"staged baseline must match canonical real combat");
  const arm=AiTrainingEnvironment.fromHeadlessState(state,seat);
  const armObserved=arm.observe();
  assert.deepEqual(armObserved,observed,"same public pre-action state");
  const armAction=chooseVisibleOrdinaryBuy(armObserved,arm.plannerLegalActions());
  assert.deepEqual(armAction,action,"public action selector is deterministic");
  const alternativeDescriptors=arm.plannerLegalActions().map(({token,...descriptor})=>{void token;return descriptor;});
  const played=arm.step(armAction!.token,{includeLegalActions:false});
  assert.deepEqual(state,initial,"offline branches cannot mutate original game");
  const id=state.players[seat].id;
  const before={seed,round:observed.public.round,seat,profile:getAiStrategyProfile(id).id,
    health:observed.own.health,armor:observed.own.armor,boardCount:observed.own.board.length,
    tier:observed.own.tavernTier,gold:observed.own.gold,handSize:observed.own.hand.length,
    // Preserve only public model features and legal descriptors, never engine
    // snapshots, hidden rival shop/hand, shared pool or RNG.
    decisionFeatures:{observation:observed,alternatives:alternativeDescriptors},
    action:{cardId:selected.cardId,definitionId:selected.definitionId,tier:selected.tier,
      attack:selected.attack,health:selected.health,quote:action.cost!.amount,shopIndex:action.source!.index}};
  if(!played.accepted||played.observation.own.pendingInteraction)
    return {...before,status:played.accepted?"pending":"rejected",randomnessConsumed:played.randomnessConsumed};
  const armResult=arm.completeLegacyRecruitTurn();
  const armCombat=arm.snapshotForBenchmark();
  // The selector sees no outcomes. These fields are offline labels.
  const baselineOwn=expectedCombat.players[seat],candidateOwn=armCombat.players[seat];
  const changed=JSON.stringify({board:baselineOwn.board,hand:baselineOwn.hand,gold:baselineOwn.gold,tier:baselineOwn.tavernTier})!==
    JSON.stringify({board:candidateOwn.board,hand:candidateOwn.hand,gold:candidateOwn.gold,tier:candidateOwn.tavernTier});
  return {...before,status:"complete" as const,randomnessConsumed:played.randomnessConsumed,changed,
    baselineBattle:baseResult.ownBattle,candidateBattle:armResult.ownBattle,
    baseline:finishHorizon(expectedCombat,id,state.round+2),
    candidate:finishHorizon(armCombat,id,state.round+2)};
}

if(import.meta.url===pathToFileURL(process.argv[1]??"").href){
  const argv=process.argv.slice(2);
  const arg=(name:string)=>{const index=argv.indexOf(name);return index<0?NaN:Number(argv[index+1]);};
  const startSeed=arg("--start-seed"),seeds=arg("--seeds");
  if(!Number.isSafeInteger(startSeed)||!Number.isSafeInteger(seeds)||startSeed<1||seeds<1)throw new Error("Provide explicit preregistered --start-seed and --seeds; consumed ranges cannot replay.");
  assertAiBenchmarkSeedAccess({startSeed,seeds});
  const rows:NonNullable<ReturnType<typeof measureOneAction>>[]=[];
  let completed=0,truncated=0,considered=0;
  for(let seed=startSeed;seed<startSeed+seeds;seed++){
    let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V84_ROSTER_VERSION);
    for(let i=0;i<80&&state.phase!=="gameOver";i++){
      const next=advanceHeadlessGame(state);
      if(state.phase==="recruit"&&(state.round===8||state.round===11)){
        const profiles=new Set<string>();
        for(const [seat,p] of state.players.entries()){
          const profile=getAiStrategyProfile(p.id).id;
          if(!p.alive||profiles.has(profile))continue;
          profiles.add(profile);considered++;
          const measured=measureOneAction(state,seat,next,seed);
          if(measured)rows.push(measured);
        }
      }
      state=next;
    }
    if(state.phase==="gameOver")completed++;else truncated++;
    if((seed-startSeed+1)%4===0)console.error(`one-action diagnostic: ${seed-startSeed+1}/${seeds}`);
  }
  const counts=rows.reduce<Record<string,number>>((acc,row)=>({...acc,[row.status]:(acc[row.status]??0)+1}),{});
  console.log(JSON.stringify({rules:aiLateGamePoolIdentity("frostlamp",S15_V84_ROSTER_VERSION),startSeed,seeds,completed,truncated,considered,counts,rows,
    scope:"Offline one preselected public affordable gold buy on rounds 8/11, then actual legacy remainder and at most three fights. No online lookahead, no counterfactual RNG at selection; no policy improvement claimed. Distinguish pending/rejected and no action. No full-game candidate placement estimate.",
    scriptSha256:createHash("sha256").update(readFileSync(new URL(import.meta.url))).digest("hex")},null,2));
  if(truncated)process.exitCode=1;
}
