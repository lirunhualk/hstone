/** Cohort of physically obtained cards still in hand at initial recruit end; follow to first actual use/terminal. */
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {S15_V71_ROSTER_VERSION} from "../lib/game/content.ts";
import {createAiMinionJourneySession,type AiMinionJourneyDiagnostic} from "../lib/game/engine.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
const startSeed=99_170_001,seeds=24;
assertAiBenchmarkSeedAccess({startSeed,seeds});
type Bucket={tracked:number;delayed:number;firstSameCombat:number;laterRecruitUse:number;laterCombatUse:number;elapsedToUseSum:number;outcome:Record<AiMinionJourneyDiagnostic["outcome"],number>};
function make():Bucket{return {tracked:0,delayed:0,firstSameCombat:0,laterRecruitUse:0,laterCombatUse:0,elapsedToUseSum:0,outcome:{played:0,triple:0,magnetic:0,"combat-hand-summon":0,sold:0,eliminated:0,"game-over-held":0,removed:0,censored:0}}}
function add(b:Bucket,row:AiMinionJourneyDiagnostic){
 b.tracked++;b.delayed+=Number(row.delayed);b.outcome[row.outcome]++;
 const elapsed=row.resolvedRound-row.acquiredRound;
 if(["played","triple","magnetic","sold"].includes(row.outcome)){b.laterRecruitUse+=Number(elapsed>=1);b.elapsedToUseSum+=elapsed;}
 if(row.outcome==="combat-hand-summon"){b.firstSameCombat+=Number(elapsed===0);b.laterCombatUse+=Number(elapsed>=1);b.elapsedToUseSum+=elapsed;}
}
let completed=0,truncated=0,steps=0;const total=make(),byOrigin:Record<string,Bucket>={},byProfile:Record<string,Bucket>={},byPaidEffect:Record<string,Bucket>={},byPressure:Record<string,Bucket>={};
for(let seed=startSeed;seed<startSeed+seeds;seed++){
 let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V71_ROSTER_VERSION);
 const journey=createAiMinionJourneySession(row=>{
  if(row.acquiredRound<6)return;
  const groups=[total,byOrigin[row.origin]??=make(),byProfile[row.profile]??=make(),byPressure[row.origin+"/hand-"+(row.handBefore>=7?"7+":"0-6")]??=make()];
  if(row.paidSpell)groups.push(byPaidEffect[row.paidSpell.effect]??=make());
  for(const b of groups)add(b,row);
 });
 for(let n=0;n<80&&state.phase!=="gameOver";n++){
  state=journey.advance(state);steps++;
 }
 journey.close(state.round);
 if(state.phase==="gameOver")completed++;else truncated++;
}
console.log(JSON.stringify({rules:aiLateGamePoolIdentity("frostlamp",S15_V71_ROSTER_VERSION),startSeed,seeds,completed,truncated,steps,total,byOrigin,byProfile,byPaidEffect,byPressure,
 scope:"first actual observed use or terminal of discover/effect-draw/generated-copy minion held at original recruit end from round>=6 (all tavern tiers); exact carried physical ids, four actual hand-to-combat summon paths, recruit play/triple/magnetize/sale; first recognized event only; absence unknown removal, elimination and winner-held separate; no combat stat contribution, eventual board survival, value, or causal inference; combat-only temporary copy counts as use not permanent placement",
 engineSha256:createHash("sha256").update(readFileSync(new URL("../lib/game/engine.ts",import.meta.url))).digest("hex")},null,2));if(truncated)process.exitCode=1;
