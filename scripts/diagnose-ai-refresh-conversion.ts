/** Actual manual refresh permanent random pulses, tracked by physical
 * offer until paid purchase, refresh, recruit end, or another removal. */
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {S15_V67_ROSTER_VERSION} from "../lib/game/content.ts";
import {advanceHeadlessGameWithRefreshConversionDiagnostics,type AiRefreshConversionDiagnostic} from "../lib/game/engine.ts";
const startSeed=98_965_001,seeds=24;
let completed=0,truncated=0;
type Bucket={offers:number;pulses:number;actualPulseStats:number;outcomes:Record<AiRefreshConversionDiagnostic["outcome"],number>;purchasedPulseStats:number;safeCertifiedRefreshAway:number;safeCertifiedUnfrozen:number;everCertifiedButNotBought:number;everCertifiedLaterUnaffordable:number;firstBudgetBlockNotBought:Record<"other-minion"|"spell"|"upgrade"|"unknown",number>&{activation?:number}};
const make=():Bucket=>({offers:0,pulses:0,actualPulseStats:0,outcomes:{bought:0,"refreshed-away":0,"unfrozen-end":0,"frozen-end":0,"removed-other":0},purchasedPulseStats:0,safeCertifiedRefreshAway:0,safeCertifiedUnfrozen:0,everCertifiedButNotBought:0,everCertifiedLaterUnaffordable:0,firstBudgetBlockNotBought:{"other-minion":0,spell:0,upgrade:0,unknown:0}});
const total=make(),byProfile:Record<string,Bucket>={};
for(let seed=startSeed;seed<startSeed+seeds;seed++){
 let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V67_ROSTER_VERSION);
 while(state.phase!=="gameOver"&&state.round<=40){
  state=advanceHeadlessGameWithRefreshConversionDiagnostics(state,obs=>{
   if(obs.round<6||obs.tier<3)return;
   for(const b of [total,byProfile[obs.profile]??=make()]){
    b.offers++;b.pulses+=obs.pulses;b.actualPulseStats+=obs.pulseAttack+obs.pulseHealth;
    b.outcomes[obs.outcome]++;
    if(obs.outcome==="bought")b.purchasedPulseStats+=obs.pulseAttack+obs.pulseHealth;
    if(obs.everCertifiedAffordable&&obs.outcome!=="bought"){
      b.everCertifiedButNotBought++;const cause=obs.firstBudgetBlockBy??"unknown";b.firstBudgetBlockNotBought[cause]=(b.firstBudgetBlockNotBought[cause]??0)+1;
      if(obs.visibleAttack!==null&&!obs.affordableSafe)b.everCertifiedLaterUnaffordable++;
    }
    if(obs.affordableSafe&&obs.certifiedImmediate){
     b.safeCertifiedRefreshAway+=Number(obs.outcome==="refreshed-away");
     b.safeCertifiedUnfrozen+=Number(obs.outcome==="unfrozen-end");
    }
   }
  });
 }
 if(state.phase==="gameOver")completed++;else truncated++;
}
console.log(JSON.stringify({rules:aiLateGamePoolIdentity("frostlamp",S15_V67_ROSTER_VERSION),startSeed,seeds,completed,truncated,total,byProfile,
scope:"actual manual AI refresh random persistent stat pulses in round>=6 tier>=3; exact before/after pulse deltas, physical visible offer later bought, refreshed away, frozen/unfrozen end, or removed by another action; purchase certification is baseline heuristic not proof of optimality; purchase is not proof the stats survived until combat; other refresh sources not attributed; first budget block requires actual successful competing action and unchanged gold quote above remaining gold on same still-visible offer; event may precede recovery, not a value judgment",
engineSha256:createHash("sha256").update(readFileSync(new URL("../lib/game/engine.ts",import.meta.url))).digest("hex")},null,2));
if(truncated)process.exitCode=1;
