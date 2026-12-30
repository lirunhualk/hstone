import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {createHeadlessLobbyGame,advanceHeadlessGame,advanceHeadlessGameWithHeroGrowthDiagnostics,type GameState,type HeroGrowthReceipt} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V193_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v193.ts";
import {S15_V194_ROSTER_VERSION as NEW,S15_V194_HERO_ARMOR as ARMOR,SAURFANG_POWER,RAKANISHU_POWER} from "../lib/game/s15-rotation-v194.ts";
const previous:Readonly<Record<string,number>>={"hero-bg20-102":18,"hero-capn-hoggarr":12,"hero-bg33-001":17,"hero-bg34-001":12,"hero-sindragosa":7,"hero-kaelthas-sunstrider":16,"hero-rakanishu":15};
const spec={blockStart:103740001,blockSize:2000,salt:"r225-v194-hero-growth-v1",candidateCount:2000};
const sha=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex"),hash=(v:unknown)=>sha(JSON.stringify(v));
function arg(k:string){const i=process.argv.indexOf(k);assert.ok(i>=0&&process.argv[i+1],k);return process.argv[i+1];}
const base=resolve(arg("--baseline-dir")),selector=await import(pathToFileURL(resolve(base,"scripts/select-balanced-tribe-seeds.ts")).href),ledger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href);
ledger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});
const parent=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href);
const target=(id:string|null):id is keyof typeof ARMOR=>id!==null&&Object.hasOwn(ARMOR,id);
const initials=(selector.hashedCandidateSeeds(spec) as number[]).slice(0,160).map(seed=>{
 const old:GameState=parent.createLobbyGame(seed,undefined,F,OLD);assert.ok(old.pendingInteraction?.kind==="heroChoice");
 const ids=[old.pendingInteraction.optionIds[0],...old.players.slice(1).map(p=>p.heroId)];return {seed,ids};
});
const used=new Set<number>(),schedule:{seed:number;ids:(string|null)[];stratum:string;old:boolean}[]=[];
function add(x:typeof initials[number],stratum:string,old=false){assert.ok(!used.has(x.seed));used.add(x.seed);schedule.push({...x,stratum,old});}
for(const x of initials.slice(0,4))add(x,"unconditional");
for(const id of Object.keys(ARMOR))for(let i=0;i<2;i++){const x=initials.find(x=>!used.has(x.seed)&&x.ids.slice(1).includes(id));assert.ok(x,id);add(x,id);}
for(const id of ["hero-bg20-102","hero-rakanishu"]){const x=initials.find(x=>!used.has(x.seed)&&x.ids.slice(1).includes(id));assert.ok(x,id);add(x,id+"-extra");}
for(const id of ["hero-bg20-102","hero-rakanishu"])for(let i=0;i<2;i++){const x=initials.find(x=>!used.has(x.seed)&&x.ids.slice(1).includes(id));assert.ok(x,id);add(x,id,true);}
assert.equal(schedule.filter(x=>!x.old).length,20);assert.equal(schedule.filter(x=>x.old).length,4);
const manifest={spec,initials,schedule,maxPhases:80};
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify(manifest,null,2)+"\n",{flag:"wx"});process.exit(0);}
const manifestBuffer=readFileSync(arg("--manifest")),protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
assert.deepEqual(JSON.parse(manifestBuffer.toString()),manifest);assert.equal(sha(manifestBuffer),protocol.manifestSha256);
type Row=typeof schedule[number]&{grants:{seat:string;hero:string;delta:number}[];phases:number;saves:number;parity:number;receipts:HeroGrowthReceipt[];trajectory:string};
function checkReceipt(r:HeroGrowthReceipt,old:boolean){
 const i=old?4:3;assert.equal(r.interval,i);assert.ok(r.multiplier>=1);
 if(r.kind==="assign"){assert.deepEqual(r.after,r.powerId===SAURFANG_POWER?{saurfangBuys:i,saurfangBuff:1}:{rakanishuTurns:(Math.floor(Math.max(1,r.round)/i)+1)*i,rakanishuBonus:1});return;}
 if(r.kind==="buy"){assert.equal(r.powerId,SAURFANG_POWER);assert.ok(r.before.saurfangBuys>=1&&r.before.saurfangBuys<=i);const trigger=r.before.saurfangBuys===1;assert.deepEqual(r.after,{...r.before,saurfangBuys:trigger?i:r.before.saurfangBuys-1,saurfangBuff:r.before.saurfangBuff+(trigger?1:0)});return;}
 assert.equal(r.powerId,RAKANISHU_POWER);const next=Math.max(i,r.before.rakanishuTurns||i),n=r.round<next?0:Math.floor((r.round-next)/i)+1;
 assert.deepEqual(r.after,n===0?r.before:{...r.before,rakanishuTurns:next+n*i,rakanishuBonus:Math.max(1,r.before.rakanishuBonus)+n*r.multiplier});
}
function summarize(rows:Row[]){
 assert.deepEqual(rows.map(({seed,ids,stratum,old})=>({seed,ids,stratum,old})),schedule);
 const result={newGames:0,oldGames:0,newPhases:0,oldPhases:0,newSaves:0,oldSaves:0,parity:0,grants:{} as Record<string,number>,seats:{} as Record<string,number>,newBuys:0,oldBuys:0,newBuyTriggers:0,oldBuyTriggers:0,newTurns:0,oldTurns:0,newTurnTriggers:0,oldTurnTriggers:0,newAssignments:0,oldAssignments:0,promotion:false};
 for(const r of rows){
  assert.equal(r.phases,r.saves);assert.equal(r.phases,r.parity);result.parity+=r.parity;
  if(r.old){result.oldGames++;result.oldPhases+=r.phases;result.oldSaves+=r.saves;}else{result.newGames++;result.newPhases+=r.phases;result.newSaves+=r.saves;}
  for(const g of r.grants){assert.equal(g.delta,ARMOR[g.hero as keyof typeof ARMOR]-previous[g.hero]);result.grants[g.hero]=(result.grants[g.hero]??0)+1;result.seats[g.seat]=(result.seats[g.seat]??0)+1;}
  for(const rec of r.receipts){checkReceipt(rec,r.old);if(rec.kind==="assign"){if(r.old)result.oldAssignments++;else result.newAssignments++;}else if(rec.kind==="buy"){if(r.old){result.oldBuys++;if(rec.before.saurfangBuys===1)result.oldBuyTriggers++;}else{result.newBuys++;if(rec.before.saurfangBuys===1)result.newBuyTriggers++;}}else if(r.old){result.oldTurns++;if(rec.after.rakanishuBonus>rec.before.rakanishuBonus)result.oldTurnTriggers++;}else{result.newTurns++;if(rec.after.rakanishuBonus>rec.before.rakanishuBonus)result.newTurnTriggers++;}}
 }
 assert.ok(Object.keys(ARMOR).every(id=>result.grants[id]>=2));assert.ok(result.newBuyTriggers&&result.oldBuyTriggers&&result.newTurnTriggers&&result.oldTurnTriggers);return result;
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
 assert.deepEqual(s.players.map(p=>p.heroId),c.ids);const expected=structuredClone(baseline),grants:Row["grants"]=[];
 if(!c.old){expected.contentVersion=NEW;for(const p of expected.players){if(target(p.heroId)){const delta=ARMOR[p.heroId]-previous[p.heroId];p.armor+=delta;grants.push({seat:p.id,hero:p.heroId,delta});}if(p.heroPowerId===SAURFANG_POWER)p.heroPowerCounters.saurfangBuys=3;if(p.heroPowerId===RAKANISHU_POWER)p.heroPowerCounters.rakanishuTurns=3;}}
 assert.deepEqual(s,expected);let phases=0,saves=0,parity=0;const receipts:HeroGrowthReceipt[]=[],a=createHash("sha256").update(hash(s));
 while(s.phase!=="gameOver"&&phases<80){
  const next=advanceHeadlessGameWithHeroGrowthDiagnostics(s,r=>{checkReceipt(r,c.old);receipts.push(r);});
  if(c.old){baseline=parent.advanceHeadlessGame(baseline);assert.equal(hash(next),hash(baseline));}else assert.equal(hash(next),hash(advanceHeadlessGame(s)));
  parity++;s=next;phases++;const persisted=normalizePersistedGameState(JSON.parse(JSON.stringify(s)));assert.ok(persisted);saves++;a.update(hash(s));
 }
 assert.equal(s.phase,"gameOver");const row={...c,grants,phases,saves,parity,receipts,trajectory:a.digest("hex")};rows.push(row);appendFileSync(journal,JSON.stringify(row)+"\n");console.error(c.seed,c.stratum,c.old,phases,receipts.length);
}
const summary=summarize(rows);writeFileSync(arg("--report"),JSON.stringify({spec,manifestSha256:sha(manifestBuffer),rawSha256:sha(readFileSync(journal)),summary},null,2)+"\n");console.log(JSON.stringify(summary,null,2));
