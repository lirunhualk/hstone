/** Actual native Banker activation and marginal Gold purchase receipts.
 * Frozen fresh natural seeds; no policy override or strength claim. */
import {createHash} from "node:crypto";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics} from "../lib/game/engine.ts";
import {rosterRotationEligibility,tierSevenDefinitionsForRosterVersion} from "../lib/game/content.ts";
import {tavernSpellRotationEligibility} from "../lib/game/tavern-spells.ts";
import {S15_V136_ROSTER_VERSION} from "../lib/game/s15-rotation-v136.ts";
import {S15_CROOKED_BANKER_ID,S15_V137_ROSTER_VERSION} from "../lib/game/s15-rotation-v137.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
const version=S15_V137_ROSTER_VERSION,id=S15_CROOKED_BANKER_ID;
const range=process.argv.includes("--final-edge")?{startSeed:102520001,seeds:8}:{startSeed:102510001,seeds:24};
const {poolExcluded,excluded}=rosterRotationEligibility(version),spell=tavernSpellRotationEligibility(version);
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const check=(ok:unknown,msg:string)=>{if(!ok)throw Error(msg);};
type Count={shop:number;hand:number;board:number;purchases:number;activationPulses:number;activationGold:number;lateActivations:number;discountedBuys:number;goldSaved:number;discountedMinions:number;discountedSpells:number;lateDiscountedBuys:number};
const blank=():Count=>({shop:0,hand:0,board:0,purchases:0,activationPulses:0,activationGold:0,lateActivations:0,discountedBuys:0,goldSaved:0,discountedMinions:0,discountedSpells:0,lateDiscountedBuys:0});
const total=blank(),perProfile:Record<string,Count>={};
for(let i=1;i<=7;i++)perProfile[getAiStrategyProfile("player-"+i).id]??=blank();
const add=(seat:string,k:keyof Count,n=1)=>{const profile=getAiStrategyProfile(seat).id;const row=perProfile[profile]??=blank();row[k]+=n;total[k]+=n;};
let completed=0,truncated=0,phases=0,parity=0,pirateLobbies=0;
const receipts:unknown[]=[],activeGames=new Set<number>(),paidGames=new Set<number>();
check(hash(tierSevenDefinitionsForRosterVersion(version))===hash(tierSevenDefinitionsForRosterVersion(S15_V136_ROSTER_VERSION)),"changed tier-seven eligibility");
check(hash(spell)===hash(tavernSpellRotationEligibility(S15_V136_ROSTER_VERSION)),"changed spell eligibility");
assertAiBenchmarkSeedAccess(range);
for(let seed=range.startSeed;seed<range.startSeed+range.seeds;seed++){
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,version),steps=0;
  const pirates=state.activeTribes.includes("pirate");if(pirates)pirateLobbies++;
  check(pirates?state.pool[id]>0:state.pool[id]===0,"wrong Pirate pool "+seed);
  while(state.phase!=="gameOver"&&steps<80){
    check(!poolExcluded.some(x=>Object.hasOwn(state.pool,x)),"retired in ordinary pool");
    check(!spell.excluded.some(x=>Object.hasOwn(state.spellPool,x))&&spell.required.every(x=>Object.hasOwn(state.spellPool,x)),"wrong spell pool");
    for(const p of state.players){if(p.id==="player-0")continue;
      for(const [zone,cards] of [["shop",p.shop],["hand",p.hand],["board",p.board]] as const)for(const c of cards){
        check(!excluded.includes(c.definitionId),"retired ordinary card in state");
        if(c.kind==="minion"&&c.definitionId===id)add(p.id,zone);
        if(zone!=="shop"&&"shopGoldPriceReduction" in c)throw Error("offer reduction leaked to owned card");
      }
    }
    const next=advanceHeadlessGameWithRecruitFlowDiagnostics(state,row=>{
      if(row.seat==="player-0")return;
      const purchases=row.purchases.filter(p=>p.definitionId===id).length;if(purchases)add(row.seat,"purchases",purchases);
      for(const a of row.activations??[])if(a.sourceDefinitionId===id){
        check(a.goldCost===1&&a.targetId===null,"bad Banker activation");
        add(row.seat,"activationPulses");add(row.seat,"activationGold",a.goldCost);
        if(row.round>=9)add(row.seat,"lateActivations");activeGames.add(seed);
        receipts.push({kind:"activation",seed,round:row.round,seat:row.seat,...a});
      }
      for(const p of row.purchases)if(p.bankerGoldSaved!==undefined){
        check(p.currency==="gold"&&Number.isSafeInteger(p.bankerGoldSaved)&&p.bankerGoldSaved>0&&p.cost>=0,"invalid real Banker saving");
        add(row.seat,"discountedBuys");add(row.seat,"goldSaved",p.bankerGoldSaved);
        add(row.seat,p.kind==="minion"?"discountedMinions":"discountedSpells");
        if(row.round>=9)add(row.seat,"lateDiscountedBuys");paidGames.add(seed);
        const {kind,...purchase}=p;
        receipts.push({kind,seed,round:row.round,seat:row.seat,...purchase});
      }
    });
    check(hash(next)===hash(advanceHeadlessGame(state)),"observer parity "+seed+"/"+steps);
    state=next;steps++;parity++;
  }
  if(state.phase==="gameOver")completed++;else truncated++;
  phases+=steps;console.error(seed,steps,completed,truncated,total.activationPulses,total.discountedBuys,total.goldSaved);
}
console.log(JSON.stringify({version,poolHash:aiLateGamePoolIdentity("frostlamp",version).poolHash,range,completed,truncated,phases,parity,pirateLobbies,
  activeGames:activeGames.size,paidGames:paidGames.size,total,perProfile,receipts,
  scope:"Actual native activation costs and actual pre-purchase marginal quote differences for seven physical seats. Gross real Gold saved is not a causal rank or incremental profit estimate, and frozen discounts can settle later. No candidate promotion."},null,2));
if(truncated)process.exitCode=1;
