/** Native ordinary family retirement with legitimate generated copies; no policy comparison. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,appendFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {advanceHeadlessGame,advanceHeadlessGameWithMrrgltonRetirementDiagnostics,type AiMrrgltonRetirementReceipt,type GameState} from '../lib/game/engine.ts';
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from './benchmark-ai-late-game.ts';
import {normalizePersistedGameState} from '../lib/game/save.ts';
import {getMinionDefinition} from '../lib/game/content.ts';
import {S15_V190_ROSTER_VERSION as OLD} from '../lib/game/s15-rotation-v190.ts';
import {S15_V191_ROSTER_VERSION as NEW,S15_V191_RETIRED_MINION_IDS,isV191RetiredMinion,isV191GeneratedParent} from '../lib/game/s15-rotation-v191.ts';
const spec={blockStart:103660001,blockSize:2000,salt:'r222-v191-mrrglton-ordinary-retirement-v1',candidateCount:2000},unconditionalCount=12,targetedCount=8,oldCount=4;
const sha=(x:string|Buffer)=>createHash('sha256').update(x).digest('hex'),hash=(x:unknown)=>sha(JSON.stringify(x));
function arg(k:string){const i=process.argv.indexOf(k);assert.ok(i>=0&&process.argv[i+1],k);return process.argv[i+1]}
const base=resolve(arg('--baseline-dir')),selector=await import(pathToFileURL(resolve(base,'scripts/select-balanced-tribe-seeds.ts')).href),ledger=await import(pathToFileURL(resolve(base,'scripts/ai-seed-ledger.ts')).href);
ledger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});
type Choice={seed:number;version:typeof NEW|typeof OLD;stratum:'unconditional'|'murloc';murloc:boolean};
const schedule:Choice[]=[];let targeted=0,old=0;
for(const [i,seed] of (selector.hashedCandidateSeeds(spec) as number[]).entries()){
 const s=createAiLateGameBenchmarkGame('frostlamp',seed,OLD),murloc=s.activeTribes.includes('murloc');
 if(i<unconditionalCount)schedule.push({seed,version:NEW,stratum:'unconditional',murloc});
 else if(murloc&&targeted<targetedCount){schedule.push({seed,version:NEW,stratum:'murloc',murloc});targeted++;}
 else if(murloc&&old<oldCount){schedule.push({seed,version:OLD,stratum:'murloc',murloc});old++;}
 if(targeted===targetedCount&&old===oldCount)break;
}
assert.equal(schedule.length,24);
const sourcePaths=['./smoke-s15-v191-mrrglton-retirement.ts','../lib/game/engine.ts','../lib/game/content.ts','../lib/game/save.ts','../lib/game/s15-rotation-v191.ts','../lib/game/s15-rotation-v190.ts'];
const sources=Object.fromEntries(sourcePaths.map(p=>[p,sha(readFileSync(new URL(p,import.meta.url)))]));
const protocol={spec,unconditionalCount,targetedCount,oldCount,schedule,playedGames:0,maxPhases:80,oldPool:aiLateGamePoolIdentity('frostlamp',OLD),newPool:aiLateGamePoolIdentity('frostlamp',NEW),sources};
type Entity={id:string;definitionId:string;golden:boolean;poolCopies:number;poolCopiesOnPurchase:number;zone:'board'|'hand'|'shop'};
type Game=Choice&{phases:number;hashes:string[];saveChecks:number;parityChecks:number;records:{phase:number;row:AiMrrgltonRetirementReceipt}[];parents:{phase:number;seat:string;card:Entity}[];stickerSeatPhases:number;historicalRetiredSeen:number;murlocBoardPhases:number};
function audit(s:GameState){
 for(const id of S15_V191_RETIRED_MINION_IDS)assert.ok(!Object.hasOwn(s.pool,id),`retired stock ${id}`);
 const queue:unknown[]=[s];while(queue.length){const x=queue.pop();if(Array.isArray(x)){queue.push(...x);continue;}if(!x||typeof x!=='object')continue;const o=x as Record<string,unknown>;
  const map=o.poolCopiesByDefinitionId;if(map&&typeof map==='object')for(const [id,n] of Object.entries(map))if(isV191RetiredMinion(id))assert.equal(n,0);
  if(isV191RetiredMinion(o.definitionId)){
   assert.ok(isV191GeneratedParent(o.definitionId),'retired Cousin reappeared');
   if(typeof o.poolCopies==='number'&&!map)assert.equal(o.poolCopies,0);
   if(typeof o.poolCopiesOnPurchase==='number')assert.equal(o.poolCopiesOnPurchase,0);
  }
  queue.push(...Object.values(o));
 }
}
function summarize(games:Game[]){
 assert.equal(games.length,24);assert.deepEqual(games.map(({seed,version,stratum,murloc})=>({seed,version,stratum,murloc})),schedule);
 const fresh=games.filter(g=>g.version===NEW),legacy=games.filter(g=>g.version===OLD);assert.equal(fresh.length,20);assert.equal(legacy.length,4);
 const purchaseSeats:Record<string,number>={},stickerSeats:Record<string,number>={};let purchases=0,explicitShopCopies=0,parentPurchases=0,stickerAttempts=0,stickerGrants=0,stickerBlocked=0,generatedGolden=0;
 for(const g of games){
   assert.equal(g.hashes.length,g.phases);assert.equal(g.saveChecks,g.phases);assert.equal(g.parityChecks,g.phases);assert.ok(g.hashes.every(h=>/^[a-f0-9]{64}$/.test(h)));
   if(g.version===OLD)continue;
   const copyIds=new Set<string>();
   for(const {phase,row} of g.records){
    assert.ok(phase>=1&&phase<=g.phases&&row.round>0);
    if(row.kind==='sticker'){
      assert.ok(isV191GeneratedParent(row.definitionId));stickerAttempts++;if(row.accepted){stickerGrants++;stickerSeats[row.seat]=(stickerSeats[row.seat]??0)+1;}else stickerBlocked++;
      assert.ok(row.handAfter<=10&&row.parentsAfter.every(c=>isV191GeneratedParent(c.definitionId)&&c.poolCopies===0));continue;
    }
    if(row.kind==='explicitShopCopy'){
      assert.ok(isV191GeneratedParent(row.definitionId));assert.equal(row.poolCopies,0);assert.equal(row.poolCopiesOnPurchase,0);copyIds.add(row.id);explicitShopCopies++;continue;
    }
    assert.ok(getMinionDefinition(row.definitionId).tribes?.includes('murloc')||getMinionDefinition(row.definitionId).tribes?.includes('all'));
    purchases++;purchaseSeats[row.seat]=(purchaseSeats[row.seat]??0)+1;
    if(isV191RetiredMinion(row.definitionId)){assert.ok(isV191GeneratedParent(row.definitionId));assert.equal(row.poolCopies,0);assert.ok(copyIds.has(row.id),'no actual explicit source for purchase');parentPurchases++;}
   }
   for(const {phase,card} of g.parents){assert.ok(phase>=1&&phase<=g.phases);assert.ok(isV191GeneratedParent(card.definitionId));assert.equal(card.poolCopies,0);assert.equal(card.poolCopiesOnPurchase,0);if(card.zone==='shop')assert.ok(copyIds.has(card.id),'no explicit source for visible retired parent');if(card.golden)generatedGolden++;}
 }
 const counts=(a:Game[])=>({games:a.length,murlocGames:a.filter(r=>r.murloc).length,phases:a.reduce((n,g)=>n+g.phases,0),saveChecks:a.reduce((n,g)=>n+g.saveChecks,0),parityChecks:a.reduce((n,g)=>n+g.parityChecks,0)});
 return {new:counts(fresh),old:counts(legacy),murlocPurchases:purchases,purchaseSeats,stickerAttempts,stickerGrants,stickerBlocked,stickerSeats,explicitShopCopies,parentPurchases,generatedParentObservations:fresh.reduce((n,g)=>n+g.parents.length,0),generatedGoldenObservations:generatedGolden,stickerSeatPhases:fresh.reduce((n,g)=>n+g.stickerSeatPhases,0),murlocBoardPhases:fresh.reduce((n,g)=>n+g.murlocBoardPhases,0),historicalRetiredSeen:legacy.reduce((n,g)=>n+g.historicalRetiredSeen,0),formalPromotion:false};
}
if(process.argv.includes('--select')){writeFileSync(arg('--manifest'),JSON.stringify(protocol,null,2)+'\n',{flag:'wx'});process.exit(0);}
assert.deepEqual(JSON.parse(readFileSync(arg('--manifest'),'utf8')),protocol);
if(process.argv.includes('--verify')){
 const gz=readFileSync(arg('--archive')),raw=gunzipSync(gz),report=JSON.parse(readFileSync(arg('--report'),'utf8')),games=raw.toString().trim().split('\n').map(x=>JSON.parse(x) as Game);
 assert.equal(report.sha256,sha(raw));assert.equal(report.gzipSha256,sha(gz));assert.deepEqual(report.summary,summarize(games));console.log('v191 immutable native retirement archive verified without replay');process.exit(0);
}
const parent=await import(pathToFileURL(resolve(base,'lib/game/engine.ts')).href),parentBench=await import(pathToFileURL(resolve(base,'scripts/benchmark-ai-late-game.ts')).href);
const journal=arg('--journal');writeFileSync(journal,'',{flag:'wx'});
for(const choice of schedule){
 let s=createAiLateGameBenchmarkGame('frostlamp',choice.seed,choice.version),old=choice.version===OLD?parentBench.createAiLateGameBenchmarkGame('frostlamp',choice.seed,OLD):null;
 assert.equal(s.activeTribes.includes('murloc'),choice.murloc);if(old)assert.equal(hash(s),hash(old));else audit(s);
 let phases=0,saveChecks=0,parityChecks=0,stickerSeatPhases=0,historicalRetiredSeen=0,murlocBoardPhases=0;const hashes:string[]=[],records:Game['records']=[],parents:Game['parents']=[];
 while(s.phase!=='gameOver'&&phases<protocol.maxPhases){
   const before=hash(s),next=advanceHeadlessGameWithMrrgltonRetirementDiagnostics(s,row=>records.push({phase:phases+1,row}));
   assert.equal(hash(next),hash(advanceHeadlessGame(s)),`native parity ${choice.seed}/${phases}`);assert.equal(hash(s),before);parityChecks++;
   if(old){old=parent.advanceHeadlessGame(old);assert.equal(hash(next),hash(old),'legacy parent');historicalRetiredSeen+=next.players.flatMap(p=>[...p.board,...p.shop,...p.hand]).filter(c=>isV191RetiredMinion(c.definitionId)).length;}
   else{
     audit(next);stickerSeatPhases+=next.players.filter(p=>p.trinketIds.includes('lesser-trinket-bg35-magicitem-309')).length;
     murlocBoardPhases+=next.players.filter(p=>p.board.some(c=>c.tribes.includes('murloc'))).length;
     for(const p of next.players)for(const zone of ['board','hand','shop'] as const)for(const c of p[zone])if(c.kind==='minion'&&isV191GeneratedParent(c.definitionId)){
       parents.push({phase:phases+1,seat:p.id,card:{id:c.instanceId,definitionId:c.definitionId,golden:c.golden,poolCopies:c.poolCopies,poolCopiesOnPurchase:c.poolCopiesOnPurchase??0,zone}});
     }
   }
   assert.ok(normalizePersistedGameState(structuredClone(next)),`save ${choice.seed}/${phases}`);saveChecks++;phases++;hashes.push(hash(next));s=next;
 }
 assert.equal(s.phase,'gameOver');const g:Game={...choice,phases,hashes,saveChecks,parityChecks,records,parents,stickerSeatPhases,historicalRetiredSeen,murlocBoardPhases};
 appendFileSync(journal,JSON.stringify(g)+'\n');console.error(choice.seed,choice.version===NEW?'new':'old',choice.murloc,phases,records.filter(r=>r.row.kind==='purchase').length,parents.length,historicalRetiredSeen);
}
const raw=readFileSync(journal),games=raw.toString().trim().split('\n').map(x=>JSON.parse(x) as Game);console.log(JSON.stringify(summarize(games),null,2));
