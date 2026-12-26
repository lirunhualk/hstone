/** Real natural spell pulses, actual attempted summons and physical tokens;
 * not an AI policy comparison. */
import {createHash} from "node:crypto";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics} from "../lib/game/engine.ts";
import {rosterRotationEligibility,tierSevenDefinitionsForRosterVersion} from "../lib/game/content.ts";
import {tavernSpellRotationEligibility} from "../lib/game/tavern-spells.ts";
import {S15_V138_ROSTER_VERSION} from "../lib/game/s15-rotation-v138.ts";
import {S15_OSSIFIER_ID,S15_V139_ROSTER_VERSION,OSSIFIER_CASTS_COUNTER} from "../lib/game/s15-rotation-v139.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
const version=S15_V139_ROSTER_VERSION,id=S15_OSSIFIER_ID;
const range={startSeed:102580001,seeds:32};
const {poolExcluded,excluded}=rosterRotationEligibility(version),spell=tavernSpellRotationEligibility(version);
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const check=(ok:unknown,msg:string)=>{if(!ok)throw Error(msg);};
type Count={shop:number;hand:number;board:number;purchases:number;pulses:number;latePulses:number;goldenPulses:number;attempts:number;actualTokens:number;fullBoardPulses:number;combatSummons:number};
const blank=():Count=>({shop:0,hand:0,board:0,purchases:0,pulses:0,latePulses:0,goldenPulses:0,attempts:0,actualTokens:0,fullBoardPulses:0,combatSummons:0});
const total=blank(),perProfile:Record<string,Count>={};
for(let i=1;i<=7;i++)perProfile[getAiStrategyProfile("player-"+i).id]??=blank();
const add=(seat:string,k:keyof Count,n=1)=>{const row=perProfile[getAiStrategyProfile(seat).id];row[k]+=n;total[k]+=n;};
let completed=0,phases=0,parity=0,undeadLobbies=0;
const receipts:unknown[]=[],activeGames=new Set<number>();
check(hash(tierSevenDefinitionsForRosterVersion(version))===hash(tierSevenDefinitionsForRosterVersion(S15_V138_ROSTER_VERSION)),"changed tier-seven");
check(hash(spell)===hash(tavernSpellRotationEligibility(S15_V138_ROSTER_VERSION)),"changed spells");
assertAiBenchmarkSeedAccess(range);
for(let seed=range.startSeed;seed<range.startSeed+range.seeds;seed++){
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,version),steps=0;
  const undead=state.activeTribes.includes("undead");if(undead)undeadLobbies++;
  check(undead?state.pool[id]>0:state.pool[id]===0,"wrong Undead pool "+seed);
  while(state.phase!=="gameOver"&&steps<80){
    check(!poolExcluded.some(x=>Object.hasOwn(state.pool,x)),"retired ordinary cards");
    for(const p of state.players){if(p.id==="player-0")continue;
      for(const [zone,cards] of [["shop",p.shop],["hand",p.hand],["board",p.board]] as const)for(const c of cards){
        check(!excluded.includes(c.definitionId),"retired card in state");
        if(c.kind==="minion"&&c.definitionId===id)add(p.id,zone);
        if(c.kind==="minion"&&c.effectCounters?.[OSSIFIER_CASTS_COUNTER]!==undefined)
          check(c.definitionId===id&&c.effectCounters[OSSIFIER_CASTS_COUNTER]>=0&&c.effectCounters[OSSIFIER_CASTS_COUNTER]<=3,"counter leakage");
      }
    }
    const next=advanceHeadlessGameWithRecruitFlowDiagnostics(state,row=>{
      if(row.seat==="player-0")return;
      const purchases=row.purchases.filter(p=>p.definitionId===id).length;if(purchases)add(row.seat,"purchases",purchases);
      for(const a of row.ossifierPulses??[]){
        check(a.used>=1&&a.used<=3&&a.attempts===(a.golden?2:1)&&a.summonedIds.length<=a.attempts,"invalid pulse");
        check(new Set(a.summonedIds).size===a.summonedIds.length,"duplicate token");
        add(row.seat,"pulses");if(row.round>=9)add(row.seat,"latePulses");if(a.golden)add(row.seat,"goldenPulses");
        add(row.seat,"attempts",a.attempts);add(row.seat,"actualTokens",a.summonedIds.length);if(a.boardBefore===7)add(row.seat,"fullBoardPulses");
        activeGames.add(seed);receipts.push({seed,round:row.round,seat:row.seat,...a});
      }
    });
    if(state.phase==="recruit"){
      for(const battle of next.lastRoundBattles.filter(b=>b.round===state.round)){
        for(const e of battle.events)if(e.type==="summon"&&e.minion?.definitionId==="live-skeleton-token"&&e.actorMinion?.definitionId===id&&e.actorPlayerId&&e.actorPlayerId!=="player-0")add(e.actorPlayerId,"combatSummons");
      }
    }
    check(hash(next)===hash(advanceHeadlessGame(state)),"instrumented parity "+seed+"/"+steps);
    state=next;steps++;parity++;
  }
  check(state.phase==="gameOver","truncated game "+seed);completed++;phases+=steps;
  console.error(seed,steps,completed,total.pulses,total.actualTokens);
}
console.log(JSON.stringify({version,poolHash:aiLateGamePoolIdentity("frostlamp",version).poolHash,range,completed,phases,parity,undeadLobbies,activeGames:activeGames.size,total,perProfile,receipts,
  scope:"Actual recruit source pulses and immediate physical Skeleton additions; full board is an attempted summon, not an actual token. Combat event count is separate and only if event actor print is explicit. No strength claim."},null,2));
