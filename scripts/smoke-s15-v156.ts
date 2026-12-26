/** Independent natural v156 damage-ledger and Pain Promoter rule smoke.
 * Nothing here changes a policy or evaluates cross-pool relative strength. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import {gzipSync} from "node:zlib";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithHeroDamageHistoryDiagnostics,type AiHeroDamageHistoryReceipt} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V156_ROSTER_VERSION,S15_PAIN_PROMOTER_ID} from "../lib/game/s15-rotation-v156.ts";
import {S15_V155_ROSTER_VERSION} from "../lib/game/s15-rotation-v155.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
import type {GameState} from "../lib/game/types.ts";

const range={startSeed:102902001,seeds:32},compatRange={startSeed:102903001,seeds:8};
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
const pool=aiLateGamePoolIdentity("frostlamp",S15_V156_ROSTER_VERSION),prior=oldBench.aiLateGamePoolIdentity("frostlamp",S15_V155_ROSTER_VERSION);
check(pool.poolHash===protocol.poolHash&&prior.poolHash===protocol.baselinePoolHash&&pool.poolHash!==prior.poolHash,"pool drift");
type RawReceipt=AiHeroDamageHistoryReceipt&{seed:number;round:number;phase:string;profile:string};
const receipts:RawReceipt[]=[],purchases:Array<{seed:number;round:number;seat:string;profile:string;instanceId:string;currency:"gold"|"health";cost:number;boardAfterActions:boolean}>=[],
  trajectories=[],compatibility=[];
let completed=0,eligibleGames=0,phases=0,ownedChecks=0,verifiedSaves=0,allFormalTurns=0,
  lateFormalTurns=0,coverageRounds=0,ghostFights=0,combatBuffs=0;
const targetChecks=(s:GameState)=>{
  for(const p of s.players){
    const h=p.heroDamageTakenThisGame;check(Number.isSafeInteger(h)&&h!>=0,"invalid ledger");
    for(const [zone,cards] of [["board",p.board],["shop",p.shop],["hand",p.hand],["ghostHand",p.ghostHand]] as const){
      for(const c of cards){
        if(c.kind!=="minion"||c.definitionId!==S15_PAIN_PROMOTER_ID)continue;
        const scale=c.golden?2:1;
        check((c.whereverAttackBonus??0)===h!*scale&&(c.whereverHealthBonus??0)===h!*2*scale,
          "stale physical card "+s.seed+"/"+s.round+"/"+p.id+"/"+zone+"/"+c.instanceId+" "+JSON.stringify({h,wa:c.whereverAttackBonus,wh:c.whereverHealthBonus,g:c.golden}));
        ownedChecks++;
      }
    }
  }
};
for(let seed=range.startSeed;seed<range.startSeed+range.seeds;seed++){
  let s=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V156_ROSTER_VERSION),steps=0;
  const eligible=s.activeTribes.includes("demon");if(eligible)eligibleGames++;
  check((s.pool[S15_PAIN_PROMOTER_ID]>0)===eligible,"wrong active-tribe pool");
  targetChecks(s);
  const digest=createHash("sha256").update(hash(s));
  while(s.phase!=="gameOver"&&steps<80){
    const before=new Map(s.players.map(p=>[p.id,p.heroDamageTakenThisGame!]));
    const sums=new Map(s.players.map(p=>[p.id,0]));
    const beginning=receipts.length;
    const next=advanceHeadlessGameWithHeroDamageHistoryDiagnostics(s,row=>{
      if(row.seat==="player-0")return;
      allFormalTurns++;if(row.round>=9)lateFormalTurns++;
      for(const p of row.purchases){
        if(p.definitionId!==S15_PAIN_PROMOTER_ID)continue;
        check(p.kind==="minion","not actual purchase");
        const item=row.afterActions.board.find(c=>c.instanceId===p.instanceId);
        purchases.push({seed,round:row.round,seat:row.seat,profile:row.profile,instanceId:p.instanceId,currency:p.currency,cost:p.cost,boardAfterActions:item!==undefined});
      }
    },row=>{
      check(row.amount>0&&Number.isSafeInteger(row.amount)&&row.amount===row.armorAbsorbed+row.healthDamage,"invalid actual damage");
      check(row.before===before.get(row.seat)!+sums.get(row.seat)!&&row.after===row.before+row.amount,"non-contiguous damage history");
      check(new Set(row.targets.map(t=>t.instanceId)).size===row.targets.length,"duplicate physical target");
      for(const t of row.targets){
        const scale=t.golden?2:1;
        check(t.afterAttack-t.beforeAttack===row.amount*scale&&t.afterHealth-t.beforeHealth===row.amount*2*scale,
          "incorrect direct delta "+seed+"/"+s.round+"/"+row.seat+"/"+t.instanceId);
      }
      sums.set(row.seat,sums.get(row.seat)!+row.amount);
      receipts.push({...row,seed,round:s.round,phase:s.phase,profile:getAiStrategyProfile(row.seat).id});
    });
    check(hash(next)===hash(advanceHeadlessGame(s)),"observer changed native trajectory "+seed+"/"+steps);
    for(const p of next.players)check(p.heroDamageTakenThisGame===before.get(p.id)!+sums.get(p.id)!,"unexplained damage "+seed+"/"+p.id);
    targetChecks(next);
    if(receipts.slice(beginning).some(r=>r.targets.length)){
      check(normalizePersistedGameState(JSON.parse(JSON.stringify(next))),"save rejected");
      verifiedSaves++;coverageRounds++;
    }
    if(s.phase==="recruit")for(const b of next.lastRoundBattles.filter(b=>b.round===s.round)){
      if(b.isGhost){
        ghostFights++;
        check(!b.events.some(e=>e.type==="heroDamage"&&e.targetPlayerId===b.playerBId),"ghost hero damage");
        const ghostBefore=s.players.find(p=>p.id===b.playerBId)!;
        const ghostAfter=next.players.find(p=>p.id===b.playerBId)!;
        check(ghostBefore.heroDamageTakenThisGame===ghostAfter.heroDamageTakenThisGame,"ghost history changed");
      }
      for(const e of b.events){
        if(e.type==="buff"&&e.message==="痛苦汇集者随英雄真实受伤而成长。"){
          check(e.minion?.definitionId===S15_PAIN_PROMOTER_ID&&e.attackDelta!>0&&e.healthDelta===e.attackDelta!*2&&!e.retained,"incorrect combat history growth");
          combatBuffs++;
        }
      }
    }
    s=next;steps++;digest.update(hash(s));
  }
  check(s.phase==="gameOver","truncated "+seed);phases+=steps;completed++;trajectories.push({seed,eligible,steps,sha256:digest.digest("hex")});
  console.error("complete",seed,steps,receipts.length,purchases.length,ownedChecks);
}
for(let seed=compatRange.startSeed;seed<compatRange.startSeed+compatRange.seeds;seed++){
  let a=oldBench.createAiLateGameBenchmarkGame("frostlamp",seed,S15_V155_ROSTER_VERSION),b=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V155_ROSTER_VERSION),steps=0;
  check(hash(a)===hash(b),"old initial drift");
  const digest=createHash("sha256").update(hash(a));
  while(b.phase!=="gameOver"&&steps<80){
    a=old.advanceHeadlessGame(a);b=advanceHeadlessGame(b);steps++;check(hash(a)===hash(b),"old phase drift "+seed+"/"+steps);digest.update(hash(b));
  }
  check(a.phase==="gameOver"&&b.phase==="gameOver","old truncated");
  compatibility.push({seed,steps,sha256:digest.digest("hex")});console.error("compatible",seed,steps);
}
const formal=receipts.filter(r=>r.seat!=="player-0"),late=formal.filter(r=>r.round>=9);
const targets=(rows:RawReceipt[])=>rows.flatMap(r=>r.targets);
const raw=Buffer.from(receipts.map(r=>JSON.stringify(r)).join("\n")+"\n"),gz=gzipSync(raw);
writeFileSync(arg("--raw"),gz);
writeFileSync(arg("--report"),JSON.stringify({protocol:protocol.protocol,range,compatRange,pool,prior,completed,phases,eligibleGames,
  allFormalTurns,lateFormalTurns,ownedChecks,verifiedSaves,coverageRounds,ghostFights,combatBuffs,
  receiptCount:receipts.length,actualDamage:receipts.reduce((a,r)=>a+r.amount,0),formalReceipts:formal.length,
  formalTargets:targets(formal).length,lateTargets:targets(late).length,
  lateBoardTargets:targets(late).filter(t=>t.zone==="board").length,
  formalTargetGames:new Set(formal.filter(r=>r.targets.length).map(r=>r.seed)).size,
  formalTargetProfiles:[...new Set(formal.filter(r=>r.targets.length).map(r=>r.profile))].sort(),
  purchases,trajectories,compatibility,rawSha256:createHash("sha256").update(raw).digest("hex"),gzipSha256:createHash("sha256").update(gz).digest("hex")},null,2)+"\n");
