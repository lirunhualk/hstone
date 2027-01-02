import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {gunzipSync} from "node:zlib";
import {execFileSync} from "node:child_process";
const base="docs/ai-experiments/r296/",sha=x=>createHash("sha256").update(x).digest("hex"),read=f=>readFileSync(f),json=f=>JSON.parse(read(f));
const protocol=json(base+"protocol.json"),manifest=json(base+"manifest.json"),report=json(base+"report.json");
assert.equal(protocol.parent,"6f04d31a4be95cf86c814cf909e1d4530bcee653");assert.deepEqual(protocol.block,[104510001,104512000]);assert.equal(sha(read(base+"manifest.json")),protocol.manifestSha256);
for(const [f,h] of Object.entries(protocol.files)){if(f==="tests/butcher-sickle-retirement-v246.test.ts"){const original=readFileSync("docs/ai-experiments/r296/frozen-native-test.ts.txt");assert.equal(sha(original),h,f);const actual=readFileSync(f,"utf8"),before='let a=restore(offerCandidate(v,"greater",19));',after='const a=restore(offerCandidate(v,"greater",19));';assert.equal(actual.split(after).length,2);assert.equal(actual.replace(after,before),original.toString("utf8"));assert.equal(sha(actual),"2d1d050b2d440d4a4b501c6a803ee897ad53833d03e9a772d6ff42287fee3bd2");}else assert.equal(sha(read(f)),h,f);}
assert.equal(sha(read(base+"native-control.log.txt")),protocol.controlLogSha256);assert.match(read(base+"native-control.log.txt").toString(),/ℹ pass 5/);assert.equal(sha(read(base+"parent-native-control.log.txt")),protocol.parentControlLogSha256);
const correction=json(base+"historical-fixture-correction.json");assert.equal(correction.parent,protocol.parent);const names=Object.keys(correction.files);assert.equal(sha(read(base+"historical-fixture-correction.patch.txt")),correction.patchSha256);const patch=execFileSync("git",["diff","--no-ext-diff","--binary",correction.parent,"--",...names],{maxBuffer:8*1024*1024});assert.equal(sha(patch),correction.patchSha256);for(const [f,h] of Object.entries(correction.files)){assert.equal(sha(execFileSync("git",["show",correction.parent+":"+f],{maxBuffer:8*1024*1024})),h.parent);assert.equal(sha(read(f)),h.current);}
const raw=gunzipSync(read(base+"raw.jsonl.gz"));assert.equal(sha(raw),report.rawSha256);
const rows=raw.toString().trimEnd().split("\n").map(l=>JSON.parse(l));assert.equal(rows.length,24);assert.deepEqual(rows.map(({seed,tribes,old})=>({seed,tribes,old})),manifest.schedule);
assert.equal(new Set(rows.map(r=>r.seed)).size,24);assert.equal(rows.filter(r=>r.old).length,4);assert.ok(rows.every(r=>r.status==="gameOver"&&r.phases===r.saves&&r.phases===r.parity&&r.seed>=104510001&&r.seed<=104512000));assert.ok(rows.filter(r=>!r.old).every(r=>!r.owned.length&&!r.pending.length&&!r.receipts.length));
console.log("R296_FROZEN_SOURCE_AND_RAW_OK",sha(raw),rows.length,rows.reduce((n,r)=>n+r.phases,0));
