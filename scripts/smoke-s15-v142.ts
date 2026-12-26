/** Frozen rule-smoke for physical Skulker destruction and actual Gold. */
import {createHash} from "node:crypto";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics} from "../lib/game/engine.ts";
import {rosterRotationEligibility,tierSevenDefinitionsForRosterVersion} from "../lib/game/content.ts";
import {tavernSpellRotationEligibility} from "../lib/game/tavern-spells.ts";
import {S15_V141_ROSTER_VERSION} from "../lib/game/s15-rotation-v141.ts";
import {S15_GRAVEYARD_SKULKER_ID,S15_V142_ROSTER_VERSION} from "../lib/game/s15-rotation-v142.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
const version=S15_V142_ROSTER_VERSION,id=S15_GRAVEYARD_SKULKER_ID,range={startSeed:102650001,seeds:32};
const {poolExcluded,excluded}=rosterRotationEligibility(version),spell=tavernSpellRotationEligibility(version);
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
function check(ok:unknown,msg:string):asserts ok{if(!ok)throw Error(msg);}
type Count={shop:number;hand:number;board:number;purchases:number;activations:number;lateActivations:number;goldenActivations:number;
  directGold:number;destroyed:number;actualBoardAdds:number;retainedInitialBoardAdds:number;newBuyOrSpendSameTurn:number;zeroGoldActivations:number};
const blank=():Count=>({shop:0,hand:0,board:0,purchases:0,activations:0,lateActivations:0,goldenActivations:0,
  directGold:0,destroyed:0,actualBoardAdds:0,retainedInitialBoardAdds:0,newBuyOrSpendSameTurn:0,zeroGoldActivations:0});
const total=blank(),perProfile:Record<string,Count>={};
for(let i=1;i<=7;i++)perProfile[getAiStrategyProfile("player-"+i).id]??=blank();
const add=(seat:string,k:keyof Count,n=1)=>{const row=perProfile[getAiStrategyProfile(seat).id];row[k]+=n;total[k]+=n;};
let completed=0,phases=0,parity=0,undeadLobbies=0;
const activationReceipts:unknown[]=[],activeGames=new Set<number>(),physicalSeats=new Set<string>();
check(hash(tierSevenDefinitionsForRosterVersion(version))===hash(tierSevenDefinitionsForRosterVersion(S15_V141_ROSTER_VERSION)),"changed tier-seven");
check(hash(spell)===hash(tavernSpellRotationEligibility(S15_V141_ROSTER_VERSION)),"changed spells");
assertAiBenchmarkSeedAccess(range);
for(let seed=range.startSeed;seed<range.startSeed+range.seeds;seed++){
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,version),steps=0;
  if(state.activeTribes.includes("undead")){undeadLobbies++;check(state.pool[id]>0,"missing undead pool");}
  else check(state.pool[id]===0,"unexpected pool");
  const used=new Set<string>();
  while(state.phase!=="gameOver"&&steps<80){
    check(!poolExcluded.some(x=>Object.hasOwn(state.pool,x)),"retired ordinary cards");
    for(const p of state.players){if(p.id==="player-0")continue;
      for(const [zone,cards] of [["shop",p.shop],["hand",p.hand],["board",p.board]] as const)for(const c of cards){
        check(!excluded.includes(c.definitionId),"excluded card in state");
        if(c.kind==="minion"&&c.definitionId===id)add(p.id,zone);
      }
    }
    const additions:Array<{seat:string;round:number;id:string}>=[];
    const next=advanceHeadlessGameWithRecruitFlowDiagnostics(state,row=>{
      if(row.seat==="player-0")return;
      add(row.seat,"purchases",row.purchases.filter(p=>p.definitionId===id).length);
      for(const a of row.activations??[]){
        if(a.sourceDefinitionId!==id)continue;
        check(a.goldCost===0&&a.targetId&&a.targetId!==a.sourceId&&a.destroyedId===a.targetId&&a.targetStatsAfter===null&&
          a.goldGained===(a.sourceGolden?4:2)&&typeof a.goldBefore==="number"&&typeof a.goldAfter==="number"&&
          a.goldAfter>=a.goldBefore+a.goldGained&&Array.isArray(a.boardAddedIds),"invalid destroy receipt");
        check(!used.has(row.seat+"/"+row.round+"/"+a.sourceId),"duplicate physical activation");used.add(row.seat+"/"+row.round+"/"+a.sourceId);
        check(!row.afterEndTurn.board.some(c=>c.instanceId===a.destroyedId),"destroyed entity retained");
        add(row.seat,"activations");add(row.seat,"directGold",a.goldGained);add(row.seat,"destroyed");
        add(row.seat,"actualBoardAdds",a.boardAddedIds.length);
        if(row.round>=9)add(row.seat,"lateActivations");if(a.sourceGolden)add(row.seat,"goldenActivations");
        if(a.goldBefore===0)add(row.seat,"zeroGoldActivations");
        // Same-turn spending exists, but not necessarily caused by new Gold.
        if(row.afterActions.goldSpent>row.before.goldSpent)add(row.seat,"newBuyOrSpendSameTurn");
        for(const id of a.boardAddedIds)additions.push({seat:row.seat,round:row.round,id});
        activeGames.add(seed);physicalSeats.add(seed+"/"+row.seat);
        activationReceipts.push({seed,seat:row.seat,round:row.round,...a});
      }
    });
    for(const a of additions){
      const battle=next.lastRoundBattles.find(b=>b.round===a.round&&(b.playerAId===a.seat||(!b.isGhost&&b.playerBId===a.seat)));
      check(battle?.initialBoards[a.seat],"missing actual initial warband");
      if(battle.initialBoards[a.seat].some(c=>c.instanceId===a.id))add(a.seat,"retainedInitialBoardAdds");
    }
    check(hash(next)===hash(advanceHeadlessGame(state)),"instrumented parity "+seed+"/"+steps);
    state=next;steps++;parity++;
  }
  check(state.phase==="gameOver","truncated "+seed);completed++;phases+=steps;
  console.error(seed,steps,completed,total.purchases,total.activations,total.actualBoardAdds,total.retainedInitialBoardAdds);
}
console.log(JSON.stringify({version,poolHash:aiLateGamePoolIdentity("frostlamp",version).poolHash,range,completed,phases,parity,undeadLobbies,
  activeGames:activeGames.size,physicalSeats:physicalSeats.size,total,perProfile,activationReceipts,
  scope:"Actual physical zero-Gold activation, destroyed entity, direct 2/4 payout (other native death effects may also change Gold), newly created physical board bodies and initial combat retention. Same-turn spending is descriptive, not attributed to the payout. No strength or rank claim."},null,2));
