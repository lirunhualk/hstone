import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {createHeadlessLobbyGame,advanceHeadlessGame,advanceHeadlessGameWithPhrasebookDiagnostics,type GameState,type PhrasebookReceipt} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V204_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v204.ts";
import {S15_V205_ROSTER_VERSION as NEW} from "../lib/game/s15-rotation-v205.ts";

const spec={blockStart:103890001,blockSize:2000,salt:"r237-v205-phrasebook-native-v1",candidateCount:2000};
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
const murloc=(x:typeof initials[number])=>x.tribes.includes("murloc");
for(const x of initials.slice(0,4))add(x,"unconditional");
for(let n=0;n<16;n++){const x=initials.find(x=>!used.has(x.seed)&&murloc(x));assert.ok(x);add(x,"initial Murloc");}
for(let n=0;n<4;n++){const x=initials.find(x=>!used.has(x.seed)&&murloc(x));assert.ok(x);add(x,"initial Murloc",true);}
assert.equal(schedule.filter(x=>!x.old).length,20);assert.equal(schedule.filter(x=>x.old).length,4);
const manifest={spec,initials,schedule,maxPhases:80,policy:"Initial visible Murloc stratum only; 4 unconditional+16 Murloc new and 4 Murloc legacy, no outcome selection. Each actual typed minion play, exact leftmost remaining hand-minion buff receipt and native purchase, no formal promotion."};
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify(manifest,null,2)+"\n",{flag:"wx"});process.exit(0);}
const manifestBuffer=readFileSync(arg("--manifest")),protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
assert.deepEqual(JSON.parse(manifestBuffer.toString()),manifest);assert.equal(sha(manifestBuffer),protocol.manifestSha256);
type Row=typeof schedule[number]&{phases:number;saves:number;parity:number;receipts:PhrasebookReceipt[];trajectory:string};
function checkReceipt(r:PhrasebookReceipt,old:boolean){
 const lesser=r.cardId==="BG30_MagicItem_914";assert.ok(lesser||r.cardId==="BG30_MagicItem_914t");
 const cost=lesser?1:old?1:0,amount=lesser?(old?3:5):(old?6:10);
 if(r.kind==="offer"){assert.equal(r.cost,cost);if(r.chosen)assert.ok(r.affordable);return;}
 if(r.kind==="acquire"){const paid=r.source==="paid"||r.source==="tripPaid"||r.source==="orbPaid";assert.equal(r.cost,paid?cost:0);assert.equal(r.goldSpentDelta,r.cost);assert.equal(r.goldBefore-r.goldAfter,r.cost);return;}
 assert.ok(r.sourceInstanceId);assert.equal(r.amount,amount);assert.ok(!r.before.some(c=>c.id===r.sourceInstanceId));
 const target=r.before.find(c=>c.kind==="minion");assert.equal(r.targetId,target?.id??null);
 assert.equal(r.before.length,r.after.length);
 for(let i=0;i<r.before.length;i++){const before:typeof r.before[number]=r.before[i],after:typeof r.after[number]=r.after[i];if(before.id===r.targetId){assert.equal(before.kind,"minion");assert.equal(typeof before.attack,"number");assert.equal(typeof before.health,"number");assert.deepEqual(after,{...before,attack:before.attack!+amount,health:before.health!+amount});}else assert.deepEqual(after,before);}
}
function summarize(rows:Row[]){
 assert.deepEqual(rows.map(({seed,tribes,stratum,old})=>({seed,tribes,stratum,old})),schedule);
 function empty(){return {games:0,phases:0,saves:0,offers:0,affordable:0,chosen:0,paid:0,tripPaid:0,orbPaid:0,free:0,souvenirCopies:0,mysteryCube:0,plays:0,actualPaidGold:0,pulses:0,emptyHandMinions:0,handAttackGrowth:0,handHealthGrowth:0,goldenTargets:0,nonMurlocTargets:0,dualTargets:0,allTargets:0,skippedSpellsBeforeTarget:0,unchangedHandCards:0,laterSameEntityPlays:0,laterSameEntityGrowth:0,acquisitionProfiles:{} as Record<string,number>,acquisitionSeats:{} as Record<string,number>,playSeats:{} as Record<string,number>,byCard:{} as Record<string,{offers:number;chosen:number;paid:number;plays:number;pulses:number;empty:number;growth:number}>};}
 const result={new:empty(),old:empty(),parity:0,promotion:false};
 for(const row of rows){const b=row.old?result.old:result.new;b.games++;b.phases+=row.phases;b.saves+=row.saves;result.parity+=row.parity;assert.equal(row.phases,row.saves);assert.equal(row.phases,row.parity);const acquired=new Set<string>(),standardChosen=new Set<string>(),handGrowth=new Map<string,number>(),delivered=new Set<string>();
  for(const r of row.receipts){checkReceipt(r,row.old);const key=r.seat+":"+r.id,card=b.byCard[r.cardId]??={offers:0,chosen:0,paid:0,plays:0,pulses:0,empty:0,growth:0};
   if(r.kind==="offer"){b.offers++;card.offers++;if(r.affordable)b.affordable++;if(r.chosen){b.chosen++;card.chosen++;if(r.source==="lesser-trinket-offer"||r.source==="greater-trinket-offer")standardChosen.add(key);}}
   else if(r.kind==="acquire"){if(standardChosen.has(key))assert.equal(r.source,"paid");if(r.source==="paid"){b.paid++;card.paid++;}else if(r.source==="tripPaid")b.tripPaid++;else if(r.source==="orbPaid")b.orbPaid++;else if(r.source==="free")b.free++;else if(r.source==="mysteryCube")b.mysteryCube++;else b.souvenirCopies++;acquired.add(key);b.actualPaidGold+=r.cost;b.acquisitionProfiles[r.profile]=(b.acquisitionProfiles[r.profile]??0)+1;b.acquisitionSeats[r.seat]=(b.acquisitionSeats[r.seat]??0)+1;}
   else{
    assert.ok(acquired.has(key));b.plays++;card.plays++;b.playSeats[r.seat]=(b.playSeats[r.seat]??0)+1;
    const source=r.seat+":"+r.sourceInstanceId,prev=handGrowth.get(source);if(prev!==undefined&&!delivered.has(source)){delivered.add(source);b.laterSameEntityPlays++;b.laterSameEntityGrowth+=prev;}
    const target=r.before.find(x=>x.id===r.targetId);if(!target){b.emptyHandMinions++;card.empty++;b.unchangedHandCards+=r.before.length;continue;}
    const tkey=r.seat+":"+target.id;handGrowth.set(tkey,(handGrowth.get(tkey)??0)+r.amount);b.pulses++;card.pulses++;card.growth+=r.amount;b.handAttackGrowth+=r.amount;b.handHealthGrowth+=r.amount;b.unchangedHandCards+=r.before.length-1;
    const tribes=target.tribes??[];if(target.golden)b.goldenTargets++;if(tribes.includes("all"))b.allTargets++;else if(tribes.length>1)b.dualTargets++;if(!tribes.includes("all")&&!tribes.includes("murloc"))b.nonMurlocTargets++;
    b.skippedSpellsBeforeTarget+=r.before.findIndex(x=>x.id===target.id);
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
 assert.deepEqual(s,expected);let phases=0,saves=0,parity=0;const receipts:PhrasebookReceipt[]=[],a=createHash("sha256").update(hash(s));
 while(s.phase!=="gameOver"&&phases<80){
  const next=advanceHeadlessGameWithPhrasebookDiagnostics(s,r=>{checkReceipt(r,c.old);receipts.push(r);});
  if(c.old){baseline=parent.advanceHeadlessGame(baseline);assert.equal(hash(next),hash(baseline));}else assert.equal(hash(next),hash(advanceHeadlessGame(s)));
  parity++;s=next;phases++;assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(s))));saves++;a.update(hash(s));
 }
 assert.equal(s.phase,"gameOver");const row={...c,phases,saves,parity,receipts,trajectory:a.digest("hex")};rows.push(row);appendFileSync(journal,JSON.stringify(row)+"\n");console.error(c.seed,c.stratum,c.old,phases,receipts.length);
}
const summary=summarize(rows);writeFileSync(arg("--report"),JSON.stringify({spec,manifestSha256:sha(manifestBuffer),rawSha256:sha(readFileSync(journal)),summary},null,2)+"\n");console.log(JSON.stringify(summary,null,2));
