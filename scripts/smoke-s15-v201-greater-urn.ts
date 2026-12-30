import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {createHeadlessLobbyGame,advanceHeadlessGame,advanceHeadlessGameWithGreaterUrnDiagnostics,type GameState,type GreaterUrnReceipt} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V200_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v200.ts";
import {S15_V201_ROSTER_VERSION as NEW} from "../lib/game/s15-rotation-v201.ts";
const spec={blockStart:103840001,blockSize:2000,salt:"r233-v201-greater-urn-native-v1",candidateCount:2000};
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
const undead=(x:typeof initials[number])=>x.tribes.includes("undead");
for(const x of initials.slice(0,4))add(x,"unconditional");
for(let n=0;n<16;n++){const x=initials.find(x=>!used.has(x.seed)&&undead(x));assert.ok(x);add(x,"initial Undead");}
for(let n=0;n<4;n++){const x=initials.find(x=>!used.has(x.seed)&&undead(x));assert.ok(x);add(x,"initial Undead",true);}
assert.equal(schedule.filter(x=>!x.old).length,20);assert.equal(schedule.filter(x=>x.old).length,4);
const manifest={spec,initials,schedule,maxPhases:80,policy:"Initial visible Undead stratum only; 4 unconditional+16 Undead new and 4 Undead legacy, no outcome selection. Each actual aura, future native buy, combat summon receipt, no formal promotion."};
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify(manifest,null,2)+"\n",{flag:"wx"});process.exit(0);}
const manifestBuffer=readFileSync(arg("--manifest")),protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
assert.deepEqual(JSON.parse(manifestBuffer.toString()),manifest);assert.equal(sha(manifestBuffer),protocol.manifestSha256);
type Row=typeof schedule[number]&{phases:number;saves:number;parity:number;receipts:GreaterUrnReceipt[];trajectory:string};
function checkReceipt(r:GreaterUrnReceipt,old:boolean){
 if(r.kind==="offer"){assert.equal(r.cost,0);if(r.chosen)assert.ok(r.affordable);return;}
 const amount=old?15:20;
 if(r.kind==="aura"){
  const delta=old&&r.origin==="souvenirCopy"?0:amount;assert.equal(r.amount,delta);assert.equal(r.armyAfter-r.armyBefore,delta);assert.equal(r.armyHealthAfter,r.armyHealthBefore);
  assert.deepEqual(r.before.map(m=>[m.id,m.zone]),r.after.map(m=>[m.id,m.zone]));
  for(const [i,m] of r.before.entries()){
   const now:(typeof r.after)[number]=r.after[i];if(m.zone==="shop"||delta===0)assert.deepEqual(now,m);else if(m.tribes.includes("undead")||m.tribes.includes("all"))assert.ok(now.attack-m.attack>=delta);
  }
  return;
 }
 if(r.kind==="buy"){
  const undead=r.tribes.includes("undead")||r.tribes.includes("all"),beast=r.tribes.includes("beast")||r.tribes.includes("all");
  assert.equal(r.attackAfter-r.attackBefore,(undead?r.armyAttack:0)+(beast?r.beastAttack:0));assert.equal(r.healthAfter-r.healthBefore,(undead?r.armyHealth:0)+(beast?r.beastHealth:0));return;
 }
 assert.ok(r.tribes.includes("undead")||r.tribes.includes("all"));assert.equal(r.attackAfter-r.attackBefore,Math.max(0,r.armyAttack-r.inheritedAttack));if(!r.alreadyOwned)assert.equal(r.inheritedAttack,0);
}
function summarize(rows:Row[]){
 assert.deepEqual(rows.map(({seed,tribes,stratum,old})=>({seed,tribes,stratum,old})),schedule);
 function empty(){return {games:0,phases:0,saves:0,offers:0,chosen:0,aura:0,copy:0,directTargets:0,boardTargets:0,handTargets:0,goldenTargets:0,dualTargets:0,allTargets:0,attackDirect:0,attackActual:0,healthActual:0,shopExcluded:0,otherTargets:0,otherStatChanges:0,buys:0,undeadBuys:0,boughtArmyAttack:0,combatSummons:0,alreadyOwnedSummons:0,ghostSummons:0,combatArmyAttack:0,acquisitionProfiles:{} as Record<string,number>,buySeats:{} as Record<string,number>,summonSeats:{} as Record<string,number>};}
 const result={new:empty(),old:empty(),parity:0,promotion:false};
 for(const row of rows){const b=row.old?result.old:result.new;b.games++;b.phases+=row.phases;b.saves+=row.saves;result.parity+=row.parity;assert.equal(row.phases,row.saves);assert.equal(row.phases,row.parity);
  for(const r of row.receipts){checkReceipt(r,row.old);if(r.kind==="offer"){b.offers++;if(r.chosen)b.chosen++;}
   else if(r.kind==="aura"){
    b.aura++;if(r.origin==="souvenirCopy")b.copy++;b.acquisitionProfiles[r.profile]=(b.acquisitionProfiles[r.profile]??0)+1;
    for(const [i,m] of r.before.entries()){const after=r.after[i];if(m.zone==="shop"){b.shopExcluded++;continue;}if(m.tribes.includes("undead")||m.tribes.includes("all")){b.directTargets++;if(m.zone==="board")b.boardTargets++;else b.handTargets++;if(m.golden)b.goldenTargets++;if(m.tribes.includes("all"))b.allTargets++;else if(m.tribes.length>1)b.dualTargets++;b.attackDirect+=r.amount;b.attackActual+=after.attack-m.attack;b.healthActual+=after.health-m.health;}else{b.otherTargets++;if(after.attack!==m.attack||after.health!==m.health)b.otherStatChanges++;}}
   }else if(r.kind==="buy"){b.buys++;b.buySeats[r.seat]=(b.buySeats[r.seat]??0)+1;if(r.tribes.includes("undead")||r.tribes.includes("all")){b.undeadBuys++;b.boughtArmyAttack+=r.armyAttack;}}
   else{b.combatSummons++;if(r.alreadyOwned)b.alreadyOwnedSummons++;if(r.ghost)b.ghostSummons++;b.combatArmyAttack+=r.attackAfter-r.attackBefore;b.summonSeats[r.seat]=(b.summonSeats[r.seat]??0)+1;}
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
 assert.deepEqual(s,expected);let phases=0,saves=0,parity=0;const receipts:GreaterUrnReceipt[]=[],a=createHash("sha256").update(hash(s));
 while(s.phase!=="gameOver"&&phases<80){
  const next=advanceHeadlessGameWithGreaterUrnDiagnostics(s,r=>{checkReceipt(r,c.old);receipts.push(r);});
  if(c.old){baseline=parent.advanceHeadlessGame(baseline);assert.equal(hash(next),hash(baseline));}else assert.equal(hash(next),hash(advanceHeadlessGame(s)));
  parity++;s=next;phases++;assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(s))));saves++;a.update(hash(s));
 }
 assert.equal(s.phase,"gameOver");const row={...c,phases,saves,parity,receipts,trajectory:a.digest("hex")};rows.push(row);appendFileSync(journal,JSON.stringify(row)+"\n");console.error(c.seed,c.stratum,c.old,phases,receipts.length);
}
const summary=summarize(rows);writeFileSync(arg("--report"),JSON.stringify({spec,manifestSha256:sha(manifestBuffer),rawSha256:sha(readFileSync(journal)),summary},null,2)+"\n");console.log(JSON.stringify(summary,null,2));
