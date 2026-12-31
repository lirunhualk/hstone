import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {gunzipSync} from "node:zlib";
const prefix="docs/card-pool-research/2027-01-01-r265-transform-save",read=name=>readFileSync(name),json=name=>JSON.parse(read(name)),at=suffix=>prefix+suffix,sha=x=>createHash("sha256").update(x).digest("hex");
const protocol=json(at("-protocol.json")),manifest=json(at("-seeds.json")),report=json(at("-report.json")),raw=gunzipSync(read(at("-raw.jsonl.gz")));
assert.equal(sha(read(at("-seeds.json"))),protocol.manifestSha256);assert.equal(sha(raw),report.rawSha256);assert.deepEqual(protocol.seedEnvelope,[104190001,104192000]);assert.equal(execFileSync("git",["rev-parse",protocol.baseCommit+"^{tree}"]).toString().trim(),protocol.baseTree);
for(const [file,want] of Object.entries(protocol.sources)){const source=file==="scripts/ai-seed-ledger.ts"?execFileSync("git",["show",protocol.baseCommit+":"+file]):read(file);assert.equal(sha(source),want,file);}
const rows=raw.toString().trimEnd().split("\n").map(JSON.parse);assert.deepEqual(rows.map(r=>({seed:r.seed,tribes:r.tribes,old:r.old})),manifest.schedule);assert.equal(rows.length,24);assert.equal(new Set(rows.map(r=>r.seed)).size,24);
for(const old of [false,true]){const games=rows.filter(r=>r.old===old),group=report[old?"old":"new"];assert.equal(games.length,old?4:20);const phases=games.reduce((n,r)=>n+r.phases,0);assert.equal(group.phases,phases);assert.equal(group.saves,phases);assert.equal(group.parity,phases);assert.equal(group.parentParity,old?phases:0);for(const g of games){assert.equal(g.status,"gameOver");assert.equal(g.saves,g.phases);assert.equal(g.parity,g.phases);assert.equal(g.parentParity,old?g.phases:0);assert.ok(g.phases>0&&g.phases<=80);assert.match(g.trajectory,/^[a-f0-9]{64}$/);}
assert.equal(group.observedIdentityChanges,games.flatMap(r=>r.transforms).length);assert.equal(group.observedPriorTemporary,games.flatMap(r=>r.transforms).filter(t=>t.oldReborn||t.oldWindfury||t.oldResilient).length);}
assert.equal(report.formalAiPromotion,false);
const interrupted=gunzipSync(read(at("-interrupted-mechanical-raw.jsonl.gz")));assert.equal(sha(interrupted),"8b0c06c78ef1f3647784ad2e1212c413dce006437e0548edb1e1182d843c0279");assert.equal(interrupted.toString().trimEnd().split("\n").length,12);
console.log("R265_FULL_ARCHIVE_VERIFIED",sha(raw),sha(read(at("-raw.jsonl.gz"))),sha(interrupted));
