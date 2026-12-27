/** Independent natural new-card smoke and frozen v157 parity; not strength A/B. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {aiLateGamePoolIdentity,createAiLateGameBenchmarkGame} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics,type AiMinionActivationReceipt} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V158_ROSTER_VERSION,S15_MANGLED_BANDIT_ID} from "../lib/game/s15-rotation-v158.ts";
import {S15_V157_ROSTER_VERSION} from "../lib/game/s15-rotation-v157.ts";
const range={startSeed:102960001,seeds:32},compatRange={startSeed:102961001,seeds:8};
const hash=(v:unknown)=>createHash("sha256").update(JSON.stringify(v)).digest("hex");
const fileSha=(p:string)=>createHash("sha256").update(readFileSync(p)).digest("hex");
function check(v:unknown,m:string):asserts v{if(!v)throw Error(m);}
function arg(k:string):string{const i=process.argv.indexOf(k);check(i>=0&&!!process.argv[i+1],"missing "+k);return process.argv[i+1];}
const protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
check(hash(range)===hash(protocol.range)&&hash(compatRange)===hash(protocol.compatRange)&&protocol.maxPhases===80,"frozen range drift");
for(const [p,sha] of Object.entries(protocol.candidateFilesSha256))check(fileSha(p)===sha,"candidate drift "+p);
const base=resolve(arg("--baseline-dir"));
for(const [p,sha] of Object.entries(protocol.baselineFilesSha256))check(fileSha(resolve(base,p))===sha,"baseline drift "+p);
const old=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href);
const oldBench=await import(pathToFileURL(resolve(base,"scripts/benchmark-ai-late-game.ts")).href);
const oldLedger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href);
oldLedger.assertAiBenchmarkSeedAccess(range);oldLedger.assertAiBenchmarkSeedAccess(compatRange);
const pool=aiLateGamePoolIdentity("frostlamp",S15_V158_ROSTER_VERSION),prior=oldBench.aiLateGamePoolIdentity("frostlamp",S15_V157_ROSTER_VERSION);
check(pool.poolHash===protocol.poolHash&&prior.poolHash===protocol.baselinePoolHash&&pool.poolHash!==prior.poolHash,"pool drift");
type Meta={seed:number;round:number;seat:string;profile:string};
type Act=AiMinionActivationReceipt&Meta&{gemsAdded:number};
type Purchase=Meta&{instanceId:string;currency:"gold"|"health";cost:number;boardAfterActions:boolean};
const activations:Act[]=[],purchases:Purchase[]=[],trajectories=[],compatibility=[];
let completed=0,eligibleGames=0,phases=0,verifiedSaves=0,allFormalTurns=0,lateFormalTurns=0;
const journal=arg("--journal");writeFileSync(journal,"",{flag:"wx"});
for(let seed=range.startSeed;seed<range.startSeed+range.seeds;seed++){
  let s=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V158_ROSTER_VERSION),steps=0;
  const eligible=s.activeTribes.includes("quilboar");if(eligible)eligibleGames++;
  check((s.pool[S15_MANGLED_BANDIT_ID]>0)===eligible,"wrong active-tribe pool");
  const digest=createHash("sha256").update(hash(s));const a0=activations.length,p0=purchases.length;
  while(s.phase!=="gameOver"&&steps<80){
    const before=activations.length;
    const next=advanceHeadlessGameWithRecruitFlowDiagnostics(s,row=>{
      if(row.seat==="player-0")return;
      allFormalTurns++;if(row.round>=9)lateFormalTurns++;
      const meta={seed,round:row.round,seat:row.seat,profile:row.profile};
      for(const p of row.purchases){
        if(p.definitionId!==S15_MANGLED_BANDIT_ID)continue;
        check(p.kind==="minion","not actual purchase");
        purchases.push({...meta,instanceId:p.instanceId,currency:p.currency,cost:p.cost,boardAfterActions:row.afterActions.board.some(c=>c.instanceId===p.instanceId)});
      }
      const seen=new Set<string>();
      for(const a of row.activations??[]){
        if(a.sourceDefinitionId!==S15_MANGLED_BANDIT_ID)continue;
        const gemsAdded=a.handAddedDefinitionIds.filter(d=>d==="blood-gem").length;
        check(a.targetId&&a.targetDefinitionId==="blood-gem"&&a.goldCost===0,"invalid physical activation");
        check(!seen.has(a.sourceId),"same source spent twice this turn");seen.add(a.sourceId);
        check(gemsAdded>=2&&gemsAdded<=(a.sourceGolden?6:3),"AI must add strictly more actual ordinary gems than discarded");
        activations.push({...a,...meta,gemsAdded});
      }
    });
    check(hash(next)===hash(advanceHeadlessGame(s)),"observer changed native trajectory "+seed+"/"+steps);
    if(activations.length>before){check(normalizePersistedGameState(JSON.parse(JSON.stringify(next))),"save rejected");verifiedSaves++;}
    s=next;steps++;digest.update(hash(s));
  }
  check(s.phase==="gameOver","truncated "+seed);phases+=steps;completed++;
  trajectories.push({seed,eligible,steps,sha256:digest.digest("hex")});
  appendFileSync(journal,JSON.stringify({seed,steps,eligible,activations:activations.slice(a0),purchases:purchases.slice(p0)})+"\n");
  console.error("complete",seed,steps,activations.length,purchases.length);
}
for(let seed=compatRange.startSeed;seed<compatRange.startSeed+compatRange.seeds;seed++){
  let a=oldBench.createAiLateGameBenchmarkGame("frostlamp",seed,S15_V157_ROSTER_VERSION),b=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V157_ROSTER_VERSION),steps=0;
  check(hash(a)===hash(b),"old initial drift");const digest=createHash("sha256").update(hash(a));
  while(b.phase!=="gameOver"&&steps<80){
    a=old.advanceHeadlessGame(a);b=advanceHeadlessGame(b);steps++;check(hash(a)===hash(b),"old phase drift "+seed+"/"+steps);digest.update(hash(b));
  }
  check(a.phase==="gameOver"&&b.phase==="gameOver","old truncated");
  compatibility.push({seed,steps,sha256:digest.digest("hex")});console.error("compatible",seed,steps);
}
writeFileSync(arg("--report"),JSON.stringify({protocol:protocol.protocol,range,compatRange,pool,prior,completed,phases,eligibleGames,allFormalTurns,lateFormalTurns,
  verifiedSaves,activationCount:activations.length,activatedGames:new Set(activations.map(a=>a.seed)).size,
  activatedProfiles:[...new Set(activations.map(a=>a.profile))].sort(),lateActivations:activations.filter(a=>a.round>=9).length,
  goldenActivations:activations.filter(a=>a.sourceGolden).length,totalGemsAdded:activations.reduce((sum,a)=>sum+a.gemsAdded,0),
  activations,purchases,trajectories,compatibility,rawSha256:fileSha(journal)},null,2)+"\n");
