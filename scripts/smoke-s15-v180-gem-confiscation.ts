/** Independent natural purchase and direct native gem/transfer receipts; no AI promotion. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {advanceHeadlessGame,advanceHeadlessGameWithGemConfiscationDiagnostics,type AiGemConfiscationReceipt,type GameState} from "../lib/game/engine.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V179_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v179.ts";
import {S15_V180_ROSTER_VERSION as NEW,S15_V180_GEM_CONFISCATION_ID as ID,S15_V180_GEM_CONFISCATION_OLD_ID as OLD_ID,isV180GemConfiscationPrint} from "../lib/game/s15-rotation-v180.ts";
const spec={blockStart:103450001,blockSize:2000,salt:"r206-v180-gem-confiscation-v1",candidateCount:2000},unconditionalCount=12,targetedCount=8,oldCount=4;
const sha=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex"),hash=(x:unknown)=>sha(JSON.stringify(x));
function arg(k:string):string{const i=process.argv.indexOf(k);assert.ok(i>=0&&process.argv[i+1],"missing "+k);return process.argv[i+1];}
const base=resolve(arg("--baseline-dir")),selector=await import(pathToFileURL(resolve(base,"scripts/select-balanced-tribe-seeds.ts")).href),ledger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href);
ledger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});
type Choice={seed:number;arm:"new"|"old";stratum:"unconditional"|"quilboar";quilboar:boolean};
const schedule:Choice[]=[];let targeted=0,old=0;
for(const [i,seed] of (selector.hashedCandidateSeeds(spec) as number[]).entries()){
 const s=createAiLateGameBenchmarkGame("frostlamp",seed,OLD),quilboar=s.activeTribes.includes("quilboar");
 if(i<unconditionalCount)schedule.push({seed,arm:"new",stratum:"unconditional",quilboar});
 else if(quilboar&&targeted<targetedCount){schedule.push({seed,arm:"new",stratum:"quilboar",quilboar});targeted++;}
 else if(quilboar&&old<oldCount){schedule.push({seed,arm:"old",stratum:"quilboar",quilboar});old++;}
 if(targeted===targetedCount&&old===oldCount)break;
}
assert.equal(schedule.length,unconditionalCount+targetedCount+oldCount);
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify({spec,unconditionalCount,targetedCount,oldCount,schedule,playedGames:0,maxPhases:80},null,2)+"\n",{flag:"wx"});process.exit(0);}
type Row=Choice&{phases:number;receipts:AiGemConfiscationReceipt[];parity:number;saveChecks:number;trajectory:string};
function summarize(rows:Row[]){
 assert.deepEqual(rows.map(r=>r.seed),schedule.map(s=>s.seed));assert.equal(new Set(rows.map(r=>r.seed)).size,rows.length);
 const summary={newGames:0,oldGames:0,newPhases:0,oldPhases:0,newSaveChecks:0,oldSaveChecks:0,newQuilboarGames:0,promotion:false,receipts:{} as Record<string,number>,purchasesBySeat:{} as Record<string,number>,castsBySeat:{} as Record<string,number>,pulses:{new:0,old:0},thefts:{new:0,old:0},stolenAttack:{new:0,old:0},stolenHealth:{new:0,old:0},goldenTargets:{new:0,old:0},shopTargets:{new:0,old:0},suppressedDonors:{new:0,old:0},exactTransferLedger:{new:0,old:0},pulseLedgerAttack:{new:0,old:0},pulseLedgerHealth:{new:0,old:0},exactPulseLedger:{new:0,old:0}};
 for(const row of rows){
  const arm=row.arm,newArm=arm==="new";if(newArm){summary.newGames++;summary.newPhases+=row.phases;summary.newSaveChecks+=row.saveChecks;summary.newQuilboarGames+=Number(row.quilboar);}else{summary.oldGames++;summary.oldPhases+=row.phases;summary.oldSaveChecks+=row.saveChecks;}
  assert.equal(row.phases,row.parity);assert.equal(row.phases,row.saveChecks);
  for(const r of row.receipts){
   const key=arm+"/"+r.kind;summary.receipts[key]=(summary.receipts[key]??0)+1;assert.equal(r.definitionId,newArm?ID:OLD_ID);
   if(r.kind==="purchase"){const k=arm+"/"+r.seat;summary.purchasesBySeat[k]=(summary.purchasesBySeat[k]??0)+1;continue;}
   const k=arm+"/"+r.seat;summary.castsBySeat[k]=(summary.castsBySeat[k]??0)+1;
   assert.equal(r.pulses.length,newArm?3:2);summary.pulses[arm]+=r.pulses.length;
   summary.goldenTargets[arm]+=Number(r.targetGolden);summary.shopTargets[arm]+=Number(r.zone==="shop");
   for(const p of r.pulses){assert.ok(p.ledgerAttackDelta>=p.expectedAttack&&p.ledgerHealthDelta>=p.expectedHealth);summary.exactPulseLedger[arm]+=Number(p.ledgerAttackDelta===p.expectedAttack&&p.ledgerHealthDelta===p.expectedHealth);summary.pulseLedgerAttack[arm]+=p.ledgerAttackDelta;summary.pulseLedgerHealth[arm]+=p.ledgerHealthDelta;}
   assert.ok(r.thefts.length<=2&&new Set(r.thefts.map(t=>t.id)).size===r.thefts.length);
   for(const t of r.thefts){
    assert.notEqual(t.id,r.targetId);assert.equal(t.afterAttack,Math.max(0,t.beforeAttack-(t.attack-t.suppressedAttack)));assert.equal(t.afterHealth,Math.max(1,t.beforeHealth-(t.health-t.suppressedHealth)));assert.equal(t.afterGemAttack,0);assert.equal(t.afterGemHealth,0);assert.ok(t.targetLedgerAttackDelta>=t.attack&&t.targetLedgerHealthDelta>=t.health);
    summary.thefts[arm]++;summary.stolenAttack[arm]+=t.attack;summary.stolenHealth[arm]+=t.health;summary.suppressedDonors[arm]+=Number(t.suppressedAttack>0||t.suppressedHealth>0);summary.exactTransferLedger[arm]+=Number(t.targetLedgerAttackDelta===t.attack&&t.targetLedgerHealthDelta===t.health);
   }
  }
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
function audit(s:GameState,arm:Choice["arm"]){
 const wrong=arm==="new"?OLD_ID:ID;assert.ok(!Object.hasOwn(s.spellPool,wrong));
 const queue:unknown[]=[s];while(queue.length){const x=queue.pop();if(Array.isArray(x)){queue.push(...x);continue;}if(!x||typeof x!=="object")continue;const o=x as Record<string,unknown>;if(typeof o.definitionId==="string"&&isV180GemConfiscationPrint(o.definitionId))assert.notEqual(o.definitionId,wrong);queue.push(...Object.values(o));}
}
const journal=arg("--journal");writeFileSync(journal,"",{flag:"wx"});const rows:Row[]=[];
for(const choice of schedule){
 const newArm=choice.arm==="new";let s=createAiLateGameBenchmarkGame("frostlamp",choice.seed,newArm?NEW:OLD),a:GameState|null=newArm?null:parentBench.createAiLateGameBenchmarkGame("frostlamp",choice.seed,OLD);
 assert.equal(s.activeTribes.includes("quilboar"),choice.quilboar);
 if(a)assert.equal(hash(s),hash(a));const h=createHash("sha256").update(hash(s));const receipts:AiGemConfiscationReceipt[]=[];let phases=0;audit(s,choice.arm);
 while(s.phase!=="gameOver"&&phases<80){
  const next=advanceHeadlessGameWithGemConfiscationDiagnostics(s,r=>receipts.push(r));assert.equal(hash(next),hash(advanceHeadlessGame(s)),"native parity "+choice.seed+"/"+phases);
  if(a){a=parent.advanceHeadlessGame(a);assert.equal(hash(next),hash(a),"old parent drift");}
  audit(next,choice.arm);assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(next))),"save rejected "+choice.seed+"/"+phases);s=next;phases++;h.update(hash(s));
 }
 assert.equal(s.phase,"gameOver");if(a)assert.equal(a.phase,"gameOver");
 const row={...choice,phases,receipts,parity:phases,saveChecks:phases,trajectory:h.digest("hex")};rows.push(row);appendFileSync(journal,JSON.stringify(row)+"\n");console.error(choice.arm,choice.seed,phases,receipts.length);
}
const summary=summarize(rows);writeFileSync(arg("--report"),JSON.stringify({spec,newPool,oldPool,manifestSha256:sha(manifest),rawSha256:sha(readFileSync(journal)),summary},null,2)+"\n");console.log(JSON.stringify(summary,null,2));
