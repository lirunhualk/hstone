/** Fixed official four-hero initial armor synchronization, not a policy trial. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {createLobbyGame,createHeadlessLobbyGame,advanceHeadlessGame,type GameState} from "../lib/game/engine.ts";
import {aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V187_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v187.ts";
import {S15_V188_ROSTER_VERSION as NEW,S15_V188_HERO_ARMOR as ARMOR} from "../lib/game/s15-rotation-v188.ts";
const previous:Readonly<Record<string,number>>={"hero-bg20-100":18,"hero-tb-02":18,"hero-tb-59":12,"hero-greybough":16};
const spec={blockStart:103590001,blockSize:2000,salt:"r219-v188-hero-armor-v1",candidateCount:2000},initialCount=96,unconditionalCount=4,perHeroCount=2;
const sha=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex"),hash=(x:unknown)=>sha(JSON.stringify(x));
function arg(k:string){const i=process.argv.indexOf(k);assert.ok(i>=0&&process.argv[i+1],k);return process.argv[i+1];}
const base=resolve(arg("--baseline-dir")),selector=await import(pathToFileURL(resolve(base,"scripts/select-balanced-tribe-seeds.ts")).href),ledger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href);
ledger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});
const parent=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href);
const isTarget=(id:string|null):id is keyof typeof ARMOR=>id!==null&&Object.hasOwn(ARMOR,id);
function deal(s:GameState){
  assert.ok(s.pendingInteraction?.kind==="heroChoice");const options=s.pendingInteraction.optionIds,ai=s.players.slice(1).map(p=>p.heroId);
  assert.equal(options.length,4);assert.equal(ai.length,7);assert.ok(ai.every(id=>id!==null));assert.equal(new Set([...options,...ai]).size,11);
  return {options,ai:ai as string[]};
}
type Initial={seed:number;options:string[];ai:string[]};
const initial:Initial[]=[];
for(const seed of (selector.hashedCandidateSeeds(spec) as number[]).slice(0,initialCount)){
  const old:GameState=parent.createLobbyGame(seed,undefined,F,OLD);initial.push({seed,...deal(old)});
}
type Scheduled={seed:number;stratum:string;assigned:string[]};
const selected=new Set<number>();
const assignment=(x:Initial)=>[x.options[0],...x.ai];
const schedule:Scheduled[]=[];
function add(x:Initial,stratum:string){assert.ok(!selected.has(x.seed));selected.add(x.seed);schedule.push({seed:x.seed,stratum,assigned:assignment(x)});}
for(const x of initial.slice(0,unconditionalCount))add(x,"unconditional");
for(const id of Object.keys(ARMOR)){
  for(let i=0;i<perHeroCount;i++){
    const x=initial.find(d=>!selected.has(d.seed)&&assignment(d).includes(id));assert.ok(x,"missing targeted public initialization "+id);add(x,id);
  }
}
assert.equal(schedule.length,unconditionalCount+Object.keys(ARMOR).length*perHeroCount);
const manifestObject={spec,initialCount,unconditionalCount,perHeroCount,initial,schedule,playedGames:0,maxPhases:80};
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify(manifestObject,null,2)+"\n",{flag:"wx"});process.exit(0);}
type Grant={seat:string;heroId:string;old:number;new:number;delta:number};
type InitialRow={kind:"initial";seed:number;options:string[];ai:string[];grants:Grant[]};
type PairRow=Scheduled&{kind:"pair";grants:Grant[];oldPhases:number;newPhases:number;oldParentParity:number;oldSaves:number;newSaves:number;unaffectedParity:number;oldHash:string;newHash:string};
type Row=InitialRow|PairRow;
function summarize(rows:Row[]){
 const init=rows.filter((r):r is InitialRow=>r.kind==="initial"),pairs=rows.filter((r):r is PairRow=>r.kind==="pair");
 assert.deepEqual(init.map(r=>r.seed),initial.map(r=>r.seed));assert.deepEqual(pairs.map(r=>r.seed),schedule.map(r=>r.seed));
 const summary={initialDeals:init.length,initialAiGrants:0,initialAiBySeat:{} as Record<string,number>,initialOffersByHero:{} as Record<string,number>,
  initialByHero:{} as Record<string,number>,pairs:pairs.length,actualNewGrants:0,pairedGrantsByHero:{} as Record<string,number>,pairedGrantsBySeat:{} as Record<string,number>,
  oldPhases:0,newPhases:0,oldParentParity:0,oldSaves:0,newSaves:0,unaffectedParity:0,promotion:false};
 for(const r of init){
   assert.equal(new Set([...r.options,...r.ai]).size,11);
   for(const id of r.options.filter(isTarget))summary.initialOffersByHero[id]=(summary.initialOffersByHero[id]??0)+1;
   for(const g of r.grants){summary.initialAiGrants++;summary.initialAiBySeat[g.seat]=(summary.initialAiBySeat[g.seat]??0)+1;summary.initialByHero[g.heroId]=(summary.initialByHero[g.heroId]??0)+1;}
 }
 for(const r of pairs){
   assert.equal(r.oldParentParity,r.oldPhases);assert.equal(r.oldSaves,r.oldPhases);assert.equal(r.newSaves,r.newPhases);
   summary.oldPhases+=r.oldPhases;summary.newPhases+=r.newPhases;summary.oldParentParity+=r.oldParentParity;
   summary.oldSaves+=r.oldSaves;summary.newSaves+=r.newSaves;summary.unaffectedParity+=r.unaffectedParity;
   if(!r.grants.length)assert.equal(r.unaffectedParity,r.oldPhases);
   for(const g of r.grants){summary.actualNewGrants++;summary.pairedGrantsByHero[g.heroId]=(summary.pairedGrantsByHero[g.heroId]??0)+1;summary.pairedGrantsBySeat[g.seat]=(summary.pairedGrantsBySeat[g.seat]??0)+1;}
 }
 assert.equal(Object.keys(summary.initialByHero).length,4);assert.equal(Object.keys(summary.initialAiBySeat).length,7);assert.equal(Object.keys(summary.initialOffersByHero).length,4);
 assert.ok(Object.keys(ARMOR).every(id=>summary.pairedGrantsByHero[id]>=perHeroCount));
 return summary;
}
const manifest=readFileSync(arg("--manifest")),protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
assert.deepEqual(JSON.parse(manifest.toString()),manifestObject);assert.equal(sha(manifest),protocol.manifestSha256);
if(process.argv.includes("--verify")){
 const raw=gunzipSync(readFileSync(arg("--archive"))),report=JSON.parse(readFileSync(arg("--report"),"utf8"));
 assert.equal(sha(raw),report.rawSha256);assert.deepEqual(summarize(raw.toString().trim().split("\n").map(l=>JSON.parse(l))),report.summary);console.log("verified without replay");process.exit(0);
}
for(const [f,h] of Object.entries(protocol.candidateFilesSha256))assert.equal(sha(readFileSync(f)),h,"candidate drift "+f);
for(const [f,h] of Object.entries(protocol.baselineFilesSha256))assert.equal(sha(readFileSync(resolve(base,f))),h,"parent drift "+f);
const oldPool=aiLateGamePoolIdentity("frostlamp",OLD),newPool=aiLateGamePoolIdentity("frostlamp",NEW);
assert.equal(oldPool.poolHash,protocol.poolHash);assert.equal(newPool.poolHash,protocol.poolHash);
function exactGrantDelta(old:GameState,current:GameState):Grant[]{
 const expected=structuredClone(old),grants:Grant[]=[];expected.contentVersion=NEW;
 for(const p of expected.players){
   if(!isTarget(p.heroId))continue;
   const id=p.heroId,delta=ARMOR[id]-previous[id],before=p.armor;p.armor+=delta;
   grants.push({seat:p.id,heroId:id,old:before,new:p.armor,delta});
 }
 assert.deepEqual(current,expected);return grants;
}
const journal=arg("--journal"),rows:Row[]=[];writeFileSync(journal,"",{flag:"wx"});
function record(r:Row){rows.push(r);appendFileSync(journal,JSON.stringify(r)+"\n");}
for(const x of initial){
 const old=createLobbyGame(x.seed,undefined,F,OLD),now=createLobbyGame(x.seed,undefined,F,NEW);
 assert.equal(hash(old),hash(parent.createLobbyGame(x.seed,undefined,F,OLD)));assert.deepEqual(deal(now),deal(old));assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(now))));
 record({kind:"initial",...x,grants:exactGrantDelta(old,now)});
}
for(const c of schedule){
 let old=createHeadlessLobbyGame(c.seed,undefined,F,OLD),now=createHeadlessLobbyGame(c.seed,undefined,F,NEW),baseline:GameState=parent.createHeadlessLobbyGame(c.seed,undefined,F,OLD);
 assert.equal(hash(old),hash(baseline));assert.deepEqual(old.players.map(p=>p.heroId),c.assigned);assert.deepEqual(now.players.map(p=>p.heroId),c.assigned);
 const grants=exactGrantDelta(old,now);
 let oldPhases=0,newPhases=0,oldParentParity=0,oldSaves=0,newSaves=0,unaffectedParity=0;
 const a=createHash("sha256").update(hash(old)),b=createHash("sha256").update(hash(now));
 while((old.phase!=="gameOver"||now.phase!=="gameOver")&&Math.max(oldPhases,newPhases)<80){
   if(old.phase!=="gameOver"){old=advanceHeadlessGame(old);baseline=parent.advanceHeadlessGame(baseline);assert.equal(hash(old),hash(baseline));oldPhases++;oldParentParity++;assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(old))));oldSaves++;a.update(hash(old));}
   if(now.phase!=="gameOver"){now=advanceHeadlessGame(now);newPhases++;assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(now))));newSaves++;b.update(hash(now));}
   if(!grants.length){assert.equal(hash({...now,contentVersion:OLD}),hash(old),"unaffected trajectory drift");unaffectedParity++;}
 }
 assert.equal(old.phase,"gameOver");assert.equal(now.phase,"gameOver");assert.equal(baseline.phase,"gameOver");
 record({kind:"pair",...c,grants,oldPhases,newPhases,oldParentParity,oldSaves,newSaves,unaffectedParity,oldHash:a.digest("hex"),newHash:b.digest("hex")});
 console.error(c.seed,c.stratum,oldPhases,newPhases,grants.map(g=>[g.seat,g.heroId,g.delta]));
}
const summary=summarize(rows);writeFileSync(arg("--report"),JSON.stringify({spec,oldPool,newPool,manifestSha256:sha(manifest),rawSha256:sha(readFileSync(journal)),summary},null,2)+"\n");console.log(JSON.stringify(summary,null,2));
