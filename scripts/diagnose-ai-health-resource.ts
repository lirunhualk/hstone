/** Observe actual health-charged resource choices in independent native games.
 * Strict witnesses are immediate legal payment opportunities, not win-rate losses. */
import {createHash} from "node:crypto";
import {readFileSync,appendFileSync,writeFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {advanceHeadlessGameWithHealthResourceDiagnostics} from "../lib/game/engine.ts";
import {S15_V156_ROSTER_VERSION} from "../lib/game/s15-rotation-v156.ts";
import {aiLateGamePoolIdentity,createAiLateGameBenchmarkGame} from "./benchmark-ai-late-game.ts";
const range={startSeed:102910001,seeds:48},gate={minSeatTurns:12,minGames:8,minProfiles:4,minPhysicalLifetimes:8};
const lateRound=9;
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const fileSha=(p:string)=>createHash("sha256").update(readFileSync(p)).digest("hex");
function check(v:unknown,m:string):asserts v{if(!v)throw Error(m);}
const arg=(key:string)=>{const i=process.argv.indexOf(key);check(i>=0&&!!process.argv[i+1],"missing "+key);return process.argv[i+1];};
const protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
check(hash(protocol.range)===hash(range)&&hash(protocol.gate)===hash(gate)&&protocol.lateRound===lateRound,"frozen protocol drift");
for(const [p,h] of Object.entries(protocol.filesSha256))check(fileSha(p)===h,"source drift "+p);
const base=resolve(arg("--baseline-dir"));
for(const [p,h] of Object.entries(protocol.baselineFilesSha256))check(fileSha(resolve(base,p))===h,"baseline drift "+p);
const old=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href);
const oldBench=await import(pathToFileURL(resolve(base,"scripts/benchmark-ai-late-game.ts")).href);
const oldLedger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href);
oldLedger.assertAiBenchmarkSeedAccess(range);
const pool=aiLateGamePoolIdentity("frostlamp",S15_V156_ROSTER_VERSION);
check(pool.poolHash===protocol.poolHash&&hash(pool)===hash(oldBench.aiLateGamePoolIdentity("frostlamp",S15_V156_ROSTER_VERSION)),"pool drift");
const raw=arg("--raw");writeFileSync(raw,"");
let phases=0,formalTurns=0,eligibleTurns=0,lateEligibleTurns=0,eligibleGames=0;
const trajectories=[];
for(let seed=range.startSeed;seed<range.startSeed+range.seeds;seed++){
  let s=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V156_ROSTER_VERSION),previous=oldBench.createAiLateGameBenchmarkGame("frostlamp",seed,S15_V156_ROSTER_VERSION),steps=0;
  check(hash(s)===hash(previous),"initial mismatch "+seed);
  const eligible=s.activeTribes.includes("demon");if(eligible)eligibleGames++;
  const trajectory=createHash("sha256").update(hash(s));const rows:Record<string,unknown>[]=[];
  while(s.phase!=="gameOver"&&steps<80){
    const next=advanceHeadlessGameWithHealthResourceDiagnostics(s,row=>{
      if(row.seat==="player-0")return;
      formalTurns++;if(eligible){eligibleTurns++;if(row.round>=lateRound)lateEligibleTurns++;}
      const windows=row.healthWindows??[],payments=row.healthPayments??[];
      const purchases=row.purchases.filter(p=>p.currency==="health"&&p.cost>0);
      const refreshes=row.refreshes.filter(p=>p.currency==="health"&&p.cost>0);
      for(const p of payments){
        check(p.cost>0&&p.historyAfter-p.historyBefore===p.cost,"actual damage history mismatch");
        check(p.kind==="refresh"?refreshes.some(r=>r.cost===p.cost):purchases.some(r=>r.instanceId===p.instanceId&&r.definitionId===p.definitionId&&r.cost===p.cost),"unmatched payment receipt");
        check(new Set(p.targets.map(t=>t.instanceId)).size===p.targets.length,"duplicate physical target");
      }
      check(payments.filter(p=>p.kind==="refresh").length<=refreshes.length,"too many refresh charges");
      for(const w of windows){
        check(w.round===row.round&&w.round>=6,"window round mismatch");
        check(new Set(w.offers.map(o=>o.instanceId)).size===w.offers.length,"duplicate offer");
        if(w.strictHastyIds.length||w.strictUnusedHealthRefresh)check(w.stage==="terminal"&&w.gold===0&&w.boardSize===7&&w.liveRewinderIds.length>0&&!w.frozen&&!w.protectedOffer&&!w.dreamBoardPulses,"invalid strict window");
      }
      if(windows.length||payments.length||purchases.length||refreshes.length)rows.push({seed,eligible,seat:row.seat,profile:row.profile,round:row.round,windows,payments,purchases,refreshes,stop:row.stop} satisfies Record<string,unknown>);
    });
    previous=old.advanceHeadlessGame(previous);
    check(hash(next)===hash(previous),"observer differs from deployed engine "+seed+"/"+steps);
    s=next;steps++;trajectory.update(hash(s));
  }
  check(s.phase==="gameOver"&&previous.phase==="gameOver","truncated "+seed);
  phases+=steps;trajectories.push({seed,eligible,phases:steps,sha256:trajectory.digest("hex")});
  appendFileSync(raw,JSON.stringify({seed,eligible,phases:steps,rows})+"\n");
  console.error("complete",seed,steps,rows.length);
}
writeFileSync(arg("--run"),JSON.stringify({range,gate,lateRound,pool,completed:trajectories.length,phases,formalTurns,eligibleTurns,lateEligibleTurns,eligibleGames,rawSha256:fileSha(raw),trajectories},null,2)+"\n");
