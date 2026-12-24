import type {AiHeldBattlecryCycleRow} from "../lib/game/engine.ts";
export type HeldBattlecryCycleRow=AiHeldBattlecryCycleRow&{seed:number};

export function summarizeHeldBattlecryCycles(rows:readonly HeldBattlecryCycleRow[]){
  const status:Record<string,number>={},seats:Record<string,number>={},cycles:Record<string,number>={};
  const windows=new Set<string>(),confirmedSeeds=new Set<number>();
  let planned=0,confirmed=0,retainedGain=0,statGain=0,goldGain=0;
  for(const r of rows){
    status[r.status]=(status[r.status]??0)+1;
    if(r.plan)planned++;
    if(r.status!=="confirmed"){
      if(r.settled)throw Error("invalid alternative output");
      continue;
    }
    if(!r.plan||!r.settled||r.settled.statGain<=0||r.settled.retainedStatGain<=0||r.settled.goldGain<1||r.settled.handReduction!==2)throw Error("invalid settlement");
    const key=[r.seed,r.seat,r.round].join("/");
    if(windows.has(key))throw Error("duplicate window "+key);
    windows.add(key);confirmedSeeds.add(r.seed);confirmed++;
    seats[r.seat]=(seats[r.seat]??0)+1;
    cycles[r.plan.cycleDefinitionId]=(cycles[r.plan.cycleDefinitionId]??0)+1;
    retainedGain+=r.settled.retainedStatGain;statGain+=r.settled.statGain;goldGain+=r.settled.goldGain;
  }
  return {rows:rows.length,status,planned,confirmed,distinctWindows:windows.size,distinctSeeds:confirmedSeeds.size,seats,cycles,
    retainedGain,statGain,goldGain,gate:windows.size>=20&&Object.keys(seats).length===7};
}
