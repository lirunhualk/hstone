/** New card mechanics/physical receipt and observer parity, not allocation of ranked policy gains. */
import {createHash} from "node:crypto";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics,advanceHeadlessGameWithEndTurnSourceDiagnostics} from "../lib/game/engine.ts";
import {rosterRotationEligibility,tierSevenDefinitionsForRosterVersion} from "../lib/game/content.ts";
import {tavernSpellRotationEligibility} from "../lib/game/tavern-spells.ts";
import {S15_V132_ROSTER_VERSION} from "../lib/game/s15-rotation-v132.ts";
import {S15_V133_ROSTER_VERSION,S15_TIMELESS_MOUNT_ID,S15_ECHOING_ROAR_ID,S15_DRAGONSTORM_ID} from "../lib/game/s15-rotation-v133.ts";
import {hasRecurringGrowth,recurringGrowthStats} from "../lib/game/recurring-growth.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
const version=S15_V133_ROSTER_VERSION,seedRanges=[{startSeed:102350001,seeds:6},{startSeed:102360001,seeds:6}];
const {poolExcluded,excluded}=rosterRotationEligibility(version),spell=tavernSpellRotationEligibility(version),tracked=[S15_TIMELESS_MOUNT_ID,S15_ECHOING_ROAR_ID,S15_DRAGONSTORM_ID];
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const check=(ok:unknown,msg:string)=>{if(!ok)throw Error(msg);};
type Count={purchases:number;latePurchases:number;shopObservations:number;handObservations:number;boardObservations:number;growthEvents:number;lateGrowthEvents:number;hostStatDelta:number};
const blank=():Count=>({purchases:0,latePurchases:0,shopObservations:0,handObservations:0,boardObservations:0,growthEvents:0,lateGrowthEvents:0,hostStatDelta:0});
const perProfile:Record<string,Record<string,Count>>={};
const total:Record<string,Count>=Object.fromEntries([...tracked,"enchantment"].map(k=>[k,blank()]));
const add=(seat:string,k:string,key:keyof Count,n=1)=>{const profile=perProfile[getAiStrategyProfile(seat).id]??={};const c=profile[k]??=blank();c[key]+=n;total[k][key]+=n;};
let completed=0,truncated=0,phases=0,parity=0,dragonLobbies=0;const distinctHosts=new Set<string>();
check(hash(tierSevenDefinitionsForRosterVersion(version))===hash(tierSevenDefinitionsForRosterVersion(S15_V132_ROSTER_VERSION)),"wrong tier7 registry");
for(const r of seedRanges)assertAiBenchmarkSeedAccess(r);
for(const {startSeed,seeds} of seedRanges)for(let seed=startSeed;seed<startSeed+seeds;seed++){
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,version),steps=0;
  const dragons=state.activeTribes.includes("dragon");if(dragons)dragonLobbies++;
  check(dragons?state.pool[S15_TIMELESS_MOUNT_ID]>0&&state.spellPool[S15_DRAGONSTORM_ID]>0:state.pool[S15_TIMELESS_MOUNT_ID]===0&&state.spellPool[S15_DRAGONSTORM_ID]===0,"wrong Dragon eligibility "+seed);
  check(state.spellPool[S15_ECHOING_ROAR_ID]>0,"neutral Roar unavailable");
  while(state.phase!=="gameOver"&&steps<60){
    check(!poolExcluded.some(old=>Object.hasOwn(state.pool,old)),"forbidden pool "+seed);
    check(!spell.excluded.some(old=>Object.hasOwn(state.spellPool,old))&&spell.required.every(k=>Object.hasOwn(state.spellPool,k)),"wrong spell pool "+seed);
    for(const p of state.players){
      for(const [zone,cards] of [["shop",[...p.shop,...(p.spellShop?[p.spellShop]:[]),...p.additionalSpellShop]],["hand",p.hand],["board",p.board],["ghost",p.ghostHand??[]]]as const)for(const c of cards){
        check(!excluded.includes(c.definitionId)&&!spell.excluded.includes(c.definitionId),"forbidden card "+seed);
        if(tracked.includes(c.definitionId)&&zone!=="ghost")add(p.id,c.definitionId,zone==="shop"?"shopObservations":zone==="hand"?"handObservations":"boardObservations");
        if(c.kind==="minion"&&hasRecurringGrowth(c)){
          const g=recurringGrowthStats(c);check(g.attack>0&&g.health>0&&c.description.includes("【附魔】"),"invalid ongoing growth counter");
          if(zone==="board"&&p.alive)distinctHosts.add([seed,p.id,c.instanceId].join("/"));
        }
      }
    }
    const next=advanceHeadlessGameWithRecruitFlowDiagnostics(state,row=>{
      for(const p of row.purchases.filter(p=>tracked.includes(p.definitionId))){add(row.seat,p.definitionId,"purchases");if(row.round>=9)add(row.seat,p.definitionId,"latePurchases");}
    });
    const end=advanceHeadlessGameWithEndTurnSourceDiagnostics(state,row=>{
      for(const event of row.events.filter(e=>e.mechanic==="recurringGrowthEnchantment")){
        const host=event.retained.find(c=>c.id===event.hostId);
        check(host&&host.delta>=2*event.triggerCount,"missing actual positive host payout "+seed+"/"+row.seat);
        add(row.seat,"enchantment","growthEvents");if(row.round>=9)add(row.seat,"enchantment","lateGrowthEvents");add(row.seat,"enchantment","hostStatDelta",host!.delta);
      }
    });
    check(hash(next)===hash(advanceHeadlessGame(state))&&hash(next)===hash(end),"observer changed state "+seed+"/"+steps);
    state=next;steps++;parity++;
  }
  if(state.phase==="gameOver")completed++;else truncated++;phases+=steps;console.error(seed,steps,completed,truncated,total.enchantment.growthEvents);
}
console.log(JSON.stringify({version,poolHash:aiLateGamePoolIdentity("frostlamp",version).poolHash,seedRanges,completed,truncated,phases,parity,dragonLobbies,total,perProfile,distinctObservedEnchantedHosts:distinctHosts.size,scope:"Actual purchases/zone sightings and end-turn observer host-stat delta; delta may include triggered bonuses. Not policy strength."},null,2));
if(truncated)process.exitCode=1;
