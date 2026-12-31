import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {createHeadlessLobbyGame,advanceHeadlessGame,advanceHeadlessGameWithRecruitEconomyDiagnostics,type GameState,type RecruitEconomyReceipt} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V216_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v216.ts";
import {S15_V217_ROSTER_VERSION as NEW,recruitEconomyPrice,isRecruitEconomyTrinket,bobBleheadGold,S15_MUSIC_BOX_ID,S15_REFLECTIVE_PENDANT_ID} from "../lib/game/s15-rotation-v217.ts";

const spec={blockStart:104010001,blockSize:2000,salt:"r249-v217-recruit-economy-native-v1",candidateCount:2000};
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
for(const x of eligible.slice(0,20))add(x,"unconditional initial lobby");
for(const x of eligible.slice(20,24))add(x,"unconditional initial lobby",true);
assert.equal(schedule.filter(x=>!x.old).length,20);assert.equal(schedule.filter(x=>x.old).length,4);
const manifest={spec,initials,schedule,maxPhases:80,policy:"First 20 fresh hashed eligible new and next 4 old, unconditional initial lobby, never outcome selection. Actual offers, fees, native Bob gold and tier-filtered pooled draws, shared Battlecry draws and plain generated copies, parent/version parity; not a policy promotion."};
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify(manifest,null,2)+"\n",{flag:"wx"});process.exit(0);}
const manifestBuffer=readFileSync(arg("--manifest")),protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
assert.deepEqual(JSON.parse(manifestBuffer.toString()),manifest);assert.equal(sha(manifestBuffer),protocol.manifestSha256);
type Row=typeof schedule[number]&{phases:number;saves:number;parity:number;receipts:RecruitEconomyReceipt[];trajectory:string};
function checkReceipt(r:RecruitEconomyReceipt,old:boolean){
 const v=old?OLD:NEW;
 if(r.kind==="offer"){assert.ok(isRecruitEconomyTrinket(r.cardId));assert.equal(r.cost,recruitEconomyPrice(r.cardId,v));if(r.chosen)assert.ok(r.affordable);return;}
 if(r.kind==="acquire"){assert.ok(isRecruitEconomyTrinket(r.cardId));const paid=["paid","tripPaid","orbPaid"].includes(r.source);assert.equal(r.cost,paid?recruitEconomyPrice(r.cardId,v):0);assert.equal(r.goldSpentDelta,r.cost);assert.equal(r.goldBefore-r.goldAfter,r.cost);return;}
 if(r.kind==="bobGold"){assert.equal(r.goldAfter-r.goldBefore,bobBleheadGold(v));return;}
 if(r.kind==="shop"){if(r.draw){assert.equal(r.draw.poolCopies,1);assert.equal(r.draw.poolBefore-r.draw.poolAfter,1);assert.ok(r.draw.tier<=r.maximumTier);if(r.source==="tierMatchOnly")assert.equal(r.draw.tier,r.ownerTier);else assert.ok(r.draw.tier>=3);}return;}
 assert.ok([S15_MUSIC_BOX_ID,S15_REFLECTIVE_PENDANT_ID].includes(r.cardId));
 if(r.result==="drawn"){assert.ok(r.draw&&r.handBefore<10);assert.equal(r.draw.golden,false);assert.equal(r.draw.attachments,0);
  if(r.cardId===S15_MUSIC_BOX_ID){assert.equal(r.selected,null);assert.ok(r.draw.hasBattlecry&&r.draw.tier<=r.ownerTier);assert.equal(r.draw.poolCopies,1);assert.equal(r.draw.poolBefore-r.draw.poolAfter,1);}
  else{assert.ok(r.selected);assert.equal(r.selected.definitionId,r.draw.definitionId);assert.notEqual(r.selected.id,r.draw.id);assert.equal(r.draw.poolCopies,0);assert.equal(r.draw.poolBefore,r.draw.poolAfter);assert.equal(r.draw.bloodGemAttack,0);assert.equal(r.draw.bloodGemHealth,0);}
 }else{assert.equal(r.draw,null);assert.equal(r.selected,null);if(r.result==="handFull")assert.ok(r.handBefore>=10);if(r.result==="noBoard")assert.equal(r.cardId,S15_REFLECTIVE_PENDANT_ID);if(r.result==="noCandidate")assert.equal(r.cardId,S15_MUSIC_BOX_ID);}
}
function summarize(rows:Row[]){
 assert.deepEqual(rows.map(({seed,tribes,stratum,old})=>({seed,tribes,stratum,old})),schedule);
 function empty(){return {games:0,phases:0,saves:0,offers:0,affordable:0,chosen:0,paid:0,free:0,actualPaid:0,bobGoldAwards:0,bobGoldTotal:0,shopDraws:0,shopNoDraw:0,tierMatchDraws:0,tierMatchLow:0,extraDraws:0,musicDraws:0,pendantCopies:0,pendantGoldenSources:0,pendantBuffedSources:0,handFull:0,noCandidate:0,noBoard:0,byCard:{} as Record<string,number>,acquisitionProfiles:{} as Record<string,number>,acquisitionSources:{} as Record<string,number>,effectProfiles:{} as Record<string,number>};}
 const result={new:empty(),old:empty(),parity:0,promotion:false};
 for(const row of rows){const b=row.old?result.old:result.new;b.games++;b.phases+=row.phases;b.saves+=row.saves;result.parity+=row.parity;assert.equal(row.phases,row.saves);assert.equal(row.phases,row.parity);
 for(const r of row.receipts){checkReceipt(r,row.old);
 if(r.kind==="offer"){b.offers++;b.affordable+=Number(r.affordable);b.chosen+=Number(r.chosen);}
 else if(r.kind==="acquire"){if(["paid","tripPaid","orbPaid"].includes(r.source))b.paid++;else b.free++;b.actualPaid+=r.cost;b.byCard[r.cardId]=(b.byCard[r.cardId]??0)+1;b.acquisitionProfiles[r.profile]=(b.acquisitionProfiles[r.profile]??0)+1;b.acquisitionSources[r.source]=(b.acquisitionSources[r.source]??0)+1;}
 else if(r.kind==="bobGold"){b.bobGoldAwards++;b.bobGoldTotal+=r.goldAfter-r.goldBefore;}
 else if(r.kind==="shop"){b.shopDraws+=Number(r.draw!==null);b.shopNoDraw+=Number(r.draw===null);if(r.source==="tierMatchOnly"&&r.draw){b.tierMatchDraws++;b.tierMatchLow+=Number(r.draw.tier<3);}if(r.source==="extra"&&r.draw)b.extraDraws++;}
 else{if(r.result==="drawn"){if(r.cardId===S15_MUSIC_BOX_ID)b.musicDraws++;else{b.pendantCopies++;b.pendantGoldenSources+=Number(r.selected!.golden);b.pendantBuffedSources+=Number(r.selected!.attack!==r.draw!.attack||r.selected!.health!==r.draw!.health||r.selected!.attachments>0||r.selected!.bloodGemAttack>0||r.selected!.bloodGemHealth>0);}b.effectProfiles[r.profile]=(b.effectProfiles[r.profile]??0)+1;}else if(r.result==="handFull")b.handFull++;else if(r.result==="noBoard")b.noBoard++;else b.noCandidate++;}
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
 assert.deepEqual(s,expected);let phases=0,saves=0,parity=0;const receipts:RecruitEconomyReceipt[]=[],a=createHash("sha256").update(hash(s));
 while(s.phase!=="gameOver"&&phases<80){
  const next=advanceHeadlessGameWithRecruitEconomyDiagnostics(s,r=>{checkReceipt(r,c.old);receipts.push(r);});
  if(c.old){baseline=parent.advanceHeadlessGame(baseline);assert.equal(hash(next),hash(baseline));}else assert.equal(hash(next),hash(advanceHeadlessGame(s)));
  parity++;s=next;phases++;assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(s))));saves++;a.update(hash(s));
 }
 assert.equal(s.phase,"gameOver");const row={...c,phases,saves,parity,receipts,trajectory:a.digest("hex")};rows.push(row);appendFileSync(journal,JSON.stringify(row)+"\n");console.error(c.seed,c.stratum,c.old,phases,receipts.length);
}
const summary=summarize(rows);writeFileSync(arg("--report"),JSON.stringify({spec,manifestSha256:sha(manifestBuffer),rawSha256:sha(readFileSync(journal)),summary},null,2)+"\n");console.log(JSON.stringify(summary,null,2));
