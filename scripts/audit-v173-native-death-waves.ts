/** Frozen recovery smoke. This is parity/evidence, not strategy evaluation. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {pathToFileURL} from "node:url";
import {resolve} from "node:path";
import {advanceHeadlessGame,advanceHeadlessGameWithNativeDeathWaveDiagnostics,type NativeCombatDeathWave} from "../lib/game/engine.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V173_ROSTER_VERSION} from "../lib/game/s15-rotation-v173.ts";

const sha=(value:unknown)=>createHash("sha256").update(JSON.stringify(value)).digest("hex");
const parentDir=process.argv[2];
assert.ok(parentDir,"Supply exact archived R193 parent directory");
const old=await import(pathToFileURL(resolve(parentDir,"lib/game/engine.ts")).href);
const oldBench=await import(pathToFileURL(resolve(parentDir,"scripts/benchmark-ai-late-game.ts")).href);
const oldLedger=await import(pathToFileURL(resolve(parentDir,"scripts/ai-seed-ledger.ts")).href);
oldLedger.assertAiBenchmarkSeedAccess({startSeed:103320001,seeds:8});
const pool=aiLateGamePoolIdentity("frostlamp",S15_V173_ROSTER_VERSION);
assert.equal(pool.poolHash,"337bddf4017266fb5e7284c0e242cc2b9fa2122dd0b0e0b9561c2d82ecb9c7c9");
assert.equal(sha(pool),sha(oldBench.aiLateGamePoolIdentity("frostlamp",S15_V173_ROSTER_VERSION)));
for(let seed=103320001;seed<=103320008;seed++){
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V173_ROSTER_VERSION);
  let parent=oldBench.createAiLateGameBenchmarkGame("frostlamp",seed,S15_V173_ROSTER_VERSION);
  const trajectory=createHash("sha256"), allReceipts=createHash("sha256");
  const counts={phases:0,battles:0,waves:0,deaths:0,simultaneousWaves:0,nestedWaves:0,ghostDeaths:0,generatedDeaths:0,positionDiffersFromGap:0,unknownMaximumHealth:0};
  assert.equal(sha(state),sha(parent));
  while(state.phase!=="gameOver" && counts.phases<80){
    const waves:NativeCombatDeathWave[]=[];
    const next=advanceHeadlessGameWithNativeDeathWaveDiagnostics(state,r=>waves.push(r));
    parent=old.advanceHeadlessGame(parent);
    const hash=sha(next);
    assert.equal(hash,sha(advanceHeadlessGame(state)),"normal parity");
    assert.equal(hash,sha(parent),"frozen parent parity");
    assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(next))),"save rejected");
    trajectory.update(hash); allReceipts.update(sha(waves));
    counts.phases++;
    if(state.phase==="recruit"){
      const battles=next.lastRoundBattles.filter(b=>b.round===state.round);
      counts.battles+=battles.length;
      const seen=new Set<NativeCombatDeathWave>();
      for(const b of battles){
        const matching=waves.filter(w=>w.round===b.round&&w.pair[0]===b.playerAId&&w.pair[1]===b.playerBId);
        for(const wave of matching){assert.ok(!seen.has(wave),"duplicate wave");seen.add(wave);}
        const actual=matching.flatMap(w=>w.deaths).sort((a,b)=>a.eventIndex-b.eventIndex);
        const expected=b.events.filter(e=>e.type==="death");
        assert.deepEqual(actual.map(d=>[d.eventIndex,d.ownerId,d.instanceId,d.cardId,d.attackAtRemoval]),expected.map(e=>[e.index,e.actorPlayerId,e.actorInstanceId,e.minion?.cardId,e.minion?.attack]));
        for(const wave of matching){
          counts.waves++;
          if(wave.deaths.length>1)counts.simultaneousWaves++;
          if(wave.depth>1)counts.nestedWaves++;
          for(const d of wave.deaths){
            counts.deaths++;
            assert.ok(d.position>=0&&d.position<d.preRemovalBoardSize&&d.preRemovalBoardSize<=7);
            assert.ok(d.survivorGap>=0&&d.survivorGap<=d.position);
            assert.ok(d.healthAtRemoval<=0);
            if(d.ghost)counts.ghostDeaths++;
            if(!d.originalRecruitMinion)counts.generatedDeaths++;
            if(d.position!==d.survivorGap)counts.positionDiffersFromGap++;
            if(d.maximumHealth===null)counts.unknownMaximumHealth++;
            else assert.ok(d.maximumHealth>0);
          }
        }
      }
      assert.equal(seen.size,waves.length,"orphaned diagnostic wave");
    }else assert.equal(waves.length,0);
    state=next;
  }
  assert.equal(state.phase,"gameOver","audit game truncated");
  console.log(JSON.stringify({seed,...counts,trajectorySha256:trajectory.digest("hex"),receiptsSha256:allReceipts.digest("hex")}));
}
