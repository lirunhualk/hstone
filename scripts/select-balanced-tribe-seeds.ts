/** Initialization-only, pre-candidate sampling. Never runs a recruit or combat. */
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {LIVE_ROSTER_VERSION,type PlayableRosterVersion} from "../lib/game/content.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
import type {Tribe} from "../lib/game/types.ts";

export const BALANCED_TRIBES=Object.freeze(["beast","mech","demon","murloc","dragon","pirate","elemental","naga","quilboar","undead"] as const);
type BalancedTribe=typeof BALANCED_TRIBES[number];
export interface InitialTribeRow{seed:number;activeTribes:readonly Tribe[]}
export interface BalancedSeedRequest{blockStart:number;blockSize:number;salt:string;candidateCount:number;selectCount:number;rosterVersion?:PlayableRosterVersion}
const PAIRS=BALANCED_TRIBES.flatMap((a,i)=>BALANCED_TRIBES.slice(i+1).map(b=>[a,b] as const));
const pairKey=(a:BalancedTribe,b:BalancedTribe)=>a+"|"+b;
const validTribes=(r:InitialTribeRow)=>r.activeTribes.length===5&&new Set(r.activeTribes).size===5&&r.activeTribes.every(t=>(BALANCED_TRIBES as readonly Tribe[]).includes(t));

export function hashedCandidateSeeds({blockStart,blockSize,salt,candidateCount}:Omit<BalancedSeedRequest,"selectCount"|"rosterVersion">):number[]{
  if(!Number.isSafeInteger(blockStart)||blockStart<1||!Number.isSafeInteger(blockSize)||blockSize<=0||
    blockStart+blockSize-1>0xffffffff||!Number.isSafeInteger(candidateCount)||candidateCount<1||candidateCount>blockSize||!salt.trim()){
    throw new Error("invalid explicit fresh seed envelope");
  }
  // Refuse the entire envelope if any part overlaps a protected interval.
  assertAiBenchmarkSeedAccess({startSeed:blockStart,seeds:blockSize});
  const seen=new Set<number>();
  // A 64-bit rejection bound avoids modulo bias, including for odd block sizes.
  const span=BigInt(blockSize),limit=(BigInt(1)<<BigInt(64))/span*span;
  for(let index=0;seen.size<candidateCount&&index<candidateCount*100;index++){
    const hash=createHash("sha256").update("hstone-initial-tribe-v1\0"+salt+"\0"+blockStart+"\0"+blockSize+"\0"+index).digest();
    const value=hash.readBigUInt64BE(0);
    if(value>=limit)continue;
    seen.add(blockStart+Number(value%span));
  }
  if(seen.size!==candidateCount)throw new Error("insufficient unique hashed seeds");
  return [...seen];
}

export function summarizeTribes(rows:readonly InitialTribeRow[]){
  const marginal=Object.fromEntries(BALANCED_TRIBES.map(t=>[t,rows.filter(r=>r.activeTribes.includes(t)).length])) as Record<BalancedTribe,number>;
  const pairs=Object.fromEntries(PAIRS.map(([a,b])=>[pairKey(a,b),rows.filter(r=>r.activeTribes.includes(a)&&r.activeTribes.includes(b)).length]));
  return {size:rows.length,marginal,pairs,marginalRange:[Math.min(...Object.values(marginal)),Math.max(...Object.values(marginal))],pairRange:[Math.min(...Object.values(pairs)),Math.max(...Object.values(pairs))]};
}

