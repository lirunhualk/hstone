import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {createHeadlessLobbyGame,advanceHeadlessGame,advanceHeadlessGameWithElementalTrinketDiagnostics,type GameState,type ElementalTrinketReceipt} from "../lib/game/engine.ts";
import {tavernSpellDefinitionsForSeason,tavernSpellIsAvailable} from "../lib/game/tavern-spells.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V203_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v203.ts";
import {S15_V204_ROSTER_VERSION as NEW} from "../lib/game/s15-rotation-v204.ts";

const spec={blockStart:103880001,blockSize:2000,salt:"r236-v204-elemental-trinkets-native-v1",candidateCount:2000};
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
const elemental=(x:typeof initials[number])=>x.tribes.includes("elemental");
for(const x of initials.slice(0,4))add(x,"unconditional");
for(let n=0;n<16;n++){const x=initials.find(x=>!used.has(x.seed)&&elemental(x));assert.ok(x);add(x,"initial Elemental");}
for(let n=0;n<4;n++){const x=initials.find(x=>!used.has(x.seed)&&elemental(x));assert.ok(x);add(x,"initial Elemental",true);}
assert.equal(schedule.filter(x=>!x.old).length,20);assert.equal(schedule.filter(x=>x.old).length,4);
const manifest={spec,initials,schedule,maxPhases:80,policy:"Initial visible Elemental stratum only; 4 unconditional+16 Elemental new and 4 Elemental legacy, no outcome selection. Each actual typed minion play, true per-round/cycle generated reward receipt and native purchase, no formal promotion."};
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify(manifest,null,2)+"\n",{flag:"wx"});process.exit(0);}
const manifestBuffer=readFileSync(arg("--manifest")),protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
assert.deepEqual(JSON.parse(manifestBuffer.toString()),manifest);assert.equal(sha(manifestBuffer),protocol.manifestSha256);
type Row=typeof schedule[number]&{phases:number;saves:number;parity:number;receipts:ElementalTrinketReceipt[];trajectory:string};
const TEMP="tavern-spell-temperature-shift";
const validRandomByVersion=new Map<string,ReturnType<typeof tavernSpellDefinitionsForSeason>>();
function checkReceipt(r:ElementalTrinketReceipt,old:boolean){
 const wheel=r.cardId==="BG35_MagicItem_851";assert.ok(wheel||r.cardId==="BG35_MagicItem_861");
 const cost=wheel?(old?1:0):5,limit=wheel?2:old?10:11;
 if(r.kind==="offer"){assert.equal(r.cost,cost);if(r.chosen)assert.ok(r.affordable);return;}
 if(r.kind==="acquire"){const paid=r.source==="paid"||r.source==="tripPaid"||r.source==="orbPaid";assert.equal(r.cost,paid?cost:0);assert.equal(r.goldSpentDelta,r.cost);assert.equal(r.goldBefore-r.goldAfter,r.cost);return;}
 const n=Number(r.added);assert.equal(r.rewards.length,n);assert.equal(r.handAfter-r.handBefore,n);assert.ok(r.handBefore>=0&&r.handBefore<=10&&r.handAfter<=10);
 if(r.handBefore===10)assert.equal(n,0);
 for(const reward of r.rewards){assert.equal(reward.kind,"tavernSpell");assert.ok(reward.id);if(!wheel)assert.equal(reward.definitionId,TEMP);}
 if(r.kind==="initial"){assert.equal(wheel,false);assert.equal(r.added,r.handBefore<10);return;}
 assert.ok(r.tribes.includes("elemental")||r.tribes.includes("all"));assert.ok(r.sourceInstanceId);assert.equal(r.limit,limit);
 assert.ok(Number.isSafeInteger(r.counterBefore)&&Number.isSafeInteger(r.counterAfter)&&r.counterBefore>=0);
 if(wheel){
  assert.equal(r.counterBefore,Math.floor(r.encodedBefore/3)===r.round?r.encodedBefore%3:0);
  assert.equal(r.triggered,r.counterBefore<2);assert.equal(r.counterAfter,Math.min(2,r.counterBefore+1));
  assert.equal(r.encodedAfter,r.triggered?r.round*3+r.counterAfter:r.encodedBefore);
  const v=old?OLD:NEW;let defs=validRandomByVersion.get(v);if(!defs){defs=tavernSpellDefinitionsForSeason(F,v);validRandomByVersion.set(v,defs);}
  for(const reward of r.rewards){const d=defs.find(d=>d.id===reward.definitionId);assert.ok(d&&tavernSpellIsAvailable(d,r.activeTribes));}
 }else{assert.ok(r.counterBefore<limit);assert.equal(r.counterAfter,(r.counterBefore+1)%limit);assert.equal(r.triggered,r.counterAfter===0);assert.equal(r.encodedBefore,r.counterBefore);assert.equal(r.encodedAfter,r.counterAfter);assert.equal(r.added,r.triggered&&r.handBefore<10);}
 if(!r.triggered)assert.equal(r.added,false);
}
function summarize(rows:Row[]){
 assert.deepEqual(rows.map(({seed,tribes,stratum,old})=>({seed,tribes,stratum,old})),schedule);
 function empty(){return {games:0,phases:0,saves:0,offers:0,affordable:0,chosen:0,paid:0,tripPaid:0,orbPaid:0,free:0,souvenirCopies:0,mysteryCube:0,plays:0,dualPlays:0,allPlays:0,actualPaidGold:0,initialRewards:0,initialBlocked:0,triggered:0,generated:0,blocked:0,capped:0,acquisitionProfiles:{} as Record<string,number>,acquisitionSeats:{} as Record<string,number>,playSeats:{} as Record<string,number>,byCard:{} as Record<string,{offers:number;chosen:number;paid:number;plays:number;triggered:number;generated:number;initial:number;blocked:number;capped:number}>};}
 const result={new:empty(),old:empty(),parity:0,promotion:false};
 for(const row of rows){const b=row.old?result.old:result.new;b.games++;b.phases+=row.phases;b.saves+=row.saves;result.parity+=row.parity;assert.equal(row.phases,row.saves);assert.equal(row.phases,row.parity);const acquired=new Set<string>();const standardChosen=new Set<string>(),initials=new Set<string>();
  for(const r of row.receipts){checkReceipt(r,row.old);const key=r.seat+":"+r.id,card=b.byCard[r.cardId]??={offers:0,chosen:0,paid:0,plays:0,triggered:0,generated:0,initial:0,blocked:0,capped:0};
   if(r.kind==="offer"){b.offers++;card.offers++;if(r.affordable)b.affordable++;if(r.chosen){b.chosen++;card.chosen++;if(r.source==="lesser-trinket-offer"||r.source==="greater-trinket-offer")standardChosen.add(key);}}
   else if(r.kind==="acquire"){if(standardChosen.has(key))assert.equal(r.source,"paid");if(r.source==="paid"){b.paid++;card.paid++;}else if(r.source==="tripPaid")b.tripPaid++;else if(r.source==="orbPaid")b.orbPaid++;else if(r.source==="free")b.free++;else if(r.source==="mysteryCube")b.mysteryCube++;else b.souvenirCopies++;if(r.cardId==="BG35_MagicItem_861"&&r.source!=="souvenirCopy")assert.ok(initials.has(key));acquired.add(key);b.actualPaidGold+=r.cost;b.acquisitionProfiles[r.profile]=(b.acquisitionProfiles[r.profile]??0)+1;b.acquisitionSeats[r.seat]=(b.acquisitionSeats[r.seat]??0)+1;}
   else if(r.kind==="initial"){initials.add(key);if(r.added){b.initialRewards++;card.initial++;}else b.initialBlocked++;}
   else{assert.ok(acquired.has(key));b.plays++;card.plays++;if(r.tribes.includes("all"))b.allPlays++;else if(r.tribes.length>1)b.dualPlays++;b.playSeats[r.seat]=(b.playSeats[r.seat]??0)+1;if(r.triggered){b.triggered++;card.triggered++;if(r.added){b.generated++;card.generated++;}else{b.blocked++;card.blocked++;}}else if(r.cardId==="BG35_MagicItem_851"&&r.counterBefore===2){b.capped++;card.capped++;}}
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
 assert.deepEqual(s,expected);let phases=0,saves=0,parity=0;const receipts:ElementalTrinketReceipt[]=[],a=createHash("sha256").update(hash(s));
 while(s.phase!=="gameOver"&&phases<80){
  const next=advanceHeadlessGameWithElementalTrinketDiagnostics(s,r=>{checkReceipt(r,c.old);receipts.push(r);});
  if(c.old){baseline=parent.advanceHeadlessGame(baseline);assert.equal(hash(next),hash(baseline));}else assert.equal(hash(next),hash(advanceHeadlessGame(s)));
  parity++;s=next;phases++;assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(s))));saves++;a.update(hash(s));
 }
 assert.equal(s.phase,"gameOver");const row={...c,phases,saves,parity,receipts,trajectory:a.digest("hex")};rows.push(row);appendFileSync(journal,JSON.stringify(row)+"\n");console.error(c.seed,c.stratum,c.old,phases,receipts.length);
}
const summary=summarize(rows);writeFileSync(arg("--report"),JSON.stringify({spec,manifestSha256:sha(manifestBuffer),rawSha256:sha(readFileSync(journal)),summary},null,2)+"\n");console.log(JSON.stringify(summary,null,2));
