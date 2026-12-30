/** Predeclared natural rule smoke; observer/native parent parity, no policy comparison. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,appendFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {advanceHeadlessGame,advanceHeadlessGameWithTumultuousDiagnostics,type AiTumultuousReceipt} from '../lib/game/engine.ts';
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from './benchmark-ai-late-game.ts';
import {normalizePersistedGameState} from '../lib/game/save.ts';
import {S15_V189_ROSTER_VERSION as OLD} from '../lib/game/s15-rotation-v189.ts';
import {S15_V190_ROSTER_VERSION as NEW,S15_TUMULTUOUS_GROWTH_ID as ID} from '../lib/game/s15-rotation-v190.ts';
const spec={blockStart:103640001,blockSize:2000,salt:'r221-v190-tumultuous-growth-reviewed-v2',candidateCount:2000,selectCount:24};
const sha=(x:string|Buffer)=>createHash('sha256').update(x).digest('hex'),hash=(x:unknown)=>sha(JSON.stringify(x));
function arg(k:string){const i=process.argv.indexOf(k);assert.ok(i>=0&&process.argv[i+1],k);return process.argv[i+1]}
const base=resolve(arg('--baseline-dir')),selector=await import(pathToFileURL(resolve(base,'scripts/select-balanced-tribe-seeds.ts')).href),ledger=await import(pathToFileURL(resolve(base,'scripts/ai-seed-ledger.ts')).href);
ledger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});
const schedule=(selector.hashedCandidateSeeds(spec) as number[]).slice(0,spec.selectCount).map((seed,i)=>({seed,version:i<20?NEW:OLD}));
const sourcePaths=['./smoke-s15-v190-tumultuous-growth.ts','../lib/game/engine.ts','../lib/game/s15-rotation-v190.ts','../lib/game/s15-rotation-v189.ts','../lib/game/tavern-spells.ts','../lib/game/save.ts'];
const sources=()=>Object.fromEntries(sourcePaths.map(p=>[p,sha(readFileSync(new URL(p,import.meta.url)))]));
const protocol={spec,schedule,playedGames:0,maxPhases:80,oldPool:aiLateGamePoolIdentity('frostlamp',OLD),newPool:aiLateGamePoolIdentity('frostlamp',NEW),sources:sources()};
type Game={seed:number;version:string;phases:number;hashes:string[];saveChecks:number;parityChecks:number;records:Array<{phase:number;row:AiTumultuousReceipt}>};
function summarize(games:Game[]){
 const fresh=games.filter(g=>g.version===NEW),old=games.filter(g=>g.version===OLD),rows=fresh.flatMap(g=>g.records.map(x=>x.row));
 assert.equal(games.length,24);assert.equal(fresh.length,20);assert.equal(old.length,4);assert.deepEqual(games.map(g=>({seed:g.seed,version:g.version})),schedule);
 let preferred=0,fallback=0,untargeted=0,removed=0,failed=0,multiChild=0;
 for(const g of games){
   assert.equal(g.hashes.length,g.phases);assert.equal(g.saveChecks,g.phases);assert.equal(g.parityChecks,g.phases);assert.ok(g.hashes.every(h=>/^[a-f0-9]{64}$/.test(h)));
   if(g.version===OLD)assert.equal(g.records.length,0);
   const pending=new Map<string,Extract<AiTumultuousReceipt,{kind:'draw'}>[]>();
   for(const {phase,row} of g.records){
    assert.ok(phase>=1&&phase<=g.phases);
    if(row.kind==='selection'){if(row.randomCast)assert.ok(!row.eligibleIds.includes(ID));if(row.definitionId)assert.ok(row.eligibleIds.includes(row.definitionId));continue;}
    assert.ok(row.round>0);const key=phase+'/'+row.seat;
    if(row.kind==='purchase'){assert.equal(row.currency,'gold');assert.ok(row.cost>=0);continue;}
    if(row.kind==='draw'){
      assert.ok(row.definitionId!==ID);assert.equal(row.actualTargets.length,row.finishedCasts);assert.ok(row.actualTargets.every(t=>t===null||row.legalIds.includes(t)));
      if(row.legalIds.includes(row.preferredId))assert.ok(row.actualTargets.every(t=>t===null||t===row.preferredId));
      const a=pending.get(key)??[];a.push(row);pending.set(key,a);
      for(const target of row.actualTargets){if(target===null)untargeted++;else if(target===row.preferredId)preferred++;else fallback++;}
      if(row.preferredPresentBefore&&!row.preferredPresentAfter)removed++;failed+=row.failedCasts;if(row.finishedCasts>1)multiChild++;continue;
    }
    const a=pending.get(key)??[];assert.deepEqual(a.map(x=>x.pulse),[1,2]);assert.equal(a[0].spellId,a[1].spellId);assert.equal(a[0].preferredId,a[1].preferredId);
    if(!a[0].preferredPresentAfter)assert.equal(a[1].preferredPresentBefore,false);
    pending.delete(key);
   }
   assert.equal(pending.size,0);
 }
 const counts=(a:Game[])=>({games:a.length,phases:a.reduce((n,g)=>n+g.phases,0),saveChecks:a.reduce((n,g)=>n+g.saveChecks,0),parityChecks:a.reduce((n,g)=>n+g.parityChecks,0)});
 const purchases=rows.filter(r=>r.kind==='purchase'),casts=rows.filter(r=>r.kind==='completed'),draws=rows.filter(r=>r.kind==='draw'),selections=rows.filter(r=>r.kind==='selection');
 return {new:counts(fresh),old:counts(old),purchases:purchases.length,paidGold:purchases.reduce((n,r)=>n+r.cost,0),purchaseFormalSeats:[...new Set(purchases.filter(r=>r.seat!=='player-0').map(r=>r.seat))].sort(),completionFormalSeats:[...new Set(casts.filter(r=>r.seat!=='player-0').map(r=>r.seat))].sort(),completedCasts:casts.length,actualHandCards:casts.filter(r=>r.fromHand).length,automaticCasts:casts.filter(r=>!r.castByPlayer).length,round9Plus:casts.filter(r=>r.round>=9).length,draws:draws.length,uniqueChildSpells:new Set(draws.map(r=>r.definitionId)).size,childCasts:draws.reduce((n,r)=>n+r.finishedCasts,0),preferred,fallback,untargeted,removed,failed,multiChild,randomCastSelections:selections.filter(r=>r.randomCast).length,randomGenerationSelections:selections.filter(r=>!r.randomCast).length,randomGeneratedParent:selections.filter(r=>!r.randomCast&&r.definitionId===ID).length,independentGamesWithActualCast:fresh.filter(g=>g.records.some(x=>x.row.kind==='completed')).length,formalPromotion:false};
}
if(process.argv.includes('--select')){writeFileSync(arg('--manifest'),JSON.stringify(protocol,null,2)+'\n',{flag:'wx'});process.exit(0);}
assert.deepEqual(JSON.parse(readFileSync(arg('--manifest'),'utf8')),protocol);
if(process.argv.includes('--verify')){
 const gz=readFileSync(arg('--archive')),raw=gunzipSync(gz),report=JSON.parse(readFileSync(arg('--report'),'utf8')),games=raw.toString().trim().split('\n').map(x=>JSON.parse(x) as Game);
 assert.equal(report.sha256,sha(raw));assert.equal(report.gzipSha256,sha(gz));assert.deepEqual(report.summary,summarize(games));console.log('v190 immutable native archive verified without replay');process.exit(0);
}
const ref=await import(pathToFileURL(resolve(base,'lib/game/engine.ts')).href);const journal=arg('--journal');writeFileSync(journal,'',{flag:'wx'});
for(const {seed,version} of schedule){
 let s=createAiLateGameBenchmarkGame('frostlamp',seed,version as typeof NEW|typeof OLD),phases=0,saveChecks=0,parityChecks=0;const hashes:string[]=[],records:Game['records']=[];
 while(s.phase!=='gameOver'&&phases<protocol.maxPhases){
  const before=hash(s),next=advanceHeadlessGameWithTumultuousDiagnostics(s,row=>records.push({phase:phases+1,row}));
  assert.equal(hash(next),hash(version===OLD?ref.advanceHeadlessGame(s):advanceHeadlessGame(s)),`native parity ${seed}/${phases}`);parityChecks++;assert.equal(hash(s),before);
  assert.ok(normalizePersistedGameState(structuredClone(next)),`save ${seed}/${phases}`);saveChecks++;
  if(version===OLD){assert.equal(Object.hasOwn(next.spellPool,ID),false);assert.ok(!next.players.some(p=>[...p.hand,...p.additionalSpellShop,p.spellShop].some(c=>c?.definitionId===ID)));}
  s=next;phases++;hashes.push(hash(s));
 }
 assert.equal(s.phase,'gameOver');const g:Game={seed,version,phases,hashes,saveChecks,parityChecks,records};appendFileSync(journal,JSON.stringify(g)+'\n');
 console.error(seed,version===NEW?'new':'old',phases,records.filter(x=>x.row.kind==='purchase').length,records.filter(x=>x.row.kind==='completed').length);
}
const raw=readFileSync(journal),games=raw.toString().trim().split('\n').map(x=>JSON.parse(x) as Game);console.log(JSON.stringify(summarize(games),null,2));
