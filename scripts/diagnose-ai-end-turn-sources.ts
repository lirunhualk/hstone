/** Observational actual end-turn source diagnostic. Retire whole seed envelope. */
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {LIVE_ROSTER_VERSION} from "../lib/game/content.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithEndTurnSourceDiagnostics,type AiEndTurnSourceRow,type AiEndTurnSourceEvent} from "../lib/game/engine.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {verifyBalancedSeedManifest} from "./verify-balanced-seed-manifest.ts";
const read=(key:string)=>{const i=process.argv.indexOf(key);if(i<0||i===process.argv.length-1)throw Error("required "+key);return process.argv[i+1];};
const hash=(s:string|Buffer)=>createHash("sha256").update(s).digest("hex");
const verified=verifyBalancedSeedManifest(readFileSync(read("--seed-manifest"),"utf8"),read("--manifest-sha256"),LIVE_ROSTER_VERSION);
type Row=AiEndTurnSourceRow&{seed:number};
const rows:Row[]=[],phases=[];
for(const seed of verified.schedule){
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,LIVE_ROSTER_VERSION);
  let phaseCount=0;const digest=createHash("sha256");
  for(;state.phase!=="gameOver"&&phaseCount<80;phaseCount++){
    const events:AiEndTurnSourceRow[]=[];
    const observed=advanceHeadlessGameWithEndTurnSourceDiagnostics(state,row=>events.push(row));
    const baseline=advanceHeadlessGame(state);
    const a=hash(JSON.stringify(observed)),b=hash(JSON.stringify(baseline));
    if(a!==b)throw Error("observer mutated actual state "+seed+"/"+phaseCount);
    digest.update(a);
    if(state.phase==="recruit"){
      const expected=state.players.filter(p=>p.alive&&!p.isHuman).map(p=>p.id).sort();
      if(JSON.stringify(events.map(r=>r.seat).sort())!==JSON.stringify(expected))throw Error("missing or duplicated recruit");
      for(const row of events.filter(r=>r.seat!=="player-0"&&r.round>=6))rows.push({seed,...row});
    }else if(events.length)throw Error("observer ran outside recruit");
    state=observed;
  }
  if(state.phase!=="gameOver")throw Error("truncated "+seed);
  phases.push({seed,phaseCount,trajectorySha256:digest.digest("hex")});
  console.error("end-turn sources seed "+seed+" complete");
}
type Observation={event:AiEndTurnSourceEvent;seed:number;round:number;seat:string};
function bucket(records:readonly Observation[]){
  const sum=(fn:(e:AiEndTurnSourceEvent)=>number)=>records.reduce((n,r)=>n+fn(r.event),0);
  return {events:records.length,seeds:new Set(records.map(r=>r.seed)).size,
    seatTurns:new Set(records.map(r=>[r.seed,r.round,r.seat].join("/"))).size,
    positiveStats:sum(e=>Number(e.stats>0)),negativeStats:sum(e=>Number(e.stats<0)),stats:sum(e=>e.stats),
    retained:sum(e=>e.retained.reduce((n,c)=>n+c.delta,0)),self:sum(e=>e.retained.filter(c=>c.id===e.hostId).reduce((n,c)=>n+c.delta,0)),
    added:sum(e=>e.added.reduce((n,c)=>n+c.stats,0)),removed:sum(e=>e.removed.reduce((n,c)=>n+c.stats,0)),
    handAdded:sum(e=>e.handAdded.length),handRemoved:sum(e=>e.handRemoved.length),hp:sum(e=>e.hp),gold:sum(e=>e.gold),
    pendingGold:sum(e=>e.pendingGold),maxGold:sum(e=>e.maxGold),tavernStats:sum(e=>e.tavernStats),queued:sum(e=>e.queued)};
}
const observations=rows.flatMap(r=>r.events.map(event=>({event,seed:r.seed,round:r.round,seat:r.seat})));
const key=(o:Observation)=>[o.event.kind,o.event.definitionId,o.event.mechanic].join("/");
function sources(records:Observation[]){
  const map=new Map<string,Observation[]>();
  for(const r of records){const k=key(r);const list=map.get(k)??[];list.push(r);map.set(k,list);}
  return Object.fromEntries([...map].map(([k,v])=>[k,bucket(v)] as const).sort((a,b)=>b[1].stats-a[1].stats||a[0].localeCompare(b[0])));
}
const stages=Object.fromEntries([[6,8],[9,11],[12,15],[16,80]].map(([lo,hi])=>{
  const subset=observations.filter(r=>r.round>=lo&&r.round<=hi);
  return [lo+"-"+hi,{n:rows.filter(r=>r.round>=lo&&r.round<=hi).length,...bucket(subset),sources:sources(subset)}];
}));
const source=Object.fromEntries(["../lib/game/engine.ts","./diagnose-ai-end-turn-sources.ts","./verify-balanced-seed-manifest.ts"].map(file=>[file,hash(readFileSync(new URL(file,import.meta.url)))]));
console.log(JSON.stringify({protocol:"actual-end-turn-sources-v1",rules:aiLateGamePoolIdentity("frostlamp"),manifestSha256:verified.manifestSha256,source,
  scope:"R6+ actual seats 1..7; observational, survivor-conditional; outer-source attribution includes child triggers; displayed stats less explicit temporary effects; no causal or promotion claim",
  completed:phases.length,phases,total:{n:rows.length,...bucket(observations)},sources:sources(observations),stages,rows}));
