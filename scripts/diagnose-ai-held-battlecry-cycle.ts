/** Independent natural recruit-stop diagnostic; never changes policy. */
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {LIVE_ROSTER_VERSION} from "../lib/game/content.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithHeldBattlecryCycleDiagnostics,type AiHeldBattlecryCycleRow} from "../lib/game/engine.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {verifyBalancedSeedManifest} from "./verify-balanced-seed-manifest.ts";
import {summarizeHeldBattlecryCycles,type HeldBattlecryCycleRow} from "./ai-held-battlecry-cycle-summary.ts";

const read=(key:string)=>{const i=process.argv.indexOf(key);if(i<0||i===process.argv.length-1)throw Error("required "+key);return process.argv[i+1];};
const hash=(s:string|Buffer)=>createHash("sha256").update(s).digest("hex");
const protocol=readFileSync(read("--protocol"));
const frozen=JSON.parse(protocol.toString());
const source=Object.fromEntries(["../lib/game/engine.ts","./diagnose-ai-held-battlecry-cycle.ts","./ai-held-battlecry-cycle-summary.ts"].map(file=>[file,hash(readFileSync(new URL(file,import.meta.url)))]));
if(JSON.stringify(frozen.source)!==JSON.stringify(source)||frozen.minWindows!==20||frozen.minSeats!==7||frozen.capPhases!==80)throw Error("frozen protocol/source mismatch");
const manifest=readFileSync(read("--seed-manifest"),"utf8");
const verified=verifyBalancedSeedManifest(manifest,read("--manifest-sha256"),LIVE_ROSTER_VERSION);
const request=JSON.parse(manifest).request;
if(request.blockStart!==101150001||request.blockSize!==2000||request.candidateCount!==256||request.selectCount!==24)throw Error("frozen envelope");
const rows:HeldBattlecryCycleRow[]=[],phases:{seed:number;phaseCount:number;trajectorySha256:string}[]=[];
for(const seed of verified.schedule){
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,LIVE_ROSTER_VERSION);
  const trajectory=createHash("sha256");let phaseCount=0;
  for(;state.phase!=="gameOver"&&phaseCount<80;phaseCount++){
    const observed:AiHeldBattlecryCycleRow[]=[];
    const next=advanceHeadlessGameWithHeldBattlecryCycleDiagnostics(state,row=>observed.push(row));
    const expected=JSON.stringify(advanceHeadlessGame(state)),actual=JSON.stringify(next);
    if(expected!==actual)throw Error("observer changed state "+seed+"/"+phaseCount);
    trajectory.update(hash(actual));
    if(state.phase==="recruit"){
      const expectedSeats=state.players.filter(p=>p.alive&&!p.isHuman).map(p=>p.id).sort();
      if(JSON.stringify(expectedSeats)!==JSON.stringify(observed.map(r=>r.seat).sort()))throw Error("missing recruit");
    }else if(observed.length)throw Error("non recruit rows");
    for(const row of observed.filter(r=>r.seat!=="player-0"&&r.round>=6&&r.tier>=3))rows.push({...row,seed});
    state=next;
  }
  if(state.phase!=="gameOver")throw Error("truncated seed "+seed);
  phases.push({seed,phaseCount,trajectorySha256:trajectory.digest("hex")});
  console.error("complete",seed,phaseCount);
}
console.log(JSON.stringify({protocol:"held-battlecry-cycle-v1",source,protocolSha256:hash(protocol),
  manifestSha256:verified.manifestSha256,rules:aiLateGamePoolIdentity("frostlamp",LIVE_ROSTER_VERSION),
  completed:phases.length,phases,rows,summary:summarizeHeldBattlecryCycles(rows)}));
