import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {createHeadlessLobbyGame,advanceHeadlessGame,advanceHeadlessGameWithJarDiagnostics,type GameState,type JarReceipt} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V215_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v215.ts";
import {S15_V216_ROSTER_VERSION as NEW,jarOGemsPrice,S15_JAR_O_GEMS_ID} from "../lib/game/s15-rotation-v216.ts";

const spec={blockStart:104000001,blockSize:2000,salt:"r248-v216-jar-native-v1",candidateCount:2000};
const sha=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex"),hash=(v:unknown)=>sha(JSON.stringify(v));
function arg(k:string){const i=process.argv.indexOf(k);assert.ok(i>=0&&process.argv[i+1],k);return process.argv[i+1];}
const base=resolve(arg("--baseline-dir")),selector=await import(pathToFileURL(resolve(base,"scripts/select-balanced-tribe-seeds.ts")).href),ledger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href);
ledger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});
const parent=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href);
const initials=(selector.hashedCandidateSeeds(spec) as number[]).slice(0,160).map(seed=>{
 const s:GameState=parent.createLobbyGame(seed,undefined,F,OLD);return {seed,tribes:s.activeTribes};
});
const used=new Set<number>(),schedule:{seed:number;tribes:GameState["activeTribes"];stratum:string;old:boolean}[]=[];
function add(x:typeof initials[number],stratum:string,old=false){assert.ok(!used.has(x.seed));used.add(x.seed);schedule.push({...x,stratum,old});}
const eligible=initials.filter(x=>x.tribes.includes("quilboar"));assert.ok(eligible.length>=24);
for(const x of eligible.slice(0,20))add(x,"initial Quilboar");
for(const x of eligible.slice(20,24))add(x,"initial Quilboar",true);
assert.equal(schedule.filter(x=>!x.old).length,20);assert.equal(schedule.filter(x=>x.old).length,4);
const manifest={spec,initials,schedule,maxPhases:80,policy:"First 20 fresh hashed eligible new and next 4 old, initial visible Quilboar lobby only, never outcome selection. Actual offers, fees, native attack qualifications, actual gem pulse values and strike settlements, parent/version parity; not a policy promotion."};
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify(manifest,null,2)+"\n",{flag:"wx"});process.exit(0);}
const manifestBuffer=readFileSync(arg("--manifest")),protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
assert.deepEqual(JSON.parse(manifestBuffer.toString()),manifest);assert.equal(sha(manifestBuffer),protocol.manifestSha256);
type Row=typeof schedule[number]&{phases:number;saves:number;parity:number;receipts:JarReceipt[];trajectory:string};
function checkReceipt(r:JarReceipt,old:boolean){
 const v=old?OLD:NEW;
 if(r.kind==="offer"){assert.equal(r.cardId,S15_JAR_O_GEMS_ID);assert.equal(r.cost,jarOGemsPrice(v));if(r.chosen)assert.ok(r.affordable);return;}
 if(r.kind==="acquire"){assert.equal(r.cardId,S15_JAR_O_GEMS_ID);const paid=["paid","tripPaid","orbPaid"].includes(r.source);assert.equal(r.cost,paid?jarOGemsPrice(v):0);assert.equal(r.goldSpentDelta,r.cost);assert.equal(r.goldBefore-r.goldAfter,r.cost);return;}
 if(r.kind==="settle"){
  assert.ok(r.eventIndex>=0&&r.targetId!==r.attackerId);
  if(r.cancelled){assert.equal(r.actualDamage,0);assert.equal(r.attackDamage,0);assert.equal(r.defenderDamage,0);assert.equal(r.shieldBroken,false);}
  else{assert.ok(r.attackDamage>=0&&[r.attackDamage,Math.ceil(r.attackDamage/2)].includes(r.defenderDamage));assert.ok([0,r.defenderDamage].includes(r.actualDamage));if(r.shieldBroken)assert.equal(r.actualDamage,0);}
  return;
 }
 const qualifies=r.attackerAlive&&r.attackerTribes.some(t=>t==="quilboar"||t==="all");
 assert.ok(r.eventIndex>=0&&r.attackAmount>0);
 if(old){assert.ok(r.counterBefore===0||r.counterBefore===1);assert.equal(r.triggered,r.counterBefore===1);assert.equal(r.counterAfter,(r.counterBefore+1)%2);}
 else{assert.equal(r.counterBefore,0);assert.equal(r.counterAfter,0);assert.equal(r.triggered,qualifies);}
 if(!r.triggered){assert.equal(r.targets.length,0);assert.equal(r.pulses.length,0);}
 assert.equal(new Set(r.targets.map(t=>t.id)).size,r.targets.length);assert.equal(new Set(r.pulses.map(t=>t.id)).size,r.pulses.length);
 assert.deepEqual(r.pulses.map(t=>t.id),r.targets.map(t=>t.id));
 for(const t of r.targets)assert.ok(t.health>0&&t.tribes.some(x=>x==="quilboar"||x==="all"));
 for(const p of r.pulses){assert.ok(p.eventIndex>r.eventIndex);assert.equal(p.attackDelta,p.expectedAttack);assert.ok(p.healthDelta>=p.expectedHealth);assert.equal(p.gemAttackDelta,p.expectedAttack);assert.equal(p.gemHealthDelta,p.expectedHealth);assert.ok([0,1,2].includes(p.retentionMultiplier));if(r.ghost)assert.equal(p.retentionMultiplier,0);}
}
function summarize(rows:Row[]){
 assert.deepEqual(rows.map(({seed,tribes,stratum,old})=>({seed,tribes,stratum,old})),schedule);
 function empty(){return {games:0,phases:0,saves:0,offers:0,affordable:0,chosen:0,paid:0,free:0,actualPaid:0,attacks:0,qualifying:0,triggered:0,nonQuilAttacks:0,singleQuilAttacks:0,dualQuilAttacks:0,allAttacks:0,ghostAttacks:0,pulses:0,gemAttack:0,gemHealth:0,actualBuffHealth:0,retainedPulses:0,retainedAttack:0,retainedHealth:0,goldenTargets:0,dualTargets:0,allTargets:0,strikes:0,settledDamage:0,shieldBroken:0,cancelled:0,acquisitionProfiles:{} as Record<string,number>,acquisitionSources:{} as Record<string,number>,effectProfiles:{} as Record<string,number>};}
 const result={new:empty(),old:empty(),parity:0,promotion:false};
 for(const row of rows){const b=row.old?result.old:result.new;b.games++;b.phases+=row.phases;b.saves+=row.saves;result.parity+=row.parity;assert.equal(row.phases,row.saves);assert.equal(row.phases,row.parity);
 const declared=new Set<string>(),settled=new Set<string>(),progress=new Map<string,number>();
 const strikeKey=(r:Extract<JarReceipt,{kind:"attack"|"settle"}>)=>[r.round,r.seat,r.opponent,r.ghost,r.eventIndex,r.attackerId].join(":");
 for(const r of row.receipts){checkReceipt(r,row.old);
 if(r.kind==="offer"){b.offers++;b.affordable+=Number(r.affordable);b.chosen+=Number(r.chosen);}
 else if(r.kind==="acquire"){if(["paid","tripPaid","orbPaid"].includes(r.source))b.paid++;else b.free++;b.actualPaid+=r.cost;b.acquisitionProfiles[r.profile]=(b.acquisitionProfiles[r.profile]??0)+1;b.acquisitionSources[r.source]=(b.acquisitionSources[r.source]??0)+1;}
 else if(r.kind==="attack"){
  const k=strikeKey(r),pk=[r.round,r.seat,r.opponent,r.ghost,r.id].join(":");declared.add(k);assert.equal(r.counterBefore,progress.get(pk)??0);progress.set(pk,r.counterAfter);
  b.attacks++;const q=r.attackerAlive&&r.attackerTribes.some(t=>t==="quilboar"||t==="all");b.qualifying+=Number(q);b.triggered+=Number(r.triggered);b.ghostAttacks+=Number(r.ghost);
  if(!q)b.nonQuilAttacks++;else if(r.attackerTribes.includes("all"))b.allAttacks++;else if(r.attackerTribes.length>1)b.dualQuilAttacks++;else b.singleQuilAttacks++;
  if(r.triggered)b.effectProfiles[r.profile]=(b.effectProfiles[r.profile]??0)+1;
  for(const p of r.pulses){b.pulses++;b.gemAttack+=p.gemAttackDelta;b.gemHealth+=p.gemHealthDelta;b.actualBuffHealth+=p.healthDelta;b.retainedPulses+=Number(p.retentionMultiplier>0);b.retainedAttack+=p.gemAttackDelta*p.retentionMultiplier;b.retainedHealth+=p.gemHealthDelta*p.retentionMultiplier;const t=r.targets.find(t=>t.id===p.id)!;b.goldenTargets+=Number(t.golden);b.allTargets+=Number(t.tribes.includes("all"));b.dualTargets+=Number(t.tribes.length>1&&!t.tribes.includes("all"));}
 }
 else{const k=strikeKey(r);assert.ok(declared.has(k),"settlement missing real attack observation");assert.ok(!settled.has(k),"duplicate settlement");settled.add(k);b.strikes++;b.settledDamage+=r.actualDamage;b.shieldBroken+=Number(r.shieldBroken);b.cancelled+=Number(r.cancelled);}
 }
 assert.deepEqual([...declared].sort(),[...settled].sort());
 }
 assert.equal(result.new.games,20);assert.equal(result.old.games,4);return result;
}
if(process.argv.includes("--verify")){
 const raw=gunzipSync(readFileSync(arg("--archive"))),report=JSON.parse(readFileSync(arg("--report"),"utf8"));
 assert.equal(sha(raw),report.rawSha256);assert.deepEqual(summarize(raw.toString().trim().split("\n").map(l=>JSON.parse(l))),report.summary);console.log("verified without replay");process.exit(0);
}
for(const [f,h] of Object.entries(protocol.candidateFilesSha256))assert.equal(sha(readFileSync(f)),h,"candidate drift "+f);
for(const [f,h] of Object.entries(protocol.baselineFilesSha256))assert.equal(sha(readFileSync(resolve(base,f))),h,"parent drift "+f);
const journal=arg("--journal"),rows:Row[]=[];writeFileSync(journal,"",{flag:"wx"});
for(const c of schedule){
 const v=c.old?OLD:NEW;
 let s=createHeadlessLobbyGame(c.seed,undefined,F,v),baseline:GameState=parent.createHeadlessLobbyGame(c.seed,undefined,F,OLD);
 assert.deepEqual(s.activeTribes,c.tribes);const expected=structuredClone(baseline);if(!c.old)expected.contentVersion=NEW;
 assert.deepEqual(s,expected);let phases=0,saves=0,parity=0;const receipts:JarReceipt[]=[],a=createHash("sha256").update(hash(s));
 while(s.phase!=="gameOver"&&phases<80){
  const next=advanceHeadlessGameWithJarDiagnostics(s,r=>{checkReceipt(r,c.old);receipts.push(r);});
  if(c.old){baseline=parent.advanceHeadlessGame(baseline);assert.equal(hash(next),hash(baseline));}else assert.equal(hash(next),hash(advanceHeadlessGame(s)));
  parity++;s=next;phases++;assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(s))));saves++;a.update(hash(s));
 }
 assert.equal(s.phase,"gameOver");const row={...c,phases,saves,parity,receipts,trajectory:a.digest("hex")};rows.push(row);appendFileSync(journal,JSON.stringify(row)+"\n");console.error(c.seed,c.stratum,c.old,phases,receipts.length);
}
const summary=summarize(rows);writeFileSync(arg("--report"),JSON.stringify({spec,manifestSha256:sha(manifestBuffer),rawSha256:sha(readFileSync(journal)),summary},null,2)+"\n");console.log(JSON.stringify(summary,null,2));
