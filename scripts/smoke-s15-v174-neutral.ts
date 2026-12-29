/** Fixed unconditional smoke: actual settlements, not policy OOS promotion. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {pathToFileURL} from "node:url";
import {resolve} from "node:path";
import {advanceHeadlessGame,advanceHeadlessGameWithEndTurnSourceDiagnostics,type AiEndTurnSourceRow} from "../lib/game/engine.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V174_ROSTER_VERSION} from "../lib/game/s15-rotation-v174.ts";
import {S15_V173_ROSTER_VERSION} from "../lib/game/s15-rotation-v173.ts";
import {FROSTLAMP_V174_GUIDE_ID,FROSTLAMP_V174_NAVIGATOR_ID,isFrostlampTypeless,FROSTLAMP_V174_REPLACED_IDS} from "../lib/game/frostlamp-season.ts";

const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const base=process.argv[2];assert.ok(base);
const old=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href);
const bench=await import(pathToFileURL(resolve(base,"scripts/benchmark-ai-late-game.ts")).href);
const ledger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href);
const finalGuard=process.argv.includes("--final-guard");
const start=finalGuard?103332001:103330001, count=finalGuard?4:12;
ledger.assertAiBenchmarkSeedAccess({startSeed:start,seeds:count});
if(!finalGuard)ledger.assertAiBenchmarkSeedAccess({startSeed:103331001,seeds:4});
const pool=aiLateGamePoolIdentity("frostlamp",S15_V174_ROSTER_VERSION);
assert.equal(pool.poolHash,"1e38340a4912040beaa8713c62f89807b4814fdb71c562ceef798f1a31d5a560");
assert.equal(hash(bench.aiLateGamePoolIdentity("frostlamp",S15_V173_ROSTER_VERSION)),hash(aiLateGamePoolIdentity("frostlamp",S15_V173_ROSTER_VERSION)));
for(let seed=start;seed<start+count;seed++){
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V174_ROSTER_VERSION);
  const trajectory=createHash("sha256"),receipts=createHash("sha256");
  let phases=0;
  const summary={guideEvents:0,guidePositive:0,guideTotalActualStats:0,guideGolden:0,navigatorBoardPhases:0,navigatorWithCasts:0,lateGuideEvents:0,lateNavigatorPhases:0,maxNeutralBoard:0,maxGuideEventStats:0};
  const guideSeats=new Set<string>(),navigatorSeats=new Set<string>();
  while(state.phase!=="gameOver"&&phases<80){
    const rows:AiEndTurnSourceRow[]=[];
    const next=advanceHeadlessGameWithEndTurnSourceDiagnostics(state,r=>rows.push(r));
    assert.equal(hash(next),hash(advanceHeadlessGame(state)),"observer parity");
    assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(next))),"save rejected");
    trajectory.update(hash(next)); receipts.update(hash(rows)); phases++;
    assert.ok(FROSTLAMP_V174_REPLACED_IDS.every(id=>!Object.hasOwn(next.pool,id)));
    for(const row of rows)for(const event of row.events){
      if(event.definitionId!==FROSTLAMP_V174_GUIDE_ID||event.mechanic!=="neutralQuadraticEndOfTurn")continue;
      summary.guideEvents++;if(event.golden)summary.guideGolden++;
      if(row.round>=9)summary.lateGuideEvents++;
      if(event.stats>0){summary.guidePositive++;summary.guideTotalActualStats+=event.stats;}
      summary.maxGuideEventStats=Math.max(summary.maxGuideEventStats,event.stats);
      guideSeats.add(row.seat);
    }
    if(state.phase==="recruit")for(const p of next.players){
      const actualBoard=p.board;
      summary.maxNeutralBoard=Math.max(summary.maxNeutralBoard,actualBoard.filter(isFrostlampTypeless).length);
      if(actualBoard.some(c=>c.definitionId===FROSTLAMP_V174_NAVIGATOR_ID)){
        summary.navigatorBoardPhases++;navigatorSeats.add(p.id);
        if(p.tavernSpellsCastThisTurn>0)summary.navigatorWithCasts++;
        if(state.round>=9)summary.lateNavigatorPhases++;
      }
      assert.ok([...p.board,...p.shop,...p.hand].every(c=>!FROSTLAMP_V174_REPLACED_IDS.some(id=>id===c.definitionId)));
    }
    state=next;
  }
  assert.equal(state.phase,"gameOver");
  console.log(JSON.stringify({kind:finalGuard?"final-guard":"new",seed,phases,...summary,guideSeats:[...guideSeats].sort(),navigatorSeats:[...navigatorSeats].sort(),trajectory:trajectory.digest("hex"),receipts:receipts.digest("hex")}));
}
for(let seed=103331001;!finalGuard&&seed<=103331004;seed++){
  let now=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V173_ROSTER_VERSION);
  let prior=bench.createAiLateGameBenchmarkGame("frostlamp",seed,S15_V173_ROSTER_VERSION);
  assert.equal(hash(now),hash(prior));let phases=0;const trajectory=createHash("sha256");
  while(now.phase!=="gameOver"&&phases<80){
    now=advanceHeadlessGame(now);prior=old.advanceHeadlessGame(prior);phases++;
    assert.equal(hash(now),hash(prior),"historical parity");
    trajectory.update(hash(now));
  }
  assert.equal(now.phase,"gameOver");
  console.log(JSON.stringify({kind:"legacy",seed,phases,trajectory:trajectory.digest("hex")}));
}
