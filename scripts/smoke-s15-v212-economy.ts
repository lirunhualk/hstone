import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {createHeadlessLobbyGame,advanceHeadlessGame,advanceHeadlessGameWithEconomyTrinketDiagnostics,type GameState,type EconomyTrinketReceipt} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V211_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v211.ts";
import {S15_V212_ROSTER_VERSION as NEW,economyTrinketGold,isEconomyTrinket,S15_COIN_PURSE_ID,S15_MYSTERIOUS_ORB_ID} from "../lib/game/s15-rotation-v212.ts";

const spec={blockStart:103960001,blockSize:2000,salt:"r244-v212-economy-native-v1",candidateCount:2000};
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
const eligible=initials;assert.ok(eligible.length>=24);
for(const x of eligible.slice(0,20))add(x,"initial unfiltered");
for(const x of eligible.slice(20,24))add(x,"initial unfiltered",true);
assert.equal(schedule.filter(x=>!x.old).length,20);assert.equal(schedule.filter(x=>x.old).length,4);
const manifest={spec,initials,schedule,maxPhases:80,policy:"First 20 fresh hashed new and next 4 old, no lobby or outcome filtering. Actual offers, acquisition, gold awards and parent/version parity; not a policy promotion."};
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify(manifest,null,2)+"\n",{flag:"wx"});process.exit(0);}
const manifestBuffer=readFileSync(arg("--manifest")),protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
assert.deepEqual(JSON.parse(manifestBuffer.toString()),manifest);assert.equal(sha(manifestBuffer),protocol.manifestSha256);
type Row=typeof schedule[number]&{phases:number;saves:number;parity:number;receipts:EconomyTrinketReceipt[];trajectory:string};
function checkReceipt(r:EconomyTrinketReceipt,old:boolean){
 assert.ok(isEconomyTrinket(r.cardId));const gold=economyTrinketGold(r.cardId,old?OLD:NEW);
 if(r.kind==="offer"){assert.equal(r.cost,0);if(r.chosen)assert.ok(r.affordable);return;}
 if(r.kind==="acquire"){assert.equal(r.cost,0);assert.equal(r.goldSpentDelta,0);assert.equal(r.goldBefore,r.goldAfterPayment);assert.equal(r.goldAfter-r.goldAfterPayment,r.cardId===S15_MYSTERIOUS_ORB_ID?gold:0);assert.equal(r.counter,r.cardId===S15_MYSTERIOUS_ORB_ID?1:0);return;}
 assert.equal(r.goldAfter-r.goldBefore,gold);
 if(r.cardId===S15_COIN_PURSE_ID){assert.equal(r.tier,6);assert.ok(r.source==="paidUpgrade"||(!old&&r.source==="automaticUpgrade"));}
 else assert.equal(r.source,"orbAcquire");
}
function summarize(rows:Row[]){
 assert.deepEqual(rows.map(({seed,tribes,stratum,old})=>({seed,tribes,stratum,old})),schedule);
 function empty(){return {games:0,phases:0,saves:0,offers:0,affordable:0,chosen:0,paid:0,free:0,awards:0,awardedGold:0,overflowAwards:0,byCard:{} as Record<string,number>,rewardSources:{} as Record<string,number>,acquisitionProfiles:{} as Record<string,number>,rewardProfiles:{} as Record<string,number>};}
 const result={new:empty(),old:empty(),parity:0,promotion:false};
 for(const row of rows){const b=row.old?result.old:result.new;b.games++;b.phases+=row.phases;b.saves+=row.saves;result.parity+=row.parity;assert.equal(row.phases,row.saves);assert.equal(row.phases,row.parity);
 const purges=new Set<string>(),pending=new Map<string,number>();
 for(const r of row.receipts){checkReceipt(r,row.old);const k=r.seat+":"+r.cardId;
 if(r.kind==="offer"){b.offers++;b.affordable+=Number(r.affordable);b.chosen+=Number(r.chosen);}
 else if(r.kind==="acquire"){if(r.source==="paid"||r.source==="orbPaid")b.paid++;else b.free++;b.byCard[r.cardId]=(b.byCard[r.cardId]??0)+1;b.acquisitionProfiles[r.profile]=(b.acquisitionProfiles[r.profile]??0)+1;
 if(r.cardId===S15_MYSTERIOUS_ORB_ID){assert.ok((pending.get(k)??0)>0);pending.set(k,pending.get(k)!-1);}}
 else{b.awards++;b.awardedGold+=r.goldAfter-r.goldBefore;b.overflowAwards+=Number(r.goldAfter>r.maxGold);b.rewardSources[r.source]=(b.rewardSources[r.source]??0)+1;b.rewardProfiles[r.profile]=(b.rewardProfiles[r.profile]??0)+1;
 if(r.cardId===S15_COIN_PURSE_ID){assert.ok(!purges.has(k));purges.add(k);}else pending.set(k,(pending.get(k)??0)+1);}
 }
 assert.ok([...pending.values()].every(v=>v===0));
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
 assert.deepEqual(s,expected);let phases=0,saves=0,parity=0;const receipts:EconomyTrinketReceipt[]=[],a=createHash("sha256").update(hash(s));
 while(s.phase!=="gameOver"&&phases<80){
  const next=advanceHeadlessGameWithEconomyTrinketDiagnostics(s,r=>{checkReceipt(r,c.old);receipts.push(r);});
  if(c.old){baseline=parent.advanceHeadlessGame(baseline);assert.equal(hash(next),hash(baseline));}else assert.equal(hash(next),hash(advanceHeadlessGame(s)));
  parity++;s=next;phases++;assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(s))));saves++;a.update(hash(s));
 }
 assert.equal(s.phase,"gameOver");const row={...c,phases,saves,parity,receipts,trajectory:a.digest("hex")};rows.push(row);appendFileSync(journal,JSON.stringify(row)+"\n");console.error(c.seed,c.stratum,c.old,phases,receipts.length);
}
const summary=summarize(rows);writeFileSync(arg("--report"),JSON.stringify({spec,manifestSha256:sha(manifestBuffer),rawSha256:sha(readFileSync(journal)),summary},null,2)+"\n");console.log(JSON.stringify(summary,null,2));
