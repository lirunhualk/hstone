/** Independent current legal rule smoke, not a rank/AI-policy experiment. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,appendFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {advanceHeadlessGame,advanceHeadlessGameWithForestBountyDiagnostics,type AiForestBountyReceipt} from '../lib/game/engine.ts';
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from './benchmark-ai-late-game.ts';
import {normalizePersistedGameState} from '../lib/game/save.ts';
import {S15_V188_ROSTER_VERSION as OLD} from '../lib/game/s15-rotation-v188.ts';
import {S15_V189_ROSTER_VERSION as NEW,S15_FOREST_BOUNTY_ID} from '../lib/game/s15-rotation-v189.ts';
const spec={blockStart:103610001,blockSize:2000,salt:'r220-v189-forest-bounty-v1',candidateCount:2000,selectCount:24};
const sha=(x:string|Buffer)=>createHash('sha256').update(x).digest('hex'),hash=(x:unknown)=>sha(JSON.stringify(x));
function arg(k:string){const i=process.argv.indexOf(k);assert.ok(i>=0&&process.argv[i+1],k);return process.argv[i+1];}
const base=resolve(arg('--baseline-dir')),selector=await import(pathToFileURL(resolve(base,'scripts/select-balanced-tribe-seeds.ts')).href),ledger=await import(pathToFileURL(resolve(base,'scripts/ai-seed-ledger.ts')).href);
ledger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});
const schedule=(selector.hashedCandidateSeeds(spec) as number[]).slice(0,spec.selectCount).map((seed,i)=>({seed,version:i<20?NEW:OLD}));
const sourcePaths=['./smoke-s15-v189-forest-bounty.ts','../lib/game/engine.ts','../lib/game/s15-rotation-v189.ts','../lib/game/s15-rotation-v188.ts','../lib/game/tavern-spells.ts','../lib/game/save.ts'];
const sources=()=>Object.fromEntries(sourcePaths.map(p=>[p,sha(readFileSync(new URL(p,import.meta.url)))]));
const protocol={spec,schedule,playedGames:0,maxPhases:80,oldPool:aiLateGamePoolIdentity('frostlamp',OLD),newPool:aiLateGamePoolIdentity('frostlamp',NEW),sources:sources()};
type Game={seed:number;version:string;phases:number;hashes:string[];saveChecks:number;parityChecks:number;records:Array<{phase:number;row:AiForestBountyReceipt}>};
function summarize(games:Game[]){
 const fresh=games.filter(g=>g.version===NEW),old=games.filter(g=>g.version===OLD),r=fresh.flatMap(g=>g.records.map(x=>({...x,seed:g.seed}))),rows=r.map(x=>x.row),p=rows.filter(x=>x.kind==='purchase'),c=rows.filter(x=>x.kind==='completed'),b=rows.filter(x=>x.kind==='pulse');
 assert.equal(games.length,24);assert.equal(fresh.length,20);assert.equal(old.length,4);assert.deepEqual(games.map(g=>({seed:g.seed,version:g.version})),schedule);
 let exact=0,other=0;
 for(const g of games){assert.equal(g.hashes.length,g.phases);assert.equal(g.saveChecks,g.phases);assert.equal(g.parityChecks,g.phases);assert.ok(g.hashes.every(h=>/^[a-f0-9]{64}$/.test(h)));if(g.version===OLD)assert.equal(g.records.length,0);
   const pending=new Map<string,Extract<AiForestBountyReceipt,{kind:'pulse'}>[]>();
   for(const {phase,row} of g.records){assert.ok(phase>=1&&phase<=g.phases&&row.round>0);const key=phase+'/'+row.seat;
    if(row.kind==='purchase'){assert.equal(row.currency,'gold');assert.ok(row.cost>=0);continue;}
    if(row.kind==='pulse'){const a=pending.get(key)??[];a.push(row);pending.set(key,a);assert.ok(row.expectedAttack>=0&&row.expectedHealth>=0);for(const t of row.targets){if(t.attackDelta===row.expectedAttack&&t.healthDelta===row.expectedHealth)exact++;else other++;}continue;}
    const pulses=pending.get(key)??[];assert.ok(pulses.length===1||pulses.length===2);assert.equal(pulses.length,pulses[0].branch==='single'?2:1);assert.deepEqual(pulses.map(x=>x.pulse),pulses.length===2?[1,2]:[1]);assert.equal(new Set(pulses.map(x=>x.spellId)).size,1);
    if(pulses.length===2){assert.equal(pulses[0].targets.length,1);assert.deepEqual(pulses[0].targets.map(x=>x.id),pulses[1].targets.map(x=>x.id));}else assert.ok(pulses[0].targets.every(t=>t.zone==='board'));
    assert.equal(pulses[0].origin,row.castByPlayer?'hand':'automatic');pending.delete(key);
   }assert.equal(pending.size,0);
 }
 const counts=(a:Game[])=>({games:a.length,phases:a.reduce((n,g)=>n+g.phases,0),saveChecks:a.reduce((n,g)=>n+g.saveChecks,0),parityChecks:a.reduce((n,g)=>n+g.parityChecks,0)});
 return {new:counts(fresh),old:counts(old),purchases:p.length,paidGold:p.reduce((n,x)=>n+x.cost,0),purchaseFormalSeats:[...new Set(p.filter(x=>x.seat!=='player-0').map(x=>x.seat))].sort(),completionFormalSeats:[...new Set(c.filter(x=>x.seat!=='player-0').map(x=>x.seat))].sort(),completedCasts:c.length,actualHandCards:c.filter(x=>x.fromHand).length,automaticCasts:c.filter(x=>!x.castByPlayer).length,singleCasts:b.filter(x=>x.branch==='single'&&x.pulse===1).length,allCasts:b.filter(x=>x.branch==='all').length,pulses:b.length,targetApplications:b.reduce((n,x)=>n+x.targets.length,0),shopApplications:b.reduce((n,x)=>n+x.targets.filter(t=>t.zone==='shop').length,0),goldenApplications:b.reduce((n,x)=>n+x.targets.filter(t=>t.golden).length,0),exactApplications:exact,otherApplications:other,independentGamesWithActualCast:fresh.filter(g=>g.records.some(x=>x.row.kind==='completed')).length,round9Plus:c.filter(x=>x.round>=9).length,formalPromotion:false};
}
if(process.argv.includes('--select')){writeFileSync(arg('--manifest'),JSON.stringify(protocol,null,2)+'\n',{flag:'wx'});process.exit(0);}
assert.deepEqual(JSON.parse(readFileSync(arg('--manifest'),'utf8')),protocol);
if(process.argv.includes('--verify')){
 const gz=readFileSync(arg('--archive')),raw=gunzipSync(gz),report=JSON.parse(readFileSync(arg('--report'),'utf8')),games=raw.toString().trim().split('\n').map(x=>JSON.parse(x) as Game);assert.equal(report.sha256,sha(raw));assert.equal(report.gzipSha256,sha(gz));assert.deepEqual(report.summary,summarize(games));console.log('v189 immutable native archive verified without rerun');process.exit(0);
}
const ref=await import(pathToFileURL(resolve(base,'lib/game/engine.ts')).href);const journal=arg('--journal');writeFileSync(journal,'',{flag:'wx'});
for(const {seed,version} of schedule){
 let s=createAiLateGameBenchmarkGame('frostlamp',seed,version as typeof NEW | typeof OLD),phases=0,saveChecks=0,parityChecks=0;const hashes:string[]=[],records:Game['records']=[];
 while(s.phase!=='gameOver'&&phases<protocol.maxPhases){
  const before=hash(s);const next=advanceHeadlessGameWithForestBountyDiagnostics(s,row=>records.push({phase:phases+1,row}));
  assert.equal(hash(next),hash(version===OLD?ref.advanceHeadlessGame(s):advanceHeadlessGame(s)),`native parity ${seed}/${phases}`);parityChecks++;assert.equal(hash(s),before);
  const restored=normalizePersistedGameState(structuredClone(next));assert.ok(restored,`save ${seed}/${phases}`);saveChecks++;
  if(version===OLD){assert.equal(Object.hasOwn(next.spellPool,S15_FOREST_BOUNTY_ID),false);assert.ok(!next.players.some(p=>[...p.hand,...p.additionalSpellShop,p.spellShop].some(c=>c?.definitionId===S15_FOREST_BOUNTY_ID)));}
  s=next;phases++;hashes.push(hash(s));
 }assert.equal(s.phase,'gameOver');const g:Game={seed,version,phases,hashes,saveChecks,parityChecks,records};appendFileSync(journal,JSON.stringify(g)+'\n');
 console.error(seed,version===NEW?'new':'old',phases,records.filter(x=>x.row.kind==='purchase').length,records.filter(x=>x.row.kind==='completed').length);
}
const raw=readFileSync(journal),games=raw.toString().trim().split('\n').map(x=>JSON.parse(x) as Game);console.log(JSON.stringify(summarize(games),null,2));
