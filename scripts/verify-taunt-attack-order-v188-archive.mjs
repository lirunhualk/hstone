/** Independent archive arithmetic; deliberately no simulation or seed replay. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
const path=new URL('../docs/ai-late-game-research/2026-12-30-v188-taunt-attack-order-v1',import.meta.url).href;
const read=s=>readFileSync(new URL(path+s)),sha=x=>createHash('sha256').update(x).digest('hex');
const protocol=JSON.parse(read('-protocol.json')),report=JSON.parse(read('-report.json')),gz=read('-raw.jsonl.gz'),raw=gunzipSync(gz),games=raw.toString().trim().split('\n').map(JSON.parse);
assert.equal(games.length,24);assert.deepEqual(games.map(g=>g.seed),protocol.schedule);assert.equal(sha(raw),report.sha256);assert.equal(sha(gz),report.gzipSha256);
const rows=games.flatMap(g=>{assert.equal(g.hashes.length,g.steps);assert.ok(g.hashes.every(h=>/^[a-f0-9]{64}$/.test(h)));return g.rows.map(r=>({...r,seed:g.seed}))});
for(const r of rows){
 const taunts=r.board.filter(c=>c.taunt),source=taunts.length===1?taunts[0]:undefined,index=source?r.board.indexOf(source):-1;
 assert.equal(index,r.index);assert.equal(r.sourceId,source?.id??null);
 const broad=!!source&&index>1&&source.shield&&source.attack>=2*r.board[index-1].attack;
 const passed=broad?r.board.slice(1,index):[];assert.deepEqual(r.passed,passed.map(c=>c.id));assert.equal(r.broad,broad);
 const strict=broad&&r.round>=9&&r.tier>=4&&r.board.length>=5&&!r.priorCleave&&!r.positional&&source.ordinary&&passed.length>0&&passed.every(c=>!c.taunt&&!c.shield&&c.ordinary&&source.attack>=2*c.attack);
 assert.equal(r.strict,strict);assert.equal(r.strictLost,strict&&r.sourceAttackCount===0&&r.deathIndex!==null&&r.beforeDeath.length>0);
 assert.equal(r.sourceAttackCount===0,r.firstSourceAttack===null);assert.ok(r.beforeDeath.every(a=>r.passed.includes(a.id)&&a.index<r.deathIndex));
}
const profiles={};for(const r of rows.filter(r=>r.broad))profiles[r.profile]=(profiles[r.profile]??0)+1;
const actual={games:games.length,phases:games.reduce((n,g)=>n+g.steps,0),nativeRows:rows.length,broad:rows.filter(r=>r.broad).length,strict:rows.filter(r=>r.strict).length,strictLost:rows.filter(r=>r.strictLost).length,broadLostBeforeAttack:rows.filter(r=>r.broad&&r.sourceAttackCount===0&&r.deathIndex!==null&&r.beforeDeath.length>0).length,broadPositional:rows.filter(r=>r.broad&&r.positional).length,broadPriorCleave:rows.filter(r=>r.broad&&r.priorCleave).length,broadProfiles:profiles,gate:new Set(rows.filter(r=>r.strictLost).map(r=>r.seed)).size>=protocol.gate.minGames&&new Set(rows.filter(r=>r.strictLost).map(r=>r.profile)).size===7,formalPromotion:false,sha256:sha(raw),gzipSha256:sha(gz)};
assert.deepEqual(actual,report);console.log('v188 taunt order archive verified; no seed replay');
