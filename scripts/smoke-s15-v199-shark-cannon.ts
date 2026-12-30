import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {createHeadlessLobbyGame,advanceHeadlessGame,advanceHeadlessGameWithSharkCannonDiagnostics,type GameState,type SharkCannonReceipt} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V198_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v198.ts";
import {S15_V199_ROSTER_VERSION as NEW} from "../lib/game/s15-rotation-v199.ts";
const spec={blockStart:103820001,blockSize:2000,salt:"r231-v199-shark-cannon-native-v1",candidateCount:2000};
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
const pirate=(x:typeof initials[number])=>x.tribes.includes("pirate");
for(const x of initials.slice(0,4))add(x,"unconditional");
for(let n=0;n<16;n++){const x=initials.find(x=>!used.has(x.seed)&&pirate(x));assert.ok(x);add(x,"initial Pirate");}
for(let n=0;n<4;n++){const x=initials.find(x=>!used.has(x.seed)&&pirate(x));assert.ok(x);add(x,"initial Pirate",true);}
assert.equal(schedule.filter(x=>!x.old).length,20);assert.equal(schedule.filter(x=>x.old).length,4);
const manifest={spec,initials,schedule,maxPhases:80,policy:"Initial visible Pirate stratum only; 4 unconditional+16 Pirate new and 4 Pirate legacy, no outcome selection. Each actual positive Gold payment and direct pulse receipt, no formal promotion."};
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify(manifest,null,2)+"\n",{flag:"wx"});process.exit(0);}
const manifestBuffer=readFileSync(arg("--manifest")),protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
assert.deepEqual(JSON.parse(manifestBuffer.toString()),manifest);assert.equal(sha(manifestBuffer),protocol.manifestSha256);
type Row=typeof schedule[number]&{phases:number;saves:number;parity:number;receipts:SharkCannonReceipt[];trajectory:string};
function checkReceipt(r:SharkCannonReceipt,old:boolean){
 const threshold=old?10:7;
 if(r.kind==="offer"){assert.equal(r.cost,0);if(r.chosen)assert.ok(r.affordable);return;}
 if(r.kind==="acquire"){assert.equal(r.cost,0);assert.equal(r.goldSpentDelta,0);assert.equal(r.goldBefore,r.goldAfter);assert.equal(r.counter,0);return;}
 assert.ok(Number.isSafeInteger(r.amount)&&r.amount>0);assert.equal(r.threshold,threshold);assert.ok(Number.isSafeInteger(r.encodedBefore)&&Number.isSafeInteger(r.encodedAfter));assert.ok(r.encodedBefore%10<threshold);
 const accumulated=r.encodedBefore%10+r.amount,improvements=Math.floor(r.encodedBefore/10),n=Math.floor(accumulated/threshold);
 assert.equal(r.pulses.length,n);assert.equal(r.encodedAfter,(improvements+n)*10+accumulated%threshold);
 for(const [i,p] of r.pulses.entries()){
  assert.equal(p.buff,improvements+i+1);const eligible=p.board.filter(m=>m.tribes.includes("pirate")||m.tribes.includes("all"));
  assert.deepEqual(p.targets.map(t=>t.id),eligible.map(t=>t.id));
  for(const [j,t] of p.targets.entries()){const before=eligible[j];assert.ok(t.stillOnBoard);assert.ok(t.attackAfter-before.attack>=p.buff);assert.ok(t.healthAfter-before.health>=p.buff);}
 }
}
function summarize(rows:Row[]){
 assert.deepEqual(rows.map(({seed,tribes,stratum,old})=>({seed,tribes,stratum,old})),schedule);
 function empty(){return {games:0,phases:0,saves:0,offers:0,affordable:0,chosen:0,paid:0,tripPaid:0,free:0,souvenirCopies:0,spendReceipts:0,goldCounted:0,thresholdPulses:0,zeroTargetPulses:0,multipleTriggers:0,maxTriggersPerPayment:0,maxBuff:0,targets:0,targetSinglePirate:0,targetDual:0,targetAll:0,targetGolden:0,directAttack:0,directHealth:0,actualAttackGain:0,actualHealthGain:0,extraAttackTargets:0,extraHealthTargets:0,acquisitionProfiles:{} as Record<string,number>,offerSeats:{} as Record<string,number>,spendSeats:{} as Record<string,number>,paidSeats:{} as Record<string,number>,goldByCategory:{} as Record<string,number>};}
 const result={new:empty(),old:empty(),parity:0,promotion:false};
 for(const r of rows){
  const b=r.old?result.old:result.new;b.games++;b.phases+=r.phases;b.saves+=r.saves;result.parity+=r.parity;assert.equal(r.phases,r.saves);assert.equal(r.phases,r.parity);
  const counters=new Map<string,number>();
  for(const rec of r.receipts){checkReceipt(rec,r.old);const key=rec.seat+":"+rec.id;
   if(rec.kind==="offer"){b.offers++;if(rec.affordable)b.affordable++;if(rec.chosen)b.chosen++;b.offerSeats[rec.seat]=(b.offerSeats[rec.seat]??0)+1;}
   else if(rec.kind==="acquire"){if(rec.source==="paid")b.paid++;else if(rec.source==="tripPaid")b.tripPaid++;else if(rec.source==="free")b.free++;else b.souvenirCopies++;counters.set(key,rec.counter);
    b.acquisitionProfiles[rec.profile]=(b.acquisitionProfiles[rec.profile]??0)+1;if(rec.source==="paid"||rec.source==="tripPaid")b.paidSeats[rec.seat]=(b.paidSeats[rec.seat]??0)+1;
   }else{
    assert.ok(counters.has(key));assert.equal(rec.encodedBefore,counters.get(key));counters.set(key,rec.encodedAfter);
    b.spendReceipts++;b.goldCounted+=rec.amount;b.goldByCategory[rec.category]=(b.goldByCategory[rec.category]??0)+rec.amount;b.spendSeats[rec.seat]=(b.spendSeats[rec.seat]??0)+1;b.maxTriggersPerPayment=Math.max(b.maxTriggersPerPayment,rec.pulses.length);if(rec.pulses.length>=2)b.multipleTriggers++;
    for(const pulse of rec.pulses){b.thresholdPulses++;if(!pulse.targets.length)b.zeroTargetPulses++;b.maxBuff=Math.max(b.maxBuff,pulse.buff);
     for(const t of pulse.targets){const before=pulse.board.find(m=>m.id===t.id)!;b.targets++;if(before.golden)b.targetGolden++;if(before.tribes.includes("all"))b.targetAll++;else if(before.tribes.length>1)b.targetDual++;else b.targetSinglePirate++;
      b.directAttack+=pulse.buff;b.directHealth+=pulse.buff;b.actualAttackGain+=t.attackAfter-before.attack;b.actualHealthGain+=t.healthAfter-before.health;if(t.attackAfter-before.attack>pulse.buff)b.extraAttackTargets++;if(t.healthAfter-before.health>pulse.buff)b.extraHealthTargets++;
     }
    }
   }
  }
 }
 assert.equal(result.new.games,20);assert.equal(result.old.games,4);
 return result;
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
 assert.deepEqual(s,expected);let phases=0,saves=0,parity=0;const receipts:SharkCannonReceipt[]=[],a=createHash("sha256").update(hash(s));
 while(s.phase!=="gameOver"&&phases<80){
  const next=advanceHeadlessGameWithSharkCannonDiagnostics(s,r=>{checkReceipt(r,c.old);receipts.push(r);});
  if(c.old){baseline=parent.advanceHeadlessGame(baseline);assert.equal(hash(next),hash(baseline));}else assert.equal(hash(next),hash(advanceHeadlessGame(s)));
  parity++;s=next;phases++;assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(s))));saves++;a.update(hash(s));
 }
 assert.equal(s.phase,"gameOver");const row={...c,phases,saves,parity,receipts,trajectory:a.digest("hex")};rows.push(row);appendFileSync(journal,JSON.stringify(row)+"\n");console.error(c.seed,c.stratum,c.old,phases,receipts.length);
}
const summary=summarize(rows);writeFileSync(arg("--report"),JSON.stringify({spec,manifestSha256:sha(manifestBuffer),rawSha256:sha(readFileSync(journal)),summary},null,2)+"\n");console.log(JSON.stringify(summary,null,2));
