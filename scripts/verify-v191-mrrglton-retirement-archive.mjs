/** Offline independent classification of native receipt journal.
 * Runtime Murloc typing is not restricted to the printed tribes array. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {getMinionDefinition} from '../lib/game/content.ts';
import {isV191RetiredMinion,isV191GeneratedParent} from '../lib/game/s15-rotation-v191.ts';
const prefix=new URL('../docs/card-pool-research/2026-12-30-v191-mrrglton-retirement',import.meta.url).href;
const read=s=>readFileSync(new URL(prefix+s)),sha=x=>createHash('sha256').update(x).digest('hex');
const protocol=JSON.parse(read('-protocol.json')),gz=read('-raw.jsonl.gz'),raw=gunzipSync(gz),games=raw.toString().trim().split('\n').map(JSON.parse);
for(const [file,expected] of Object.entries(protocol.sources))assert.equal(sha(readFileSync(new URL(file,import.meta.url))),expected,file);
assert.equal(protocol.spec.blockStart,103660001);assert.equal(protocol.spec.blockSize,2000);
assert.equal(games.length,24);assert.deepEqual(games.map(({seed,version,stratum,murloc})=>({seed,version,stratum,murloc})),protocol.schedule);
const fresh=games.filter(g=>g.version===protocol.newPool.rosterVersion),legacy=games.filter(g=>g.version===protocol.oldPool.rosterVersion);
assert.equal(fresh.length,20);assert.equal(legacy.length,4);
const purchaseSeats={},stickerSeats={};let purchases=0,explicitShopCopies=0,parentPurchases=0,stickerAttempts=0,stickerGrants=0,stickerBlocked=0,generatedGolden=0,printedMurloc=0,printedAll=0,runtimeTypedOnly=0;
const classificationExceptions=[];
for(const g of games){
 assert.equal(g.hashes.length,g.phases);assert.equal(g.saveChecks,g.phases);assert.equal(g.parityChecks,g.phases);assert.ok(g.hashes.every(h=>/^[a-f0-9]{64}$/.test(h)));
 if(g.version===protocol.oldPool.rosterVersion)continue;
 const copyIds=new Set();
 for(const {phase,row} of g.records){
  assert.ok(phase>=1&&phase<=g.phases&&row.round>0);
  if(row.kind==='sticker'){
   assert.ok(isV191GeneratedParent(row.definitionId));stickerAttempts++;if(row.accepted){stickerGrants++;stickerSeats[row.seat]=(stickerSeats[row.seat]??0)+1;}else stickerBlocked++;
   assert.ok(row.handAfter<=10&&row.parentsAfter.every(c=>isV191GeneratedParent(c.definitionId)&&c.poolCopies===0));continue;
  }
  if(row.kind==='explicitShopCopy'){
   assert.ok(isV191GeneratedParent(row.definitionId));assert.equal(row.poolCopies,0);assert.equal(row.poolCopiesOnPurchase,0);copyIds.add(row.id);explicitShopCopies++;continue;
  }
  assert.equal(row.kind,'purchase');
  const d=getMinionDefinition(row.definitionId),types=d.tribes??(d.tribe==='neutral'?[]:[d.tribe]);
  if(types.includes('murloc'))printedMurloc++;
  else if(types.includes('all'))printedAll++;
  else {assert.equal(row.definitionId,'BG_LOE_077');runtimeTypedOnly++;}
  if(!d.tribes?.includes('murloc')&&!d.tribes?.includes('all'))classificationExceptions.push({seed:g.seed,phase,seat:row.seat,definitionId:row.definitionId,printedTribe:d.tribe,printedTribes:d.tribes??null,kind:types.includes('murloc')?'printed-single-tribe':'runtime-typed-printed-other'});
  purchases++;purchaseSeats[row.seat]=(purchaseSeats[row.seat]??0)+1;
  if(isV191RetiredMinion(row.definitionId)){assert.ok(isV191GeneratedParent(row.definitionId));assert.equal(row.poolCopies,0);assert.ok(copyIds.has(row.id),'no actual explicit source for purchase');parentPurchases++;}
 }
 for(const {phase,card} of g.parents){assert.ok(phase>=1&&phase<=g.phases);assert.ok(isV191GeneratedParent(card.definitionId));assert.equal(card.poolCopies,0);assert.equal(card.poolCopiesOnPurchase,0);if(card.zone==='shop')assert.ok(copyIds.has(card.id),'no explicit source for visible retired parent');if(card.golden)generatedGolden++;}
}
assert.deepEqual(classificationExceptions,[
 {seed:103661408,phase:29,seat:'player-3',definitionId:'BG_LOE_077',printedTribe:'neutral',printedTribes:[],kind:'runtime-typed-printed-other'},
 {seed:103660815,phase:15,seat:'player-5',definitionId:'s15-BG37_863',printedTribe:'murloc',printedTribes:null,kind:'printed-single-tribe'},
 {seed:103660410,phase:13,seat:'player-5',definitionId:'s15-BG37_863',printedTribe:'murloc',printedTribes:null,kind:'printed-single-tribe'},
 {seed:103660235,phase:15,seat:'player-1',definitionId:'s15-BG37_863',printedTribe:'murloc',printedTribes:null,kind:'printed-single-tribe'}
]);
assert.equal(purchases,printedMurloc+printedAll+runtimeTypedOnly);
const counts=a=>({games:a.length,murlocGames:a.filter(r=>r.murloc).length,phases:a.reduce((n,g)=>n+g.phases,0),saveChecks:a.reduce((n,g)=>n+g.saveChecks,0),parityChecks:a.reduce((n,g)=>n+g.parityChecks,0)});
const summary={new:counts(fresh),old:counts(legacy),murlocCompatiblePurchases:purchases,printedMurlocPurchases:printedMurloc,printedAllPurchases:printedAll,runtimeMurlocPrintedOtherPurchases:runtimeTypedOnly,classificationExceptions,purchaseSeats,stickerAttempts,stickerGrants,stickerBlocked,stickerSeats,explicitShopCopies,parentPurchases,generatedParentObservations:fresh.reduce((n,g)=>n+g.parents.length,0),generatedGoldenObservations:generatedGolden,stickerSeatPhases:fresh.reduce((n,g)=>n+g.stickerSeatPhases,0),murlocBoardPhases:fresh.reduce((n,g)=>n+g.murlocBoardPhases,0),historicalRetiredSeen:legacy.reduce((n,g)=>n+g.historicalRetiredSeen,0),formalPromotion:false};
const report={sha256:sha(raw),gzipSha256:sha(gz),summary};
if(process.argv.includes('--write-report'))writeFileSync(new URL(prefix+'-report.json'),JSON.stringify(report,null,2)+'\n',{flag:'wx'});
else assert.deepEqual(JSON.parse(read('-report.json')),report);
console.log(JSON.stringify(report,null,2));console.log('v191 immutable native retirement archive verified without seed replay');
