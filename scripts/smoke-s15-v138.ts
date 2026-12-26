import {createHash} from "node:crypto";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics} from "../lib/game/engine.ts";
import {rosterRotationEligibility,tierSevenDefinitionsForRosterVersion} from "../lib/game/content.ts";
import {tavernSpellRotationEligibility} from "../lib/game/tavern-spells.ts";
import {S15_V137_ROSTER_VERSION} from "../lib/game/s15-rotation-v137.ts";
import {S15_TEMPLE_KEEPER_ID,S15_V138_ROSTER_VERSION} from "../lib/game/s15-rotation-v138.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
const version=S15_V138_ROSTER_VERSION,id=S15_TEMPLE_KEEPER_ID;
const range={startSeed:102550001,seeds:24};
const {poolExcluded,excluded}=rosterRotationEligibility(version),spell=tavernSpellRotationEligibility(version);
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const check=(ok:unknown,msg:string)=>{if(!ok)throw Error(msg);};
type Count={shop:number;hand:number;board:number;purchases:number;activations:number;lateActivations:number;goldenActivations:number};
const blank=():Count=>({shop:0,hand:0,board:0,purchases:0,activations:0,lateActivations:0,goldenActivations:0});
const total=blank(),perProfile:Record<string,Count>={};
for(let i=1;i<=7;i++)perProfile[getAiStrategyProfile("player-"+i).id]??=blank();
const add=(seat:string,k:keyof Count,n=1)=>{const row=perProfile[getAiStrategyProfile(seat).id];row[k]+=n;total[k]+=n;};
let completed=0,phases=0,parity=0;
const receipts:unknown[]=[],activeGames=new Set<number>();
check(hash(tierSevenDefinitionsForRosterVersion(version))===hash(tierSevenDefinitionsForRosterVersion(S15_V137_ROSTER_VERSION)),"changed tier-seven");
check(hash(spell)===hash(tavernSpellRotationEligibility(S15_V137_ROSTER_VERSION)),"changed spells");
assertAiBenchmarkSeedAccess(range);
for(let seed=range.startSeed;seed<range.startSeed+range.seeds;seed++){
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,version),steps=0;
  check(state.pool[id]>0,"missing neutral "+seed);
  while(state.phase!=="gameOver"&&steps<80){
    check(!poolExcluded.some(x=>Object.hasOwn(state.pool,x)),"retired ordinary cards");
    for(const p of state.players){if(p.id==="player-0")continue;
      for(const [zone,cards] of [["shop",p.shop],["hand",p.hand],["board",p.board]] as const)for(const c of cards){
        check(!excluded.includes(c.definitionId),"retired card in state");
        if(c.kind==="minion"&&c.definitionId===id)add(p.id,zone);
      }
    }
    const next=advanceHeadlessGameWithRecruitFlowDiagnostics(state,row=>{
      if(row.seat==="player-0")return;
      const purchases=row.purchases.filter(p=>p.definitionId===id).length;if(purchases)add(row.seat,"purchases",purchases);
      for(const a of row.activations??[])if(a.sourceDefinitionId===id){
        check(a.goldCost===0&&a.targetId!==null&&a.targetId!==a.sourceId,"invalid Temple activation");
        add(row.seat,"activations");if(row.round>=9)add(row.seat,"lateActivations");if(a.sourceGolden)add(row.seat,"goldenActivations");
        activeGames.add(seed);receipts.push({seed,round:row.round,seat:row.seat,...a});
      }
    });
    check(hash(next)===hash(advanceHeadlessGame(state)),"instrumented parity "+seed+"/"+steps);
    state=next;steps++;parity++;
  }
  check(state.phase==="gameOver","truncated game "+seed);completed++;phases+=steps;
  console.error(seed,steps,completed,total.activations);
}
console.log(JSON.stringify({version,poolHash:aiLateGamePoolIdentity("frostlamp",version).poolHash,range,completed,phases,parity,activeGames:activeGames.size,total,perProfile,receipts,
  scope:"Actual legal zero-Gold native activations in the seven physical AI seats; not a strength or keyword-retention comparison."},null,2));
