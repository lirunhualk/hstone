import assert from "node:assert/strict";
import test from "node:test";

import {
  AI_LATE_GAME_BENCHMARK_METHOD,
  aiLateGamePoolIdentity,
  createAiLateGameBenchmarkGame,
  runAiLateGameBenchmark,
  runAiLateGameSeed,
  summarizeAiLateGameBenchmark,
  type AiLateGameBenchmarkOptions,
  type AiLateGameSeedResult,
  type AiLateGameBenchmarkReport,
} from "../scripts/benchmark-ai-late-game.ts";

import { LIVE_ROSTER_VERSION, getMinionDefinition } from "../lib/game/content.ts";
import { advanceHeadlessGame, advanceHeadlessGameWithHandPressureDiagnostics, advanceHeadlessGameWithHeroPowerStopDiagnostics, advanceHeadlessGameWithTrinketOfferDiagnostics, type RecruitEconomyChoiceDiagnostic, advanceHeadlessGameWithRecruitStopDiagnostics, advanceHeadlessGameWithPolicyComparison, createLobbyGame, gameReducer } from "../lib/game/engine.ts";
import { withAiPolicyGenerationOverrides } from "../lib/game/ai.ts";
import { FROSTLAMP_SEASON_ID, FROSTLAMP_KINDLING_SPELL_ID } from "../lib/game/frostlamp-season.ts";
import { assessAiLateGamePromotion } from "../scripts/ai-late-game-promotion.ts";

const OPTIONS: AiLateGameBenchmarkOptions = {
  seeds: 1,
  startSeed: 98_000_001,
  maxRounds: 40,
  candidate: "late-game-v6",
  baseline: "composition-v5",
  workers: 1,
};

function emptyDiagnostics() {
  return {
    lateTurns: 0,
    unchangedLateTurns: 0,
    lowTierMinions: 0,
    tierFiveTurns: 0,
    heldHandMinions: 0,
    leftoverGold: 0,
    boardStats: 0,
  };
}

test("each seed plays both mirrored generation assignments to completion", () => {
  const result = runAiLateGameSeed(OPTIONS, OPTIONS.startSeed);
  assert.equal(result.completedGames, 2);
  assert.equal(result.truncatedGames, 0);
  assert.equal(result.placements.length, 2);
  for (const placements of result.placements) {
    const values = Object.values(placements);
    assert.equal(values.length, 8);
    // Players eliminated in the same combat share their best placement.
    assert.ok(values.every((place) => Number.isInteger(place) && place >= 1 && place <= 8));
    assert.equal(values.filter((place) => place === 1).length, 1);
  }
  assert.ok(result.diagnostics.candidate.lateTurns > 0);
  assert.ok(result.diagnostics.baseline.lateTurns > 0);
});

test("identical generations produce exactly zero paired differences", () => {
  const options = { ...OPTIONS, candidate: "composition-v5" as const };
  const report = summarizeAiLateGameBenchmark(options, [
    runAiLateGameSeed(options, options.startSeed),
  ]);
  assert.equal(report.method, AI_LATE_GAME_BENCHMARK_METHOD);
  assert.equal(report.placementDelta.mean, 0);
  assert.equal(report.topFourRateDelta.mean, 0);
  assert.equal(report.winRateDelta.mean, 0);
  for (const summary of Object.values(report.byProfile)) {
    assert.equal(summary.mean, 0);
  }
});

test("a candidate that always takes the top four reports negative placement", () => {
  const placements = [0, 1].map((arrangement) =>
    Object.fromEntries(
      Array.from({ length: 8 }, (_, index) => {
        const candidate = index % 2 === arrangement;
        const rank = Math.floor(index / 2) + 1;
        return [`player-${index}`, candidate ? rank : rank + 4];
      }),
    ),
  );
  const result: AiLateGameSeedResult = {
    seed: 1, mode: "neutral", exposure: {},
    completedGames: 2,
    truncatedGames: 0,
    placements,
    diagnostics: { candidate: emptyDiagnostics(), baseline: emptyDiagnostics() },
  };
  const report = summarizeAiLateGameBenchmark(OPTIONS, [result]);
  assert.equal(report.placementDelta.mean, -4);
  assert.equal(report.topFourRateDelta.mean, 1);
  assert.equal(report.winRateDelta.mean, 0.25);
  assert.equal(report.byProfile.magnetic.mean, -4);
  assert.equal(report.byProfile.balanced.samples, 1);
});

