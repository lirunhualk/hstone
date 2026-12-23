/** Actual same-recruit minion acquisition and lifecycle. No inferred purchases. */
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {S15_V70_ROSTER_VERSION} from "../lib/game/content.ts";
import {advanceHeadlessGameWithMinionResourceDiagnostics,type AiMinionResourceDiagnostic} from "../lib/game/engine.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
const v2=process.argv.includes("--paid-cast-v2");
const startSeed=v2?99_125_001:99_120_001,seeds=24;
assertAiBenchmarkSeedAccess({startSeed,seeds});
type Bucket={acquired:number;played:number;tripled:number;magnetized:number;sold:number;delayed:number;heldReserved:number;heldImmediateAction:number;heldBoardFull:number;heldFullHand:number;outcome:Record<AiMinionResourceDiagnostic["outcome"],number>};
function make():Bucket{return {acquired:0,played:0,tripled:0,magnetized:0,sold:0,delayed:0,heldReserved:0,heldImmediateAction:0,heldBoardFull:0,heldFullHand:0,outcome:{board:0,hand:0,triple:0,magnetic:0,sold:0,removed:0}}}
function add(b:Bucket,row:AiMinionResourceDiagnostic){
 b.acquired++;b.played+=Number(row.played);b.tripled+=Number(row.tripled);b.magnetized+=Number(row.magnetized);b.sold+=Number(row.sold);b.delayed+=Number(row.delayed);
 b.outcome[row.outcome]++;
 if(row.outcome==="hand"){b.heldReserved+=Number(row.heldReserved);b.heldImmediateAction+=Number(row.heldImmediateAction!==null);b.heldBoardFull+=Number(row.endBoardSize>=7);b.heldFullHand+=Number(row.endHandSize>=10);}
}
type PaidBucket={observedPurchases:number;goldQuote:number;healthQuote:number;trackedMinions:number;allHeldPurchases:number;anyBoardTripleMagnetic:number;anySold:number;fullBoardAtBuy:number;hand7PlusAtBuy:number};
function paidBucket():PaidBucket{return {observedPurchases:0,goldQuote:0,healthQuote:0,trackedMinions:0,allHeldPurchases:0,anyBoardTripleMagnetic:0,anySold:0,fullBoardAtBuy:0,hand7PlusAtBuy:0}}
const paidRows=new Map<string,AiMinionResourceDiagnostic[]>();
const paidTotal=paidBucket(),paidByEffect:Record<string,PaidBucket>={},paidByEffectPressure:Record<string,PaidBucket>={};
let completed=0,truncated=0,steps=0;const total=make(),byOrigin:Record<string,Bucket>={},byProfile:Record<string,Bucket>={},byOriginProfile:Record<string,Bucket>={},byHandPressure:Record<string,Bucket>={};
for(let seed=startSeed;seed<startSeed+seeds;seed++){
 let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V70_ROSTER_VERSION);
 for(let n=0;n<80&&state.phase!=="gameOver";n++){
  state=advanceHeadlessGameWithMinionResourceDiagnostics(state,row=>{
   if(row.round<6||row.tier<3)return;
   if(v2&&row.paidSpell){
    const key=seed+"/"+row.paidSpell.instanceId;
    const rows=paidRows.get(key)??[];rows.push(row);paidRows.set(key,rows);
   }
   for(const bucket of [total,byOrigin[row.origin]??=make(),byProfile[row.profile]??=make(),byOriginProfile[row.origin+"/"+row.profile]??=make(),byHandPressure[row.origin+"/hand-"+(row.handBefore>=7?"7+":row.handBefore>=4?"4-6":"0-3")]??=make()])add(bucket,row);
  });steps++;
 }
 if(state.phase==="gameOver")completed++;else truncated++;
}
for(const rows of paidRows.values()){
 const q=rows[0].paidSpell!;
 for(const b of [paidTotal,paidByEffect[q.effect]??=paidBucket(),paidByEffectPressure[q.effect+"/hand-"+(q.handBefore>=7?"7+":"0-6")+"/board-"+(q.boardBefore>=7?"full":"open")]??=paidBucket()]){
  b.observedPurchases++;b.trackedMinions+=rows.length;b.goldQuote+=q.currency==="gold"?q.cost:0;b.healthQuote+=q.currency==="health"?q.cost:0;
  b.allHeldPurchases+=Number(rows.every(r=>r.outcome==="hand"));
  b.anyBoardTripleMagnetic+=Number(rows.some(r=>["board","triple","magnetic"].includes(r.outcome)));
  b.anySold+=Number(rows.some(r=>r.outcome==="sold"));b.fullBoardAtBuy+=Number(q.boardBefore>=7);b.hand7PlusAtBuy+=Number(q.handBefore>=7);
 }
}
console.log(JSON.stringify({rules:aiLateGamePoolIdentity("frostlamp",S15_V70_ROSTER_VERSION),startSeed,seeds,completed,truncated,steps,total,byOrigin,byProfile,byOriginProfile,byHandPressure,...(v2?{paidTotal,paidByEffect,paidByEffectPressure,paidScope:"distinct actual same-recruit spell purchases matched to their physical cast and actual tracked acquisition occurring inside that cast effect (including nested effects, not later cast reactions); quote counted once per purchased spell, only purchases with at least one observed tagged minion, missing/no-generation not included; no causal benefit or waste inference"}:{}),
 scope:"actual selected discover minions added to hand, effect draws and explicit generated copies during same AI recruit round>=6 tier>=3; not all generated effects/trinket start-of-recruit or combat grants, no prevented full-hand acquisitions; exact physical instance outcome at pre-end-of-turn, triple/attachment terminal tracked, other removed unknown; subsequent-round realization, combat value, alternative offers and causal strength not inferred; heldImmediateAction is baseline eligible current single-card action after reservation/safety, not oracle optimality",
 engineSha256:createHash("sha256").update(readFileSync(new URL("../lib/game/engine.ts",import.meta.url))).digest("hex")},null,2));if(truncated)process.exitCode=1;
