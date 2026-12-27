/** Independent natural pool-removal smoke; no AI strength comparison. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {aiLateGamePoolIdentity,createAiLateGameBenchmarkGame} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGame} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V160_ROSTER_VERSION,S15_V160_RETIRED_MINION_IDS} from "../lib/game/s15-rotation-v160.ts";
import {S15_V159_ROSTER_VERSION} from "../lib/game/s15-rotation-v159.ts";
import type {GameState} from "../lib/game/types.ts";

const range={startSeed:103010001,seeds:32},compatRange={startSeed:103011001,seeds:8};
const hash=(value:unknown)=>createHash("sha256").update(JSON.stringify(value)).digest("hex");
const fileSha=(p:string)=>createHash("sha256").update(readFileSync(p)).digest("hex");
function check(v:unknown,m:string):asserts v{if(!v)throw Error(m);}
function arg(k:string):string{const i=process.argv.indexOf(k);check(i>=0&&!!process.argv[i+1],"missing "+k);return process.argv[i+1];}
const protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
check(hash(range)===hash(protocol.range)&&hash(compatRange)===hash(protocol.compatRange)&&protocol.maxPhases===80,"range drift");
for(const [p,sha] of Object.entries(protocol.candidateFilesSha256))check(fileSha(p)===sha,"candidate drift "+p);
const base=resolve(arg("--baseline-dir"));
for(const [p,sha] of Object.entries(protocol.baselineFilesSha256))check(fileSha(resolve(base,p))===sha,"baseline drift "+p);
const old=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href);
const oldBench=await import(pathToFileURL(resolve(base,"scripts/benchmark-ai-late-game.ts")).href);
const oldLedger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href);
oldLedger.assertAiBenchmarkSeedAccess(range);oldLedger.assertAiBenchmarkSeedAccess(compatRange);
const pool=aiLateGamePoolIdentity("frostlamp",S15_V160_ROSTER_VERSION),prior=oldBench.aiLateGamePoolIdentity("frostlamp",S15_V159_ROSTER_VERSION);
check(pool.poolHash===protocol.poolHash&&prior.poolHash===protocol.baselinePoolHash&&pool.poolHash!==prior.poolHash,"pool identity drift");
const retired=new Set<string>(S15_V160_RETIRED_MINION_IDS);
const checkNoRetired=(s:GameState)=>{
  check([...retired].every(id=>!Object.hasOwn(s.pool,id)),"retired pool key");
  for(const player of s.players)for(const minion of [...player.board,...player.shop,...player.hand.filter(c=>c.kind==="minion")]){
    check(!retired.has(minion.definitionId),"retired body "+minion.definitionId+" in "+player.id);
  }
};
const trajectories=[],compatibility=[];
let phases=0,verifiedSaves=0;const journal=arg("--journal");
writeFileSync(journal,"",{flag:"wx"});
for(let seed=range.startSeed;seed<range.startSeed+range.seeds;seed++){
  let s=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V160_ROSTER_VERSION),steps=0;
  checkNoRetired(s);
  const digest=createHash("sha256").update(hash(s));const tribes=[...s.activeTribes];
  while(s.phase!=="gameOver"&&steps<80){
    s=advanceHeadlessGame(s);steps++;checkNoRetired(s);digest.update(hash(s));
    if(s.phase==="recruit"){check(normalizePersistedGameState(JSON.parse(JSON.stringify(s))),"new recruit save rejected "+seed+"/"+steps);verifiedSaves++;}
  }
  check(s.phase==="gameOver","truncated "+seed);phases+=steps;
  const row={seed,steps,tribes,sha256:digest.digest("hex")};trajectories.push(row);
  appendFileSync(journal,JSON.stringify({kind:"new",...row})+"\n");console.error("complete",seed,steps);
}
for(let seed=compatRange.startSeed;seed<compatRange.startSeed+compatRange.seeds;seed++){
  let a=oldBench.createAiLateGameBenchmarkGame("frostlamp",seed,S15_V159_ROSTER_VERSION),b=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V159_ROSTER_VERSION),steps=0;
  check(hash(a)===hash(b),"old initial drift");const digest=createHash("sha256").update(hash(b));
  while(b.phase!=="gameOver"&&steps<80){
    a=old.advanceHeadlessGame(a);b=advanceHeadlessGame(b);steps++;check(hash(a)===hash(b),"old phase drift "+seed+"/"+steps);digest.update(hash(b));
  }
  check(a.phase==="gameOver"&&b.phase==="gameOver","old truncated");
  const row={seed,steps,sha256:digest.digest("hex")};compatibility.push(row);
  appendFileSync(journal,JSON.stringify({kind:"legacy",...row})+"\n");console.error("compatible",seed,steps);
}
writeFileSync(arg("--report"),JSON.stringify({protocol:protocol.protocol,range,compatRange,pool,prior,completed:trajectories.length,phases,verifiedSaves,
  retiredIds:[...retired],retiredPoolOrPhysicalBodyOccurrences:0,legacyExactPhases:compatibility.reduce((a,b)=>a+b.steps,0),
  trajectories,compatibility,rawSha256:fileSha(journal)},null,2)+"\n");