test("protected seed intervals are refused before any game runs", async () => {
  await assert.rejects(
    runAiLateGameBenchmark({ ...OPTIONS, startSeed: 93_200_001 }),
    /sealed ledger entry/,
  );
  await assert.rejects(
    runAiLateGameBenchmark({ ...OPTIONS, startSeed: 95_000_001 }),
    /consumed ledger entry late-game-v6-validation-95000001-consumed-v1/,
  );
  await assert.rejects(
    runAiLateGameBenchmark({ ...OPTIONS, seeds: 0 }),
    /seeds must be a positive integer/,
  );
});

test("promotion gate accepts only an adequately sized, complete, noninferior production v3 report", () => {
  // Synthetic report, not an empirical strength claim.
  const placement = { samples: 200, mean: -0.12, confidence95: [-0.20, -0.04] as const };
  const rate = { samples: 200, mean: 0.01, confidence95: [-0.015, 0.035] as const };
  const byProfile = Object.fromEntries(
    ["balanced", "magnetic", "tempo", "triple", "powerLevel", "economy", "deathrattle"]
      .map((name) => [name, { samples: 200, mean: -0.06, confidence95: [-0.23, 0.11] }]),
  ) as unknown as AiLateGameBenchmarkReport["byProfile"];
  const diagnostic = {
    lateTurns: 100, unchangedBoardRate: 0.4, lowTierMinionsPerTierFiveBoard: 2,
    heldHandMinionsPerTurn: 1, leftoverGoldPerTurn: 1, boardStatsPerTurn: 300,
  };
  const report: AiLateGameBenchmarkReport = {
    method: AI_LATE_GAME_BENCHMARK_METHOD, policyVersion: "fixture",
    rules: aiLateGamePoolIdentity("frostlamp"),
    source: { revision: "a".repeat(40), evaluatorSha256: "b".repeat(64) },
    exposure: Object.fromEntries(Object.keys(byProfile).map((profile) =>
      [profile, { comparedRecruitTurns: 100, divergentRecruitTurns: 10 }])),

    candidate: "late-game-v6", baseline: "composition-v5",
    startSeed: 99_000_001, seeds: 200, games: 400, truncatedGames: 0,
    placementDelta: placement, topFourRateDelta: rate, winRateDelta: rate, byProfile,
    lateGame: { candidate: diagnostic, baseline: diagnostic },
  };
  assert.deepEqual(assessAiLateGamePromotion(report, "composition-v5"),
    { passed: true, reasons: [] });
  assert.equal(assessAiLateGamePromotion({ ...report, truncatedGames: 1 }, "composition-v5").passed, false);
  assert.equal(assessAiLateGamePromotion({ ...report, seeds: 10, games: 20 }, "composition-v5").passed, false);
  assert.equal(assessAiLateGamePromotion(report, "late-game-v6").passed, false);
  assert.equal(assessAiLateGamePromotion({ ...report, rules: aiLateGamePoolIdentity("neutral") }, "composition-v5").passed, false);
  assert.equal(assessAiLateGamePromotion({ ...report, exposure: {} }, "composition-v5").passed, false);
  const trinketOnly=Object.fromEntries(Object.keys(report.exposure).map(profile=>[profile,{
    comparedRecruitTurns:100,divergentRecruitTurns:0,comparedTrinketOffers:10,divergentTrinketOffers:1,
  }]));
  assert.equal(assessAiLateGamePromotion({...report,exposure:trinketOnly},"composition-v5").passed,true);
  const invalidTrinkets={...trinketOnly,balanced:{...trinketOnly.balanced,divergentTrinketOffers:11}};
  assert.equal(assessAiLateGamePromotion({...report,exposure:invalidTrinkets},"composition-v5").passed,false);
  const invalidRecruit={...trinketOnly,balanced:{...trinketOnly.balanced,divergentRecruitTurns:-1}};
  assert.equal(assessAiLateGamePromotion({...report,exposure:invalidRecruit},"composition-v5").passed,false);

  assert.equal(assessAiLateGamePromotion({ ...report, placementDelta: {
    ...placement, mean: -0.01, confidence95: [-0.10, 0.08],
  } }, "composition-v5").passed, false);
  assert.equal(assessAiLateGamePromotion({ ...report, byProfile: {
    ...byProfile, powerLevel: { samples: 200, mean: 0.2, confidence95: [0, 0.4] },
  } }, "composition-v5").passed, false);
  assert.equal(assessAiLateGamePromotion({ ...report, byProfile: {
    ...byProfile, balanced: { ...byProfile.balanced, samples: 400 },
  } }, "composition-v5").passed, false);
});

