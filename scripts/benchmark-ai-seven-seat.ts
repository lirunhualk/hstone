/** Full eight-bot games: seven independent physical-seat substitutions per
 * seed, with a shared all-live-v6 baseline. Never changes the live policy.
 * A same-generation placebo runs all eight games as an infrastructure check.
 */
import {createHash} from "node:crypto";
import {readFileSync,readdirSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {AI_LIVE_POLICY_GENERATION,AI_POLICY_VERSION,getAiStrategyProfile,withAiPolicyGenerationOverrides,
  type AiPolicyGeneration} from "../lib/game/ai.ts";
import {LIVE_ROSTER_VERSION,type PlayableRosterVersion} from "../lib/game/content.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithPolicyComparison,type GameState} from "../lib/game/engine.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
import {verifyBalancedSeedManifest} from "./verify-balanced-seed-manifest.ts";
import {assessTieAwareDeployment,competitionRankGroups,type ArmOutcome,type DeploymentSeed} from "./ai-tie-rank-bounds.ts";

const IDS=Array.from({length:8},(_,i)=>"player-"+i);
const sha=(s:string)=>createHash("sha256").update(s).digest("hex");
type EvidenceArm=ArmOutcome & {
  steps:number; trajectorySha256:string; comparedRecruitTurns:number; comparedTrinketOffers:number;
  divergentRecruitTurns:number; divergentTrinketOffers:number;
};
function runArm(seed:number,roster:PlayableRosterVersion,maxSteps:number,seat:number|null,candidate:AiPolicyGeneration):EvidenceArm{
  const modes=new Map(IDS.map((id,i)=>[id,seat===i?candidate:AI_LIVE_POLICY_GENERATION] as const));
  const candidateSeats=new Set(seat===null?[]:[IDS[seat]]);
  let state=withAiPolicyGenerationOverrides(modes,()=>createAiLateGameBenchmarkGame("frostlamp",seed,roster));
  const trajectory=createHash("sha256");
  const addState=(s:GameState)=>trajectory.update(sha(JSON.stringify(s)));
  addState(state);
  let steps=0,comparedRecruitTurns=0,comparedTrinketOffers=0,divergentRecruitTurns=0,divergentTrinketOffers=0;
  for(;steps<maxSteps&&state.phase!=="gameOver";steps++){
    state=seat===null?advanceHeadlessGame(state):
      advanceHeadlessGameWithPolicyComparison(state,modes,candidateSeats,AI_LIVE_POLICY_GENERATION,(id,diverged,source)=>{
        if(id!==IDS[seat])throw Error("noncandidate seat exposure");
        if(source==="trinket"){comparedTrinketOffers++;divergentTrinketOffers+=Number(diverged);}
        else{comparedRecruitTurns++;divergentRecruitTurns+=Number(diverged);}
      });
    addState(state);
  }
  if(state.players.length!==8||state.players.some((p,i)=>p.id!==IDS[i]||p.isHuman))throw Error("physical seat mismatch");
  const placements=state.players.map(p=>p.placement??null);
  const status=state.phase==="gameOver"?"finished":"truncated";
  if(status==="finished")competitionRankGroups(placements);
  return {status,placements,steps,trajectorySha256:trajectory.digest("hex"),comparedRecruitTurns,comparedTrinketOffers,
    divergentRecruitTurns,divergentTrinketOffers,actualChanges:divergentRecruitTurns+divergentTrinketOffers};
}
export function runSevenSeatSeed(seed:number,candidate:AiPolicyGeneration,roster:PlayableRosterVersion=LIVE_ROSTER_VERSION,maxSteps=80){
  if(!Number.isSafeInteger(seed)||seed<1||!Number.isSafeInteger(maxSteps)||maxSteps<1)throw Error("invalid seed or steps");
  const baseline=runArm(seed,roster,maxSteps,null,candidate);
  const substitutions=Array.from({length:7},(_,i)=>{
    const seat=i+1,arm=runArm(seed,roster,maxSteps,seat,candidate);
    // Complete initial and per-phase state digest, not just equal placement.
    const identicalNoChangeProven=arm.actualChanges===0&&arm.steps===baseline.steps&&
      arm.trajectorySha256===baseline.trajectorySha256;
    return {seat,...arm,identicalNoChangeProven};
  });
  return {seed,baseline,substitutions} satisfies DeploymentSeed;
}
function sourceIdentity(){
  const root=new URL("../lib/game/",import.meta.url);
  const hash=createHash("sha256");
  for(const file of readdirSync(root,{recursive:true,encoding:"utf8"}).filter(f=>/\.(ts|json)$/.test(f)).sort()){
    hash.update(file).update("\0").update(readFileSync(new URL(file,root)));
  }
  for(const path of ["benchmark-ai-seven-seat.ts","benchmark-ai-late-game.ts","ai-tie-rank-bounds.ts","ai-seed-ledger.ts","select-balanced-tribe-seeds.ts","verify-balanced-seed-manifest.ts"]){
    hash.update(path).update("\0").update(readFileSync(new URL(path,import.meta.url)));
  }
  return hash.digest("hex");
}
function main(){
  const args=process.argv.slice(2);
  const read=(key:string)=>{const i=args.indexOf(key);if(i<0||i===args.length-1)throw Error("required "+key);return args[i+1];};
  const candidate=read("--candidate");
  if(candidate!=="late-game-v6"&&candidate!=="composition-v5")throw Error("known generation required");
  let schedule:number[],manifestSha256:string|undefined;
  if(args.includes("--seed-manifest")||args.includes("--manifest-sha256")){
    if(args.includes("--start-seed")||args.includes("--seeds"))throw Error("choose either locked manifest or contiguous interval");
    const verified=verifyBalancedSeedManifest(readFileSync(read("--seed-manifest"),"utf8"),read("--manifest-sha256"));
    schedule=verified.schedule;manifestSha256=verified.manifestSha256;
  }else{
    const startSeed=Number(read("--start-seed")),seeds=Number(read("--seeds"));
    if(!Number.isSafeInteger(startSeed)||startSeed<1||!Number.isSafeInteger(seeds)||seeds<1)throw Error("invalid seed schedule");
    assertAiBenchmarkSeedAccess({startSeed,seeds});
    schedule=Array.from({length:seeds},(_,i)=>startSeed+i);
  }
  const rows=[];
  for(const seed of schedule){rows.push(runSevenSeatSeed(seed,candidate));console.error("seven-seat "+seed+" complete");}
  const result=assessTieAwareDeployment(rows,schedule);
  console.log(JSON.stringify({method:"actual-seven-seat-substitution-v1",policy:AI_POLICY_VERSION,
    baseline:AI_LIVE_POLICY_GENERATION,candidate,placebo:candidate===AI_LIVE_POLICY_GENERATION,
    rules:aiLateGamePoolIdentity("frostlamp"),sourceSha256:sourceIdentity(),
    ...(manifestSha256?{manifestSha256}:{}),
    profiles:IDS.map(id=>({id,profile:getAiStrategyProfile(id).id})),schedule,rows,result},null,2));
  if(result.unresolvedSeeds>0)process.exitCode=1;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main();
