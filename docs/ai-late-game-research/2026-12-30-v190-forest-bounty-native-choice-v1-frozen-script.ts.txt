/** R222: independent predeclared natural Forest Bounty choice observation.
 * No policy arm, no hidden/next-turn data, no alternative executed live. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,appendFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {advanceHeadlessGameWithForestBountyChoiceObservation,type AiForestBountyChoiceObservation} from '../lib/game/engine.ts';
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from './benchmark-ai-late-game.ts';
import {LIVE_ROSTER_VERSION} from '../lib/game/content.ts';
import {normalizePersistedGameState} from '../lib/game/save.ts';
const spec={blockStart:103650001,blockSize:2000,salt:'r222-v190-forest-bounty-native-choice-v1',candidateCount:2000,selectCount:24};
const sha=(x:string|Buffer)=>createHash('sha256').update(x).digest('hex'),hash=(x:unknown)=>sha(JSON.stringify(x));
const arg=(key:string)=>{const at=process.argv.indexOf(key);assert.ok(at>=0&&process.argv[at+1]);return process.argv[at+1]};
const base=resolve(arg('--baseline-dir')),selector=await import(pathToFileURL(resolve(base,'scripts/select-balanced-tribe-seeds.ts')).href),ledger=await import(pathToFileURL(resolve(base,'scripts/ai-seed-ledger.ts')).href);
ledger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});
const schedule=(selector.hashedCandidateSeeds(spec) as number[]).slice(0,spec.selectCount);
const sources=Object.fromEntries(['./diagnose-ai-forest-bounty-choice-v1.ts','../lib/game/engine.ts'].map(p=>[p,sha(readFileSync(new URL(p,import.meta.url)))]));
const protocol={spec,schedule,version:LIVE_ROSTER_VERSION,pool:aiLateGamePoolIdentity('frostlamp',LIVE_ROSTER_VERSION),sources,maxPhases:80,
 gate:{minGames:12,all7Profiles:true,minAttackGain:4,minHealthGain:4,roundMin:9,tierMin:4,strict:'same physical board/hand/shop except held card consumed; no new pending interaction, no hidden state change or RNG advancement; own/card metadata equal vs actual baseline; every recorded monotonic resource >= baseline; other hand/shop bodies not shrunk; alternate group or friendly-board target only; actual board total +4 attack AND +4 health vs actual baseline'}};
type Row=AiForestBountyChoiceObservation;
type Candidate=Row['alternatives'][number];
type Snap=Row['before'];
type Game={seed:number;phases:number;hashes:string[];saveChecks:number;parityChecks:number;rows:{phase:number;row:Row}[]};
const ids=(v:{id:string}[])=>v.map(c=>c.id),equal=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const sum=(v:{attack:number;health:number}[])=>v.reduce((n,c)=>({attack:n.attack+c.attack,health:n.health+c.health}),{attack:0,health:0});
const samePhysical=(before:Snap,after:Snap,held:string)=>equal(ids(before.board),ids(after.board))&&equal(ids(before.shop),ids(after.shop))&&equal(before.handIds.filter(id=>id!==held),after.handIds);
function evaluate(row:Row,alt:Candidate){
 const {before,baseline,spellId}=row,s=alt.settled,baseStats=sum(baseline.board),stats=sum(s.board),attackGain=stats.attack-baseStats.attack,healthGain=stats.health-baseStats.health;
 const legalOwned=alt.target===null||row.visibleTargets.some(c=>c.id===alt.target&&c.zone==='board');
 const noRng=before.rng===baseline.rng&&before.rng===s.rng;
 const noInteraction=!before.pending&&!baseline.pending&&!s.pending;
 const sameEntities=samePhysical(before,baseline,spellId)&&samePhysical(before,s,spellId);
 const noHiddenChanges=baseline.globalUnchanged&&s.globalUnchanged;
 const metaSame=baseline.ownMeta===s.ownMeta&&equal(baseline.cardMeta,s.cardMeta);
 const safeResources=Object.keys(baseline.resources).every(k=>Object.hasOwn(s.resources,k)&&s.resources[k]>=baseline.resources[k]);
 const otherStatsSafe=[...baseline.hand,...baseline.shop].every(c=>{const other=[...s.hand,...s.shop].find(x=>x.id===c.id);return !!other&&other.attack>=c.attack&&other.health>=c.health;});
 const strict=alt.accepted&&legalOwned&&noRng&&noInteraction&&sameEntities&&noHiddenChanges&&metaSame&&safeResources&&otherStatsSafe&&attackGain>=protocol.gate.minAttackGain&&healthGain>=protocol.gate.minHealthGain;
 return {target:alt.target,attackGain,healthGain,legalOwned,noRng,noInteraction,sameEntities,noHiddenChanges,metaSame,safeResources,otherStatsSafe,strict};
}
function summarize(games:Game[]){
 assert.equal(games.length,24);assert.deepEqual(games.map(g=>g.seed),schedule);
 const strictGames=new Set<number>(),strictProfiles=new Set<string>(),profiles:Record<string,number>={};let windows=0,group=0,single=0,alternatives=0,accepted=0,norng=0,positiveOwned=0,strict=0;
 const bestExamples:{seed:number;phase:number;seat:string;profile:string;round:number;baselineTarget:string|null;target:string|null;attackGain:number;healthGain:number}[]=[];
 for(const g of games){
  assert.equal(g.hashes.length,g.phases);assert.equal(g.saveChecks,g.phases);assert.equal(g.parityChecks,g.phases);assert.ok(g.hashes.every(h=>/^[a-f0-9]{64}$/.test(h)));
  for(const {phase,row} of g.rows){
   assert.ok(phase>=1&&phase<=g.phases&&row.seat!=='player-0'&&row.round>=9&&row.tier>=4);assert.ok(row.before.handIds.includes(row.spellId));assert.ok(!row.baseline.handIds.includes(row.spellId));
   const expected=[null,...row.visibleTargets.map(c=>c.id)].filter(id=>id!==row.baselineTarget);
   assert.deepEqual(row.alternatives.map(a=>a.target),expected);assert.equal(new Set(expected).size,expected.length);
   assert.ok(row.baselineTarget===null||row.visibleTargets.some(c=>c.id===row.baselineTarget));
   windows++;if(row.baselineTarget===null)group++;else single++;profiles[row.profile]=(profiles[row.profile]??0)+1;
   const eligible=row.alternatives.map(a=>{alternatives++;if(a.accepted)accepted++;const evald=evaluate(row,a);if(evald.noRng)norng++;if(evald.legalOwned&&evald.attackGain>=4&&evald.healthGain>=4)positiveOwned++;return evald;}).filter(x=>x.strict);
   if(eligible.length){strict++;strictGames.add(g.seed);strictProfiles.add(row.profile);const best=eligible.sort((a,b)=>(b.attackGain+b.healthGain)-(a.attackGain+a.healthGain))[0];bestExamples.push({seed:g.seed,phase,seat:row.seat,profile:row.profile,round:row.round,baselineTarget:row.baselineTarget,target:best.target,attackGain:best.attackGain,healthGain:best.healthGain});}
  }
 }
 return {games:games.length,phases:games.reduce((n,g)=>n+g.phases,0),windows,group,single,profiles,alternatives,accepted,norng,positiveOwned,strict,strictGames:[...strictGames],strictProfiles:[...strictProfiles].sort(),bestExamples,gate:strictGames.size>=protocol.gate.minGames&&strictProfiles.size===7,formalPromotion:false};
}
if(process.argv.includes('--select')){writeFileSync(arg('--manifest'),JSON.stringify(protocol,null,2)+'\n',{flag:'wx'});process.exit(0);}
assert.deepEqual(JSON.parse(readFileSync(arg('--manifest'),'utf8')),protocol);
if(process.argv.includes('--verify')){
 const gz=readFileSync(arg('--archive')),raw=gunzipSync(gz),report=JSON.parse(readFileSync(arg('--report'),'utf8')),games=raw.toString().trim().split('\n').map(x=>JSON.parse(x) as Game);
 assert.equal(report.sha256,sha(raw));assert.equal(report.gzipSha256,sha(gz));assert.deepEqual(report.summary,summarize(games));console.log('R222 immutable Forest Bounty observation verified without replay');process.exit(0);
}
const ref=await import(pathToFileURL(resolve(base,'lib/game/engine.ts')).href),journal=arg('--journal');writeFileSync(journal,'',{flag:'wx'});
for(const seed of schedule){
 let s=createAiLateGameBenchmarkGame('frostlamp',seed,LIVE_ROSTER_VERSION),phases=0,saveChecks=0,parityChecks=0;const hashes:string[]=[],rows:Game['rows']=[];
 while(s.phase!=='gameOver'&&phases<protocol.maxPhases){
  const before=hash(s),next=advanceHeadlessGameWithForestBountyChoiceObservation(s,row=>rows.push({phase:phases+1,row}));
  assert.equal(hash(next),hash(ref.advanceHeadlessGame(s)),`native parity ${seed}/${phases}`);parityChecks++;assert.equal(hash(s),before);
  assert.ok(normalizePersistedGameState(structuredClone(next)),`save ${seed}/${phases}`);saveChecks++;
  s=next;phases++;hashes.push(hash(s));
 }
 assert.equal(s.phase,'gameOver');const g:Game={seed,phases,hashes,saveChecks,parityChecks,rows};appendFileSync(journal,JSON.stringify(g)+'\n');
 console.error(seed,phases,rows.length,rows.filter(x=>x.row.alternatives.some(a=>evaluate(x.row,a).strict)).length);
}
const raw=readFileSync(journal),games=raw.toString().trim().split('\n').map(x=>JSON.parse(x) as Game);console.log(JSON.stringify(summarize(games),null,2));
