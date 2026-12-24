/** Offline label collection for a predeclared visible two-action prefix. No deployment or inference-time lookahead. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,readdirSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {getAiStrategyProfile,AI_POLICY_VERSION} from "../lib/game/ai.ts";
import {getMinionDefinition,LIVE_ROSTER_VERSION} from "../lib/game/content.ts";
import {AiTrainingEnvironment,type AiTrainingLegalAction} from "../lib/game/ai-training-environment.ts";
import type {AiTrainingObservation,DeepReadonly} from "../lib/game/ai-training.ts";
import {planAiRecruitTurn} from "../lib/game/ai-recruit-planner.ts";
import {advanceHeadlessGame,type GameState} from "../lib/game/engine.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";



const eligible=(obs:DeepReadonly<AiTrainingObservation>)=>obs.public.phase==="recruit"&&obs.public.round>=8&&obs.own.tavernTier>=3&&!obs.own.pendingInteraction;
function reservesCombatHand(obs:DeepReadonly<AiTrainingObservation>){
  // Match the engine's visible effect sources, including nested Magnetic
  // attachments; avoid consuming a hand card reserved for combat.
  type VisibleSource={readonly definitionId:string;readonly attachments:readonly VisibleSource[]};
  function sourceReserves(source:VisibleSource):boolean{
    const d=getMinionDefinition(source.definitionId);
    return !!d.rally?.some(e=>e.kind==="summonFromHand")||
      !!d.startOfCombat?.some(e=>e.kind==="gainHighestHandAttack"||e.kind==="gainAllHandMinionStats"||e.kind==="summonHighestAttackHandTribeWhenSpace")||
      source.attachments.some(sourceReserves);
  }
  return obs.own.board.some(sourceReserves);
}
export function prefixPermits(obs:DeepReadonly<AiTrainingObservation>,action:Readonly<AiTrainingLegalAction>):boolean{
  if(!eligible(obs))return false;
  if(action.type==="BUY_MINION"||action.type==="BUY_TAVERN_SPELL"){
    return !!action.cost&&action.cost.currency==="gold"&&action.cost.amount>0;
  }
  if(action.type==="CAST_TAVERN_SPELL"||action.type==="CAST_SPELLCRAFT"||action.type==="CAST_BLOOD_GEM")return true;
  if(action.type==="MAGNETIZE_MINION")return !reservesCombatHand(obs);
  if(action.type!=="PLAY_HAND_CARD"||action.source?.zone!=="hand")return false;
  const card=obs.own.hand[action.source.index];
  if(!card)return false;
  if(card.kind==="tripleReward"||card.kind==="consolationCoin")return true;
  return card.kind==="minion"&&obs.own.board.length<7&&!reservesCombatHand(obs)&&
    getMinionDefinition(card.definitionId).inHandStartOfCombat===undefined;
}

const actionTypes=["BUY_MINION","BUY_TAVERN_SPELL","CAST_TAVERN_SPELL","CAST_SPELLCRAFT","CAST_BLOOD_GEM","MAGNETIZE_MINION","PLAY_HAND_CARD"] as const;
const features=["round","runway","tier","gold","board_count","hand_count","log_board_stats","log_board_weakest","shield_fraction","golden_count","hand_minions","hand_spells","shop_count","legal_count","legal_buys","legal_casts","legal_plays","quote","source_tier","source_power","board_empty",...actionTypes.map(t=>"action_"+t)];
export function projectedDecision(obs:DeepReadonly<AiTrainingObservation>,legal:readonly Readonly<AiTrainingLegalAction>[],selected:Readonly<AiTrainingLegalAction>){
  const own=obs.own,stats=own.board.map(c=>c.attack+c.health);
  const card=selected.source?.zone==="shop"?own.shop[selected.source.index]:selected.source?.zone==="hand"?own.hand[selected.source.index]:undefined;
  const chosen=(({token,...description})=>{void token;return description;})(selected);
  const mask=Object.fromEntries([...new Set(legal.map(a=>a.type))].sort().map(t=>[t,legal.filter(a=>a.type===t).length]));
  // Feature projection uses only the initial public observation and first actual legal action.
  // Subsequent prefix observations are retained for auditing, not feature inputs.
  const values=[obs.public.round,own.health+own.armor,own.tavernTier,own.gold,stats.length,own.hand.length,
    Math.log1p(stats.reduce((sum,n)=>sum+n,0)),Math.log1p(stats.length?Math.min(...stats):0),
    own.board.filter(c=>c.divineShield).length/Math.max(1,stats.length),own.board.filter(c=>c.golden).length,
    own.hand.filter(c=>c.kind==="minion").length,own.hand.filter(c=>c.kind==="tavernSpell"||c.kind==="spellcraft"||c.kind==="bloodGem").length,
    own.shop.length,legal.length,legal.filter(a=>a.type==="BUY_MINION"||a.type==="BUY_TAVERN_SPELL").length,
    legal.filter(a=>a.type.startsWith("CAST_")).length,legal.filter(a=>a.type==="PLAY_HAND_CARD"||a.type==="MAGNETIZE_MINION").length,
    selected.cost?.amount??0,card&&"tier" in card?card.tier:0,card&&"attack" in card?Math.log1p(card.attack+card.health):0,7-stats.length,
    ...actionTypes.map(t=>Number(selected.type===t))];
  assert.ok(values.length===features.length&&values.every(Number.isFinite));
  return {features:values,chosen,mask,cardDefinitionId:card?.definitionId??null};
}
function horizon(start:GameState,seat:number,through:number){
  let s=start;const id=s.players[seat].id, snapshots: {round:number;alive:boolean;health:number;armor:number;boardStats:number;dealt:number;taken:number}[]=[];
  let dealt=0,taken=0;
  for(let i=0;i<8;i++){
    const p=s.players[seat];
    if(s.phase==="combat"||s.phase==="gameOver"){
      const fight=s.lastRoundBattles.find(b=>b.playerAId===id||(!b.isGhost&&b.playerBId===id));
      if(fight&&snapshots.at(-1)?.round!==s.round){
        const a=fight.playerAId===id;dealt+=a?fight.damageToPlayerB:fight.damageToPlayerA;taken+=a?fight.damageToPlayerA:fight.damageToPlayerB;
        snapshots.push({round:s.round,alive:p.alive,health:p.health,armor:p.armor,boardStats:p.board.reduce((sum,c)=>sum+c.attack+c.health,0),dealt,taken});
      }
      if(!p.alive||s.round>=through||s.phase==="gameOver")break;
    }
    s=advanceHeadlessGame(s);
  }
  assert.ok(snapshots.length<=3,"horizon overflow");
  const p=s.players[seat];
  return {alive:p.alive,health:p.health,armor:p.armor,round:s.round,phase:s.phase,dealt,taken,snapshots};
}
export function measurePrefixLabel(state:GameState,seat:number,canonical:GameState,seed:number){
  const head={seed,seat,round:state.round,profile:getAiStrategyProfile(state.players[seat].id).id};
  const env=AiTrainingEnvironment.fromHeadlessState(state,seat);
  const before=env.observe();
  if(!eligible(before))return {...head,status:"ineligible" as const};
  const base=AiTrainingEnvironment.fromHeadlessState(state,seat);
  base.completeLegacyRecruitTurn();
  assert.deepEqual(base.snapshotForBenchmark(),canonical,"canonical baseline parity");
  const steps:ReturnType<typeof projectedDecision>[]=[];
  const profile=getAiStrategyProfile(state.players[seat].id);
  try{
    for(let index=0;index<2;index++){
      const obs=env.observe();
      if(!eligible(obs))break;
      const plan=planAiRecruitTurn(env,{beamWidth:1,maxActions:1,profile});
      if(plan.termination==="searchExhausted"||!plan.actions.length)break;
      const legal=env.plannerLegalActions(),selected=legal.find(a=>a.token===plan.actions[0].token);
      if(!selected||!prefixPermits(obs,selected))break;
      steps.push(projectedDecision(obs,legal,selected));
      if(!env.step(selected.token,{includeLegalActions:false}).accepted)throw new Error("advertised action rejected");
      let choices=0;
      while(env.observe().own.pendingInteraction){
        if(++choices>4)throw new Error("too many choices");
        const p=planAiRecruitTurn(env,{beamWidth:1,maxActions:1,profile});
        const choice=env.plannerLegalActions().find(a=>a.token===p.actions[0]?.token&&a.type==="RESOLVE_INTERACTION");
        if(!choice||!env.step(choice.token,{includeLegalActions:false}).accepted)throw Error("choice rejected");
      }
    }
    env.completeLegacyRecruitTurn();
    const alternate=env.snapshotForBenchmark();
    if(!steps.length){
      assert.deepEqual(alternate,canonical,"zero prefix parity");
      return {...head,status:"no-action" as const};
    }
    return {...head,status:"complete" as const,steps,
      changed:JSON.stringify(alternate)!==JSON.stringify(canonical),
      baseline:horizon(canonical,seat,state.round+2),candidate:horizon(alternate,seat,state.round+2)};
  }catch(e){return {...head,status:"failed" as const,steps,error:e instanceof Error?e.message:String(e)};}
}
function sourceIdentity(){
  const root=new URL("../lib/game/",import.meta.url),sha=createHash("sha256");
  for(const f of readdirSync(root,{recursive:true,encoding:"utf8"}).filter(f=>/\.(ts|json)$/.test(f)).sort()){
    sha.update(f).update("\0").update(readFileSync(new URL(f,root)));
  }
  for(const f of ["diagnose-ai-prefix-labels.ts","benchmark-ai-late-game.ts","ai-seed-ledger.ts"])sha.update(f).update("\0").update(readFileSync(new URL(f,import.meta.url)));
  return sha.digest("hex");
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const args=process.argv.slice(2),read=(k:string)=>Number(args[args.indexOf(k)+1]);
  if(!args.includes("--start-seed")||!args.includes("--seeds"))throw Error("explicit preregistered schedule required");
  const startSeed=read("--start-seed"),seeds=read("--seeds");assertAiBenchmarkSeedAccess({startSeed,seeds});
  const rows:ReturnType<typeof measurePrefixLabel>[]=[];let completed=0,truncated=0;
  for(let seed=startSeed;seed<startSeed+seeds;seed++){
    let state=createAiLateGameBenchmarkGame("frostlamp",seed,LIVE_ROSTER_VERSION);
    for(let i=0;i<80&&state.phase!=="gameOver";i++){
      const canonical=advanceHeadlessGame(state);
      if(state.phase==="recruit"&&(state.round===8||state.round===11))for(let seat=1;seat<8;seat++){
        if(state.players[seat].alive)rows.push(measurePrefixLabel(state,seat,canonical,seed));
      }
      state=canonical;
    }
    if(state.phase==="gameOver")completed++;else truncated++;
    console.error("prefix labels "+seed+" complete");
  }
  console.log(JSON.stringify({method:"public-prefix-labels-v1",policy:AI_POLICY_VERSION,rules:aiLateGamePoolIdentity("frostlamp"),sourceSha256:sourceIdentity(),startSeed,seeds,features,completed,truncated,rows}));
  if(truncated||rows.some(r=>r.status==="failed"))process.exitCode=1;
}
