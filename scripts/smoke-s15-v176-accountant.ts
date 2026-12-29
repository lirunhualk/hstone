/** R201: independent new/old card-rule smoke, not a policy comparison. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {advanceHeadlessGameWithAccountantDiagnostics,type AiAccountantReceipt,type GameState} from "../lib/game/engine.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V175_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v175.ts";
import {S15_V176_ROSTER_VERSION as NEW} from "../lib/game/s15-rotation-v176.ts";
import {FROSTLAMP_V176_ACCOUNTANT_ID,FROSTLAMP_ACCOUNTANT_LEGACY_ID,isFrostlampTypeless} from "../lib/game/frostlamp-season.ts";
const spec={blockStart:103400001,blockSize:2000,salt:"r201-v176-accountant-new-old-v1",candidateCount:2000};
const arms=[...Array(12).fill("new"),...Array(4).fill("old")];
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
function arg(k:string){const i=process.argv.indexOf(k);assert.ok(i>=0&&process.argv[i+1],"missing "+k);return process.argv[i+1];}
const base=resolve(arg("--baseline-dir")),selector=await import(pathToFileURL(resolve(base,"scripts/select-balanced-tribe-seeds.ts")).href),ledger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href);
ledger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});
const schedule=selector.hashedCandidateSeeds(spec).slice(0,arms.length).map((seed:number,i:number)=>({seed,arm:arms[i]}));
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify({spec,schedule,throughRound:10,allUnconditional:true},null,2)+"\n",{flag:"wx"});process.exit(0);}
const manifest=readFileSync(arg("--manifest"));assert.deepEqual(JSON.parse(manifest.toString()).schedule,schedule);
const parent=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href),parentBench=await import(pathToFileURL(resolve(base,"scripts/benchmark-ai-late-game.ts")).href);
const oldPool=aiLateGamePoolIdentity("frostlamp",OLD),newPool=aiLateGamePoolIdentity("frostlamp",NEW);
assert.equal(oldPool.poolHash,"1e38340a4912040beaa8713c62f89807b4814fdb71c562ceef798f1a31d5a560");assert.deepEqual(oldPool,parentBench.aiLateGamePoolIdentity("frostlamp",OLD));assert.notEqual(newPool.poolHash,oldPool.poolHash);
const raw=arg("--journal");writeFileSync(raw,"",{flag:"wx"});
for(const {seed,arm} of schedule){
 const old=arm==="old",version=old?OLD:NEW;let state=createAiLateGameBenchmarkGame("frostlamp",seed,version),baseline:GameState|null=old?parentBench.createAiLateGameBenchmarkGame("frostlamp",seed,OLD):null;
 if(baseline)assert.equal(hash(state),hash(baseline));let phases=0,oldParity=0;const receipts:AiAccountantReceipt[]=[];
 const appearances:Array<{round:number;seat:string;id:string;golden:boolean;neutral:number;attack:number;health:number}>=[];
 while(state.phase!=="gameOver"&&state.round<=10){
  const next=advanceHeadlessGameWithAccountantDiagnostics(state,r=>receipts.push(r));assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(next))),`save ${seed}/${state.round}`);
  if(baseline){baseline=parent.advanceHeadlessGame(baseline);assert.equal(hash(next),hash(baseline),`old parity ${seed}/${phases}`);oldParity++;}
  if(state.phase==="recruit")for(const p of next.players.slice(1))for(const c of p.board)if(c.definitionId===(old?FROSTLAMP_ACCOUNTANT_LEGACY_ID:FROSTLAMP_V176_ACCOUNTANT_ID))appearances.push({round:state.round,seat:p.id,id:c.instanceId,golden:c.golden,neutral:p.board.filter(isFrostlampTypeless).length,attack:c.attack,health:c.health});
  phases++;state=next;
 }
 for(const r of receipts){assert.equal(r.definitionId,old?FROSTLAMP_ACCOUNTANT_LEGACY_ID:FROSTLAMP_V176_ACCOUNTANT_ID);assert.equal(r.thresholds,Math.floor((r.progressBefore+r.paid)/5));assert.equal(r.progressAfter,(r.progressBefore+r.paid)%5);assert.ok(r.board.some(c=>c.id===r.sourceId));}
 appendFileSync(raw,JSON.stringify({seed,arm,phases,oldParity,receipts,appearances,trajectory:hash(state)})+"\n");console.error("completed",seed,arm,phases,receipts.length,appearances.length);
}
type GameRow={seed:number;arm:string;phases:number;oldParity:number;receipts:AiAccountantReceipt[];appearances:Array<{seat:string;id:string;round:number;neutral:number;golden:boolean}>};
const games=readFileSync(raw,"utf8").trim().split("\n").map(l=>JSON.parse(l) as GameRow);assert.equal(games.length,schedule.length);
const summary=["new","old"].map(arm=>{const g=games.filter(x=>x.arm===arm),r=g.flatMap(x=>x.receipts),a=g.flatMap(x=>x.appearances);return {arm,games:g.length,phases:g.reduce((n,x)=>n+x.phases,0),oldParity:g.reduce((n,x)=>n+x.oldParity,0),receiptCount:r.length,thresholds:r.reduce((n,x)=>n+x.thresholds,0),receiptsWithOtherNeutral:r.filter(x=>x.board.filter(c=>c.neutral).length>=2).length,receiptGames:g.filter(x=>x.receipts.length>0).length,receiptProfiles:[...new Set(r.map(x=>x.profile))],maxNeutral:Math.max(0,...r.map(x=>x.board.filter(c=>c.neutral).length)),goldenReceipts:r.filter(x=>x.golden).length,printedEligibleStats:r.reduce((n,x)=>n+x.thresholds*(x.golden?2:1)*(arm==="new"?4*x.board.filter(c=>c.neutral).length:5),0),actualBoardStats:r.reduce((n,x)=>n+x.board.reduce((sum,c)=>sum+c.afterAttack-c.beforeAttack+c.afterHealth-c.beforeHealth,0),0),boardSeatTurns:a.length,boardGames:g.filter(x=>x.appearances.length).length,atLeastThreeNeutralBoardSeatTurns:a.filter(x=>x.neutral>=3).length};});
writeFileSync(arg("--report"),JSON.stringify({spec,oldPoolHash:oldPool.poolHash,newPoolHash:newPool.poolHash,manifestSha256:createHash("sha256").update(manifest).digest("hex"),journalSha256:createHash("sha256").update(readFileSync(raw)).digest("hex"),summary,promotion:false},null,2)+"\n");console.log(JSON.stringify(summary,null,2));
