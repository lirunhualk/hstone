/** Rule smoke: actual third Elemental play copies actual visible Tavern stats. */
import {createHash} from "node:crypto";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics} from "../lib/game/engine.ts";
import {rosterRotationEligibility,tierSevenDefinitionsForRosterVersion} from "../lib/game/content.ts";
import {tavernSpellRotationEligibility} from "../lib/game/tavern-spells.ts";
import {S15_V142_ROSTER_VERSION} from "../lib/game/s15-rotation-v142.ts";
import {S15_UNBOUND_TEMPEST_ID,S15_V143_ROSTER_VERSION} from "../lib/game/s15-rotation-v143.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
const version=S15_V143_ROSTER_VERSION,id=S15_UNBOUND_TEMPEST_ID,range={startSeed:102670001,seeds:48};
const {poolExcluded,excluded}=rosterRotationEligibility(version),spell=tavernSpellRotationEligibility(version);
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
function check(ok:unknown,msg:string):asserts ok{if(!ok)throw Error(msg);}
type Count={shop:number;hand:number;board:number;purchases:number;pulses:number;nonemptyPulses:number;emptyPulses:number;
  goldenPulses:number;latePulses:number;directAttack:number;directHealth:number;sourceInitialBattle:number;tiePulses:number};
const blank=():Count=>({shop:0,hand:0,board:0,purchases:0,pulses:0,nonemptyPulses:0,emptyPulses:0,goldenPulses:0,
  latePulses:0,directAttack:0,directHealth:0,sourceInitialBattle:0,tiePulses:0});
const total=blank(),perProfile:Record<string,Count>={};
for(let i=1;i<=7;i++)perProfile[getAiStrategyProfile("player-"+i).id]??=blank();
const add=(seat:string,k:keyof Count,n=1)=>{const row=perProfile[getAiStrategyProfile(seat).id];row[k]+=n;total[k]+=n;};
let completed=0,phases=0,parity=0,elementalLobbies=0;
const receipts:unknown[]=[],activeGames=new Set<number>(),physicalSeats=new Set<string>(),physicalSources=new Set<string>();
check(hash(tierSevenDefinitionsForRosterVersion(version))===hash(tierSevenDefinitionsForRosterVersion(S15_V142_ROSTER_VERSION)),"changed tier-seven");
check(hash(spell)===hash(tavernSpellRotationEligibility(S15_V142_ROSTER_VERSION)),"changed spells");
assertAiBenchmarkSeedAccess(range);
for(let seed=range.startSeed;seed<range.startSeed+range.seeds;seed++){
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,version),steps=0;
  if(state.activeTribes.includes("elemental")){elementalLobbies++;check(state.pool[id]>0,"missing elemental pool");}
  else check(state.pool[id]===0,"unexpected pool");
  while(state.phase!=="gameOver"&&steps<80){
    check(!poolExcluded.some(x=>Object.hasOwn(state.pool,x)),"retired ordinary cards");
    for(const p of state.players){if(p.id==="player-0")continue;
      for(const [zone,cards] of [["shop",p.shop],["hand",p.hand],["board",p.board]] as const)for(const c of cards){
        check(!excluded.includes(c.definitionId),"excluded card in state");
        if(c.kind==="minion"&&c.definitionId===id)add(p.id,zone);
      }
    }
    const owners:Array<{seat:string;round:number;sourceId:string}>=[];
    const next=advanceHeadlessGameWithRecruitFlowDiagnostics(state,row=>{
      if(row.seat==="player-0")return;
      add(row.seat,"purchases",row.purchases.filter(p=>p.definitionId===id).length);
      for(const p of row.tempestPulses??[]){
        check(p.sourceId&&p.attackGain===p.donorAttack*(p.sourceGolden?2:1)&&p.healthGain===p.donorHealth*(p.sourceGolden?2:1),"wrong direct scale");
        check(p.sourceAttackAfter>=p.sourceAttackBefore+p.attackGain&&p.sourceHealthAfter>=p.sourceHealthBefore+p.healthGain,"growth not applied");
        const living=p.visibleDonors.filter(d=>d.health>0);
        if(p.donorId){
          const donor=living.find(d=>d.id===p.donorId);
          check(donor&&donor.health===Math.max(...living.map(d=>d.health))&&donor.attack===p.donorAttack&&donor.health===p.donorHealth,"wrong visible donor");
          add(row.seat,"nonemptyPulses");
          if(living.filter(d=>d.health===donor.health).length>1)add(row.seat,"tiePulses");
        }else{
          check(!living.length&&p.donorAttack===0&&p.donorHealth===0,"unexpected empty pulse");
          add(row.seat,"emptyPulses");
        }
        add(row.seat,"pulses");add(row.seat,"directAttack",p.attackGain);add(row.seat,"directHealth",p.healthGain);
        if(row.round>=9)add(row.seat,"latePulses");if(p.sourceGolden)add(row.seat,"goldenPulses");
        activeGames.add(seed);physicalSeats.add(seed+"/"+row.seat);physicalSources.add(seed+"/"+row.seat+"/"+p.sourceId);
        owners.push({seat:row.seat,round:row.round,sourceId:p.sourceId});
        receipts.push({seed,seat:row.seat,round:row.round,...p});
      }
    });
    for(const a of owners){
      const battle=next.lastRoundBattles.find(b=>b.round===a.round&&(b.playerAId===a.seat||(!b.isGhost&&b.playerBId===a.seat)));
      check(battle?.initialBoards[a.seat],"missing actual initial warband");
      if(battle.initialBoards[a.seat].some(c=>c.instanceId===a.sourceId))add(a.seat,"sourceInitialBattle");
    }
    check(hash(next)===hash(advanceHeadlessGame(state)),"instrumented parity "+seed+"/"+steps);
    state=next;steps++;parity++;
  }
  check(state.phase==="gameOver","truncated "+seed);completed++;phases+=steps;
  console.error(seed,steps,completed,total.purchases,total.pulses,total.nonemptyPulses,total.directAttack,total.directHealth);
}
console.log(JSON.stringify({version,poolHash:aiLateGamePoolIdentity("frostlamp",version).poolHash,range,completed,phases,parity,elementalLobbies,
  activeGames:activeGames.size,physicalSeats:physicalSeats.size,physicalSources:physicalSources.size,total,perProfile,receipts,
  scope:"Actual native three-card-play threshold; donor chosen from actual visible highest-Health offers, direct printed stat gains, and same-round source physical card in initial combat. Multiple pulses in one game are not independent; no strength or rank claim."},null,2));