/** Deterministic greedy lexicographic marginal/pair balance; selection never observes a game result. */
export function chooseBalancedInitialRows(candidateRows:readonly InitialTribeRow[],selectCount:number):InitialTribeRow[]{
  if(!Number.isSafeInteger(selectCount)||selectCount<2||selectCount%2!==0||
    new Set(candidateRows.map(r=>r.seed)).size!==candidateRows.length||candidateRows.some(r=>!Number.isSafeInteger(r.seed)||r.seed<1)){
    throw new Error("invalid selection or duplicate candidate seed");
  }
  const candidates=candidateRows.filter(validTribes);
  if(candidates.length<selectCount)throw new Error("insufficient five-tribe initializations");
  const selected:InitialTribeRow[]=[];
  const tribeCount=new Map<Tribe,number>(),pairCount=new Map<string,number>();
  for(let k=1;k<=selectCount;k++){
    let bestIndex=-1,bestMarginal=Infinity,bestPair=Infinity;
    for(let i=0;i<candidates.length;i++){
      const row=candidates[i];
      const marginal=BALANCED_TRIBES.reduce((sum,t)=>sum+(2*((tribeCount.get(t)??0)+Number(row.activeTribes.includes(t)))-k)**2,0);
      const pairs=PAIRS.reduce((sum,[a,b])=>sum+(9*((pairCount.get(pairKey(a,b))??0)+Number(row.activeTribes.includes(a)&&row.activeTribes.includes(b)))-2*k)**2,0);
      if(marginal<bestMarginal||(marginal===bestMarginal&&pairs<bestPair)){
        bestIndex=i;bestMarginal=marginal;bestPair=pairs;
      }
    }
    const [row]=candidates.splice(bestIndex,1);
    selected.push({seed:row.seed,activeTribes:[...row.activeTribes]});
    for(const t of row.activeTribes)tribeCount.set(t,(tribeCount.get(t)??0)+1);
    for(const [a,b] of PAIRS)if(row.activeTribes.includes(a)&&row.activeTribes.includes(b)){
      const k=pairKey(a,b);pairCount.set(k,(pairCount.get(k)??0)+1);
    }
  }
  const target=selectCount/2;
  const {marginal}=summarizeTribes(selected);
  if(Object.values(marginal).some(n=>Math.abs(n-target)>1))throw new Error("predeclared marginal balance ±1 failed; do not tune or execute matches");
  return selected;
}
export function selectBalancedTribeSeeds(request:BalancedSeedRequest){
  const {blockStart,blockSize,salt,candidateCount,selectCount}=request;
  const rosterVersion=request.rosterVersion??LIVE_ROSTER_VERSION;
  const seeds=hashedCandidateSeeds({blockStart,blockSize,salt,candidateCount});
  const candidateRows=seeds.map(seed=>{
    assertAiBenchmarkSeedAccess({startSeed:seed,seeds:1});
    // Deliberately read only the initial publicly advertised active tribes.
    const state=createAiLateGameBenchmarkGame("frostlamp",seed,rosterVersion);
    return {seed,activeTribes:[...state.activeTribes]};
  });
  const selected=chooseBalancedInitialRows(candidateRows,selectCount);
  return {
    protocol:"hstone-initial-tribe-v1",rules:aiLateGamePoolIdentity("frostlamp",rosterVersion),
    request:{blockStart,blockSize,salt,candidateCount,selectCount},
    onlyInitialPublicTribes:true,playedGames:0,
    excludedNonFive:candidateRows.filter(r=>!validTribes(r)).length,
    candidateSummary:summarizeTribes(candidateRows.filter(validTribes)),
    selectedSummary:summarizeTribes(selected),selected,candidateRows,
    scriptSha256:createHash("sha256").update(readFileSync(new URL(import.meta.url))).digest("hex"),
  };
}
if(import.meta.url===pathToFileURL(process.argv[1]??"").href){
  const args=process.argv.slice(2);
  const names=["--block-start","--block-size","--salt","--candidates","--select"] as const;
  if(args.length!==names.length*2||names.some(n=>args.filter((v,i)=>i%2===0&&v===n).length!==1))throw new Error("explicit block-start, block-size, salt, candidates and select required");
  const value=(n:typeof names[number])=>args[args.indexOf(n)+1];
  console.log(JSON.stringify(selectBalancedTribeSeeds({blockStart:Number(value("--block-start")),blockSize:Number(value("--block-size")),salt:value("--salt"),candidateCount:Number(value("--candidates")),selectCount:Number(value("--select"))}),null,2));
}
