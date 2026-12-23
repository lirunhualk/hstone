import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {S15_V78_ROSTER_VERSION} from "../lib/game/content.ts";
import {createAiFreezeSettlementSession,type AiFreezeSettlementDiagnostic} from "../lib/game/engine.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
const startSeed=99_540_001,seeds=24;assertAiBenchmarkSeedAccess({startSeed,seeds});
const rows:AiFreezeSettlementDiagnostic[]=[];
let completed=0,truncated=0,steps=0;
for(let seed=startSeed;seed<startSeed+seeds;seed++){
  const session=createAiFreezeSettlementSession(row=>rows.push(row));
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V78_ROSTER_VERSION);
  for(let i=0;i<80&&state.phase!=="gameOver";i++){state=session.advance(state);steps++;}
  session.close();
  if(state.phase==="gameOver")completed++;else truncated++;
}
const inCandidateScope=(r:AiFreezeSettlementDiagnostic)=>r.reason==="spell"&&r.round>=8&&r.tier>=4&&r.healthAndArmor>=15&&r.minionCount>=3&&r.spellScore!==null&&r.spellScore<12;
const totals=(input:readonly AiFreezeSettlementDiagnostic[])=>{
 const matured=input.filter(r=>r.outcome==="nextRecruit");
 const noPurchase=matured.filter(r=>r.purchased===0);
 const spellOnlyNoPurchaseRefreshed=noPurchase.filter(r=>r.reason==="spell"&&r.spellTargetPreserved&&r.refreshedBeforePurchase&&r.refreshRemovedCandidate);
 return {freezes:input.length,matured:matured.length,lostBeforeNextRecruit:input.filter(r=>r.outcome==="lostBeforeNextRecruit").length,
  gameOver:input.filter(r=>r.outcome==="gameOver").length,censored:input.filter(r=>r.outcome==="censored").length,
  anyOldPurchase:matured.filter(r=>r.purchased>0).length,boughtNominated:matured.filter(r=>r.boughtMinionTarget||r.boughtSpellTarget).length,
  noOldPurchase:noPurchase.length,spellOnlyNoPurchaseRefreshed:spellOnlyNoPurchaseRefreshed.length,spellOnlyNoPurchasePaidGoldRefresh:spellOnlyNoPurchaseRefreshed.filter(r=>r.firstRefreshCurrency==="gold"&&(r.firstRefreshCost??0)>0).length};
};
const candidateScope=rows.filter(inCandidateScope);
const group=(key:"profile"|"reason")=>Object.fromEntries([...new Set(rows.map(r=>r[key]))].sort().map(k=>[k,totals(rows.filter(r=>r[key]===k))]));
console.log(JSON.stringify({rules:aiLateGamePoolIdentity("frostlamp",S15_V78_ROSTER_VERSION),startSeed,seeds,completed,truncated,steps,total:totals(rows),byProfile:group("profile"),byReason:group("reason"),candidateScope:totals(candidateScope),candidateScopeByProfile:Object.fromEntries([...new Set(rows.map(r=>r.profile))].sort().map(profile=>[profile,totals(candidateScope.filter(r=>r.profile===profile))])),rows,
 scope:"Actual frozen shop after real AI recruit; successful purchases in next live recruit, preserved IDs and observed manual refresh; disappearance alone is not a purchase or missed profit.",
 engineSha256:createHash("sha256").update(readFileSync(new URL("../lib/game/engine.ts",import.meta.url))).digest("hex")}));
if(truncated)process.exitCode=1;
