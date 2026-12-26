import type {AiDreamAcquisitionDecision,AiDreamAcquisitionState} from "../lib/game/engine.ts";
import {S15_DREAM_INQUISITOR_ID} from "../lib/game/s15-rotation-v154.ts";
export const DREAM_ACQUISITION_LATE_ROUND=9;
export const DREAM_ACQUISITION_GATE=Object.freeze({unrealizedSeatTurns:12,physicalOffers:12,games:8,profiles:4});
export type DreamAcquisitionRecord={
  seed:number;round:number;seat:string;profile:string;before:AiDreamAcquisitionState;afterActions:AiDreamAcquisitionState;afterEndTurn:AiDreamAcquisitionState;
  decisions:AiDreamAcquisitionDecision[];purchases:Array<{id:string;definitionId:string}>;sales:Array<{id:string;definitionId:string}>;
  dreamPulses:number;netRecruitDamage:number;
}
export function summarizeDreamAcquisition(records:readonly DreamAcquisitionRecord[]) {
const lateRound=DREAM_ACQUISITION_LATE_ROUND,gate=DREAM_ACQUISITION_GATE;
// Same physical offer must really be bought before we call it purchased;
// count full seat-round windows and lifetime identities separately, so a
// frozen offer or repeated decision cannot manufacture independent samples.
const lifetimePurchased=new Set(records.flatMap(r=>r.purchases.filter(p=>p.definitionId===S15_DREAM_INQUISITOR_ID).map(p=>r.seed+"/"+r.seat+"/"+p.id)));
const windowKey=(r:DreamAcquisitionRecord)=>r.seed+"/"+r.seat+"/"+r.round;
const makeBucket=()=>({offerWindows:0,physicalOfferWindows:0,decisionPulses:0,liveSupportWindows:0,missingSupportWindows:0,noVisibleSupportWindows:0,unaffordableWindows:0,healthBufferBlockedWindows:0,
  directReadyWindows:0,strictShopPairWindows:0,strictHeldBridgeWindows:0,strictAnyWindows:0,strictBoughtSameTurnWindows:0,strictLifetimeBoughtWindows:0,strictUnrealizedWindows:0,
  otherSupportNonCertifiedWindows:0,fullBoardOfferWindows:0,purchases:0,actualPulseWindows:0,actualPulses:0,netRecruitDamage:0,supportSaleWindows:0,supportSaleAndNoEndSupportWindows:0});
type Bucket=ReturnType<typeof makeBucket>;
const all=makeBucket(),late=makeBucket(),profiles:Record<string,Bucket>={};
const lifetimeOffers=new Set<string>(),lateLifetimeOffers=new Set<string>(),strictUnrealized:DreamAcquisitionRecord[]=[];
function classify(r:DreamAcquisitionRecord,b:Bucket){
  const ds=r.decisions,offers=ds.flatMap(d=>d.offers);
  b.purchases+=r.purchases.filter(p=>p.definitionId===S15_DREAM_INQUISITOR_ID).length;
  if(r.dreamPulses){b.actualPulseWindows++;b.actualPulses+=r.dreamPulses;b.netRecruitDamage+=r.netRecruitDamage;}
  const supportSales=r.sales.filter(p=>p.definitionId!==S15_DREAM_INQUISITOR_ID);
  if(supportSales.length)b.supportSaleWindows++;
  if(r.before.liveRewinderIds.length&&supportSales.some(p=>r.before.liveRewinderIds.includes(p.id))&&!r.afterEndTurn.liveRewinderIds.length)b.supportSaleAndNoEndSupportWindows++;
  if(!offers.length)return false;
  b.offerWindows++;b.physicalOfferWindows+=new Set(offers.map(o=>o.instanceId)).size;b.decisionPulses+=ds.length;
  if(ds.some(d=>d.liveRewinderIds.length))b.liveSupportWindows++;else b.missingSupportWindows++;
  if(ds.every(d=>!d.liveRewinderIds.length&&!d.heldRewinderIds.length&&!d.shopRewinders.length))b.noVisibleSupportWindows++;
  if(offers.every(o=>!o.affordable))b.unaffordableWindows++;
  if(offers.every(o=>!o.healthBufferAllowed))b.healthBufferBlockedWindows++;
  if(ds.some(d=>d.boardSize===7))b.fullBoardOfferWindows++;
  if(offers.some(o=>o.singleReady))b.directReadyWindows++;
  const shop=offers.filter(o=>o.openShopPairIds.length),held=offers.filter(o=>o.openHeldBridgeIds.length),strict=[...shop,...held];
  if(shop.length)b.strictShopPairWindows++;
  if(held.length)b.strictHeldBridgeWindows++;
  if(!strict.length){
    if(ds.some(d=>!d.liveRewinderIds.length&&(d.shopRewinders.length||d.heldRewinderIds.length)))b.otherSupportNonCertifiedWindows++;
    return false;
  }
  b.strictAnyWindows++;
  const ids=new Set(strict.map(o=>o.instanceId));
  if(r.purchases.some(p=>ids.has(p.id)))b.strictBoughtSameTurnWindows++;
  if([...ids].some(id=>lifetimePurchased.has(r.seed+"/"+r.seat+"/"+id)))b.strictLifetimeBoughtWindows++;
  // Do not count as an unrealized opportunity if a different physical Dream
  // was acquired in this same window/turn or was generated onto board/hand.
  const after=[...r.afterActions.dreamBoardIds,...r.afterActions.dreamHandIds,...r.afterEndTurn.dreamBoardIds,...r.afterEndTurn.dreamHandIds];
  const unrealized=![...ids].some(id=>lifetimePurchased.has(r.seed+"/"+r.seat+"/"+id))&&
    !r.purchases.some(p=>p.definitionId===S15_DREAM_INQUISITOR_ID)&&after.length===0;
  if(unrealized)b.strictUnrealizedWindows++;
  return unrealized;
}
for(const r of records){
  classify(r,all);
  for(const d of r.decisions)for(const o of d.offers){
    const k=r.seed+"/"+r.seat+"/"+o.instanceId;lifetimeOffers.add(k);if(r.round>=lateRound)lateLifetimeOffers.add(k);
  }
  if(r.round>=lateRound){if(classify(r,late))strictUnrealized.push(r);classify(r,profiles[r.profile]??=makeBucket());}
}
if(new Set(records.map(windowKey)).size!==records.length)throw Error("duplicate seat-turn");
const unrealizedPhysicalOffers=new Set(strictUnrealized.flatMap(r=>r.decisions.flatMap(d=>
  d.offers.filter(o=>o.openShopPairIds.length||o.openHeldBridgeIds.length).map(o=>r.seed+"/"+r.seat+"/"+o.instanceId))));
const unrealized={windows:strictUnrealized.length,physicalOffers:unrealizedPhysicalOffers.size,games:new Set(strictUnrealized.map(r=>r.seed)).size,profiles:new Set(strictUnrealized.map(r=>r.profile)).size,keys:strictUnrealized.map(windowKey)};
const gatePassed=unrealized.windows>=gate.unrealizedSeatTurns&&unrealized.physicalOffers>=gate.physicalOffers&&unrealized.games>=gate.games&&unrealized.profiles>=gate.profiles;
return {retainedRows:records.length,distinctLifetimeOffers:lifetimeOffers.size,distinctLateLifetimeOffers:lateLifetimeOffers.size,all,late,lateProfiles:profiles,unrealized,gatePassed};
}
