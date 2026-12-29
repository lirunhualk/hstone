/** Native purchase, actual spell effect / refresh receipts and legacy parity. No AI policy promotion. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {advanceHeadlessGame,advanceHeadlessGameWithV179SpellDiagnostics,type AiV179SpellReceipt,type GameState} from "../lib/game/engine.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V178_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v178.ts";
import {S15_V179_ROSTER_VERSION as NEW,S15_V179_EASTERLY_WINDS_ID as WIND,S15_V179_WAVE_OF_GOLD_ID as WAVE,S15_V179_EASTERLY_WINDS_OLD_ID as OLD_WIND,S15_V179_WAVE_OF_GOLD_OLD_ID as OLD_WAVE,isV179UpdatedSpell} from "../lib/game/s15-rotation-v179.ts";
const spec={blockStart:103440001,blockSize:2000,salt:"r205-v179-spells-v1",candidateCount:2000};
const unconditionalCount=12,targetedCount=8,oldCount=4;
const sha=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex"),hash=(x:unknown)=>sha(JSON.stringify(x));
function arg(k:string):string{const i=process.argv.indexOf(k);assert.ok(i>=0&&process.argv[i+1],"missing "+k);return process.argv[i+1];}
const base=resolve(arg("--baseline-dir")),selector=await import(pathToFileURL(resolve(base,"scripts/select-balanced-tribe-seeds.ts")).href),ledger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href);
ledger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});
type Choice={seed:number;arm:"new"|"old";stratum:"unconditional"|"both";elemental:boolean;pirate:boolean};
const schedule:Choice[]=[];let targeted=0,old=0;
for(const [i,seed] of (selector.hashedCandidateSeeds(spec) as number[]).entries()){
 const s=createAiLateGameBenchmarkGame("frostlamp",seed,NEW),elemental=s.activeTribes.includes("elemental"),pirate=s.activeTribes.includes("pirate");
 if(i<unconditionalCount)schedule.push({seed,arm:"new",stratum:"unconditional",elemental,pirate});
 else if(targeted<targetedCount&&elemental&&pirate){schedule.push({seed,arm:"new",stratum:"both",elemental,pirate});targeted++;}
 else if(old<oldCount){schedule.push({seed,arm:"old",stratum:"unconditional",elemental,pirate});old++;}
 if(i>=unconditionalCount&&targeted===targetedCount&&old===oldCount)break;
}
assert.equal(schedule.length,unconditionalCount+targetedCount+oldCount);
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify({spec,unconditionalCount,targetedCount,oldCount,schedule,playedGames:0,maxPhases:80},null,2)+"\n",{flag:"wx"});process.exit(0);}
type Row=Choice&{phases:number;receipts:AiV179SpellReceipt[];parity:number;saveChecks:number;trajectory:string};
function summarize(rows:Row[]){
 assert.deepEqual(rows.map(r=>r.seed),schedule.map(s=>s.seed));assert.equal(new Set(rows.map(r=>r.seed)).size,rows.length);
 const result={newGames:0,oldGames:0,newPhases:0,oldPhases:0,newSaveChecks:0,oldSaveChecks:0,elementalGames:0,pirateGames:0,promotion:false,receipts:{} as Record<string,number>,purchasesBySeat:{} as Record<string,number>,waveTargets:0,waveGoldenTargets:0,refreshPayouts:0,refreshPayoutExact:0};
 for(const row of rows){
  const newArm=row.arm==="new";if(newArm){result.newGames++;result.newPhases+=row.phases;result.newSaveChecks+=row.saveChecks;result.elementalGames+=Number(row.elemental);result.pirateGames+=Number(row.pirate);}else{result.oldGames++;result.oldPhases+=row.phases;result.oldSaveChecks+=row.saveChecks;}
  assert.equal(row.phases,row.parity);assert.equal(row.phases,row.saveChecks);
  for(const r of row.receipts){
   const id=r.kind==="refreshPayout"?"all-installed-refresh-buffs":r.definitionId;
   const key=row.arm+"/"+r.kind+"/"+id;result.receipts[key]=(result.receipts[key]??0)+1;
   if(r.kind==="purchase"&&newArm){const k=r.definitionId+"/"+r.seat;result.purchasesBySeat[k]=(result.purchasesBySeat[k]??0)+1;}
   if(r.kind==="refreshBuff"){assert.equal(r.attack-r.bonusAttack,newArm?10:6);assert.equal(r.health-r.bonusHealth,newArm?10:6);}
   if(r.kind==="wave"&&newArm){result.waveTargets+=r.targets.length;result.waveGoldenTargets+=r.targets.filter(t=>t.golden).length;for(const t of r.targets){assert.ok(t.attackDelta>=3*(t.golden?2:1));assert.ok(t.healthDelta>=3*(t.golden?2:1));}}
   if(r.kind==="refreshPayout"&&newArm){result.refreshPayouts++;result.refreshPayoutExact+=Number(r.attackDelta===r.attack&&r.healthDelta===r.health);}
   if(r.kind!=="refreshPayout")assert.ok(newArm?[WIND,WAVE].includes(r.definitionId as typeof WIND|typeof WAVE):[OLD_WIND,OLD_WAVE].includes(r.definitionId as typeof OLD_WIND|typeof OLD_WAVE));
  }
 }
 return result;
}
const manifest=readFileSync(arg("--manifest")),protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));assert.deepEqual(JSON.parse(manifest.toString()).schedule,schedule);assert.equal(sha(manifest),protocol.manifestSha256);
if(process.argv.includes("--verify")){
 const raw=gunzipSync(readFileSync(arg("--archive"))),report=JSON.parse(readFileSync(arg("--report"),"utf8"));assert.equal(sha(raw),report.rawSha256);assert.deepEqual(summarize(raw.toString().trim().split("\n").map(l=>JSON.parse(l))),report.summary);console.log("verified without replay");process.exit(0);
}
for(const [f,h] of Object.entries(protocol.candidateFilesSha256))assert.equal(sha(readFileSync(f)),h,"candidate drift "+f);
for(const [f,h] of Object.entries(protocol.baselineFilesSha256))assert.equal(sha(readFileSync(resolve(base,f))),h,"parent drift "+f);
const parent=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href),parentBench=await import(pathToFileURL(resolve(base,"scripts/benchmark-ai-late-game.ts")).href);
const newPool=aiLateGamePoolIdentity("frostlamp",NEW),oldPool=aiLateGamePoolIdentity("frostlamp",OLD);assert.equal(newPool.poolHash,protocol.poolHash);assert.equal(oldPool.poolHash,protocol.oldPoolHash);assert.deepEqual(oldPool,parentBench.aiLateGamePoolIdentity("frostlamp",OLD));
function audit(s:GameState,arm:Choice["arm"]){
 const wrong=arm==="new"?[OLD_WIND,OLD_WAVE]:[WIND,WAVE];
 for(const id of wrong)assert.ok(!Object.hasOwn(s.spellPool,id));
 const queue:unknown[]=[s];while(queue.length){const x=queue.pop();if(Array.isArray(x)){queue.push(...x);continue;}if(!x||typeof x!=="object")continue;const o=x as Record<string,unknown>;if(typeof o.definitionId==="string"&&isV179UpdatedSpell(o.definitionId))assert.ok(!wrong.some(id=>o.definitionId===id),"wrong spell entity "+o.definitionId);queue.push(...Object.values(o));}
}
const journal=arg("--journal");writeFileSync(journal,"",{flag:"wx"});const rows:Row[]=[];
for(const choice of schedule){
 const newArm=choice.arm==="new";let s=createAiLateGameBenchmarkGame("frostlamp",choice.seed,newArm?NEW:OLD),a:GameState|null=newArm?null:parentBench.createAiLateGameBenchmarkGame("frostlamp",choice.seed,OLD);
 assert.equal(s.activeTribes.includes("elemental"),choice.elemental);assert.equal(s.activeTribes.includes("pirate"),choice.pirate);
 if(a)assert.equal(hash(s),hash(a));const h=createHash("sha256").update(hash(s));const receipts:AiV179SpellReceipt[]=[];let phases=0;
 audit(s,choice.arm);
 while(s.phase!=="gameOver"&&phases<80){
  const next=advanceHeadlessGameWithV179SpellDiagnostics(s,r=>receipts.push(r));assert.equal(hash(next),hash(advanceHeadlessGame(s)),"native parity "+choice.seed+"/"+phases);
  if(a){a=parent.advanceHeadlessGame(a);assert.equal(hash(next),hash(a),"old parent drift");}
  audit(next,choice.arm);assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(next))),"save rejected "+choice.seed+"/"+phases);s=next;phases++;h.update(hash(s));
 }
 assert.equal(s.phase,"gameOver");if(a)assert.equal(a.phase,"gameOver");
 const row={...choice,phases,receipts,parity:phases,saveChecks:phases,trajectory:h.digest("hex")};rows.push(row);appendFileSync(journal,JSON.stringify(row)+"\n");console.error(choice.arm,choice.seed,phases,receipts.length);
}
const summary=summarize(rows);writeFileSync(arg("--report"),JSON.stringify({spec,newPool,oldPool,manifestSha256:sha(manifest),rawSha256:sha(readFileSync(journal)),summary},null,2)+"\n");console.log(JSON.stringify(summary,null,2));