test("two balanced seats in one seed do not inflate the profile sample count", () => {
  const fixtures = [0, 1].map((i) => ({
    seed: i + 1, mode: "neutral" as const, exposure: {}, completedGames: 2, truncatedGames: 0,
    placements: [
      { "player-0": 1, "player-1": 8, "player-2": 2, "player-3": 3, "player-4": 4, "player-5": 5, "player-6": 6, "player-7": 7 },
      { "player-0": 8, "player-1": 1, "player-2": 2, "player-3": 3, "player-4": 4, "player-5": 5, "player-6": 6, "player-7": 7 },
    ],
    diagnostics: { candidate: emptyDiagnostics(), baseline: emptyDiagnostics() },
  }));
  const report = summarizeAiLateGameBenchmark({ ...OPTIONS, seeds: 2 }, fixtures);
  assert.equal(report.byProfile.balanced.samples, 2);
  assert.equal(report.byProfile.balanced.mean, -7);
  assert.deepEqual(report.byProfile.balanced.confidence95, [-7, -7]);
});


test("production lane matches the browser Frostlamp lobby and preserves the legacy default", () => {
  const seed = 98_101_001;
  const interactive = createLobbyGame(seed, undefined, FROSTLAMP_SEASON_ID, LIVE_ROSTER_VERSION);
  const offer = interactive.pendingInteraction;
  assert.ok(offer?.kind === "heroChoice");
  for (const player of interactive.players) player.isHuman = false;
  const expected = gameReducer(interactive, {
    type: "RESOLVE_INTERACTION",
    interactionId: offer.interactionId,
    optionInstanceId: offer.optionIds[0],
  });
  const actual = createAiLateGameBenchmarkGame("frostlamp", seed);
  assert.deepEqual(actual, expected);
  assert.ok(actual.lobbySystemsEnabled && actual.systemEventId);
  assert.equal(actual.players.every((player) => !player.isHuman && player.heroId), true);
  assert.equal(new Set(actual.players.map((player) => player.heroId)).size, 8);
  assert.notEqual(aiLateGamePoolIdentity("frostlamp").poolHash, aiLateGamePoolIdentity("neutral").poolHash);
  const neutral = createAiLateGameBenchmarkGame("neutral", seed);
  assert.equal(neutral.season, undefined);
  assert.ok(!neutral.lobbySystemsEnabled);
  assert.ok(Object.hasOwn(actual.spellPool, FROSTLAMP_KINDLING_SPELL_ID));
  assert.ok(!Object.hasOwn(neutral.spellPool, FROSTLAMP_KINDLING_SPELL_ID));
  let current = actual;
  while (current.round < 7 && current.phase !== "gameOver") {
    current = advanceHeadlessGame(current);
    if (current.phase === "recruit" && [4, 7].includes(current.round)) {
      assert.ok(current.players.some((player) => player.alive &&
        player.hand.some((card) => card.definitionId === FROSTLAMP_KINDLING_SPELL_ID)));
    }
  }
  assert.equal(current.round, 7);
});

test("comparison lane preserves exact production state; identical policy never diverges", () => {
  let current = createAiLateGameBenchmarkGame("frostlamp", 98_101_002);
  const modes = new Map(current.players.map((player) => [player.id, "late-game-v6" as const]));
  const seats = new Set(current.players.map((player) => player.id));
  let compared = 0;
  while (current.round <= 7 && current.phase !== "gameOver") {
    const before = JSON.stringify(current);
    const ordinary = withAiPolicyGenerationOverrides(modes, () => advanceHeadlessGame(current));
    const measured = advanceHeadlessGameWithPolicyComparison(current, modes, seats, "late-game-v6", (_, diverged) => {
      compared += 1;
      assert.equal(diverged, false);
    });
    assert.equal(JSON.stringify(current), before);
    assert.deepEqual(measured, ordinary);
    current = measured;
  }
  assert.ok(compared > 0);
});

