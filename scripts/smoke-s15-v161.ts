/** Independent Winner's Bread rule smoke: actual receipts and whole-state
 * diagnostic parity, plus a distinct old-pool replay. No AI strength claim. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {aiLateGamePoolIdentity,createAiLateGameBenchmarkGame} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithWinnersBreadDiagnostics,type AiWinnersBreadReceipt} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V161_ROSTER_VERSION,S15_WINNERS_BREAD_ID} from "../lib/game/s15-rotation-v161.ts";
import {S15_V160_ROSTER_VERSION} from "../lib/game/s15-rotation-v160.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
const range={startSeed:103050001,seeds:32},compatRange={startSeed:103051001,seeds:8};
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
const pool=aiLateGamePoolIdentity("frostlamp",S15_V161_ROSTER_VERSION),prior=oldBench.aiLateGamePoolIdentity("frostlamp",S15_V160_ROSTER_VERSION);
check(pool.poolHash===protocol.poolHash&&prior.poolHash===protocol.baselinePoolHash&&pool.poolHash!==prior.poolHash,"pool drift");
type Row=AiWinnersBreadReceipt&{seed:number;profile:string};
type Game={seed:number;steps:number;sha256:string;rows:Row[]};
const games:Game[]=[],compatibility=[];
let phases=0,verifiedSaves=0;
const journal=arg("--journal");writeFileSync(journal,"",{flag:"wx"});
for(let seed=range.startSeed;seed<range.startSeed+range.seeds;seed++){
  let s=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V161_ROSTER_VERSION),steps=0;
  check(s.spellPool[S15_WINNERS_BREAD_ID]>0,"missing neutral spell stock");
  const digest=createHash("sha256").update(hash(s)),rows:Row[]=[];
  while(s.phase!=="gameOver"&&steps<80){
    const countBefore=rows.length;
    const next=advanceHeadlessGameWithWinnersBreadDiagnostics(s,row=>{
      if(row.kind==="purchase")check(row.cost>=0,"invalid purchase");
      else if(row.kind==="cast"){
        check(row.attackDelta>=2+row.bonusAttack&&row.healthDelta>=3+row.bonusHealth,"immediate buff below printed");
        check(row.pendingAttackDelta===4+row.bonusAttack&&row.pendingHealthDelta===6+row.bonusHealth,"delayed snapshot drift");
      }else{
        check(row.attack>0&&row.health>0,"empty pending receipt");
        check(row.eligible?(row.result==="win"&&row.attackDelta>=row.attack&&row.healthDelta>=row.health):(row.attackDelta===0&&row.healthDelta===0),"incorrect actual settlement");
      }
      rows.push({...row,seed,profile:getAiStrategyProfile(row.seat).id});
    });
    check(hash(next)===hash(advanceHeadlessGame(s)),"observer parity drift "+seed+"/"+steps);
    if(rows.length>countBefore){check(normalizePersistedGameState(JSON.parse(JSON.stringify(next))),"save rejected");verifiedSaves++;}
    s=next;steps++;digest.update(hash(s));
  }
  check(s.phase==="gameOver","truncated "+seed);phases+=steps;
  const g={seed,steps,sha256:digest.digest("hex"),rows};games.push(g);
  appendFileSync(journal,JSON.stringify({kind:"new",...g})+"\n");
  console.error("complete",seed,steps,rows.length);
}
for(let seed=compatRange.startSeed;seed<compatRange.startSeed+compatRange.seeds;seed++){
  let a=oldBench.createAiLateGameBenchmarkGame("frostlamp",seed,S15_V160_ROSTER_VERSION),b=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V160_ROSTER_VERSION),steps=0;
  check(hash(a)===hash(b),"old initial drift");const digest=createHash("sha256").update(hash(a));
  while(b.phase!=="gameOver"&&steps<80){
    a=old.advanceHeadlessGame(a);b=advanceHeadlessGame(b);steps++;check(hash(a)===hash(b),"old phase drift "+seed+"/"+steps);digest.update(hash(b));
  }
  check(a.phase==="gameOver"&&b.phase==="gameOver","old truncated");
  const row={seed,steps,sha256:digest.digest("hex")};compatibility.push(row);
  appendFileSync(journal,JSON.stringify({kind:"legacy",...row})+"\n");console.error("compatible",seed,steps);
}
const rows=games.flatMap(g=>g.rows).filter(r=>r.seat!=="player-0");
const purchases=rows.filter(r=>r.kind==="purchase"),casts=rows.filter(r=>r.kind==="cast"),settlements=rows.filter(r=>r.kind==="settle");
const paidCasts=casts.filter(c=>purchases.some(p=>p.seed===c.seed&&p.seat===c.seat&&p.spellId===c.spellId&&p.round<=c.round));
const wins=settlements.filter(r=>r.eligible),expired=settlements.filter(r=>!r.eligible&&r.result!=="absent");
const report={protocol:protocol.protocol,range,compatRange,pool,prior,completed:games.length,phases,verifiedSaves,
  purchases:purchases.length,casts:casts.length,paidCasts:paidCasts.length,settlements:settlements.length,winningSettlements:wins.length,
  expiredSettlements:expired.length,lateCasts:casts.filter(c=>c.round>=9).length,lateWins:wins.filter(c=>c.round>=10).length,
  profiles:[...new Set(casts.map(r=>r.profile))].sort(),games:games.map(({rows,...g})=>({...g,receiptCount:rows.length})),
  compatibility,legacyExactPhases:compatibility.reduce((a,b)=>a+b.steps,0),rawSha256:fileSha(journal)};
writeFileSync(arg("--report"),JSON.stringify(report,null,2)+"\n");
check(paidCasts.length>0&&wins.length>0&&expired.length>0,"natural coverage minimum not reached");
