import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {createHeadlessLobbyGame,advanceHeadlessGame,advanceHeadlessGameWithPortableFactoryDiagnostics,type GameState,type PortableFactoryReceipt} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V208_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v208.ts";
import {S15_V209_ROSTER_VERSION as NEW,portableFactoryRules,isPortableFactory} from "../lib/game/s15-rotation-v209.ts";

const spec={blockStart:103930001,blockSize:2000,salt:"r241-v209-factory-native-v1",candidateCount:2000};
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
for(const x of initials.slice(0,20))add(x,"unconditional neutral");
for(const x of initials.slice(20,24))add(x,"unconditional neutral",true);
assert.equal(schedule.filter(x=>!x.old).length,20);assert.equal(schedule.filter(x=>x.old).length,4);
const manifest={spec,initials,schedule,maxPhases:80,policy:"Neutral trinket: first 20 unconditional hashed new and next 4 old, no outcome selection. Actual typed Discover reservations/return, remembered identity and native generated copies, legal acquisition/payment provenance, no formal promotion."};
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify(manifest,null,2)+"\n",{flag:"wx"});process.exit(0);}
const manifestBuffer=readFileSync(arg("--manifest")),protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
assert.deepEqual(JSON.parse(manifestBuffer.toString()),manifest);assert.equal(sha(manifestBuffer),protocol.manifestSha256);
type Row=typeof schedule[number]&{phases:number;saves:number;parity:number;receipts:PortableFactoryReceipt[];trajectory:string};
function checkReceipt(r:PortableFactoryReceipt,old:boolean){
 assert.ok(isPortableFactory(r.cardId));const v=old?OLD:NEW,rule=portableFactoryRules(r.cardId,v);
 if(r.kind==="offer"){assert.equal(r.cost,rule.cost);if(r.chosen)assert.ok(r.affordable);return;}
 if(r.kind==="acquire"){const paid=["paid","tripPaid","orbPaid"].includes(r.source);assert.equal(r.cost,paid?rule.cost:0);assert.equal(r.goldSpentDelta,r.cost);assert.equal(r.goldBefore-r.goldAfter,r.cost);return;}
 if(r.kind==="open"){assert.equal(r.tier,rule.tier);return;}
 if(r.kind==="discover"){
   assert.equal(r.tier,rule.tier);assert.ok(r.options.length>=1&&r.options.length<=3);assert.equal(new Set(r.options.map(m=>m.definitionId)).size,r.options.length);assert.ok(r.options.some(m=>m.id===r.selectedId&&m.definitionId===r.selectedDefinitionId));assert.equal(r.remembered,r.selectedDefinitionId);
   assert.equal(r.gained,r.handBefore<10);assert.ok(r.handAfter<=10);for(const m of r.options){assert.equal(m.tier,rule.tier);assert.ok(m.tribes.length>0);assert.equal(m.poolCopies,1);assert.ok(m.poolBefore>0);assert.equal(m.poolAfterReturn,m.poolBefore-Number(r.gained&&m.id===r.selectedId));}
   if(!r.gained)assert.ok(!r.keptInHand&&!r.merged);if(r.merged)assert.ok(r.gained&&!r.keptInHand);return;
 }
 if(r.created){assert.ok(r.handBefore<10);assert.equal(r.created.definitionId,r.selectedDefinitionId);assert.equal(r.created.tier,rule.tier);assert.ok(r.created.tribes.length>0);assert.equal(r.created.poolCopies,0);assert.equal(r.poolBefore,r.poolAfter);if(r.merged)assert.ok(!r.keptInHand);}
 else{assert.ok(r.selectedDefinitionId===null||r.handBefore>=10);assert.ok(!r.keptInHand&&!r.merged);assert.equal(r.handBefore,r.handAfter);assert.equal(r.poolBefore,r.poolAfter);}
}
function summarize(rows:Row[]){
 assert.deepEqual(rows.map(({seed,tribes,stratum,old})=>({seed,tribes,stratum,old})),schedule);
 function empty(){return {games:0,phases:0,saves:0,offers:0,affordable:0,chosen:0,paid:0,tripPaid:0,orbPaid:0,free:0,souvenirCopies:0,mysteryCube:0,actualPaidGold:0,opened:0,noOptions:0,discoveries:0,options:0,actualPoolClaims:0,unchosenReturns:0,fullHandChooses:0,initialKept:0,initialMerged:0,initialOther:0,copyAttempts:0,noSelection:0,fullHandCopies:0,createdCopies:0,keptCopies:0,mergedCopies:0,otherCopies:0,goldenCreated:0,cardOffers:{} as Record<string,number>,cardBuys:{} as Record<string,number>,selectedTiers:{} as Record<string,number>,copiedTiers:{} as Record<string,number>,acquisitionProfiles:{} as Record<string,number>,acquisitionSeats:{} as Record<string,number>,copySeats:{} as Record<string,number>};}
 const result={new:empty(),old:empty(),parity:0,promotion:false};
 for(const row of rows){const b=row.old?result.old:result.new;b.games++;b.phases+=row.phases;b.saves+=row.saves;result.parity+=row.parity;assert.equal(row.phases,row.saves);assert.equal(row.phases,row.parity);const acquired=new Set<string>(),standardChosen=new Set<string>(),selections=new Map<string,string>();
  for(const r of row.receipts){checkReceipt(r,row.old);const key=r.seat+":"+r.id;
   if(r.kind==="offer"){b.offers++;b.cardOffers[r.cardId]=(b.cardOffers[r.cardId]??0)+1;if(r.affordable)b.affordable++;if(r.chosen){b.chosen++;if(r.source==="lesser-trinket-offer"||r.source==="greater-trinket-offer")standardChosen.add(key);}}
   else if(r.kind==="acquire"){if(standardChosen.has(key))assert.equal(r.source,"paid");if(r.source==="paid")b.paid++;else if(r.source==="tripPaid")b.tripPaid++;else if(r.source==="orbPaid")b.orbPaid++;else if(r.source==="free")b.free++;else if(r.source==="mysteryCube")b.mysteryCube++;else b.souvenirCopies++;acquired.add(key);b.cardBuys[r.cardId]=(b.cardBuys[r.cardId]??0)+1;b.actualPaidGold+=r.cost;b.acquisitionProfiles[r.profile]=(b.acquisitionProfiles[r.profile]??0)+1;b.acquisitionSeats[r.seat]=(b.acquisitionSeats[r.seat]??0)+1;}
   else if(r.kind==="open"){if(r.opened)b.opened++;else b.noOptions++;}
   else if(r.kind==="discover"){b.discoveries++;b.options+=r.options.length;b.actualPoolClaims+=Number(r.gained);b.unchosenReturns+=r.options.length-Number(r.gained);if(!r.gained)b.fullHandChooses++;else if(r.keptInHand)b.initialKept++;else if(r.merged)b.initialMerged++;else b.initialOther++;selections.set(key,r.selectedDefinitionId);b.selectedTiers[r.tier]=(b.selectedTiers[r.tier]??0)+1;}
   else{assert.ok(acquired.has(key));b.copyAttempts++;b.copySeats[r.seat]=(b.copySeats[r.seat]??0)+1;if(r.selectedDefinitionId===null)b.noSelection++;else{assert.equal(r.selectedDefinitionId,selections.get(key));if(!r.created)b.fullHandCopies++;else{b.createdCopies++;b.copiedTiers[r.created.tier]=(b.copiedTiers[r.created.tier]??0)+1;if(r.created.golden)b.goldenCreated++;if(r.keptInHand)b.keptCopies++;else if(r.merged)b.mergedCopies++;else b.otherCopies++;}}}
  }
  for(const key of selections.keys())assert.ok(acquired.has(key));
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
 assert.deepEqual(s,expected);let phases=0,saves=0,parity=0;const receipts:PortableFactoryReceipt[]=[],a=createHash("sha256").update(hash(s));
 while(s.phase!=="gameOver"&&phases<80){
  const next=advanceHeadlessGameWithPortableFactoryDiagnostics(s,r=>{checkReceipt(r,c.old);receipts.push(r);});
  if(c.old){baseline=parent.advanceHeadlessGame(baseline);assert.equal(hash(next),hash(baseline));}else assert.equal(hash(next),hash(advanceHeadlessGame(s)));
  parity++;s=next;phases++;assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(s))));saves++;a.update(hash(s));
 }
 assert.equal(s.phase,"gameOver");const row={...c,phases,saves,parity,receipts,trajectory:a.digest("hex")};rows.push(row);appendFileSync(journal,JSON.stringify(row)+"\n");console.error(c.seed,c.stratum,c.old,phases,receipts.length);
}
const summary=summarize(rows);writeFileSync(arg("--report"),JSON.stringify({spec,manifestSha256:sha(manifestBuffer),rawSha256:sha(readFileSync(journal)),summary},null,2)+"\n");console.log(JSON.stringify(summary,null,2));
