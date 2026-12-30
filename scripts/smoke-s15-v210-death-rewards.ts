import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {createHeadlessLobbyGame,advanceHeadlessGame,advanceHeadlessGameWithDeathRewardDiagnostics,type GameState,type DeathRewardReceipt} from "../lib/game/engine.ts";
import {getMinionDefinition,minionDefinitionsForSeason} from "../lib/game/content.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V209_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v209.ts";
import {S15_V210_ROSTER_VERSION as NEW,deathRewardTrinketRules,isDeathRewardTrinket} from "../lib/game/s15-rotation-v210.ts";

const spec={blockStart:103940001,blockSize:2000,salt:"r242-v210-death-reward-native-v1",candidateCount:2000};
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
const both=(x:typeof initials[number])=>x.tribes.includes("beast")&&x.tribes.includes("mech");
const beast=(x:typeof initials[number])=>x.tribes.includes("beast")&&!x.tribes.includes("mech");
const mech=(x:typeof initials[number])=>x.tribes.includes("mech")&&!x.tribes.includes("beast");
for(const [name,filter,n,legacy] of [["both",both,8,2],["beast-only",beast,6,1],["mech-only",mech,6,1]] as const){
 const options=initials.filter(filter);assert.ok(options.length>=n+legacy);for(const x of options.slice(0,n))add(x,name);for(const x of options.slice(n,n+legacy))add(x,name,true);
}
assert.equal(schedule.filter(x=>!x.old).length,20);assert.equal(schedule.filter(x=>x.old).length,4);
const manifest={spec,initials,schedule,maxPhases:80,policy:"Initial visible tribe-only strata; first 8 new and 2 old both, 6 new/1 old Beast-only, 6 new/1 old Mech-only. Native actual death counter windows, purchases, generated rewards, no outcome selection, no formal promotion."};
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify(manifest,null,2)+"\n",{flag:"wx"});process.exit(0);}
const manifestBuffer=readFileSync(arg("--manifest")),protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
assert.deepEqual(JSON.parse(manifestBuffer.toString()),manifest);assert.equal(sha(manifestBuffer),protocol.manifestSha256);
type Row=typeof schedule[number]&{phases:number;saves:number;parity:number;receipts:DeathRewardReceipt[];trajectory:string};
function checkReceipt(r:DeathRewardReceipt,old:boolean){
 assert.ok(isDeathRewardTrinket(r.cardId));const rule=deathRewardTrinketRules(r.cardId,old?OLD:NEW);
 if(r.kind==="offer"){assert.equal(r.cost,rule.cost);if(r.chosen)assert.ok(r.affordable);return;}
 if(r.kind==="acquire"){const paid=["paid","tripPaid","orbPaid"].includes(r.source);assert.equal(r.cost,paid?rule.cost:0);assert.equal(r.goldSpentDelta,r.cost);assert.equal(r.goldBefore-r.goldAfter,r.cost);return;}
 if(r.kind==="death"){
  assert.equal(r.threshold,rule.threshold);assert.ok(Number.isInteger(r.before)&&r.before>=0&&r.before<r.threshold);assert.equal(r.after,(r.before+1)%r.threshold);assert.equal(r.triggered,r.before+1===r.threshold);assert.ok(r.deathInstanceId);assert.equal(r.persistent,!old&&!r.ghost);return;
 }
 if(r.result==="added"){
  assert.ok(r.minion&&r.ownerTier!==null&&!r.ghost);assert.ok(r.handBefore<10&&r.handAfter<=10);assert.ok(r.minion.tribes.includes(rule.tribe)||r.minion.tribes.includes("all"));const d=getMinionDefinition(r.minion.definitionId);assert.ok(d.collectible!==false);assert.ok(minionDefinitionsForSeason(F,old?OLD:NEW).some(x=>x.id===d.id));assert.ok(r.minion.tribes.includes("all")||[...(d.tribes??(d.tribe==="neutral"?[]:[d.tribe])),...(d.associatedTribes??[])].some(t=>r.activeTribes.includes(t)));assert.equal(r.minion.poolCopies,0);assert.equal(r.minion.golden,false);assert.equal(r.minion.poolBefore,r.minion.poolAfter);if(rule.tribe==="mech")assert.ok(r.minion.tier<=r.ownerTier);
 }else{assert.equal(r.minion,null);assert.equal(r.handBefore,r.handAfter);if(r.result==="handFull")assert.equal(r.handBefore,10);if(r.result==="noOwner")assert.ok(r.ghost&&r.ownerTier===null);if(r.result==="noCandidate")assert.ok(r.handBefore<10&&!r.ghost);}
}
function summarize(rows:Row[]){
 assert.deepEqual(rows.map(({seed,tribes,stratum,old})=>({seed,tribes,stratum,old})),schedule);
 function empty(){return {games:0,phases:0,saves:0,offers:0,affordable:0,chosen:0,paid:0,otherAcquires:0,actualPaidGold:0,deaths:0,ghostDeaths:0,persistentDeaths:0,priorRoundCarries:0,triggers:0,ghostTriggers:0,actualRewards:0,handFull:0,noCandidate:0,noOwner:0,byCard:{} as Record<string,number>,rewardByCard:{} as Record<string,number>,acquisitionProfiles:{} as Record<string,number>,acquisitionSeats:{} as Record<string,number>,rewardSeats:{} as Record<string,number>};}
 const result={new:empty(),old:empty(),parity:0,promotion:false};
 for(const row of rows){
  const b=row.old?result.old:result.new;b.games++;b.phases+=row.phases;b.saves+=row.saves;result.parity+=row.parity;assert.equal(row.phases,row.saves);assert.equal(row.phases,row.parity);
  const prior=new Map<string,{round:number;after:number}>(),pending=new Map<string,number>(),selected=new Set<string>();
  for(const r of row.receipts){checkReceipt(r,row.old);const k=r.seat+":"+r.id;
   if(r.kind==="offer"){b.offers++;b.affordable+=Number(r.affordable);b.chosen+=Number(r.chosen);if(r.chosen&&(r.source==="lesser-trinket-offer"||r.source==="greater-trinket-offer"))selected.add(k);}
   else if(r.kind==="acquire"){if(selected.has(k))assert.equal(r.source,"paid");if(["paid","tripPaid","orbPaid"].includes(r.source))b.paid++;else b.otherAcquires++;b.actualPaidGold+=r.cost;b.byCard[r.cardId]=(b.byCard[r.cardId]??0)+1;b.acquisitionProfiles[r.profile]=(b.acquisitionProfiles[r.profile]??0)+1;b.acquisitionSeats[r.seat]=(b.acquisitionSeats[r.seat]??0)+1;prior.delete(k);}
   else if(r.kind==="death"){b.deaths++;b.ghostDeaths+=Number(r.ghost);b.persistentDeaths+=Number(r.persistent);const prev=prior.get(k+(r.ghost?":ghost":""));if(prev&&r.persistent){assert.equal(r.before,prev.after);if(prev.round!==r.round&&r.before>0)b.priorRoundCarries++;}if(r.persistent)prior.set(k,{round:r.round,after:r.after});b.triggers+=Number(r.triggered);b.ghostTriggers+=Number(r.triggered&&r.ghost);if(r.triggered)pending.set(k,(pending.get(k)??0)+1);}
   else{assert.ok((pending.get(k)??0)>0);pending.set(k,pending.get(k)!-1);if(r.result==="added"){b.actualRewards++;b.rewardByCard[r.cardId]=(b.rewardByCard[r.cardId]??0)+1;b.rewardSeats[r.seat]=(b.rewardSeats[r.seat]??0)+1;}else if(r.result==="handFull")b.handFull++;else if(r.result==="noCandidate")b.noCandidate++;else b.noOwner++;}
  }
  assert.ok([...pending.values()].every(v=>v===0));assert.equal(b.triggers,b.actualRewards+b.handFull+b.noCandidate+b.noOwner);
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
 assert.deepEqual(s,expected);let phases=0,saves=0,parity=0,previousReceiptCount=0;const receipts:DeathRewardReceipt[]=[],a=createHash("sha256").update(hash(s));
 while(s.phase!=="gameOver"&&phases<80){
  const next=advanceHeadlessGameWithDeathRewardDiagnostics(s,r=>{checkReceipt(r,c.old);receipts.push(r);});
  if(c.old){baseline=parent.advanceHeadlessGame(baseline);assert.equal(hash(next),hash(baseline));}else assert.equal(hash(next),hash(advanceHeadlessGame(s)));
  const last=new Map<string,Extract<DeathRewardReceipt,{kind:"death"}>>();
  for(const r of receipts.slice(previousReceiptCount))if(r.kind==="death"&&r.persistent)last.set(r.seat+":"+r.id,r);
  for(const r of last.values()){const p=next.players.find(x=>x.id===r.seat);assert.ok(p);assert.equal(p.trinketCounters[r.id],r.after);}
  previousReceiptCount=receipts.length;
  parity++;s=next;phases++;assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(s))));saves++;a.update(hash(s));
 }
 assert.equal(s.phase,"gameOver");const row={...c,phases,saves,parity,receipts,trajectory:a.digest("hex")};rows.push(row);appendFileSync(journal,JSON.stringify(row)+"\n");console.error(c.seed,c.stratum,c.old,phases,receipts.length);
}
const summary=summarize(rows);writeFileSync(arg("--report"),JSON.stringify({spec,manifestSha256:sha(manifestBuffer),rawSha256:sha(readFileSync(journal)),summary},null,2)+"\n");console.log(JSON.stringify(summary,null,2));
