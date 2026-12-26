/** Fresh v155 bounded Bloodbound reward smoke and a separate prior-v154 compatibility block. The failed v154 natural range remains retired. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import {gzipSync} from "node:zlib";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithDreamAcquisitionDiagnostics,type AiDreamAcquisitionState,type AiEarringCycleReceipt} from "../lib/game/engine.ts";
import {S15_V155_ROSTER_VERSION} from "../lib/game/s15-rotation-v155.ts";
import {S15_V154_ROSTER_VERSION,S15_DREAM_INQUISITOR_ID} from "../lib/game/s15-rotation-v154.ts";
import {summarizeDreamAcquisition,DREAM_ACQUISITION_GATE,DREAM_ACQUISITION_LATE_ROUND,type DreamAcquisitionRecord} from "./summarize-ai-dream-acquisition.ts";
import {getMinionDefinition} from "../lib/game/content.ts";

const range={startSeed:102891001,seeds:32},compatRange={startSeed:102892001,seeds:8};
const lateRound=DREAM_ACQUISITION_LATE_ROUND,gate=DREAM_ACQUISITION_GATE;
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
function check(v:unknown,message:string):asserts v{if(!v)throw Error(message);}
const arg=(key:string)=>{const i=process.argv.indexOf(key);check(i>=0&&!!process.argv[i+1],"missing "+key);return process.argv[i+1];};
const protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
const fileSha=(path:string)=>createHash("sha256").update(readFileSync(path)).digest("hex");
check(hash(protocol.range)===hash(range)&&hash(protocol.compatRange)===hash(compatRange)&&hash(protocol.gate)===hash(gate)&&protocol.lateRound===lateRound,"frozen schedule/gate differs");
for(const [p,sha] of Object.entries(protocol.candidateFilesSha256))check(fileSha(p)===sha,"source drift "+p);
const base=resolve(arg("--baseline-dir"));
check(fileSha(resolve(base,"lib/game/content.ts"))===protocol.baselineContentSha256&&fileSha(resolve(base,"lib/game/engine.ts"))===protocol.baselineEngineSha256,"baseline drift");
const old=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href);
const oldBench=await import(pathToFileURL(resolve(base,"scripts/benchmark-ai-late-game.ts")).href);
const oldLedger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href);
oldLedger.assertAiBenchmarkSeedAccess(range);oldLedger.assertAiBenchmarkSeedAccess(compatRange);
const pool=aiLateGamePoolIdentity("frostlamp",S15_V155_ROSTER_VERSION);
check(pool.poolHash===protocol.poolHash&&pool.poolHash===oldBench.aiLateGamePoolIdentity("frostlamp",S15_V154_ROSTER_VERSION).poolHash,"same-pool identity mismatch");

const records:DreamAcquisitionRecord[]=[],trajectories=[],compatibility=[];
const guardReceipts:Array<AiEarringCycleReceipt&{seed:number}>=[];
const relevantDefinition=(id:string)=>id===S15_DREAM_INQUISITOR_ID||!!getMinionDefinition(id).afterHeroDamaged;
let completed=0,phases=0,eligibleGames=0,eligibleFormalTurns=0,lateEligibleTurns=0,allFormalTurns=0;
for(let seed=range.startSeed;seed<range.startSeed+range.seeds;seed++){
  let s=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V155_ROSTER_VERSION),steps=0;
  const eligible=s.activeTribes.includes("demon");if(eligible)eligibleGames++;
  const trajectory=createHash("sha256").update(hash(s));
  while(s.phase!=="gameOver"&&steps<80){
    const next=advanceHeadlessGameWithDreamAcquisitionDiagnostics(s,row=>{
      if(row.seat==="player-0")return;
      allFormalTurns++;if(!eligible)return;
      eligibleFormalTurns++;if(row.round>=lateRound)lateEligibleTurns++;
      const a=row.dreamAcquisition;check(a,"missing acquisition state");
      const actions=a.decisions;
      const seenDecisions=new Set<string>();
      for(const d of actions){
        check(d.offers.length>0&&row.round>=6,"not a real Dream shop decision");
        check(new Set(d.offers.map(o=>o.instanceId)).size===d.offers.length,"duplicate physical offer");
        const key=d.actions+"/"+d.refreshes;
        // A real shop decision may revisit the same quote after a legal
        // resource action; this counter is diagnostic, never independent evidence.
        check(!seenDecisions.has(key),"duplicate action index");seenDecisions.add(key);
        for(const o of d.offers){
          check(o.definitionId===S15_DREAM_INQUISITOR_ID,"wrong offer");
          if(o.singleReady)check(o.actualBuyAllowed&&o.deployAllowed&&(o.openSlot||o.triple||o.certifiedReplacement),"uncertified direct offer");
          if(o.openShopPairIds.length||o.openHeldBridgeIds.length)
            check(!d.liveRewinderIds.length&&d.boardSize<=5&&o.cost===3&&o.currency==="gold"&&o.affordable,"invalid open bridge");
          for(const id of o.openShopPairIds)
            check(d.gold>=6&&d.handSize<=8&&d.shopRewinders.some(r=>r.instanceId===id&&r.actualBuyAllowed&&r.currency==="gold"&&r.cost===3),"invalid shop pair");
          for(const id of o.openHeldBridgeIds)check(d.playableHeldRewinderIds.includes(id),"nonplayable held support");
        }
      }
      const purchases=row.purchases.filter(p=>p.kind==="minion"&&relevantDefinition(p.definitionId)).map(p=>({id:p.instanceId,definitionId:p.definitionId}));
      const sales=row.sales.filter(p=>relevantDefinition(p.definitionId)).map(p=>({id:p.instanceId,definitionId:p.definitionId}));
      const any=(v:AiDreamAcquisitionState)=>Object.values(v).some(ids=>ids.length>0);
      if(!actions.length&&!purchases.length&&!sales.length&&!any(a.before)&&!any(a.afterActions)&&!any(a.afterEndTurn)&&!row.dreamPulses?.length)return;
      records.push({seed,round:row.round,seat:row.seat,profile:row.profile,...a,purchases,sales,dreamPulses:row.dreamPulses?.length??0,
        netRecruitDamage:(row.dreamPulses??[]).reduce((sum,r)=>sum+r.netArmorDamage+r.netHealthDamage,0)});
    },receipt=>{check(receipt.progressBefore===receipt.threshold-1,"not a saturated reentry");guardReceipts.push({...receipt,seed});});
    check(hash(next)===hash(advanceHeadlessGame(s)),"observer differs from native fixed engine "+seed+"/"+steps);
    s=next;steps++;trajectory.update(hash(s));
  }
  check(s.phase==="gameOver","truncated "+seed);
  phases+=steps;completed++;trajectories.push({seed,eligible,phases:steps,sha256:trajectory.digest("hex")});
  console.error("complete",seed,steps,records.length);
}
for(let seed=compatRange.startSeed;seed<compatRange.startSeed+compatRange.seeds;seed++){
  let before=oldBench.createAiLateGameBenchmarkGame("frostlamp",seed,S15_V154_ROSTER_VERSION),after=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V154_ROSTER_VERSION),steps=0;
  check(hash(before)===hash(after),"old initial mismatch "+seed);const trajectory=createHash("sha256").update(hash(before));
  while(after.phase!=="gameOver"&&steps<80){before=old.advanceHeadlessGame(before);after=advanceHeadlessGame(after);steps++;check(hash(before)===hash(after),"old phase drift "+seed+"/"+steps);trajectory.update(hash(after));}
  check(before.phase==="gameOver"&&after.phase==="gameOver","old truncated");compatibility.push({seed,phases:steps,sha256:trajectory.digest("hex")});console.error("compatible",seed,steps);
}
const summary=summarizeDreamAcquisition(records);
const raw=Buffer.from(records.map(r=>JSON.stringify(r)).join("\n")+"\n"),gz=gzipSync(raw);
writeFileSync(arg("--raw"),gz);
writeFileSync(arg("--report"),JSON.stringify({protocol:protocol.protocol,pool,range,compatRange,gate,completed,phases,eligibleGames,allFormalTurns,eligibleFormalTurns,lateEligibleTurns,guardReceipts,compatibility,
  ...summary,
  rawSha256:createHash("sha256").update(raw).digest("hex"),gzipSha256:createHash("sha256").update(gz).digest("hex"),trajectories},null,2)+"\n");
