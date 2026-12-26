/** New-card natural smoke, not cross-pool AI strength evidence. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics,type AiMinionActivationReceipt,type AiSquirkyCastReceipt} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {getTavernSpellDefinition} from "../lib/game/tavern-spells.ts";
import {S15_V157_ROSTER_VERSION,S15_SQUIRKY_ID,squirkyCanImproveSpell} from "../lib/game/s15-rotation-v157.ts";
import {S15_V156_ROSTER_VERSION} from "../lib/game/s15-rotation-v156.ts";
const range={startSeed:102920001,seeds:32},compatRange={startSeed:102921001,seeds:8};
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
const pool=aiLateGamePoolIdentity("frostlamp",S15_V157_ROSTER_VERSION),prior=oldBench.aiLateGamePoolIdentity("frostlamp",S15_V156_ROSTER_VERSION);
check(pool.poolHash===protocol.poolHash&&prior.poolHash===protocol.baselinePoolHash&&pool.poolHash!==prior.poolHash,"pool drift");
type Meta={seed:number;round:number;seat:string;profile:string};
type Act=AiMinionActivationReceipt&Meta;
type Cast=AiSquirkyCastReceipt&Meta;
type Purchase=Meta&{instanceId:string;currency:"gold"|"health";cost:number;boardAfterActions:boolean};
const activations:Act[]=[],casts:Cast[]=[],purchases:Purchase[]=[],trajectories=[],compatibility=[];
let completed=0,eligibleGames=0,phases=0,verifiedSaves=0,allFormalTurns=0,lateFormalTurns=0,heldChecks=0;
const journal=arg("--journal");writeFileSync(journal,"",{flag:"wx"});
for(let seed=range.startSeed;seed<range.startSeed+range.seeds;seed++){
  let s=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V157_ROSTER_VERSION),steps=0;
  const eligible=s.activeTribes.includes("murloc");if(eligible)eligibleGames++;
  check((s.pool[S15_SQUIRKY_ID]>0)===eligible,"wrong active-tribe pool");
  const digest=createHash("sha256").update(hash(s));
  const a0=activations.length,c0=casts.length,p0=purchases.length;
  while(s.phase!=="gameOver"&&steps<80){
    const before=activations.length+casts.length;
    const next=advanceHeadlessGameWithRecruitFlowDiagnostics(s,row=>{
      if(row.seat==="player-0")return;
      allFormalTurns++;if(row.round>=9)lateFormalTurns++;
      const meta={seed,round:row.round,seat:row.seat,profile:row.profile};
      for(const p of row.purchases){
        if(p.definitionId!==S15_SQUIRKY_ID)continue;
        check(p.kind==="minion","not actual purchase");
        purchases.push({...meta,instanceId:p.instanceId,currency:p.currency,cost:p.cost,boardAfterActions:row.afterActions.board.some(c=>c.instanceId===p.instanceId)});
      }
      const seen=new Set<string>();
      for(const a of row.activations??[]){
        if(a.sourceDefinitionId!==S15_SQUIRKY_ID)continue;
        check(a.squirky&&a.targetId&&a.targetDefinitionId&&a.goldCost===0,"invalid physical activation");
        check(!seen.has(a.sourceId),"same source spent twice this turn");seen.add(a.sourceId);
        check(a.squirky.after-a.squirky.before===(a.sourceGolden?6:3),"incorrect enhancement delta");
        check(squirkyCanImproveSpell(getTavernSpellDefinition(a.targetDefinitionId)),"invalid stat spell");
        activations.push({...a,...meta});
      }
      for(const c of row.squirkyCasts??[]){
        check(c.bonus>0&&c.bonus%3===0&&c.historyAfter===c.historyBefore+1&&squirkyCanImproveSpell(getTavernSpellDefinition(c.definitionId)),"invalid actual spell cast receipt");
        const matching=activations.filter(a=>a.seed===seed&&a.seat===row.seat&&a.targetId===c.physicalHeldId);
        check(matching.length>0&&matching[matching.length-1].squirky?.after===c.bonus,"unexplained spell enhancement");
        casts.push({...c,...meta});
      }
    });
    check(hash(next)===hash(advanceHeadlessGame(s)),"observer changed native trajectory "+seed+"/"+steps);
    for(const p of next.players){
      for(const card of p.hand){
        if(card.kind==="tavernSpell"&&card.squirkyStatBonus!==undefined){
          check(card.squirkyStatBonus>0&&card.squirkyStatBonus%3===0&&squirkyCanImproveSpell(getTavernSpellDefinition(card.definitionId)),"invalid held enchant");
          heldChecks++;
        }
      }
    }
    if(activations.length+casts.length>before){
      check(normalizePersistedGameState(JSON.parse(JSON.stringify(next))),"save rejected "+seed+"/"+steps);verifiedSaves++;
    }
    s=next;steps++;digest.update(hash(s));
  }
  check(s.phase==="gameOver","truncated "+seed);phases+=steps;completed++;
  trajectories.push({seed,eligible,steps,sha256:digest.digest("hex")});
  appendFileSync(journal,JSON.stringify({seed,steps,eligible,activations:activations.slice(a0),casts:casts.slice(c0),purchases:purchases.slice(p0)})+"\n");
  console.error("complete",seed,steps,activations.length,casts.length,purchases.length);
}
for(let seed=compatRange.startSeed;seed<compatRange.startSeed+compatRange.seeds;seed++){
  let a=oldBench.createAiLateGameBenchmarkGame("frostlamp",seed,S15_V156_ROSTER_VERSION),b=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V156_ROSTER_VERSION),steps=0;
  check(hash(a)===hash(b),"old initial drift");const digest=createHash("sha256").update(hash(a));
  while(b.phase!=="gameOver"&&steps<80){
    a=old.advanceHeadlessGame(a);b=advanceHeadlessGame(b);steps++;check(hash(a)===hash(b),"old phase drift "+seed+"/"+steps);digest.update(hash(b));
  }
  check(a.phase==="gameOver"&&b.phase==="gameOver","old truncated");
  compatibility.push({seed,steps,sha256:digest.digest("hex")});console.error("compatible",seed,steps);
}
writeFileSync(arg("--report"),JSON.stringify({protocol:protocol.protocol,range,compatRange,pool,prior,completed,phases,eligibleGames,allFormalTurns,lateFormalTurns,
  verifiedSaves,heldChecks,activationCount:activations.length,castCount:casts.length,activatedGames:new Set(activations.map(a=>a.seed)).size,
  activatedProfiles:[...new Set(activations.map(a=>a.profile))].sort(),castProfiles:[...new Set(casts.map(a=>a.profile))].sort(),
  lateActivations:activations.filter(a=>a.round>=9).length,lateCasts:casts.filter(c=>c.round>=9).length,copyCasts:casts.filter(c=>c.kind==="copy").length,
  goldenActivations:activations.filter(a=>a.sourceGolden).length,distinctEnhancedSpells:new Set(activations.map(a=>[a.seed,a.seat,a.targetId].join("/"))).size,
  activations,casts,purchases,trajectories,compatibility,rawSha256:fileSha(journal)},null,2)+"\n");
