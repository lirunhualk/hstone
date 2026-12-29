/** Native ordinary Demon pool retirement and retained Defiler portrait, not an AI strength comparison. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics,type GameState} from "../lib/game/engine.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {getMinionDefinition} from "../lib/game/content.ts";
import {getTrinketDefinition} from "../lib/game/lobby-systems.ts";
import {S15_V185_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v185.ts";
import {S15_V186_ROSTER_VERSION as NEW,S15_V186_RETIRED_MINION_IDS,isV186RetiredMinion} from "../lib/game/s15-rotation-v186.ts";
import {S15_V181_RETIRED_MINION_IDS} from "../lib/game/s15-rotation-v181.ts";
import {S15_V178_RETIRED_MINION_IDS} from "../lib/game/s15-rotation-v178.ts";
import {S15_V173_RETIRED_MINION_IDS} from "../lib/game/s15-rotation-v173.ts";
import {S15_V172_RETIRED_MINION_IDS} from "../lib/game/s15-rotation-v172.ts";
import {S15_V171_RETIRED_MINION_IDS} from "../lib/game/s15-rotation-v171.ts";
import {S15_V170_RETIRED_MINION_IDS,isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
const retired=new Set<string>([...S15_V186_RETIRED_MINION_IDS,...S15_V181_RETIRED_MINION_IDS,...S15_V178_RETIRED_MINION_IDS,...S15_V173_RETIRED_MINION_IDS,...S15_V172_RETIRED_MINION_IDS,...S15_V171_RETIRED_MINION_IDS,...S15_V170_RETIRED_MINION_IDS]);
const spec={blockStart:103540001,blockSize:2000,salt:"r215-v186-demon-retirement-v1",candidateCount:2000},unconditionalCount=12,targetedCount=8,oldCount=4;
const sha=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex"),hash=(x:unknown)=>sha(JSON.stringify(x));
function arg(k:string):string{const i=process.argv.indexOf(k);assert.ok(i>=0&&process.argv[i+1],"missing "+k);return process.argv[i+1];}
const base=resolve(arg("--baseline-dir")),selector=await import(pathToFileURL(resolve(base,"scripts/select-balanced-tribe-seeds.ts")).href),ledger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href);
ledger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});
type Choice={seed:number;arm:"new"|"old";stratum:"unconditional"|"demon";quilboar:boolean;demon:boolean};
const schedule:Choice[]=[];let targeted=0,old=0;
for(const [i,seed] of (selector.hashedCandidateSeeds(spec) as number[]).entries()){
 const s=createAiLateGameBenchmarkGame("frostlamp",seed,OLD),quilboar=s.activeTribes.includes("quilboar"),demon=s.activeTribes.includes("demon");
 if(i<unconditionalCount)schedule.push({seed,arm:"new",stratum:"unconditional",quilboar,demon});
 else if(demon&&targeted<targetedCount){schedule.push({seed,arm:"new",stratum:"demon",quilboar,demon});targeted++;}
 else if(demon&&old<oldCount){schedule.push({seed,arm:"old",stratum:"demon",quilboar,demon});old++;}
 if(targeted===targetedCount&&old===oldCount)break;
}
assert.equal(schedule.length,unconditionalCount+targetedCount+oldCount);
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify({spec,unconditionalCount,targetedCount,oldCount,schedule,playedGames:0,maxPhases:80},null,2)+"\n",{flag:"wx"});process.exit(0);}
type Row=Choice&{phases:number;parity:number;saveChecks:number;trajectory:string;quilboarPurchasesBySeat:Record<string,number>;demonPurchasesBySeat:Record<string,number>;demonBoardPhases:number;historicalRetiredSeen:number;historicalDefilerPortraitSeen:number;retainedDefilerPortraitSeen:number};
function summarize(rows:Row[]){
 assert.deepEqual(rows.map(r=>r.seed),schedule.map(s=>s.seed));assert.equal(new Set(rows.map(r=>r.seed)).size,rows.length);
 const summary={newGames:0,oldGames:0,newPhases:0,oldPhases:0,newSaveChecks:0,oldSaveChecks:0,newQuilboarGames:0,newDemonGames:0,newDemonOnlyGames:0,promotion:false,quilboarPurchasesBySeat:{} as Record<string,number>,demonPurchasesBySeat:{} as Record<string,number>,demonBoardPhases:0,historicalRetiredSeen:0,historicalDefilerPortraitSeen:0,newRetainedDefilerPortraitSeen:0};
 for(const row of rows){assert.equal(row.phases,row.parity);assert.equal(row.phases,row.saveChecks);
  if(row.arm==="new"){
   summary.newGames++;summary.newPhases+=row.phases;summary.newSaveChecks+=row.saveChecks;summary.newQuilboarGames+=Number(row.quilboar);summary.newDemonGames+=Number(row.demon);summary.newDemonOnlyGames+=Number(row.demon&&!row.quilboar);
   summary.demonBoardPhases+=row.demonBoardPhases;summary.newRetainedDefilerPortraitSeen+=row.retainedDefilerPortraitSeen;
   for(const [seat,n] of Object.entries(row.quilboarPurchasesBySeat))summary.quilboarPurchasesBySeat[seat]=(summary.quilboarPurchasesBySeat[seat]??0)+n;
   for(const [seat,n] of Object.entries(row.demonPurchasesBySeat))summary.demonPurchasesBySeat[seat]=(summary.demonPurchasesBySeat[seat]??0)+n;
  }else{summary.oldGames++;summary.oldPhases+=row.phases;summary.oldSaveChecks+=row.saveChecks;summary.historicalRetiredSeen+=row.historicalRetiredSeen;summary.historicalDefilerPortraitSeen+=row.historicalDefilerPortraitSeen;}
 }
 return summary;
}
const manifest=readFileSync(arg("--manifest")),protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));assert.deepEqual(JSON.parse(manifest.toString()).schedule,schedule);assert.equal(sha(manifest),protocol.manifestSha256);
if(process.argv.includes("--verify")){
 const raw=gunzipSync(readFileSync(arg("--archive"))),report=JSON.parse(readFileSync(arg("--report"),"utf8"));assert.equal(sha(raw),report.rawSha256);assert.deepEqual(summarize(raw.toString().trim().split("\n").map(l=>JSON.parse(l))),report.summary);console.log("verified without replay");process.exit(0);
}
for(const [f,h] of Object.entries(protocol.candidateFilesSha256))assert.equal(sha(readFileSync(f)),h,"candidate drift "+f);
for(const [f,h] of Object.entries(protocol.baselineFilesSha256))assert.equal(sha(readFileSync(resolve(base,f))),h,"parent drift "+f);
const parent=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href),parentBench=await import(pathToFileURL(resolve(base,"scripts/benchmark-ai-late-game.ts")).href);
const newPool=aiLateGamePoolIdentity("frostlamp",NEW),oldPool=aiLateGamePoolIdentity("frostlamp",OLD);assert.equal(newPool.poolHash,protocol.poolHash);assert.equal(oldPool.poolHash,protocol.oldPoolHash);assert.deepEqual(oldPool,parentBench.aiLateGamePoolIdentity("frostlamp",OLD));
function audit(s:GameState){
 for(const id of retired)assert.ok(!Object.hasOwn(s.pool,id),"retired pool "+id);
 for(const p of s.players)for(const id of p.trinketIds)assert.ok(isV170TrinketAvailable(s.contentVersion,getTrinketDefinition(id).cardId),"retired trinket owned");
 if(s.pendingInteraction?.kind==="trinketChoice")for(const id of s.pendingInteraction.optionIds)assert.ok(isV170TrinketAvailable(s.contentVersion,getTrinketDefinition(id).cardId),"retired trinket offered");
 const queue:unknown[]=[s];while(queue.length){const x=queue.pop();if(Array.isArray(x)){queue.push(...x);continue;}if(!x||typeof x!=="object")continue;const o=x as Record<string,unknown>;
  if(typeof o.definitionId==="string")assert.ok(!retired.has(o.definitionId),"retired entity "+o.definitionId);
  if(o.poolCopiesByDefinitionId&&typeof o.poolCopiesByDefinitionId==="object")assert.ok(!Object.keys(o.poolCopiesByDefinitionId).some(id=>retired.has(id)),"retired owned stock");queue.push(...Object.values(o));}
}
const journal=arg("--journal");writeFileSync(journal,"",{flag:"wx"});const rows:Row[]=[];
for(const choice of schedule){
 const newArm=choice.arm==="new";let s=createAiLateGameBenchmarkGame("frostlamp",choice.seed,newArm?NEW:OLD),a:GameState|null=newArm?null:parentBench.createAiLateGameBenchmarkGame("frostlamp",choice.seed,OLD);
 assert.equal(s.activeTribes.includes("quilboar"),choice.quilboar);assert.equal(s.activeTribes.includes("demon"),choice.demon);
 if(a)assert.equal(hash(s),hash(a));else audit(s);
 const h=createHash("sha256").update(hash(s)),quilboarPurchasesBySeat:Record<string,number>={},demonPurchasesBySeat:Record<string,number>={};let phases=0,demonBoardPhases=0,historicalRetiredSeen=0,historicalDefilerPortraitSeen=0,retainedDefilerPortraitSeen=0;
 while(s.phase!=="gameOver"&&phases<80){
  const next=advanceHeadlessGameWithRecruitFlowDiagnostics(s,r=>{
   if(!newArm)return;
   for(const p of r.purchases){assert.ok(!retired.has(p.definitionId),"retired purchased");if(p.kind!=="minion")continue;
    const tribes=getMinionDefinition(p.definitionId).tribes;if(tribes?.includes("quilboar"))quilboarPurchasesBySeat[r.seat]=(quilboarPurchasesBySeat[r.seat]??0)+1;if(tribes?.includes("demon"))demonPurchasesBySeat[r.seat]=(demonPurchasesBySeat[r.seat]??0)+1;
   }
  });
  assert.equal(hash(next),hash(advanceHeadlessGame(s)),"native parity "+choice.seed+"/"+phases);
  if(a){a=parent.advanceHeadlessGame(a);assert.equal(hash(next),hash(a),"old parent drift");historicalRetiredSeen+=next.players.flatMap(p=>[...p.board,...p.hand,...p.shop]).filter(c=>isV186RetiredMinion(c.definitionId)).length;historicalDefilerPortraitSeen+=next.players.filter(p=>p.trinketIds.some(id=>["BG35_MagicItem_151","BG35_MagicItem_151t"].includes(getTrinketDefinition(id).cardId))).length;}
  else{audit(next);demonBoardPhases+=next.players.filter(p=>p.board.some(c=>c.tribes.includes("demon"))).length;retainedDefilerPortraitSeen+=next.players.filter(p=>p.trinketIds.some(id=>["BG35_MagicItem_151","BG35_MagicItem_151t"].includes(getTrinketDefinition(id).cardId))).length;}
  assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(next))),"save rejected "+choice.seed+"/"+phases);s=next;phases++;h.update(hash(s));
 }
 assert.equal(s.phase,"gameOver");if(a)assert.equal(a.phase,"gameOver");
 const row={...choice,phases,parity:phases,saveChecks:phases,trajectory:h.digest("hex"),quilboarPurchasesBySeat,demonPurchasesBySeat,demonBoardPhases,historicalRetiredSeen,historicalDefilerPortraitSeen,retainedDefilerPortraitSeen};rows.push(row);appendFileSync(journal,JSON.stringify(row)+"\n");console.error(choice.arm,choice.seed,phases,JSON.stringify(demonPurchasesBySeat),historicalRetiredSeen);
}
const summary=summarize(rows);writeFileSync(arg("--report"),JSON.stringify({spec,newPool,oldPool,manifestSha256:sha(manifest),rawSha256:sha(readFileSync(journal)),summary},null,2)+"\n");console.log(JSON.stringify(summary,null,2));
