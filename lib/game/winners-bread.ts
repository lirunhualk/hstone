/** A one-combat conditional enchantment on a physical card, separate from
 * already-settled stats. Effects on exact copies stack; fresh prints do not. */
export const WINNERS_BREAD_ATTACK_COUNTER="s15WinnersBreadPendingAttack";
export const WINNERS_BREAD_HEALTH_COUNTER="s15WinnersBreadPendingHealth";
export const WINNERS_BREAD_ROUND_COUNTER="s15WinnersBreadCombatRound";
type Card={effectCounters?:Record<string,number>};
export function pendingWinnersBread(card:Card):{attack:number;health:number}{
  return {attack:card.effectCounters?.[WINNERS_BREAD_ATTACK_COUNTER]??0,
    health:card.effectCounters?.[WINNERS_BREAD_HEALTH_COUNTER]??0};
}
export function winnersBreadRound(card:Card):number{return card.effectCounters?.[WINNERS_BREAD_ROUND_COUNTER]??0;}
export function addWinnersBread(card:Card,attack:number,health:number,round:number):void{
  if(!attack&&!health)return;
  const previousRound=winnersBreadRound(card);
  if(previousRound>round)return;
  const prior=previousRound===round?pendingWinnersBread(card):{attack:0,health:0};
  const next=[prior.attack+attack,prior.health+health];
  if(![attack,health,round,...next].every(n=>Number.isSafeInteger(n)&&n>0))throw Error("invalid Winner's Bread enchantment");
  card.effectCounters??={};
  card.effectCounters[WINNERS_BREAD_ROUND_COUNTER]=round;
  card.effectCounters[WINNERS_BREAD_ATTACK_COUNTER]=next[0];
  card.effectCounters[WINNERS_BREAD_HEALTH_COUNTER]=next[1];
}
export function takeWinnersBread(card:Card):{attack:number;health:number}{
  const result=pendingWinnersBread(card);
  if(card.effectCounters){
    delete card.effectCounters[WINNERS_BREAD_ROUND_COUNTER];
    delete card.effectCounters[WINNERS_BREAD_ATTACK_COUNTER];
    delete card.effectCounters[WINNERS_BREAD_HEALTH_COUNTER];
  }
  return result;
}
