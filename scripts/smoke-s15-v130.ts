/** Natural version-isolation and actual Futurefin hand-grant smoke, no policy comparison. */
import {createHash} from "node:crypto";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics,type AiFuturefinGrant} from "../lib/game/engine.ts";
import {rosterRotationEligibility,tierSevenDefinitionsForRosterVersion} from "../lib/game/content.ts";
import {tavernSpellRotationEligibility} from "../lib/game/tavern-spells.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
import {S15_V130_ROSTER_VERSION,S15_FUTUREFIN_ID,S15_V130_RETIRED} from "../lib/game/s15-rotation-v130.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
const version=S15_V130_ROSTER_VERSION,seedRanges=[{startSeed:102120001,seeds:6},{startSeed:102130001,seeds:6}];
const {poolExcluded,excluded}=rosterRotationEligibility(version),spell=tavernSpellRotationEligibility(version);
const totals={shop:0,hand:0,board:0},perProfile:Record<string,{shop:number;hand:number;board:number}>={};
const owned=new Set<string>(),generated=new Set<string>(),poolOwned=new Set<string>(),grants:Array<AiFuturefinGrant&{seed:number}>=[];
const norgannonSeeds:number[]=[],murlocNorgannonSeeds:number[]=[];
let completed=0,truncated=0,phases=0,parity=0,purchases=0,retiredObservations=0;
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const check=(ok:unknown,msg:string)=>{if(!ok)throw Error(msg);};
const tierSeven=tierSevenDefinitionsForRosterVersion(version);
check(tierSeven.filter(d=>d.cardId==="BG34_145").length===1&&tierSeven.some(d=>d.id===S15_FUTUREFIN_ID&&d.attack===17&&d.health===23),"wrong Tier 7 registry");
for(const range of seedRanges)assertAiBenchmarkSeedAccess(range);
for(const {startSeed,seeds} of seedRanges)for(let seed=startSeed;seed<startSeed+seeds;seed++){
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,version),steps=0;
  const norgannon=state.systemEventId==="system-event-norgannon";
  if(norgannon)norgannonSeeds.push(seed);
  const eligible=state.activeTribes.includes("murloc");
  if(norgannon&&eligible)murlocNorgannonSeeds.push(seed);
  check(state.pool[S15_FUTUREFIN_ID]===(norgannon&&eligible?5:0),"wrong initial Tier 7 stock "+seed);
  while(state.phase!=="gameOver"&&steps<60){
    check(!poolExcluded.some(id=>Object.hasOwn(state.pool,id)),"forbidden pool "+seed);
    check(!spell.excluded.some(id=>Object.hasOwn(state.spellPool,id))&&spell.required.every(id=>Object.hasOwn(state.spellPool,id)),"wrong spell pool "+seed);
    check(norgannon?state.pool[S15_FUTUREFIN_ID]>=0:state.pool[S15_FUTUREFIN_ID]===0,"wrong Tier 7 ownership "+seed);
    for(const player of state.players){
      const counts=perProfile[getAiStrategyProfile(player.id).id]??={shop:0,hand:0,board:0};
      for(const zone of ["shop","hand","board"] as const)for(const card of player[zone]){
        if(S15_V130_RETIRED.includes(card.definitionId))retiredObservations++;
        check(!excluded.includes(card.definitionId),"forbidden card "+seed);
        if(card.definitionId!==S15_FUTUREFIN_ID)continue;
        if(card.kind!=="minion")throw Error("wrong Futurefin kind");
        check(card.tier===7&&card.cardId===(card.golden?"BG34_145_G":"BG34_145"),"wrong current print");
        counts[zone]++;totals[zone]++;
        if(zone==="shop")check(norgannon&&eligible,"ordinary shop Tier 7 leak "+seed);
        else if(player.alive){
          const key=seed+"/"+player.id+"/"+card.instanceId;owned.add(key);if(card.poolCopies===0)generated.add(key);else poolOwned.add(key);
        }
      }
      for(const card of player.ghostHand??[])check(!excluded.includes(card.definitionId),"forbidden ghost hand");
    }
    const next=advanceHeadlessGameWithRecruitFlowDiagnostics(state,r=>{purchases+=r.purchases.filter(c=>c.definitionId===S15_FUTUREFIN_ID).length;},
      false,false,undefined,undefined,r=>grants.push({...r,seed}));
    check(hash(next)===hash(advanceHeadlessGame(state)),"observer changed state "+seed+"/"+steps);
    state=next;steps++;parity++;
  }
  if(state.phase==="gameOver")completed++;else truncated++;
  phases+=steps;console.error(seed,steps,completed,truncated);
}
check(retiredObservations===0,"retired cards observed");
const targetGrants=grants.filter(g=>g.targetId!==null);
for(const g of grants)check(g.targetId!==null||g.actualAttack===0&&g.actualHealth===0,"no-target grant");
console.log(JSON.stringify({version,poolHash:aiLateGamePoolIdentity("frostlamp",version).poolHash,seedRanges,completed,truncated,phases,parity,norgannonSeeds,murlocNorgannonSeeds,
  totals,perProfile,purchases,retiredObservations,ownedPhysical:owned.size,ownedZeroPoolObserved:generated.size,ownedPooledObserved:poolOwned.size,
  realEndTurnAttempts:grants.length,realTargetGrants:targetGrants.length,exactPrintedDelta:targetGrants.filter(g=>g.actualAttack===g.expectedAttack&&g.actualHealth===g.expectedHealth).length,
  grants,scope:"Actual evidence of pool membership, private physical target hand grants and observed stats. No rank or policy treatment."},null,2));
if(truncated)process.exitCode=1;
