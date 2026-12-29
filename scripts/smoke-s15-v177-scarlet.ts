/** R203: independent new/old Scarlet Survivor smoke. Actual state/keyword receipts, not policy promotion. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {advanceHeadlessGame,advanceHeadlessGameWithBonusKeywordGainDiagnostics,type GameState,type AiBonusKeywordGainReceipt} from "../lib/game/engine.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V176_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v176.ts";
import {S15_V177_ROSTER_VERSION as NEW,S15_SCARLET_SURVIVOR_ID as NEW_ID,S15_SCARLET_SURVIVOR_OLD_ID as OLD_ID} from "../lib/game/s15-rotation-v177.ts";
const spec={blockStart:103420001,blockSize:2000,salt:"r203-v177-scarlet-original-permanent-v1",candidateCount:2000};
const arms=[...Array(16).fill("new"),...Array(4).fill("old")];
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
function arg(k:string){const i=process.argv.indexOf(k);assert.ok(i>=0&&process.argv[i+1],"missing "+k);return process.argv[i+1];}
const base=resolve(arg("--baseline-dir")),selector=await import(pathToFileURL(resolve(base,"scripts/select-balanced-tribe-seeds.ts")).href),ledger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href);
ledger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});
const schedule=selector.hashedCandidateSeeds(spec).slice(0,arms.length).map((seed:number,i:number)=>({seed,arm:arms[i]}));
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify({spec,schedule,throughRound:10,allUnconditional:true},null,2)+"\n",{flag:"wx"});process.exit(0);}
const manifest=readFileSync(arg("--manifest"));assert.deepEqual(JSON.parse(manifest.toString()).schedule,schedule);
const parent=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href),parentBench=await import(pathToFileURL(resolve(base,"scripts/benchmark-ai-late-game.ts")).href);
const oldPool=aiLateGamePoolIdentity("frostlamp",OLD),newPool=aiLateGamePoolIdentity("frostlamp",NEW);
assert.equal(oldPool.poolHash,"91063d0ef5f73f116a37205528387ad19ddb8817cd27a8541409ee65e83d6294");assert.equal(newPool.poolHash,"0d7835bef7c231e33ea9e4ca2b0972b30bf27fb5308c97771910d23f2fe7e8e6");assert.deepEqual(oldPool,parentBench.aiLateGamePoolIdentity("frostlamp",OLD));
type Snapshot={seat:string;id:string;round:number;phase:string;zone:"board"|"hand";attack:number;health:number;golden:boolean;shield:boolean;completed:boolean};
const snap=(state:GameState,id:string)=>state.players.slice(1).flatMap(p=>[...p.board.map(c=>({c,zone:"board" as const})),...p.hand.filter(c=>c.kind==="minion").map(c=>({c,zone:"hand" as const}))].filter(({c})=>c.definitionId===id).map(({c,zone}):Snapshot=>({seat:p.id,id:c.instanceId,round:state.round,phase:state.phase,zone,attack:c.attack,health:c.health,golden:c.golden,shield:c.divineShield,completed:c.effectCounters?.missionCompleted===1})));
type Settlement={round:number;seat:string;id:string;ownerAttack:number;ownerShield:boolean;completed:boolean;actualOriginal:boolean;ghost:boolean;eventIndex:number};
type Row={seed:number;arm:string;phases:number;oldParity:number;observerParity:number;dragonLobby:boolean;receipts:AiBonusKeywordGainReceipt[];snapshots:Snapshot[];settlements:Settlement[];trajectory:string};
const raw=arg("--journal");writeFileSync(raw,"",{flag:"wx"});const games:Row[]=[];
for(const {seed,arm} of schedule){
 const old=arm==="old",version=old?OLD:NEW,id=old?OLD_ID:NEW_ID;let state=createAiLateGameBenchmarkGame("frostlamp",seed,version),baseline:GameState|null=old?parentBench.createAiLateGameBenchmarkGame("frostlamp",seed,OLD):null;
 if(baseline)assert.equal(hash(state),hash(baseline));let phases=0,oldParity=0,observerParity=0;const receipts:AiBonusKeywordGainReceipt[]=[],snapshots:Snapshot[]=[],settlements:Settlement[]=[];
 const dragonLobby=state.activeTribes.includes("dragon");
 while(state.phase!=="gameOver"&&state.round<=10){
   const observed:AiBonusKeywordGainReceipt[]=[];
   const next=advanceHeadlessGameWithBonusKeywordGainDiagnostics(state,r=>observed.push(r));
   assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(next))),`save ${seed}/${state.round}/${state.phase}`);
   if(baseline){baseline=parent.advanceHeadlessGame(baseline);assert.equal(hash(next),hash(baseline),`old parity ${seed}/${phases}`);oldParity++;}
   else{assert.deepEqual(next,advanceHeadlessGame(state));observerParity++;}
   receipts.push(...observed.filter(r=>r.targetDefinitionId===id&&r.seat!=="player-0"));
   snapshots.push(...snap(next,id));
   if(!old&&state.phase==="recruit"){
     for(const b of next.lastRoundBattles.filter(b=>b.round===state.round))for(const e of b.events.filter(e=>e.message.includes("血色幸存飞龙完成使命，永久获得圣盾"))){
       const seat=e.actorPlayerId!,id=e.actorInstanceId!;if(seat==="player-0")continue;
       const p=next.players.find(p=>p.id===seat)!,c=[...p.board,...p.hand].find(c=>c.kind==="minion"&&c.instanceId===id&&c.definitionId===NEW_ID);
       const actualOriginal=b.initialBoards[seat]?.some(x=>x.instanceId===id&&x.definitionId===NEW_ID)??false,ghost=b.isGhost&&b.playerBId===seat;
       assert.ok(c&&c.kind==="minion"&&c.divineShield&&c.effectCounters?.missionCompleted===1&&actualOriginal&&!ghost);
       settlements.push({round:state.round,seat,id,ownerAttack:c.attack,ownerShield:c.divineShield,completed:true,actualOriginal,ghost,eventIndex:e.index});
     }
   }
   phases++;state=next;
 }
 const row={seed,arm,phases,oldParity,observerParity,dragonLobby,receipts,snapshots,settlements,trajectory:hash(state)};games.push(row);appendFileSync(raw,JSON.stringify(row)+"\n");console.error("completed",seed,arm,phases,receipts.length,snapshots.length,settlements.length);
}
const summary=["new","old"].map(arm=>{const g=games.filter(x=>x.arm===arm),r=g.flatMap(x=>x.receipts),s=g.flatMap(x=>x.snapshots);const unique=(p:(x:Snapshot)=>boolean)=>new Set(g.flatMap(y=>y.snapshots.filter(p).map(x=>y.seed+"/"+x.seat+"/"+x.id))).size;
 return {arm,games:g.length,phases:g.reduce((n,x)=>n+x.phases,0),oldParity:g.reduce((n,x)=>n+x.oldParity,0),observerParity:g.reduce((n,x)=>n+x.observerParity,0),dragonLobbies:g.filter(x=>x.dragonLobby).length,
   ownedPhysical:unique(()=>true),boardPhysical:unique(x=>x.zone==="board"),completedPhysical:unique(x=>x.completed),goldenPhysical:unique(x=>x.golden),completeBelowSixPhysical:unique(x=>x.completed&&x.attack<6),ownedSnapshots:s.length,receiptCount:r.length,recruitReceipts:r.filter(x=>x.phase==="recruit").length,combatReceipts:r.filter(x=>x.phase==="combat").length,settlements:g.reduce((n,x)=>n+x.settlements.length,0),actualReceiptGames:g.filter(x=>x.receipts.length>0).length};});
writeFileSync(arg("--report"),JSON.stringify({spec,oldPoolHash:oldPool.poolHash,newPoolHash:newPool.poolHash,manifestSha256:createHash("sha256").update(manifest).digest("hex"),journalSha256:createHash("sha256").update(readFileSync(raw)).digest("hex"),summary,promotion:false},null,2)+"\n");console.log(JSON.stringify(summary,null,2));
