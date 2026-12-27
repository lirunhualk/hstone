/** Fixed new-card smoke, independent old-pool phase compatibility; no AI rank claim. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {aiLateGamePoolIdentity,createAiLateGameBenchmarkGame} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics,advanceHeadlessGameWithBonusKeywordGainDiagnostics,type AiBonusKeywordGainReceipt} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V163_ROSTER_VERSION,S15_DESERT_DUELIST_ID} from "../lib/game/s15-rotation-v163.ts";
import {S15_V162_ROSTER_VERSION} from "../lib/game/s15-rotation-v162.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
const range={startSeed:103090001,seeds:32},compatRange={startSeed:103091001,seeds:8};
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
const pool=aiLateGamePoolIdentity("frostlamp",S15_V163_ROSTER_VERSION),prior=oldBench.aiLateGamePoolIdentity("frostlamp",S15_V162_ROSTER_VERSION);
check(pool.poolHash===protocol.poolHash&&prior.poolHash===protocol.baselinePoolHash&&pool.poolHash!==prior.poolHash,"pool drift");
const journal=arg("--journal");writeFileSync(journal,"",{flag:"wx"});
type Purchase={seat:string;profile:string;round:number;id:string};
type CombatPulse={seat:string;profile:string;round:number;id:string;golden:boolean;ghost:boolean;retained:boolean};
type Temple={seat:string;profile:string;round:number;target:string;delta:number};
type Game={seed:number;eligible:boolean;steps:number;sha256:string;purchases:Purchase[];combat:CombatPulse[];temple:Temple[];watcherBoardPhases:number;receipts:AiBonusKeywordGainReceipt[];verifiedSaves:number};
const games:Game[]=[],legacy=[];
for(let seed=range.startSeed;seed<range.startSeed+range.seeds;seed++){
  let s=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V163_ROSTER_VERSION),steps=0,watcherBoardPhases=0,verifiedSaves=0;
  const eligible=s.activeTribes.includes("elemental");
  check((s.pool[S15_DESERT_DUELIST_ID]>0)===eligible,"pool eligibility");
  const digest=createHash("sha256").update(hash(s)),purchases:Purchase[]=[],combat:CombatPulse[]=[],temple:Temple[]=[],receipts:AiBonusKeywordGainReceipt[]=[];
  while(s.phase!=="gameOver"&&steps<80){
    let observed=false;
    const next=advanceHeadlessGameWithRecruitFlowDiagnostics(s,row=>{
      if(row.seat==="player-0")return;
      for(const p of row.purchases.filter(p=>p.definitionId===S15_DESERT_DUELIST_ID)){
        check(p.kind==="minion","wrong purchase kind");purchases.push({seat:row.seat,profile:row.profile,round:row.round,id:p.instanceId});observed=true;
      }
      const owned=row.afterActions.board.filter(c=>c.definitionId===S15_DESERT_DUELIST_ID);
      watcherBoardPhases+=owned.length;
      for(const a of row.activations??[])if(a.targetDefinitionId===S15_DESERT_DUELIST_ID&&a.sourceDefinitionId==="s15-BG37_312"){
        check(a.goldCost===0&&a.targetId!==null&&a.targetStatsBefore!==null&&a.targetStatsAfter!==null,"wrong Temple receipt");
        temple.push({seat:row.seat,profile:row.profile,round:row.round,target:a.targetId,delta:a.targetStatsAfter-a.targetStatsBefore});observed=true;
      }
    });
    const keyword=advanceHeadlessGameWithBonusKeywordGainDiagnostics(s,r=>receipts.push(r));
    check(hash(next)===hash(keyword)&&hash(next)===hash(advanceHeadlessGame(s)),"observation drift "+seed+"/"+steps);
    if(s.phase==="recruit")for(const battle of next.lastRoundBattles.filter(b=>b.round===s.round)){
      for(const e of battle.events){
        if(!e.message.includes("因友方获得额外关键词")||!e.message.includes("沙漠决斗者"))continue;
        check(e.actorPlayerId&&e.targetPlayerId===e.actorPlayerId&&e.targetInstanceId&&e.attackDelta===6&&typeof e.healthDelta==="number"&&e.healthDelta>=6,"wrong stat pulse");
        const ghost=!!battle.isGhost&&e.actorPlayerId===battle.playerBId;
        check(!ghost||!e.retained,"ghost persistent growth");
        combat.push({seat:e.actorPlayerId,profile:getAiStrategyProfile(e.actorPlayerId).id,round:s.round,id:e.targetInstanceId,golden:e.message.startsWith("金色"),ghost,retained:!!e.retained});observed=true;
      }
    }
    if(observed){check(normalizePersistedGameState(JSON.parse(JSON.stringify(next))),"save rejected "+seed+"/"+steps);verifiedSaves++;}
    s=next;steps++;digest.update(hash(s));
  }
  check(s.phase==="gameOver","truncated "+seed);
  const g={seed,eligible,steps,sha256:digest.digest("hex"),purchases,combat,temple,watcherBoardPhases,receipts,verifiedSaves};
  games.push(g);appendFileSync(journal,JSON.stringify({kind:"new",...g})+"\n");
  console.error("complete",seed,steps,purchases.length,watcherBoardPhases,combat.length,temple.length);
}
for(let seed=compatRange.startSeed;seed<compatRange.startSeed+compatRange.seeds;seed++){
  let a=oldBench.createAiLateGameBenchmarkGame("frostlamp",seed,S15_V162_ROSTER_VERSION),b=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V162_ROSTER_VERSION),steps=0;
  check(hash(a)===hash(b),"legacy initial drift");
  const d=createHash("sha256").update(hash(a));
  while(b.phase!=="gameOver"&&steps<80){a=old.advanceHeadlessGame(a);b=advanceHeadlessGame(b);steps++;check(hash(a)===hash(b),"legacy drift "+seed+"/"+steps);d.update(hash(b));}
  check(a.phase==="gameOver"&&b.phase==="gameOver","legacy truncated");
  const g={seed,steps,sha256:d.digest("hex")};legacy.push(g);appendFileSync(journal,JSON.stringify({kind:"legacy",...g})+"\n");console.error("compatible",seed,steps);
}
const report={protocol:protocol.protocol,range,compatRange,pool,prior,completed:games.length,phases:games.reduce((n,g)=>n+g.steps,0),
  eligibleGames:games.filter(g=>g.eligible).length,purchaseCount:games.reduce((n,g)=>n+g.purchases.length,0),watcherBoardPhases:games.reduce((n,g)=>n+g.watcherBoardPhases,0),
  aiCombatPulses:games.flatMap(g=>g.combat).filter(r=>r.seat!=="player-0"&&!r.ghost).length,
  aiLateCombatPulses:games.flatMap(g=>g.combat).filter(r=>r.seat!=="player-0"&&!r.ghost&&r.round>=9).length,
  templeTargetActivations:games.reduce((n,g)=>n+g.temple.length,0),verifiedSaves:games.reduce((n,g)=>n+g.verifiedSaves,0),
  profiles:[...new Set(games.flatMap(g=>g.purchases.map(p=>p.profile)))].sort(),legacyCompleted:legacy.length,legacyPhases:legacy.reduce((n,g)=>n+g.steps,0)};
appendFileSync(journal,JSON.stringify({kind:"summary",report})+"\n");writeFileSync(arg("--summary"),JSON.stringify(report,null,2)+"\n");
