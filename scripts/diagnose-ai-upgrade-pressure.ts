/** Actual upgrades, own previous battle damage, and currently visible purchases. */
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {S15_V65_ROSTER_VERSION} from "../lib/game/content.ts";
import {advanceHeadlessGameWithUpgradePressureDiagnostics} from "../lib/game/engine.ts";
const startSeed=98_860_001,seeds=24;
let completed=0,truncated=0;
type Bucket={upgrades:number;lostPrevious:number;heavyLoss:number;heavyLossLowHealth:number;blockedMinion:number;candidateWindow:number};
const make=():Bucket=>({upgrades:0,lostPrevious:0,heavyLoss:0,heavyLossLowHealth:0,blockedMinion:0,candidateWindow:0});
const total=make(),byProfile:Record<string,Bucket>={};
for(let seed=startSeed;seed<startSeed+seeds;seed++){
 let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V65_ROSTER_VERSION);
 while(state.phase!=="gameOver"&&state.round<=40){
  state=advanceHeadlessGameWithUpgradePressureDiagnostics(state,obs=>{
    if(obs.round<6||obs.oldTier<3)return;
    const heavy=obs.previousDamage>=8;
    const low=heavy&&obs.healthWithArmor<=24;
    for(const b of [total,byProfile[obs.profile]??=make()]){
      b.upgrades++;b.lostPrevious+=Number(obs.previousDamage>0);b.heavyLoss+=Number(heavy);
      b.heavyLossLowHealth+=Number(low);b.blockedMinion+=Number(obs.immediateVisibleMinionBlocked);
      b.candidateWindow+=Number(low&&obs.immediateVisibleMinionBlocked);
    }
  });
 }
 if(state.phase==="gameOver")completed++;else truncated++;
}
console.log(JSON.stringify({rules:aiLateGamePoolIdentity("frostlamp",S15_V65_ROSTER_VERSION),startSeed,seeds,completed,truncated,total,byProfile,
scope:"actual successful Tavern upgrades round>=6 oldTier>=3, own previous completed battle loss only; candidate window previous damage>=8 health+armor<=24 and visible eligible minion purchase that would cost more than remaining gold after upgrade",
engineSha256:createHash("sha256").update(readFileSync(new URL("../lib/game/engine.ts",import.meta.url))).digest("hex")},null,2));
if(truncated)process.exitCode=1;
