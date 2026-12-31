import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {createHeadlessLobbyGame,advanceHeadlessGame,advanceHeadlessGameWithRefreshEconomyDiagnostics,type GameState,type RefreshEconomyReceipt} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V213_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v213.ts";
import {S15_V214_ROSTER_VERSION as NEW,refreshEconomyPrice,isRefreshEconomyTrinket,cursedCrystalValue} from "../lib/game/s15-rotation-v214.ts";

const spec={blockStart:103980001,blockSize:2000,salt:"r246-v214-refresh-economy-native-v1",candidateCount:2000};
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
const eligible=initials.filter(x=>x.tribes.includes("demon"));assert.ok(eligible.length>=24);
for(const x of eligible.slice(0,20))add(x,"initial Demon");
for(const x of eligible.slice(20,24))add(x,"initial Demon",true);
assert.equal(schedule.filter(x=>!x.old).length,20);assert.equal(schedule.filter(x=>x.old).length,4);
const manifest={spec,initials,schedule,maxPhases:80,policy:"First 20 fresh hashed eligible new and next 4 old, initial visible Demon lobby only, never outcome selection. Actual offers, fees, native temporary and permanent refresh growth, true pool claims, parent/version parity; not a policy promotion."};
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify(manifest,null,2)+"\n",{flag:"wx"});process.exit(0);}
const manifestBuffer=readFileSync(arg("--manifest")),protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
assert.deepEqual(JSON.parse(manifestBuffer.toString()),manifest);assert.equal(sha(manifestBuffer),protocol.manifestSha256);
type Row=typeof schedule[number]&{phases:number;saves:number;parity:number;receipts:RefreshEconomyReceipt[];trajectory:string};
function checkReceipt(r:RefreshEconomyReceipt,old:boolean){
 const v=old?OLD:NEW;
 if(r.kind==="offer"){assert.ok(isRefreshEconomyTrinket(r.cardId));assert.equal(r.cost,refreshEconomyPrice(r.cardId,v));if(r.chosen)assert.ok(r.affordable);return;}
 if(r.kind==="acquire"){assert.ok(isRefreshEconomyTrinket(r.cardId));const paid=["paid","tripPaid","orbPaid"].includes(r.source);assert.equal(r.cost,paid?refreshEconomyPrice(r.cardId,v):0);assert.equal(r.goldSpentDelta,r.cost);assert.equal(r.goldBefore-r.goldAfter,r.cost);return;}
 if(r.kind==="manual"){assert.ok(["gold","health"].includes(r.currency)&&r.cost>=0&&r.owners.length>0);assert.equal(r.goldSpentDelta,r.currency==="gold"?r.cost:0);return;}
 if(r.kind==="crystal"){const amount=cursedCrystalValue(v);assert.equal(r.afterAttack-r.beforeAttack,amount);assert.equal(r.afterHealth-r.beforeHealth,amount);assert.equal(new Set(r.targets.map(x=>x.id)).size,r.targets.length);for(const t of r.targets){assert.equal(t.tempAttackAfter-t.tempAttackBefore,amount);assert.equal(t.tempHealthAfter-t.tempHealthBefore,amount);}return;}
 if(r.kind==="wheel"){assert.ok(r.counterBefore>=0&&r.counterBefore<4);assert.equal(r.counterAfter,(r.counterBefore+1)%4);assert.equal(r.triggered,r.counterBefore===3);assert.equal(r.attackAfter-r.attackBefore,Number(r.triggered));assert.equal(r.healthAfter-r.healthBefore,Number(r.triggered));return;}
 assert.equal(r.targetTier,Math.min(r.maximumTier,r.ownerTier+1));assert.equal(r.shopAfter-r.shopBefore,Number(r.minion!==null));if(r.minion){assert.equal(r.minion.tier,r.targetTier);assert.equal(r.minion.poolCopies,1);assert.ok(r.minion.poolBefore>0);assert.equal(r.minion.poolBefore-r.minion.poolAfter,1);}
}
function summarize(rows:Row[]){
 assert.deepEqual(rows.map(({seed,tribes,stratum,old})=>({seed,tribes,stratum,old})),schedule);
 function empty(){return {games:0,phases:0,saves:0,offers:0,affordable:0,chosen:0,paid:0,free:0,actualPaid:0,manual:0,manualGold:0,manualHealth:0,manualFree:0,crystalPulses:0,crystalTargets:0,crystalTotalAttack:0,crystalTotalHealth:0,crystalNewRound:0,wheelRefreshes:0,wheelGrowth:0,wheelCarries:0,steinDraws:0,steinEmpty:0,steinCapped:0,byCard:{} as Record<string,number>,acquisitionProfiles:{} as Record<string,number>,acquisitionSources:{} as Record<string,number>,effectProfiles:{} as Record<string,number>};}
 const result={new:empty(),old:empty(),parity:0,promotion:false};
 for(const row of rows){const b=row.old?result.old:result.new;b.games++;b.phases+=row.phases;b.saves+=row.saves;result.parity+=row.parity;assert.equal(row.phases,row.saves);assert.equal(row.phases,row.parity);
 const last=new Map<string,{round:number;counter:number}>(),tempRound=new Map<string,number>();
 for(const r of row.receipts){checkReceipt(r,row.old);
 if(r.kind==="offer"){b.offers++;b.affordable+=Number(r.affordable);b.chosen+=Number(r.chosen);}
 else if(r.kind==="acquire"){if(["paid","tripPaid","orbPaid"].includes(r.source))b.paid++;else b.free++;b.actualPaid+=r.cost;b.byCard[r.cardId]=(b.byCard[r.cardId]??0)+1;b.acquisitionProfiles[r.profile]=(b.acquisitionProfiles[r.profile]??0)+1;b.acquisitionSources[r.source]=(b.acquisitionSources[r.source]??0)+1;last.delete(r.seat+":"+r.id);}
 else if(r.kind==="manual"){b.manual++;if(r.cost===0)b.manualFree++;else if(r.currency==="gold")b.manualGold+=r.cost;else b.manualHealth+=r.cost;}
 else if(r.kind==="crystal"){b.crystalPulses++;b.crystalTargets+=r.targets.length;b.crystalTotalAttack+=r.targets.reduce((s,t)=>s+t.tempAttackAfter-t.tempAttackBefore,0);b.crystalTotalHealth+=r.targets.reduce((s,t)=>s+t.tempHealthAfter-t.tempHealthBefore,0);const prev=tempRound.get(r.seat);if(prev!==r.round){b.crystalNewRound++;tempRound.set(r.seat,r.round);}b.effectProfiles[r.profile]=(b.effectProfiles[r.profile]??0)+1;}
 else if(r.kind==="wheel"){b.wheelRefreshes++;b.wheelGrowth+=Number(r.triggered);const k=r.seat+":"+r.id,prev=last.get(k);if(prev){assert.equal(r.counterBefore,prev.counter);if(r.round!==prev.round&&r.counterBefore>0)b.wheelCarries++;}last.set(k,{round:r.round,counter:r.counterAfter});b.effectProfiles[r.profile]=(b.effectProfiles[r.profile]??0)+1;}
 else{b.steinDraws+=Number(r.minion!==null);b.steinEmpty+=Number(r.minion===null);b.steinCapped+=Number(r.targetTier===r.ownerTier);b.effectProfiles[r.profile]=(b.effectProfiles[r.profile]??0)+1;}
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
 assert.deepEqual(s,expected);let phases=0,saves=0,parity=0;const receipts:RefreshEconomyReceipt[]=[],a=createHash("sha256").update(hash(s));
 while(s.phase!=="gameOver"&&phases<80){
  const next=advanceHeadlessGameWithRefreshEconomyDiagnostics(s,r=>{checkReceipt(r,c.old);receipts.push(r);});
  if(c.old){baseline=parent.advanceHeadlessGame(baseline);assert.equal(hash(next),hash(baseline));}else assert.equal(hash(next),hash(advanceHeadlessGame(s)));
  parity++;s=next;phases++;assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(s))));saves++;a.update(hash(s));
 }
 assert.equal(s.phase,"gameOver");const row={...c,phases,saves,parity,receipts,trajectory:a.digest("hex")};rows.push(row);appendFileSync(journal,JSON.stringify(row)+"\n");console.error(c.seed,c.stratum,c.old,phases,receipts.length);
}
const summary=summarize(rows);writeFileSync(arg("--report"),JSON.stringify({spec,manifestSha256:sha(manifestBuffer),rawSha256:sha(readFileSync(journal)),summary},null,2)+"\n");console.log(JSON.stringify(summary,null,2));
