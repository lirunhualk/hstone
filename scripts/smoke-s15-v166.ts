/** Frozen new card smoke; exact normal/observed parity, not a policy comparison. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {aiLateGamePoolIdentity,createAiLateGameBenchmarkGame} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics,advanceHeadlessGameWithGeopriestessDiagnostics,type AiGeopriestessGemReceipt} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V166_ROSTER_VERSION,S15_VOIDTOUCHED_GEOPRIESTESS_ID as ID} from "../lib/game/s15-rotation-v166.ts";
import {S15_V165_ROSTER_VERSION} from "../lib/game/s15-rotation-v165.ts";
import {verifyBalancedSeedManifest} from "./verify-balanced-seed-manifest.ts";
const spec={blockStart:103150001,blockSize:2000,salt:"r180-v166-geopriestess-v1",candidateCount:256,selectCount:32},compatRange={startSeed:103153001,seeds:8};
const hash=(v:unknown)=>createHash("sha256").update(JSON.stringify(v)).digest("hex");
const fileSha=(p:string)=>createHash("sha256").update(readFileSync(p)).digest("hex");
function check(v:unknown,m:string):asserts v{if(!v)throw Error(m);}
function arg(k:string):string{const i=process.argv.indexOf(k);check(i>=0&&!!process.argv[i+1],"missing "+k);return process.argv[i+1];}
const protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
check(hash(spec)===hash(protocol.spec)&&hash(compatRange)===hash(protocol.compatRange)&&protocol.maxPhases===80,"frozen range drift");
for(const [p,sha] of Object.entries(protocol.candidateFilesSha256))check(fileSha(p)===sha,"candidate drift "+p);
const base=resolve(arg("--baseline-dir"));
for(const [p,sha] of Object.entries(protocol.baselineFilesSha256))check(fileSha(resolve(base,p))===sha,"baseline drift "+p);
const old=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href);
const oldBench=await import(pathToFileURL(resolve(base,"scripts/benchmark-ai-late-game.ts")).href);
const oldLedger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href);
oldLedger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});oldLedger.assertAiBenchmarkSeedAccess(compatRange);
const manifest=readFileSync(arg("--manifest"),"utf8"),verified=verifyBalancedSeedManifest(manifest,protocol.manifestSha256,S15_V166_ROSTER_VERSION);
check(hash(JSON.parse(manifest).request)===hash(spec),"manifest drift");
const pool=aiLateGamePoolIdentity("frostlamp",S15_V166_ROSTER_VERSION),prior=oldBench.aiLateGamePoolIdentity("frostlamp",S15_V165_ROSTER_VERSION);
check(pool.poolHash===protocol.poolHash&&prior.poolHash===protocol.baselinePoolHash&&pool.poolHash!==prior.poolHash,"pool drift");
const journal=arg("--journal");writeFileSync(journal,"",{flag:"wx"});
type Seen={seat:string;round:number;id:string;zone:string;golden:boolean};
type Game={seed:number;eligible:boolean;steps:number;sha256:string;seen:Seen[];purchases:number;verifiedSaves:number;gems:AiGeopriestessGemReceipt[]};
const games:Game[]=[],legacy=[];
for(const seed of verified.schedule){
  let s=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V166_ROSTER_VERSION),steps=0,purchases=0,verifiedSaves=0;
  const eligible=s.activeTribes.includes("quilboar"),seen:Seen[]=[],gems:AiGeopriestessGemReceipt[]=[];
  const digest=createHash("sha256").update(hash(s));
  while(s.phase!=="gameOver"&&steps<80){
    check(!Object.hasOwn(s.pool,"BG26_175"),"Surprise shared stock appeared");
    const next=advanceHeadlessGameWithGeopriestessDiagnostics(s,r=>{
      check(r.sourceId!==r.targetId&&r.index>=0&&r.index<r.count&&r.count===(r.golden?4:2),"Gem receipt identity/count");
      check(r.gemAttackDelta>=r.printedAttack&&r.gemHealthDelta>=r.printedHealth,"missing actual gem delta");gems.push(r);
    });
    const flow=advanceHeadlessGameWithRecruitFlowDiagnostics(s,row=>{purchases+=row.purchases.filter(p=>p.definitionId===ID).length;});
    check(hash(next)===hash(flow)&&hash(next)===hash(advanceHeadlessGame(s)),"observation drift "+seed+"/"+steps);
    for(const p of next.players)for(const [zone,cards] of [["board",p.board],["hand",p.hand],["shop",p.shop],["ghostHand",p.ghostHand]] as const)
      for(const card of cards??[])if(card.kind==="minion"&&card.definitionId===ID)seen.push({seat:p.id,round:next.round,id:card.instanceId,zone,golden:card.golden});
    if(s.phase==="recruit"||seen.length>0){check(normalizePersistedGameState(JSON.parse(JSON.stringify(next))),"save rejected "+seed+"/"+steps);verifiedSaves++;}
    s=next;steps++;digest.update(hash(s));
  }
  check(s.phase==="gameOver","truncation "+seed);
  const g={seed,eligible,steps,sha256:digest.digest("hex"),seen,purchases,verifiedSaves,gems};games.push(g);
  appendFileSync(journal,JSON.stringify({kind:"new",...g})+"\n");console.error("complete",seed,steps,seen.length,purchases,gems.length,verifiedSaves);
}
for(let seed=compatRange.startSeed;seed<compatRange.startSeed+compatRange.seeds;seed++){
  let a=oldBench.createAiLateGameBenchmarkGame("frostlamp",seed,S15_V165_ROSTER_VERSION),b=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V165_ROSTER_VERSION),steps=0;
  check(hash(a)===hash(b)&&!Object.hasOwn(b.pool,ID),"legacy initial drift");const d=createHash("sha256").update(hash(b));
  while(b.phase!=="gameOver"&&steps<80){a=old.advanceHeadlessGame(a);b=advanceHeadlessGame(b);steps++;check(hash(a)===hash(b),"legacy drift "+seed+"/"+steps);d.update(hash(b));}
  check(a.phase==="gameOver"&&b.phase==="gameOver","legacy truncated");const g={seed,steps,sha256:d.digest("hex")};legacy.push(g);appendFileSync(journal,JSON.stringify({kind:"legacy",...g})+"\n");console.error("compatible",seed,steps);
}
const gems=games.flatMap(g=>g.gems);
const report={protocol:protocol.protocol,spec,compatRange,pool,prior,completed:games.length,phases:games.reduce((n,g)=>n+g.steps,0),
  eligibleGames:games.filter(g=>g.eligible).length,seenEntityPhases:games.reduce((n,g)=>n+g.seen.length,0),seenGames:games.filter(g=>g.seen.length>0).length,
  purchases:games.reduce((n,g)=>n+g.purchases,0),verifiedSaves:games.reduce((n,g)=>n+g.verifiedSaves,0),gemPulses:gems.length,
  recruitGems:gems.filter(r=>r.phase==="recruit").length,combatGems:gems.filter(r=>r.phase==="combat").length,
  goldenGems:gems.filter(r=>r.golden).length,ghostGems:gems.filter(r=>r.ghost).length,lateGems:gems.filter(r=>r.round>=9).length,
  gemGames:games.filter(g=>g.gems.length>0).length,gemSeats:[...new Set(gems.map(r=>r.seat))].sort(),legacyCompleted:legacy.length,legacyPhases:legacy.reduce((n,g)=>n+g.steps,0),journalSha256:fileSha(journal),promotion:false};
writeFileSync(arg("--report"),JSON.stringify(report,null,2)+"\n");console.log(JSON.stringify(report,null,2));
