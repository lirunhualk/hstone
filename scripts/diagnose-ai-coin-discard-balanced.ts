/** Frozen same-pool conditional diagnostic: actual held Coin cast versus
 * currently legal native Bandit alternative. No policy, counterfactual, or
 * winner-based seed selection. The public tribe screen is initialization only. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {aiLateGamePoolIdentity,createAiLateGameBenchmarkGame} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGameWithCoinDiscardDiagnostics,type AiCoinDiscardSeatRound} from "../lib/game/engine.ts";
import {S15_V159_ROSTER_VERSION} from "../lib/game/s15-rotation-v159.ts";
import {BALANCED_TRIBES,summarizeTribes,type InitialTribeRow} from "./select-balanced-tribe-seeds.ts";
const P={blockStart:102990001,blockSize:10000,candidateCount:256,salt:"coin-discard-conditional-r164-20261227-v1",selectedCount:48,maxPhases:80,lateRound:9,healthyLife:16,minGemCapacity:2,minIndependentGames:8,minProfiles:4};
const hash=(v:unknown)=>createHash("sha256").update(JSON.stringify(v)).digest("hex");
const sha=(path:string)=>createHash("sha256").update(readFileSync(path)).digest("hex");
function check(v:unknown,m:string):asserts v{if(!v)throw Error(m);}
function arg(k:string):string{const i=process.argv.indexOf(k);check(i>=0&&!!process.argv[i+1],"missing "+k);return process.argv[i+1];}
const protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
check(hash(protocol.spec)===hash(P),"frozen spec drift");
const base=resolve(arg("--baseline-dir"));
for(const [p,h] of Object.entries(protocol.candidateFilesSha256))check(sha(p)===h,"candidate drift "+p);
for(const [p,h] of Object.entries(protocol.baselineFilesSha256))check(sha(resolve(base,p))===h,"baseline drift "+p);
const old=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href);
const oldBench=await import(pathToFileURL(resolve(base,"scripts/benchmark-ai-late-game.ts")).href);
const oldLedger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href);
const oldSelector=await import(pathToFileURL(resolve(base,"scripts/select-balanced-tribe-seeds.ts")).href);
oldLedger.assertAiBenchmarkSeedAccess({startSeed:P.blockStart,seeds:P.blockSize});
const pool=aiLateGamePoolIdentity("frostlamp",S15_V159_ROSTER_VERSION);
check(pool.poolHash===protocol.poolHash&&oldBench.aiLateGamePoolIdentity("frostlamp",S15_V159_ROSTER_VERSION).poolHash===pool.poolHash,"same live pool");
// Hash-spaced initialization in the entire independently retired envelope;
// no outcome is inspected. Persist the initial rows even on a gate failure.
const candidates:InitialTribeRow[]=(oldSelector.hashedCandidateSeeds(P) as number[]).map(seed=>{
  return {seed,activeTribes:[...oldBench.createAiLateGameBenchmarkGame("frostlamp",seed,S15_V159_ROSTER_VERSION).activeTribes]};
});
const eligible=candidates.filter(r=>r.activeTribes.includes("quilboar")&&r.activeTribes.length===5&&new Set(r.activeTribes).size===5&&r.activeTribes.every(t=>(BALANCED_TRIBES as readonly string[]).includes(t)));
const otherTribes=BALANCED_TRIBES.filter(t=>t!=="quilboar");
const otherPairs=otherTribes.flatMap((a,i)=>otherTribes.slice(i+1).map(b=>[a,b] as const));
const available=[...eligible],selected:InitialTribeRow[]=[],counts=new Map<string,number>(),pairs=new Map<string,number>();
for(let k=1;k<=P.selectedCount&&available.length;k++){
  let bi=-1,bm=Infinity,bp=Infinity;
  for(const [i,r] of available.entries()){
    const m=otherTribes.reduce((n,t)=>n+(9*((counts.get(t)??0)+Number(r.activeTribes.includes(t)))-4*k)**2,0);
    const p=otherPairs.reduce((n,[a,b])=>n+(6*((pairs.get(a+"|"+b)??0)+Number(r.activeTribes.includes(a)&&r.activeTribes.includes(b)))-k)**2,0);
    if(m<bm||m===bm&&p<bp){bi=i;bm=m;bp=p;}
  }
  const [r]=available.splice(bi,1);selected.push(r);
  for(const t of otherTribes)if(r.activeTribes.includes(t))counts.set(t,(counts.get(t)??0)+1);
  for(const [a,b] of otherPairs)if(r.activeTribes.includes(a)&&r.activeTribes.includes(b))pairs.set(a+"|"+b,(pairs.get(a+"|"+b)??0)+1);
}
const maxMarginalDeviation=Math.max(...otherTribes.map(t=>Math.abs((counts.get(t)??0)-4*P.selectedCount/9)));
const passed=selected.length===P.selectedCount&&maxMarginalDeviation<=2;
const manifest={spec:P,onlyPublicInitialTribes:true,playedGames:0,candidates,eligibleCount:eligible.length,selected,pool,maxMarginalDeviation,passed,selectedSummary:summarizeTribes(selected)};
writeFileSync(arg("--manifest"),JSON.stringify(manifest,null,2)+"\n",{flag:"wx"});
check(passed,"hashed public tribe selection gate failed; retire entire envelope, no outcome games");
const journal=arg("--journal");writeFileSync(journal,"",{flag:"wx"});
type Game={seed:number;phases:number;formalTurns:number;lateTurns:number;shadowCasts:number;initialBanditTurns:number;endBanditTurns:number;rows:AiCoinDiscardSeatRound[];trajectorySha256:string};
const games:Game[]=[];
for(const initial of selected){
  const seed=initial.seed;
  let s=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V159_ROSTER_VERSION),phases=0,formalTurns=0,lateTurns=0,shadowCasts=0,initialBanditTurns=0,endBanditTurns=0;
  check(hash(s)===hash(oldBench.createAiLateGameBenchmarkGame("frostlamp",seed,S15_V159_ROSTER_VERSION)),"initial mismatch");
  check(s.activeTribes.includes("quilboar"),"wrong initial tribe");
  const digest=createHash("sha256").update(hash(s)),rows:AiCoinDiscardSeatRound[]=[];
  while(s.phase!=="gameOver"&&phases<P.maxPhases){
    const next=advanceHeadlessGameWithCoinDiscardDiagnostics(s,row=>{
      if(row.seat==="player-0"){shadowCasts+=row.casts.length;return;}
      formalTurns++;if(row.round>=P.lateRound)lateTurns++;
      if(row.initialBanditIds.length)initialBanditTurns++;
      if(row.endBanditIds.length)endBanditTurns++;
      if(row.casts.length||row.initialBanditIds.length||row.endBanditIds.length)rows.push(row);
    });
    check(hash(next)===hash(old.advanceHeadlessGame(s)),"deployed baseline drift "+seed+"/"+phases);
    s=next;phases++;digest.update(hash(s));
  }
  check(s.phase==="gameOver","truncated "+seed);
  const result={seed,phases,formalTurns,lateTurns,shadowCasts,initialBanditTurns,endBanditTurns,rows,trajectorySha256:digest.digest("hex")};
  games.push(result);appendFileSync(journal,JSON.stringify(result)+"\n");
  console.error("complete",seed,phases,rows.reduce((n,r)=>n+r.casts.length,0));
}
const casts=games.flatMap(g=>g.rows.flatMap(r=>r.casts.map(c=>({...c,seed:g.seed,seat:r.seat,profile:r.profile,round:r.round}))));
const ids=new Set<string>();
for(const c of casts){
  const id=[c.seed,c.seat,c.coinId].join("/");
  check(!ids.has(id),"same physical Coin cast twice "+id);ids.add(id);
  check(c.handSize>=1&&c.handSize<=10&&c.castsAfter>c.castsBefore,"invalid real cast");
  check(new Set(c.sources.map(s=>s.id)).size===c.sources.length,"duplicated physical source");
  for(const src of c.sources)check(src.gemCapacity===Math.min(src.golden?6:3,11-c.handSize),"bad actual capacity");
}
const coHeld=casts.filter(c=>c.sources.length);
const legal=coHeld.filter(c=>c.sources.some(s=>s.usable&&s.affordable&&s.legalCoin));
const late=legal.filter(c=>c.round>=P.lateRound);
const strict=late.filter(c=>c.health+c.armor>=P.healthyLife&&c.aliveTargetCount>0&&c.goldAfter-c.goldBefore===2&&c.maxGoldBefore===c.maxGoldAfter&&c.castsAfter-c.castsBefore===1&&c.sources.some(s=>s.usable&&s.affordable&&s.legalCoin&&s.gemCapacity>=P.minGemCapacity));
const count=(rows:typeof casts)=>({casts:rows.length,games:new Set(rows.map(r=>r.seed)).size,profiles:[...new Set(rows.map(r=>r.profile))].sort()});
const statistics={cast:count(casts),coHeld:count(coHeld),legal:count(legal),late:count(late),strict:count(strict),lateWithExistingOrdinaryGem:count(late.filter(c=>c.ordinaryGemCount>0)),
  lateWithNoOrdinaryGem:count(late.filter(c=>c.ordinaryGemCount===0))};
const sufficient=statistics.strict.games>=P.minIndependentGames&&statistics.strict.profiles.length>=P.minProfiles;
const summary={protocol:protocol.protocol,spec:P,pool,initialized:candidates.length,eligibleInitialized:eligible.length,maxMarginalDeviation,completed:games.length,
  phases:games.reduce((n,g)=>n+g.phases,0),formalTurns:games.reduce((n,g)=>n+g.formalTurns,0),lateTurns:games.reduce((n,g)=>n+g.lateTurns,0),
  shadowCastsExcluded:games.reduce((n,g)=>n+g.shadowCasts,0),initialBanditTurns:games.reduce((n,g)=>n+g.initialBanditTurns,0),endBanditTurns:games.reduce((n,g)=>n+g.endBanditTurns,0),
  statistics,sufficientForSeparateCandidateStudy:sufficient,formalPolicyChanged:false,coHeld,strict,rawSha256:sha(journal),manifestSha256:sha(arg("--manifest")),
  trajectories:games.map(({seed,phases,trajectorySha256})=>({seed,phases,trajectorySha256}))};
writeFileSync(arg("--report"),JSON.stringify(summary,null,2)+"\n");
