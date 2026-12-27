/** Fixed Tier 7 card release smoke: no treatment, no policy comparison. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {aiLateGamePoolIdentity,createAiLateGameBenchmarkGame} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics,advanceHeadlessGameWithSlabDiagnostics,type AiSlabPurchaseReceipt} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V167_ROSTER_VERSION,S15_STONE_AGE_SLAB_ID as ID} from "../lib/game/s15-rotation-v167.ts";
import {S15_V166_ROSTER_VERSION} from "../lib/game/s15-rotation-v166.ts";
import {hashedCandidateSeeds} from "./select-balanced-tribe-seeds.ts";
const spec={blockStart:103180001,blockSize:2000,salt:"r182-v167-slab-v1",candidateCount:2000};
const compatRange={startSeed:103183001,seeds:8},unconditionalCount=16,targetedCount=12;
const hash=(v:unknown)=>createHash("sha256").update(JSON.stringify(v)).digest("hex");
const fileSha=(p:string)=>createHash("sha256").update(readFileSync(p)).digest("hex");
function check(v:unknown,m:string):asserts v{if(!v)throw Error(m);}
function arg(k:string):string{const i=process.argv.indexOf(k);check(i>=0&&!!process.argv[i+1],"missing "+k);return process.argv[i+1];}
type Choice={seed:number;stratum:"unconditional"|"norgannon-elemental";event:string|null;elemental:boolean};
function schedule():Choice[]{
  const candidates=hashedCandidateSeeds(spec);
  const rows:Choice[]=[];
  let targeted=0;
  for(const [i,seed] of candidates.entries()){
    const s=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V167_ROSTER_VERSION);
    const elemental=s.activeTribes.includes("elemental"),event=s.systemEventId;
    if(i<unconditionalCount)rows.push({seed,stratum:"unconditional",event,elemental});
    else if(elemental&&event==="system-event-norgannon"){
      rows.push({seed,stratum:"norgannon-elemental",event,elemental});targeted++;
      if(targeted===targetedCount)break;
    }
  }
  check(rows.length===unconditionalCount+targetedCount,"predeclared initial-only stratum unavailable; abort, don't retune");
  return rows;
}
if(process.argv.includes("--select")){
  writeFileSync(arg("--manifest"),JSON.stringify({spec,compatRange,unconditionalCount,targetedCount,playedGames:0,schedule:schedule()},null,2)+"\n",{flag:"wx"});
}else{
  const protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
  check(hash(spec)===hash(protocol.spec)&&hash(compatRange)===hash(protocol.compatRange)&&protocol.maxPhases===80,"frozen range drift");
  for(const [p,sha] of Object.entries(protocol.candidateFilesSha256))check(fileSha(p)===sha,"candidate drift "+p);
  const base=resolve(arg("--baseline-dir"));for(const [p,sha] of Object.entries(protocol.baselineFilesSha256))check(fileSha(resolve(base,p))===sha,"baseline drift "+p);
  const old=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href),oldBench=await import(pathToFileURL(resolve(base,"scripts/benchmark-ai-late-game.ts")).href);
  const oldLedger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href);
  oldLedger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});oldLedger.assertAiBenchmarkSeedAccess(compatRange);
  const manifest=JSON.parse(readFileSync(arg("--manifest"),"utf8"));
  check(fileSha(arg("--manifest"))===protocol.manifestSha256&&hash(manifest.spec)===hash(spec)&&manifest.playedGames===0&&hash(manifest.schedule)===hash(schedule()),"manifest drift");
  const pool=aiLateGamePoolIdentity("frostlamp",S15_V167_ROSTER_VERSION),prior=oldBench.aiLateGamePoolIdentity("frostlamp",S15_V166_ROSTER_VERSION);
  check(pool.poolHash===protocol.poolHash&&prior.poolHash===protocol.baselinePoolHash&&pool.poolHash!==prior.poolHash,"pool drift");
  const journal=arg("--journal");writeFileSync(journal,"",{flag:"wx"});
  type Seen={seat:string;round:number;id:string;zone:string;golden:boolean};
  type Game=Choice&{steps:number;sha256:string;seen:Seen[];purchases:number;activations:number;verifiedSaves:number;receipts:AiSlabPurchaseReceipt[]};
  const games:Game[]=[],legacy=[];
  for(const row of manifest.schedule as Choice[]){
    const {seed}=row;let s=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V167_ROSTER_VERSION),steps=0,purchases=0,activations=0,verifiedSaves=0;
    check(s.systemEventId===row.event&&s.activeTribes.includes("elemental")===row.elemental,"initial drift");
    const seen:Seen[]=[],receipts:AiSlabPurchaseReceipt[]=[],digest=createHash("sha256").update(hash(s));
    while(s.phase!=="gameOver"&&steps<80){
      check(!Object.hasOwn(s.pool,"BG34_950")&&!Object.hasOwn(s.pool,"BG26_175"),"legacy stock appeared");
      const next=advanceHeadlessGameWithSlabDiagnostics(s,r=>{
        let a=r.beforeAttack,h=r.beforeHealth;
        for(const m of r.multipliers){check(m===2||m===3,"bad multiplier");a=(a+30+r.bonusAttack)*m;h=(h+30+r.bonusHealth)*m;}
        check(a===r.afterAttack&&h===r.afterHealth,"actual purchase formula drift");receipts.push(r);
      });
      const flow=advanceHeadlessGameWithRecruitFlowDiagnostics(s,r=>{purchases+=r.purchases.filter(p=>p.definitionId===ID).length;activations+=(r.activations??[]).filter(a=>a.sourceDefinitionId===ID).length;});
      check(hash(next)===hash(flow)&&hash(next)===hash(advanceHeadlessGame(s)),"observation drift "+seed+"/"+steps);
      for(const p of next.players)for(const [zone,cards] of [["board",p.board],["hand",p.hand],["shop",p.shop],["ghostHand",p.ghostHand]] as const)
        for(const card of cards??[])if(card.kind==="minion"&&card.definitionId===ID)seen.push({seat:p.id,round:next.round,id:card.instanceId,zone,golden:card.golden});
      check(normalizePersistedGameState(JSON.parse(JSON.stringify(next))),"save rejected "+seed+"/"+steps);verifiedSaves++;
      s=next;steps++;digest.update(hash(s));
    }
    check(s.phase==="gameOver","truncation "+seed);
    const g={...row,steps,sha256:digest.digest("hex"),seen,purchases,activations,verifiedSaves,receipts};games.push(g);
    appendFileSync(journal,JSON.stringify({kind:"new",...g})+"\n");console.error("complete",seed,row.stratum,steps,seen.length,purchases,activations,receipts.length,verifiedSaves);
  }
  for(let seed=compatRange.startSeed;seed<compatRange.startSeed+compatRange.seeds;seed++){
    let a=oldBench.createAiLateGameBenchmarkGame("frostlamp",seed,S15_V166_ROSTER_VERSION),b=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V166_ROSTER_VERSION),steps=0;
    check(hash(a)===hash(b)&&!Object.hasOwn(b.pool,ID),"legacy initial drift");const d=createHash("sha256").update(hash(b));
    while(b.phase!=="gameOver"&&steps<80){a=old.advanceHeadlessGame(a);b=advanceHeadlessGame(b);steps++;check(hash(a)===hash(b),"legacy drift "+seed+"/"+steps);d.update(hash(b));}
    check(a.phase==="gameOver"&&b.phase==="gameOver","legacy truncated");const g={seed,steps,sha256:d.digest("hex")};legacy.push(g);appendFileSync(journal,JSON.stringify({kind:"legacy",...g})+"\n");console.error("compatible",seed,steps);
  }
  const receipts=games.flatMap(g=>g.receipts);
  const report={protocol:protocol.protocol,spec,compatRange,pool,prior,completed:games.length,phases:games.reduce((n,g)=>n+g.steps,0),
    targetedGames:games.filter(g=>g.stratum==="norgannon-elemental").length,elementalGames:games.filter(g=>g.elemental).length,seenEntityPhases:games.reduce((n,g)=>n+g.seen.length,0),seenGames:games.filter(g=>g.seen.length>0).length,
    purchases:games.reduce((n,g)=>n+g.purchases,0),activations:games.reduce((n,g)=>n+g.activations,0),verifiedSaves:games.reduce((n,g)=>n+g.verifiedSaves,0),
    purchaseSettlements:receipts.length,goldenSettlements:receipts.filter(r=>r.multipliers.includes(3)).length,lateSettlements:receipts.filter(r=>r.round>=9).length,settlementGames:games.filter(g=>g.receipts.length>0).length,
    settlementSeats:[...new Set(receipts.map(r=>r.seat))].sort(),legacyCompleted:legacy.length,legacyPhases:legacy.reduce((n,g)=>n+g.steps,0),journalSha256:fileSha(journal),promotion:false};
  writeFileSync(arg("--report"),JSON.stringify(report,null,2)+"\n");console.log(JSON.stringify(report,null,2));
}
