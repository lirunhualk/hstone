/** Preregistered paired native Hero lobby and save audit; no policy or balance promotion. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {createLobbyGame,createHeadlessLobbyGame,advanceHeadlessGame,type GameState} from "../lib/game/engine.ts";
import {aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID} from "../lib/game/frostlamp-season.ts";
import {S15_V181_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v181.ts";
import {S15_V182_ROSTER_VERSION as NEW} from "../lib/game/s15-rotation-v182.ts";
const spec={blockStart:103473001,blockSize:2000,salt:"r208-v182-pirate-hero-lobby-v2",candidateCount:2000},initialCount=96,unconditionalCount=4,targetedPirateCount=4,targetedOtherCount=4;
const banned=["hero-sindragosa","hero-millhouse-manastorm"];
const sha=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex"),hash=(x:unknown)=>sha(JSON.stringify(x));
function arg(k:string){const i=process.argv.indexOf(k);assert.ok(i>=0&&process.argv[i+1],k);return process.argv[i+1];}
const base=resolve(arg("--baseline-dir")),selector=await import(pathToFileURL(resolve(base,"scripts/select-balanced-tribe-seeds.ts")).href),ledger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href);
ledger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});
const parent=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href);
function getDeal(s:GameState){
 assert.ok(s.pendingInteraction?.kind==="heroChoice");
 const options=s.pendingInteraction.optionIds,ai=s.players.slice(1).map(p=>p.heroId);
 assert.equal(options.length,4);assert.equal(ai.length,7);assert.ok(ai.every(id=>typeof id==="string"));const all=[...options,...ai as string[]];assert.equal(new Set(all).size,11);
 return {options,ai:ai as string[]};
}
type Initial={seed:number;pirate:boolean;oldOptions:string[];oldAi:string[]};
const initial:Initial[]=[];
for(const seed of (selector.hashedCandidateSeeds(spec) as number[]).slice(0,initialCount)){
 const s:GameState=parent.createLobbyGame(seed,undefined,FROSTLAMP_SEASON_ID,OLD),deal=getDeal(s);
 initial.push({seed,pirate:s.activeTribes.includes("pirate"),oldOptions:deal.options,oldAi:deal.ai});
}
type Scheduled={seed:number;stratum:"unconditional"|"pirate-prior-assigned"|"nonpirate";pirate:boolean};
const schedule:Scheduled[]=initial.slice(0,unconditionalCount).map(x=>({seed:x.seed,stratum:"unconditional",pirate:x.pirate}));
for(const x of initial.slice(unconditionalCount).filter(x=>x.pirate&&[x.oldOptions[0],...x.oldAi].some(id=>banned.includes(id))).slice(0,targetedPirateCount))schedule.push({seed:x.seed,stratum:"pirate-prior-assigned",pirate:true});
for(const x of initial.slice(unconditionalCount).filter(x=>!x.pirate).slice(0,targetedOtherCount))schedule.push({seed:x.seed,stratum:"nonpirate",pirate:false});
assert.equal(schedule.length,unconditionalCount+targetedPirateCount+targetedOtherCount);
const manifestObject={spec,initialCount,unconditionalCount,targetedPirateCount,targetedOtherCount,initial,schedule,playedGames:0,maxPhases:80};
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify(manifestObject,null,2)+"\n",{flag:"wx"});process.exit(0);}
type DealRow={seed:number;pirate:boolean;oldOptions:string[];oldAi:string[];newOptions:string[];newAi:string[];nonPirateExact:boolean};
type PairRow=Scheduled&{oldPhases:number;newPhases:number;parentParity:number;oldSaves:number;newSaves:number;nonPirateParity:number;oldHash:string;newHash:string;oldHeroIds:string[];newHeroIds:string[]};
type Row={kind:"initial";data:DealRow}|{kind:"pair";data:PairRow};
function summarize(rows:Row[]){
 const deals=rows.filter(x=>x.kind==="initial").map(x=>x.data),pairs=rows.filter(x=>x.kind==="pair").map(x=>x.data);assert.deepEqual(deals.map(x=>x.seed),initial.map(x=>x.seed));assert.deepEqual(pairs.map(x=>x.seed),schedule.map(x=>x.seed));
 const summary={initialDeals:deals.length,initialPirateDeals:0,oldPirateBannedOptions:0,oldPirateBannedAi:0,newPirateBannedOptions:0,newPirateBannedAi:0,nonPirateExact:0,oldNonPirateBannedSlots:0,newNonPirateBannedSlots:0,oldPirateByHero:{} as Record<string,number>,newPirateByHero:{} as Record<string,number>,oldPirateByAiSeat:{} as Record<string,number>,newPirateByAiSeat:{} as Record<string,number>,gamePairs:pairs.length,oldPhases:0,newPhases:0,oldParentParity:0,newSaveChecks:0,oldSaveChecks:0,nonPiratePhaseParity:0,oldPirateAssigned:0,newPirateAssigned:0,promotion:false};
 for(const row of deals){assert.equal(new Set([...row.newOptions,...row.newAi]).size,11);if(row.pirate){
  summary.initialPirateDeals++;
  for(const id of banned){for(const x of [...row.oldOptions,...row.oldAi])if(x===id)summary.oldPirateByHero[id]=(summary.oldPirateByHero[id]??0)+1;for(const x of [...row.newOptions,...row.newAi])if(x===id)summary.newPirateByHero[id]=(summary.newPirateByHero[id]??0)+1;}
  summary.oldPirateBannedOptions+=row.oldOptions.filter(id=>banned.includes(id)).length;summary.oldPirateBannedAi+=row.oldAi.filter(id=>banned.includes(id)).length;
  summary.newPirateBannedOptions+=row.newOptions.filter(id=>banned.includes(id)).length;summary.newPirateBannedAi+=row.newAi.filter(id=>banned.includes(id)).length;
  for(const [seat,id] of row.oldAi.entries())if(banned.includes(id))summary.oldPirateByAiSeat[seat+1]=(summary.oldPirateByAiSeat[seat+1]??0)+1;
  for(const [seat,id] of row.newAi.entries())if(banned.includes(id))summary.newPirateByAiSeat[seat+1]=(summary.newPirateByAiSeat[seat+1]??0)+1;
 }else{assert.ok(row.nonPirateExact);summary.nonPirateExact++;summary.oldNonPirateBannedSlots+=[...row.oldOptions,...row.oldAi].filter(id=>banned.includes(id)).length;summary.newNonPirateBannedSlots+=[...row.newOptions,...row.newAi].filter(id=>banned.includes(id)).length;}}
 for(const p of pairs){assert.equal(p.parentParity,p.oldPhases);assert.equal(p.oldSaves,p.oldPhases);assert.equal(p.newSaves,p.newPhases);summary.oldPhases+=p.oldPhases;summary.newPhases+=p.newPhases;summary.oldParentParity+=p.parentParity;summary.oldSaveChecks+=p.oldSaves;summary.newSaveChecks+=p.newSaves;summary.nonPiratePhaseParity+=p.nonPirateParity;if(p.pirate){summary.oldPirateAssigned+=p.oldHeroIds.filter(id=>banned.includes(id)).length;summary.newPirateAssigned+=p.newHeroIds.filter(id=>banned.includes(id)).length;}else{assert.equal(p.oldPhases,p.newPhases);assert.equal(p.oldPhases,p.nonPirateParity);}}
 assert.ok(summary.oldPirateBannedAi>0&&summary.oldPirateBannedOptions>0&&summary.oldPirateAssigned>0);assert.equal(summary.newPirateBannedAi,0);assert.equal(summary.newPirateBannedOptions,0);assert.equal(summary.newPirateAssigned,0);assert.ok(summary.oldNonPirateBannedSlots>0);assert.equal(summary.oldNonPirateBannedSlots,summary.newNonPirateBannedSlots);
 return summary;
}
const manifest=readFileSync(arg("--manifest")),protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));assert.deepEqual(JSON.parse(manifest.toString()),manifestObject);assert.equal(sha(manifest),protocol.manifestSha256);
if(process.argv.includes("--verify")){
 const raw=gunzipSync(readFileSync(arg("--archive"))),report=JSON.parse(readFileSync(arg("--report"),"utf8"));assert.equal(sha(raw),report.rawSha256);assert.deepEqual(summarize(raw.toString().trim().split("\n").map(l=>JSON.parse(l))),report.summary);console.log("verified without replay");process.exit(0);
}
for(const [f,h] of Object.entries(protocol.candidateFilesSha256))assert.equal(sha(readFileSync(f)),h,"candidate drift "+f);
for(const [f,h] of Object.entries(protocol.baselineFilesSha256))assert.equal(sha(readFileSync(resolve(base,f))),h,"parent drift "+f);
const oldPool=aiLateGamePoolIdentity("frostlamp",OLD),newPool=aiLateGamePoolIdentity("frostlamp",NEW);assert.equal(oldPool.poolHash,protocol.poolHash);assert.equal(newPool.poolHash,protocol.poolHash);
const journal=arg("--journal"),rows:Row[]=[];writeFileSync(journal,"",{flag:"wx"});
function record(row:Row){rows.push(row);appendFileSync(journal,JSON.stringify(row)+"\n");}
function compareVersions(a:GameState,b:GameState){return hash({...a,contentVersion:OLD})===hash(b);}
for(const x of initial){
 const old=createLobbyGame(x.seed,undefined,FROSTLAMP_SEASON_ID,OLD),current=createLobbyGame(x.seed,undefined,FROSTLAMP_SEASON_ID,NEW);
 assert.equal(hash(old),hash(parent.createLobbyGame(x.seed,undefined,FROSTLAMP_SEASON_ID,OLD)));assert.deepEqual(current.activeTribes,old.activeTribes);
 const deal=getDeal(current);assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(current))));
 if(x.pirate)assert.ok(![...deal.options,...deal.ai].some(id=>banned.includes(id)));else assert.ok(compareVersions(current,old));
 record({kind:"initial",data:{...x,newOptions:deal.options,newAi:deal.ai,nonPirateExact:!x.pirate&&compareVersions(current,old)}});
}
for(const choice of schedule){
 let old=createHeadlessLobbyGame(choice.seed,undefined,FROSTLAMP_SEASON_ID,OLD),current=createHeadlessLobbyGame(choice.seed,undefined,FROSTLAMP_SEASON_ID,NEW),baseline:GameState=parent.createHeadlessLobbyGame(choice.seed,undefined,FROSTLAMP_SEASON_ID,OLD);
 assert.equal(hash(old),hash(baseline));assert.deepEqual(current.activeTribes,old.activeTribes);
 const oldHeroIds=old.players.map(p=>p.heroId??""),newHeroIds=current.players.map(p=>p.heroId??"");assert.ok(oldHeroIds.every(Boolean)&&newHeroIds.every(Boolean));if(choice.pirate)assert.ok(!newHeroIds.some(id=>banned.includes(id)));else assert.ok(compareVersions(current,old));
 let oldPhases=0,newPhases=0,parentParity=0,oldSaves=0,newSaves=0,nonPirateParity=0;
 const oldHash=createHash("sha256").update(hash(old)),newHash=createHash("sha256").update(hash(current));
 while((old.phase!=="gameOver"||current.phase!=="gameOver")&&Math.max(oldPhases,newPhases)<80){
  if(old.phase!=="gameOver"){old=advanceHeadlessGame(old);baseline=parent.advanceHeadlessGame(baseline);assert.equal(hash(old),hash(baseline));oldPhases++;parentParity++;assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(old))));oldSaves++;oldHash.update(hash(old));}
  if(current.phase!=="gameOver"){current=advanceHeadlessGame(current);newPhases++;assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(current))));newSaves++;newHash.update(hash(current));assert.deepEqual(current.players.map(p=>p.heroId),newHeroIds);}
  if(!choice.pirate){assert.ok(compareVersions(current,old));nonPirateParity++;}
 }
 assert.equal(old.phase,"gameOver");assert.equal(current.phase,"gameOver");assert.equal(baseline.phase,"gameOver");
 record({kind:"pair",data:{...choice,oldPhases,newPhases,parentParity,oldSaves,newSaves,nonPirateParity,oldHash:oldHash.digest("hex"),newHash:newHash.digest("hex"),oldHeroIds,newHeroIds}});
 console.error(choice.seed,choice.stratum,oldPhases,newPhases,oldHeroIds.filter(id=>banned.includes(id)),newHeroIds.filter(id=>banned.includes(id)));
}
const summary=summarize(rows);writeFileSync(arg("--report"),JSON.stringify({spec,oldPool,newPool,manifestSha256:sha(manifest),rawSha256:sha(readFileSync(journal)),summary},null,2)+"\n");console.log(JSON.stringify(summary,null,2));
