import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {createHeadlessLobbyGame,advanceHeadlessGame,advanceHeadlessGameWithTaeThelanDiagnostics,type GameState,type TaeThelanReceipt} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V194_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v194.ts";
import {S15_V195_ROSTER_VERSION as NEW,TAE_THELAN_POWER} from "../lib/game/s15-rotation-v195.ts";
const HERO="hero-taethelan-bloodwatcher";
const spec={blockStart:103770001,blockSize:2000,salt:"r226-v195-taethelan-native-v1",candidateCount:2000};
const sha=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex"),hash=(v:unknown)=>sha(JSON.stringify(v));
function arg(k:string){const i=process.argv.indexOf(k);assert.ok(i>=0&&process.argv[i+1],k);return process.argv[i+1];}
const base=resolve(arg("--baseline-dir")),selector=await import(pathToFileURL(resolve(base,"scripts/select-balanced-tribe-seeds.ts")).href),ledger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href);
ledger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});
const parent=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href);
const initials=(selector.hashedCandidateSeeds(spec) as number[]).slice(0,700).map(seed=>{
 const old:GameState=parent.createLobbyGame(seed,undefined,F,OLD);assert.ok(old.pendingInteraction?.kind==="heroChoice");
 const ids=[old.pendingInteraction.optionIds[0],...old.players.slice(1).map(p=>p.heroId)];return {seed,ids};
});
const used=new Set<number>(),schedule:{seed:number;ids:(string|null)[];stratum:string;old:boolean}[]=[];
function add(x:typeof initials[number],stratum:string,old=false){assert.ok(!used.has(x.seed));used.add(x.seed);schedule.push({...x,stratum,old});}
for(const x of initials.slice(0,6))add(x,"unconditional");
for(let seat=1;seat<=7;seat++)for(let i=0;i<2;i++){const x=initials.find(x=>!used.has(x.seed)&&x.ids[seat]===HERO);assert.ok(x,String(seat));add(x,"player-"+seat);}
for(const seat of [1,3,5,7]){const x=initials.find(x=>!used.has(x.seed)&&x.ids[seat]===HERO);assert.ok(x,String(seat));add(x,"player-"+seat,true);}
assert.equal(schedule.filter(x=>!x.old).length,20);assert.equal(schedule.filter(x=>x.old).length,4);
const manifest={spec,initials,schedule,maxPhases:80,policy:"Initial public hero assignment strata only, no selection based on subsequent actions or outcomes. Native legality, actual settlement, no promotion."};
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify(manifest,null,2)+"\n",{flag:"wx"});process.exit(0);}
const manifestBuffer=readFileSync(arg("--manifest")),protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
assert.deepEqual(JSON.parse(manifestBuffer.toString()),manifest);assert.equal(sha(manifestBuffer),protocol.manifestSha256);
type Row=typeof schedule[number]&{phases:number;saves:number;parity:number;receipts:TaeThelanReceipt[];trajectory:string};
function checkReceipt(r:TaeThelanReceipt,old:boolean){
 const i=old?4:3;assert.equal(r.interval,i);
 if(r.kind==="assign"){assert.equal(r.progress,0);return;}
 assert.ok(r.progressBefore>=0&&r.progressBefore<i);assert.equal(r.progressAfter,(r.progressBefore+1)%i);assert.equal(r.freeByHero,r.progressBefore===i-1);
 assert.ok(r.cost>=0&&r.costWithoutHero>=0);
 if(r.freeByHero){
  assert.equal(r.cost,0);assert.equal(r.goldBeforePay,r.goldAfterPay);assert.equal(r.healthArmorBeforePay,r.healthArmorAfterPay);
  assert.ok(r.sharedFreeAfter>=r.sharedFreeBefore);
 }else assert.equal(r.cost,r.costWithoutHero);
}
function summarize(rows:Row[]){
 assert.deepEqual(rows.map(({seed,ids,stratum,old})=>({seed,ids,stratum,old})),schedule);
 const empty=()=>({games:0,phases:0,saves:0,assigns:0,buys:0,freeByHero:0,freePositiveMarginal:0,coinsSaved:0,healthSaved:0,zeroFromOther:0,healthBuys:0,sharedFreeOverlap:0,sharedDiscountOverlap:0,midLateBuys:0,midLateDue:0,profiles:{} as Record<string,number>,dueProfiles:{} as Record<string,number>,aiSeats:{} as Record<string,number>,dueAiSeats:{} as Record<string,number>});
 const result={new:empty(),old:empty(),parity:0,promotion:false};
 for(const r of rows){
  const b=r.old?result.old:result.new;b.games++;b.phases+=r.phases;b.saves+=r.saves;result.parity+=r.parity;assert.equal(r.phases,r.saves);assert.equal(r.phases,r.parity);
  for(const rec of r.receipts){checkReceipt(rec,r.old);if(rec.kind==="assign"){b.assigns++;continue;}b.buys++;if(rec.currency==="health")b.healthBuys++;
   if(rec.round>=9&&rec.tier>=4)b.midLateBuys++;
   if(rec.playerId!=="player-0"){b.aiSeats[rec.playerId]=(b.aiSeats[rec.playerId]??0)+1;b.profiles[rec.profile]=(b.profiles[rec.profile]??0)+1;}
   if(rec.freeByHero){b.freeByHero++;if(rec.costWithoutHero>0)b.freePositiveMarginal++;if(rec.currency==="gold")b.coinsSaved+=rec.costWithoutHero;else b.healthSaved+=rec.costWithoutHero;
    if(rec.sharedFreeBefore>0)b.sharedFreeOverlap++;if(rec.sharedDiscountBefore>0)b.sharedDiscountOverlap++;
    if(rec.round>=9&&rec.tier>=4)b.midLateDue++;
    if(rec.playerId!=="player-0"){b.dueAiSeats[rec.playerId]=(b.dueAiSeats[rec.playerId]??0)+1;b.dueProfiles[rec.profile]=(b.dueProfiles[rec.profile]??0)+1;}
   }else if(rec.cost===0)b.zeroFromOther++;
  }
 }
 assert.equal(result.new.games,20);assert.equal(result.old.games,4);assert.ok(result.new.freeByHero&&result.old.freeByHero&&result.new.freePositiveMarginal&&result.old.freePositiveMarginal);
 assert.equal(Object.keys(result.new.aiSeats).length,7);assert.equal(Object.keys(result.new.profiles).length,7);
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
 assert.deepEqual(s.players.map(p=>p.heroId),c.ids);const expected=structuredClone(baseline);
 if(!c.old){expected.contentVersion=NEW;for(const p of expected.players)if(p.heroPowerId===TAE_THELAN_POWER)p.heroPowerCounters.taethelanInterval=3;}
 assert.deepEqual(s,expected);let phases=0,saves=0,parity=0;const receipts:TaeThelanReceipt[]=[],a=createHash("sha256").update(hash(s));
 while(s.phase!=="gameOver"&&phases<80){
  const next=advanceHeadlessGameWithTaeThelanDiagnostics(s,r=>{checkReceipt(r,c.old);receipts.push(r);});
  if(c.old){baseline=parent.advanceHeadlessGame(baseline);assert.equal(hash(next),hash(baseline));}else assert.equal(hash(next),hash(advanceHeadlessGame(s)));
  parity++;s=next;phases++;assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(s))));saves++;a.update(hash(s));
 }
 assert.equal(s.phase,"gameOver");const row={...c,phases,saves,parity,receipts,trajectory:a.digest("hex")};rows.push(row);appendFileSync(journal,JSON.stringify(row)+"\n");console.error(c.seed,c.stratum,c.old,phases,receipts.length);
}
const summary=summarize(rows);writeFileSync(arg("--report"),JSON.stringify({spec,manifestSha256:sha(manifestBuffer),rawSha256:sha(readFileSync(journal)),summary},null,2)+"\n");console.log(JSON.stringify(summary,null,2));
