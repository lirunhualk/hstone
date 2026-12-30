import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {createHeadlessLobbyGame,advanceHeadlessGame,advanceHeadlessGameWithBootyBayBrewDiagnostics,type GameState,type BootyBayBrewReceipt} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V207_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v207.ts";
import {S15_V208_ROSTER_VERSION as NEW,bootyBayBrewRules,isBootyBayBrew} from "../lib/game/s15-rotation-v208.ts";

const spec={blockStart:103920001,blockSize:2000,salt:"r240-v208-brew-native-v1",candidateCount:2000};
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
const manifest={spec,initials,schedule,maxPhases:80,policy:"Initial visible Pirate stratum only; 4 unconditional+16 Pirate new and 4 Pirate legacy, no outcome selection. Each actual Gold-spending transaction, exact distinct friendly Pirate targets, legal trinket payment provenance, no formal promotion."};
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify(manifest,null,2)+"\n",{flag:"wx"});process.exit(0);}
const manifestBuffer=readFileSync(arg("--manifest")),protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
assert.deepEqual(JSON.parse(manifestBuffer.toString()),manifest);assert.equal(sha(manifestBuffer),protocol.manifestSha256);
type Row=typeof schedule[number]&{phases:number;saves:number;parity:number;receipts:BootyBayBrewReceipt[];trajectory:string};
function checkReceipt(r:BootyBayBrewReceipt,old:boolean){
 assert.ok(isBootyBayBrew(r.cardId));const v=old?OLD:NEW,rule=bootyBayBrewRules(r.cardId,v);
 if(r.kind==="offer"){assert.equal(r.cost,rule.cost);if(r.chosen)assert.ok(r.affordable);return;}
 if(r.kind==="acquire"){const paid=["paid","tripPaid","orbPaid"].includes(r.source);assert.equal(r.cost,paid?rule.cost:0);assert.equal(r.goldSpentDelta,r.cost);assert.equal(r.goldBefore-r.goldAfter,r.cost);return;}
 assert.ok(r.payment>0&&r.goldSpentThisTurn>=r.payment&&r.goldAfterPayment>=0);assert.equal(r.attack,rule.attack);assert.equal(r.health,rule.health);
 const eligible=r.boardBefore.filter(m=>m.tribes.includes("pirate")||m.tribes.includes("all")).map(m=>m.id);assert.deepEqual(r.eligible,eligible);assert.equal(r.targets.length,Math.min(eligible.length,rule.targets));assert.equal(new Set(r.targets.map(t=>t.id)).size,r.targets.length);
 for(const t of r.targets){assert.ok(eligible.includes(t.id));assert.equal(t.attackAfter-t.attackBefore,r.attack);assert.ok(t.extraAttackHealth>=0);assert.ok(t.healthAfter-t.healthBefore>=r.health+t.extraAttackHealth);}
}
function summarize(rows:Row[]){
 assert.deepEqual(rows.map(({seed,tribes,stratum,old})=>({seed,tribes,stratum,old})),schedule);
 function empty(){return {games:0,phases:0,saves:0,offers:0,affordable:0,chosen:0,paid:0,tripPaid:0,orbPaid:0,free:0,souvenirCopies:0,mysteryCube:0,actualPaidGold:0,spendReceipts:0,distinctTransactions:0,distinctGoldSpent:0,zeroTarget:0,oneTarget:0,twoTargets:0,goldenTargets:0,dualTargets:0,allTargets:0,attackDirect:0,healthDirect:0,extraAttackHealth:0,otherReactiveHealth:0,untargetedObserved:0,untargetedChanged:0,cardOffers:{} as Record<string,number>,cardBuys:{} as Record<string,number>,cardSpends:{} as Record<string,number>,categoryTransactions:{} as Record<string,number>,categoryGold:{} as Record<string,number>,acquisitionProfiles:{} as Record<string,number>,acquisitionSeats:{} as Record<string,number>,spendSeats:{} as Record<string,number>};}
 const result={new:empty(),old:empty(),parity:0,promotion:false};
 for(const row of rows){const b=row.old?result.old:result.new;b.games++;b.phases+=row.phases;b.saves+=row.saves;result.parity+=row.parity;assert.equal(row.phases,row.saves);assert.equal(row.phases,row.parity);const acquired=new Set<string>(),standardChosen=new Set<string>(),payments=new Map<string,Set<string>>();
  for(const r of row.receipts){checkReceipt(r,row.old);const key=r.seat+":"+r.id;
   if(r.kind==="offer"){b.offers++;b.cardOffers[r.cardId]=(b.cardOffers[r.cardId]??0)+1;if(r.affordable)b.affordable++;if(r.chosen){b.chosen++;if(r.source==="lesser-trinket-offer"||r.source==="greater-trinket-offer")standardChosen.add(key);}}
   else if(r.kind==="acquire"){if(standardChosen.has(key))assert.equal(r.source,"paid");if(r.source==="paid")b.paid++;else if(r.source==="tripPaid")b.tripPaid++;else if(r.source==="orbPaid")b.orbPaid++;else if(r.source==="free")b.free++;else if(r.source==="mysteryCube")b.mysteryCube++;else b.souvenirCopies++;acquired.add(key);b.cardBuys[r.cardId]=(b.cardBuys[r.cardId]??0)+1;b.actualPaidGold+=r.cost;b.acquisitionProfiles[r.profile]=(b.acquisitionProfiles[r.profile]??0)+1;b.acquisitionSeats[r.seat]=(b.acquisitionSeats[r.seat]??0)+1;}
   else{assert.ok(acquired.has(key));b.spendReceipts++;b.cardSpends[r.cardId]=(b.cardSpends[r.cardId]??0)+1;b.spendSeats[r.seat]=(b.spendSeats[r.seat]??0)+1;const payKey=r.seat+":"+r.round+":"+r.goldSpentThisTurn;const hits=payments.get(payKey)??new Set<string>();assert.ok(!hits.has(r.id));if(!hits.size){b.distinctTransactions++;b.distinctGoldSpent+=r.payment;b.categoryTransactions[r.category]=(b.categoryTransactions[r.category]??0)+1;b.categoryGold[r.category]=(b.categoryGold[r.category]??0)+r.payment;}hits.add(r.id);payments.set(payKey,hits);
    if(!r.targets.length)b.zeroTarget++;else if(r.targets.length===1)b.oneTarget++;else b.twoTargets++;
    for(const t of r.targets){const body=r.boardBefore.find(x=>x.id===t.id);assert.ok(body);if(body.golden)b.goldenTargets++;if(body.tribes.includes("all"))b.allTargets++;else if(body.tribes.length>1)b.dualTargets++;b.attackDirect+=r.attack;b.healthDirect+=r.health;b.extraAttackHealth+=t.extraAttackHealth;b.otherReactiveHealth+=t.healthAfter-t.healthBefore-r.health-t.extraAttackHealth;}
    for(const x of r.boardBefore.filter(m=>!r.targets.some(t=>t.id===m.id))){b.untargetedObserved++;const after=r.boardAfter.find(v=>v.id===x.id);if(!after||after.attack!==x.attack||after.health!==x.health)b.untargetedChanged++;}
   }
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
 assert.deepEqual(s,expected);let phases=0,saves=0,parity=0;const receipts:BootyBayBrewReceipt[]=[],a=createHash("sha256").update(hash(s));
 while(s.phase!=="gameOver"&&phases<80){
  const next=advanceHeadlessGameWithBootyBayBrewDiagnostics(s,r=>{checkReceipt(r,c.old);receipts.push(r);});
  if(c.old){baseline=parent.advanceHeadlessGame(baseline);assert.equal(hash(next),hash(baseline));}else assert.equal(hash(next),hash(advanceHeadlessGame(s)));
  parity++;s=next;phases++;assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(s))));saves++;a.update(hash(s));
 }
 assert.equal(s.phase,"gameOver");const row={...c,phases,saves,parity,receipts,trajectory:a.digest("hex")};rows.push(row);appendFileSync(journal,JSON.stringify(row)+"\n");console.error(c.seed,c.stratum,c.old,phases,receipts.length);
}
const summary=summarize(rows);writeFileSync(arg("--report"),JSON.stringify({spec,manifestSha256:sha(manifestBuffer),rawSha256:sha(readFileSync(journal)),summary},null,2)+"\n");console.log(JSON.stringify(summary,null,2));
