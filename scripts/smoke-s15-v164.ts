/** Frozen natural new-card smoke, independent old-v163 compatibility. No AI rank claim. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {aiLateGamePoolIdentity,createAiLateGameBenchmarkGame} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics,advanceHeadlessGameWithBonusKeywordGainDiagnostics,type AiBonusKeywordGainReceipt} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V164_ROSTER_VERSION,S15_CRAFTY_COOKFIRE_ID,COOKFIRE_KEYWORD_GAINS_COUNTER,COOKFIRE_REWARD_ID} from "../lib/game/s15-rotation-v164.ts";
import {S15_V163_ROSTER_VERSION} from "../lib/game/s15-rotation-v163.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
const range={startSeed:103110001,seeds:32},compatRange={startSeed:103111001,seeds:8};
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
const pool=aiLateGamePoolIdentity("frostlamp",S15_V164_ROSTER_VERSION),prior=oldBench.aiLateGamePoolIdentity("frostlamp",S15_V163_ROSTER_VERSION);
check(pool.poolHash===protocol.poolHash&&prior.poolHash===protocol.baselinePoolHash&&pool.poolHash!==prior.poolHash,"pool drift");
const journal=arg("--journal");writeFileSync(journal,"",{flag:"wx"});
type Purchase={seat:string;profile:string;round:number;id:string};
type CombatProgress={seat:string;profile:string;round:number;id:string;progress:number;ghost:boolean;golden:boolean};
type Reward={seat:string;round:number;id:string;result:string};
type PersistentProgress={seat:string;profile:string;round:number;id:string;before:number;after:number;golden:boolean};
type Game={seed:number;eligible:boolean;steps:number;sha256:string;purchases:Purchase[];combat:CombatProgress[];rewards:Reward[];persistent:PersistentProgress[];watcherBoardPhases:number;receipts:AiBonusKeywordGainReceipt[];verifiedSaves:number};
const games:Game[]=[],legacy=[];
for(let seed=range.startSeed;seed<range.startSeed+range.seeds;seed++){
  let s=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V164_ROSTER_VERSION),steps=0,watcherBoardPhases=0,verifiedSaves=0;
  const eligible=s.activeTribes.includes("elemental");
  check((s.pool[S15_CRAFTY_COOKFIRE_ID]>0)===eligible,"pool eligibility");
  const digest=createHash("sha256").update(hash(s)),purchases:Purchase[]=[],combat:CombatProgress[]=[],rewards:Reward[]=[],persistent:PersistentProgress[]=[],receipts:AiBonusKeywordGainReceipt[]=[];
  while(s.phase!=="gameOver"&&steps<80){
    let observed=false;
    const next=advanceHeadlessGameWithRecruitFlowDiagnostics(s,row=>{
      if(row.seat==="player-0")return;
      for(const p of row.purchases.filter(p=>p.definitionId===S15_CRAFTY_COOKFIRE_ID)){
        check(p.kind==="minion","wrong purchase kind");purchases.push({seat:row.seat,profile:row.profile,round:row.round,id:p.instanceId});observed=true;
      }
      watcherBoardPhases+=row.afterActions.board.filter(c=>c.definitionId===S15_CRAFTY_COOKFIRE_ID).length;
    });
    const keyword=advanceHeadlessGameWithBonusKeywordGainDiagnostics(s,r=>receipts.push(r));
    check(hash(next)===hash(keyword)&&hash(next)===hash(advanceHeadlessGame(s)),"observation drift "+seed+"/"+steps);
    if(s.phase==="recruit")for(const battle of next.lastRoundBattles.filter(b=>b.round===s.round)){
      const ids=new Map<string,{ghost:boolean;golden:boolean;seat:string}>();
      for(const e of battle.events){
        if(e.type!=="trigger"||e.actorMinion?.definitionId!==S15_CRAFTY_COOKFIRE_ID||!e.message.includes("使命进度"))continue;
        check(e.actorPlayerId&&e.actorInstanceId,"invalid progress actor");
        const ghost=!!battle.isGhost&&e.actorPlayerId===battle.playerBId,progress=e.actorMinion.effectCounters![COOKFIRE_KEYWORD_GAINS_COUNTER];
        check(Number.isInteger(progress)&&progress>=1&&progress<=8&&(progress===8)===(e.actorMinion.effectCounters!.missionCompleted===1),"invalid mission progress");
        combat.push({seat:e.actorPlayerId,profile:getAiStrategyProfile(e.actorPlayerId).id,round:s.round,id:e.actorInstanceId,progress,ghost,golden:e.actorMinion.golden});
        if(progress===8)ids.set(e.actorInstanceId,{ghost,golden:e.actorMinion.golden,seat:e.actorPlayerId});observed=true;
      }
      for(const [id,source] of ids){
        const events=battle.events.filter(e=>e.type==="cardGain"&&e.actorInstanceId===id&&e.actorPlayerId===source.seat);
        check(source.ghost?events.length===0:events.length===(source.golden?2:1),"wrong combat grant count");
        for(const e of events){
          check(e.cardGainResult==="added"||e.cardGainResult==="handFull","bad grant result");
          if(e.minion)check(e.minion.definitionId===COOKFIRE_REWARD_ID&&e.minion.poolCopies===0&&!e.minion.golden,"wrong visible reward");
          rewards.push({seat:source.seat,round:s.round,id,result:e.cardGainResult});
        }
      }
    }
    for(const p of next.players){
      if(p.id==="player-0"||!p.alive)continue;
      const oldOwner=s.players.find(c=>c.id===p.id)!;
      for(const c of [...p.board,...p.hand])if(c.kind==="minion"&&c.definitionId===S15_CRAFTY_COOKFIRE_ID){
        const prev=[...oldOwner.board,...oldOwner.hand].find(x=>x.instanceId===c.instanceId&&x.kind==="minion");
        const before=prev?.kind==="minion"?prev.effectCounters![COOKFIRE_KEYWORD_GAINS_COUNTER]??0:0,after=c.effectCounters![COOKFIRE_KEYWORD_GAINS_COUNTER]??0;
        check(Number.isInteger(after)&&after>=0&&after<=8&&(after===8)===(c.effectCounters!.missionCompleted===1),"invalid live mission");
        if(prev&&after>before){persistent.push({seat:p.id,profile:getAiStrategyProfile(p.id).id,round:s.round,id:c.instanceId,before,after,golden:c.golden});observed=true;}
      }
    }
    if(observed){check(normalizePersistedGameState(JSON.parse(JSON.stringify(next))),"save rejected "+seed+"/"+steps);verifiedSaves++;}
    s=next;steps++;digest.update(hash(s));
  }
  check(s.phase==="gameOver","truncated "+seed);
  const g={seed,eligible,steps,sha256:digest.digest("hex"),purchases,combat,rewards,persistent,watcherBoardPhases,receipts,verifiedSaves};
  games.push(g);appendFileSync(journal,JSON.stringify({kind:"new",...g})+"\n");
  console.error("complete",seed,steps,purchases.length,watcherBoardPhases,combat.length,rewards.length,persistent.length);
}
for(let seed=compatRange.startSeed;seed<compatRange.startSeed+compatRange.seeds;seed++){
  let a=oldBench.createAiLateGameBenchmarkGame("frostlamp",seed,S15_V163_ROSTER_VERSION),b=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V163_ROSTER_VERSION),steps=0;
  check(hash(a)===hash(b),"legacy initial drift");
  const d=createHash("sha256").update(hash(a));
  while(b.phase!=="gameOver"&&steps<80){a=old.advanceHeadlessGame(a);b=advanceHeadlessGame(b);steps++;check(hash(a)===hash(b),"legacy drift "+seed+"/"+steps);d.update(hash(b));}
  check(a.phase==="gameOver"&&b.phase==="gameOver","legacy truncated");
  const g={seed,steps,sha256:d.digest("hex")};legacy.push(g);appendFileSync(journal,JSON.stringify({kind:"legacy",...g})+"\n");console.error("compatible",seed,steps);
}
const rows=games.flatMap(g=>g.combat),rewards=games.flatMap(g=>g.rewards),progress=games.flatMap(g=>g.persistent);
const report={protocol:protocol.protocol,range,compatRange,pool,prior,completed:games.length,phases:games.reduce((n,g)=>n+g.steps,0),
  eligibleGames:games.filter(g=>g.eligible).length,purchaseCount:games.reduce((n,g)=>n+g.purchases.length,0),watcherBoardPhases:games.reduce((n,g)=>n+g.watcherBoardPhases,0),
  realFormalCombatProgress:rows.filter(r=>r.seat!=="player-0"&&!r.ghost).length,
  formalCombatCompletions:rows.filter(r=>r.seat!=="player-0"&&!r.ghost&&r.progress===8).length,
  formalCombatRewardsAdded:rewards.filter(r=>r.seat!=="player-0"&&r.result==="added").length,
  formalCombatRewardsBlocked:rewards.filter(r=>r.seat!=="player-0"&&r.result==="handFull").length,
  formalPersistentProgress:progress.length,formalPersistentCompletions:progress.filter(r=>r.after===8).length,
  lateFormalPersistentProgress:progress.filter(r=>r.round>=9).length,verifiedSaves:games.reduce((n,g)=>n+g.verifiedSaves,0),
  profiles:[...new Set(games.flatMap(g=>g.purchases.map(p=>p.profile)))].sort(),legacyCompleted:legacy.length,legacyPhases:legacy.reduce((n,g)=>n+g.steps,0),
  journalSha256:fileSha(journal),promotion:false};
writeFileSync(arg("--report"),JSON.stringify(report,null,2)+"\n");
console.log(JSON.stringify(report,null,2));
