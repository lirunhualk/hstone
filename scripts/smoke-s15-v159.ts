/** Independent new Coin resource receipts and complete v158 compatibility; not strength A/B. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {aiLateGamePoolIdentity,createAiLateGameBenchmarkGame} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithResourceSpellDiagnostics,type AiResourceSpellDiagnostic} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V159_ROSTER_VERSION,S15_CORRUPTED_COIN_ID} from "../lib/game/s15-rotation-v159.ts";
import {S15_V158_ROSTER_VERSION} from "../lib/game/s15-rotation-v158.ts";
const range={startSeed:102970001,seeds:32},compatRange={startSeed:102971001,seeds:8};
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
const pool=aiLateGamePoolIdentity("frostlamp",S15_V159_ROSTER_VERSION),prior=oldBench.aiLateGamePoolIdentity("frostlamp",S15_V158_ROSTER_VERSION);
check(pool.poolHash===protocol.poolHash&&prior.poolHash===protocol.baselinePoolHash&&pool.poolHash!==prior.poolHash,"pool drift");
type Row=AiResourceSpellDiagnostic&{seed:number};
const purchases:Row[]=[],trajectories=[],compatibility=[];
let completed=0,phases=0,verifiedSaves=0;
const journal=arg("--journal");writeFileSync(journal,"",{flag:"wx"});
for(let seed=range.startSeed;seed<range.startSeed+range.seeds;seed++){
  let s=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V159_ROSTER_VERSION),steps=0;
  check(s.spellPool[S15_CORRUPTED_COIN_ID]>0,"missing neutral coin stock");
  const digest=createHash("sha256").update(hash(s));const p0=purchases.length;
  while(s.phase!=="gameOver"&&steps<80){
    const before=purchases.length;
    const next=advanceHeadlessGameWithResourceSpellDiagnostics(s,row=>{
      if(row.definitionId!==S15_CORRUPTED_COIN_ID)return;
      check(row.effect==="gainTwoGold"&&row.tier>=5&&row.cost>=0,"wrong purchased Coin quote");
      check(!row.cast||(row.primaryGoldGranted>=2&&row.primaryGoldGranted%2===0&&row.primaryRefreshesGranted===0&&!row.stillInHand),"wrong primary cast settlement");
      purchases.push({...row,seed});
    });
    check(hash(next)===hash(advanceHeadlessGame(s)),"observer changed native trajectory "+seed+"/"+steps);
    if(purchases.length>before){check(normalizePersistedGameState(JSON.parse(JSON.stringify(next))),"save rejected");verifiedSaves++;}
    s=next;steps++;digest.update(hash(s));
  }
  check(s.phase==="gameOver","truncated "+seed);phases+=steps;completed++;
  trajectories.push({seed,steps,sha256:digest.digest("hex")});
  appendFileSync(journal,JSON.stringify({seed,steps,purchases:purchases.slice(p0)})+"\n");
  console.error("complete",seed,steps,purchases.length);
}
for(let seed=compatRange.startSeed;seed<compatRange.startSeed+compatRange.seeds;seed++){
  let a=oldBench.createAiLateGameBenchmarkGame("frostlamp",seed,S15_V158_ROSTER_VERSION),b=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V158_ROSTER_VERSION),steps=0;
  check(hash(a)===hash(b),"old initial drift");const digest=createHash("sha256").update(hash(a));
  while(b.phase!=="gameOver"&&steps<80){
    a=old.advanceHeadlessGame(a);b=advanceHeadlessGame(b);steps++;check(hash(a)===hash(b),"old phase drift "+seed+"/"+steps);digest.update(hash(b));
  }
  check(a.phase==="gameOver"&&b.phase==="gameOver","old truncated");
  compatibility.push({seed,steps,sha256:digest.digest("hex")});console.error("compatible",seed,steps);
}
writeFileSync(arg("--report"),JSON.stringify({protocol:protocol.protocol,range,compatRange,pool,prior,completed,phases,verifiedSaves,
  purchaseCount:purchases.length,castCount:purchases.filter(p=>p.cast).length,latePurchases:purchases.filter(p=>p.round>=9).length,
  purchaseGames:new Set(purchases.map(p=>p.seed)).size,purchaseProfiles:[...new Set(purchases.map(p=>p.profile))].sort(),
  purchases,trajectories,compatibility,rawSha256:fileSha(journal)},null,2)+"\n");
