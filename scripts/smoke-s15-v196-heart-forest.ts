import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {createHeadlessLobbyGame,advanceHeadlessGame,advanceHeadlessGameWithHeartForestDiagnostics,type GameState,type HeartForestReceipt} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V195_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v195.ts";
import {S15_V196_ROSTER_VERSION as NEW} from "../lib/game/s15-rotation-v196.ts";
const spec={blockStart:103780001,blockSize:2000,salt:"r227-v196-heart-forest-native-v1",candidateCount:2000};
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
const both=(x:typeof initials[number])=>x.tribes.includes("pirate")&&x.tribes.includes("naga");
const single=(x:typeof initials[number])=>x.tribes.includes("pirate")!==x.tribes.includes("naga");
for(const x of initials.slice(0,4))add(x,"unconditional");
for(let n=0;n<8;n++){const x=initials.find(x=>!used.has(x.seed)&&both(x));assert.ok(x);add(x,"both Pirate/Naga");}
for(let n=0;n<8;n++){const x=initials.find(x=>!used.has(x.seed)&&single(x));assert.ok(x);add(x,"one Pirate/Naga");}
for(let n=0;n<4;n++){const x=initials.find(x=>!used.has(x.seed)&&both(x));assert.ok(x);add(x,"both Pirate/Naga",true);}
assert.equal(schedule.filter(x=>!x.old).length,20);assert.equal(schedule.filter(x=>x.old).length,4);
const manifest={spec,initials,schedule,maxPhases:80,policy:"Initial visible Pirate/Naga strata only, no outcome selection. All actual successful native receipts, new and old independent, no policy promotion."};
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify(manifest,null,2)+"\n",{flag:"wx"});process.exit(0);}
const manifestBuffer=readFileSync(arg("--manifest")),protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
assert.deepEqual(JSON.parse(manifestBuffer.toString()),manifest);assert.equal(sha(manifestBuffer),protocol.manifestSha256);
type Row=typeof schedule[number]&{phases:number;saves:number;parity:number;receipts:HeartForestReceipt[];trajectory:string};
function checkReceipt(r:HeartForestReceipt,old:boolean){
 const cost=old?4:3,t=old?6:5;
 if(r.kind==="offer"){assert.equal(r.cost,cost);if(r.chosen)assert.ok(r.affordable);return;}
 const ad=r.attackAfter-r.attackBefore,hd=r.healthAfter-r.healthBefore;
 if(r.kind==="acquire"){
  assert.equal(r.counter,0);
  if(r.source==="paid"||r.source==="tripPaid"){assert.equal(r.cost,cost);assert.equal(r.goldSpentDelta,cost);}
  else{assert.equal(r.cost,0);assert.equal(r.goldSpentDelta,0);assert.equal(r.goldBefore,r.goldAfter);}
  const gain=r.source==="souvenirCopy"&&old?0:1;assert.equal(ad,gain);assert.equal(hd,gain);return;
 }
 assert.equal(r.threshold,t);assert.ok(r.progressBefore>=0&&r.progressBefore<t);
 const improvement=r.fromHand&&r.progressBefore===t-1;
 assert.equal(r.progressAfter,r.fromHand?(r.progressBefore+1)%t:r.progressBefore);
 assert.equal(ad,improvement?1:0);assert.equal(hd,improvement?1:0);
}
function summarize(rows:Row[]){
 assert.deepEqual(rows.map(({seed,tribes,stratum,old})=>({seed,tribes,stratum,old})),schedule);
 function empty(){return {games:0,phases:0,saves:0,offers:0,affordable:0,chosen:0,paid:0,tripPaid:0,free:0,souvenirCopies:0,treasureCost:0,handCasts:0,automaticCasts:0,improvements:0,progressByProfile:{} as Record<string,number>,acquisitionProfiles:{} as Record<string,number>,offerSeats:{} as Record<string,number>,castSeats:{} as Record<string,number>,paidSeats:{} as Record<string,number>};}
 const result={new:empty(),old:empty(),parity:0,promotion:false};
 for(const r of rows){
  const b=r.old?result.old:result.new;b.games++;b.phases+=r.phases;b.saves+=r.saves;result.parity+=r.parity;assert.equal(r.phases,r.saves);assert.equal(r.phases,r.parity);
  for(const rec of r.receipts){checkReceipt(rec,r.old);
   if(rec.kind==="offer"){b.offers++;if(rec.affordable)b.affordable++;if(rec.chosen)b.chosen++;b.offerSeats[rec.seat]=(b.offerSeats[rec.seat]??0)+1;}
   else if(rec.kind==="acquire"){if(rec.source==="paid")b.paid++;else if(rec.source==="tripPaid")b.tripPaid++;else if(rec.source==="free")b.free++;else b.souvenirCopies++;
    b.treasureCost+=rec.cost;b.acquisitionProfiles[rec.profile]=(b.acquisitionProfiles[rec.profile]??0)+1;if(rec.cost>0)b.paidSeats[rec.seat]=(b.paidSeats[rec.seat]??0)+1;
   }else{if(rec.fromHand)b.handCasts++;else b.automaticCasts++;
    if(rec.attackAfter>rec.attackBefore){b.improvements++;b.progressByProfile[rec.profile]=(b.progressByProfile[rec.profile]??0)+1;}
    b.castSeats[rec.seat]=(b.castSeats[rec.seat]??0)+1;
   }
  }
 }
 assert.equal(result.new.games,20);assert.equal(result.old.games,4);
 assert.ok(result.new.paid+result.new.tripPaid>0&&result.new.handCasts>0&&result.new.improvements>0);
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
 assert.deepEqual(s,expected);let phases=0,saves=0,parity=0;const receipts:HeartForestReceipt[]=[],a=createHash("sha256").update(hash(s));
 while(s.phase!=="gameOver"&&phases<80){
  const next=advanceHeadlessGameWithHeartForestDiagnostics(s,r=>{checkReceipt(r,c.old);receipts.push(r);});
  if(c.old){baseline=parent.advanceHeadlessGame(baseline);assert.equal(hash(next),hash(baseline));}else assert.equal(hash(next),hash(advanceHeadlessGame(s)));
  parity++;s=next;phases++;assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(s))));saves++;a.update(hash(s));
 }
 assert.equal(s.phase,"gameOver");const row={...c,phases,saves,parity,receipts,trajectory:a.digest("hex")};rows.push(row);appendFileSync(journal,JSON.stringify(row)+"\n");console.error(c.seed,c.stratum,c.old,phases,receipts.length);
}
const summary=summarize(rows);writeFileSync(arg("--report"),JSON.stringify({spec,manifestSha256:sha(manifestBuffer),rawSha256:sha(readFileSync(journal)),summary},null,2)+"\n");console.log(JSON.stringify(summary,null,2));
