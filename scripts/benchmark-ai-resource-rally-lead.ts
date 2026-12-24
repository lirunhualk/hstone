/** Mixed-lobby mirrored-seat development screen for the offline Rally lead.
 * Run on fresh explicitly preregistered seeds; no live policy or online API. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {getAiStrategyProfile,AI_POLICY_VERSION} from "../lib/game/ai.ts";
import {S15_V85_ROSTER_VERSION} from "../lib/game/content.ts";
import {advanceHeadlessGameWithResourceRallyLead} from "../lib/game/engine.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";

const args=process.argv.slice(2);
const startSeed=Number(args[args.indexOf("--start-seed")+1]),seeds=Number(args[args.indexOf("--seeds")+1]);
if(!args.includes("--start-seed")||!args.includes("--seeds")||!Number.isSafeInteger(startSeed)||!Number.isSafeInteger(seeds)||seeds<1)throw new Error("Explicit seed range required");
assertAiBenchmarkSeedAccess({startSeed,seeds});
const playerIds=Array.from({length:8},(_,i)=>"player-"+i);
type Exposure={playerId:string;round:number;definitionId:string;fromIndex:number};
const rows=[];
for(let seed=startSeed;seed<startSeed+seeds;seed++){
  const arms=[];
  for(const parity of [0,1]){
    const candidateSeats=new Set(playerIds.filter((_,i)=>i%2===parity));
    const changes:Exposure[]=[];
    let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V85_ROSTER_VERSION),steps=0;
    for(;steps<80&&state.phase!=="gameOver";steps++){
      state=advanceHeadlessGameWithResourceRallyLead(state,candidateSeats,row=>changes.push(row));
    }
    const places=state.players.map(p=>p.placement??null);
    const complete=state.phase==="gameOver"&&places.every(p=>p!==null)&&new Set(places).size===8&&
      places.every(p=>p!>=1&&p!<=8);
    arms.push({parity,complete,steps,placements:places,changes});
  }
  rows.push({seed,arms});
  if((seed-startSeed+1)%4===0)console.error("rally screen: "+(seed-startSeed+1)+"/"+seeds);
}
const hash=(path:string)=>createHash("sha256").update(readFileSync(new URL(path,import.meta.url))).digest("hex");
console.log(JSON.stringify({rules:aiLateGamePoolIdentity("frostlamp",S15_V85_ROSTER_VERSION),
  policy:AI_POLICY_VERSION,method:"paired-mirrored-mixed-lobby-resource-rally-v1",startSeed,seeds,
  profiles:playerIds.map(id=>getAiStrategyProfile(id).id),rows,
  hashes:{script:hash(import.meta.url),candidate:hash("../lib/game/ai-resource-rally-order.ts"),engine:hash("../lib/game/engine.ts")}},null,2));
if(rows.some(r=>r.arms.some(a=>!a.complete)))process.exitCode=1;
