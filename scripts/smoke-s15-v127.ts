/** Real same-version 12-game rules smoke, not AI policy comparison. */
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGameWithCombatGeneratedDiagnostics} from "../lib/game/engine.ts";
import {rosterRotationEligibility,getMinionDefinition,tierSevenDefinitionsForRosterVersion} from "../lib/game/content.ts";
import {tavernSpellRotationEligibility} from "../lib/game/tavern-spells.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
import {S15_V127_ROSTER_VERSION,S15_LOTI_ID,LOTI_DAMAGE_COUNTER} from "../lib/game/s15-rotation-v127.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
const version=S15_V127_ROSTER_VERSION;
const seedRanges=[{startSeed:102010001,seeds:6},{startSeed:102020001,seeds:6}];
const {poolExcluded,excluded}=rosterRotationEligibility(version),spell=tavernSpellRotationEligibility(version);
const tierSevenIds=new Set(tierSevenDefinitionsForRosterVersion(version).map(d=>d.id));
const perProfile:Record<string,{shop:number;hand:number;board:number}>={};
const totals={shop:0,hand:0,board:0};
let completed=0,truncated=0,phases=0;
const missionEntities=new Set<string>(),completedEntities=new Set<string>(),rewardSources=new Set<string>();
const rewards={added:0,handFull:0,noCandidate:0,normal:0,golden:0};
for(const {startSeed,seeds} of seedRanges)assertAiBenchmarkSeedAccess({startSeed,seeds});
for(const {startSeed,seeds} of seedRanges)for(let seed=startSeed;seed<startSeed+seeds;seed++){
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,version),steps=0;
  while(state.phase!=="gameOver"&&steps<60){
    if(poolExcluded.some(id=>Object.hasOwn(state.pool,id)))throw Error("forbidden pool "+seed);
    if(spell.excluded.some(id=>Object.hasOwn(state.spellPool,id))||spell.required.some(id=>!Object.hasOwn(state.spellPool,id)))throw Error("wrong spell pool "+seed);
    for(const player of state.players){
      const counts=perProfile[getAiStrategyProfile(player.id).id]??={shop:0,hand:0,board:0};
      for(const zone of ["shop","hand","board"] as const)for(const card of player[zone]){
        if(excluded.includes(card.definitionId))throw Error("forbidden card "+seed);
        if(card.definitionId===S15_LOTI_ID){
          if(card.kind!=="minion")throw Error("wrong Loti kind");
          counts[zone]++;totals[zone]++;
          if(zone!=="shop"){
            const key=seed+"/"+player.id+"/"+card.instanceId;
            missionEntities.add(key);
            const damage=card.effectCounters?.[LOTI_DAMAGE_COUNTER]??0;
            if(damage<0||damage>40||(damage===40)!==(card.effectCounters?.missionCompleted===1))throw Error("invalid mission state");
            if(damage===40)completedEntities.add(key);
          }
        }
      }
    }
    state=advanceHeadlessGameWithCombatGeneratedDiagnostics(state,new Map(),grant=>{
      if(grant.sourceDefinitionId!==S15_LOTI_ID)return;
      rewardSources.add(seed+"/"+grant.seat+"/"+grant.sourceId);
      rewards[grant.result]++;
      rewards[grant.sourceGolden?"golden":"normal"]++;
      if(grant.result==="added"&&(!grant.definitionId||!tierSevenIds.has(grant.definitionId)||getMinionDefinition(grant.definitionId).tier!==7))throw Error("bad Tier 7");
    },()=>{});
    steps++;
  }
  if(state.phase==="gameOver")completed++;else truncated++;
  phases+=steps;
  console.error(seed,steps,completed,truncated);
}
console.log(JSON.stringify({version,poolHash:aiLateGamePoolIdentity("frostlamp",version).poolHash,seedRanges,completed,truncated,phases,totals,perProfile,ownedPhysicalMissionEntities:missionEntities.size,completedPhysicalMissionEntities:completedEntities.size,rewardSources:rewardSources.size,rewards},null,2));
if(truncated)process.exitCode=1;
