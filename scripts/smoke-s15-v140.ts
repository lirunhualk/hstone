/** Real natural headless rule smoke. No formal strategy comparison. */
import {createHash} from "node:crypto";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics} from "../lib/game/engine.ts";
import {rosterRotationEligibility,tierSevenDefinitionsForRosterVersion} from "../lib/game/content.ts";
import {tavernSpellRotationEligibility} from "../lib/game/tavern-spells.ts";
import {S15_V139_ROSTER_VERSION} from "../lib/game/s15-rotation-v139.ts";
import {S15_THUNDERING_ABOMINATION_ID,S15_V140_ROSTER_VERSION} from "../lib/game/s15-rotation-v140.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
const version=S15_V140_ROSTER_VERSION,id=S15_THUNDERING_ABOMINATION_ID,range={startSeed:102600001,seeds:32};
const {poolExcluded,excluded}=rosterRotationEligibility(version),spell=tavernSpellRotationEligibility(version);
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
function check(ok:unknown,msg:string):asserts ok{if(!ok)throw Error(msg);}
type Count={shop:number;hand:number;board:number;purchases:number;latePurchases:number;combatNormal:number;combatOverflow:number;lateCombat:number;retained:number;retainedAttack:number;retainedHealth:number};
const blank=():Count=>({shop:0,hand:0,board:0,purchases:0,latePurchases:0,combatNormal:0,combatOverflow:0,lateCombat:0,retained:0,retainedAttack:0,retainedHealth:0});
const total=blank(),perProfile:Record<string,Count>={};
for(let i=1;i<=7;i++)perProfile[getAiStrategyProfile("player-"+i).id]??=blank();
const add=(seat:string,k:keyof Count,n=1)=>{const row=perProfile[getAiStrategyProfile(seat).id];row[k]+=n;total[k]+=n;};
let completed=0,phases=0,parity=0,undeadLobbies=0;
const receipts:unknown[]=[],activeGames=new Set<number>(),purchaseGames=new Set<number>();
check(hash(tierSevenDefinitionsForRosterVersion(version))===hash(tierSevenDefinitionsForRosterVersion(S15_V139_ROSTER_VERSION)),"changed tier-seven");
check(hash(spell)===hash(tavernSpellRotationEligibility(S15_V139_ROSTER_VERSION)),"changed spells");
assertAiBenchmarkSeedAccess(range);
for(let seed=range.startSeed;seed<range.startSeed+range.seeds;seed++){
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,version),steps=0;
  const undead=state.activeTribes.includes("undead");if(undead)undeadLobbies++;
  check(undead?state.pool[id]>0:state.pool[id]===0,"wrong pool "+seed);
  while(state.phase!=="gameOver"&&steps<80){
    check(!poolExcluded.some(x=>Object.hasOwn(state.pool,x)),"retired ordinary cards");
    for(const p of state.players){if(p.id==="player-0")continue;
      for(const [zone,cards] of [["shop",p.shop],["hand",p.hand],["board",p.board]] as const)for(const c of cards){
        check(!excluded.includes(c.definitionId),"excluded card in state");
        if(c.kind==="minion"&&c.definitionId===id)add(p.id,zone);
      }
    }
    const next=advanceHeadlessGameWithRecruitFlowDiagnostics(state,row=>{
      if(row.seat==="player-0")return;
      const bought=row.purchases.filter(p=>p.definitionId===id).length;if(bought){add(row.seat,"purchases",bought);purchaseGames.add(seed);if(row.round>=9)add(row.seat,"latePurchases",bought);}
    });
    if(state.phase==="recruit"){
      for(const battle of next.lastRoundBattles.filter(b=>b.round===state.round)){
        for(const e of battle.events){
          if(e.type!=="buff"||e.actorMinion?.definitionId!==id||e.actorInstanceId!==e.targetInstanceId||!e.actorPlayerId||e.actorPlayerId==="player-0"||!e.message.includes("召唤亡灵"))continue;
          if(battle.isGhost&&battle.playerBId===e.actorPlayerId){check(!e.retained,"ghost retention");continue;}
          const overflow=e.message.includes("放不下"),expected=(overflow?9:3)*(e.actorMinion.golden?2:1);
          check(e.attackDelta===expected&&(e.healthDelta??0)>=expected,"wrong typed gain");
          add(e.actorPlayerId,overflow?"combatOverflow":"combatNormal");
          if(state.round>=9)add(e.actorPlayerId,"lateCombat");
          if(e.retained){add(e.actorPlayerId,"retained");add(e.actorPlayerId,"retainedAttack",expected);add(e.actorPlayerId,"retainedHealth",expected);}
          activeGames.add(seed);
          receipts.push({seed,round:state.round,seat:e.actorPlayerId,instanceId:e.actorInstanceId,overflow,golden:e.actorMinion.golden,
            attack:e.attackDelta,health:e.healthDelta,retained:e.retained===true});
        }
      }
    }
    check(hash(next)===hash(advanceHeadlessGame(state)),"instrumented parity "+seed+"/"+steps);
    state=next;steps++;parity++;
  }
  check(state.phase==="gameOver","truncated "+seed);completed++;phases+=steps;
  console.error(seed,steps,completed,total.purchases,total.combatNormal,total.combatOverflow);
}
console.log(JSON.stringify({version,poolHash:aiLateGamePoolIdentity("frostlamp",version).poolHash,range,completed,phases,parity,undeadLobbies,purchaseGames:purchaseGames.size,activeGames:activeGames.size,total,perProfile,receipts,
  scope:"Actual purchases and typed self-buff events in combat, not recruit counterfactuals; retained printed deltas are immediate writeback events, not eventual retained stats or victory."},null,2));
