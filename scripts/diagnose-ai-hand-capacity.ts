/** Actual recruit, combat and start-next own hand capacity; no policy intervention. */
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {LIVE_ROSTER_VERSION} from "../lib/game/content.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithHandCapacityDiagnostics,type AiHandCapacityRow} from "../lib/game/engine.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {verifyBalancedSeedManifest} from "./verify-balanced-seed-manifest.ts";
const read=(key:string)=>{const i=process.argv.indexOf(key);if(i<0||i===process.argv.length-1)throw Error("required "+key);return process.argv[i+1];};
const sha=(s:string|Buffer)=>createHash("sha256").update(s).digest("hex");
const verified=verifyBalancedSeedManifest(readFileSync(read("--seed-manifest"),"utf8"),read("--manifest-sha256"),LIVE_ROSTER_VERSION);
type Row=AiHandCapacityRow&{seed:number;combatGains:Array<{kind:string;result:string;actorId:string|null}>;battleOutcome:"win"|"loss"|"tie"|null};
const rows:Row[]=[],phases=[];let allRecruitRows=0,allStartNextRows=0;
for(const seed of verified.schedule){
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,LIVE_ROSTER_VERSION);
  let phaseCount=0;const digest=createHash("sha256");
  for(;state.phase!=="gameOver"&&phaseCount<80;phaseCount++){
    const events:AiHandCapacityRow[]=[];
    const observed=advanceHeadlessGameWithHandCapacityDiagnostics(state,row=>events.push(row));
    const a=sha(JSON.stringify(observed)),b=sha(JSON.stringify(advanceHeadlessGame(state)));
    if(a!==b)throw Error("observer changed state "+seed+"/"+phaseCount);
    digest.update(a);
    const expected=state.players.filter(p=>p.alive&&!p.isHuman).map(p=>p.id).sort();
    if(JSON.stringify(events.map(r=>r.seat).sort())!==JSON.stringify(expected))throw Error("missing or duplicate own row");
    for(const row of events.filter(r=>r.seat!=="player-0"&&r.round>=6)){
      if(row.phase==="recruit")allRecruitRows++;else allStartNextRows++;
      const battle=row.phase==="recruit"?observed.lastRoundBattles.find(b=>b.round===row.round&&(b.playerAId===row.seat||(!b.isGhost&&b.playerBId===row.seat))):undefined;
      if(row.phase==="recruit"&&!battle)throw Error("missing actual own combat");
      const combatGains=(battle?.events??[]).filter(e=>e.type==="cardGain"&&e.targetPlayerId===row.seat&&e.cardGainResult!==undefined)
        .map(e=>({kind:e.cardKind??"unknown",result:e.cardGainResult!,actorId:e.actorInstanceId??null}));
      const battleOutcome=battle?(battle.winnerId===null?"tie":battle.winnerId===row.seat?"win":"loss"):null;
      const snapshots=[row.before,row.afterActions,row.afterEndTurn,row.after].filter(s=>s!==null);
      if(!snapshots.some(s=>s.hand.length>=9)&&!row.grants.some(g=>g.result==="blocked"||g.handSize>=9)&&
        !row.choices.length&&!combatGains.some(e=>e.result==="handFull"))continue;
      rows.push({seed,...row,combatGains,battleOutcome});
    }
    state=observed;
  }
  if(state.phase!=="gameOver")throw Error("truncated seed "+seed);
  phases.push({seed,phaseCount,trajectorySha256:digest.digest("hex")});
  console.error("hand-capacity seed "+seed+" complete");
}
const countBy=(keys:string[])=>{const map:Record<string,number>={};for(const k of keys)map[k]=(map[k]??0)+1;return map;};
function bucket(records:readonly Row[]){
  const recruit=records.filter(r=>r.phase==="recruit"),start=records.filter(r=>r.phase==="combat");
  const fullActions=recruit.filter(r=>r.afterActions?.hand.length===10);
  const fullGold=fullActions.filter(r=>r.afterActions!.gold>=4);
  const fullEnd=recruit.filter(r=>r.afterEndTurn?.hand.length===10);
  const grants=records.flatMap(r=>r.grants);
  const countGrants=(result:string)=>grants.filter(g=>g.result===result).reduce((n,g)=>n+g.count,0);
  const blocked:Record<string,number>={};
  for(const g of grants.filter(g=>g.result==="blocked")){
    const key=[g.stage,g.path,g.kind,g.definitionId].join("/");blocked[key]=(blocked[key]??0)+g.count;
  }
  const choices=records.flatMap(r=>r.choices);
  return {n:records.length,seeds:new Set(records.map(r=>r.seed)).size,recruit:recruit.length,startNext:start.length,
    fullBefore:recruit.filter(r=>r.before.hand.length===10).length,fullActions:fullActions.length,
    fullGold:fullGold.length,fullGoldSum:fullGold.reduce((n,r)=>n+r.afterActions!.gold,0),
    fullGoldEnteredFull:fullGold.filter(r=>r.before.hand.length===10).length,
    fullGoldNextLoss:fullGold.filter(r=>r.battleOutcome==="loss").length,
    fullEnd:fullEnd.length,becameFullAtEnd:fullEnd.filter(r=>r.afterActions!.hand.length<10).length,
    becameFullInCombat:recruit.filter(r=>r.afterEndTurn!.hand.length<10&&r.after.hand.length===10).length,
    fullNextRecruit:start.filter(r=>r.after.hand.length===10).length,
    fullGoldHeldStates:countBy(fullGold.flatMap(r=>r.afterActions!.hand.map(c=>c.kind+"/"+c.state))),
    fullGoldStops:countBy(fullGold.map(r=>r.stop?.stopReason??"missing")),
    added:countGrants("added"),blocked:countGrants("blocked"),queued:countGrants("queued"),blockedByPath:blocked,
    combatReportedGains:countBy(records.flatMap(r=>r.combatGains.map(g=>g.kind+"/"+g.result))),
    nearFullChoices:countBy(choices.map(c=>c.action)),
    fullGoldenRescueWithRepair:choices.filter(c=>c.handSize===10&&c.action==="play"&&c.definitionId==="s15-BG36_854"&&c.sourceGolden&&c.heldRepairJobTargets>0).length};
}
const source=Object.fromEntries(["../lib/game/engine.ts","./diagnose-ai-hand-capacity.ts","./verify-balanced-seed-manifest.ts"].map(f=>[f,sha(readFileSync(new URL(f,import.meta.url)))]));
console.log(JSON.stringify({protocol:"actual-hand-capacity-v1",rules:aiLateGamePoolIdentity("frostlamp"),manifestSha256:verified.manifestSha256,source,
  scope:"R6+ physical seats 1..7; actual capacity boundaries and choice observations; selected low-level reported grants are not exhaustive; combat cardGain reports separately counted, never added to lower-level counts; classifications at hand>=9 are visible policy readiness proxies, not legal execution proof; survivor conditional",
  completed:phases.length,phases,allRecruitRows,allStartNextRows,total:bucket(rows),
  stages:Object.fromEntries([[6,8],[9,11],[12,15],[16,80]].map(([lo,hi])=>[lo+"-"+hi,bucket(rows.filter(r=>r.round>=lo&&r.round<=hi))])),
  profiles:Object.fromEntries([...new Set(rows.map(r=>r.profile))].sort().map(p=>[p,bucket(rows.filter(r=>r.profile===p))])),rows}));
