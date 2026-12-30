import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {createHeadlessLobbyGame,advanceHeadlessGame,advanceHeadlessGameWithPostcardDiagnostics,type GameState,type PostcardReceipt} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V201_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v201.ts";
import {S15_V202_ROSTER_VERSION as NEW} from "../lib/game/s15-rotation-v202.ts";
import {getSpellcraftDefinition} from "../lib/game/spellcraft.ts";
const spec={blockStart:103850001,blockSize:2000,salt:"r234-v202-nazjatar-postcard-native-v1",candidateCount:2000};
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
const naga=(x:typeof initials[number])=>x.tribes.includes("naga");
for(const x of initials.slice(0,4))add(x,"unconditional");
for(let n=0;n<16;n++){const x=initials.find(x=>!used.has(x.seed)&&naga(x));assert.ok(x);add(x,"initial Naga");}
for(let n=0;n<4;n++){const x=initials.find(x=>!used.has(x.seed)&&naga(x));assert.ok(x);add(x,"initial Naga",true);}
assert.equal(schedule.filter(x=>!x.old).length,20);assert.equal(schedule.filter(x=>x.old).length,4);
const manifest={spec,initials,schedule,maxPhases:80,policy:"Initial visible Naga stratum only; 4 unconditional+16 Naga new and 4 Naga legacy, no outcome selection. Each actual typed minion play, generated Spellcraft receipt and native purchase, no formal promotion."};
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify(manifest,null,2)+"\n",{flag:"wx"});process.exit(0);}
const manifestBuffer=readFileSync(arg("--manifest")),protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
assert.deepEqual(JSON.parse(manifestBuffer.toString()),manifest);assert.equal(sha(manifestBuffer),protocol.manifestSha256);
type Row=typeof schedule[number]&{phases:number;saves:number;parity:number;receipts:PostcardReceipt[];trajectory:string};
function checkReceipt(r:PostcardReceipt,old:boolean){
 const threshold=old?1:2,cost=old?6:2;
 if(r.kind==="offer"){assert.equal(r.cost,cost);if(r.chosen)assert.ok(r.affordable);return;}
 if(r.kind==="acquire"){const paid=r.source==="paid"||r.source==="tripPaid";assert.equal(r.cost,paid?cost:0);assert.equal(r.goldSpentDelta,r.cost);assert.equal(r.goldBefore-r.goldAfter,r.cost);assert.equal(r.counter,0);return;}
 assert.ok(r.tribes.includes("naga")||r.tribes.includes("all"));assert.equal(r.threshold,threshold);assert.ok(Number.isSafeInteger(r.counterBefore)&&r.counterBefore>=0&&r.counterBefore<threshold);assert.equal(r.counterAfter,(r.counterBefore+1)%threshold);assert.equal(r.triggered,r.counterAfter===0);assert.ok(r.sourceInstanceId);assert.ok(r.handBefore<=10&&r.handAfter<=10);
 assert.ok(r.added===0||r.added===1);assert.equal(r.rewards.length,r.added);assert.equal(r.handAfter-r.handBefore,r.added);if(!r.triggered)assert.equal(r.added,0);if(r.handBefore===10)assert.equal(r.added,0);
 for(const reward of r.rewards){const d=getSpellcraftDefinition(reward.definitionId);assert.ok(d.sourceTier<=r.tavernTier);if("randomlyGeneratable" in d)assert.notEqual(d.randomlyGeneratable,false);}
}
function summarize(rows:Row[]){
 assert.deepEqual(rows.map(({seed,tribes,stratum,old})=>({seed,tribes,stratum,old})),schedule);
 function empty(){return {games:0,phases:0,saves:0,offers:0,affordable:0,chosen:0,paid:0,tripPaid:0,free:0,souvenirCopies:0,plays:0,dualPlays:0,allPlays:0,triggered:0,added:0,full:0,noCandidate:0,actualPaidGold:0,acquisitionProfiles:{} as Record<string,number>,acquisitionSeats:{} as Record<string,number>,playSeats:{} as Record<string,number>,rewardDefinitions:{} as Record<string,number>};}
 const result={new:empty(),old:empty(),parity:0,promotion:false};
 for(const row of rows){const b=row.old?result.old:result.new;b.games++;b.phases+=row.phases;b.saves+=row.saves;result.parity+=row.parity;assert.equal(row.phases,row.saves);assert.equal(row.phases,row.parity);const counters=new Map<string,number>();
  for(const r of row.receipts){checkReceipt(r,row.old);const key=r.seat+":"+r.id;if(r.kind==="offer"){b.offers++;if(r.affordable)b.affordable++;if(r.chosen)b.chosen++;}
   else if(r.kind==="acquire"){if(r.source==="paid")b.paid++;else if(r.source==="tripPaid")b.tripPaid++;else if(r.source==="free")b.free++;else b.souvenirCopies++;counters.set(key,r.counter);b.actualPaidGold+=r.cost;b.acquisitionProfiles[r.profile]=(b.acquisitionProfiles[r.profile]??0)+1;b.acquisitionSeats[r.seat]=(b.acquisitionSeats[r.seat]??0)+1;}
   else{assert.ok(counters.has(key));assert.equal(r.counterBefore,counters.get(key));counters.set(key,r.counterAfter);b.plays++;if(r.tribes.includes("all"))b.allPlays++;else if(r.tribes.length>1)b.dualPlays++;b.playSeats[r.seat]=(b.playSeats[r.seat]??0)+1;if(r.triggered){b.triggered++;b.added+=r.added;if(r.added){for(const d of r.rewards)b.rewardDefinitions[d.definitionId]=(b.rewardDefinitions[d.definitionId]??0)+1;}else if(r.handBefore===10)b.full++;else b.noCandidate++;}}
  }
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
 assert.deepEqual(s,expected);let phases=0,saves=0,parity=0;const receipts:PostcardReceipt[]=[],a=createHash("sha256").update(hash(s));
 while(s.phase!=="gameOver"&&phases<80){
  const next=advanceHeadlessGameWithPostcardDiagnostics(s,r=>{checkReceipt(r,c.old);receipts.push(r);});
  if(c.old){baseline=parent.advanceHeadlessGame(baseline);assert.equal(hash(next),hash(baseline));}else assert.equal(hash(next),hash(advanceHeadlessGame(s)));
  parity++;s=next;phases++;assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(s))));saves++;a.update(hash(s));
 }
 assert.equal(s.phase,"gameOver");const row={...c,phases,saves,parity,receipts,trajectory:a.digest("hex")};rows.push(row);appendFileSync(journal,JSON.stringify(row)+"\n");console.error(c.seed,c.stratum,c.old,phases,receipts.length);
}
const summary=summarize(rows);writeFileSync(arg("--report"),JSON.stringify({spec,manifestSha256:sha(manifestBuffer),rawSha256:sha(readFileSync(journal)),summary},null,2)+"\n");console.log(JSON.stringify(summary,null,2));
