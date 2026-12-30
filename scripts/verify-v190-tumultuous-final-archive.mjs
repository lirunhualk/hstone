/** Independent offline accounting of the original complete v190 reviewed raw
 * journal. Frozen simulation source stays byte-identical. The single native
 * health-price receipt invalidates a gold-only spreadsheet assumption, not
 * the native state transition or safety rules. Never replays a seed. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
const prefix=new URL('../docs/card-pool-research/2026-12-30-v190-tumultuous-growth',import.meta.url).href;
const read=s=>readFileSync(new URL(prefix+s)),sha=x=>createHash('sha256').update(x).digest('hex');
const protocol=JSON.parse(read('-protocol.json')),gz=read('-raw.jsonl.gz'),raw=gunzipSync(gz),games=raw.toString().trim().split('\n').map(JSON.parse);
for(const [path,hash] of Object.entries(protocol.sources))assert.equal(sha(readFileSync(new URL(path,import.meta.url))),hash,path);
assert.equal(protocol.spec.blockStart,103640001);assert.equal(protocol.spec.blockSize,2000);
assert.equal(games.length,24);assert.deepEqual(games.map(g=>({seed:g.seed,version:g.version})),protocol.schedule);
const NEW=protocol.newPool.rosterVersion,OLD=protocol.oldPool.rosterVersion,ID='tavern-spell-tumultuous-growth-v190';
const fresh=games.filter(g=>g.version===NEW),old=games.filter(g=>g.version===OLD),rows=fresh.flatMap(g=>g.records.map(x=>x.row));
assert.equal(fresh.length,20);assert.equal(old.length,4);
let preferred=0,fallback=0,untargeted=0,removed=0,failed=0,multiChild=0;
const healthReceipts=[];
for(const g of games){
  assert.equal(g.hashes.length,g.phases);assert.equal(g.saveChecks,g.phases);assert.equal(g.parityChecks,g.phases);assert.ok(g.hashes.every(h=>/^[a-f0-9]{64}$/.test(h)));
  if(g.version===OLD)assert.equal(g.records.length,0);
  const pending=new Map();
  for(const {phase,row} of g.records){
    assert.ok(phase>=1&&phase<=g.phases);
    if(row.kind==='selection'){if(row.randomCast)assert.ok(!row.eligibleIds.includes(ID));if(row.definitionId)assert.ok(row.eligibleIds.includes(row.definitionId));continue;}
    assert.ok(row.round>0);const key=phase+'/'+row.seat;
    if(row.kind==='purchase'){
      assert.ok(row.currency==='gold'||row.currency==='health');assert.ok(row.cost>=0);
      if(row.currency==='health')healthReceipts.push({seed:g.seed,phase,...row});
      continue;
    }
    if(row.kind==='draw'){
      assert.ok(row.definitionId!==ID);assert.equal(row.actualTargets.length,row.finishedCasts);assert.ok(row.actualTargets.every(t=>t===null||row.legalIds.includes(t)));
      if(row.legalIds.includes(row.preferredId))assert.ok(row.actualTargets.every(t=>t===null||t===row.preferredId));
      const a=pending.get(key)??[];a.push(row);pending.set(key,a);
      for(const target of row.actualTargets){if(target===null)untargeted++;else if(target===row.preferredId)preferred++;else fallback++;}
      if(row.preferredPresentBefore&&!row.preferredPresentAfter)removed++;failed+=row.failedCasts;if(row.finishedCasts>1)multiChild++;continue;
    }
    assert.equal(row.kind,'completed');
    const a=pending.get(key)??[];assert.deepEqual(a.map(x=>x.pulse),[1,2]);assert.equal(a[0].spellId,a[1].spellId);assert.equal(a[0].preferredId,a[1].preferredId);
    if(!a[0].preferredPresentAfter)assert.equal(a[1].preferredPresentBefore,false);
    pending.delete(key);
  }
  assert.equal(pending.size,0);
}
const counts=a=>({games:a.length,phases:a.reduce((n,g)=>n+g.phases,0),saveChecks:a.reduce((n,g)=>n+g.saveChecks,0),parityChecks:a.reduce((n,g)=>n+g.parityChecks,0)});
const purchases=rows.filter(r=>r.kind==='purchase'),gold=purchases.filter(r=>r.currency==='gold'),health=purchases.filter(r=>r.currency==='health'),casts=rows.filter(r=>r.kind==='completed'),draws=rows.filter(r=>r.kind==='draw'),selections=rows.filter(r=>r.kind==='selection');
assert.deepEqual(healthReceipts,[{seed:103641109,phase:17,kind:'purchase',seat:'player-6',round:9,spellId:'card-640',currency:'health',cost:2}]);
const summary={new:counts(fresh),old:counts(old),purchases:purchases.length,goldPurchases:gold.length,paidGold:gold.reduce((n,r)=>n+r.cost,0),healthPurchases:health.length,paidHealth:health.reduce((n,r)=>n+r.cost,0),healthReceipts,purchaseFormalSeats:[...new Set(purchases.filter(r=>r.seat!=='player-0').map(r=>r.seat))].sort(),completionFormalSeats:[...new Set(casts.filter(r=>r.seat!=='player-0').map(r=>r.seat))].sort(),completedCasts:casts.length,actualHandCards:casts.filter(r=>r.fromHand).length,automaticCasts:casts.filter(r=>!r.castByPlayer).length,round9Plus:casts.filter(r=>r.round>=9).length,draws:draws.length,uniqueChildSpells:new Set(draws.map(r=>r.definitionId)).size,childCasts:draws.reduce((n,r)=>n+r.finishedCasts,0),preferred,fallback,untargeted,removed,failed,multiChild,randomCastSelections:selections.filter(r=>r.randomCast).length,randomGenerationSelections:selections.filter(r=>!r.randomCast).length,randomGeneratedParent:selections.filter(r=>!r.randomCast&&r.definitionId===ID).length,independentGamesWithActualCast:fresh.filter(g=>g.records.some(x=>x.row.kind==='completed')).length,formalPromotion:false};
const report={sha256:sha(raw),gzipSha256:sha(gz),summary};
if(process.argv.includes('--write-report'))writeFileSync(new URL(prefix+'-report.json'),JSON.stringify(report,null,2)+'\n',{flag:'wx'});
else assert.deepEqual(JSON.parse(read('-report.json')),report);
console.log(JSON.stringify(report,null,2));console.log('Reviewed v190 final archive verified without seed replay');
