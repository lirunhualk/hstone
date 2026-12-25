/** A granted ability on the physical minion, not a printed Golden effect. */
export const RECURRING_GROWTH_ATTACK_COUNTER = "s15RecruitEndTurnGrowthAttack";
export const RECURRING_GROWTH_HEALTH_COUNTER = "s15RecruitEndTurnGrowthHealth";
type GrowthCard={effectCounters?:Record<string,number>;description:string};
export interface RecurringGrowthStats {attack:number;health:number}
export function recurringGrowthStats(card:Pick<GrowthCard,"effectCounters">):RecurringGrowthStats{
  const read=(key:string)=>{
    const n=card.effectCounters?.[key];
    return typeof n==="number"&&Number.isSafeInteger(n)&&n>0?n:0;
  };
  return {attack:read(RECURRING_GROWTH_ATTACK_COUNTER),health:read(RECURRING_GROWTH_HEALTH_COUNTER)};
}
export function hasRecurringGrowth(card:Pick<GrowthCard,"effectCounters">):boolean{
  const {attack,health}=recurringGrowthStats(card);return attack>0||health>0;
}
const SUFFIX=/\n【附魔】回合结束时获得\+\d+\/\+\d+。$/u;
export function recurringGrowthDescription(description:string,{attack,health}:RecurringGrowthStats):string{
  const printed=description.replace(SUFFIX,"");
  return attack>0||health>0?printed+`\n【附魔】回合结束时获得+${attack}/+${health}。`:printed;
}
export function addRecurringGrowth(card:GrowthCard,{attack,health}:RecurringGrowthStats):void{
  if(attack===0&&health===0)return;
  if(!Number.isSafeInteger(attack)||!Number.isSafeInteger(health)||attack<0||health<0)throw Error("invalid recurring growth increment");
  const prior=recurringGrowthStats(card),next={attack:prior.attack+attack,health:prior.health+health};
  if(!Number.isSafeInteger(next.attack)||!Number.isSafeInteger(next.health))throw Error("recurring growth overflow");
  card.effectCounters??={};card.effectCounters[RECURRING_GROWTH_ATTACK_COUNTER]=next.attack;card.effectCounters[RECURRING_GROWTH_HEALTH_COUNTER]=next.health;
  card.description=recurringGrowthDescription(card.description,next);
}

/** A printed/raw copy does not inherit a granted recurring effect. */
export function clearRecurringGrowth(card:GrowthCard):void{
  if(card.effectCounters){
    delete card.effectCounters[RECURRING_GROWTH_ATTACK_COUNTER];
    delete card.effectCounters[RECURRING_GROWTH_HEALTH_COUNTER];
  }
  card.description=recurringGrowthDescription(card.description,{attack:0,health:0});
}
