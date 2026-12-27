/** Fixed-build Tier 7 version smoke, not a strategy-strength comparison. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {aiLateGamePoolIdentity,createAiLateGameBenchmarkGame} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V168_ROSTER_VERSION,S15_CHAMPION_ID,S15_RAVAGER_ID} from "../lib/game/s15-rotation-v168.ts";
import {S15_V167_ROSTER_VERSION} from "../lib/game/s15-rotation-v167.ts";
import {hashedCandidateSeeds} from "./select-balanced-tribe-seeds.ts";
const spec={blockStart:103200001,blockSize:2000,salt:"r184-v168-tier-seven-v1",candidateCount:2000};
const compatRange={startSeed:103203001,seeds:8},unconditionalCount=16,targetedCount=12;
const ids=new Set([S15_CHAMPION_ID,S15_RAVAGER_ID]);
const hash=(v:unknown)=>createHash("sha256").update(JSON.stringify(v)).digest("hex");
const fileSha=(p:string)=>createHash("sha256").update(readFileSync(p)).digest("hex");
function check(v:unknown,m:string):asserts v{if(!v)throw Error(m);}
function arg(k:string):string{const i=process.argv.indexOf(k);check(i>=0&&!!process.argv[i+1],"missing "+k);return process.argv[i+1];}
type Choice={seed:number;stratum:"unconditional"|"norgannon-demon-or-dragon";event:string|null;demon:boolean;dragon:boolean};
function schedule():Choice[]{
  const rows:Choice[]=[];let targeted=0;
  for(const [i,seed] of hashedCandidateSeeds(spec).entries()){
    const s=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V168_ROSTER_VERSION);
    const demon=s.activeTribes.includes("demon"),dragon=s.activeTribes.includes("dragon"),event=s.systemEventId;
    if(i<unconditionalCount)rows.push({seed,stratum:"unconditional",event,demon,dragon});
    else if(event==="system-event-norgannon"&&(demon||dragon)){
      rows.push({seed,stratum:"norgannon-demon-or-dragon",event,demon,dragon});if(++targeted===targetedCount)break;
    }
  }
  check(rows.length===unconditionalCount+targetedCount,"initial-only stratum unavailable; abort");return rows;
}
if(process.argv.includes("--select")){
  writeFileSync(arg("--manifest"),JSON.stringify({spec,compatRange,unconditionalCount,targetedCount,playedGames:0,schedule:schedule()},null,2)+"\n",{flag:"wx"});
}else{
  const protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
  check(hash(spec)===hash(protocol.spec)&&hash(compatRange)===hash(protocol.compatRange)&&protocol.maxPhases===80,"range drift");
  for(const [p,sha] of Object.entries(protocol.candidateFilesSha256))check(fileSha(p)===sha,"candidate drift "+p);
  const base=resolve(arg("--baseline-dir"));for(const [p,sha] of Object.entries(protocol.baselineFilesSha256))check(fileSha(resolve(base,p))===sha,"baseline drift "+p);
  const old=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href),oldBench=await import(pathToFileURL(resolve(base,"scripts/benchmark-ai-late-game.ts")).href);
  const oldLedger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href);
  oldLedger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});oldLedger.assertAiBenchmarkSeedAccess(compatRange);
  const manifest=JSON.parse(readFileSync(arg("--manifest"),"utf8"));
  check(fileSha(arg("--manifest"))===protocol.manifestSha256&&hash(manifest.schedule)===hash(schedule())&&manifest.playedGames===0,"manifest drift");
  const pool=aiLateGamePoolIdentity("frostlamp",S15_V168_ROSTER_VERSION),prior=oldBench.aiLateGamePoolIdentity("frostlamp",S15_V167_ROSTER_VERSION);
  check(pool.poolHash===protocol.poolHash&&prior.poolHash===protocol.baselinePoolHash&&pool.poolHash!==prior.poolHash,"pool drift");
  const journal=arg("--journal");writeFileSync(journal,"",{flag:"wx"});
  type Seen={seat:string;round:number;id:string;definitionId:string;zone:string;golden:boolean};
  const games:{steps:number;seen:Seen[];purchases:number;seed:number}[]=[],legacy:{seed:number;steps:number}[]=[];
  for(const row of manifest.schedule as Choice[]){
    let s=createAiLateGameBenchmarkGame("frostlamp",row.seed,S15_V168_ROSTER_VERSION),steps=0,purchases=0;
    const seen:Seen[]=[],digest=createHash("sha256").update(hash(s));
    while(s.phase!=="gameOver"&&steps<80){
      check(!Object.hasOwn(s.pool,"BG27_016")&&!Object.hasOwn(s.pool,"BG27_017"),"retired stock");
      const flow=advanceHeadlessGameWithRecruitFlowDiagnostics(s,r=>{purchases+=r.purchases.filter(p=>ids.has(p.definitionId)).length;});
      check(hash(flow)===hash(advanceHeadlessGame(s)),"diagnostics drift "+row.seed+"/"+steps);
      for(const p of flow.players)for(const [zone,cards] of [["board",p.board],["hand",p.hand],["shop",p.shop],["ghostHand",p.ghostHand]] as const)
        for(const card of cards??[])if(card.kind==="minion"&&ids.has(card.definitionId))seen.push({seat:p.id,round:flow.round,id:card.instanceId,definitionId:card.definitionId,zone,golden:card.golden});
      check(normalizePersistedGameState(JSON.parse(JSON.stringify(flow))),"save rejected "+row.seed+"/"+steps);
      s=flow;steps++;digest.update(hash(s));
    }
    check(s.phase==="gameOver","truncated "+row.seed);
    const g={...row,steps,seen,purchases,sha256:digest.digest("hex")};games.push(g);appendFileSync(journal,JSON.stringify({kind:"new",...g})+"\n");console.error("new",row.seed,steps,seen.length,purchases);
  }
  for(let seed=compatRange.startSeed;seed<compatRange.startSeed+compatRange.seeds;seed++){
    let a=oldBench.createAiLateGameBenchmarkGame("frostlamp",seed,S15_V167_ROSTER_VERSION),b=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V167_ROSTER_VERSION),steps=0;
    check(hash(a)===hash(b),"legacy initial drift");const d=createHash("sha256").update(hash(b));
    while(b.phase!=="gameOver"&&steps<80){a=old.advanceHeadlessGame(a);b=advanceHeadlessGame(b);steps++;check(hash(a)===hash(b),"legacy drift "+seed+"/"+steps);d.update(hash(b));}
    check(a.phase==="gameOver"&&b.phase==="gameOver","legacy truncated");const g={seed,steps,sha256:d.digest("hex")};legacy.push(g);appendFileSync(journal,JSON.stringify({kind:"legacy",...g})+"\n");console.error("legacy",seed,steps);
  }
  const seen=games.flatMap(g=>g.seen);
  const report={protocol:protocol.protocol,spec,compatRange,pool,prior,completed:games.length,phases:games.reduce((n,g)=>n+g.steps,0),verifiedSaves:games.reduce((n,g)=>n+g.steps,0),purchases:games.reduce((n,g)=>n+g.purchases,0),seenGames:games.filter(g=>g.seen.length).length,
    byCard:[...ids].map(id=>{const rows=seen.filter(r=>r.definitionId===id);return {id,entityPhases:rows.length,lateEntityPhases:rows.filter(r=>r.round>=9).length,boardEntityPhases:rows.filter(r=>r.zone==="board").length,goldenEntityPhases:rows.filter(r=>r.golden).length,seats:[...new Set(rows.map(r=>r.seat))].sort()};}),
    legacyCompleted:legacy.length,legacyPhases:legacy.reduce((n,g)=>n+g.steps,0),journalSha256:fileSha(journal),promotion:false};
  writeFileSync(arg("--report"),JSON.stringify(report,null,2)+"\n");console.log(JSON.stringify(report,null,2));
}
