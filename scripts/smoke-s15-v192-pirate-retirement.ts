/** R223 native v192 ordinary Pirate retirement; no policy promotion. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,appendFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics,type GameState} from '../lib/game/engine.ts';
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from './benchmark-ai-late-game.ts';
import {normalizePersistedGameState} from '../lib/game/save.ts';
import {getMinionDefinition} from '../lib/game/content.ts';
import {S15_V191_ROSTER_VERSION as OLD} from '../lib/game/s15-rotation-v191.ts';
import {S15_V192_ROSTER_VERSION as NEW,S15_V192_RETIRED_MINION_IDS,isV192RetiredMinion} from '../lib/game/s15-rotation-v192.ts';
const spec={blockStart:103690001,blockSize:2000,salt:'r223-v192-pirate-retirement-v1',candidateCount:2000},unconditional=12,targeted=8,legacy=4;
const sha=(x:string|Buffer)=>createHash('sha256').update(x).digest('hex'),hash=(x:unknown)=>sha(JSON.stringify(x));
function arg(k:string){const i=process.argv.indexOf(k);assert.ok(i>=0&&process.argv[i+1]);return process.argv[i+1];}
const base=resolve(arg('--baseline-dir')),selector=await import(pathToFileURL(resolve(base,'scripts/select-balanced-tribe-seeds.ts')).href),ledger=await import(pathToFileURL(resolve(base,'scripts/ai-seed-ledger.ts')).href);
ledger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});
type Choice={seed:number;arm:'new'|'old';pirate:boolean;stratum:'unconditional'|'pirate'};const schedule:Choice[]=[];let t=0,o=0;
for(const [i,seed] of (selector.hashedCandidateSeeds(spec) as number[]).entries()){
 const pirate=createAiLateGameBenchmarkGame('frostlamp',seed,OLD).activeTribes.includes('pirate');
 if(i<unconditional)schedule.push({seed,arm:'new',pirate,stratum:'unconditional'});else if(pirate&&t<targeted){schedule.push({seed,arm:'new',pirate,stratum:'pirate'});t++;}else if(pirate&&o<legacy){schedule.push({seed,arm:'old',pirate,stratum:'pirate'});o++;}if(t===targeted&&o===legacy)break;
}
assert.equal(schedule.length,24);
const files=['scripts/smoke-s15-v192-pirate-retirement.ts','lib/game/content.ts','lib/game/s15-rotation-v191.ts','lib/game/s15-rotation-v192.ts','lib/game/engine.ts','lib/game/save.ts'];
const protocol={spec,schedule,maxPhases:80,oldPool:aiLateGamePoolIdentity('frostlamp',OLD),newPool:aiLateGamePoolIdentity('frostlamp',NEW),candidateFilesSha256:Object.fromEntries(files.map(f=>[f,sha(readFileSync(f))])),baselineFilesSha256:Object.fromEntries(files.filter(f=>!f.includes('v192')).map(f=>[f,sha(readFileSync(resolve(base,f)))]))};
type Receipt={seat:string;definitionId:string;kind:'printed-pirate'|'printed-all'};type Row=Choice&{phases:number;parity:number;saveChecks:number;trajectory:string;historicalRetiredSeen:number;pirateBoardPhases:number;purchases:Receipt[];bountyHeldPhases:number};
function summarize(rows:Row[]){assert.deepEqual(rows.map(r=>r.seed),schedule.map(s=>s.seed));assert.equal(new Set(rows.map(r=>r.seed)).size,24);
 const summary={newGames:0,oldGames:0,newPhases:0,oldPhases:0,newPirateGames:0,oldPirateGames:0,printedPiratePurchases:0,printedAllPurchases:0,piratePurchasesBySeat:{} as Record<string,number>,pirateBoardPhases:0,bountyHeldPhases:0,historicalRetiredSeen:0,promotion:false};
 for(const r of rows){assert.equal(r.parity,r.phases);assert.equal(r.saveChecks,r.phases);assert.match(r.trajectory,/^[a-f0-9]{64}$/);if(r.arm==='old'){summary.oldGames++;summary.oldPhases+=r.phases;summary.oldPirateGames+=Number(r.pirate);summary.historicalRetiredSeen+=r.historicalRetiredSeen;assert.equal(r.purchases.length,0);continue;}
 summary.newGames++;summary.newPhases+=r.phases;summary.newPirateGames+=Number(r.pirate);summary.pirateBoardPhases+=r.pirateBoardPhases;summary.bountyHeldPhases+=r.bountyHeldPhases;assert.equal(r.historicalRetiredSeen,0);
 for(const p of r.purchases){assert.ok(!isV192RetiredMinion(p.definitionId));const d=getMinionDefinition(p.definitionId);if(p.kind==='printed-all'){assert.ok(d.tribes?.includes('all')||d.tribe==='all');summary.printedAllPurchases++;}else{assert.ok(d.tribes?.includes('pirate')||d.tribe==='pirate');summary.printedPiratePurchases++;summary.piratePurchasesBySeat[p.seat]=(summary.piratePurchasesBySeat[p.seat]??0)+1;}}
 }return summary;
}
if(process.argv.includes('--select')){writeFileSync(arg('--manifest'),JSON.stringify(protocol,null,2)+'\n',{flag:'wx'});process.exit(0);}
assert.deepEqual(JSON.parse(readFileSync(arg('--manifest'),'utf8')),protocol);
if(process.argv.includes('--verify')){const raw=gunzipSync(readFileSync(arg('--archive'))),report=JSON.parse(readFileSync(arg('--report'),'utf8'));assert.equal(sha(raw),report.rawSha256);assert.deepEqual(summarize(raw.toString().trim().split('\n').map(x=>JSON.parse(x))),report.summary);console.log('v192 immutable archive verified without replay');process.exit(0);}
const parent=await import(pathToFileURL(resolve(base,'lib/game/engine.ts')).href),parentBench=await import(pathToFileURL(resolve(base,'scripts/benchmark-ai-late-game.ts')).href);assert.deepEqual(protocol.oldPool,parentBench.aiLateGamePoolIdentity('frostlamp',OLD));
function audit(s:GameState){for(const id of S15_V192_RETIRED_MINION_IDS)assert.ok(!Object.hasOwn(s.pool,id),'retired stock '+id);const queue:unknown[]=[s];while(queue.length){const x=queue.pop();if(Array.isArray(x)){queue.push(...x);continue;}if(!x||typeof x!=='object')continue;const r=x as Record<string,unknown>;assert.ok(!isV192RetiredMinion(r.definitionId),'retired physical entity '+String(r.definitionId));if(r.poolCopiesByDefinitionId&&typeof r.poolCopiesByDefinitionId==='object')assert.ok(!Object.keys(r.poolCopiesByDefinitionId).some(isV192RetiredMinion),'retired mapped ownership');queue.push(...Object.values(r));}}
const journal=arg('--journal');writeFileSync(journal,'',{flag:'wx'});
for(const choice of schedule){const newArm=choice.arm==='new';let s=createAiLateGameBenchmarkGame('frostlamp',choice.seed,newArm?NEW:OLD),a:GameState|null=newArm?null:parentBench.createAiLateGameBenchmarkGame('frostlamp',choice.seed,OLD);assert.equal(s.activeTribes.includes('pirate'),choice.pirate);if(a)assert.equal(hash(a),hash(s));else audit(s);
 let phases=0,historicalRetiredSeen=0,pirateBoardPhases=0,bountyHeldPhases=0;const h=createHash('sha256').update(hash(s)),purchases:Receipt[]=[];
 while(s.phase!=='gameOver'&&phases<80){
 const next=advanceHeadlessGameWithRecruitFlowDiagnostics(s,r=>{if(!newArm)return;for(const p of r.purchases){assert.ok(!isV192RetiredMinion(p.definitionId));if(p.kind!=='minion')continue;const d=getMinionDefinition(p.definitionId);if(d.tribes?.includes('pirate')||d.tribe==='pirate')purchases.push({seat:r.seat,definitionId:p.definitionId,kind:'printed-pirate'});else if(d.tribes?.includes('all')||d.tribe==='all')purchases.push({seat:r.seat,definitionId:p.definitionId,kind:'printed-all'});}});
 assert.equal(hash(next),hash(advanceHeadlessGame(s)),'native parity '+choice.seed+'/'+phases);if(a){a=parent.advanceHeadlessGame(a);assert.equal(hash(next),hash(a),'legacy parity '+choice.seed+'/'+phases);historicalRetiredSeen+=next.players.flatMap(p=>[...p.board,...p.hand,...p.shop]).filter(c=>isV192RetiredMinion(c.definitionId)).length;}else{audit(next);pirateBoardPhases+=next.players.filter(p=>p.board.some(c=>c.tribes.includes('pirate'))).length;bountyHeldPhases+=next.players.filter(p=>p.hand.some(c=>c.definitionId.endsWith('-bounty'))).length;}
 assert.ok(normalizePersistedGameState(structuredClone(next)),'save '+choice.seed+'/'+phases);s=next;phases++;h.update(hash(s));
 }
 assert.equal(s.phase,'gameOver');if(a)assert.equal(a.phase,'gameOver');const row={...choice,phases,parity:phases,saveChecks:phases,trajectory:h.digest('hex'),historicalRetiredSeen,pirateBoardPhases,purchases,bountyHeldPhases};appendFileSync(journal,JSON.stringify(row)+'\n');console.error(choice.arm,choice.seed,phases,purchases.length,historicalRetiredSeen);
}
const raw=readFileSync(journal),summary=summarize(raw.toString().trim().split('\n').map(x=>JSON.parse(x)));writeFileSync(arg('--report'),JSON.stringify({rawSha256:sha(raw),summary},null,2)+'\n');console.log(JSON.stringify(summary,null,2));
