/** Rule smoke: real paid activations and exact ritual-source combat attempts. */
import {createHash} from "node:crypto";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics,type AiRitualCombatReceipt} from "../lib/game/engine.ts";
import {rosterRotationEligibility,tierSevenDefinitionsForRosterVersion} from "../lib/game/content.ts";
import {tavernSpellRotationEligibility} from "../lib/game/tavern-spells.ts";
import {S15_V140_ROSTER_VERSION} from "../lib/game/s15-rotation-v140.ts";
import {S15_SCARETAKER_ID,S15_V141_ROSTER_VERSION} from "../lib/game/s15-rotation-v141.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
const version=S15_V141_ROSTER_VERSION,id=S15_SCARETAKER_ID,range={startSeed:102620001,seeds:32};
const {poolExcluded,excluded}=rosterRotationEligibility(version),spell=tavernSpellRotationEligibility(version);
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
function check(ok:unknown,msg:string):asserts ok{if(!ok)throw Error(msg);}
type Count={shop:number;hand:number;board:number;purchases:number;activations:number;lateActivations:number;goldenActivations:number;
  paidGold:number;rituals:number;initialBoardRituals:number;linkedAttempts:number;linkedSameRound:number;linkedLaterRound:number;
  linkedSuccess:number;linkedOverflow:number;linkedOriginalHost:number;linkedSameTarget:number};
const blank=():Count=>({shop:0,hand:0,board:0,purchases:0,activations:0,lateActivations:0,goldenActivations:0,
  paidGold:0,rituals:0,initialBoardRituals:0,linkedAttempts:0,linkedSameRound:0,linkedLaterRound:0,
  linkedSuccess:0,linkedOverflow:0,linkedOriginalHost:0,linkedSameTarget:0});
const total=blank(),perProfile:Record<string,Count>={};
for(let i=1;i<=7;i++)perProfile[getAiStrategyProfile("player-"+i).id]??=blank();
const add=(seat:string,k:keyof Count,n=1)=>{const row=perProfile[getAiStrategyProfile(seat).id];row[k]+=n;total[k]+=n;};
let completed=0,phases=0,parity=0,undeadLobbies=0;
const activationReceipts:unknown[]=[],combatReceipts:unknown[]=[],activeGames=new Set<number>(),linkedGames=new Set<number>();
let uniqueLinkedIds=0;
check(hash(tierSevenDefinitionsForRosterVersion(version))===hash(tierSevenDefinitionsForRosterVersion(S15_V140_ROSTER_VERSION)),"changed tier-seven");
check(hash(spell)===hash(tavernSpellRotationEligibility(S15_V140_ROSTER_VERSION)),"changed spells");
assertAiBenchmarkSeedAccess(range);
for(let seed=range.startSeed;seed<range.startSeed+range.seeds;seed++){
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,version),steps=0;
  const undead=state.activeTribes.includes("undead");if(undead)undeadLobbies++;
  check(undead?state.pool[id]>0:state.pool[id]===0,"wrong pool "+seed);
  const paidById=new Map<string,{round:number;targetId:string}>(),linkedIds=new Set<string>();
  while(state.phase!=="gameOver"&&steps<80){
    check(!poolExcluded.some(x=>Object.hasOwn(state.pool,x)),"retired ordinary cards");
    for(const p of state.players){if(p.id==="player-0")continue;
      for(const [zone,cards] of [["shop",p.shop],["hand",p.hand],["board",p.board]] as const)for(const c of cards){
        check(!excluded.includes(c.definitionId),"excluded card in state");
        if(c.kind==="minion"&&c.definitionId===id)add(p.id,zone);
      }
    }
    const newThisRound:Array<{seat:string;round:number;ritualId:string;targetId:string}>=[];
    const combat:AiRitualCombatReceipt[]=[];
    const next=advanceHeadlessGameWithRecruitFlowDiagnostics(state,row=>{
      if(row.seat==="player-0")return;
      const bought=row.purchases.filter(p=>p.definitionId===id).length;if(bought)add(row.seat,"purchases",bought);
      for(const a of row.activations??[]){
        if(a.sourceDefinitionId!==id)continue;
        const ids=a.ritualAddedIds;
        check(a.goldCost===1&&a.targetId&&a.targetId!==a.sourceId&&ids&&ids.length>=1&&ids.length<=(a.sourceGolden?6:3),"invalid paid receipt");
        add(row.seat,"activations");add(row.seat,"paidGold",1);add(row.seat,"rituals",ids.length);
        if(row.round>=9)add(row.seat,"lateActivations");if(a.sourceGolden)add(row.seat,"goldenActivations");
        activeGames.add(seed);
        for(const ritualId of ids){
          const key=row.seat+"/"+ritualId;check(!paidById.has(key),"duplicate paid ritual ID");
          paidById.set(key,{round:row.round,targetId:a.targetId});newThisRound.push({seat:row.seat,round:row.round,ritualId,targetId:a.targetId});
        }
        activationReceipts.push({seed,seat:row.seat,round:row.round,...a});
      }
    },false,false,undefined,undefined,undefined,undefined,undefined,false,r=>combat.push(r));
    for(const a of newThisRound){
      const battle=next.lastRoundBattles.find(b=>b.round===a.round&&(b.playerAId===a.seat||(!b.isGhost&&b.playerBId===a.seat)));
      check(battle?.initialBoards[a.seat],"missing actual initial warband");
      if(battle.initialBoards[a.seat].some(c=>c.learnedDeathrattles?.some(r=>r.sourceInstanceId===a.ritualId)))add(a.seat,"initialBoardRituals");
    }
    for(const r of combat){
      check((r.summonedId!==null)===(r.boardBefore<7),"actual attempt capacity mismatch");
      if(r.ghost||r.seat==="player-0")continue;
      const key=r.seat+"/"+r.ritualId,origin=paidById.get(key);
      if(!origin)continue;
      check(r.round>=origin.round,"future ritual ID");linkedIds.add(key);linkedGames.add(seed);
      add(r.seat,"linkedAttempts");add(r.seat,r.round===origin.round?"linkedSameRound":"linkedLaterRound");
      add(r.seat,r.summonedId?"linkedSuccess":"linkedOverflow");
      if(r.originalHost)add(r.seat,"linkedOriginalHost");if(r.hostId===origin.targetId)add(r.seat,"linkedSameTarget");
      combatReceipts.push({seed,activationRound:origin.round,activationTarget:origin.targetId,...r});
    }
    check(hash(next)===hash(advanceHeadlessGame(state)),"instrumented parity "+seed+"/"+steps);
    state=next;steps++;parity++;
  }
  check(state.phase==="gameOver","truncated "+seed);completed++;phases+=steps;uniqueLinkedIds+=linkedIds.size;
  console.error(seed,steps,completed,total.purchases,total.activations,total.linkedAttempts,total.linkedOverflow);
}
console.log(JSON.stringify({version,poolHash:aiLateGamePoolIdentity("frostlamp",version).poolHash,range,completed,phases,parity,undeadLobbies,
  activeGames:activeGames.size,linkedGames:linkedGames.size,uniqueLinkedIds,total,perProfile,activationReceipts,combatReceipts,
  scope:"Actual paid activations, exact physical enchantment source IDs, original/clone hosts and real combat attempts (including full-board failed summons). Later copies may use the same source lineage. No causal strength or victory claim."},null,2));
