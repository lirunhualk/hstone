/** Offline R221 archive verification, no game replay. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
const prefix=new URL('../docs/ai-late-game-research/2026-12-30-v189-recruit-only-support-order-v1',import.meta.url).href;
const read=s=>readFileSync(new URL(prefix+s)),sha=x=>createHash('sha256').update(x).digest('hex');
const protocol=JSON.parse(read('-protocol.json')),report=JSON.parse(read('-report.json')),gz=read('-raw.jsonl.gz'),raw=gunzipSync(gz),games=raw.toString().trim().split('\n').map(JSON.parse);
assert.equal(games.length,24);assert.deepEqual(games.map(g=>g.seed),protocol.schedule);
const rows=games.flatMap(g=>{assert.equal(g.hashes.length,g.steps);assert.ok(g.hashes.every(h=>/^[a-f0-9]{64}$/.test(h)));return g.rows.map(r=>({...r,seed:g.seed}))});
const profiles={},sources={};let broad=0,strict=0,strictLost=0,broadLostBeforeAttack=0,broadPositional=0,broadPriorCleave=0;const lossGames=new Set(),lossProfiles=new Set();
for(const r of rows){
 assert.ok(r.round>=9&&r.tier>=4&&r.board.length>=5);
 const b=[],s=[];
 for(let i=2;i<r.board.length;i++){
  const right=r.board[i],left=r.board[i-1];
  if(!right.printedRecruitSource||left.taunt||right.taunt||left.attack<=0||right.attack<2*left.attack)continue;
  b.push(i);
  if(!r.priorCleave&&!r.positional&&!r.board[i-2]?.taunt&&!r.board[i+1]?.taunt&&right.source&&left.ordinary&&(!left.shield||right.shield)&&(right.shield||right.health>=left.health))s.push(i);
 }
 assert.deepEqual(b,r.broad);assert.deepEqual(s,r.strict);assert.deepEqual(r.windows.map(w=>w.i),b);
 for(const w of r.windows){
  assert.equal(w.sourceId,r.board[w.i].id);assert.equal(w.delayedId,r.board[w.i-1].id);
  assert.equal(w.strict,s.includes(w.i));assert.equal(w.sourceAttackCount===0,w.firstSourceAttack===null);
  assert.ok(w.beforeDeath.every(i=>w.deathIndex!==null&&i<w.deathIndex));
  assert.equal(w.lost,w.sourceAttackCount===0&&w.deathIndex!==null&&w.beforeDeath.length>0);
  broad++;strict+=Number(w.strict);strictLost+=Number(w.strict&&w.lost);broadLostBeforeAttack+=Number(w.lost);broadPositional+=Number(r.positional);broadPriorCleave+=Number(r.priorCleave);
  profiles[r.profile]=(profiles[r.profile]??0)+1;const id=r.board[w.i].definitionId;sources[id]=(sources[id]??0)+1;
  if(w.i===s[0]&&w.lost){lossGames.add(r.seed);lossProfiles.add(r.profile);}
 }
}
assert.deepEqual({games:games.length,phases:games.reduce((n,g)=>n+g.steps,0),nativeRows:rows.length,broad,strict,strictLost,broadLostBeforeAttack,broadPositional,broadPriorCleave,broadProfiles:profiles,broadSourceDefinitions:sources,gate:lossGames.size>=protocol.gate.minGames&&lossProfiles.size===7,formalPromotion:false,sha256:sha(raw),gzipSha256:sha(gz)},report);
console.log('R221 recruit-only support archive verified; no seed replay');
