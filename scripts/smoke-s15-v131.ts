/** Natural rule and resource-settlement smoke, no cross-pool policy comparison. */
import {createHash} from "node:crypto";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics,type AiBloodfinCopy} from "../lib/game/engine.ts";
import {rosterRotationEligibility,tierSevenDefinitionsForRosterVersion} from "../lib/game/content.ts";
import {tavernSpellRotationEligibility} from "../lib/game/tavern-spells.ts";
import {S15_V130_ROSTER_VERSION,S15_FUTUREFIN_ID} from "../lib/game/s15-rotation-v130.ts";
import {S15_V131_ROSTER_VERSION,S15_BLOODFIN_SCHOLAR_ID} from "../lib/game/s15-rotation-v131.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
const version=S15_V131_ROSTER_VERSION,seedRanges=[{startSeed:102150001,seeds:6},{startSeed:102160001,seeds:6}];
const {poolExcluded,excluded}=rosterRotationEligibility(version),spell=tavernSpellRotationEligibility(version);
const totals={shop:0,hand:0,board:0},perProfile:Record<string,{shop:number;hand:number;board:number}>={};
const owned=new Set<string>(),purchased=new Set<string>(),copyRows:Array<AiBloodfinCopy&{seed:number}>=[];
let completed=0,truncated=0,phases=0,parity=0,murlocLobbies=0,purchases=0;
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const check=(ok:unknown,msg:string)=>{if(!ok)throw Error(msg);};
check(hash(tierSevenDefinitionsForRosterVersion(version))===hash(tierSevenDefinitionsForRosterVersion(S15_V130_ROSTER_VERSION)),"wrong Tier 7 registry");
for(const range of seedRanges)assertAiBenchmarkSeedAccess(range);
for(const {startSeed,seeds} of seedRanges)for(let seed=startSeed;seed<startSeed+seeds;seed++){
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,version),steps=0;
  const norgannon=state.systemEventId==="system-event-norgannon",murloc=state.activeTribes.includes("murloc");
  if(murloc)murlocLobbies++;
  check(murloc?state.pool[S15_BLOODFIN_SCHOLAR_ID]>0:state.pool[S15_BLOODFIN_SCHOLAR_ID]===0,"wrong initial stock "+seed);
  while(state.phase!=="gameOver"&&steps<60){
    check(!poolExcluded.some(id=>Object.hasOwn(state.pool,id)),"forbidden pool "+seed);
    check(!spell.excluded.some(id=>Object.hasOwn(state.spellPool,id))&&spell.required.every(id=>Object.hasOwn(state.spellPool,id)),"wrong spell pool "+seed);
    check(norgannon?state.pool[S15_FUTUREFIN_ID]>=0:state.pool[S15_FUTUREFIN_ID]===0,"wrong Tier 7 ownership "+seed);
    for(const player of state.players){
      const counts=perProfile[getAiStrategyProfile(player.id).id]??={shop:0,hand:0,board:0};
      for(const zone of ["shop","hand","board"] as const)for(const card of player[zone]){
        check(!excluded.includes(card.definitionId),"forbidden card "+seed);
        if(card.definitionId!==S15_BLOODFIN_SCHOLAR_ID)continue;
        if(card.kind!=="minion")throw Error("wrong Scholar kind");
        check(card.tier===5&&card.cardId===(card.golden?"BG37_023_G":"BG37_023"),"wrong current print");
        counts[zone]++;totals[zone]++;
        if(zone==="shop")check(murloc&&player.tavernTier>=5,"illegal shop Scholar "+seed);
        else if(player.alive)owned.add(seed+"/"+player.id+"/"+card.instanceId);
      }
      for(const card of player.ghostHand??[])check(!excluded.includes(card.definitionId),"forbidden ghost hand");
    }
    const next=advanceHeadlessGameWithRecruitFlowDiagnostics(state,r=>{
      for(const purchase of r.purchases.filter(c=>c.definitionId===S15_BLOODFIN_SCHOLAR_ID)){
        purchases++;purchased.add(seed+"/"+r.seat+"/"+purchase.instanceId);
      }
    },false,false,undefined,undefined,undefined,r=>copyRows.push({...r,seed}));
    check(hash(next)===hash(advanceHeadlessGame(state)),"observer changed state "+seed+"/"+steps);
    state=next;steps++;parity++;
  }
  if(state.phase==="gameOver")completed++;else truncated++;
  phases+=steps;console.error(seed,steps,completed,truncated);
}
const actual=copyRows.filter(r=>r.actualCasts>0);
for(const row of copyRows)check(row.heldId!==null||row.actualCasts===0,"cast without held spell");
console.log(JSON.stringify({version,poolHash:aiLateGamePoolIdentity("frostlamp",version).poolHash,seedRanges,completed,truncated,phases,parity,murlocLobbies,
  totals,perProfile,purchases,purchasedPhysical:purchased.size,ownedPhysical:owned.size,printedPulses:copyRows.length,
  noHeldSpell:copyRows.filter(r=>r.heldId===null).length,actualPulses:actual.length,actualTavernCasts:actual.reduce((n,r)=>n+r.actualCasts,0),
  sourceTargetPulses:actual.filter(r=>r.sourceTarget).length,originalRetainedPulses:actual.filter(r=>r.originalStillHeld).length,
  copyRows,scope:"Natural real copies and original retention; no causal rank or overall policy comparison."},null,2));
if(truncated)process.exitCode=1;
