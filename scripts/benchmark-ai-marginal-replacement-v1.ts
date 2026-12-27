/** Frozen same-pool seven-physical-seat development screen; no live promotion. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync,readdirSync} from "node:fs";
import {gzipSync,gunzipSync} from "node:zlib";
import {advanceHeadlessGame,advanceHeadlessGameWithMarginalReplacementDevelopment,type AiMarginalReplacementReceipt,type GameState} from "../lib/game/engine.ts";
import {AI_POLICY_VERSION,getAiStrategyProfile} from "../lib/game/ai.ts";
import {S15_V165_ROSTER_VERSION} from "../lib/game/s15-rotation-v165.ts";
import {aiLateGamePoolIdentity,createAiLateGameBenchmarkGame} from "./benchmark-ai-late-game.ts";
import {verifyBalancedSeedManifest} from "./verify-balanced-seed-manifest.ts";
import {pathToFileURL} from "node:url";
import {assessTieAwareDeployment,competitionRankGroups,type ArmOutcome} from "./ai-tie-rank-bounds.ts";
const P={blockStart:103140001,blockSize:2000,salt:"r179-v165-marginal-replacement-v1",candidateCount:256,selectCount:24,maxPhases:80,roster:S15_V165_ROSTER_VERSION,scope:"seven separate one-seat interventions; player-0 never treated",minChangedGames:12,minChangedProfiles:7} as const;
const sha=(v:string|Buffer)=>createHash("sha256").update(v).digest("hex");
const digest=(v:unknown)=>sha(JSON.stringify(v));
function check(v:unknown,m:string):asserts v{if(!v)throw Error(m);}
const pool=()=>aiLateGamePoolIdentity("frostlamp",P.roster);
function sources(){
  const h=createHash("sha256");
  for(const path of readdirSync("lib/game",{recursive:true,encoding:"utf8"}).filter(p=>/\.(ts|json)$/.test(p)).sort())
    h.update(path).update("\0").update(readFileSync("lib/game/"+path));
  return {game:h.digest("hex"),benchmark:sha(readFileSync("scripts/benchmark-ai-marginal-replacement-v1.ts")),
    engine:sha(readFileSync("lib/game/engine.ts")),setup:sha(readFileSync("scripts/benchmark-ai-late-game.ts")),
    rank:sha(readFileSync("scripts/ai-tie-rank-bounds.ts")),tests:sha(readFileSync("tests/ai-late-game.test.ts"))};
}
type Arm=ArmOutcome&{phases:number;parity:number;trajectorySha256:string;rows:AiMarginalReplacementReceipt[]};
type Seed={seed:number;baseline:Arm;substitutions:(Arm&{seat:number;identicalNoChangeProven:boolean})[]};
async function runArm(seed:number,seat:number|null,old?:{engine:typeof import("../lib/game/engine.ts");bench:typeof import("./benchmark-ai-late-game.ts")}):Promise<Arm>{
  let s=createAiLateGameBenchmarkGame("frostlamp",seed,P.roster),phases=0,parity=0;
  let parent=old?.bench.createAiLateGameBenchmarkGame("frostlamp",seed,P.roster);
  if(parent)check(digest(parent)===digest(s),"parent initial drift");
  const rows:AiMarginalReplacementReceipt[]=[];
  const trajectory=createHash("sha256").update(digest(s));
  while(s.phase!=="gameOver"&&phases<P.maxPhases){
    const next=advanceHeadlessGameWithMarginalReplacementDevelopment(s,seat===null?null:"player-"+seat,seat!==null,r=>{
      check(r.seat!=="player-0"&&(seat===null||r.seat==="player-"+seat),"seat contamination");
      check(r.round>=9&&r.tier>=4&&r.gold>=r.cost&&r.cost>0&&r.gain>0&&r.gain<r.margin&&r.growthLoss<=1e-6&&r.statsDelta>0,"receipt boundary");
      if(seat===null)check(!r.purchased,"baseline treatment");
      rows.push(r);
    });
    if(seat===null){
      check(digest(next)===digest(advanceHeadlessGame(s)),"baseline observation drift "+seed+"/"+phases);
      check(parent&&old,"missing exact parent");
      parent=old.engine.advanceHeadlessGame(parent);
      check(digest(next)===digest(parent),"exact parent drift "+seed+"/"+phases);
      parity++;
    }
    s=next;phases++;trajectory.update(digest(s));
  }
  const placements=s.players.map(p=>p.placement??null),finished=s.phase==="gameOver";
  if(finished)competitionRankGroups(placements);
  return {status:finished?"finished":"truncated",placements,actualChanges:rows.filter(r=>r.purchased).length,
    phases,parity,trajectorySha256:trajectory.digest("hex"),rows};
}
function summarize(games:Seed[],schedule:number[]){
  check(games.length===P.selectCount,"seed count");
  const baseline=games.flatMap(g=>g.baseline.rows),changed=games.flatMap(g=>g.substitutions.flatMap(a=>a.rows.filter(r=>r.purchased)));
  for(const [i,g] of games.entries()){
    check(g.seed===schedule[i]&&g.baseline.phases===g.baseline.parity&&g.substitutions.length===7,"seed contract");
    for(const [j,a] of g.substitutions.entries()){
      check(a.seat===j+1&&a.rows.every(r=>r.seat==="player-"+a.seat),"seat identity");
      check(a.actualChanges===a.rows.filter(r=>r.purchased).length,"change count");
      if(a.actualChanges===0)check(a.identicalNoChangeProven&&a.trajectorySha256===g.baseline.trajectorySha256,"non-exposed trajectory drift");
    }
  }
  const gates=assessTieAwareDeployment(games,games.map(g=>g.seed));
  const changedGames=games.filter(g=>g.substitutions.some(a=>a.actualChanges>0)).length;
  const profiles=[...new Set(changed.map(r=>r.profile))].sort();
  const bySeat=Object.fromEntries(Array.from({length:7},(_,i)=>{
    const seat="player-"+(i+1),b=baseline.filter(r=>r.seat===seat),c=changed.filter(r=>r.seat===seat);
    return [seat,{profile:getAiStrategyProfile(seat).id,baselineOpportunities:b.length,candidatePurchases:c.length,actualDeployed:c.filter(r=>r.deployed).length,plannedSaleRemoved:c.filter(r=>r.plannedSaleRemoved).length,retained:c.filter(r=>r.retained).length}];
  }));
  return {policy:AI_POLICY_VERSION,protocol:P,pool:pool(),baselineGames:games.length,baselinePhaseParity:games.reduce((n,g)=>n+g.baseline.parity,0),
    baselineOpportunities:baseline.length,candidatePurchases:changed.length,actualDeployed:changed.filter(r=>r.deployed).length,
    plannedSaleRemoved:changed.filter(r=>r.plannedSaleRemoved).length,retained:changed.filter(r=>r.retained).length,
    settlementGate:changed.every(r=>r.deployed&&r.plannedSaleRemoved),
    changedGames,changedProfiles:profiles,bySeat,gates,exposureGate:changedGames>=P.minChangedGames&&profiles.length>=P.minChangedProfiles,
    promotion:false};
}
const args=process.argv.slice(2);
if(args[0]==="--freeze"){
  console.log(JSON.stringify({baseCommit:"e89da307ff12040adcc7dcc38a2f4f2446d27cf8",protocol:P,source:sources(),pool:pool(),manifestSha256:sha(readFileSync(args[1])),parentEngineSha256:sha(readFileSync(args[2]+"/lib/game/engine.ts")),
    hypothesis:"R9+ tavern 4+ full board, positive actual acquisition stats and best native formation gain below its existing margin, retain growth, no existing pair/golden/attachment, no competing native rank/spell/activation or protected shop, raw self-damage zero. Intercept only actual paid Gold refresh or final native budget stop with Gold at most quote plus one. Native buy and hand play, no live override. Max net gain only; no tuning on data. Development gate 12 changed games/all seven profiles, complete physical deployment and sale, favorable rank before independent 100+ seed gate."},null,2));
}else if(args[0]==="--verify"){
  const raw=gunzipSync(readFileSync(args[1])),report=JSON.parse(readFileSync(args[2],"utf8"));
  check(sha(raw)===report.rawSha256&&sha(readFileSync(args[1]))===report.gzipSha256,"archive digest");
  check(digest(summarize(JSON.parse(raw.toString()),report.schedule))===digest(report.summary),"summary drift");console.log("verified without rerun");
}else{
  check(args.length===6,"protocol manifest parent-dir journal archive report");
  const protocolBytes=readFileSync(args[0]),protocol=JSON.parse(protocolBytes.toString());
  check(digest(protocol.protocol)===digest(P)&&digest(protocol.source)===digest(sources())&&digest(protocol.pool)===digest(pool()),"frozen drift");
  const manifest=readFileSync(args[1],"utf8");
  const {schedule}=verifyBalancedSeedManifest(manifest,protocol.manifestSha256,P.roster);
  const spec=JSON.parse(manifest).request;
  check(digest(spec)===digest({blockStart:P.blockStart,blockSize:P.blockSize,salt:P.salt,candidateCount:P.candidateCount,selectCount:P.selectCount}),"manifest spec");
  check(sha(readFileSync(args[2]+"/lib/game/engine.ts"))===protocol.parentEngineSha256,"parent engine drift");
  const old={engine:await import(pathToFileURL(args[2]+"/lib/game/engine.ts").href),bench:await import(pathToFileURL(args[2]+"/scripts/benchmark-ai-late-game.ts").href)};
  writeFileSync(args[3],"",{flag:"wx"});const games:Seed[]=[];
  for(const seed of schedule){
    const baseline=await runArm(seed,null,old);
    const substitutions:Seed["substitutions"]=[];
    for(let seat=1;seat<=7;seat++){
      const arm=await runArm(seed,seat);
      substitutions.push({...arm,seat,identicalNoChangeProven:arm.actualChanges===0&&arm.trajectorySha256===baseline.trajectorySha256&&arm.phases===baseline.phases});
    }
    const g={seed,baseline,substitutions};games.push(g);appendFileSync(args[3],JSON.stringify(g)+"\n");
    console.error("seed "+seed+" ("+games.length+"/"+P.selectCount+")");
  }
  const raw=JSON.stringify(games),gz=gzipSync(raw,{level:9});
  const report={protocolSha256:sha(protocolBytes),rawSha256:sha(raw),gzipSha256:sha(gz),schedule,summary:summarize(games,schedule)};
  writeFileSync(args[4],gz);writeFileSync(args[5],JSON.stringify(report,null,2)+"\n");console.log(JSON.stringify(report.summary,null,2));
}
