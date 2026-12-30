import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {createHeadlessLobbyGame,advanceHeadlessGame,advanceHeadlessGameWithSpellThresholdDiagnostics,type GameState,type SpellThresholdReceipt} from "../lib/game/engine.ts";
import {getMinionDefinition,minionDefinitionsForSeason} from "../lib/game/content.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V210_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v210.ts";
import {S15_V211_ROSTER_VERSION as NEW,spellThresholdTrinketRules,isSpellThresholdTrinket} from "../lib/game/s15-rotation-v211.ts";

const spec={blockStart:103950001,blockSize:2000,salt:"r243-v211-spell-threshold-native-v1",candidateCount:2000};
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
const eligible=initials.filter(x=>x.tribes.includes("naga"));assert.ok(eligible.length>=24);
for(const x of eligible.slice(0,20))add(x,"initial Naga");
for(const x of eligible.slice(20,24))add(x,"initial Naga",true);
assert.equal(schedule.filter(x=>!x.old).length,20);assert.equal(schedule.filter(x=>x.old).length,4);
const manifest={spec,initials,schedule,maxPhases:80,policy:"Initial visible Naga lobby only: first 20 eligible fresh hashed new and next 4 old. Actual acquisition, native recruit and combat spells, capped Bubble unlock, shared-pool Archaic reward, no outcome selection or formal promotion."};
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify(manifest,null,2)+"\n",{flag:"wx"});process.exit(0);}
const manifestBuffer=readFileSync(arg("--manifest")),protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
assert.deepEqual(JSON.parse(manifestBuffer.toString()),manifest);assert.equal(sha(manifestBuffer),protocol.manifestSha256);
type Row=typeof schedule[number]&{phases:number;saves:number;parity:number;receipts:SpellThresholdReceipt[];trajectory:string};
function checkReceipt(r:SpellThresholdReceipt,old:boolean){
 assert.ok(isSpellThresholdTrinket(r.cardId));const rule=spellThresholdTrinketRules(r.cardId,old?OLD:NEW);
 if(r.kind==="offer"){assert.equal(r.cost,rule.cost);if(r.chosen)assert.ok(r.affordable);return;}
 if(r.kind==="acquire"){const paid=["paid","tripPaid","orbPaid"].includes(r.source);assert.equal(r.cost,paid?rule.cost:0);assert.equal(r.goldSpentDelta,r.cost);assert.equal(r.goldBefore-r.goldAfter,r.cost);return;}
 if(r.kind==="ghost"){assert.ok(r.spellDefinitionId);return;}
 if(r.kind==="cast"){
  assert.equal(r.threshold,rule.threshold);assert.ok(Number.isInteger(r.before)&&r.before>=0&&r.before<=r.threshold&&(rule.once||r.before<r.threshold));assert.equal(r.after,rule.once?Math.min(r.threshold,r.before+1):(r.before+1)%r.threshold);assert.equal(r.triggered,r.before===r.threshold-1);
  const delta=rule.once&&r.triggered?4:0;assert.equal(r.attackAfter-r.attackBefore,delta);assert.equal(r.healthAfter-r.healthBefore,delta);
  if(r.phase==="combat"){assert.ok(r.spellDefinitionId);assert.equal(r.fromHand,false);assert.equal(r.castByPlayer,null);}else{assert.equal(typeof r.castByPlayer,"boolean");if(r.spellDefinitionId===null)assert.equal(r.fromHand,null);else assert.equal(typeof r.fromHand,"boolean");}return;
 }
 assert.equal(rule.once,false);
 if(r.result==="added"){
  assert.ok(r.minion&&r.handBefore<10&&r.handAfter<=10);assert.ok(r.minion.tribes.includes("naga")||r.minion.tribes.includes("all"));assert.ok(r.minion.tier<=r.ownerTier);assert.equal(r.minion.poolCopies,1);assert.equal(r.minion.golden,false);assert.ok(r.minion.poolBefore>0);assert.equal(r.minion.poolBefore-r.minion.poolAfter,1);
  const d=getMinionDefinition(r.minion.definitionId);assert.ok(d.collectible!==false);assert.ok(minionDefinitionsForSeason(F,old?OLD:NEW).some(x=>x.id===d.id));assert.ok(r.minion.tribes.includes("all")||[...(d.tribes??(d.tribe==="neutral"?[]:[d.tribe])),...(d.associatedTribes??[])].some(t=>r.activeTribes.includes(t)));
 }else{
  assert.equal(r.handBefore,r.handAfter);
  if(r.result==="handFull"){assert.equal(r.handBefore,10);if(r.minion){assert.equal(r.phase,"recruit");assert.ok(r.minion.tribes.includes("naga")||r.minion.tribes.includes("all"));assert.equal(r.minion.poolCopies,1);assert.ok(r.minion.tier<=r.ownerTier);assert.equal(r.minion.poolBefore,r.minion.poolAfter);}}
  else assert.equal(r.minion,null);
 }
}
function summarize(rows:Row[]){
 assert.deepEqual(rows.map(({seed,tribes,stratum,old})=>({seed,tribes,stratum,old})),schedule);
 function empty(){return {games:0,phases:0,saves:0,offers:0,affordable:0,chosen:0,paid:0,otherAcquires:0,actualPaidGold:0,actualCasts:0,recruitCasts:0,combatCasts:0,recruitTavernHand:0,recruitTavernNonHand:0,recruitGeneric:0,ghostSkipped:0,priorRoundCarries:0,crownUnlocks:0,saturatedCrownCasts:0,scrollTriggers:0,actualRewards:0,recruitRewards:0,combatRewards:0,handFull:0,returnedDraws:0,noCandidate:0,byCard:{} as Record<string,number>,castByCard:{} as Record<string,number>,acquisitionProfiles:{} as Record<string,number>,acquisitionSeats:{} as Record<string,number>,rewardSeats:{} as Record<string,number>};}
 const result={new:empty(),old:empty(),parity:0,promotion:false};
 for(const row of rows){
  const b=row.old?result.old:result.new;b.games++;b.phases+=row.phases;b.saves+=row.saves;result.parity+=row.parity;assert.equal(row.phases,row.saves);assert.equal(row.phases,row.parity);
  const prior=new Map<string,{round:number;after:number}>(),pending=new Map<string,number>(),selected=new Set<string>();
  for(const r of row.receipts){checkReceipt(r,row.old);const k=r.seat+":"+r.id;
   if(r.kind==="offer"){b.offers++;b.affordable+=Number(r.affordable);b.chosen+=Number(r.chosen);if(r.chosen&&(r.source==="lesser-trinket-offer"||r.source==="greater-trinket-offer"))selected.add(k);}
   else if(r.kind==="acquire"){if(selected.has(k))assert.equal(r.source,"paid");if(["paid","tripPaid","orbPaid"].includes(r.source))b.paid++;else b.otherAcquires++;b.actualPaidGold+=r.cost;b.byCard[r.cardId]=(b.byCard[r.cardId]??0)+1;b.acquisitionProfiles[r.profile]=(b.acquisitionProfiles[r.profile]??0)+1;b.acquisitionSeats[r.seat]=(b.acquisitionSeats[r.seat]??0)+1;prior.delete(k);}
   else if(r.kind==="ghost"){b.ghostSkipped++;}
   else if(r.kind==="cast"){b.actualCasts++;b.castByCard[r.cardId]=(b.castByCard[r.cardId]??0)+1;const rule=spellThresholdTrinketRules(r.cardId,row.old?OLD:NEW);if(r.phase==="combat")b.combatCasts++;else{b.recruitCasts++;if(r.spellDefinitionId===null)b.recruitGeneric++;else if(r.fromHand)b.recruitTavernHand++;else b.recruitTavernNonHand++;}
     const prev=prior.get(k);if(prev){assert.equal(r.before,prev.after);if(prev.round!==r.round&&r.before>0&&r.before<r.threshold)b.priorRoundCarries++;}prior.set(k,{round:r.round,after:r.after});
     if(rule.once){b.crownUnlocks+=Number(r.triggered);b.saturatedCrownCasts+=Number(r.before===r.threshold);}else if(r.triggered){b.scrollTriggers++;pending.set(k,(pending.get(k)??0)+1);}
   }else{assert.ok((pending.get(k)??0)>0);pending.set(k,pending.get(k)!-1);if(r.result==="added"){b.actualRewards++;b.rewardSeats[r.seat]=(b.rewardSeats[r.seat]??0)+1;if(r.phase==="combat")b.combatRewards++;else b.recruitRewards++;}else if(r.result==="handFull"){b.handFull++;b.returnedDraws+=Number(r.minion!==null);}else b.noCandidate++;}
  }
  assert.ok([...pending.values()].every(v=>v===0));assert.equal(b.scrollTriggers,b.actualRewards+b.handFull+b.noCandidate);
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
 assert.deepEqual(s,expected);let phases=0,saves=0,parity=0,previousReceiptCount=0;const receipts:SpellThresholdReceipt[]=[],a=createHash("sha256").update(hash(s));
 while(s.phase!=="gameOver"&&phases<80){
  const next=advanceHeadlessGameWithSpellThresholdDiagnostics(s,r=>{checkReceipt(r,c.old);receipts.push(r);});
  if(c.old){baseline=parent.advanceHeadlessGame(baseline);assert.equal(hash(next),hash(baseline));}else assert.equal(hash(next),hash(advanceHeadlessGame(s)));
  const last=new Map<string,Extract<SpellThresholdReceipt,{kind:"cast"}>>();
  for(const r of receipts.slice(previousReceiptCount))if(r.kind==="cast")last.set(r.seat+":"+r.id,r);
  for(const r of last.values()){const p=next.players.find(x=>x.id===r.seat);assert.ok(p);if(p.trinketIds.includes(r.id))assert.equal(p.trinketCounters[r.id],r.after);}
  previousReceiptCount=receipts.length;
  parity++;s=next;phases++;assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(s))));saves++;a.update(hash(s));
 }
 assert.equal(s.phase,"gameOver");const row={...c,phases,saves,parity,receipts,trajectory:a.digest("hex")};rows.push(row);appendFileSync(journal,JSON.stringify(row)+"\n");console.error(c.seed,c.stratum,c.old,phases,receipts.length);
}
const summary=summarize(rows);writeFileSync(arg("--report"),JSON.stringify({spec,manifestSha256:sha(manifestBuffer),rawSha256:sha(readFileSync(journal)),summary},null,2)+"\n");console.log(JSON.stringify(summary,null,2));
