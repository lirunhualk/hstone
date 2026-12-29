import assert from "node:assert/strict";
import test from "node:test";
import {createGame,createLobbyGame,createHeadlessLobbyGame,advanceHeadlessGame,advanceHeadlessGameWithRenoGoldenDiagnostics,advanceHeadlessGameWithRenoDecisionDiagnostics,gameReducer,getHeroPowerActivationQuote,heroPowerHasAvailableUse,type GameState,type BoardMinionInstance,type AiRenoGoldenReceipt,type AiRenoDecisionWindow} from "../lib/game/engine.ts";
import {getHeroDefinition,getHeroPowerDefinition,heroPowerIsPlayable,heroPowerCanBeManuallyActivated,heroesAvailableForTribes,identityEligibleHeroPowers,getHeroPowerProgressText} from "../lib/game/hero-powers.ts";
import {getMinionDefinition} from "../lib/game/content.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V182_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v182.ts";
import {S15_V183_ROSTER_VERSION as NEW,S15_RENO_HERO_ID as HERO,S15_RENO_POWER_ID as POWER,S15_RENO_DESCRIPTION} from "../lib/game/s15-rotation-v183.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
const active=["beast","dragon","elemental","mech","pirate"] as const;
function restored(state:GameState){return normalizePersistedGameState(JSON.parse(JSON.stringify(state))) as GameState|null;}
function actualHumanReno(){
 for(let i=0;i<180;i++){
  const s=createLobbyGame(0x183000+Math.imul(i,0x9e3779b1)>>>0,undefined,F,NEW),offer=s.pendingInteraction;
  if(offer?.kind!=="heroChoice"||!offer.optionIds.includes(HERO))continue;
  const next=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:offer.interactionId,optionInstanceId:HERO});
  if(!next.pendingInteraction&&next.players[0].shop.some(c=>!getMinionDefinition(c.definitionId).battlecry?.length))return next;
 }
 throw Error("no deterministic actual Reno offer");
}
function cast(s:GameState,targetInstanceId:string){return gameReducer(s,{type:"ACTIVATE_HERO_POWER",targetInstanceId});}
function fixture(s:GameState,id:string,instanceId:string):BoardMinionInstance{
 const template=s.players[0].shop[0];assert.ok(template);
 const d=getMinionDefinition(id);
 return {...structuredClone(template),kind:"minion",definitionId:d.id,instanceId,cardId:d.cardId,name:d.name,tier:d.tier,
 tribe:d.tribe,tribes:[...(d.tribes??(d.tribe==="neutral"?[]:[d.tribe]))],associatedTribes:[...(d.associatedTribes??[])],
 description:d.description,attack:d.attack,health:d.health,golden:false,effectSupport:d.effectSupport??"complete",
 taunt:!!d.taunt,divineShield:!!d.divineShield,reborn:!!d.reborn,stealth:!!d.stealth,poisonous:!!d.poisonous,venomous:!!d.venomous,windfury:!!d.windfury,cleave:!!d.cleave,
 effectCounters:{},poolCopies:0,poolCopiesByDefinitionId:{},attachments:[],grantsTripleReward:false};
}
test("Reno is newly eligible only on v183, zero-cost active, official solo armor 10, all legacy metadata unchanged",()=>{
 assert.equal(heroPowerIsPlayable(POWER,OLD),false);assert.equal(heroPowerCanBeManuallyActivated(POWER,OLD),false);
 assert.equal(heroPowerIsPlayable(POWER,NEW),true);assert.equal(heroPowerCanBeManuallyActivated(POWER,NEW),true);
 assert.equal(getHeroPowerDefinition(POWER,NEW).description,S15_RENO_DESCRIPTION);
 assert.equal(getHeroDefinition(HERO,NEW).armor,10);assert.equal(getHeroDefinition(HERO,OLD).armor,16);
 assert.deepEqual(heroesAvailableForTribes(active,NEW).filter(h=>h.id!==HERO),heroesAvailableForTribes(active,OLD));
 assert.ok(heroesAvailableForTribes(active,NEW).some(h=>h.id===HERO&&h.armor===10));
 assert.ok(!identityEligibleHeroPowers(null,active).some(p=>p.id===POWER));
 const s=actualHumanReno();assert.equal(s.players[0].heroId,HERO);assert.equal(s.players[0].heroPowerCounters.renoUsed,0);assert.ok(restored(s));
});
test("real acquired normal body: Reno adds printed base once, preserves enchants and pooled identity, rejects invalid target and extra use across rounds/save",()=>{
 let s=actualHumanReno(),p=s.players[0];
 const index=p.shop.findIndex(c=>!getMinionDefinition(c.definitionId).battlecry?.length);assert.ok(index>=0);
 const id=p.shop[index].instanceId;
 p.gold=20;s=gameReducer(s,{type:"BUY_MINION",shopIndex:index});assert.ok(s.players[0].hand.some(c=>c.instanceId===id));
 s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:id});p=s.players[0];assert.equal(s.pendingInteraction,null);
 const target=p.board.find(c=>c.instanceId===id)!;assert.ok(target);target.attack+=9;target.health+=7;target.bloodGemAttack=2;target.bloodGemHealth=2;target.taunt=true;
 p.gold=0;const before=structuredClone(target),pool=structuredClone(s.pool),hand=structuredClone(p.hand),goldSpend=p.goldSpentThisTurn;
 assert.deepEqual(getHeroPowerActivationQuote(s,p.id),{cost:0,affordable:true,usable:true,targetKind:"board"});
 assert.equal(cast(s,p.shop[0]?.instanceId??"invalid"),s);assert.equal(cast(s,s.players[1].shop[0]?.instanceId??"invalid"),s);
 s=cast(s,id);p=s.players[0];const got=p.board.find(c=>c.instanceId===id)!;const d=getMinionDefinition(before.definitionId);
 assert.equal(got.golden,true);assert.equal(got.cardId,d.goldenCardId??d.cardId);assert.equal(got.attack,before.attack+d.attack);assert.equal(got.health,before.health+d.health);
 assert.equal(got.bloodGemAttack,2);assert.equal(got.bloodGemHealth,2);assert.equal(got.taunt,true);assert.equal(got.grantsTripleReward,false);
 assert.equal(got.poolCopies,before.poolCopies);assert.deepEqual(got.poolCopiesByDefinitionId,before.poolCopiesByDefinitionId);assert.deepEqual(s.pool,pool);assert.deepEqual(p.hand,hand);
 assert.equal(p.gold,0);assert.equal(p.goldSpentThisTurn,goldSpend);assert.equal(p.heroPowerCounters.renoUsed,1);assert.equal(heroPowerHasAvailableUse(s,p.id),false);
 assert.equal(getHeroPowerProgressText(POWER,p.heroPowerCounters,s.round,NEW),"本局已使用");
 assert.equal(cast(s,id),s);const saved=restored(s);assert.ok(saved);s=saved;p=s.players[0];p.heroPowerActiveThisTurn=false;s.round++;
 const ordinary=p.shop[0];assert.ok(ordinary);p.board.push({...ordinary,instanceId:"second",poolCopies:0});
 assert.equal(heroPowerHasAvailableUse(s,p.id),false);assert.equal(cast(s,"second"),s);
 const extra=structuredClone(s);extra.players[0].trinketIds=["lesser-trinket-bg35-magicitem-801"];extra.players[0].trinketCounters={"lesser-trinket-bg35-magicitem-801":0};
 assert.equal(heroPowerHasAvailableUse(extra,p.id),false);assert.equal(cast(extra,"second"),extra);
 const bad=structuredClone(s);bad.players[0].heroPowerCounters.renoUsed=2;assert.equal(restored(bad),null);
 delete bad.players[0].heroPowerCounters.renoUsed;assert.equal(restored(bad),null);
});
test("37.2.2 Timewarped target can be made Golden natively and remains physical, its golden end-of-turn effect works",()=>{
 let s=actualHumanReno(),p=s.players[0];
 const t=fixture(s,"BG34_Giant_067","reno-timewarp");
 p.hand=[t];p.gold=0;s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:t.instanceId});assert.ok(s.players[0].board.some(c=>c.instanceId===t.instanceId));
 p=s.players[0];assert.equal(getHeroPowerActivationQuote(s,p.id,t.instanceId)?.usable,true);
 s=cast(s,t.instanceId);p=s.players[0];assert.equal(p.board[0].golden,true);assert.equal(p.board[0].instanceId,t.instanceId);assert.equal(p.board[0].grantsTripleReward,false);assert.ok(restored(s));
 s=gameReducer(s,{type:"END_TURN"});assert.equal(s.players[0].hand.filter(c=>c.kind==="minion"&&c.definitionId==="BGS_115").length,2);
});
test("Reno target validation rejects golden, empty and old power; no same-game extra activation",()=>{
 const s=actualHumanReno(),p=s.players[0];assert.equal(getHeroPowerActivationQuote(s,p.id)?.usable,false);
 const t=fixture(s,"BG34_Giant_067","reno-golden");t.golden=true;p.board=[t];
 assert.equal(cast(s,t.instanceId),s);assert.equal(p.heroPowerCounters.renoUsed,0);
 const old=createGame(17,undefined,F,OLD),q=old.players[0];q.heroId=HERO;q.heroPowerId=POWER;q.heroPowerCounters={renoUsed:0};q.board=[fixture(old,"BG34_Giant_067","legacy")];
 assert.equal(getHeroPowerActivationQuote(old,q.id),null);assert.equal(cast(old,"legacy"),old);
});
test("real AI lobby holds healthy early use and settles a late one-shot on actual board, with exact observed/unobserved parity",()=>{
 let s:GameState|undefined;
 for(let i=0;i<180;i++){const x=createHeadlessLobbyGame(0x183100+Math.imul(i,0x9e3779b1)>>>0,undefined,F,NEW);if(x.players.some(p=>p.heroId===HERO)){s=x;break;}}
 assert.ok(s);const seat=s.players.find(p=>p.heroId===HERO)!;const target=fixture(s,"BG34_Giant_067","ai-reno-core");
 seat.board=[target];seat.hand=[];seat.shop=[];seat.spellShop=null;seat.additionalSpellShop=[];seat.gold=0;seat.health=40;seat.armor=10;
 const earlyWindows:AiRenoDecisionWindow[]=[];
 const early=advanceHeadlessGameWithRenoDecisionDiagnostics(s,w=>earlyWindows.push(w),()=>assert.fail("healthy R1 must hold Hero Power"));
 assert.deepEqual(early,advanceHeadlessGame(s));assert.equal(earlyWindows.length,1);
 assert.equal(earlyWindows[0].selectedId,null);
 assert.ok(earlyWindows[0].options.some(o=>o.instanceId===target.instanceId&&o.legal&&!o.admitted));
 assert.ok(Object.isFrozen(earlyWindows[0])&&Object.isFrozen(earlyWindows[0].board)&&Object.isFrozen(earlyWindows[0].options)&&earlyWindows[0].options.every(Object.isFrozen));
 assert.equal(early.players.find(p=>p.id===seat.id)?.heroPowerCounters.renoUsed,0);
 s.round=11;const rows:AiRenoGoldenReceipt[]=[],windows:AiRenoDecisionWindow[]=[];
 const a=advanceHeadlessGameWithRenoDecisionDiagnostics(s,w=>windows.push(w),row=>rows.push(row)),b=advanceHeadlessGame(s);assert.deepEqual(a,b);
 const originalReceipts:AiRenoGoldenReceipt[]=[];assert.deepEqual(a,advanceHeadlessGameWithRenoGoldenDiagnostics(s,r=>originalReceipts.push(r)));assert.deepEqual(rows,originalReceipts);
 assert.equal(windows.length,1);assert.equal(windows[0].playerId,seat.id);assert.equal(windows[0].selectedId,rows[0].before.instanceId);
 const chosen=windows[0].options.find(o=>o.instanceId===windows[0].selectedId)!;assert.ok(chosen.legal&&chosen.admitted);assert.equal(chosen.projectedAttack,rows[0].after.attack);assert.equal(chosen.projectedHealth,rows[0].after.health);
 assert.equal(rows.length,1);const r=rows[0];assert.equal(r.playerId,seat.id);assert.equal(r.round,11);assert.equal(r.before.instanceId,r.after.instanceId);assert.equal(r.before.golden,false);assert.equal(r.after.golden,true);assert.equal(r.uses,1);assert.equal(r.goldSpentDelta,0);
 assert.equal(a.players.find(p=>p.id===seat.id)?.heroPowerCounters.renoUsed,1);assert.ok(restored(a));
});

test("actual magnetic attachment remains one physical component, with its buffs preserved once",()=>{
 let s=actualHumanReno();const p=s.players[0];
 const host=fixture(s,"BG34_Giant_120","reno-mech-host"),attachment=fixture(s,"BG26_146","reno-magnetic-source");
 p.board=[host];p.hand=[attachment];p.gold=0;
 s=gameReducer(s,{type:"MAGNETIZE_MINION",cardInstanceId:attachment.instanceId,targetInstanceId:host.instanceId});
 const before=s.players[0].board[0];assert.equal(before.attachments.length,1);
 const d=getMinionDefinition(before.definitionId);const next=cast(s,host.instanceId),after=next.players[0].board[0];
 assert.ok(after.golden);assert.equal(after.attack,before.attack+d.attack);assert.equal(after.health,before.health+d.health);
 assert.deepEqual(after.attachments,before.attachments);assert.equal(after.attachments[0].sourceInstanceId,attachment.instanceId);
 assert.equal(after.grantsTripleReward,false);assert.ok(restored(next));
});
