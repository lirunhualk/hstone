/** Fixed production-mode hand-pressure diagnostic; not independent promotion evidence. */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createAiLateGameBenchmarkGame, aiLateGamePoolIdentity } from "./benchmark-ai-late-game.ts";
import { S15_V55_ROSTER_VERSION } from "../lib/game/content.ts";
import { advanceHeadlessGameWithHandPressureDiagnostics, type AiHandPressureDiagnostic } from "../lib/game/engine.ts";

const startSeed=98_340_001,seeds=24;
const make=()=>({turns:0,fullHand:0,fullHandGold:0,fullHandAffordableImprovement:0,
  fullHandWeakNonpair:0,fullHandWeakBattlecry:0,fullHandWeakBuff:0,
  reasons:{} as Record<string,number>,weakCards:{} as Record<string,number>});
type Bucket=ReturnType<typeof make>;
const total=make(),profiles:Record<string,Bucket>={};
function add(b:Bucket,o:AiHandPressureDiagnostic) {
  b.turns++;
  if(o.handSize!==10)return;
  b.fullHand++;b.fullHandGold+=o.gold;
  b.fullHandAffordableImprovement+=Number(o.shopAffordableGoldImprovement);
  for(const c of o.candidates){
    b.reasons[c.reason]=(b.reasons[c.reason]??0)+1;
    if(c.reason==="weak"){
      b.weakCards[c.definitionId]=(b.weakCards[c.definitionId]??0)+1;
      if(!c.ownsPair){b.fullHandWeakNonpair++;b.fullHandWeakBattlecry+=Number(c.battlecry);b.fullHandWeakBuff+=Number(c.deterministicBuff)}
    }
  }
}
let completed=0,truncated=0;
for(let seed=startSeed;seed<startSeed+seeds;seed++){
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V55_ROSTER_VERSION);
  while(state.phase!=="gameOver"&&state.round<=40){
    state=advanceHeadlessGameWithHandPressureDiagnostics(state,o=>{
      add(total,o);add(profiles[o.profile]??=make(),o);
    });
  }
  if(state.phase==="gameOver")completed++;else truncated++;
}
console.log(JSON.stringify({rules:aiLateGamePoolIdentity("frostlamp",S15_V55_ROSTER_VERSION),startSeed,seeds,completed,truncated,
  scope:"actual recruit stop before end of turn; round>=6, tier>=3, hand>=8; full-hand counts are exposures not independent samples",
  evaluatorEngineSha256:createHash("sha256").update(readFileSync(new URL("../lib/game/engine.ts",import.meta.url))).digest("hex"),total,profiles},null,2));
if(truncated)process.exitCode=1;
