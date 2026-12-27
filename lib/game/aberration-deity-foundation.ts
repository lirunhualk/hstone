/**
 * Isolated S15 Deity awakening contract, not enabled in a game or roster.
 *
 * Fixed HearthstoneJSON client 260747, official 36.6.1/36.6.3/37.2.
 * This stages only confirmed death count, latest death position and explicit
 * summon/deathrattle receipts. Battle ordering, effects, buffs, card
 * ownership, lobby selection and full-board overflow belong to later native
 * integration, not this counter.
 */
export const S15_DEITIES = Object.freeze({
  cthun: Object.freeze({cardId:"BGFYM_000",goldenCardId:"BGFYM_000_G",tier:1,normalAttack:1,normalHealth:1,goldenAttack:2,goldenHealth:2,deathsRequired:4,awakeningStatMultiplier:1,goldenAwakeningStatMultiplier:2}),
  yshaarj: Object.freeze({cardId:"BGFYM_011",goldenCardId:"BGFYM_011_G",tier:1,normalAttack:1,normalHealth:1,goldenAttack:2,goldenHealth:2,deathsRequired:4,deathrattleResummons:2,goldenDeathrattleResummons:4}),
  nzoth: Object.freeze({cardId:"BGFYM_009",goldenCardId:"BGFYM_009_G",tier:1,normalAttack:1,normalHealth:1,goldenAttack:2,goldenHealth:2,deathsRequired:3,taunt:true,returnToSleepDeathrattle:true}),
} as const);
export type S15DeityKey=keyof typeof S15_DEITIES;
export function isS15DeityPrint(cardId:string):boolean {
  return Object.values(S15_DEITIES).some(d=>d.cardId===cardId||d.goldenCardId===cardId);
}

export type DeityDeathReceipt=Readonly<{
  sequence:number; ownerId:string; instanceId:string; cardId:string;
  isAberration:boolean; position:number;
}>;
export type DeitySummonRequest=Readonly<{cycle:number;deathSequence:number;position:number;cardId:string}>;
type ActiveReceipt=Readonly<{instanceId:string;cardId:string}>;
type ReturnReceipt=Readonly<{instanceId:string;deathSequence:number}>;
export type DeityAwakeningProgress=Readonly<{
  ownerId:string;deity:S15DeityKey;golden:boolean;
  phase:"sleeping"|"summon-pending"|"awake"|"dead";
  cycle:number; sacrifices:number;lastDeathSequence:number;
  request:DeitySummonRequest|null;active:ActiveReceipt|null;returnReceipt:ReturnReceipt|null;
}>;

export function beginDeityCombat(ownerId:string,deity:S15DeityKey,golden=false):DeityAwakeningProgress {
  if(!ownerId||!Object.hasOwn(S15_DEITIES,deity))throw new Error("Invalid Deity combat initialization");
  return {ownerId,deity,golden,phase:"sleeping",cycle:0,sacrifices:0,lastDeathSequence:-1,request:null,active:null,returnReceipt:null};
}

/** Pass only actual, ordered native death receipts. A reborn minion may die
 * again with the same instance identifier but a new death sequence. Enemy
 * deaths, non-Aberrations, and Deity prints do not advance sacrifices. */
export function recordDeityCombatDeath(progress:DeityAwakeningProgress,event:DeityDeathReceipt):DeityAwakeningProgress {
  if(!Number.isSafeInteger(event.sequence)||event.sequence<0||
    !Number.isSafeInteger(event.position)||event.position<0||event.position>=7||
    !event.ownerId||!event.instanceId||!event.cardId)throw new Error("Invalid combat death receipt");
  if(event.sequence<=progress.lastDeathSequence)return progress;
  const observed={...progress,lastDeathSequence:event.sequence};
  if(event.ownerId!==progress.ownerId)return observed;
  if(progress.phase==="awake"&&progress.active?.instanceId===event.instanceId&&progress.active.cardId===event.cardId) {
    return {...observed,phase:"dead",active:null,returnReceipt:{instanceId:event.instanceId,deathSequence:event.sequence}};
  }
  if(progress.phase!=="sleeping"||!event.isAberration||isS15DeityPrint(event.cardId))return observed;
  const definition=S15_DEITIES[progress.deity];
  const sacrifices=progress.sacrifices+1;
  if(sacrifices<definition.deathsRequired)return {...observed,sacrifices};
  return {...observed,sacrifices,phase:"summon-pending",request:{
    cycle:progress.cycle,deathSequence:event.sequence,position:event.position,
    cardId:progress.golden?definition.goldenCardId:definition.cardId,
  }};
}

/** Confirm exactly the pending request from the actual native summon.
 * No failed insertion is acknowledged, and no overflow policy is guessed. */
export function confirmDeitySummon(progress:DeityAwakeningProgress,receipt:DeitySummonRequest&{instanceId:string}):DeityAwakeningProgress {
  const pending=progress.request;
  if(progress.phase!=="summon-pending"||!pending||!receipt.instanceId||
    pending.cycle!==receipt.cycle||pending.deathSequence!==receipt.deathSequence||
    pending.position!==receipt.position||pending.cardId!==receipt.cardId)return progress;
  return {...progress,phase:"awake",request:null,active:{instanceId:receipt.instanceId,cardId:receipt.cardId}};
}

/** N'Zoth's printed *resolved Deathrattle*, not any death or ordinary
 * Deathrattle activation, returns the actual deceased Deity to sleep.
 * An unrelated, stale, duplicated or suppressed receipt is not consumed. */
export function resolveNZothReturnToSleep(progress:DeityAwakeningProgress,receipt:ReturnReceipt):DeityAwakeningProgress {
  if(progress.deity!=="nzoth"||progress.phase!=="dead"||!progress.returnReceipt||
    progress.returnReceipt.instanceId!==receipt.instanceId||
    progress.returnReceipt.deathSequence!==receipt.deathSequence)return progress;
  return {...progress,phase:"sleeping",cycle:progress.cycle+1,sacrifices:0,returnReceipt:null};
}
