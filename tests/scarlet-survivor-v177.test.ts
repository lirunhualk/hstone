import assert from "node:assert/strict";
import test from "node:test";
import {createGame,gameReducer,advanceHeadlessGame,advanceHeadlessGameWithBonusKeywordGainDiagnostics,type GameState,type AiBonusKeywordGainReceipt} from "../lib/game/engine.ts";
import {S15_V177_ROSTER_VERSION as NEW,S15_SCARLET_SURVIVOR_ID as ID,S15_SCARLET_SURVIVOR_OLD_ID as OLD_ID} from "../lib/game/s15-rotation-v177.ts";
import {S15_V176_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v176.ts";
import {LIVE_ROSTER_VERSION,getMinionDefinition,minionDefinitionsForSeason,type PlayableRosterVersion} from "../lib/game/content.ts";
import {FROSTLAMP_SEASON_ID,FROSTLAMP_V1_SEASON_ID} from "../lib/game/frostlamp-season.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
const saved=(state:GameState)=>normalizePersistedGameState(JSON.parse(JSON.stringify(state))) as GameState|null;
function fixture(version:PlayableRosterVersion=NEW):GameState{
 const s=createGame(0x17701,undefined,FROSTLAMP_SEASON_ID,version);s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
 for(const p of s.players){p.heroPowerId=null;p.trinketIds=[];}return s;
}
function buyPlay(state:GameState,id:string,copies=1):GameState {
 const p=state.players[0];p.gold=40;p.tavernTier=6;p.shop=[];for(const k of Object.keys(state.pool))state.pool[k]=0;state.pool[id]=copies;
 let next=gameReducer(state,{type:"REFRESH_SHOP"});assert.equal(next.players[0].shop.length,copies);
 for(let i=0;i<copies;i++)next=gameReducer(next,{type:"BUY_MINION",shopIndex:0});
 const c=next.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===id);assert.ok(c);
 return gameReducer(next,{type:"PLAY_HAND_CARD",cardInstanceId:c.instanceId});
}
function duel(s:GameState,attack=2,health=50):void{
 // A real hostile minion helper, isolated from unrelated hero powers.
 const donor=createGame(0x17799).players[0].shop[0];assert.ok(donor);const d=getMinionDefinition("BG24_500");
 for(const [i,p] of s.players.entries()){p.alive=i<2;p.health=i<2?40:0;p.armor=0;p.gold=0;p.hand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.heroPowerId=null;p.trinketIds=[];if(i>0)p.board=[];}
 s.players[1].board=[{...structuredClone(donor),definitionId:d.id,cardId:d.cardId??d.id,name:d.name,instanceId:"scarlet-test-enemy",attack,health,taunt:false,divineShield:false,reborn:false,windfury:false,tribe:d.tribe,tribes:[...(d.tribes??[])],attachments:[],effectCounters:{}}];
}
test("v177 official print replaces only old Dragon, historical v176 and classic/v1 rosters preserve their own copies",()=>{
 assert.equal(LIVE_ROSTER_VERSION,NEW);
 for(const season of [undefined,FROSTLAMP_V1_SEASON_ID,FROSTLAMP_SEASON_ID]){
   const a=minionDefinitionsForSeason(season,OLD),b=minionDefinitionsForSeason(season,NEW);
   assert.deepEqual(a.filter(c=>c.id!==OLD_ID),b.filter(c=>c.id!==ID));
   const old=createGame(0x177,undefined,season,OLD),now=createGame(0x177,undefined,season,NEW);
   assert.ok(Object.hasOwn(old.pool,OLD_ID)&&!Object.hasOwn(old.pool,ID));assert.ok(Object.hasOwn(now.pool,ID)&&!Object.hasOwn(now.pool,OLD_ID));
   assert.ok(saved(old)&&saved(now));
   const badOld=structuredClone(old);badOld.pool[ID]=1;assert.equal(saved(badOld),null);
   const badNew=structuredClone(now);badNew.pool[OLD_ID]=1;assert.equal(saved(badNew),null);
 }
 assert.deepEqual([getMinionDefinition(ID).tier,getMinionDefinition(ID).attack,getMinionDefinition(ID).health],[1,3,3]);
 assert.equal(getMinionDefinition(ID).cardId,OLD_ID);assert.equal(getMinionDefinition(ID).goldenCardId,"BG35_814_G");
 assert.match(getMinionDefinition(ID).description,/使命.*永久获得圣盾/);
});
test("actual recruit threshold and true Golden complete once; exact saved marker and shield status",()=>{
 let state=buyPlay(fixture(),ID);let card=state.players[0].board[0];assert.equal(card.attack,3);assert.equal(card.divineShield,false);assert.notEqual(card.effectCounters?.missionCompleted,1);
 card.attack=5;state.players[0].hand.push({kind:"bloodGem",instanceId:"scarlet-gem",definitionId:"blood-gem",cardId:"BG20_GEM",name:"鲜血宝石",description:"使一个友方随从获得+1/+1。",spellFamily:"bloodGem"});
 state=gameReducer(state,{type:"CAST_BLOOD_GEM",cardInstanceId:"scarlet-gem",targetInstanceId:card.instanceId});card=state.players[0].board[0];
 assert.equal(card.attack,6);assert.equal(card.divineShield,true);assert.equal(card.effectCounters?.missionCompleted,1);assert.equal(card.temporaryDivineShield,false);assert.match(card.description,/使命已完成/);
 const restored=saved(state);assert.ok(restored);assert.equal(restored.players[0].board[0].effectCounters?.missionCompleted,1);
 const inconsistent=structuredClone(state);inconsistent.players[0].board[0].effectCounters!.missionCompleted=0;assert.equal(saved(inconsistent),null);
 // Existing consumed permanent shield is never re-granted simply by reload.
 card.divineShield=false;const consumed=saved(state);assert.ok(consumed);assert.equal(consumed.players[0].board[0].divineShield,false);assert.equal(consumed.players[0].board[0].effectCounters?.missionCompleted,1);
 const golden=buyPlay(fixture(),ID,3);const merged=golden.players[0].board[0];assert.ok(merged.golden);assert.equal(merged.attack,6);assert.equal(merged.effectCounters?.missionCompleted,1);assert.equal(merged.divineShield,true);assert.match(saved(golden)!.players[0].board[0].description,/使命已完成/);
});
test("combat-only threshold persists shield and mission even if the exact original breaks shield and dies; legacy does not",()=>{
 for(const version of [NEW,OLD] as const){
   const id=version===NEW?ID:OLD_ID;let state=buyPlay(fixture(version),id);const source=state.players[0].board[0];source.attack=5;source.health=1;source.divineShield=false;
   duel(state,100,100);state.players[0].nextCombatAttackBonus=1;
   state=gameReducer(state,{type:"END_TURN"});
   const events=state.lastBattle!.events;assert.ok(events.some(e=>e.type==="shieldBroken"&&e.targetInstanceId===source.instanceId));
   assert.ok(events.some(e=>e.type==="death"&&e.actorInstanceId===source.instanceId));
   const persistent=state.players[0].board.find(c=>c.instanceId===source.instanceId)!;assert.ok(persistent);assert.equal(persistent.attack,5);
   assert.equal(persistent.divineShield,version===NEW);assert.equal(persistent.effectCounters?.missionCompleted??0,version===NEW?1:0);
   assert.equal(events.filter(e=>e.actorInstanceId===source.instanceId&&e.message.includes("完成使命，永久获得圣盾")).length,version===NEW?1:0);
   assert.ok(saved(state));
   if(version===NEW){
     state=gameReducer(state,{type:"CONTINUE"});assert.equal(state.players[0].board.find(c=>c.instanceId===source.instanceId)?.divineShield,true);
   }
 }
});
test("formal AI genuinely takes combat threshold on original physical Dragon and does not duplicate gain at writeback",()=>{
 const s=buyPlay(fixture(),ID);const h=s.players[0],source=h.board[0];source.attack=5;source.health=5;h.board=[];
 duel(s,10,100);s.players[1].board=[source];s.players[1].nextCombatAttackBonus=1;
 for(const p of s.players){p.isHuman=false;p.gold=0;p.hand=[];p.shop=[];}
 const rows:AiBonusKeywordGainReceipt[]=[];const next=advanceHeadlessGameWithBonusKeywordGainDiagnostics(s,r=>rows.push(r));
 assert.deepEqual(next,advanceHeadlessGame(s));
 const receipts=rows.filter(r=>r.targetId===source.instanceId&&r.keyword==="divineShield");assert.equal(receipts.length,1);
 assert.equal(receipts[0].phase,"combat");assert.equal(receipts[0].originalRecipient,true);assert.equal(receipts[0].ghost,false);
 const original=next.players[1].board.find(c=>c.instanceId===source.instanceId)!;assert.equal(original.effectCounters?.missionCompleted,1);assert.equal(original.divineShield,true);
});

test("a real attack gain while temporary shield is already present completes permanent mission without another keyword event",()=>{
 let state=buyPlay(fixture(),ID);const h=state.players[0],card=h.board[0];card.attack=5;card.divineShield=true;card.temporaryDivineShield=true;
 h.hand.push({kind:"bloodGem",instanceId:"temp-shield-gem",definitionId:"blood-gem",cardId:"BG20_GEM",name:"鲜血宝石",description:"使一个友方随从获得+1/+1。",spellFamily:"bloodGem"});
 state=gameReducer(state,{type:"CAST_BLOOD_GEM",cardInstanceId:"temp-shield-gem",targetInstanceId:card.instanceId});
 const completed=state.players[0].board[0];assert.equal(completed.effectCounters?.missionCompleted,1);assert.equal(completed.divineShield,true);assert.equal(completed.temporaryDivineShield,false);
});
