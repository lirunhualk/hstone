/** Frozen generated-only rotation smoke; no AI strength extrapolation. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {aiLateGamePoolIdentity,createAiLateGameBenchmarkGame} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V165_ROSTER_VERSION,S15_GENERATED_SURPRISE_ID as ID} from "../lib/game/s15-rotation-v165.ts";
import {S15_V164_ROSTER_VERSION,S15_CRAFTY_COOKFIRE_ID} from "../lib/game/s15-rotation-v164.ts";
const range={startSeed:103120001,seeds:32},compatRange={startSeed:103121001,seeds:8};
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
const pool=aiLateGamePoolIdentity("frostlamp",S15_V165_ROSTER_VERSION),prior=oldBench.aiLateGamePoolIdentity("frostlamp",S15_V164_ROSTER_VERSION);
check(pool.poolHash===protocol.poolHash&&prior.poolHash===protocol.baselinePoolHash&&pool.poolHash!==prior.poolHash,"pool drift");
const journal=arg("--journal");writeFileSync(journal,"",{flag:"wx"});
type Seen={seat:string;round:number;id:string;zone:string;golden:boolean};
type Game={seed:number;eligible:boolean;steps:number;sha256:string;seen:Seen[];cookfirePurchases:number;verifiedSaves:number};
const games:Game[]=[],legacy=[];
for(let seed=range.startSeed;seed<range.startSeed+range.seeds;seed++){
  let s=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V165_ROSTER_VERSION),steps=0,cookfirePurchases=0,verifiedSaves=0;
  const eligible=s.activeTribes.includes("elemental"),seen:Seen[]=[];
  const digest=createHash("sha256").update(hash(s));
  while(s.phase!=="gameOver"&&steps<80){
    check(!Object.hasOwn(s.pool,ID),"shared stock appeared");
    const next=advanceHeadlessGameWithRecruitFlowDiagnostics(s,row=>{
      cookfirePurchases+=row.purchases.filter(p=>p.definitionId===S15_CRAFTY_COOKFIRE_ID).length;
    });
    check(hash(next)===hash(advanceHeadlessGame(s)),"observation drift "+seed+"/"+steps);
    for(const p of next.players){
      for(const [zone,cards] of [["board",p.board],["hand",p.hand],["shop",p.shop],["ghostHand",p.ghostHand]] as const)
        for(const card of cards??[])if(card.kind==="minion"&&card.definitionId===ID){
          check(card.poolCopies===0&&(card.poolCopiesOnPurchase??0)===0,"generated Surprise owns shared stock");
          seen.push({seat:p.id,round:next.round,id:card.instanceId,zone,golden:card.golden});
        }
    }
    if(s.phase==="recruit"||seen.length>0){
      check(normalizePersistedGameState(JSON.parse(JSON.stringify(next))),"save rejected "+seed+"/"+steps);verifiedSaves++;
    }
    s=next;steps++;digest.update(hash(s));
  }
  check(s.phase==="gameOver"&&!Object.hasOwn(s.pool,ID),"truncation or pool key");
  const g={seed,eligible,steps,sha256:digest.digest("hex"),seen,cookfirePurchases,verifiedSaves};
  games.push(g);appendFileSync(journal,JSON.stringify({kind:"new",...g})+"\n");
  console.error("complete",seed,steps,seen.length,cookfirePurchases,verifiedSaves);
}
for(let seed=compatRange.startSeed;seed<compatRange.startSeed+compatRange.seeds;seed++){
  let a=oldBench.createAiLateGameBenchmarkGame("frostlamp",seed,S15_V164_ROSTER_VERSION),b=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V164_ROSTER_VERSION),steps=0;
  check(hash(a)===hash(b)&&Object.hasOwn(b.pool,ID),"legacy initial drift");
  const d=createHash("sha256").update(hash(a));let stockOwnedPhases=0;
  while(b.phase!=="gameOver"&&steps<80){
    a=old.advanceHeadlessGame(a);b=advanceHeadlessGame(b);steps++;
    check(hash(a)===hash(b),"legacy drift "+seed+"/"+steps);d.update(hash(b));
    stockOwnedPhases+=b.players.flatMap(p=>[...p.board,...p.hand,...p.shop]).filter(c=>c.kind==="minion"&&c.definitionId===ID&&c.poolCopies>0).length;
  }
  check(a.phase==="gameOver"&&b.phase==="gameOver","legacy truncated");
  const g={seed,steps,stockOwnedPhases,sha256:d.digest("hex")};legacy.push(g);appendFileSync(journal,JSON.stringify({kind:"legacy",...g})+"\n");console.error("compatible",seed,steps,stockOwnedPhases);
}
const report={protocol:protocol.protocol,range,compatRange,pool,prior,completed:games.length,phases:games.reduce((n,g)=>n+g.steps,0),
  eligibleGames:games.filter(g=>g.eligible).length,generatedSurpriseEntityPhases:games.reduce((n,g)=>n+g.seen.length,0),
  generatedSurpriseGames:games.filter(g=>g.seen.length>0).length,cookfirePurchases:games.reduce((n,g)=>n+g.cookfirePurchases,0),
  verifiedSaves:games.reduce((n,g)=>n+g.verifiedSaves,0),legacyCompleted:legacy.length,legacyPhases:legacy.reduce((n,g)=>n+g.steps,0),
  legacyStockOwnedPhases:legacy.reduce((n,g)=>n+g.stockOwnedPhases,0),journalSha256:fileSha(journal),promotion:false};
writeFileSync(arg("--report"),JSON.stringify(report,null,2)+"\n");console.log(JSON.stringify(report,null,2));
