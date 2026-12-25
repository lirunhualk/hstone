/** Frozen actual-turn observation. No intervention or alternative policy is evaluated. */
import {createHash} from "node:crypto";
import {readFileSync,appendFileSync,openSync,closeSync} from "node:fs";
import {S15_V118_ROSTER_VERSION} from "../lib/game/content.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithBeastSpellDiagnostics,type AiBeastSpellRound} from "../lib/game/engine.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {verifyBalancedSeedManifest} from "./verify-balanced-seed-manifest.ts";
const hash=(s:string|Buffer)=>createHash("sha256").update(s).digest("hex");
const arg=(key:string)=>{const i=process.argv.indexOf(key);if(i<0||!process.argv[i+1])throw Error("required "+key);return process.argv[i+1];};
type Game={seed:number;beastLobby:boolean;phases:number;trajectorySha256:string;rows:AiBeastSpellRound[]};
function summarize(games:Game[]){
  const rows=games.flatMap(g=>g.rows.filter(r=>r.seat!=="player-0").map(r=>({...r,seed:g.seed,beastLobby:g.beastLobby})));
  const strata=[["all",rows],["beast-lobby",rows.filter(r=>r.beastLobby)],
    ["R9+T4+",rows.filter(r=>r.round>=9&&r.endTier>=4)],
    ["R12+T5+",rows.filter(r=>r.round>=12&&r.endTier>=5)]] as const;
  const buckets=Object.fromEntries(strata.map(([name,rs])=>{
    const events=rs.flatMap(r=>r.casts.map(c=>({...c,seed:r.seed,seat:r.seat,round:r.round})));
    const opportunities=events.filter(c=>c.moonkinTargets.length>0);
    const late=opportunities.filter(c=>c.round>=12&&c.tier>=5);
    const realized=opportunities.filter(c=>c.moonkinTargets.some(t=>t.id===c.targetId));
    return [name,{turns:rs.length,moonkinAtBoundary:rs.filter(r=>r.startMoonkins||r.endMoonkins).length,
      bothAtBoundary:rs.filter(r=>(r.startMoonkins&&r.startBalinda)||(r.endMoonkins&&r.endBalinda)).length,
      casts:events.length,opportunities:opportunities.length,lateActualTier:late.length,chosen:realized.length,
      skipped:opportunities.length-realized.length,opportunityGames:new Set(opportunities.map(r=>r.seed)).size,
      opportunitySeats:new Set(opportunities.map(r=>r.seat)).size,
      skippedSeats:new Set(opportunities.filter(c=>!c.moonkinTargets.some(t=>t.id===c.targetId)).map(r=>r.seat)).size,
      doubled:realized.filter(c=>c.balindaMultiplier>1).length,
      attackBonusDelta:realized.reduce((sum,c)=>sum+c.attackBonusAfter-c.attackBonusBefore,0),
      healthBonusDelta:realized.reduce((sum,c)=>sum+c.healthBonusAfter-c.healthBonusBefore,0),
      details:opportunities}];
  }));
  return {games:games.length,beastGames:games.filter(g=>g.beastLobby).length,phases:games.reduce((s,g)=>s+g.phases,0),buckets,
    note:"Observed legal target alternatives and actual net army-counter movement, not a causal estimate. Boundary tier may differ from cast tier; lateActualTier uses the actual action."};
}
const manifestText=readFileSync(arg("--seed-manifest"),"utf8");
const man=JSON.parse(manifestText);
const protocol=readFileSync(arg("--protocol"));
const frozen=JSON.parse(protocol.toString());
const source=Object.fromEntries(["../lib/game/engine.ts","./diagnose-ai-beast-spells.ts"].map(file=>[file,hash(readFileSync(new URL(file,import.meta.url)))]));
if(JSON.stringify(frozen.source)!==JSON.stringify(source)||frozen.windowGate!==20||frozen.profileGate!==7||
   man.request.blockStart!==101590001||man.request.blockSize!==2000||man.request.candidateCount!==256||man.request.selectCount!==48)throw Error("frozen envelope/source mismatch");
const manifest=verifyBalancedSeedManifest(manifestText,arg("--manifest-sha256"),S15_V118_ROSTER_VERSION);
const journal=arg("--journal");closeSync(openSync(journal,"wx"));const games:Game[]=[];
for(const seed of manifest.schedule){
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V118_ROSTER_VERSION),phases=0;
  const rows:AiBeastSpellRound[]=[],beastLobby=state.activeTribes.includes("beast"),trajectory=createHash("sha256");
  for(;state.phase!=="gameOver"&&phases<80;phases++){
    const observed:AiBeastSpellRound[]=[];
    const actual=advanceHeadlessGameWithBeastSpellDiagnostics(state,r=>observed.push(r));
    const exact=hash(JSON.stringify(actual));
    if(exact!==hash(JSON.stringify(advanceHeadlessGame(state))))throw Error("observer mismatch "+seed+"/"+phases);
    const expected=state.phase==="recruit"?state.players.filter(p=>p.alive&&!p.isHuman).map(p=>p.id).sort():[];
    if(JSON.stringify(expected)!==JSON.stringify(observed.map(r=>r.seat).sort()))throw Error("coverage mismatch");
    for(const r of observed)for(const c of r.casts){
      const chosen=c.moonkinTargets.find(t=>t.id===c.targetId);
      if(c.castCount<1||c.balindaMultiplier<1||c.castCount<c.balindaMultiplier||
        c.attackBonusAfter-c.attackBonusBefore<(chosen?.amount??0)*c.castCount||
        c.healthBonusAfter-c.healthBonusBefore<(chosen?.amount??0)*c.castCount)throw Error("army counter mismatch");
    }
    rows.push(...observed);trajectory.update(exact);state=actual;
  }
  if(state.phase!=="gameOver")throw Error("truncated "+seed);
  const game={seed,beastLobby,phases,trajectorySha256:trajectory.digest("hex"),rows};games.push(game);
  appendFileSync(journal,JSON.stringify({kind:"complete",game})+"\n");
  console.error("completed",seed,games.length,"/",manifest.schedule.length);
}
const report={kind:"summary",protocol:"actual-beast-spells-v1",protocolSha256:hash(protocol),source,
  manifestSha256:manifest.manifestSha256,rules:aiLateGamePoolIdentity("frostlamp",S15_V118_ROSTER_VERSION),summary:summarize(games)};
appendFileSync(journal,JSON.stringify(report)+"\n");console.log(JSON.stringify(report,null,2));
