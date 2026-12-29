/** R200: frozen independent new/old Vault smoke, never policy promotion. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {advanceHeadlessGameWithNeutralCoreSourceDiagnostics,createGame,type AiNeutralCoreReceipt,type GameState} from "../lib/game/engine.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V174_ROSTER_VERSION} from "../lib/game/s15-rotation-v174.ts";
import {S15_V175_ROSTER_VERSION,VAULT_SYSTEM_EVENT_ID} from "../lib/game/s15-rotation-v175.ts";
import {FROSTLAMP_SEASON_ID} from "../lib/game/frostlamp-season.ts";
const spec={blockStart:103390001,blockSize:2000,salt:"r200-v175-vault-new-old-v1",candidateCount:2000};
const arms=[...Array(8).fill("new-forced-vault"),...Array(4).fill("old-forced-vault"),...Array(4).fill("new-unconditional"),...Array(4).fill("old-unconditional")];
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
function arg(k:string){const i=process.argv.indexOf(k);assert.ok(i>=0&&process.argv[i+1],"missing "+k);return process.argv[i+1];}
const base=resolve(arg("--baseline-dir")),selector=await import(pathToFileURL(resolve(base,"scripts/select-balanced-tribe-seeds.ts")).href),ledger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href);ledger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});
const schedule=selector.hashedCandidateSeeds(spec).slice(0,arms.length).map((seed:number,i:number)=>({seed,arm:arms[i]}));
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify({spec,schedule,throughRound:8,forced:"new game without hero/event initialization; assign Vault before first phase; native shops/actions/combat, no claims on event prevalence"},null,2)+"\n",{flag:"wx"});process.exit(0);}
const manifest=readFileSync(arg("--manifest"));assert.deepEqual(JSON.parse(manifest.toString()).schedule,schedule);
const parent=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href),parentBench=await import(pathToFileURL(resolve(base,"scripts/benchmark-ai-late-game.ts")).href);
const oldPool=aiLateGamePoolIdentity("frostlamp",S15_V174_ROSTER_VERSION),newPool=aiLateGamePoolIdentity("frostlamp",S15_V175_ROSTER_VERSION);assert.equal(oldPool.poolHash,"1e38340a4912040beaa8713c62f89807b4814fdb71c562ceef798f1a31d5a560");assert.equal(newPool.poolHash,oldPool.poolHash);assert.deepEqual(oldPool,parentBench.aiLateGamePoolIdentity("frostlamp",S15_V174_ROSTER_VERSION));
function forceVault(state:GameState){state.lobbySystemsEnabled=true;state.systemEventId=VAULT_SYSTEM_EVENT_ID;state.pendingInteraction=null;for(const p of state.players)p.isHuman=false;return state;}
const raw=arg("--journal");writeFileSync(raw,"",{flag:"wx"});
for(const {seed,arm} of schedule){const old=arm.startsWith("old"),forced=arm.endsWith("forced-vault"),version=old?S15_V174_ROSTER_VERSION:S15_V175_ROSTER_VERSION;
 let state=forced?forceVault(createGame(seed,undefined,FROSTLAMP_SEASON_ID,version)):createAiLateGameBenchmarkGame("frostlamp",seed,version);
 let baseline:GameState|null=old?(forced?forceVault(parent.createGame(seed,undefined,FROSTLAMP_SEASON_ID,S15_V174_ROSTER_VERSION)):parentBench.createAiLateGameBenchmarkGame("frostlamp",seed,S15_V174_ROSTER_VERSION)):null;
 if(baseline)assert.equal(hash(state),hash(baseline));const eventId=state.systemEventId,receipts:AiNeutralCoreReceipt[]=[];let phases=0,oldParity=0;
 while(state.phase!=="gameOver"&&state.round<=8){const observed:AiNeutralCoreReceipt[]=[];const next=advanceHeadlessGameWithNeutralCoreSourceDiagnostics(state,(r)=>observed.push(r));assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(next))),`save ${seed}/${state.round}`);assert.ok(Object.values(next.pool).every(n=>Number.isInteger(n)&&n>=0));
  if(baseline){baseline=parent.advanceHeadlessGame(baseline);assert.equal(hash(next),hash(baseline),`old exact parity ${seed}/${phases}`);oldParity++;}
  for(const r of observed)if(r.kind==="discover"&&r.sourceDefinitionId===VAULT_SYSTEM_EVENT_ID){assert.ok(!old&&r.round>=3&&r.round<=7&&r.destination==="hand"&&r.mode==="best"&&r.settled&&r.resultId===r.selectedId);assert.ok(r.options.length>=1&&r.options.length<=3&&r.options.every(o=>o.golden&&o.tier===r.round&&o.score!==null));assert.equal(new Set(r.options.map(o=>o.definitionId)).size,r.options.length);assert.equal(r.options.find(o=>o.id===r.selectedId)!.score,Math.max(...r.options.map(o=>o.score!)));receipts.push(r);}
  phases++;state=next;}
 appendFileSync(raw,JSON.stringify({seed,arm,eventId,phases,oldParity,receipts,trajectory:hash(state)})+"\n");console.error("completed",seed,arm,phases,receipts.length);
}
const games=readFileSync(raw,"utf8").trim().split("\n").map(l=>JSON.parse(l));assert.equal(games.length,schedule.length);const summary=arms.filter((a,i)=>arms.indexOf(a)===i).map(arm=>{const assigned=games.filter(g=>g.arm===arm);return {arm,games:assigned.length,phases:assigned.reduce((n,g)=>n+g.phases,0),oldParity:assigned.reduce((n,g)=>n+g.oldParity,0),vaultChoiceReceipts:assigned.reduce((n,g)=>n+g.receipts.length,0),rounds:[3,4,5,6,7].map(round=>({round,choices:assigned.reduce((n,g)=>n+g.receipts.filter((r:AiNeutralCoreReceipt)=>r.round===round).length,0)}))};});assert.ok(summary.find(s=>s.arm==="new-forced-vault")!.vaultChoiceReceipts>0);writeFileSync(arg("--report"),JSON.stringify({spec,poolHash:newPool.poolHash,manifestSha256:createHash("sha256").update(manifest).digest("hex"),journalSha256:createHash("sha256").update(readFileSync(raw)).digest("hex"),summary,promotion:false},null,2)+"\n");console.log(JSON.stringify(summary,null,2));
