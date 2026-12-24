import type {AiSpellEngineSequenceRow} from "../lib/game/engine.ts";

export type SequenceRow=AiSpellEngineSequenceRow&{seed:number};
/** An exact original offer bought AND played after an accepted cast is a timing
 * observation, not a proof that postponement preserves any other action. */
export function summarizeSpellEngineSequences(rows:readonly SequenceRow[]){
  const pairs:{seed:number;seat:string;round:number;castId:string;offerId:string;engine:string;origin:string;
    mechanism:string[];sameTarget:boolean;openSlot:boolean;eligible:boolean}[]=[];
  let casts=0,castsWithOffers=0,offers=0;
  for(const row of rows){
    const actions=row.actions;
    for(const [i,cast] of actions.entries()){
      if(cast.kind!=="cast")continue;
      casts++;castsWithOffers+=Number(cast.offers.length>0);offers+=cast.offers.length;
      for(const offer of cast.offers){
        const buyIndex=actions.findIndex((a,index)=>index>i&&a.kind==="buy"&&a.cardKind==="minion"&&
          a.instanceId===offer.instanceId&&a.definitionId===offer.definitionId&&a.currency==="gold"&&a.cost<=cast.gold);
        if(buyIndex<0)continue;
        const playIndex=actions.findIndex((a,index)=>index>buyIndex&&a.kind==="play"&&
          a.instanceId===offer.instanceId&&a.definitionId===offer.definitionId);
        if(playIndex<0)continue;
        const sameTarget=offer.mechanisms.some(m=>m==="tavern"||
          m.startsWith("tribe:")&&(cast.targetTribes.includes("all")||cast.targetTribes.some(t=>m==="tribe:"+t)));
        const retarget=offer.mechanisms.some(m=>m.startsWith("self:"))||
          offer.mechanisms.some(m=>m.startsWith("tribe:")&&offer.tribes.some(t=>t==="all"||m==="tribe:"+t));
        const openSlot=cast.boardSize<7;
        const eligible=cast.origin!=="other"&&openSlot&&offer.sameDefinitionOwned===0&&
          (sameTarget||retarget&&!cast.targetProtected&&cast.effect!=="shiftingTide");
        pairs.push({seed:row.seed,seat:row.seat,round:row.round,castId:cast.instanceId,offerId:offer.instanceId,
          engine:offer.definitionId,origin:cast.origin,mechanism:offer.mechanisms,sameTarget,openSlot,eligible});
      }
    }
  }
  const positive=pairs.filter(p=>p.eligible);
  const windows=new Set(positive.map(p=>[p.seed,p.seat,p.round].join("/")));
  const seats=[...new Set(positive.map(p=>p.seat))].sort();
  return {recruits:rows.length,casts,castsWithOffers,offers,purchasedAndPlayedPairs:pairs.length,
    strongPairs:positive.length,windows:windows.size,seats,gate:windows.size>=20&&seats.length===7,
    bySeat:Object.fromEntries(seats.map(s=>[s,new Set(positive.filter(p=>p.seat===s).map(p=>p.seed+"/"+p.round)).size])),
    byEngine:Object.fromEntries([...new Set(pairs.map(p=>p.engine))].sort().map(e=>[e,{matched:pairs.filter(p=>p.engine===e).length,
      strong:positive.filter(p=>p.engine===e).length}])),pairs};
}
