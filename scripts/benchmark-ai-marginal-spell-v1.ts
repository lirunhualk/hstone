/** Frozen same-pool seven-physical-seat development screen; no live promotion. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync,readdirSync} from "node:fs";
import {gzipSync,gunzipSync} from "node:zlib";
import {advanceHeadlessGame,advanceHeadlessGameWithMarginalSpellDevelopment,type AiMarginalSpellReceipt,type GameState} from "../lib/game/engine.ts";
import {AI_POLICY_VERSION,getAiStrategyProfile} from "../lib/game/ai.ts";
import {S15_V163_ROSTER_VERSION} from "../lib/game/s15-rotation-v163.ts";
import {aiLateGamePoolIdentity,createAiLateGameBenchmarkGame} from "./benchmark-ai-late-game.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
import {assessTieAwareDeployment,competitionRankGroups,type ArmOutcome} from "./ai-tie-rank-bounds.ts";
const P={startSeed:103100001,seeds:16,maxPhases:80,roster:S15_V163_ROSTER_VERSION,scope:"seven separate one-seat interventions; player-0 never treated",minChangedGames:12,minChangedProfiles:4} as const;
const sha=(v:string|Buffer)=>createHash("sha256").update(v).digest("hex");
const digest=(v:unknown)=>sha(JSON.stringify(v));
function check(v:unknown,m:string):asserts v{if(!v)throw Error(m);}
const pool=()=>aiLateGamePoolIdentity("frostlamp",P.roster);
function sources(){
  const h=createHash("sha256");
  for(const path of readdirSync("lib/game",{recursive:true,encoding:"utf8"}).filter(p=>/\.(ts|json)$/.test(p)).sort())
    h.update(path).update("\0").update(readFileSync("lib/game/"+path));
  return {game:h.digest("hex"),benchmark:sha(readFileSync("scripts/benchmark-ai-marginal-spell-v1.ts")),
    engine:sha(readFileSync("lib/game/engine.ts")),setup:sha(readFileSync("scripts/benchmark-ai-late-game.ts")),
    rank:sha(readFileSync("scripts/ai-tie-rank-bounds.ts")),tests:sha(readFileSync("tests/ai-late-game.test.ts"))};
}
type Arm=ArmOutcome&{phases:number;parity:number;trajectorySha256:string;rows:AiMarginalSpellReceipt[]};
type Seed={seed:number;baseline:Arm;substitutions:(Arm&{seat:number;identicalNoChangeProven:boolean})[]};
function runArm(seed:number,seat:number|null):Arm{
  let s=createAiLateGameBenchmarkGame("frostlamp",seed,P.roster),phases=0,parity=0;
  const rows:AiMarginalSpellReceipt[]=[];
  const trajectory=createHash("sha256").update(digest(s));
  while(s.phase!=="gameOver"&&phases<P.maxPhases){
    const next=advanceHeadlessGameWithMarginalSpellDevelopment(s,seat===null?null:"player-"+seat,seat!==null,r=>{
      check(r.seat!=="player-0"&&(seat===null||r.seat==="player-"+seat),"seat contamination");
      check(r.round>=9&&r.tier>=4&&r.gold+r.refund<r.minionCost+r.spellCost&&
        r.spellEfficiency>=1.15*r.marginalEfficiency&&r.printedStats>0,"receipt boundary");
      if(seat===null)check(r.purchased==="minion","baseline treatment");
      rows.push(r);
    });
    if(seat===null){
      check(digest(next)===digest(advanceHeadlessGame(s)),"baseline observation drift "+seed+"/"+phases);
      parity++;
    }
    s=next;phases++;trajectory.update(digest(s));
  }
  const placements=s.players.map(p=>p.placement??null),finished=s.phase==="gameOver";
  if(finished)competitionRankGroups(placements);
  return {status:finished?"finished":"truncated",placements,actualChanges:rows.filter(r=>r.purchased==="spell").length,
    phases,parity,trajectorySha256:trajectory.digest("hex"),rows};
}
function summarize(games:Seed[]){
  check(games.length===P.seeds,"seed count");
  const baseline=games.flatMap(g=>g.baseline.rows),changed=games.flatMap(g=>g.substitutions.flatMap(a=>a.rows.filter(r=>r.purchased==="spell")));
  for(const [i,g] of games.entries()){
    check(g.seed===P.startSeed+i&&g.baseline.phases===g.baseline.parity&&g.substitutions.length===7,"seed contract");
    for(const [j,a] of g.substitutions.entries()){
      check(a.seat===j+1&&a.rows.every(r=>r.seat==="player-"+a.seat),"seat identity");
      check(a.actualChanges===a.rows.filter(r=>r.purchased==="spell").length,"change count");
      if(a.actualChanges===0)check(a.identicalNoChangeProven&&a.trajectorySha256===g.baseline.trajectorySha256,"non-exposed trajectory drift");
    }
  }
  const gates=assessTieAwareDeployment(games,games.map(g=>g.seed));
  const changedGames=games.filter(g=>g.substitutions.some(a=>a.actualChanges>0)).length;
  const profiles=[...new Set(changed.map(r=>r.profile))].sort();
  const bySeat=Object.fromEntries(Array.from({length:7},(_,i)=>{
    const seat="player-"+(i+1),b=baseline.filter(r=>r.seat===seat),c=changed.filter(r=>r.seat===seat);
    return [seat,{profile:getAiStrategyProfile(seat).id,baselinePurchases:b.length,baselineRetained:b.filter(r=>r.minionRetained).length,
      candidatePurchases:c.length,actualSpellCasts:c.filter(r=>r.spellCast).length}];
  }));
  return {policy:AI_POLICY_VERSION,protocol:P,pool:pool(),baselineGames:games.length,baselinePhaseParity:games.reduce((n,g)=>n+g.baseline.parity,0),
    baselineReplacementPurchases:baseline.length,baselineReplacementRetained:baseline.filter(r=>r.minionRetained).length,
    candidateSpellPurchases:changed.length,actualSpellCasts:changed.filter(r=>r.spellCast).length,
    changedGames,changedProfiles:profiles,bySeat,gates,exposureGate:changedGames>=P.minChangedGames&&profiles.length>=P.minChangedProfiles,
    promotion:false};
}
const args=process.argv.slice(2);
if(args[0]==="--freeze"){
  console.log(JSON.stringify({baseCommit:"da51132d55e087e43376b19151fdb680f02df117",protocol:P,source:sources(),pool:pool(),
    hypothesis:"When Gold plus immediate native sale refund cannot fund both a legal paid unpaired replacement and a legal printed permanent non-targeted warband stat spell, compare capped printed spell stat utility per Gold to the existing native net formation gain per cost net of sale refund, requiring 15% advantage. Preserve native choice if already prefers spell, any payable triple/magnetic, open slots, unsafe health, protected chain or early turns. Development only. No retuning on this interval. At least 12 changed seeds and 4 profiles plus favorable rank before any independent 100+ seed gate."},null,2));
}else if(args[0]==="--verify"){
  const raw=gunzipSync(readFileSync(args[1])),report=JSON.parse(readFileSync(args[2],"utf8"));
  check(sha(raw)===report.rawSha256&&sha(readFileSync(args[1]))===report.gzipSha256,"archive digest");
  check(digest(summarize(JSON.parse(raw.toString())))===digest(report.summary),"summary drift");console.log("verified without rerun");
}else{
  check(args.length===4,"protocol journal archive report");
  const protocolBytes=readFileSync(args[0]),protocol=JSON.parse(protocolBytes.toString());
  check(digest(protocol.protocol)===digest(P)&&digest(protocol.source)===digest(sources())&&digest(protocol.pool)===digest(pool()),"frozen drift");
  assertAiBenchmarkSeedAccess({startSeed:P.startSeed,seeds:P.seeds});
  writeFileSync(args[1],"",{flag:"wx"});const games:Seed[]=[];
  for(let seed=P.startSeed;seed<P.startSeed+P.seeds;seed++){
    const baseline=runArm(seed,null);
    const substitutions=Array.from({length:7},(_,i)=>{
      const seat=i+1,arm=runArm(seed,seat);
      return {...arm,seat,identicalNoChangeProven:arm.actualChanges===0&&arm.trajectorySha256===baseline.trajectorySha256&&arm.phases===baseline.phases};
    });
    const g={seed,baseline,substitutions};games.push(g);appendFileSync(args[1],JSON.stringify(g)+"\n");
    console.error("seed "+seed+" ("+games.length+"/"+P.seeds+")");
  }
  const raw=JSON.stringify(games),gz=gzipSync(raw,{level:9});
  const report={protocolSha256:sha(protocolBytes),rawSha256:sha(raw),gzipSha256:sha(gz),summary:summarize(games)};
  writeFileSync(args[2],gz);writeFileSync(args[3],JSON.stringify(report,null,2)+"\n");console.log(JSON.stringify(report.summary,null,2));
}
