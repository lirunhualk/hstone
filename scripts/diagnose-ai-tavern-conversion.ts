/** Diagnostic only: seven actual AI seats, printed first-cast floor, no trial casts. */
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {LIVE_ROSTER_VERSION} from "../lib/game/content.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithTavernConversionDiagnostics,type AiTavernConversionDiagnostic} from "../lib/game/engine.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {verifyBalancedSeedManifest} from "./verify-balanced-seed-manifest.ts";
const read=(key:string)=>{const i=process.argv.indexOf(key);if(i<0||i===process.argv.length-1)throw Error("required "+key);return process.argv[i+1];};
const hash=(s:string|Buffer)=>createHash("sha256").update(s).digest("hex");
const manifest=readFileSync(read("--seed-manifest"),"utf8");
const verified=verifyBalancedSeedManifest(manifest,read("--manifest-sha256"),LIVE_ROSTER_VERSION);
const request=JSON.parse(manifest).request;
if(request.blockStart!==100940001||request.blockSize!==2000||request.candidateCount!==256||request.selectCount!==24)throw Error("frozen recovery envelope");
const protocol=readFileSync(read("--protocol"));
const frozen=JSON.parse(protocol.toString());
const source=Object.fromEntries(["../lib/game/engine.ts","./diagnose-ai-tavern-conversion.ts"].map(f=>[f,hash(readFileSync(new URL(f,import.meta.url)))]));
if(JSON.stringify(frozen.source)!==JSON.stringify(source)||frozen.minWindows!==20||frozen.minSeats!==7)throw Error("frozen protocol/source mismatch");
const rows:(AiTavernConversionDiagnostic&{seed:number})[]=[],phases:{seed:number;phaseCount:number;trajectorySha256:string}[]=[];
for(const seed of verified.schedule){
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,LIVE_ROSTER_VERSION);
  const trajectory=createHash("sha256");let phaseCount=0;
  for(;state.phase!=="gameOver"&&phaseCount<80;phaseCount++){
    const observed:AiTavernConversionDiagnostic[]=[];
    const next=advanceHeadlessGameWithTavernConversionDiagnostics(state,row=>observed.push(row));
    const expected=JSON.stringify(advanceHeadlessGame(state)),actual=JSON.stringify(next);
    if(expected!==actual)throw Error("observer changed state "+seed+"/"+phaseCount);
    trajectory.update(hash(actual));
    if(state.phase!=="recruit"&&observed.length)throw Error("non recruit rows");
    for(const row of observed.filter(r=>r.seat!=="player-0"))rows.push({...row,seed});
    state=next;
  }
  if(state.phase!=="gameOver")throw Error("truncated seed "+seed);
  phases.push({seed,phaseCount,trajectorySha256:trajectory.digest("hex")});
  console.error("complete",seed,phaseCount);
}
const positive=rows.filter(r=>r.gap>0);
const windows=new Set(positive.map(r=>r.seed+"/"+r.seat+"/"+r.round));
const seats=[...new Set(positive.map(r=>r.seat))].sort();
console.log(JSON.stringify({protocol:"actual-tavern-conversion-recovery-v1",source,protocolSha256:hash(protocol),manifestSha256:verified.manifestSha256,
  rules:aiLateGamePoolIdentity("frostlamp",LIVE_ROSTER_VERSION),completed:phases.length,phases,rows,
  summary:{casts:rows.length,positive:positive.length,windows:windows.size,seats,gate:windows.size>=20&&seats.length===7,
  totalGap:positive.reduce((s,r)=>s+r.gap,0),
  positiveByEffect:Object.fromEntries([...new Set(positive.map(r=>r.effect))].sort().map(e=>[e,positive.filter(r=>r.effect===e).length])),
  windowsBySeat:Object.fromEntries(seats.map(seat=>[seat,new Set(positive.filter(r=>r.seat===seat).map(r=>r.seed+"/"+r.round)).size]))}}));