test("recruit stop observations are frozen and real headless transitions remain identical", () => {
  const state = createAiLateGameBenchmarkGame("frostlamp", 77771);
  const input = JSON.stringify(state);
  let count = 0;
  const measured = advanceHeadlessGameWithRecruitStopDiagnostics(state, observation => {
    count++;
    assert.equal(Object.isFrozen(observation), true);
    assert.equal(observation.round, state.round);
    assert.ok(observation.gold >= 0);
    assert.ok(observation.handSize <= 10 && observation.boardSize <= 7);
    assert.equal(observation.handSize, observation.heldMinions + observation.heldSpells);
    assert.ok(observation.actions <= 50);
    assert.ok(observation.costlessSpellWindow===null||observation.costlessSpellWindow==="free"||observation.costlessSpellWindow==="rewind");
    assert.ok(!("seed" in observation) && !("shop" in observation));
  });
  assert.equal(count, 8);
  assert.equal(JSON.stringify(state), input);
  assert.deepEqual(measured, advanceHeadlessGame(state));
  const combat = advanceHeadlessGameWithRecruitStopDiagnostics(measured, () => assert.fail("combat must not observe recruit"));
  assert.deepEqual(combat, advanceHeadlessGame(measured));
});

test("full-hand diagnostic describes own visible blocked cards without changing authentic recruitment", () => {
  const state=createAiLateGameBenchmarkGame("frostlamp",0x77a31);
  state.round=8;state.lobbySystemsEnabled=false;state.systemEventId=null;
  const player=state.players[0];player.gold=9;player.tavernTier=4;player.heroPowerId=null;player.trinketIds=[];
  const template=player.shop[0];assert.ok(template);
  const definition=getMinionDefinition("BG26_805");
  const body=(id:string,stats:number)=>({...structuredClone(template),instanceId:id,
    definitionId:definition.id,cardId:definition.goldenCardId??definition.cardId,name:definition.name,
    tier:definition.tier,tribe:definition.tribe,tribes:[...(definition.tribes??["beast"])],golden:true,
    attack:stats,health:stats,attachments:[],grantsTripleReward:false,taunt:false,reborn:false,divineShield:false});
  player.board=Array.from({length:7},(_,i)=>body("fixture-board-"+i,200));
  player.hand=Array.from({length:10},(_,i)=>body("fixture-hand-"+i,1));
  player.shop=[];player.spellShop=null;player.additionalSpellShop=[];
  const before=JSON.stringify(state);
  let sawFull=false;
  const measured=advanceHeadlessGameWithHandPressureDiagnostics(state, obs=>{
    if(obs.profile=== "balanced" && obs.handSize===10 && obs.candidates.length===10){
      sawFull=true;assert.equal(Object.isFrozen(obs),true);
      assert.ok(obs.candidates.every(card=>Object.isFrozen(card)&&!Object.hasOwn(card,"instanceId")));
      assert.ok(obs.candidates.some(card=>card.reason==="weak"));
    }
  });
  assert.ok(sawFull);
  assert.deepEqual(measured,advanceHeadlessGame(state));
  assert.equal(JSON.stringify(state),before);
});

test("unused hero power stop observation uses actual recruit and leaves game unchanged", () => {
  const state=createAiLateGameBenchmarkGame("frostlamp",0x77a32);
  state.round=8;state.lobbySystemsEnabled=false;state.systemEventId=null;
  const seat=state.players[0];
  seat.tavernTier=4;seat.gold=0;seat.heroPowerId="hero-power-bg34_hero_001p";
  seat.heroPowerActiveThisTurn=false;seat.trinketIds=[];
  // No gold: Chromie remains legally usable but the existing AI does not refresh.
  const before=JSON.stringify(state);let seen=false;
  const measured=advanceHeadlessGameWithHeroPowerStopDiagnostics(state,obs=>{
    assert.ok(Object.isFrozen(obs));assert.ok(!Object.hasOwn(obs,"instanceId"));
    if(obs.profile==="balanced"&&obs.effect==="refreshToTavernSpells"){
      seen=true;assert.equal(obs.cost,0);assert.equal(obs.gold,0);
    }
  });
  assert.ok(seen);
  assert.deepEqual(measured,advanceHeadlessGame(state));
  assert.equal(JSON.stringify(state),before);
});

