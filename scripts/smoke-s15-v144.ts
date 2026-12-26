/** Rule-only paired smoke, never an AI strength comparison. Frozen fresh seeds. */
import {createHash} from "node:crypto";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGame} from "../lib/game/engine.ts";
import {getMinionDefinition,rosterRotationEligibility} from "../lib/game/content.ts";
import {S15_V143_ROSTER_VERSION} from "../lib/game/s15-rotation-v143.ts";
import {S15_V144_ROSTER_VERSION} from "../lib/game/s15-rotation-v144.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
import type {GameState} from "../lib/game/types.ts";
const range={startSeed:102730001,seeds:16};
const old=S15_V143_ROSTER_VERSION,updated=S15_V144_ROSTER_VERSION;
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const check=(ok:unknown,msg:string)=>{if(!ok)throw Error(msg);};
assertAiBenchmarkSeedAccess(range);
const identity=aiLateGamePoolIdentity("frostlamp",updated);
check(identity.poolHash===aiLateGamePoolIdentity("frostlamp",old).poolHash,"unexpected card pool change");
const normalized=(s:GameState)=>({...s,contentVersion:old});
const missionOwned=(s:GameState)=>s.players.flatMap(p=>[...p.board,...p.hand].flatMap(c=>{
  if(c.kind!=="minion"||!getMinionDefinition(c.definitionId).mission)return [];
  return [{seat:p.id,id:c.instanceId,definitionId:c.definitionId,golden:c.golden,counters:c.effectCounters??{}}];
}));
const rows=[];
for(let seed=range.startSeed;seed<range.startSeed+range.seeds;seed++){
  let a=createAiLateGameBenchmarkGame("frostlamp",seed,old);
  let b=createAiLateGameBenchmarkGame("frostlamp",seed,updated);
  let aSteps=0,bSteps=0,equalPhases=0;
  const ah=createHash("sha256"),bh=createHash("sha256");
  let firstDifference:null|{phase:number;round:number;before:unknown;old:unknown;updated:unknown}=null;
  const goldenOwners=new Set<string>();
  const excluded=rosterRotationEligibility(updated).poolExcluded;
  check(hash(normalized(a))===hash(normalized(b)),"initial state changed");
  while((a.phase!=="gameOver"||b.phase!=="gameOver")&&Math.max(aSteps,bSteps)<80){
    const before=missionOwned(b);
    if(a.phase!=="gameOver"){a=advanceHeadlessGame(a);aSteps++;ah.update(JSON.stringify(a)+"\n");}
    if(b.phase!=="gameOver"){b=advanceHeadlessGame(b);bSteps++;bh.update(JSON.stringify(b)+"\n");}
    check(!excluded.some(id=>Object.hasOwn(b.pool,id)),"retired card in pool");
    const after=missionOwned(b);
    for(const m of after)if(m.golden)goldenOwners.add(m.seat+"/"+m.id);
    if(!firstDifference){
      if(hash(normalized(a))===hash(normalized(b)))equalPhases++;
      else firstDifference={phase:bSteps,round:b.round,before,old:missionOwned(a),updated:after};
    }
  }
  check(a.phase==="gameOver"&&b.phase==="gameOver","truncated "+seed);
  rows.push({seed,oldPhases:aSteps,updatedPhases:bSteps,equalPhases,oldSha256:ah.digest("hex"),updatedSha256:bh.digest("hex"),
    firstDifference,goldenMissionOwned:goldenOwners.size});
  console.error(seed,aSteps,bSteps,equalPhases,firstDifference?.phase??"equal",goldenOwners.size);
}
console.log(JSON.stringify({range,identity,completedPairs:rows.length,firstDifferences:rows.filter(r=>r.firstDifference).length,
  oldPhases:rows.reduce((n,r)=>n+r.oldPhases,0),updatedPhases:rows.reduce((n,r)=>n+r.updatedPhases,0),
  identicalPrefixPhases:rows.reduce((n,r)=>n+r.equalPhases,0),goldenMissionOwned:rows.reduce((n,r)=>n+r.goldenMissionOwned,0),rows,
  scope:"Observed same-roster full-lobby v143/v144 rule smoke. Golden ownership snapshots do not prove a natural Triple, and post-divergence rankings are not AI strength evidence."},null,2));
