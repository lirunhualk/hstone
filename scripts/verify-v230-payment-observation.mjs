/** Separate native payment diagnostics proof: exact frozen parent, no replay of a sampled game. */
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {createGame,gameReducer,gameTransitionWithBeetleBandDiagnostics,ACTIVE_TRINKET_DEFINITIONS} from "../lib/game/engine.ts";
import {S15_V229_ROSTER_VERSION as O,S15_GREATER_BEETLE_BAND_ID as B} from "../lib/game/s15-rotation-v229.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
const base=resolve(process.argv[2]),parent=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href),before=readFileSync(resolve(base,"lib/game/engine.ts"),"utf8"),after=readFileSync("lib/game/engine.ts","utf8");
const section=(source,start,end)=>{const a=source.indexOf(start),b=source.indexOf(end,a+start.length);assert.ok(a>=0&&b>a);return source.slice(a,b);};
const addition="||isTavernResourcePriceTrinket(definition.cardId)||isBeetleBandTrinket(definition.cardId)";
for(const [start,end] of [["function applyTrinketDefinition(","function replaceTripVouchersWithGreaterTrinket("],["function grantAdditionalLesserFromMysteriousOrb(","function isMysteryCubeTrinketSlotId("]]){
 const a=section(before,start,end),b=section(after,start,end);assert.equal(b.split(addition).length,2);assert.equal(b.replace(addition,""),a);
}
assert.equal(section(before,"function grantTrinketDefinitionWithoutCost(","function playerHasRawTrinketOfTier("),section(after,"function grantTrinketDefinitionWithoutCost(","function playerHasRawTrinketOfTier("));
const old=createGame(1,undefined,F,O);old.round=9;old.players[0].gold=9;old.players[0].goldSpentThisTurn=0;old.players[0].heroPowerId=null;old.players[0].trinketIds=[];old.players[0].trinketCounters={};const def=ACTIVE_TRINKET_DEFINITIONS.find(x=>x.cardId===B);
old.pendingInteraction={kind:"trinketChoice",interactionId:"r271-observation-proof",playerId:old.players[0].id,sourceInstanceId:"r271-controlled",trinketTier:"greater",optionIds:[def.id]};
const a={type:"RESOLVE_INTERACTION",interactionId:old.pendingInteraction.interactionId,optionInstanceId:def.id},oldRows=[],newRows=[],p=parent.gameTransitionWithBeetleBandDiagnostics(old,a,r=>oldRows.push(r)),q=gameTransitionWithBeetleBandDiagnostics(old,a,r=>newRows.push(r));
assert.ok(p.accepted&&q.accepted);assert.deepEqual(p.state,q.state);assert.deepEqual(q.state,gameReducer(old,a));assert.equal(q.state.players[0].gold,5);assert.equal(q.state.players[0].goldSpentThisTurn,4);
const x=oldRows.find(r=>r.kind==="acquire"),y=newRows.find(r=>r.kind==="acquire");
assert.equal(x.source,"free");assert.equal(x.cost,0);assert.equal(y.source,"paid");assert.equal(y.cost,4);assert.equal(y.goldBefore-y.goldAfter,4);assert.equal(y.goldSpentDelta,4);
console.log("R271_PAYMENT_METADATA_ONLY",JSON.stringify({sameFullResult:true,unchangedTransactionBytesMinusMetadata:true,oldLabel:x.source,oldLabelActualAmountUnknownFromReceipt:true,controlledOldAndNewActualCharge:4,correctedLabel:y.source}));
