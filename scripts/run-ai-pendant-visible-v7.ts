import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {appendFileSync,readFileSync,writeFileSync} from "node:fs";
import {AI_LIVE_POLICY_GENERATION,getAiStrategyProfile,withAiPolicyGenerationOverrides} from "../lib/game/ai.ts";
import {advanceHeadlessGameWithPolicyComparison,advanceHeadlessGameWithTrinketOfferDiagnostics,type GameState,type RecruitEconomyChoiceDiagnostic} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V217_ROSTER_VERSION as V,S15_REFLECTIVE_PENDANT_ID as PENDANT} from "../lib/game/s15-rotation-v217.ts";
import {aiLateGamePoolIdentity,createAiLateGameBenchmarkGame} from "./benchmark-ai-late-game.ts";
import {assessTieAwareDeployment,competitionRankGroups} from "./ai-tie-rank-bounds.ts";
import {hashedCandidateSeeds} from "./select-balanced-tribe-seeds.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";

const sha=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex"),hash=(x:unknown)=>sha(JSON.stringify(x));
const IDS=Array.from({length:8},(_,i)=>"player-"+i);
const rules=aiLateGamePoolIdentity("frostlamp",V);
const candidate="pendant-visible-v7" as const;
const specs={dev:{blockStart:104030001,blockSize:2000,candidateCount:2000,salt:"r251-v217-pendant-visible-dev-v1",n:48,shards:4},oos:{blockStart:104040001,blockSize:2000,candidateCount:2000,salt:"r251-v217-pendant-visible-oos-v1",n:100,shards:4}};
type Stage=keyof typeof specs;
function makeManifest(stage:Stage){
 const spec=specs[stage];
 const schedule=hashedCandidateSeeds(spec).slice(0,spec.n).map((seed,i)=>({seed,shard:i%spec.shards,initialTribes:createAiLateGameBenchmarkGame("frostlamp",seed,V).activeTribes}));
 return {stage,spec,rules,schedule,maxPhases:80,candidate,baseline:AI_LIVE_POLICY_GENERATION,profiles:IDS.slice(1).map(id=>({id,profile:getAiStrategyProfile(id).id})),
 selection:"First unconditional hash-ordered lobbies; no result-adaptive replacement; exactly one all-v6 baseline and seven independent same-seed single-physical-seat substitutions per seed."};
}
type Manifest=ReturnType<typeof makeManifest>;
type Offer=RecruitEconomyChoiceDiagnostic;
type Battle={round:number;opponent:string;ghost:boolean;damageReceived:number;damageDealt:number;winnerId:string|null};
function runArm(seed:number,seat:number|null){
 const modes=new Map(IDS.map((id,i)=>[id,seat===i?candidate:AI_LIVE_POLICY_GENERATION] as const));
 let state=withAiPolicyGenerationOverrides(modes,()=>createAiLateGameBenchmarkGame("frostlamp",seed,V));
 let steps=0,saves=0,divergentRecruitTurns=0,divergentTrinketOffers=0,comparedRecruitTurns=0,comparedTrinketOffers=0;
 const trajectory=createHash("sha256"),phaseHashes=[hash(state)],offers:Offer[]=[],battles:Record<string,Battle[]>={};
 trajectory.update(phaseHashes[0]);
 const observe=(o:Offer)=>{if((seat===null?o.seat!=="player-0":o.seat===IDS[seat])&&o.options.some(d=>d.cardId===PENDANT)){assert.ok(o.liveUntouched&&o.chosenParity);offers.push(o);}};
 for(;steps<80&&state.phase!=="gameOver";steps++){
  const before=hash(state);
  const next=seat===null?advanceHeadlessGameWithTrinketOfferDiagnostics(state,()=>{},observe):
   advanceHeadlessGameWithPolicyComparison(state,modes,new Set([IDS[seat]]),AI_LIVE_POLICY_GENERATION,(id,diverged,source)=>{
    assert.equal(id,IDS[seat]);if(source==="trinket"){comparedTrinketOffers++;divergentTrinketOffers+=Number(diverged);}else{comparedRecruitTurns++;divergentRecruitTurns+=Number(diverged);}
   },observe);
  assert.equal(hash(state),before,"input mutated");
  assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(next))),"invalid real save");saves++;
  if(state.phase==="recruit"&&next.lastRoundBattles.length)for(const b of next.lastRoundBattles.filter(b=>b.round===state.round)){
   for(const id of [b.playerAId,b.playerBId]){if(id==="player-0"||(seat!==null&&id!==IDS[seat]))continue;(battles[id]??=[]).push({round:b.round,opponent:id===b.playerAId?b.playerBId:b.playerAId,ghost:b.isGhost,damageReceived:id===b.playerAId?b.damageToPlayerA:b.damageToPlayerB,damageDealt:id===b.playerAId?b.damageToPlayerB:b.damageToPlayerA,winnerId:b.winnerId});}
  }
  state=next;const h=hash(state);phaseHashes.push(h);trajectory.update(h);
 }
 assert.equal(state.contentVersion,V);assert.ok(state.players.every((p,i)=>p.id===IDS[i]&&!p.isHuman));
 const placements=state.players.map(p=>p.placement??null),status=state.phase==="gameOver"?"finished" as const:"truncated" as const;
 if(status==="finished")competitionRankGroups(placements);
 return {status,placements,steps,saves,phaseHashes,trajectorySha256:trajectory.digest("hex"),offers,battles,comparedRecruitTurns,comparedTrinketOffers,divergentRecruitTurns,divergentTrinketOffers,actualChanges:divergentRecruitTurns+divergentTrinketOffers};
}
type Arm=ReturnType<typeof runArm>;
function validateChange(base:Arm,arm:Arm,seat:number){
 assert.equal(arm.divergentRecruitTurns,0,"candidate changed another policy");
 assert.ok(arm.divergentTrinketOffers<=1);
 const a=arm.offers[0],b=base.offers.find(row=>row.seat===IDS[seat]);
 assert.ok(arm.offers.length<=1);
 if(!a&&!b){assert.equal(arm.actualChanges,0);return null;}
 assert.ok(a&&b,"same-point offer disappeared");
 assert.deepEqual(a.before,b.before);
 assert.deepEqual(a.pendantEstimate,b.pendantEstimate);
 assert.equal(a.seat,IDS[seat]);assert.equal(a.round,6);assert.equal(a.source,"lesser-trinket-offer");
 const opts=a.options.map(d=>({...d,score:b.options.find(x=>x.id===d.id)!.score}));assert.deepEqual(opts,b.options);
 const ordered=a.options.filter(d=>d.affordable).sort((l,r)=>r.score-l.score||l.id.localeCompare(r.id));
 assert.equal(a.chosenId,ordered[0]?.id??null);
 for(const d of a.options){const original:Offer["options"][number]=b.options.find(x=>x.id===d.id)!;assert.equal(d.score,d.cardId===PENDANT&&a.pendantEstimate?a.pendantEstimate.score:original.score);}
 if(a.chosenId===b.chosenId){assert.equal(arm.actualChanges,0);return {changed:false,safe:true};}
 assert.equal(arm.actualChanges,1);assert.ok(a.actualAccepted&&b.actualAccepted&&a.pendantEstimate);
 const d=a.options.find(x=>x.id===a.chosenId);assert.ok(d?.cardId===PENDANT&&d.cost===5&&d.affordable);
 assert.equal(a.pendantEstimate.remainingGold,a.before.gold-5);assert.ok(a.pendantEstimate.remainingGold>=3);
 const branch=a.branches.find(x=>x.id===d.id);assert.ok(branch?.accepted&&branch.after);
 assert.deepEqual(branch.after,a.actualAfter);
 const payments=branch.receipts.filter(r=>r.kind==="acquire"&&r.id===d.id);assert.equal(payments.length,1);
 const p=payments[0];assert.ok(p.kind==="acquire"&&p.source==="paid"&&p.cost===5&&p.goldBefore-p.goldAfter===5&&p.goldSpentDelta===5);
 const rewards=branch.receipts.filter(r=>r.kind==="reward"&&r.id===d.id);assert.equal(rewards.length,1);
 const r=rewards[0];assert.ok(r.kind==="reward"&&r.result==="drawn"&&r.draw&&r.selected);
 const m=r.draw;assert.equal(m.definitionId,r.selected.definitionId);assert.ok(!m.golden&&m.poolCopies===0&&m.poolBefore===m.poolAfter&&m.attachments===0&&m.bloodGemAttack===0&&m.bloodGemHealth===0);
 const owned=[...a.before.board,...a.before.hand],after=[...a.actualAfter.board,...a.actualAfter.hand],old=new Set(owned.map(x=>x.id));
 assert.ok(a.before.board.some(x=>x.id===r.selected!.id&&x.definitionId===m.definitionId));
 const direct=after.some(x=>x.id===m.id&&x.definitionId===m.definitionId&&!x.golden);
 const consumed=owned.filter(x=>x.definitionId===m.definitionId&&!x.golden&&!after.some(y=>y.id===x.id));
 const triple=after.some(x=>!old.has(x.id)&&x.definitionId===m.definitionId&&x.golden&&x.grantsTripleReward)&&consumed.length===2;
 assert.ok(direct||triple,"generated reward not physically present/combined");
 const nextBattle=arm.battles[IDS[seat]]?.find(x=>x.round===6);
 assert.ok(nextBattle,"no actual first combat after changed choice");
 return {changed:true,safe:true,direct,triple,nextBattle,baselineNextBattle:base.battles[IDS[seat]]?.find(x=>x.round===6)??null};
}
function runSeed(seed:number){
 const baseline=runArm(seed,null);
 const substitutions=Array.from({length:7},(_,i)=>{
  const seat=i+1,arm=runArm(seed,seat),change=validateChange(baseline,arm,seat);
  const identicalNoChangeProven=arm.actualChanges===0&&arm.trajectorySha256===baseline.trajectorySha256&&arm.steps===baseline.steps;
  assert.ok(arm.actualChanges>0||identicalNoChangeProven,"unexplained no-change trajectory mismatch");
  return {seat,...arm,change,identicalNoChangeProven};
 });
 return {seed,baseline,substitutions};
}
type Row=ReturnType<typeof runSeed>;
function summarize(rows:Row[],manifest:Manifest){
 const expected=manifest.schedule.map(x=>x.seed);
 assert.deepEqual(rows.map(r=>r.seed),expected);
 const result=assessTieAwareDeployment(rows,expected);
 const changedGames=rows.filter(r=>r.substitutions.some(a=>a.change?.changed)).length;
 const safe=rows.every(r=>r.substitutions.every(a=>!a.actualChanges||a.change?.changed&&a.change.safe));
 const {rank,top4,win}=result.metrics;
 const devGatePass=changedGames>=12&&safe&&result.unresolvedSeeds===0&&result.games.truncated===0&&!!rank&&rank.upper<=-.05&&!!top4&&top4.lower>=0&&!!win&&win.lower>=0&&Object.values(result.bySeat).every(s=>s.actualChanges>0&&!!s.metrics.rank&&s.metrics.rank.upper<=.10);
 return {stage:manifest.stage,changedGames,safe,devGatePass,formalGatePass:manifest.stage==="oos"&&changedGames>=12&&safe&&result.mathematicalGatePass,liveApproval:false,result};
}
const [mode,stageRaw,manifestFile,output,shardRaw]=process.argv.slice(2);
assert.ok(stageRaw==="dev"||stageRaw==="oos");const stage=stageRaw as Stage;
if(mode==="select"){writeFileSync(manifestFile,JSON.stringify(makeManifest(stage),null,2)+"\n",{flag:"wx"});}
else {
 const manifest=JSON.parse(readFileSync(manifestFile,"utf8")) as Manifest;assert.deepEqual(manifest,makeManifest(stage));
 if(mode==="run"){
  assertAiBenchmarkSeedAccess({startSeed:manifest.spec.blockStart,seeds:manifest.spec.blockSize});
  const shard=Number(shardRaw);assert.ok(Number.isInteger(shard)&&shard>=0&&shard<manifest.spec.shards);
  writeFileSync(output,JSON.stringify({kind:"header",stage,shard,manifestSha256:sha(readFileSync(manifestFile)),rules})+"\n",{flag:"wx"});
  for(const {seed} of manifest.schedule.filter(x=>x.shard===shard)){
   appendFileSync(output,JSON.stringify({kind:"started",seed})+"\n");
   const row=runSeed(seed);appendFileSync(output,JSON.stringify({kind:"completed",seed,row})+"\n");
   console.error("R251",stage,shard,seed,"actualChanges",row.substitutions.map(x=>x.actualChanges).join(","));
  }
 }else if(mode==="summarize"){
  const rows:Row[]=[];
  for(const i of Array.from({length:manifest.spec.shards},(_,i)=>i)){
   const journal=readFileSync(output+"/shard-"+i+".jsonl","utf8").trimEnd().split("\n").map(l=>JSON.parse(l));
   assert.deepEqual(journal.shift(),{kind:"header",stage,shard:i,manifestSha256:sha(readFileSync(manifestFile)),rules});
   const expected=manifest.schedule.filter(x=>x.shard===i);assert.equal(journal.length,expected.length*2);
   for(const [j,{seed}] of expected.entries()){assert.deepEqual(journal[2*j],{kind:"started",seed});const c=journal[2*j+1];assert.equal(c.kind,"completed");assert.equal(c.seed,seed);assert.equal(c.row.seed,seed);rows.push(c.row);}
  }
  rows.sort((a,b)=>manifest.schedule.findIndex(x=>x.seed===a.seed)-manifest.schedule.findIndex(x=>x.seed===b.seed));
  console.log(JSON.stringify(summarize(rows,manifest),null,2));
 }else throw Error("unknown mode");
}