test("comparison harness equals ordinary mixed-policy transitions across combat entry",()=>{
  let state=createAiLateGameBenchmarkGame("frostlamp",0x77a33);
  const modes=new Map(state.players.map(p=>[p.id,p.id==="player-1"?"composition-v5" as const:"late-game-v6" as const]));
  const seats=new Set(["player-1"]);
  let compared=0;
  while(state.phase!=="gameOver"&&state.round<=9){
    const expected=withAiPolicyGenerationOverrides(modes,()=>advanceHeadlessGame(state));
    const measured=advanceHeadlessGameWithPolicyComparison(state,modes,seats,"late-game-v6",()=>compared++);
    assert.deepEqual(measured,expected);
    state=measured;
  }
  assert.ok(compared>0);
});

test("actual trinket offer diagnostics preserve the normal transition and record the paid legal selection",()=>{
  let state=createAiLateGameBenchmarkGame("frostlamp",0x77a34);
  let observations=0;
  const recruitRows:RecruitEconomyChoiceDiagnostic[]=[];
  while(state.phase!=="gameOver" && state.round<=9){
    const before=JSON.stringify(state);
    const measured=advanceHeadlessGameWithTrinketOfferDiagnostics(state,obs=>{
      assert.ok(Object.isFrozen(obs));
      assert.ok(Object.isFrozen(obs.options));
      assert.ok(obs.options.every(Object.isFrozen));
      assert.ok(!Object.hasOwn(obs,"playerId"));
      assert.ok(obs.options.length<=4);
      const affordable=obs.options.filter(option=>option.affordable).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
      assert.equal(obs.chosenId,affordable[0]?.id??null);
      assert.ok(obs.options.every(option=>option.affordable===(option.cost<=obs.gold)));
      if(obs.chosenId) observations++;
    },row=>recruitRows.push(row));
    assert.deepEqual(measured,advanceHeadlessGame(state));
    assert.equal(JSON.stringify(state),before);
    state=measured;
  }
  assert.ok(observations>=8);
  assert.ok(recruitRows.length>0,"fixed control must expose a real R6 target offer");
  for(const row of recruitRows){
    assert.ok(row.liveUntouched&&row.chosenParity);
    assert.equal(row.round,6);assert.equal(row.source,"lesser-trinket-offer");assert.ok(row.options.length<=4);
    assert.equal(row.chosenId,[...row.options].filter(o=>o.affordable).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id))[0]?.id??null);
    for(const branch of row.branches){
      const o=row.options.find(x=>x.id===branch.id);assert.ok(o);assert.equal(branch.affordable,o.affordable);
      if(!branch.affordable){assert.equal(branch.after,null);assert.equal(branch.accepted,false);}
      else if(branch.id===row.chosenId){assert.deepEqual(branch.after,row.actualAfter);assert.equal(branch.accepted,row.actualAccepted);}
    }
  }
});

test("trinket comparisons count separately and unchanged live scoring has no divergence",()=>{
  let state=createAiLateGameBenchmarkGame("frostlamp",0x77a34);
  const modes=new Map(state.players.map(p=>[p.id,"late-game-v6" as const]));
  const candidates=new Set(state.players.map(p=>p.id));
  let trinkets=0,recruits=0;
  while(state.phase!=="gameOver"&&state.round<=9){
    const expected=withAiPolicyGenerationOverrides(modes,()=>advanceHeadlessGame(state));
    const measured=advanceHeadlessGameWithPolicyComparison(state,modes,candidates,"late-game-v6",(_,changed,source)=>{
      assert.equal(changed,false);
      if(source==="trinket")trinkets++;
      else if(source==="recruit")recruits++;
    });
    assert.deepEqual(measured,expected);state=measured;
  }
  assert.ok(trinkets>0);assert.ok(recruits>0);
});
