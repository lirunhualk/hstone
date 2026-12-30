import assert from "node:assert/strict";
import test from "node:test";
import {createHeadlessLobbyGame,advanceHeadlessGame,advanceHeadlessGameWithKalecgosDiagnostics,type GameState,type BoardMinionInstance,type AiKalecgosRow} from "../lib/game/engine.ts";
import {FROSTLAMP_SEASON_ID} from "../lib/game/frostlamp-season.ts";
import {getMinionDefinition,LIVE_ROSTER_VERSION} from "../lib/game/content.ts";
const CORE="s15-BGS_041",BATTLECRY="s15-BG32_820",DRAGON="s15-BG35_814-v177";
function card(template:BoardMinionInstance,id:string,physical:string,golden=false):BoardMinionInstance{
  const d=getMinionDefinition(id);return {...structuredClone(template),kind:"minion",definitionId:id,instanceId:physical,cardId:golden?d.goldenCardId??d.cardId:d.cardId,
    name:d.name,tier:d.tier,tribe:d.tribe,tribes:[...(d.tribes??(d.tribe==="neutral"?[]:[d.tribe]))],associatedTribes:[...(d.associatedTribes??[])],
    description:golden?d.goldenDescription??d.description:d.description,attack:d.attack*(golden?2:1),health:d.health*(golden?2:1),golden,
    effectSupport:d.effectSupport??"complete",taunt:!!d.taunt,divineShield:!!d.divineShield,reborn:!!d.reborn,resilient:!!d.resilient,stealth:!!d.stealth,
    poisonous:!!d.poisonous,venomous:!!d.venomous,windfury:!!d.windfury,cleave:!!d.cleave,
    effectCounters:{},poolCopies:0,poolCopiesByDefinitionId:{},attachments:[],grantsTripleReward:false};
}
function fixture(golden:boolean,withCore=true,round=9):GameState{
  const s=Array.from({length:20},(_,i)=>createHeadlessLobbyGame(0x216010+i*7247,40,FROSTLAMP_SEASON_ID,LIVE_ROSTER_VERSION)).find(x=>x.activeTribes.includes("dragon"));
  assert.ok(s);const template=s.players[1].shop[0];assert.ok(template);
  s.round=round;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
  for(const p of s.players){p.gold=0;p.heroPowerId=null;p.trinketIds=[];p.board=[];p.hand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];}
  const p=s.players[1];p.gold=3;p.tavernTier=6;
  p.board=[...(withCore?[card(template,CORE,"fixture-core",golden)]:[]),card(template,DRAGON,"fixture-dragon")];
  p.shop=[card(template,BATTLECRY,"fixture-battlecry")];return s;
}
test("actual native AI physical Battlecry buy and play, ordinary/golden Kalecgos strict direct receipts and parity",()=>{
  for(const golden of [false,true]){
    const s=fixture(golden),rows:AiKalecgosRow[]=[];
    const observed=advanceHeadlessGameWithKalecgosDiagnostics(s,row=>rows.push(row));
    assert.deepEqual(observed,advanceHeadlessGame(s));
    const r=rows.find(row=>row.seat==="player-1");assert.ok(r);
    assert.ok(r.windows.some(w=>w.watcherIds.includes("fixture-core")&&w.battlecries.some(b=>b.id==="fixture-battlecry"&&b.simple&&b.openSlotOneTriggerPrintedStats===18*(golden?2:1))));
    assert.ok(r.purchases.some(x=>x.instanceId==="fixture-battlecry"&&x.definitionId===BATTLECRY&&x.cost===3&&x.currency==="gold"));
    assert.ok(r.plays.some(x=>x.id==="fixture-battlecry"&&x.definitionId===BATTLECRY&&x.triggerCount===1));
    const pulses=r.pulses.filter(x=>x.playedSourceId==="fixture-battlecry");assert.equal(pulses.length,1);
    const pulse=pulses[0],expected=golden?6:3;assert.equal(pulse.golden,golden);assert.equal(pulse.watcherId,"fixture-core");
    assert.equal(pulse.attackPerTarget,expected);assert.equal(pulse.healthPerTarget,expected);
    assert.deepEqual(pulse.targets.map(t=>t.id).sort(),["fixture-battlecry","fixture-core","fixture-dragon"]);
    assert.ok(pulse.targets.every(t=>t.afterAttack-t.attack===expected&&t.afterHealth-t.health===expected&&t.stillOnBoard));
  }
});
test("observer absent before round 6 and on a board/shop without engine; callbacks detached from live state",()=>{
  for(const [s,expected] of [[fixture(false,false,9),false],[fixture(false,true,5),false],[fixture(false,true,9),true]] as const){
    let focal=0;const observed=advanceHeadlessGameWithKalecgosDiagnostics(s,row=>{if(row.seat==="player-1"){focal++;row.pulses.length=0;row.windows.length=0;row.afterEndTurn.board.length=0;}});
    assert.deepEqual(observed,advanceHeadlessGame(s));assert.equal(focal>0,expected);
  }
});
test("full-board native legal replacement alternatives never count a sold watcher or dragon recipient",()=>{
  const s=fixture(false),p=s.players[1],template=p.board[1];
  for(let i=0;i<5;i++)p.board.push(card(template,"frostlamp-snow-courier","fixture-neutral-"+i));
  const rows:AiKalecgosRow[]=[];assert.deepEqual(advanceHeadlessGameWithKalecgosDiagnostics(s,r=>rows.push(r)),advanceHeadlessGame(s));
  const w=rows.find(r=>r.seat===p.id)?.windows.find(w=>w.boardSize===7&&w.watcherIds.includes("fixture-core")&&w.battlecries.some(b=>b.id==="fixture-battlecry"));assert.ok(w);
  const alternatives=w.battlecries.find(b=>b.id==="fixture-battlecry")!.replacementAlternatives;
  const soldWatcher=alternatives.find(a=>a.soldId==="fixture-core");assert.ok(soldWatcher);assert.deepEqual(soldWatcher.retainedWatcherIds,[]);assert.equal(soldWatcher.oneTriggerPrintedStats,0);
  const soldDragon=alternatives.find(a=>a.soldId==="fixture-dragon");assert.ok(soldDragon);assert.deepEqual(soldDragon.retainedDragonIds.sort(),["fixture-battlecry","fixture-core"]);assert.equal(soldDragon.oneTriggerPrintedStats,12);
  const soldNeutral=alternatives.find(a=>a.soldId==="fixture-neutral-0");assert.ok(soldNeutral);assert.equal(soldNeutral.oneTriggerPrintedStats,18);assert.equal(soldNeutral.refund,1);
});
