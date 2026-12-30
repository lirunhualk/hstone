import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {createHeadlessLobbyGame,advanceHeadlessGame,advanceHeadlessGameWithNeutralTrinketPriceDiagnostics,type GameState,type NeutralTrinketPriceReceipt} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V196_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v196.ts";
import {S15_V197_ROSTER_VERSION as NEW} from "../lib/game/s15-rotation-v197.ts";
const spec={blockStart:103790001,blockSize:2000,salt:"r228-v197-neutral-trinket-price-native-v1",candidateCount:2000};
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
for(const x of initials.slice(0,20))add(x,"unconditional");
for(const x of initials.slice(20,24))add(x,"unconditional",true);
assert.equal(schedule.filter(x=>!x.old).length,20);assert.equal(schedule.filter(x=>x.old).length,4);
const manifest={spec,initials,schedule,maxPhases:80,policy:"Unconditional first20 new + next4 legacy fixed seed order. No outcome selection. All observed native receipts, no policy promotion."};
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify(manifest,null,2)+"\n",{flag:"wx"});process.exit(0);}
const manifestBuffer=readFileSync(arg("--manifest")),protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
assert.deepEqual(JSON.parse(manifestBuffer.toString()),manifest);assert.equal(sha(manifestBuffer),protocol.manifestSha256);
type Row=typeof schedule[number]&{phases:number;saves:number;parity:number;receipts:NeutralTrinketPriceReceipt[];trajectory:string};
const ANVIL="BG30_MagicItem_403",EYE="BG30_MagicItem_981";
const expected=(cardId:string,old:boolean)=>{assert.ok(cardId===ANVIL||cardId===EYE);return old?4:cardId===ANVIL?1:2;};
function checkReceipt(r:NeutralTrinketPriceReceipt,old:boolean){
 if(r.kind==="offer"){assert.equal(r.cost,expected(r.cardId,old));assert.equal(r.affordable,r.gold>=r.cost);if(r.chosen)assert.ok(r.affordable);return;}
 if(r.kind==="acquire"){
  if(r.source==="paid"||r.source==="tripPaid"||r.source==="orbPaid"){assert.equal(r.cost,expected(r.cardId,old));assert.equal(r.goldSpentDelta,r.cost);}
  else{assert.equal(r.cost,0);assert.equal(r.goldSpentDelta,0);assert.equal(r.goldBefore,r.goldAfter);}
  return;
 }
 assert.equal(r.tribes.length,0);
 if(r.kind==="anvil"){assert.equal(r.attackAfter,r.attackBefore*3);assert.equal(r.healthAfter,r.healthBefore*3);assert.ok(r.healthBefore>0);return;}
 if(r.result==="added"){assert.equal(r.handAfter,r.handBefore+1);assert.equal(r.ghost,false);}
 else{assert.equal(r.handAfter,r.handBefore);if(r.result==="handFull")assert.equal(r.handBefore,10);}
 if(r.ghost)assert.equal(r.result,"noOwner");
}
function summarize(rows:Row[]){
 assert.deepEqual(rows.map(({seed,tribes,stratum,old})=>({seed,tribes,stratum,old})),schedule);
 function blank(){return {offers:0,affordable:0,chosen:0,paid:0,tripPaid:0,orbPaid:0,free:0,souvenirCopy:0,mysteryCube:0,actualCost:0,neutralAtPaid:0,offerSeats:{} as Record<string,number>,paidSeats:{} as Record<string,number>};}
 function empty(){return {games:0,phases:0,saves:0,anvil:blank(),eye:blank(),anvilStatEvents:0,anvilGhost:0,anvilAttackGain:0,anvilHealthGain:0,eyeAdded:0,eyeHandFull:0,eyeNoCandidate:0,eyeNoOwner:0,eyeGhost:0,anvilCombatSeats:{} as Record<string,number>,eyeCombatSeats:{} as Record<string,number>};}
 const result={new:empty(),old:empty(),parity:0,promotion:false};
 for(const r of rows){
  const b=r.old?result.old:result.new;b.games++;b.phases+=r.phases;b.saves+=r.saves;result.parity+=r.parity;assert.equal(r.phases,r.saves);assert.equal(r.phases,r.parity);
  for(const rec of r.receipts){checkReceipt(rec,r.old);
   if(rec.kind==="offer"){const c=rec.cardId===ANVIL?b.anvil:b.eye;c.offers++;if(rec.affordable)c.affordable++;if(rec.chosen)c.chosen++;c.offerSeats[rec.seat]=(c.offerSeats[rec.seat]??0)+1;}
   else if(rec.kind==="acquire"){const c=rec.cardId===ANVIL?b.anvil:b.eye;c[rec.source]++;c.actualCost+=rec.cost;
    if(rec.cost>0){c.paidSeats[rec.seat]=(c.paidSeats[rec.seat]??0)+1;c.neutralAtPaid+=rec.neutralCount;}
   }else if(rec.kind==="anvil"){b.anvilStatEvents++;if(rec.ghost)b.anvilGhost++;b.anvilAttackGain+=rec.attackAfter-rec.attackBefore;b.anvilHealthGain+=rec.healthAfter-rec.healthBefore;b.anvilCombatSeats[rec.seat]=(b.anvilCombatSeats[rec.seat]??0)+1;}
   else {if(rec.result==="added")b.eyeAdded++;else if(rec.result==="handFull")b.eyeHandFull++;else if(rec.result==="noCandidate")b.eyeNoCandidate++;else b.eyeNoOwner++;if(rec.ghost)b.eyeGhost++;b.eyeCombatSeats[rec.seat]=(b.eyeCombatSeats[rec.seat]??0)+1;}
  }
 }
 assert.equal(result.new.games,20);assert.equal(result.old.games,4);
 // Exposure is descriptive: never redraw or reject just for rarity.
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
 assert.deepEqual(s,expected);let phases=0,saves=0,parity=0;const receipts:NeutralTrinketPriceReceipt[]=[],a=createHash("sha256").update(hash(s));
 while(s.phase!=="gameOver"&&phases<80){
  const next=advanceHeadlessGameWithNeutralTrinketPriceDiagnostics(s,r=>{checkReceipt(r,c.old);receipts.push(r);});
  if(c.old){baseline=parent.advanceHeadlessGame(baseline);assert.equal(hash(next),hash(baseline));}else assert.equal(hash(next),hash(advanceHeadlessGame(s)));
  parity++;s=next;phases++;assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(s))));saves++;a.update(hash(s));
 }
 assert.equal(s.phase,"gameOver");const row={...c,phases,saves,parity,receipts,trajectory:a.digest("hex")};rows.push(row);appendFileSync(journal,JSON.stringify(row)+"\n");console.error(c.seed,c.stratum,c.old,phases,receipts.length);
}
const summary=summarize(rows);writeFileSync(arg("--report"),JSON.stringify({spec,manifestSha256:sha(manifestBuffer),rawSha256:sha(readFileSync(journal)),summary},null,2)+"\n");console.log(JSON.stringify(summary,null,2));
